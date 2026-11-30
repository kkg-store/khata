import { prisma } from "@/lib/db/prisma";
import { requireCustomerParty } from "@/server/authz";
import { formatPaisa, paisaToUrduWords } from "@/server/money";

export interface CustomerPortalHomeDto {
  customerName: string;
  balancePaisa: string;
  balanceInWordsUrdu: string;
  nextDueDate: string | null;
  shop: {
    name: string;
    fullName: string;
    phone: string;
    address: string;
    logoUrl: string | null;
  };
  pendingConfirmations: Array<{
    id: string;
    date: string;
    amountPaisa: string;
    note: string;
  }>;
  activeOrders: Array<{
    id: string;
    status: string;
    totalAmountPaisa: string;
    createdAt: string;
    itemsCount: number;
  }>;
}

export interface CustomerBalanceDto {
  balancePaisa: string;
  balanceFormatted: string;
  balanceInWordsUrdu: string;
  creditLimitPaisa: string | null;
  creditLimitFormatted: string | null;
  trustScore: number;
}

/**
 * 2.8 Customer Portal: getCustomerPortalHome()
 * Scoped strictly to session. Never accepts partyId from client body or query.
 */
export async function getCustomerPortalHome(): Promise<CustomerPortalHomeDto> {
  const { party, shopId } = await requireCustomerParty();

  const [shop, pendingConfirmations, activeOrders, nextDueTx] = await Promise.all([
    prisma.shop.findUnique({
      where: { id: shopId },
      include: { settings: true },
    }),

    // Transactions awaiting confirmation from customer
    prisma.transaction.findMany({
      where: {
        partyId: party.id,
        verifiedAt: null,
        deletedAt: null,
      },
      orderBy: { transactionDate: "desc" },
      take: 10,
      select: {
        id: true,
        transactionDate: true,
        amountPaisa: true,
        itemNote: true,
      },
    }),

    // Active orders placed by customer
    prisma.order.findMany({
      where: {
        partyId: party.id,
        status: { notIn: ["DELIVERED", "CANCELLED"] },
      },
      include: {
        items: true,
      },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),

    // Oldest upcoming due date
    prisma.transaction.findFirst({
      where: {
        partyId: party.id,
        dueDate: { not: null },
        deletedAt: null,
      },
      orderBy: { dueDate: "asc" },
      select: { dueDate: true },
    }),
  ]);

  const shopSettings = shop?.settings;

  return {
    customerName: party.name,
    balancePaisa: party.balancePaisa.toString(),
    balanceInWordsUrdu: paisaToUrduWords(party.balancePaisa),
    nextDueDate: party.harvestDueDate
      ? party.harvestDueDate.toISOString().split("T")[0]
      : nextDueTx?.dueDate
      ? nextDueTx.dueDate.toISOString().split("T")[0]
      : null,
    shop: {
      name: shopSettings?.name || "KKGS",
      fullName: shopSettings?.fullName || "Kamran Karyana General Store",
      phone: shopSettings?.phone || "+92-300-0000000",
      address: shopSettings?.address || "Main Bazar, Pakistan",
      logoUrl: shopSettings?.logoUrl || null,
    },
    pendingConfirmations: pendingConfirmations.map((t) => ({
      id: t.id,
      date: t.transactionDate.toISOString().split("T")[0],
      amountPaisa: t.amountPaisa.toString(),
      note: t.itemNote || "Store Entry",
    })),
    activeOrders: activeOrders.map((o) => ({
      id: o.id,
      status: o.status,
      totalAmountPaisa: o.totalPaisa.toString(),
      createdAt: o.createdAt.toISOString(),
      itemsCount: o.items.length,
    })),
  };
}

/**
 * Customer balance inspection
 */
export async function getCustomerBalance(): Promise<CustomerBalanceDto> {
  const { party } = await requireCustomerParty();

  return {
    balancePaisa: party.balancePaisa.toString(),
    balanceFormatted: formatPaisa(party.balancePaisa),
    balanceInWordsUrdu: paisaToUrduWords(party.balancePaisa),
    creditLimitPaisa: party.creditLimitPaisa ? party.creditLimitPaisa.toString() : null,
    creditLimitFormatted: party.creditLimitPaisa ? formatPaisa(party.creditLimitPaisa) : null,
    trustScore: party.trustScore ?? 50,
  };
}

/**
 * Customer own ledger history (read-only for customer)
 */
export async function getCustomerOwnLedger(params?: {
  cursor?: string;
  limit?: number;
}) {
  const { party } = await requireCustomerParty();
  const limit = params?.limit ?? 30;

  const transactions = await prisma.transaction.findMany({
    where: {
      partyId: party.id,
      deletedAt: null,
    },
    orderBy: { transactionDate: "desc" },
    take: limit + 1,
    ...(params?.cursor ? { skip: 1, cursor: { id: params.cursor } } : {}),
    include: {
      receipts: {
        select: { id: true, number: true },
        take: 1,
      },
    },
  });

  let nextCursor: string | null = null;
  if (transactions.length > limit) {
    const nextItem = transactions.pop();
    nextCursor = nextItem?.id ?? null;
  }

  return {
    runningBalancePaisa: party.balancePaisa.toString(),
    formattedBalance: formatPaisa(party.balancePaisa),
    nextCursor,
    entries: transactions.map((t) => ({
      id: t.id,
      type: t.type,
      amountPaisa: t.amountPaisa.toString(),
      formattedAmount: formatPaisa(t.amountPaisa),
      quantityMilli: t.quantityMilli,
      unit: t.unit,
      ratePaisa: t.ratePaisa ? t.ratePaisa.toString() : null,
      itemNote: t.itemNote,
      paymentMethod: t.paymentMethod,
      transactionDate: t.transactionDate.toISOString(),
      isCustomerVerified: Boolean(t.verifiedAt),
      isDisputed: Boolean(t.disputed),
      disputeReason: t.disputeReason,
      receiptNumber: t.receipts[0]?.number || null,
      receiptUrl: t.receipts[0] ? `/r/${t.receipts[0].id}` : null,
    })),
  };
}
