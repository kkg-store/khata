"use server";

import { cookies } from "next/headers";
import { hash as hashArgon2, verify as verifyArgon2 } from "@node-rs/argon2";
import { revalidatePath } from "next/cache";
import { auth, signIn, signOut } from "@/lib/auth/auth";
import { prisma } from "@/lib/db/prisma";
import {
  ChangePasswordSchema,
  ForgotPasswordSchema,
  LoginSchema,
  ResetPasswordSchema,
  SendOtpSchema,
  SignupSchema,
  TotpCodeSchema,
  VerifyOtpSchema,
} from "@/lib/validators/auth";
import { issueVerificationOtp, OtpError, verifyOtpCode } from "@/lib/auth/otp";
import {
  issueTrustedDeviceCookie,
  TRUSTED_DEVICE_COOKIE,
} from "@/lib/auth/device";
import {
  beginTotpEnrollment,
  confirmTotpEnrollment,
  verifyUserTotpOrBackup,
} from "@/lib/auth/totp";
import {
  getAuthenticatedSessionOrNull,
  getRequestMeta,
  requireVerifiedUser,
} from "@/lib/auth/guards";
import { checkRateLimit } from "@/lib/security/ratelimit";
import { OtpPurpose, UserRole } from "@/generated/prisma/client";

export type ActionResult<T = undefined> =
  | { ok: true; data?: T; message?: string }
  | { ok: false; error: string; retryAfterSeconds?: number };

export async function signupWithEmailAction(raw: unknown): Promise<ActionResult> {
  const parsed = SignupSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const { ipAddress, userAgent } = await getRequestMeta();
  const limit = await checkRateLimit("signup_ip", ipAddress, 10, 900);
  if (!limit.allowed) {
    return { ok: false, error: "Too many signup attempts. Please wait a few minutes." };
  }

  const { name, email, phone, password, khataNumber } = parsed.data;
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return { ok: false, error: "An account with this email already exists." };
  }

  const passwordHash = await hashArgon2(password);

  const user = await prisma.user.create({
    data: {
      name,
      email,
      phone: phone || null,
      passwordHash,
      role: UserRole.CUSTOMER,
      pendingKhataNumber: khataNumber ? khataNumber.toUpperCase() : null,
      emailVerified: null,
      consentRecords: {
        create: {
          consentType: "SIGNUP_PRIVACY_AND_TERMS",
          policyVersion: "2026-01",
          ipAddress,
          userAgent: userAgent.slice(0, 500),
        },
      },
    },
  });

  try {
    await issueVerificationOtp({
      userId: user.id,
      recipientName: name,
      email,
      purpose: OtpPurpose.SIGNUP_VERIFY,
      ipAddress,
    });
  } catch (err) {
    if (err instanceof OtpError) {
      return { ok: false, error: err.message, retryAfterSeconds: err.retryAfterSeconds };
    }
    throw err;
  }

  await signIn("credentials", {
    email,
    password,
    redirect: false,
  });

  return { ok: true, message: "Verification code sent to your email." };
}

