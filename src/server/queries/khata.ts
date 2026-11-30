import { z } from "zod";
import { prisma } from "@/lib/db/prisma";
import { requireShopMember } from "@/server/authz";
import { formatPaisa, paisaToUrduWords } from "@/server/money";
import { PartyType, TransactionType } from "@/generated/prisma/client";

export const KhataListInputSchema = z.object({
  query: z.string().optional(),
  filter: z.enum(["ALL", "OVERDUE", "DUE_THIS_WEEK", "ADVANCE", "ARCHIVED"]).default("ALL"),
  tagId: z.string().optional(),
  sortBy: z.enum(["NAME", "BALANCE_DESC", "OVERDUE_DAYS", "RECENT"]).default("BALANCE_DESC"),
  cursor: z.string().optional(),
  limit: z.number().max(100).default(50),
});

export type KhataListInput = z.infer<typeof KhataListInputSchema>;

export interface PartySummaryDto {
  id: string;
  khataNumber: string;
  name: string;
  urduName: string | null;
  phone: string | null;
  address: string | null;
  balancePaisa: string;
  formattedBalance: string;
  status: "LENA_HAI" | "DENA_HAI" | "NIL";
  statusUrdu: string;
  creditLimitPaisa: string | null;
  trustScore: number;
  isOverdue: boolean;
  overdueDays: number;
  tags: Array<{ id: string; name: string; color: string }>;
  isArchived: boolean;
}

export interface PartyDetailDto {
  id: string;
  shopId: string;
  userId: string | null;
  khataNumber: string;
  type: PartyType;
  name: string;
  urduName: string | null;
  phone: string | null;
  whatsappPhone: string | null;
  address: string | null;
  notes: string | null;
  photoUrl: string | null;
  openingBalancePaisa: string;
  balancePaisa: string;
  formattedBalance: string;
  balanceInWordsUrdu: string;
  creditLimitPaisa: string | null;
  formattedCreditLimit: string | null;
  trustScore: number;
  status: "LENA_HAI" | "DENA_HAI" | "NIL";
  statusUrdu: string;
  guarantorName: string | null;
  guarantorPhone: string | null;
  guarantorRelation: string | null;
  settlementMode: string;
  harvestDueDate: string | null;
  harvestDueNote: string | null;
  isArchived: boolean;
  tags: Array<{ id: string; name: string; color: string }>;
  stats: {
    totalUdhaarGivenPaisa: string;
    totalPaymentReceivedPaisa: string;
    totalEntriesCount: number;
    activeInstallmentPlanCount: number;
  };
}

export interface TransactionItemDto {
  id: string;
  partyId: string;
  createdById: string;
  type: TransactionType;
  amountPaisa: string;
  formattedAmount: string;
  quantityMilli: number | null;
  unit: string | null;
  ratePaisa: string | null;
  itemNote: string | null;
  paymentMethod: string;
  transactionDate: string;
  dueDate: string | null;
  isCustomerVerified: boolean;
  isDisputed: boolean;
  disputeReason: string | null;
  receiptNumber: string | null;
  receiptUrl: string | null;
  receiptPhotoUrl: string | null;
  deletedAt: string | null;
}

/**
 * 2.3 Khata: getKhataList(params)
 */
