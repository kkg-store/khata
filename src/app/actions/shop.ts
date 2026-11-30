"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db/prisma";
import { requireCurrentShop } from "@/lib/ledger/context";
import { formatPaisa, pkrStringToPaisa } from "@/lib/money";
import { WalletType } from "@/generated/prisma/client";
import { getRequestMeta } from "@/lib/auth/guards";
import { hash } from "@node-rs/argon2";
import { createAuditLog } from "@/lib/ledger/audit";

export async function getShopSettingsAction() {
  const { shop, user } = await requireCurrentShop();

  const [settings, wallets, tags] = await Promise.all([
    prisma.shopSettings.findUnique({
      where: { shopId: shop.id },
    }),
    prisma.walletAccount.findMany({
      where: { shopId: shop.id },
      orderBy: { isDefault: "desc" },
    }),
    prisma.partyTag.findMany({
      where: { shopId: shop.id },
      orderBy: { name: "asc" },
    }),
  ]);

  return {
    shopId: shop.id,
    slug: shop.slug,
    isOwner: user.role === "OWNER" || user.role === "SUPER_ADMIN",
    settings: settings
      ? {
          name: settings.name,
          fullName: settings.fullName,
          phone: settings.phone,
          address: settings.address,
          tagline: settings.tagline,
          logoUrl: settings.logoUrl,
          themeColors: (settings.themeColors as { primary?: string; accent?: string }) ?? {
            primary: "#15803d",
            accent: "#0f766e",
          },
          hasOwnerPin: Boolean(settings.ownerPinHash),
          lateFeeEnabled: settings.lateFeeEnabled,
          lateFeeFlatPaisa: settings.lateFeeFlatPaisa.toString(),
          lateFeeFlatFormatted: formatPaisa(settings.lateFeeFlatPaisa),
          monthlySettlementDay: settings.monthlySettlementDay,
          defaultCreditLimitPaisa: settings.defaultCreditLimitPaisa?.toString() ?? null,
          defaultCreditLimitFormatted: settings.defaultCreditLimitPaisa
            ? formatPaisa(settings.defaultCreditLimitPaisa)
            : null,
          thermalFooterUrdu: settings.thermalFooterUrdu,
          thermalPaperWidthMm: settings.thermalPaperWidthMm,
        }
      : null,
    wallets: wallets.map((w) => ({
      id: w.id,
      name: w.name,
      type: w.type,
      accountNumber: w.accountNumber,
      balancePaisa: w.balancePaisa.toString(),
      balanceFormatted: formatPaisa(w.balancePaisa),
      isDefault: w.isDefault,
      isActive: w.isActive,
    })),
    tags: tags.map((t) => ({
      id: t.id,
      name: t.name,
      color: t.color,
    })),
  };
}

