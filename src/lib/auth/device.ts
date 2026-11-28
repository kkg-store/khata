import { cookies } from "next/headers";
import { prisma } from "@/lib/db/prisma";
import { generateOpaqueToken, sha256Hex } from "@/lib/security/crypto";
import { sendNewDeviceAlertEmail } from "@/lib/email/mailer";
import { getActiveShopBranding } from "@/lib/auth/branding";
import { formatKarachiDateTime } from "@/lib/timezone";

export const TRUSTED_DEVICE_COOKIE = "kkgs_td";
export const TRUSTED_DEVICE_MAX_AGE_SECONDS = 30 * 24 * 60 * 60; // 30 days

export function parseDeviceLabel(userAgent: string | null | undefined): string {
  if (!userAgent) return "Unknown Device";
  let browser = "Browser";
  if (userAgent.includes("Edg/")) browser = "Microsoft Edge";
  else if (userAgent.includes("Chrome/")) browser = "Chrome";
  else if (userAgent.includes("Firefox/")) browser = "Firefox";
  else if (userAgent.includes("Safari/") && !userAgent.includes("Chrome/")) browser = "Safari";

  let os = "Unknown OS";
  if (userAgent.includes("Android")) os = "Android";
  else if (userAgent.includes("iPhone") || userAgent.includes("iPad")) os = "iOS";
  else if (userAgent.includes("Windows")) os = "Windows";
  else if (userAgent.includes("Mac OS X")) os = "macOS";
  else if (userAgent.includes("Linux")) os = "Linux";

  return `${browser} on ${os}`;
}

export async function isCurrentDeviceTrusted(userId: string): Promise<boolean> {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(TRUSTED_DEVICE_COOKIE)?.value;
  if (!rawToken) return false;

  const tokenHash = sha256Hex(rawToken);
  const record = await prisma.trustedDevice.findUnique({
    where: { userId_tokenHash: { userId, tokenHash } },
  });

  if (!record || record.revokedAt || record.expiresAt <= new Date()) {
    return false;
  }

  await prisma.trustedDevice.update({
    where: { id: record.id },
    data: { lastUsedAt: new Date() },
  });

  return true;
}

export async function issueTrustedDeviceCookie(params: {
  userId: string;
  userAgent: string;
  ipAddress: string;
}): Promise<void> {
  const rawToken = generateOpaqueToken(32);
  const tokenHash = sha256Hex(rawToken);
  const expiresAt = new Date(Date.now() + TRUSTED_DEVICE_MAX_AGE_SECONDS * 1000);
  const deviceLabel = parseDeviceLabel(params.userAgent);

  await prisma.trustedDevice.create({
    data: {
      userId: params.userId,
      tokenHash,
      deviceLabel,
      userAgent: params.userAgent.slice(0, 500),
      ipAddress: params.ipAddress,
      expiresAt,
    },
  });

  const cookieStore = await cookies();
  cookieStore.set(TRUSTED_DEVICE_COOKIE, rawToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: TRUSTED_DEVICE_MAX_AGE_SECONDS,
  });
}

export async function recordAndNotifyLoginAlert(params: {
  userId: string;
  email: string;
  name: string;
  userAgent: string;
  ipAddress: string;
  isNewDevice: boolean;
}) {
  const deviceLabel = parseDeviceLabel(params.userAgent);
  const alert = await prisma.loginAlert.create({
    data: {
      userId: params.userId,
      deviceLabel,
      ipAddress: params.ipAddress,
      userAgent: params.userAgent.slice(0, 500),
      isNewDevice: params.isNewDevice,
    },
  });

  if (params.isNewDevice) {
    try {
      const branding = await getActiveShopBranding();
      await sendNewDeviceAlertEmail({
        to: params.email,
        recipientName: params.name,
        deviceLabel,
        ipAddress: params.ipAddress,
        timeKarachi: formatKarachiDateTime(new Date()),
        branding,
      });
      await prisma.loginAlert.update({
        where: { id: alert.id },
        data: { emailSentAt: new Date() },
      });
    } catch (err) {
      console.error("Failed to send new device login alert email:", err);
    }
  }
}