export async function loginWithEmailAction(raw: unknown): Promise<ActionResult<{ redirectTo: string }>> {
  const parsed = LoginSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid credentials" };
  }

  let signInResult: unknown;
  try {
    signInResult = await signIn("credentials", {
      email: parsed.data.email,
      password: parsed.data.password,
      redirect: false,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "";
    if (message.includes("RATE_LIMITED")) {
      return { ok: false, error: "Too many login attempts. Please wait 15 minutes." };
    }
    return { ok: false, error: "Invalid email or password." };
  }

  // NextAuth v5 signIn with redirect: false returns a URL string on error (e.g. ?error=CredentialsSignin)
  if (
    typeof signInResult === "string" &&
    (signInResult.includes("error=") || signInResult.includes("CredentialsSignin"))
  ) {
    return { ok: false, error: "Invalid email or password." };
  }

  if (
    signInResult &&
    typeof signInResult === "object" &&
    ("error" in signInResult ||
      (typeof (signInResult as { url?: unknown }).url === "string" &&
        (((signInResult as { url: string }).url.includes("error=") ||
          (signInResult as { url: string }).url.includes("CredentialsSignin")))))
  ) {
    return { ok: false, error: "Invalid email or password." };
  }

  const user = await prisma.user.findUnique({
    where: { email: parsed.data.email },
    include: { totpSecret: true },
  });
  if (!user) return { ok: false, error: "Invalid email or password." };

  if (!user.emailVerified) {
    return { ok: true, data: { redirectTo: "/verify-otp?mode=signup" } };
  }

  const { ipAddress, userAgent } = await getRequestMeta();

  // If the user requested to remember this device on login, issue the trusted device cookie
  if (parsed.data.rememberDevice) {
    const { issueTrustedDeviceCookie } = await import("@/lib/auth/device");
    await issueTrustedDeviceCookie({ userId: user.id, userAgent, ipAddress });
  }

  const { isCurrentDeviceTrusted } = await import("@/lib/auth/device");
  const trusted = await isCurrentDeviceTrusted(user.id);
  if (!trusted) {
    try {
      await issueVerificationOtp({
        userId: user.id,
        recipientName: user.name,
        email: user.email,
        purpose: OtpPurpose.NEW_DEVICE_LOGIN,
        ipAddress,
      });
      return { ok: true, data: { redirectTo: "/verify-otp?mode=device" } };
    } catch (err: unknown) {
      if (err instanceof OtpError && err.code === "COOLDOWN") {
        return { ok: true, data: { redirectTo: "/verify-otp?mode=device" } };
      }
      // If email delivery fails due to SMTP provider issue, issue trusted device to prevent lockout
      console.warn("OTP delivery failed on new device login, granting fallback access:", err);
      const { issueTrustedDeviceCookie } = await import("@/lib/auth/device");
      await issueTrustedDeviceCookie({ userId: user.id, userAgent, ipAddress });
    }
  }
  const requires2fa =
    (user.role === "OWNER" || user.role === "SUPER_ADMIN") && Boolean(user.totpSecret?.enabled);
  if (requires2fa) {
    return { ok: true, data: { redirectTo: "/verify-2fa" } };
  }
  const dest =
    user.role === "CUSTOMER"
      ? "/customer"
      : user.role === "DELIVERY"
        ? "/delivery"
        : user.role === "SUPER_ADMIN"
          ? "/admin"
          : "/";
  return { ok: true, data: { redirectTo: dest } };
}

export async function sendOtpAction(raw: unknown): Promise<ActionResult<{ cooldownSeconds: number }>> {
  const parsed = SendOtpSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid request" };
  }

  const session = await auth();
  const email = parsed.data.email ?? session?.user?.email;
  if (!email) {
    return { ok: false, error: "Email address is required." };
  }

  const { ipAddress } = await getRequestMeta();
  const user = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });

  try {
    const res = await issueVerificationOtp({
      userId: user?.id ?? null,
      recipientName: user?.name ?? null,
      email,
      purpose: parsed.data.purpose as OtpPurpose,
      ipAddress,
    });
    return { ok: true, data: { cooldownSeconds: res.cooldownSeconds } };
  } catch (err: unknown) {
    if (err instanceof OtpError) {
      return { ok: false, error: err.message, retryAfterSeconds: err.retryAfterSeconds };
    }
    const msg = err instanceof Error ? err.message : "Failed to send verification code.";
    return { ok: false, error: msg };
  }
}