export async function updateShopSettingsAction(input: {
  name?: string;
  fullName?: string;
  phone?: string;
  address?: string;
  tagline?: string;
  logoUrl?: string | null;
  primaryColor?: string;
  accentColor?: string;
  newOwnerPin?: string;
  lateFeeEnabled?: boolean;
  lateFeeFlatPkr?: string;
  monthlySettlementDay?: number;
  defaultCreditLimitPkr?: string;
  thermalFooterUrdu?: string;
  thermalPaperWidthMm?: number;
}) {
  const { shop, user } = await requireCurrentShop();
  const meta = await getRequestMeta();

  let ownerPinHash: string | undefined = undefined;
  if (input.newOwnerPin && input.newOwnerPin.length >= 4) {
    ownerPinHash = await hash(input.newOwnerPin);
  }

  const lateFeeFlatPaisa = input.lateFeeFlatPkr
    ? pkrStringToPaisa(input.lateFeeFlatPkr)
    : undefined;
  const defaultCreditLimitPaisa = input.defaultCreditLimitPkr
    ? pkrStringToPaisa(input.defaultCreditLimitPkr)
    : undefined;

  const current = await prisma.shopSettings.findUnique({
    where: { shopId: shop.id },
  });

  const themeObj = current?.themeColors && typeof current.themeColors === "object"
    ? (current.themeColors as Record<string, string | undefined>)
    : {};
  const updatedTheme = {
    primary: input.primaryColor || themeObj.primary || "#15803d",
    accent: input.accentColor || themeObj.accent || "#0f766e",
  };

  const updated = await prisma.shopSettings.upsert({
    where: { shopId: shop.id },
    create: {
      shopId: shop.id,
      name: input.name?.trim() || "KKGS",
      fullName: input.fullName?.trim() || "Kamran Karyana General Store",
      phone: input.phone?.trim() || "+92-300-0000000",
      address: input.address?.trim() || "Pakistan",
      tagline: input.tagline?.trim() || "Aap ka bharosa, hamari pehchan",
      logoUrl: input.logoUrl ?? null,
      themeColors: updatedTheme,
      ownerPinHash,
      lateFeeEnabled: input.lateFeeEnabled ?? false,
      lateFeeFlatPaisa: lateFeeFlatPaisa ?? 0n,
      monthlySettlementDay: input.monthlySettlementDay ?? 1,
      defaultCreditLimitPaisa,
      thermalFooterUrdu: input.thermalFooterUrdu?.trim() || "تشریف آوری کا شکریہ — کامران کریانہ جنرل اسٹور",
      thermalPaperWidthMm: input.thermalPaperWidthMm ?? 58,
    },
    update: {
      name: input.name?.trim() || undefined,
      fullName: input.fullName?.trim() || undefined,
      phone: input.phone?.trim() || undefined,
      address: input.address?.trim() || undefined,
      tagline: input.tagline?.trim() || undefined,
      logoUrl: input.logoUrl !== undefined ? input.logoUrl : undefined,
      themeColors: updatedTheme,
      ownerPinHash: ownerPinHash ?? undefined,
      lateFeeEnabled: input.lateFeeEnabled !== undefined ? input.lateFeeEnabled : undefined,
      lateFeeFlatPaisa: lateFeeFlatPaisa !== undefined ? lateFeeFlatPaisa : undefined,
      monthlySettlementDay: input.monthlySettlementDay !== undefined ? input.monthlySettlementDay : undefined,
      defaultCreditLimitPaisa: defaultCreditLimitPaisa !== undefined ? defaultCreditLimitPaisa : undefined,
      thermalFooterUrdu: input.thermalFooterUrdu?.trim() || undefined,
      thermalPaperWidthMm: input.thermalPaperWidthMm || undefined,
    },
  });

  await createAuditLog({
    shopId: shop.id,
    actorId: user.id,
    action: "UPDATE_SHOP_SETTINGS",
    entityType: "SHOP_SETTINGS",
    entityId: updated.id,
    summary: `Updated settings for shop ${shop.slug}`,
    ipAddress: meta.ipAddress,
  });

  revalidatePath("/settings/shop");
  return { success: true };
}

export async function createWalletAccountAction(input: {
  name: string;
  type: WalletType;
  accountNumber?: string;
  openingBalancePkr?: string;
  isDefault?: boolean;
}) {
  const { shop, user } = await requireCurrentShop();
  const meta = await getRequestMeta();

  const openingBalancePaisa = input.openingBalancePkr ? pkrStringToPaisa(input.openingBalancePkr) : 0n;

  if (input.isDefault) {
    await prisma.walletAccount.updateMany({
      where: { shopId: shop.id },
      data: { isDefault: false },
    });
  }

  const wallet = await prisma.walletAccount.create({
    data: {
      shopId: shop.id,
      name: input.name.trim(),
      type: input.type,
      accountNumber: input.accountNumber?.trim() || null,
      openingBalancePaisa,
      balancePaisa: openingBalancePaisa,
      isDefault: input.isDefault ?? false,
    },
  });

  await createAuditLog({
    shopId: shop.id,
    actorId: user.id,
    action: "CREATE_WALLET",
    entityType: "SHOP_SETTINGS",
    entityId: wallet.id,
    summary: `Created wallet ${wallet.name} (${wallet.type}) with opening balance ${formatPaisa(openingBalancePaisa)}`,
    ipAddress: meta.ipAddress,
  });

  revalidatePath("/settings/shop");
  return { success: true, walletId: wallet.id };
}

export async function createPartyTagAction(name: string, color = "#15803d") {
  const { shop } = await requireCurrentShop();

  const tag = await prisma.partyTag.upsert({
    where: { shopId_name: { shopId: shop.id, name: name.trim() } },
    update: { color },
    create: { shopId: shop.id, name: name.trim(), color },
  });

  revalidatePath("/parties");
  revalidatePath("/settings/shop");
  return { success: true, tagId: tag.id };
}