export async function getKhataList(
  rawInput?: unknown,
  shopIdParam?: string
): Promise<{
  customers: PartySummaryDto[];
  nextCursor: string | null;
  totalCount: number;
}> {
  const { shopId } = await requireShopMember(shopIdParam, "VIEW_BALANCES");
  const params = KhataListInputSchema.parse(rawInput ?? {});

  const now = new Date();
  const startOfWeek = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const endOfWeek = new Date(startOfWeek.getTime() + 7 * 24 * 60 * 60 * 1000);

  // Build where filter
  const where: any = {
    shopId,
    deletedAt: null,
  };

  if (params.filter === "ARCHIVED") {
    where.isArchived = true;
  } else {
    where.isArchived = false;
  }

  if (params.filter === "OVERDUE") {
    where.balancePaisa = { gt: 0n };
    where.OR = [
      { harvestDueDate: { lt: now } },
      {
        transactions: {
          some: {
            dueDate: { lt: now },
            type: TransactionType.UDHAAR_GIVEN,
            deletedAt: null,
          },
        },
      },
    ];
  } else if (params.filter === "DUE_THIS_WEEK") {
    where.balancePaisa = { gt: 0n };
    where.OR = [
      { harvestDueDate: { gte: startOfWeek, lte: endOfWeek } },
      {
        transactions: {
          some: {
            dueDate: { gte: startOfWeek, lte: endOfWeek },
            type: TransactionType.UDHAAR_GIVEN,
            deletedAt: null,
          },
        },
      },
    ];
  } else if (params.filter === "ADVANCE") {
    where.balancePaisa = { lt: 0n };
  }

  if (params.tagId) {
    where.tags = {
      some: {
        partyTagId: params.tagId,
      },
    };
  }

  if (params.query?.trim()) {
    const q = params.query.trim();
    where.OR = [
      { name: { contains: q, mode: "insensitive" } },
      { urduName: { contains: q, mode: "insensitive" } },
      { phone: { contains: q } },
      { khataNumber: { contains: q, mode: "insensitive" } },
    ];
  }

  // Determine sort order
  let orderBy: any = [{ balancePaisa: "desc" }];
  if (params.sortBy === "NAME") {
    orderBy = [{ name: "asc" }];
  } else if (params.sortBy === "RECENT") {
    orderBy = [{ updatedAt: "desc" }];
  }

  const [totalCount, parties] = await Promise.all([
    prisma.party.count({ where }),
    prisma.party.findMany({
      where,
      orderBy,
      take: params.limit + 1,
      ...(params.cursor ? { skip: 1, cursor: { id: params.cursor } } : {}),
      include: {
        tags: {
          include: { tag: true },
        },
        transactions: {
          where: {
            type: TransactionType.UDHAAR_GIVEN,
            dueDate: { not: null },
            deletedAt: null,
          },
          orderBy: { dueDate: "asc" },
          take: 1,
          select: { dueDate: true, transactionDate: true },
        },
      },
    }),
  ]);

  let nextCursor: string | null = null;
  if (parties.length > params.limit) {
    const nextItem = parties.pop();
    nextCursor = nextItem?.id ?? null;
  }

  const customers: PartySummaryDto[] = parties.map((p) => {
    const bal = p.balancePaisa;
    let status: "LENA_HAI" | "DENA_HAI" | "NIL" = "NIL";
    let statusUrdu = "حساب برابر";

    if (bal > 0n) {
      status = "LENA_HAI";
      statusUrdu = "لینے ہیں";
    } else if (bal < 0n) {
      status = "DENA_HAI";
      statusUrdu = "دینے ہیں";
    }

    const oldestDue = p.transactions[0]?.dueDate;
    let isOverdue = false;
    let overdueDays = 0;
    if (oldestDue && oldestDue < now && bal > 0n) {
      isOverdue = true;
      overdueDays = Math.max(0, Math.floor((now.getTime() - oldestDue.getTime()) / (1000 * 60 * 60 * 24)));
    }

    return {
      id: p.id,
      khataNumber: p.khataNumber,
      name: p.name,
      urduName: p.urduName,
      phone: p.phone,
      address: p.address,
      balancePaisa: bal.toString(),
      formattedBalance: formatPaisa(bal),
      status,
      statusUrdu,
      creditLimitPaisa: p.creditLimitPaisa ? p.creditLimitPaisa.toString() : null,
      trustScore: p.trustScore ?? 50,
      isOverdue,
      overdueDays,
      tags: p.tags.map((t) => ({
        id: t.tag.id,
        name: t.tag.name,
        color: t.tag.color,
      })),
      isArchived: p.isArchived,
    };
  });

  return { customers, nextCursor, totalCount };
}

/**
 * 2.3 Khata: getCustomerProfile(partyId)
 */
