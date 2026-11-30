"use server";

import crypto from "crypto";
import { z } from "zod";
import { prisma } from "@/lib/db/prisma";
import { requireShopMember } from "@/server/authz";
import { formatPaisa } from "@/server/money";
import { createAuditChainEntry } from "@/server/audit";
import { PaymentMethod, ReceiptType, TransactionType } from "@/generated/prisma/client";

export const CompletePosSaleInputSchema = z.object({
  items: z.array(
    z.object({
      productId: z.string(),
      quantity: z.number().int().positive(),
      discountPaisa: z.number().int().default(0),
    })
  ),
  paymentType: z.enum(["CASH", "UDHAAR", "EASYPAISA", "JAZZCASH", "BANK", "SPLIT"]),
  partyId: z.string().optional(),
  cashTenderedPaisa: z.number().int().optional(),
  customerPhone: z.string().optional(),
});

export type CompletePosSaleInput = z.infer<typeof CompletePosSaleInputSchema>;

export interface PriceUpdatePreviewDto {
  productId: string;
  name: string;
  currentPricePaisa: string;
  newPricePaisa: string;
  formattedCurrent: string;
  formattedNew: string;
}

export const BulkPriceUpdateInputSchema = z.object({
  categoryId: z.string().optional(),
  adjustmentType: z.enum(["PERCENTAGE", "FIXED"]),
  adjustmentValue: z.number(),
  previewOnly: z.boolean().default(false),
});

export type BulkPriceUpdateInput = z.infer<typeof BulkPriceUpdateInputSchema>;

/**
 * 2.6 POS: completePosSaleAction(input)
 */
export async function completePosSaleAction(
  rawInput: unknown,
  shopIdParam?: string
): Promise<{ success: true; receiptNumber: string; changePaisa: string; receiptUrl: string }> {
  const { user, shopId } = await requireShopMember(shopIdParam, "OPERATE_POS");
  const input = CompletePosSaleInputSchema.parse(rawInput);

  if (input.paymentType === "UDHAAR" && !input.partyId) {
    throw new Error("Party ID is required when payment type is UDHAAR");
  }

  return prisma.$transaction(async (tx) => {
    // 1. Fetch products
    const productIds = input.items.map((i) => i.productId);
    const products = await tx.product.findMany({
      where: { id: { in: productIds }, shopId, deletedAt: null },
    });

    const productMap = new Map(products.map((p) => [p.id, p]));

    let subtotalPaisa = 0n;
    let totalDiscountPaisa = 0n;

    const lineItemsData: Array<{
      productId: string;
      name: string;
      quantityMilli: number;
      ratePaisa: bigint;
      totalPaisa: bigint;
      discountPaisa: bigint;
    }> = [];

    for (const item of input.items) {
      const prod = productMap.get(item.productId);
      if (!prod) {
        throw new Error(`Product ${item.productId} not found`);
      }

      const itemTotal = prod.retailPricePaisa * BigInt(item.quantity);
      const discount = BigInt(item.discountPaisa);
      const finalLineTotal = itemTotal - discount;

      subtotalPaisa += itemTotal;
      totalDiscountPaisa += discount;

      lineItemsData.push({
        productId: prod.id,
        name: prod.name,
        quantityMilli: item.quantity * 1000,
        ratePaisa: prod.retailPricePaisa,
        totalPaisa: finalLineTotal,
        discountPaisa: discount,
      });

      // Decrement stock
      await tx.product.update({
        where: { id: prod.id },
        data: {
          currentStockMilli: { decrement: item.quantity * 1000 },
        },
      });
    }

    const totalPaisa = subtotalPaisa - totalDiscountPaisa;
    const cashTendered = input.cashTenderedPaisa ? BigInt(input.cashTenderedPaisa) : totalPaisa;
    const changePaisa = cashTendered > totalPaisa ? cashTendered - totalPaisa : 0n;

    // 2. Receipt sequence
    const year = new Date().getFullYear();
    const count = await tx.receipt.count({ where: { shopId } });
    const receiptNumber = `KKGS-${year}-${String(count + 1).padStart(6, "0")}`;

    let convertedTxId: string | null = null;

    // 3. If UDHAAR, create transaction & update party balance
    if (input.paymentType === "UDHAAR" && input.partyId) {
      const party = await tx.party.findUnique({
        where: { id: input.partyId },
      });

      if (!party || party.shopId !== shopId) {
        throw new Error("Customer party not found");
      }

      const newBalance = party.balancePaisa + totalPaisa;

      const createdTx = await tx.transaction.create({
        data: {
          shopId,
          partyId: party.id,
          createdById: user.id,
          type: TransactionType.UDHAAR_GIVEN,
          amountPaisa: totalPaisa,
          runningBalancePaisa: newBalance,
          itemNote: `POS Sale #${receiptNumber}`,
          paymentMethod: PaymentMethod.CASH,
          transactionDate: new Date(),
        },
      });

      await tx.party.update({
        where: { id: party.id },
        data: { balancePaisa: newBalance },
      });

      convertedTxId = createdTx.id;
    }

    // 4. Create POS sale record
    await tx.posSale.create({
      data: {
        shopId,
        createdById: user.id,
        receiptNumber,
        subtotalPaisa,
        discountPaisa: totalDiscountPaisa,
        totalPaisa,
        amountPaidPaisa: cashTendered,
        changePaisa,
        paymentMethod: input.paymentType as PaymentMethod,
        partyId: input.partyId ?? null,
        convertedTransactionId: convertedTxId,
        items: {
          create: lineItemsData.map((l) => ({
            productId: l.productId,
            name: l.name,
            quantityMilli: l.quantityMilli,
            unit: "PIECE",
            ratePaisa: l.ratePaisa,
            lineTotalPaisa: l.totalPaisa,
          })),
        },
      },
    });

    // 5. Create Receipt record
    const contentHash = crypto
      .createHash("sha256")
      .update(`${receiptNumber}:${totalPaisa}:0:${totalPaisa}`)
      .digest("hex");
    const publicTokenHash = crypto
      .createHash("sha256")
      .update(`${receiptNumber}:${Date.now()}:${Math.random()}`)
      .digest("hex");
    const expiresAt = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000);

    const receipt = await tx.receipt.create({
      data: {
        shopId,
        partyId: input.partyId ?? null,
        transactionId: convertedTxId,
        number: receiptNumber,
        type: ReceiptType.POS_SALE,
        amountPaisa: totalPaisa,
        balanceBeforePaisa: 0n,
        balanceAfterPaisa: totalPaisa,
        contentHash,
        publicTokenHash,
        expiresAt,
      },
    });

    return {
      success: true,
      receiptNumber,
      changePaisa: changePaisa.toString(),
      receiptUrl: `/r/${receipt.id}`,
    };
  });
}

