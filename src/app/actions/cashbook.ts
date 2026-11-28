"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db/prisma";
import { requireCurrentShop } from "@/lib/ledger/context";
import { formatPaisa, pkrStringToPaisa } from "@/lib/money";
import {
  computePhysicalCashPaisa,
  evaluateCashMismatch,
  type DenominationCountMap,
} from "@/lib/cashbook/denominations";
import { createAuditLog } from "@/lib/ledger/audit";
import { getRequestMeta } from "@/lib/auth/guards";
import type { Prisma } from "@/generated/prisma/client";

export async function createExpenseAction(input: {
  category: string;
  amountPkr: string;
  walletAccountId?: string | null;
  note?: string | null;
  attachmentUrl?: string | null;
  expenseDate?: string | null;
}) {
  const { user, shop } = await requireCurrentShop();
  const meta = await getRequestMeta();

  const amountPaisa = pkrStringToPaisa(input.amountPkr);
  if (amountPaisa <= 0n) {
    throw new Error("Expense amount must be greater than zero");
  }

  const expenseDate = input.expenseDate ? new Date(input.expenseDate) : new Date();

  return prisma.$transaction(async (tx) => {
    // Deduct from wallet if specified
    if (input.walletAccountId) {
      const wallet = await tx.walletAccount.findUnique({
        where: { id: input.walletAccountId },
      });
      if (!wallet || wallet.shopId !== shop.id) {
        throw new Error("Wallet account not found in this shop");
      }

      await tx.walletAccount.update({
        where: { id: wallet.id },
        data: { balancePaisa: { decrement: amountPaisa } },
      });
    }

    const created = await tx.expense.create({
      data: {
        shopId: shop.id,
        category: input.category.trim().toUpperCase(),
        amountPaisa,
        walletAccountId: input.walletAccountId || null,
        note: input.note?.trim() || null,
        attachmentUrl: input.attachmentUrl || null,
        expenseDate,
        createdById: user.id,
      },
    });

    await createAuditLog(
      {
        shopId: shop.id,
        actorId: user.id,
        action: "CREATE_EXPENSE",
        entityType: "TRANSACTION",
        entityId: created.id,
        summary: `Recorded expense ${formatPaisa(amountPaisa)} under category ${created.category}`,
        afterJson: {
          expenseId: created.id,
          category: created.category,
          amountPaisa: amountPaisa.toString(),
        },
        ipAddress: meta.ipAddress,
      },
      tx
    );

    revalidatePath("/cashbook");
    revalidatePath("/reports");
    return { success: true, expenseId: created.id };
  });
}

export async function getExpensesAction(params?: {
  startDate?: string;
  endDate?: string;
  category?: string;
  limit?: number;
}) {
  const { shop } = await requireCurrentShop();
  const limit = params?.limit ?? 50;

  const where: Prisma.ExpenseWhereInput = {
    shopId: shop.id,
  };
  if (params?.category) where.category = params.category;
  if (params?.startDate || params?.endDate) {
    where.expenseDate = {};
    if (params.startDate) where.expenseDate.gte = new Date(params.startDate);
    if (params.endDate) where.expenseDate.lte = new Date(params.endDate);
  }

  const [expenses, totalAgg] = await Promise.all([
    prisma.expense.findMany({
      where,
      orderBy: { expenseDate: "desc" },
      take: limit,
      include: {
        walletAccount: { select: { id: true, name: true, type: true } },
        createdBy: { select: { id: true, name: true } },
      },
    }),
    prisma.expense.aggregate({
      where,
      _sum: { amountPaisa: true },
    }),
  ]);

  const totalExpensePaisa = totalAgg._sum.amountPaisa ?? 0n;

  return {
    expenses: expenses.map((e) => ({
      id: e.id,
      category: e.category,
      amountPaisa: e.amountPaisa.toString(),
      amountFormatted: formatPaisa(e.amountPaisa),
      note: e.note,
      walletName: e.walletAccount?.name ?? null,
      expenseDate: e.expenseDate.toISOString(),
      createdByName: e.createdBy.name ?? "Staff",
    })),
    totalExpensePaisa: totalExpensePaisa.toString(),
    totalExpenseFormatted: formatPaisa(totalExpensePaisa),
  };
}

