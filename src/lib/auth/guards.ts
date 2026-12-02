import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/db/prisma";
import type { UserRole } from "@/generated/prisma/client";

export async function getRequestMeta() {
  try {
    const hdrs = await headers();
    return {
      ipAddress: hdrs.get("x-forwarded-for")?.split(",")[0]?.trim() || "127.0.0.1",
      userAgent: hdrs.get("user-agent") || "Unknown",
    };
  } catch {
    return {
      ipAddress: "127.0.0.1",
      userAgent: "Unknown",
    };
  }
}

export async function getAuthenticatedSessionOrNull() {
  try {
    try {
      await headers();
    } catch {
      return null;
    }

    const session = await auth();
    if (!session?.user?.id || !session.user.dbSessionId) return null;

    const [dbUser, dbSession] = await Promise.all([
      prisma.user.findUnique({
        where: { id: session.user.id },
        include: { totpSecret: true },
      }),
      prisma.session.findUnique({
        where: { id: session.user.dbSessionId },
      }),
    ]);

    if (
      !dbUser ||
      dbUser.isSuspended ||
      dbUser.deletedAt ||
      !dbSession ||
      dbSession.revokedAt ||
      dbSession.expires <= new Date() ||
      dbUser.tokenVersion !== session.user.tokenVersion
    ) {
      return null;
    }

    return { session, dbUser, dbSession };
  } catch {
    return null;
  }
}

export async function currentUser() {
  const ctx = await getAuthenticatedSessionOrNull();
  return ctx?.dbUser ?? null;
}

export async function requireVerifiedUser() {
  const ctx = await getAuthenticatedSessionOrNull();
  if (!ctx) redirect("/login");

  const { session, dbUser, dbSession } = ctx;
  if (!dbUser.emailVerified) {
    redirect("/verify-otp?mode=signup");
  }
  if (session.user.needsDeviceOtp) {
    const { isCurrentDeviceTrusted } = await import("@/lib/auth/device");
    const trusted = await isCurrentDeviceTrusted(dbUser.id);
    if (!trusted) {
      redirect("/verify-otp?mode=device");
    }
  }

  const requires2fa =
    (dbUser.role === "OWNER" || dbUser.role === "SUPER_ADMIN") &&
    Boolean(dbUser.totpSecret?.enabled);
  if (requires2fa && !dbSession.twoFactorVerifiedAt) {
    redirect("/verify-2fa");
  }

  return { session, user: dbUser, dbSession };
}

export async function requireRole(allowedRoles: UserRole | UserRole[]) {
  const roles = Array.isArray(allowedRoles) ? allowedRoles : [allowedRoles];
  const ctx = await requireVerifiedUser();
  if (!roles.includes(ctx.user.role)) {
    if (ctx.user.role === "CUSTOMER") redirect("/customer");
    if (ctx.user.role === "DELIVERY") redirect("/delivery");
    if (ctx.user.role === "SUPER_ADMIN") redirect("/admin");
    redirect("/");
  }
  return ctx;
}