/**
 * 2.6 POS: bulkPriceUpdateAction(input)
 */
export async function bulkPriceUpdateAction(
  rawInput: unknown,
  shopIdParam?: string
): Promise<{ success: true; updatedCount: number; previewItems?: PriceUpdatePreviewDto[] }> {
  const { user, shopId } = await requireShopMember(shopIdParam, "BULK_PRICE_UPDATE");
  const input = BulkPriceUpdateInputSchema.parse(rawInput);

  const where: any = {
    shopId,
    deletedAt: null,
  };
  if (input.categoryId) {
    where.categoryId = input.categoryId;
  }

  const products = await prisma.product.findMany({
    where,
    select: { id: true, name: true, retailPricePaisa: true },
  });

  const previewItems: PriceUpdatePreviewDto[] = products.map((p) => {
    let newPrice = p.retailPricePaisa;
    if (input.adjustmentType === "PERCENTAGE") {
      const delta = (p.retailPricePaisa * BigInt(Math.round(input.adjustmentValue))) / 100n;
      newPrice = p.retailPricePaisa + delta;
    } else {
      const fixedPaisa = BigInt(Math.round(input.adjustmentValue * 100));
      newPrice = p.retailPricePaisa + fixedPaisa;
    }
    if (newPrice < 0n) newPrice = 0n;

    return {
      productId: p.id,
      name: p.name,
      currentPricePaisa: p.retailPricePaisa.toString(),
      newPricePaisa: newPrice.toString(),
      formattedCurrent: formatPaisa(p.retailPricePaisa),
      formattedNew: formatPaisa(newPrice),
    };
  });

  if (input.previewOnly) {
    return {
      success: true,
      updatedCount: previewItems.length,
      previewItems,
    };
  }

  // Execute bulk update
  await prisma.$transaction(async (tx) => {
    for (const item of previewItems) {
      await tx.product.update({
        where: { id: item.productId },
        data: { retailPricePaisa: BigInt(item.newPricePaisa) },
      });
    }

    await createAuditChainEntry(
      {
        shopId,
        actorId: user.id,
        action: "BULK_PRICE_UPDATE",
        entityType: "PRODUCT_CATALOG",
        entityId: input.categoryId || "ALL_CATEGORIES",
        summary: `Updated prices for ${previewItems.length} products (${input.adjustmentType}: ${input.adjustmentValue})`,
      },
      tx
    );
  });

  return {
    success: true,
    updatedCount: previewItems.length,
    previewItems,
  };
}