export async function createAccountTransferAction(input: {
  fromAccountId: string;
  toAccountId: string;
  amountPkr: string;
  note?: string | null;
}) {
  const { user, shop } = await requireCurrentShop();
  const meta = await getRequestMeta();

  if (input.fromAccountId === input.toAccountId) {
    throw new Error("Source and destination wallet cannot be the same");
  }

  const amountPaisa = pkrStringToPaisa(input.amountPkr);
  if (amountPaisa <= 0n) {
    throw new Error("Transfer amount must be positive");
  }

  return prisma.$transaction(async (tx) => {
    const [fromWallet, toWallet] = await Promise.all([
      tx.walletAccount.findUnique({ where: { id: input.fromAccountId } }),
      tx.walletAccount.findUnique({ where: { id: input.toAccountId } }),
    ]);

    if (!fromWallet || !toWallet || fromWallet.shopId !== shop.id || toWallet.shopId !== shop.id) {
      throw new Error("One or both wallets not found in this shop");
    }

    await tx.walletAccount.update({
      where: { id: fromWallet.id },
      data: { balancePaisa: { decrement: amountPaisa } },
    });

    await tx.walletAccount.update({
      where: { id: toWallet.id },
      data: { balancePaisa: { increment: amountPaisa } },
    });

    const transfer = await tx.accountTransfer.create({
      data: {
        shopId: shop.id,
        fromAccountId: fromWallet.id,
        toAccountId: toWallet.id,
        amountPaisa,
        note: input.note?.trim() || null,
        createdById: user.id,
      },
    });

    await createAuditLog(
      {
        shopId: shop.id,
        actorId: user.id,
        action: "TRANSFER_FUNDS",
        entityType: "TRANSACTION",
        entityId: transfer.id,
        summary: `Transferred ${formatPaisa(amountPaisa)} from ${fromWallet.name} to ${toWallet.name}`,
        afterJson: {
          transferId: transfer.id,
          from: fromWallet.name,
          to: toWallet.name,
          amountPaisa: amountPaisa.toString(),
        },
        ipAddress: meta.ipAddress,
      },
      tx
    );

    revalidatePath("/cashbook");
    revalidatePath("/cashbook/wallets");
    return { success: true, transferId: transfer.id };
  });
}

export async function performDayEndClosingAction(input: {
  walletAccountId: string;
  businessDate?: string;
  denominations: DenominationCountMap;
  notes?: string;
}) {
  const { user, shop } = await requireCurrentShop();
  const meta = await getRequestMeta();

  const businessDate = input.businessDate ? new Date(input.businessDate) : new Date();

  return prisma.$transaction(async (tx) => {
    const wallet = await tx.walletAccount.findUnique({
      where: { id: input.walletAccountId },
    });

    if (!wallet || wallet.shopId !== shop.id) {
      throw new Error("Wallet account not found in this shop");
    }

    const expectedCashPaisa = wallet.balancePaisa;
    const actualCashPaisa = computePhysicalCashPaisa(input.denominations);
    const { differencePaisa, isMismatch, status } = evaluateCashMismatch(
      expectedCashPaisa,
      actualCashPaisa
    );

    const closing = await tx.dayEndClosing.create({
      data: {
        shopId: shop.id,
        walletAccountId: wallet.id,
        businessDate,
        expectedCashPaisa,
        actualCashPaisa,
        differencePaisa,
        denominationsJson: input.denominations as Prisma.InputJsonValue,
        notes: input.notes?.trim() || null,
        flagged: isMismatch,
        flagReason: isMismatch
          ? `Discrepancy: ${status} of ${formatPaisa(differencePaisa < 0n ? -differencePaisa : differencePaisa)}`
          : null,
        closedById: user.id,
      },
    });

    await createAuditLog(
      {
        shopId: shop.id,
        actorId: user.id,
        action: "DAY_END_CLOSING",
        entityType: "TRANSACTION",
        entityId: closing.id,
        summary: `Day-end closing for ${wallet.name}. Expected: ${formatPaisa(expectedCashPaisa)}, Counted: ${formatPaisa(actualCashPaisa)}. Difference: ${formatPaisa(differencePaisa)}`,
        afterJson: {
          closingId: closing.id,
          status,
          differencePaisa: differencePaisa.toString(),
        },
        isSuspicious: isMismatch,
        suspiciousReason: isMismatch ? `Day-end cash mismatch of ${formatPaisa(differencePaisa)}` : null,
        ipAddress: meta.ipAddress,
      },
      tx
    );

    revalidatePath("/cashbook");
    revalidatePath("/cashbook/closing");

    return {
      success: true,
      closingId: closing.id,
      expectedCashFormatted: formatPaisa(expectedCashPaisa),
      actualCashFormatted: formatPaisa(actualCashPaisa),
      differenceFormatted: formatPaisa(differencePaisa),
      isMismatch,
      status,
    };
  });
}

