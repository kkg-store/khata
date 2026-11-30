"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db/prisma";
import { requireCurrentShop } from "@/lib/ledger/context";
import { createAuditLog } from "@/lib/ledger/audit";
import { getRequestMeta } from "@/lib/auth/guards";
import { hash, verify } from "@node-rs/argon2";

export interface SecurityPreferences {
  privacyMode: boolean;
  hasAppLockPin: boolean;
  loginAlertsEnabled: boolean;
}

export interface SecuritySessionItem {
  id: string;
  deviceLabel: string | null;
  userAgent: string | null;
  ipAddress: string | null;
  lastActiveAt: string;
  isCurrent: boolean;
}

export interface TrustedDeviceItem {
  id: string;
  deviceLabel: string;
  ipAddress: string | null;
  expiresAt: string;
}

export interface SecurityOverviewData {
  preferences: SecurityPreferences;
  hasPassword: boolean;
  totpEnabled: boolean;
  sessions: SecuritySessionItem[];
  trustedDevices: TrustedDeviceItem[];
}

export async function getSecurityPreferencesAction(): Promise<SecurityPreferences> {
  const { shop } = await requireCurrentShop();

  const settings = await prisma.shopSettings.findUnique({
    where: { shopId: shop.id },
  });

  const rawDetails = settings?.paymentDetails as Record<string, unknown> | null;
  const securityData = (rawDetails?.security as Partial<SecurityPreferences>) || {};

  return {
    privacyMode: Boolean(securityData.privacyMode),
    hasAppLockPin: Boolean(settings?.ownerPinHash),
    loginAlertsEnabled: securityData.loginAlertsEnabled !== false, // default true
  };
}

export async function getSecurityOverviewAction(): Promise<SecurityOverviewData> {
  const { shop, user } = await requireCurrentShop();

  const [settings, dbUser, sessions, trustedDevices, totp] = await Promise.all([
    prisma.shopSettings.findUnique({ where: { shopId: shop.id } }),
    prisma.user.findUnique({ where: { id: user.id }, select: { passwordHash: true } }),
    prisma.session.findMany({
      where: { userId: user.id, revokedAt: null, expires: { gt: new Date() } },
      orderBy: { lastActiveAt: "desc" },
      take: 10,
    }),
    prisma.trustedDevice.findMany({
      where: { userId: user.id, revokedAt: null, expiresAt: { gt: new Date() } },
      orderBy: { lastUsedAt: "desc" },
      take: 10,
    }),
    prisma.totpSecret.findUnique({
      where: { userId: user.id },
      select: { verifiedAt: true },
    }),
  ]);

  const rawDetails = settings?.paymentDetails as Record<string, unknown> | null;
  const securityData = (rawDetails?.security as Partial<SecurityPreferences>) || {};

  return {
    preferences: {
      privacyMode: Boolean(securityData.privacyMode),
      hasAppLockPin: Boolean(settings?.ownerPinHash),
      loginAlertsEnabled: securityData.loginAlertsEnabled !== false,
    },
    hasPassword: Boolean(dbUser?.passwordHash),
    totpEnabled: Boolean(totp?.verifiedAt),
    sessions: sessions.map((s, idx) => ({
      id: s.id,
      deviceLabel: s.deviceLabel || (s.userAgent ? s.userAgent.slice(0, 32) : "Unknown Device"),
      userAgent: s.userAgent,
      ipAddress: s.ipAddress,
      lastActiveAt: s.lastActiveAt.toISOString(),
      isCurrent: idx === 0, // First active session
    })),
    trustedDevices: trustedDevices.map((d) => ({
      id: d.id,
      deviceLabel: d.deviceLabel,
      ipAddress: d.ipAddress,
      expiresAt: d.expiresAt.toISOString(),
    })),
  };
}

export async function updateSecurityPreferencesAction(input: {
  privacyMode?: boolean;
  newAppLockPin?: string;
  loginAlertsEnabled?: boolean;
}): Promise<{ success: boolean; message: string }> {
  const { shop, user } = await requireCurrentShop();
  const meta = await getRequestMeta();

  let ownerPinHash: string | undefined = undefined;
  if (input.newAppLockPin && input.newAppLockPin.length === 4) {
    ownerPinHash = await hash(input.newAppLockPin);
  }

  const current = await prisma.shopSettings.findUnique({
    where: { shopId: shop.id },
  });

  const existingDetails = (current?.paymentDetails as Record<string, unknown>) || {};
  const currentSecurity = (existingDetails.security as Record<string, unknown>) || {};

  const updatedSecurity = {
    ...currentSecurity,
    privacyMode: input.privacyMode !== undefined ? input.privacyMode : currentSecurity.privacyMode,
    loginAlertsEnabled: input.loginAlertsEnabled !== undefined ? input.loginAlertsEnabled : currentSecurity.loginAlertsEnabled,
  };

  await prisma.shopSettings.update({
    where: { shopId: shop.id },
    data: {
      ownerPinHash: ownerPinHash ?? undefined,
      paymentDetails: JSON.parse(JSON.stringify({
        ...existingDetails,
        security: updatedSecurity,
      })),
    },
  });

  await createAuditLog({
    shopId: shop.id,
    actorId: user.id,
    action: "UPDATE_SECURITY_SETTINGS",
    entityType: "SHOP_SETTINGS",
    entityId: user.id,
    summary: `Updated security settings for ${user.email}`,
    ipAddress: meta.ipAddress,
  });

  revalidatePath("/app/security");
  revalidatePath("/security");

  return { success: true, message: "حفاظتی ترتیبات محفوظ کر لی گئیں (Security preferences saved)" };
}

export async function verifyAppLockPinAction(pin: string): Promise<{ valid: boolean }> {
  const { shop } = await requireCurrentShop();

  const settings = await prisma.shopSettings.findUnique({
    where: { shopId: shop.id },
    select: { ownerPinHash: true },
  });

  if (!settings?.ownerPinHash) {
    // If no pin is set, treat as valid or prompt setup
    return { valid: true };
  }

  try {
    const isValid = await verify(settings.ownerPinHash, pin);
    return { valid: isValid };
  } catch {
    return { valid: false };
  }
}
