"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db/prisma";
import { requireCurrentShop } from "@/lib/ledger/context";
import { formatPaisa, pkrStringToPaisa } from "@/lib/money";
import {
  computePosCartTotals,
  computeChangePaisa,
  generateReceiptNumber,
  type CartLineItem,
} from "@/lib/pos/cart-math";
import { calculateNewBalance } from "@/lib/ledger/calculations";
import { createAuditLog } from "@/lib/ledger/audit";
import { getRequestMeta } from "@/lib/auth/guards";
import {
  ItemUnit,
  PaymentMethod,
  PartyType,
  TransactionType,
} from "@/generated/prisma/enums";

export interface PosSaleItemInput {
  name: string;
  urduName?: string | null;
  quantityMilli: number;
  unit: ItemUnit;
  ratePkr: string;
}

export interface CreatePosSaleFormInput {
  items: PosSaleItemInput[];
  discountPkr?: string;
  amountPaidPkr: string;
  paymentMethod: PaymentMethod;
  walletAccountId?: string | null;
  partyId?: string | null;
  clientMutationId?: string | null;
}

export async function createPosSaleAction(input: CreatePosSaleFormInput) {
  const { user, shop } = await requireCurrentShop();
  const meta = await getRequestMeta();

  if (!input.items || input.items.length === 0) {
    throw new Error("Cart cannot be empty");
  }

  const cartItems: CartLineItem[] = input.items.map((i) => {
    const ratePaisa = pkrStringToPaisa(i.ratePkr);
    if (ratePaisa <= 0n) {
      throw new Error("Rate must be positive");
    }
    return {
      name: i.name.trim(),
      urduName: i.urduName?.trim() || null,
      quantityMilli: i.quantityMilli,
      unit: i.unit,
      ratePaisa,
    };
  });

  const discountPaisa = input.discountPkr ? pkrStringToPaisa(input.discountPkr) : 0n;
  if (discountPaisa < 0n) {
    throw new Error("Discount cannot be negative");
  }
  const { subtotalPaisa, totalPaisa } = computePosCartTotals(cartItems, discountPaisa);

  const amountPaidPaisa = pkrStringToPaisa(input.amountPaidPkr);
  const { changePaisa, remainingDebtPaisa } = computeChangePaisa(totalPaisa, amountPaidPaisa);

  if (remainingDebtPaisa > 0n && !input.partyId) {
    throw new Error("Customer must be selected for unpaid / udhaar balance");
  }

  return prisma.$transaction(async (tx) => {
    const saleCount = await tx.posSale.count({ where: { shopId: shop.id } });
    const receiptNumber = generateReceiptNumber(shop.slug, saleCount);

    let walletAccountId = input.walletAccountId ?? null;
    if (amountPaidPaisa > 0n && !walletAccountId) {
      const defaultWallet = await tx.walletAccount.findFirst({
        where: { shopId: shop.id, isDefault: true, isActive: true },
      });
      if (defaultWallet) walletAccountId = defaultWallet.id;
    }

    // 1. Create PosSale
    const posSale = await tx.posSale.create({
      data: {
        shopId: shop.id,
        receiptNumber,
        subtotalPaisa,
        discountPaisa,
        totalPaisa,
        amountPaidPaisa,
        changePaisa,
        paymentMethod: input.paymentMethod,
        walletAccountId,
        partyId: input.partyId || null,
        createdById: user.id,
        clientMutationId: input.clientMutationId || null,
        items: {
          create: cartItems.map((item) => ({
            name: item.name,
            urduName: item.urduName,
            quantityMilli: item.quantityMilli,
            unit: item.unit,
            ratePaisa: item.ratePaisa,
            lineTotalPaisa: (BigInt(item.quantityMilli) * item.ratePaisa + 500n) / 1000n,
          })),
        },
      },
    });

    // 2. Adjust wallet for amount paid
    if (walletAccountId && amountPaidPaisa > 0n) {
      await tx.walletAccount.update({
        where: { id: walletAccountId },
        data: { balancePaisa: { increment: amountPaidPaisa } },
      });
    }

    // 3. If remaining debt exists, automatically post to customer's Khata
    let linkedTxId: string | null = null;
    if (input.partyId && remainingDebtPaisa > 0n) {
      const party = await tx.party.findUnique({
        where: { id: input.partyId },
      });

      if (party && party.shopId === shop.id) {
        const { newBalancePaisa, consumedAdvancePaisa } = calculateNewBalance(
          PartyType.CUSTOMER,
          party.balancePaisa,
          TransactionType.UDHAAR_GIVEN,
          remainingDebtPaisa
        );

        await tx.party.update({
          where: { id: party.id },
          data: { balancePaisa: newBalancePaisa },
        });

        const createdLedgerTx = await tx.transaction.create({
          data: {
            shopId: shop.id,
            partyId: party.id,
            createdById: user.id,
            type: TransactionType.UDHAAR_GIVEN,
            amountPaisa: remainingDebtPaisa,
            consumedAdvancePaisa,
            runningBalancePaisa: newBalancePaisa,
            itemNote: `Counter POS Bill #${receiptNumber}`,
            transactionDate: new Date(),
          },
        });

        linkedTxId = createdLedgerTx.id;

        await tx.posSale.update({
          where: { id: posSale.id },
          data: { convertedTransactionId: createdLedgerTx.id },
        });
      }
    }

    await createAuditLog(
      {
        shopId: shop.id,
        actorId: user.id,
        action: "CREATE_POS_SALE",
        entityType: "TRANSACTION",
        entityId: posSale.id,
        partyId: input.partyId || null,
        summary: `POS Sale #${receiptNumber} Total: ${formatPaisa(totalPaisa)} (Paid: ${formatPaisa(amountPaidPaisa)}, Udhaar: ${formatPaisa(remainingDebtPaisa)})`,
        afterJson: {
          receiptNumber,
          totalPaisa: totalPaisa.toString(),
          amountPaidPaisa: amountPaidPaisa.toString(),
          remainingDebtPaisa: remainingDebtPaisa.toString(),
          linkedTxId,
        },
        ipAddress: meta.ipAddress,
      },
      tx
    );

    revalidatePath("/pos");
    revalidatePath("/transactions");
    revalidatePath("/cashbook");
    if (input.partyId) revalidatePath(`/parties/${input.partyId}`);

    return {
      success: true,
      saleId: posSale.id,
      receiptNumber,
      totalFormatted: formatPaisa(totalPaisa),
      amountPaidFormatted: formatPaisa(amountPaidPaisa),
      changeFormatted: formatPaisa(changePaisa),
      debtFormatted: remainingDebtPaisa > 0n ? formatPaisa(remainingDebtPaisa) : null,
    };
  });
}