export async function getCashbookOverviewAction() {
  const { shop } = await requireCurrentShop();

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [wallets, todayExpensesAgg, todaySalesAgg, todayReceiptsAgg, recentClosings] =
    await Promise.all([
      prisma.walletAccount.findMany({
        where: { shopId: shop.id, isActive: true },
        orderBy: { isDefault: "desc" },
      }),
      prisma.expense.aggregate({
        where: { shopId: shop.id, expenseDate: { gte: today } },
        _sum: { amountPaisa: true },
      }),
      prisma.posSale.aggregate({
        where: { shopId: shop.id, createdAt: { gte: today } },
        _sum: { totalPaisa: true, amountPaidPaisa: true },
      }),
      prisma.transaction.aggregate({
        where: {
          shopId: shop.id,
          type: "PAYMENT_RECEIVED",
          transactionDate: { gte: today },
          deletedAt: null,
        },
        _sum: { amountPaisa: true },
      }),
      prisma.dayEndClosing.findMany({
        where: { shopId: shop.id },
        orderBy: { closedAt: "desc" },
        take: 5,
        include: {
          walletAccount: { select: { id: true, name: true } },
          closedBy: { select: { id: true, name: true } },
        },
      }),
    ]);

  let totalCashInWalletsPaisa = 0n;
  wallets.forEach((w) => {
    totalCashInWalletsPaisa += w.balancePaisa;
  });

  const todayExpenses = todayExpensesAgg._sum.amountPaisa ?? 0n;
  const todaySales = todaySalesAgg._sum.totalPaisa ?? 0n;
  const todayReceipts = todayReceiptsAgg._sum.amountPaisa ?? 0n;

  return {
    totalCashInWalletsFormatted: formatPaisa(totalCashInWalletsPaisa),
    todayExpensesFormatted: formatPaisa(todayExpenses),
    todaySalesFormatted: formatPaisa(todaySales),
    todayReceiptsFormatted: formatPaisa(todayReceipts),
    wallets: wallets.map((w) => ({
      id: w.id,
      name: w.name,
      type: w.type,
      balancePaisa: w.balancePaisa.toString(),
      balanceFormatted: formatPaisa(w.balancePaisa),
      isDefault: w.isDefault,
    })),
    recentClosings: recentClosings.map((c) => ({
      id: c.id,
      walletName: c.walletAccount.name,
      businessDate: c.businessDate.toISOString(),
      expectedFormatted: formatPaisa(c.expectedCashPaisa),
      actualFormatted: formatPaisa(c.actualCashPaisa),
      differenceFormatted: formatPaisa(c.differencePaisa),
      flagged: c.flagged,
      closedByName: c.closedBy.name ?? "Staff",
      closedAt: c.closedAt.toISOString(),
    })),
  };
}