export async function deletePartyTagAction(tagId: string) {
  const { shop } = await requireCurrentShop();

  await prisma.partyTag.deleteMany({
    where: { id: tagId, shopId: shop.id },
  });

  revalidatePath("/parties");
  revalidatePath("/settings/shop");
  return { success: true };
}

export interface AllSettingsPayload {
  shop: {
    name: string;
    fullName: string;
    phone: string;
    address: string;
    tagline: string;
    taxNumber: string;
    businessHours: string;
  };
  receipts: {
    thermalFooterUrdu: string;
    thermalPaperWidthMm: number;
    showReceiptQr: boolean;
    showShopContact: boolean;
  };
  reminders: {
    quietHoursEnabled: boolean;
    quietHoursStart: string;
    quietHoursEnd: string;
    pausePrayer: boolean;
    defaultDueDays: number;
  };
  language: {
    language: "en" | "ur";
    numberFormat: "en-PK" | "en-US";
    motionLevel: "full" | "reduced" | "off";
    decorativeArt: boolean;
    density: "comfortable" | "compact";
  };
  notifications: {
    dailyClosingEmail: boolean;
    newOrderAlert: boolean;
    lowStockAlert: boolean;
    whatsappReceipts: boolean;
  };
  payments: {
    easypaisaTitle: string;
    easypaisaNumber: string;
    jazzcashTitle: string;
    jazzcashNumber: string;
    bankName: string;
    bankTitle: string;
    bankIban: string;
    bankBranch: string;
  };
  integrations: {
    googleDriveConnected: boolean;
    googleDriveLastSync: string;
    whatsappApiStatus: string;
    printerType: string;
  };
}

export async function getAllSettingsAction(): Promise<{
  settings: AllSettingsPayload;
  isOwner: boolean;
}> {
  const { shop, user } = await requireCurrentShop();

  const shopSettings = await prisma.shopSettings.findUnique({
    where: { shopId: shop.id },
  });

  const rawDetails = (shopSettings?.paymentDetails as Record<string, unknown>) || {};
  const storedShop = (rawDetails.shopDetails as Record<string, string>) || {};
  const storedReceipts = (rawDetails.receipts as Record<string, unknown>) || {};
  const storedReminders = (rawDetails.reminders as Record<string, unknown>) || {};
  const storedLang = (rawDetails.language as Record<string, unknown>) || {};
  const storedNotifs = (rawDetails.notifications as Record<string, unknown>) || {};
  const storedPayments = (rawDetails.payments as Record<string, string>) || {};
  const storedIntegrations = (rawDetails.integrations as Record<string, unknown>) || {};

  const payload: AllSettingsPayload = {
    shop: {
      name: shopSettings?.name || "KKGS",
      fullName: shopSettings?.fullName || "Kamran Karyana General Store",
      phone: shopSettings?.phone || "+92-300-0000000",
      address: shopSettings?.address || "Main Bazaar, Pakistan",
      tagline: shopSettings?.tagline || "Aap ka bharosa, hamari pehchan",
      taxNumber: storedShop.taxNumber || "",
      businessHours: storedShop.businessHours || "Monday - Saturday: 08:00 AM - 11:00 PM",
    },
    receipts: {
      thermalFooterUrdu: shopSettings?.thermalFooterUrdu || "تشریف آوری کا شکریہ — کامران کریانہ جنرل اسٹور",
      thermalPaperWidthMm: shopSettings?.thermalPaperWidthMm || 58,
      showReceiptQr: storedReceipts.showReceiptQr !== false,
      showShopContact: storedReceipts.showShopContact !== false,
    },
    reminders: {
      quietHoursEnabled: storedReminders.quietHoursEnabled !== false,
      quietHoursStart: (storedReminders.quietHoursStart as string) || "21:00",
      quietHoursEnd: (storedReminders.quietHoursEnd as string) || "09:00",
      pausePrayer: storedReminders.pausePrayer !== false,
      defaultDueDays: Number(storedReminders.defaultDueDays) || 15,
    },
    language: {
      language: (storedLang.language as "en" | "ur") || "ur",
      numberFormat: (storedLang.numberFormat as "en-PK" | "en-US") || "en-PK",
      motionLevel: (storedLang.motionLevel as "full" | "reduced" | "off") || "full",
      decorativeArt: storedLang.decorativeArt !== false,
      density: (storedLang.density as "comfortable" | "compact") || "comfortable",
    },
    notifications: {
      dailyClosingEmail: storedNotifs.dailyClosingEmail !== false,
      newOrderAlert: storedNotifs.newOrderAlert !== false,
      lowStockAlert: storedNotifs.lowStockAlert !== false,
      whatsappReceipts: storedNotifs.whatsappReceipts !== false,
    },
    payments: {
      easypaisaTitle: storedPayments.easypaisaTitle || "Kamran Khan",
      easypaisaNumber: storedPayments.easypaisaNumber || "0300-1234567",
      jazzcashTitle: storedPayments.jazzcashTitle || "Kamran Khan",
      jazzcashNumber: storedPayments.jazzcashNumber || "0301-7654321",
      bankName: storedPayments.bankName || "Meezan Bank Limited",
      bankTitle: storedPayments.bankTitle || "Kamran Karyana General Store",
      bankIban: storedPayments.bankIban || "PK12MEZN0001234567890123",
      bankBranch: storedPayments.bankBranch || "Main Branch, 0102",
    },
    integrations: {
      googleDriveConnected: Boolean(storedIntegrations.googleDriveConnected),
      googleDriveLastSync: (storedIntegrations.googleDriveLastSync as string) || "2026-11-30 02:00 AM PKT",
      whatsappApiStatus: (storedIntegrations.whatsappApiStatus as string) || "CONNECTED",
      printerType: (storedIntegrations.printerType as string) || "ESC/POS 58mm Thermal",
    },
  };

  return {
    settings: payload,
    isOwner: user.role === "OWNER" || user.role === "SUPER_ADMIN",
  };
}

