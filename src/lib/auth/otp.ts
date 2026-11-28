import { prisma } from "@/lib/db/prisma";
import { sendOtpEmail } from "@/lib/email/mailer";
import {
  generateSixDigitOtp,
  hmacSha256,
  timingSafeEqualHex,
} from "@/lib/security/crypto";
import { checkRateLimit } from "@/lib/security/ratelimit";
import { getActiveShopBranding } from "@/lib/auth/branding";
import type { OtpPurpose } from "@/generated/prisma/client";

const OTP_EXPIRY_MS = 10 * 60 * 1000; // 10 minutes
const OTP_RESEND_COOLDOWN_MS = 60 * 1000; // 60 seconds
const OTP_LOCK_MS = 15 * 60 * 1000; // 15 minutes
const MAX_OTP_ATTEMPTS = 5;

export class OtpError extends Error {
  constructor(
    message: string,
    public readonly code:
      | "COOLDOWN"
      | "RATE_LIMITED"
      | "LOCKED"
      | "INVALID_OR_EXPIRED",
    public readonly retryAfterSeconds?: number
  ) {
    super(message);
    this.name = "OtpError";
  }
}

export async function issueVerificationOtp(params: {
  userId?: string | null;
  recipientName?: string | null;
  email: string;
  purpose: OtpPurpose;
  ipAddress: string;
}): Promise<{ expiresAt: Date; cooldownSeconds: number }> {
  const email = params.email.toLowerCase().trim();

  const [emailLimit, ipLimit] = await Promise.all([
    checkRateLimit("otp_send_email", `${email}:${params.purpose}`, 5, 3600),
    checkRateLimit("otp_send_ip", params.ipAddress, 15, 3600),
  ]);

  if (!emailLimit.allowed || !ipLimit.allowed) {
    const resetMs = Math.max(emailLimit.resetAtMs, ipLimit.resetAtMs);
    throw new OtpError(
      "Too many OTP requests. Please try again later.",
      "RATE_LIMITED",
      Math.max(1, Math.ceil((resetMs - Date.now()) / 1000))
    );
  }

  const latest = await prisma.verificationOtp.findFirst({
    where: { email, purpose: params.purpose, consumedAt: null },
    orderBy: { createdAt: "desc" },
  });

  if (latest) {
    if (latest.lockedUntil && latest.lockedUntil > new Date()) {
      const waitSec = Math.ceil((latest.lockedUntil.getTime() - Date.now()) / 1000);
      throw new OtpError(
        `Too many wrong attempts. Try again in ${Math.ceil(waitSec / 60)} minutes.`,
        "LOCKED",
        waitSec
      );
    }
    const elapsed = Date.now() - latest.lastSentAt.getTime();
    if (elapsed < OTP_RESEND_COOLDOWN_MS) {
      const waitSec = Math.ceil((OTP_RESEND_COOLDOWN_MS - elapsed) / 1000);
      throw new OtpError(
        `Please wait ${waitSec}s before requesting a new code.`,
        "COOLDOWN",
        waitSec
      );
    }
  }

  const code = generateSixDigitOtp();
  const codeHash = hmacSha256(`${email}:${params.purpose}:${code}`, "OTP_SECRET");
  const expiresAt = new Date(Date.now() + OTP_EXPIRY_MS);

  // Invalidate prior unused OTPs for same email+purpose
  await prisma.$transaction([
    prisma.verificationOtp.updateMany({
      where: { email, purpose: params.purpose, consumedAt: null },
      data: { consumedAt: new Date() },
    }),
    prisma.verificationOtp.create({
      data: {
        userId: params.userId ?? null,
        email,
        purpose: params.purpose,
        codeHash,
        expiresAt,
        lastSentAt: new Date(),
        ipAddress: params.ipAddress,
      },
    }),
  ]);

  const branding = await getActiveShopBranding();
  await sendOtpEmail({
    to: email,
    recipientName: params.recipientName || email.split("@")[0],
    otpCode: code,
    purpose: params.purpose as "SIGNUP_VERIFY" | "NEW_DEVICE_LOGIN" | "PASSWORD_RESET",
    branding,
  });

  return { expiresAt, cooldownSeconds: 60 };
}

export async function verifyOtpCode(params: {
  email: string;
  purpose: OtpPurpose;
  code: string;
}): Promise<{ otpId: string; userId: string | null }> {
  const email = params.email.toLowerCase().trim();
  const now = new Date();

  const otpRecord = await prisma.verificationOtp.findFirst({
    where: {
      email,
      purpose: params.purpose,
      consumedAt: null,
    },
    orderBy: { createdAt: "desc" },
  });

  if (!otpRecord) {
    throw new OtpError("Verification code not found or expired.", "INVALID_OR_EXPIRED");
  }

  if (otpRecord.lockedUntil && otpRecord.lockedUntil > now) {
    const waitSec = Math.ceil((otpRecord.lockedUntil.getTime() - now.getTime()) / 1000);
    throw new OtpError(
      `Account verification locked for ${Math.ceil(waitSec / 60)} minutes after 5 wrong attempts.`,
      "LOCKED",
      waitSec
    );
  }

  if (otpRecord.expiresAt <= now) {
    throw new OtpError("Verification code has expired. Request a new code.", "INVALID_OR_EXPIRED");
  }

  const candidateHash = hmacSha256(`${email}:${params.purpose}:${params.code}`, "OTP_SECRET");
  const isValid = timingSafeEqualHex(candidateHash, otpRecord.codeHash);

  if (!isValid) {
    const nextAttempts = otpRecord.attempts + 1;
    const shouldLock = nextAttempts >= MAX_OTP_ATTEMPTS;
    await prisma.verificationOtp.update({
      where: { id: otpRecord.id },
      data: {
        attempts: nextAttempts,
        lockedUntil: shouldLock ? new Date(now.getTime() + OTP_LOCK_MS) : null,
      },
    });
    if (shouldLock) {
      throw new OtpError(
        "Maximum 5 wrong attempts reached. Locked for 15 minutes.",
        "LOCKED",
        15 * 60
      );
    }
    throw new OtpError(
      `Invalid code. ${MAX_OTP_ATTEMPTS - nextAttempts} attempt(s) remaining.`,
      "INVALID_OR_EXPIRED"
    );
  }

  await prisma.verificationOtp.update({
    where: { id: otpRecord.id },
    data: { consumedAt: now },
  });

  return { otpId: otpRecord.id, userId: otpRecord.userId };
}