export async function createSaleReturnAction(input: {
  posSaleId?: string | null;
  partyId?: string | null;
  reason: string;
  refundMethod: PaymentMethod;
  creditToAdvance?: boolean;
  walletAccountId?: string | null;
  items: Array<{
    name: string;
    quantityMilli: number;
    unit: ItemUnit;
    ratePkr: string;
  }>;
}) {
  const { user, shop } = await requireCurrentShop();
  const meta = await getRequestMeta();

  if (!input.items || input.items.length === 0) {
    throw new Error("No return items specified");
  }

  let totalRefundPaisa = 0n;
  const itemsData = input.items.map((i) => {
    const ratePaisa = pkrStringToPaisa(i.ratePkr);
    if (ratePaisa <= 0n) {
      throw new Error("Rate must be positive");
    }
    const lineRefund = (BigInt(i.quantityMilli) * ratePaisa + 500n) / 1000n;
    totalRefundPaisa += lineRefund;
    return {
      name: i.name.trim(),
      quantityMilli: i.quantityMilli,
      unit: i.unit,
      ratePaisa,
      lineRefundPaisa: lineRefund,
    };
  });

  return prisma.$transaction(async (tx) => {
    // If credit to customer advance
    if (input.creditToAdvance && input.partyId) {
      const party = await tx.party.findUnique({ where: { id: input.partyId } });
      if (!party || party.shopId !== shop.id) throw new Error("Party not found");

      const newBalance = party.balancePaisa - totalRefundPaisa;
      await tx.party.update({
        where: { id: party.id },
        data: { balancePaisa: newBalance },
      });

      await tx.transaction.create({
        data: {
          shopId: shop.id,
          partyId: party.id,
          createdById: user.id,
          type: TransactionType.RETURN_CREDIT,
          amountPaisa: totalRefundPaisa,
          runningBalancePaisa: newBalance,
          itemNote: `Sale Return Refund: ${input.reason}`,
          paymentMethod: PaymentMethod.CREDIT_ADJUSTMENT,
        },
      });
    } else if (input.walletAccountId) {
      // Deduct cash from wallet
      await tx.walletAccount.update({
        where: { id: input.walletAccountId },
        data: { balancePaisa: { decrement: totalRefundPaisa } },
      });
    }

    const saleReturn = await tx.saleReturn.create({
      data: {
        shopId: shop.id,
        posSaleId: input.posSaleId || null,
        partyId: input.partyId || null,
        reason: input.reason.trim(),
        totalRefundPaisa,
        refundMethod: input.refundMethod,
        creditToAdvance: input.creditToAdvance ?? false,
        walletAccountId: input.walletAccountId || null,
        createdById: user.id,
        items: {
          create: itemsData,
        },
      },
    });

    await createAuditLog(
      {
        shopId: shop.id,
        actorId: user.id,
        action: "SALE_RETURN",
        entityType: "TRANSACTION",
        entityId: saleReturn.id,
        partyId: input.partyId || null,
        summary: `Sale return of ${formatPaisa(totalRefundPaisa)}. Reason: ${input.reason}`,
        afterJson: {
          returnId: saleReturn.id,
          totalRefundPaisa: totalRefundPaisa.toString(),
        },
        ipAddress: meta.ipAddress,
      },
      tx
    );

    revalidatePath("/pos");
    revalidatePath("/returns");
    revalidatePath("/cashbook");
    if (input.partyId) revalidatePath(`/parties/${input.partyId}`);

    return {
      success: true,
      returnId: saleReturn.id,
      totalRefundFormatted: formatPaisa(totalRefundPaisa),
    };
  });
}