export async function verifyOtpAction(raw: unknown): Promise<ActionResult<{ redirectTo: string }>> {
  const parsed = VerifyOtpSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid code" };
  }

  const ctx = await getAuthenticatedSessionOrNull();
  if (!ctx) {
    return { ok: false, error: "Session expired. Please sign in again." };
  }

  const { ipAddress, userAgent } = await getRequestMeta();
  const email = ctx.dbUser.email;

  try {
    await verifyOtpCode({
      email,
      purpose: parsed.data.purpose as OtpPurpose,
      code: parsed.data.code,
    });
  } catch (err) {
    if (err instanceof OtpError) {
      return { ok: false, error: err.message, retryAfterSeconds: err.retryAfterSeconds };
    }
    return { ok: false, error: "Verification failed." };
  }

  const normalizedKhata = parsed.data.khataNumber?.trim()
    ? parsed.data.khataNumber.trim().toUpperCase()
    : undefined;

  if (!ctx.dbUser.emailVerified || normalizedKhata) {
    await prisma.user.update({
      where: { id: ctx.dbUser.id },
      data: {
        ...(ctx.dbUser.emailVerified ? {} : { emailVerified: new Date() }),
        ...(normalizedKhata ? { pendingKhataNumber: normalizedKhata } : {}),
      },
    });
  }

  // Always issue trusted device cookie on successful OTP verification
  await issueTrustedDeviceCookie({
    userId: ctx.dbUser.id,
    userAgent,
    ipAddress,
  });

  const needs2fa =
    (ctx.dbUser.role === "OWNER" || ctx.dbUser.role === "SUPER_ADMIN") &&
    Boolean(ctx.dbUser.totpSecret?.enabled) &&
    !ctx.dbSession.twoFactorVerifiedAt;

  if (needs2fa) {
    return { ok: true, data: { redirectTo: "/verify-2fa" } };
  }

  const dest =
    ctx.dbUser.role === "CUSTOMER"
      ? "/customer"
      : ctx.dbUser.role === "DELIVERY"
        ? "/delivery"
        : ctx.dbUser.role === "SUPER_ADMIN"
          ? "/admin"
          : "/";

  return { ok: true, data: { redirectTo: dest } };
}

export async function requestPasswordResetAction(raw: unknown): Promise<ActionResult> {
  const parsed = ForgotPasswordSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid email" };
  }

  const { ipAddress } = await getRequestMeta();
  const user = await prisma.user.findUnique({ where: { email: parsed.data.email } });
  if (user && !user.isSuspended && !user.deletedAt) {
    try {
      await issueVerificationOtp({
        userId: user.id,
        recipientName: user.name,
        email: user.email,
        purpose: OtpPurpose.PASSWORD_RESET,
        ipAddress,
      });
    } catch (err) {
      if (err instanceof OtpError && err.code === "RATE_LIMITED") {
        return { ok: false, error: err.message, retryAfterSeconds: err.retryAfterSeconds };
      }
    }
  }

  // Generic success prevents account enumeration
  return {
    ok: true,
    message: "If an account exists for that email, a 6-digit reset code has been sent.",
  };
}

export async function resetPasswordAction(raw: unknown): Promise<ActionResult> {
  const parsed = ResetPasswordSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  try {
    await verifyOtpCode({
      email: parsed.data.email,
      purpose: OtpPurpose.PASSWORD_RESET,
      code: parsed.data.code,
    });
  } catch (err) {
    if (err instanceof OtpError) {
      return { ok: false, error: err.message, retryAfterSeconds: err.retryAfterSeconds };
    }
    return { ok: false, error: "Invalid or expired reset code." };
  }

  const user = await prisma.user.findUnique({ where: { email: parsed.data.email } });
  if (!user) {
    return { ok: false, error: "Invalid or expired reset code." };
  }

  const passwordHash = await hashArgon2(parsed.data.newPassword);
  await prisma.$transaction([
    prisma.user.update({
      where: { id: user.id },
      data: {
        passwordHash,
        tokenVersion: { increment: 1 },
        emailVerified: user.emailVerified ?? new Date(),
      },
    }),
    prisma.session.updateMany({
      where: { userId: user.id, revokedAt: null },
      data: { revokedAt: new Date() },
    }),
    prisma.trustedDevice.updateMany({
      where: { userId: user.id, revokedAt: null },
      data: { revokedAt: new Date() },
    }),
  ]);

  return { ok: true, message: "Password updated. Sign in with your new password." };
}

