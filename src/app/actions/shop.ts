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
