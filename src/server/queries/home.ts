import { prisma } from "@/lib/db/prisma";
import { requireShopMember } from "@/server/authz";
import { formatPaisa } from "@/server/money";
import { PartyType, TransactionType } from "@/generated/prisma/client";

export interface OwnerHomeSummaryDto {
  totalReceivablePaisa: string;
  totalPayablePaisa: string;
  cashInHandPaisa: string;
  todaySalesPaisa: string;
  todayRecoveryPaisa: string;
  todayUdhaarPaisa: string;
  sparklineReceivable: number[];
  onboardingChecklist: {
    isComplete: boolean;
    completedSteps: number;
    totalSteps: number;
    steps: Array<{ id: string; title: string; completed: boolean }>;
  };
}

export interface WhoOwesYouItemDto {
  partyId: string;
  name: string;
  phone: string;
  balancePaisa: string;
  daysOverdue: number;
  trustScore: number;
  priorityScore: number;
}

export interface FollowUpItemDto {
  id: string;
  partyId: string;
  partyName: string;
  partyPhone: string;
  promiseDate: string;
  note: string;
  expectedAmountPaisa: string;
  isCompleted: boolean;
}

/**
 * 2.2 Owner Home & Dashboard: getOwnerHomeSummary()
 * Single source of truth calculation for owner dashboard.
 */
export async function getOwnerHomeSummary(shopIdParam?: string): Promise<OwnerHomeSummaryDto> {
  const { shopId } = await requireShopMember(shopIdParam, "VIEW_BALANCES");

  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const thirtyDaysAgo = new Date(todayStart.getTime() - 30 * 24 * 60 * 60 * 1000);

  const [
    totalReceivableAgg,
    supplierPayableAgg,
    customerAdvanceAgg,
    activeWallets,
    todayRecoveryAgg,
    todaySalesAgg,
    todayUdhaarAgg,
    thirtyDayTxs,
    totalPartiesCount,
    totalTxCount,
    shopWithSettings,
  ] = await Promise.all([
    // Total Receivable: customers with balancePaisa > 0
    prisma.party.aggregate({
      where: {
        shopId,
        type: PartyType.CUSTOMER,
        balancePaisa: { gt: 0n },
        deletedAt: null,
        isArchived: false,
      },
      _sum: { balancePaisa: true },
    }),

    // Supplier Payable: suppliers with balancePaisa > 0
    prisma.party.aggregate({
      where: {
        shopId,
        type: PartyType.SUPPLIER,
        balancePaisa: { gt: 0n },
        deletedAt: null,
        isArchived: false,
      },
      _sum: { balancePaisa: true },
    }),

    // Customer Advance: customers with balancePaisa < 0
    prisma.party.aggregate({
      where: {
        shopId,
        type: PartyType.CUSTOMER,
        balancePaisa: { lt: 0n },
        deletedAt: null,
        isArchived: false,
      },
      _sum: { balancePaisa: true },
    }),

    // Cash in Hand / Drawer
    prisma.walletAccount.findMany({
      where: { shopId, isActive: true },
      select: { balancePaisa: true, type: true },
    }),

    // Today's Recovery (payments received from customers)
    prisma.transaction.aggregate({
      where: {
        shopId,
        type: TransactionType.PAYMENT_RECEIVED,
        transactionDate: { gte: todayStart },
        deletedAt: null,
      },
      _sum: { amountPaisa: true },
    }),

    // Today's Sales (POS + Cash sales)
    prisma.posSale.aggregate({
      where: {
        shopId,
        createdAt: { gte: todayStart },
      },
      _sum: { totalPaisa: true },
    }),

    // Today's New Udhaar
    prisma.transaction.aggregate({
      where: {
        shopId,
        type: TransactionType.UDHAAR_GIVEN,
        transactionDate: { gte: todayStart },
        deletedAt: null,
      },
      _sum: { amountPaisa: true },
    }),

    // 30-day transactions for historical sparkline
    prisma.transaction.findMany({
      where: {
        shopId,
        transactionDate: { gte: thirtyDaysAgo },
        deletedAt: null,
        type: { in: [TransactionType.UDHAAR_GIVEN, TransactionType.PAYMENT_RECEIVED] },
      },
      select: {
        amountPaisa: true,
        type: true,
        transactionDate: true,
      },
      orderBy: { transactionDate: "asc" },
    }),

    prisma.party.count({ where: { shopId, deletedAt: null } }),
    prisma.transaction.count({ where: { shopId, deletedAt: null } }),
    prisma.shop.findUnique({
      where: { id: shopId },
      include: { settings: true },
    }),
  ]);

  const totalReceivable = totalReceivableAgg._sum.balancePaisa ?? 0n;
  const supplierPayable = supplierPayableAgg._sum.balancePaisa ?? 0n;
  const customerAdvance = customerAdvanceAgg._sum.balancePaisa ? -customerAdvanceAgg._sum.balancePaisa : 0n;
  const totalPayable = supplierPayable + customerAdvance;

  const cashInHand = activeWallets.reduce((acc, w) => acc + w.balancePaisa, 0n);
  const todayRecovery = todayRecoveryAgg._sum.amountPaisa ?? 0n;
  const todaySales = todaySalesAgg._sum.totalPaisa ?? 0n;
  const todayUdhaar = todayUdhaarAgg._sum.amountPaisa ?? 0n;

  // Build 30-day sparkline points (receivable trend in rupees)
  const sparklineMap = new Map<string, bigint>();
  for (let i = 0; i < 30; i++) {
    const d = new Date(thirtyDaysAgo.getTime() + i * 24 * 60 * 60 * 1000);
    const key = d.toISOString().split("T")[0];
    sparklineMap.set(key, 0n);
  }

  thirtyDayTxs.forEach((tx) => {
    const key = tx.transactionDate.toISOString().split("T")[0];
    const current = sparklineMap.get(key) ?? 0n;
    if (tx.type === TransactionType.UDHAAR_GIVEN) {
      sparklineMap.set(key, current + tx.amountPaisa);
    } else {
      sparklineMap.set(key, current - tx.amountPaisa);
    }
  });

  const sparklineReceivable: number[] = Array.from(sparklineMap.values()).map((val) =>
    Number(val / 100n)
  );

  // Onboarding steps
  const steps = [
    {
      id: "shop_profile",
      title: "Set up store profile & address",
      completed: Boolean(shopWithSettings?.settings?.address && shopWithSettings.settings.phone),
    },
    {
      id: "add_customer",
      title: "Add your first customer",
      completed: totalPartiesCount > 0,
    },
    {
      id: "create_entry",
      title: "Record your first udhaar or payment",
      completed: totalTxCount > 0,
    },
  ];

  const completedSteps = steps.filter((s) => s.completed).length;

  return {
    totalReceivablePaisa: totalReceivable.toString(),
    totalPayablePaisa: totalPayable.toString(),
    cashInHandPaisa: cashInHand.toString(),
    todaySalesPaisa: todaySales.toString(),
    todayRecoveryPaisa: todayRecovery.toString(),
    todayUdhaarPaisa: todayUdhaar.toString(),
    sparklineReceivable,
    onboardingChecklist: {
      isComplete: completedSteps === steps.length,
      completedSteps,
      totalSteps: steps.length,
      steps,
    },
  };
}

