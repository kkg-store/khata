import { prisma } from "@/lib/db/prisma";
import { requireShopMember } from "@/server/authz";
import { formatPaisa } from "@/server/money";
import { TransactionType } from "@/generated/prisma/client";

export interface CashbookAccountDto {
  id: string;
  name: string;
  type: string;
  balancePaisa: string;
  formattedBalance: string;
}

export interface CashbookEntryDto {
  id: string;
  entryType: "CASH_IN" | "CASH_OUT";
  category: string;
  amountPaisa: string;
  formattedAmount: string;
  note: string | null;
  accountName: string | null;
  timestamp: string;
}

export interface CashbookSummaryDto {
  openingBalancePaisa: string;
  cashInPaisa: string;
  cashOutPaisa: string;
  closingBalancePaisa: string;
  accounts: CashbookAccountDto[];
  transactions: CashbookEntryDto[];
}

/**
 * 2.5 Cashbook: getCashbookSummary(date)
 */
export async function getCashbookSummary(
  targetDateParam?: string | Date,
  shopIdParam?: string
): Promise<CashbookSummaryDto> {
  const { shopId } = await requireShopMember(shopIdParam, "VIEW_BALANCES");

  const targetDate = targetDateParam ? new Date(targetDateParam) : new Date();
  const startOfDay = new Date(targetDate.getFullYear(), targetDate.getMonth(), targetDate.getDate());
  const endOfDay = new Date(startOfDay.getTime() + 24 * 60 * 60 * 1000);

  const [accounts, dayPaymentsIn, dayExpenses, dayPaymentsOut, prevClosing] = await Promise.all([
    // Accounts
    prisma.walletAccount.findMany({
      where: { shopId, isActive: true },
      orderBy: [{ isDefault: "desc" }, { createdAt: "asc" }],
    }),

    // Cash In: Payments Received today
    prisma.transaction.findMany({
      where: {
        shopId,
        type: TransactionType.PAYMENT_RECEIVED,
        transactionDate: { gte: startOfDay, lt: endOfDay },
        deletedAt: null,
      },
      include: {
        party: { select: { name: true } },
        walletAccount: { select: { name: true } },
      },
      orderBy: { transactionDate: "desc" },
    }),

    // Cash Out: Expenses today
    prisma.expense.findMany({
      where: {
        shopId,
        expenseDate: { gte: startOfDay, lt: endOfDay },
      },
      include: {
        walletAccount: { select: { name: true } },
      },
      orderBy: { expenseDate: "desc" },
    }),

    // Cash Out: Supplier Payments today
    prisma.transaction.findMany({
      where: {
        shopId,
        type: TransactionType.SUPPLIER_PAYMENT,
        transactionDate: { gte: startOfDay, lt: endOfDay },
        deletedAt: null,
      },
      include: {
        party: { select: { name: true } },
        walletAccount: { select: { name: true } },
      },
      orderBy: { transactionDate: "desc" },
    }),

    // Previous day end closing if recorded
    prisma.dayEndClosing.findFirst({
      where: {
        shopId,
        businessDate: { lt: startOfDay },
      },
      orderBy: { businessDate: "desc" },
    }),
  ]);

  let cashInTotal = 0n;
  const entries: CashbookEntryDto[] = [];

  for (const p of dayPaymentsIn) {
    cashInTotal += p.amountPaisa;
    entries.push({
      id: p.id,
      entryType: "CASH_IN",
      category: "Customer Payment",
      amountPaisa: p.amountPaisa.toString(),
      formattedAmount: formatPaisa(p.amountPaisa),
      note: p.itemNote || `Received from ${p.party.name}`,
      accountName: p.walletAccount?.name || "Cash Drawer",
      timestamp: p.transactionDate.toISOString(),
    });
  }

  let cashOutTotal = 0n;
  for (const exp of dayExpenses) {
    cashOutTotal += exp.amountPaisa;
    entries.push({
      id: exp.id,
      entryType: "CASH_OUT",
      category: exp.category,
      amountPaisa: exp.amountPaisa.toString(),
      formattedAmount: formatPaisa(exp.amountPaisa),
      note: exp.note,
      accountName: exp.walletAccount?.name || "Cash Drawer",
      timestamp: exp.expenseDate.toISOString(),
    });
  }

  for (const sp of dayPaymentsOut) {
    cashOutTotal += sp.amountPaisa;
    entries.push({
      id: sp.id,
      entryType: "CASH_OUT",
      category: "Supplier Payment",
      amountPaisa: sp.amountPaisa.toString(),
      formattedAmount: formatPaisa(sp.amountPaisa),
      note: sp.itemNote || `Paid to ${sp.party.name}`,
      accountName: sp.walletAccount?.name || "Cash Drawer",
      timestamp: sp.transactionDate.toISOString(),
    });
  }

  // Sort unified entries by timestamp descending
  entries.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  const currentTotalWalletBalance = accounts.reduce((acc, a) => acc + a.balancePaisa, 0n);
  const openingBalance = prevClosing
    ? prevClosing.actualCashPaisa
    : currentTotalWalletBalance - cashInTotal + cashOutTotal;

  const closingBalance = openingBalance + cashInTotal - cashOutTotal;

  return {
    openingBalancePaisa: openingBalance.toString(),
    cashInPaisa: cashInTotal.toString(),
    cashOutPaisa: cashOutTotal.toString(),
    closingBalancePaisa: closingBalance.toString(),
    accounts: accounts.map((a) => ({
      id: a.id,
      name: a.name,
      type: a.type,
      balancePaisa: a.balancePaisa.toString(),
      formattedBalance: formatPaisa(a.balancePaisa),
    })),
    transactions: entries,
  };
}