export async function getCustomerProfile(
  partyId: string,
  shopIdParam?: string
): Promise<PartyDetailDto> {
  const { shopId } = await requireShopMember(shopIdParam, "VIEW_BALANCES");

  const party = await prisma.party.findUnique({
    where: { id: partyId },
    include: {
      tags: { include: { tag: true } },
      installmentPlans: {
        where: { remainingPaisa: { gt: 0n } },
      },
    },
  });

  if (!party || party.shopId !== shopId || party.deletedAt) {
    throw new Error("Customer profile not found in current shop");
  }

  // Aggregate stats
  const [udhaarAgg, paymentAgg, txCount] = await Promise.all([
    prisma.transaction.aggregate({
      where: { partyId, type: TransactionType.UDHAAR_GIVEN, deletedAt: null },
      _sum: { amountPaisa: true },
    }),
    prisma.transaction.aggregate({
      where: { partyId, type: TransactionType.PAYMENT_RECEIVED, deletedAt: null },
      _sum: { amountPaisa: true },
    }),
    prisma.transaction.count({
      where: { partyId, deletedAt: null },
    }),
  ]);

  const bal = party.balancePaisa;
  let status: "LENA_HAI" | "DENA_HAI" | "NIL" = "NIL";
  let statusUrdu = "حساب برابر";

  if (bal > 0n) {
    status = "LENA_HAI";
    statusUrdu = "لینے ہیں";
  } else if (bal < 0n) {
    status = "DENA_HAI";
    statusUrdu = "دینے ہیں";
  }

  return {
    id: party.id,
    shopId: party.shopId,
    userId: party.userId,
    khataNumber: party.khataNumber,
    type: party.type,
    name: party.name,
    urduName: party.urduName,
    phone: party.phone,
    whatsappPhone: party.whatsappPhone,
    address: party.address,
    notes: party.notes,
    photoUrl: party.photoUrl,
    openingBalancePaisa: party.openingBalancePaisa.toString(),
    balancePaisa: bal.toString(),
    formattedBalance: formatPaisa(bal),
    balanceInWordsUrdu: paisaToUrduWords(bal),
    creditLimitPaisa: party.creditLimitPaisa ? party.creditLimitPaisa.toString() : null,
    formattedCreditLimit: party.creditLimitPaisa ? formatPaisa(party.creditLimitPaisa) : null,
    trustScore: party.trustScore ?? 50,
    status,
    statusUrdu,
    guarantorName: party.guarantorName,
    guarantorPhone: party.guarantorPhone,
    guarantorRelation: party.guarantorRelation,
    settlementMode: party.settlementMode,
    harvestDueDate: party.harvestDueDate ? party.harvestDueDate.toISOString().split("T")[0] : null,
    harvestDueNote: party.harvestDueNote,
    isArchived: party.isArchived,
    tags: party.tags.map((t) => ({
      id: t.tag.id,
      name: t.tag.name,
      color: t.tag.color,
    })),
    stats: {
      totalUdhaarGivenPaisa: (udhaarAgg._sum.amountPaisa ?? 0n).toString(),
      totalPaymentReceivedPaisa: (paymentAgg._sum.amountPaisa ?? 0n).toString(),
      totalEntriesCount: txCount,
      activeInstallmentPlanCount: party.installmentPlans.length,
    },
  };
}