/**
 * 2.2 Owner Home: getWhoOwesYouList(limit)
 * Priority score = (daysOverdue * 10) + (balanceInThousands) - (trustScore / 2)
 */
export async function getWhoOwesYouList(
  limit = 6,
  shopIdParam?: string
): Promise<WhoOwesYouItemDto[]> {
  const { shopId } = await requireShopMember(shopIdParam, "VIEW_BALANCES");

  const debtorParties = await prisma.party.findMany({
    where: {
      shopId,
      type: PartyType.CUSTOMER,
      balancePaisa: { gt: 0n },
      deletedAt: null,
      isArchived: false,
    },
    include: {
      transactions: {
        where: {
          type: TransactionType.UDHAAR_GIVEN,
          deletedAt: null,
        },
        orderBy: { transactionDate: "asc" },
        take: 1,
        select: { transactionDate: true, dueDate: true },
      },
    },
    take: 100, // fetch candidates to compute priority
  });

  const now = new Date();

  const ranked: WhoOwesYouItemDto[] = debtorParties.map((p) => {
    const oldestTx = p.transactions[0];
    let daysOverdue = 0;

    if (oldestTx) {
      const targetDate = oldestTx.dueDate || oldestTx.transactionDate;
      const diffMs = now.getTime() - targetDate.getTime();
      daysOverdue = Math.max(0, Math.floor(diffMs / (1000 * 60 * 60 * 24)));
    }

    const balanceInThousands = Number(p.balancePaisa / 100000n);
    const trustScore = p.trustScore ?? 50;
    const priorityScore = Math.round(daysOverdue * 10 + balanceInThousands - trustScore / 2);

    return {
      partyId: p.id,
      name: p.name,
      phone: p.phone || "",
      balancePaisa: p.balancePaisa.toString(),
      daysOverdue,
      trustScore,
      priorityScore,
    };
  });

  // Sort descending by priority score
  ranked.sort((a, b) => b.priorityScore - a.priorityScore);

  return ranked.slice(0, limit);
}

/**
 * 2.2 Owner Home: getFollowUpsDueToday()
 */
export async function getFollowUpsDueToday(shopIdParam?: string): Promise<FollowUpItemDto[]> {
  const { shopId } = await requireShopMember(shopIdParam, "VIEW_BALANCES");

  const now = new Date();
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const endOfDay = new Date(startOfDay.getTime() + 24 * 60 * 60 * 1000);

  // Look for customers with harvestDueDate or promise notes today
  const partiesWithFollowUps = await prisma.party.findMany({
    where: {
      shopId,
      deletedAt: null,
      OR: [
        {
          harvestDueDate: {
            gte: startOfDay,
            lt: endOfDay,
          },
        },
        {
          notes: {
            contains: "Promise",
          },
        },
      ],
    },
    select: {
      id: true,
      name: true,
      phone: true,
      balancePaisa: true,
      harvestDueDate: true,
      harvestDueNote: true,
      notes: true,
    },
    take: 20,
  });

  return partiesWithFollowUps.map((p) => ({
    id: `followup_${p.id}`,
    partyId: p.id,
    partyName: p.name,
    partyPhone: p.phone || "",
    promiseDate: p.harvestDueDate ? p.harvestDueDate.toISOString().split("T")[0] : startOfDay.toISOString().split("T")[0],
    note: p.harvestDueNote || p.notes || "Follow-up scheduled",
    expectedAmountPaisa: p.balancePaisa.toString(),
    isCompleted: false,
  }));
}