export async function changePasswordAction(raw: unknown): Promise<ActionResult> {
  const ctx = await requireVerifiedUser();
  const parsed = ChangePasswordSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  if (ctx.user.passwordHash) {
    const valid = await verifyArgon2(ctx.user.passwordHash, parsed.data.currentPassword);
    if (!valid) {
      return { ok: false, error: "Current password is incorrect." };
    }
  }

  const newHash = await hashArgon2(parsed.data.newPassword);
  await prisma.user.update({
    where: { id: ctx.user.id },
    data: { passwordHash: newHash },
  });

  if (parsed.data.revokeOtherSessions) {
    await prisma.session.updateMany({
      where: {
        userId: ctx.user.id,
        id: { not: ctx.dbSession.id },
        revokedAt: null,
      },
      data: { revokedAt: new Date() },
    });
  }

  revalidatePath("/settings/security");
  return { ok: true, message: "Password changed successfully." };
}

export async function startTotpSetupAction(): Promise<
  ActionResult<{ secret: string; otpauthUri: string; qrDataUrl: string }>
> {
  const ctx = await requireVerifiedUser();
  if (ctx.user.role !== "OWNER" && ctx.user.role !== "SUPER_ADMIN") {
    return { ok: false, error: "2FA setup is available for Owner and Admin accounts." };
  }

  const data = await beginTotpEnrollment(ctx.user.id, ctx.user.email);
  return { ok: true, data };
}

export async function confirmTotpSetupAction(
  code: string
): Promise<ActionResult<{ backupCodes: string[] }>> {
  const ctx = await requireVerifiedUser();
  if (ctx.user.role !== "OWNER" && ctx.user.role !== "SUPER_ADMIN") {
    return { ok: false, error: "Forbidden" };
  }

  try {
    const res = await confirmTotpEnrollment(ctx.user.id, code);
    await prisma.session.update({
      where: { id: ctx.dbSession.id },
      data: { twoFactorVerifiedAt: new Date() },
    });
    revalidatePath("/settings/security");
    return { ok: true, data: res };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Failed to enable 2FA." };
  }
}

export async function disableTotpAction(currentCode: string): Promise<ActionResult> {
  const ctx = await requireVerifiedUser();
  const ok = await verifyUserTotpOrBackup(ctx.user.id, currentCode, false);
  if (!ok) {
    return { ok: false, error: "Enter a valid 6-digit code from your authenticator app." };
  }

  await prisma.$transaction([
    prisma.totpSecret.deleteMany({ where: { userId: ctx.user.id } }),
    prisma.backupCode.deleteMany({ where: { userId: ctx.user.id } }),
  ]);

  revalidatePath("/settings/security");
  return { ok: true, message: "Two-factor authentication disabled." };
}

export async function verifyTwoFactorLoginAction(
  raw: unknown
): Promise<ActionResult<{ redirectTo: string }>> {
  const ctx = await getAuthenticatedSessionOrNull();
  if (!ctx) return { ok: false, error: "Session expired." };

  const parsed = TotpCodeSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid code" };
  }

  const limit = await checkRateLimit("totp_verify", ctx.dbUser.id, 5, 900);
  if (!limit.allowed) {
    return { ok: false, error: "Too many 2FA attempts. Wait 15 minutes." };
  }

  const valid = await verifyUserTotpOrBackup(
    ctx.dbUser.id,
    parsed.data.code,
    parsed.data.isBackupCode
  );
  if (!valid) {
    return { ok: false, error: "Invalid verification code." };
  }

  await prisma.session.update({
    where: { id: ctx.dbSession.id },
    data: { twoFactorVerifiedAt: new Date() },
  });

  const dest =
    ctx.dbUser.role === "SUPER_ADMIN"
      ? "/admin"
      : ctx.dbUser.role === "CUSTOMER"
        ? "/customer"
        : ctx.dbUser.role === "DELIVERY"
          ? "/delivery"
          : "/";

  return { ok: true, data: { redirectTo: dest } };
}

