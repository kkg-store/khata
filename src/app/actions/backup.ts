"use server";

import { prisma } from "@/lib/db/prisma";
import { requireCurrentShop } from "@/lib/ledger/context";
import {
  BackupPayload,
  encryptBackupPayload,
  decryptBackupPayload,
} from "@/lib/security/backup";

export async function exportShopBackupAction() {
  const { user, shop } = await requireCurrentShop();

  const [settings, parties, transactions, products, categories, wallets] =
    await Promise.all([
      prisma.shopSettings.findUnique({ where: { shopId: shop.id } }),
      prisma.party.findMany({ where: { shopId: shop.id } }),
      prisma.transaction.findMany({
        where: { shopId: shop.id },
        take: 5000,
        orderBy: { transactionDate: "desc" },
      }),
      prisma.product.findMany({ where: { shopId: shop.id } }),
      prisma.category.findMany({ where: { shopId: shop.id } }),
      prisma.walletAccount.findMany({ where: { shopId: shop.id } }),
    ]);

  const serializeBigInts = (obj: unknown): unknown => {
    return JSON.parse(
      JSON.stringify(obj, (_, v) => (typeof v === "bigint" ? v.toString() : v))
    );
  };

  const shopName = shop.settings?.name || "KKGS";

  const payload: BackupPayload = {
    version: "1.0",
    timestamp: new Date().toISOString(),
    shopId: shop.id,
    shopName,
    data: {
      settings: serializeBigInts(settings),
      parties: serializeBigInts(parties) as unknown[],
      transactions: serializeBigInts(transactions) as unknown[],
      products: serializeBigInts(products) as unknown[],
      categories: serializeBigInts(categories) as unknown[],
      wallets: serializeBigInts(wallets) as unknown[],
    },
  };

  const { encryptedBase64, checksumSha256 } = encryptBackupPayload(payload);
  const dateStr = new Date().toISOString().split("T")[0];

  return {
    success: true,
    fileName: `kkgs-backup-${shopName.toLowerCase().replace(/\s+/g, "-")}-${dateStr}.kkgs`,
    encryptedBase64,
    checksumSha256,
    recordCounts: {
      parties: parties.length,
      transactions: transactions.length,
      products: products.length,
    },
  };
}

export async function verifyBackupAction(encryptedBase64: string) {
  try {
    const payload = decryptBackupPayload(encryptedBase64);
    return {
      valid: true,
      shopName: payload.shopName,
      timestamp: payload.timestamp,
      version: payload.version,
      partyCount: payload.data.parties.length,
      transactionCount: payload.data.transactions.length,
      productCount: payload.data.products.length,
    };
  } catch (err: unknown) {
    return {
      valid: false,
      error: (err as Error).message || "Decryption failed or invalid key",
    };
  }
}