export async function getPosHistoryAction(limit = 50) {
  const { shop } = await requireCurrentShop();

  const sales = await prisma.posSale.findMany({
    where: { shopId: shop.id },
    orderBy: { createdAt: "desc" },
    take: limit,
    include: {
      party: { select: { id: true, name: true, khataNumber: true } },
      items: true,
      createdBy: { select: { id: true, name: true } },
    },
  });

  return sales.map((s) => ({
    id: s.id,
    receiptNumber: s.receiptNumber,
    subtotalFormatted: formatPaisa(s.subtotalPaisa),
    discountFormatted: formatPaisa(s.discountPaisa),
    totalFormatted: formatPaisa(s.totalPaisa),
    amountPaidFormatted: formatPaisa(s.amountPaidPaisa),
    changeFormatted: formatPaisa(s.changePaisa),
    paymentMethod: s.paymentMethod,
    partyName: s.party?.name ?? null,
    partyKhataNumber: s.party?.khataNumber ?? null,
    itemCount: s.items.length,
    createdByName: s.createdBy.name ?? "Staff",
    createdAt: s.createdAt.toISOString(),
  }));
}

export async function getSaleReturnsAction(limit = 50) {
  const { shop } = await requireCurrentShop();

  const returns = await prisma.saleReturn.findMany({
    where: { shopId: shop.id },
    orderBy: { createdAt: "desc" },
    take: limit,
    include: {
      party: { select: { id: true, name: true, khataNumber: true } },
      items: true,
      createdBy: { select: { id: true, name: true } },
    },
  });

  return returns.map((r) => ({
    id: r.id,
    reason: r.reason,
    totalRefundFormatted: formatPaisa(r.totalRefundPaisa),
    refundMethod: r.refundMethod,
    creditToAdvance: r.creditToAdvance,
    partyName: r.party?.name ?? null,
    itemCount: r.items.length,
    createdByName: r.createdBy.name ?? "Staff",
    createdAt: r.createdAt.toISOString(),
  }));
}