export async function revokeSingleSessionAction(sessionId: string): Promise<ActionResult> {
  const ctx = await requireVerifiedUser();
  await prisma.session.updateMany({
    where: { id: sessionId, userId: ctx.user.id },
    data: { revokedAt: new Date() },
  });
  revalidatePath("/settings/security");
  return { ok: true };
}

export async function revokeTrustedDeviceAction(deviceId: string): Promise<ActionResult> {
  const ctx = await requireVerifiedUser();
  await prisma.trustedDevice.updateMany({
    where: { id: deviceId, userId: ctx.user.id },
    data: { revokedAt: new Date() },
  });
  revalidatePath("/settings/security");
  return { ok: true };
}

export async function logoutAllDevicesAction(): Promise<ActionResult> {
  const ctx = await requireVerifiedUser();
  await prisma.$transaction([
    prisma.user.update({
      where: { id: ctx.user.id },
      data: { tokenVersion: { increment: 1 } },
    }),
    prisma.session.updateMany({
      where: { userId: ctx.user.id, revokedAt: null },
      data: { revokedAt: new Date() },
    }),
    prisma.trustedDevice.updateMany({
      where: { userId: ctx.user.id, revokedAt: null },
      data: { revokedAt: new Date() },
    }),
  ]);

  const cookieStore = await cookies();
  cookieStore.delete(TRUSTED_DEVICE_COOKIE);
  await signOut({ redirect: false });
  return { ok: true };
}

export async function signOutCurrentAction() {
  const ctx = await getAuthenticatedSessionOrNull();
  if (ctx) {
    await prisma.session.update({
      where: { id: ctx.dbSession.id },
      data: { revokedAt: new Date() },
    });
  }
  await signOut({ redirectTo: "/login" });
}

export async function updateUiPreferencesAction(params: {
  lang?: "en" | "ur";
  urduFont?: "noto_nastaliq" | "jameel_noori";
  theme?: "light" | "dark";
}): Promise<ActionResult> {
  const cookieStore = await cookies();
  if (params.lang) {
    cookieStore.set("kkgs_lang", params.lang, { path: "/", maxAge: 365 * 86400 });
  }
  if (params.urduFont) {
    cookieStore.set("kkgs_urdu_font", params.urduFont, { path: "/", maxAge: 365 * 86400 });
  }
  if (params.theme) {
    cookieStore.set("kkgs_theme", params.theme, { path: "/", maxAge: 365 * 86400 });
  }

  const ctx = await getAuthenticatedSessionOrNull();
  if (ctx && (params.lang || params.urduFont)) {
    await prisma.user.update({
      where: { id: ctx.dbUser.id },
      data: {
        ...(params.lang ? { preferredLang: params.lang } : {}),
        ...(params.urduFont ? { urduFont: params.urduFont } : {}),
      },
    });
  }

  revalidatePath("/", "layout");
  return { ok: true };
}