export const CustomerLedgerInputSchema = z.object({
  partyId: z.string(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  cursor: z.string().optional(),
  limit: z.number().default(30),
});

/**
 * 2.3 Khata: getCustomerLedger(partyId, params)
 */
export async function getCustomerLedger(
  partyId: string,
  rawParams?: unknown,
  shopIdParam?: string
): Promise<{
  entries: TransactionItemDto[];
  runningBalancePaisa: string;
}> {
  const { shopId } = await requireShopMember(shopIdParam, "VIEW_BALANCES");
  const params = CustomerLedgerInputSchema.parse({
    partyId,
    ...(typeof rawParams === "object" && rawParams !== null ? rawParams : {}),
  });

  const party = await prisma.party.findUnique({
    where: { id: params.partyId },
    select: { shopId: true, balancePaisa: true },
  });

  if (!party || party.shopId !== shopId) {
    throw new Error("Party not found in this store");
  }

  const where: any = {
    partyId: params.partyId,
    deletedAt: null,
  };

  if (params.startDate) {
    where.transactionDate = { ...(where.transactionDate ?? {}), gte: new Date(params.startDate) };
  }
  if (params.endDate) {
    where.transactionDate = { ...(where.transactionDate ?? {}), lte: new Date(params.endDate) };
  }

  const transactions = await prisma.transaction.findMany({
    where,
    orderBy: { transactionDate: "desc" },
    take: params.limit,
    ...(params.cursor ? { skip: 1, cursor: { id: params.cursor } } : {}),
    include: {
      receipts: {
        select: { id: true, number: true },
        take: 1,
      },
    },
  });

  const entries: TransactionItemDto[] = transactions.map((t) => ({
    id: t.id,
    partyId: t.partyId,
    createdById: t.createdById,
    type: t.type,
    amountPaisa: t.amountPaisa.toString(),
    formattedAmount: formatPaisa(t.amountPaisa),
    quantityMilli: t.quantityMilli,
    unit: t.unit,
    ratePaisa: t.ratePaisa ? t.ratePaisa.toString() : null,
    itemNote: t.itemNote,
    paymentMethod: t.paymentMethod,
    transactionDate: t.transactionDate.toISOString(),
    dueDate: t.dueDate ? t.dueDate.toISOString().split("T")[0] : null,
    isCustomerVerified: Boolean(t.verifiedAt),
    isDisputed: Boolean(t.disputed),
    disputeReason: t.disputeReason,
    receiptNumber: t.receipts[0]?.number || null,
    receiptUrl: t.receipts[0] ? `/r/${t.receipts[0].id}` : null,
    receiptPhotoUrl: t.attachmentUrl,
    deletedAt: t.deletedAt ? t.deletedAt.toISOString() : null,
  }));

  return {
    entries,
    runningBalancePaisa: party.balancePaisa.toString(),
  };
}

/**
 * Transactions data table with filters & totals
 */
export async function getTransactions(
  filterParams?: {
    partyId?: string;
    type?: TransactionType;
    startDate?: string;
    endDate?: string;
    cursor?: string;
    limit?: number;
  },
  shopIdParam?: string
) {
  const { shopId } = await requireShopMember(shopIdParam, "VIEW_BALANCES");
  const limit = filterParams?.limit ?? 50;

  const where: any = {
    shopId,
    deletedAt: null,
  };

  if (filterParams?.partyId) where.partyId = filterParams.partyId;
  if (filterParams?.type) where.type = filterParams.type;
  if (filterParams?.startDate) {
    where.transactionDate = { ...(where.transactionDate ?? {}), gte: new Date(filterParams.startDate) };
  }
  if (filterParams?.endDate) {
    where.transactionDate = { ...(where.transactionDate ?? {}), lte: new Date(filterParams.endDate) };
  }

  const [count, creditAgg, paymentAgg, transactions] = await Promise.all([
    prisma.transaction.count({ where }),
    prisma.transaction.aggregate({
      where: { ...where, type: TransactionType.UDHAAR_GIVEN },
      _sum: { amountPaisa: true },
    }),
    prisma.transaction.aggregate({
      where: { ...where, type: TransactionType.PAYMENT_RECEIVED },
      _sum: { amountPaisa: true },
    }),
    prisma.transaction.findMany({
      where,
      orderBy: { transactionDate: "desc" },
      take: limit + 1,
      ...(filterParams?.cursor ? { skip: 1, cursor: { id: filterParams.cursor } } : {}),
      include: {
        party: { select: { id: true, name: true, khataNumber: true } },
        receipts: { select: { id: true, number: true }, take: 1 },
      },
    }),
  ]);

  let nextCursor: string | null = null;
  if (transactions.length > limit) {
    const nextItem = transactions.pop();
    nextCursor = nextItem?.id ?? null;
  }

  return {
    totalCount: count,
    totalCreditPaisa: (creditAgg._sum.amountPaisa ?? 0n).toString(),
    totalPaymentPaisa: (paymentAgg._sum.amountPaisa ?? 0n).toString(),
    nextCursor,
    transactions: transactions.map((t) => ({
      id: t.id,
      partyId: t.partyId,
      partyName: t.party.name,
      partyKhataNumber: t.party.khataNumber,
      type: t.type,
      amountPaisa: t.amountPaisa.toString(),
      formattedAmount: formatPaisa(t.amountPaisa),
      itemNote: t.itemNote,
      paymentMethod: t.paymentMethod,
      transactionDate: t.transactionDate.toISOString(),
      receiptNumber: t.receipts[0]?.number ?? null,
    })),
  };
}