export async function saveAllSettingsAction(
  updates: Partial<AllSettingsPayload>
): Promise<{ success: boolean; message: string }> {
  const { shop, user } = await requireCurrentShop();
  const meta = await getRequestMeta();

  const current = await prisma.shopSettings.findUnique({
    where: { shopId: shop.id },
  });

  const existingDetails = (current?.paymentDetails as Record<string, unknown>) || {};

  const updatedDetails = {
    ...existingDetails,
    shopDetails: {
      ...((existingDetails.shopDetails as Record<string, unknown>) || {}),
      ...(updates.shop || {}),
    },
    receipts: {
      ...((existingDetails.receipts as Record<string, unknown>) || {}),
      ...(updates.receipts || {}),
    },
    reminders: {
      ...((existingDetails.reminders as Record<string, unknown>) || {}),
      ...(updates.reminders || {}),
    },
    language: {
      ...((existingDetails.language as Record<string, unknown>) || {}),
      ...(updates.language || {}),
    },
    notifications: {
      ...((existingDetails.notifications as Record<string, unknown>) || {}),
      ...(updates.notifications || {}),
    },
    payments: {
      ...((existingDetails.payments as Record<string, unknown>) || {}),
      ...(updates.payments || {}),
    },
    integrations: {
      ...((existingDetails.integrations as Record<string, unknown>) || {}),
      ...(updates.integrations || {}),
    },
  };

  await prisma.shopSettings.update({
    where: { shopId: shop.id },
    data: {
      name: updates.shop?.name?.trim() || undefined,
      fullName: updates.shop?.fullName?.trim() || undefined,
      phone: updates.shop?.phone?.trim() || undefined,
      address: updates.shop?.address?.trim() || undefined,
      tagline: updates.shop?.tagline?.trim() || undefined,
      thermalFooterUrdu: updates.receipts?.thermalFooterUrdu?.trim() || undefined,
      thermalPaperWidthMm: updates.receipts?.thermalPaperWidthMm || undefined,
      paymentDetails: updatedDetails,
    },
  });

  await createAuditLog({
    shopId: shop.id,
    actorId: user.id,
    action: "UPDATE_SHOP_SETTINGS",
    entityType: "SHOP_SETTINGS",
    entityId: shop.id,
    summary: `Updated full settings for shop ${shop.slug}`,
    ipAddress: meta.ipAddress,
  });

  revalidatePath("/app/settings");
  revalidatePath("/settings");
  revalidatePath("/settings/shop");

  return {
    success: true,
    message: "ترتیبات کامیابی سے محفوظ ہو گئیں (Settings saved successfully)",
  };
}