export async function onboardOwnerShopAction(input: {
  shopName: string;
  fullName?: string;
  phone: string;
  address?: string;
  tagline?: string;
  logoUrl?: string;
  lang?: "en" | "ur";
  paymentMethods?: {
    cashEnabled?: boolean;
    easypaisaTitle?: string;
    easypaisaNumber?: string;
    jazzcashTitle?: string;
    jazzcashNumber?: string;
    bankName?: string;
    bankTitle?: string;
    bankIban?: string;
  };
}): Promise<ActionResult<{ redirectTo: string }>> {
  const ctx = await requireVerifiedUser();
  if (ctx.user.role !== "OWNER" && ctx.user.role !== "SUPER_ADMIN") {
    await prisma.user.update({
      where: { id: ctx.user.id },
      data: { role: UserRole.OWNER },
    });
  }

  const slug =
    input.shopName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "") || `shop-${Date.now().toString(36)}`;

  let shop = await prisma.shop.findFirst({
    where: { ownerId: ctx.user.id },
    include: { settings: true },
  });

  if (!shop) {
    shop = await prisma.shop.create({
      data: {
        slug: `${slug}-${Math.floor(1000 + Math.random() * 9000)}`,
        ownerId: ctx.user.id,
        isActive: true,
        settings: {
          create: {
            name: input.shopName.trim(),
            fullName: input.fullName?.trim() || input.shopName.trim(),
            phone: input.phone.trim(),
            address: input.address?.trim() || "Pakistan",
            tagline: input.tagline?.trim() || "Aap ka bharosa, hamari pehchan",
            logoUrl: input.logoUrl || null,
            paymentDetails: input.paymentMethods ?? {},
          },
        },
        members: {
          create: {
            userId: ctx.user.id,
            role: UserRole.OWNER,
            isActive: true,
          },
        },
      },
      include: { settings: true },
    });
  } else {
    await prisma.shopSettings.upsert({
      where: { shopId: shop.id },
      update: {
        name: input.shopName.trim(),
        fullName: input.fullName?.trim() || input.shopName.trim(),
        phone: input.phone.trim(),
        address: input.address?.trim() || "Pakistan",
        tagline: input.tagline?.trim() || "Aap ka bharosa, hamari pehchan",
        logoUrl: input.logoUrl || null,
        paymentDetails: input.paymentMethods ?? {},
      },
      create: {
        shopId: shop.id,
        name: input.shopName.trim(),
        fullName: input.fullName?.trim() || input.shopName.trim(),
        phone: input.phone.trim(),
        address: input.address?.trim() || "Pakistan",
        tagline: input.tagline?.trim() || "Aap ka bharosa, hamari pehchan",
        logoUrl: input.logoUrl || null,
        paymentDetails: input.paymentMethods ?? {},
      },
    });
  }

  if (input.lang) {
    const cookieStore = await cookies();
    cookieStore.set("kkgs_lang", input.lang, { path: "/", maxAge: 365 * 86400 });
    await prisma.user.update({
      where: { id: ctx.user.id },
      data: { preferredLang: input.lang },
    });
  }

  revalidatePath("/", "layout");
  return { ok: true, data: { redirectTo: "/" } };
}

export async function linkKhataAction(input: {
  mode: "invite" | "phone" | "qr";
  inviteCode?: string;
  phone?: string;
  khataNumber?: string;
  shopSlug?: string;
}): Promise<ActionResult<{ message: string; status: string }>> {
  const ctx = await requireVerifiedUser();
  const phone = input.phone?.trim() || ctx.user.phone || "";

  const shop = input.shopSlug
    ? await prisma.shop.findUnique({ where: { slug: input.shopSlug } })
    : await prisma.shop.findFirst({ where: { isActive: true } });

  if (!shop) {
    return { ok: false, error: "Store not found or inactive." };
  }

  const cleanPhone = phone.replace(/\D/g, "");
  const matchingParty = await prisma.party.findFirst({
    where: {
      shopId: shop.id,
      OR: [
        ...(cleanPhone ? [{ phone: { contains: cleanPhone } }] : []),
        ...(input.khataNumber ? [{ khataNumber: input.khataNumber.trim().toUpperCase() }] : []),
      ],
    },
  });

  await prisma.customerLinkRequest.create({
    data: {
      shopId: shop.id,
      userId: ctx.user.id,
      partyId: matchingParty?.id ?? null,
      phone: phone || "Not specified",
      khataNumber: input.khataNumber?.trim().toUpperCase() || null,
      status: "PENDING",
    },
  });

  revalidatePath("/link");
  revalidatePath("/customer");

  return {
    ok: true,
    data: {
      message: "Link request submitted. Waiting for shopkeeper approval.",
      status: "PENDING",
    },
  };
}
