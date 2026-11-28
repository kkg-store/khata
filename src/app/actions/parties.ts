"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db/prisma";
import { requireCurrentShop } from "@/lib/ledger/context";
import { getPartyBalanceSummary } from "@/lib/ledger/calculations";
import { generatePartySearchTokens, matchesSearchQuery } from "@/lib/ledger/fuzzy-search";
import { getNextKhataNumber } from "@/lib/ledger/khata-number";
import { createAuditLog } from "@/lib/ledger/audit";
import { formatPaisa, pkrStringToPaisa } from "@/lib/money";
import { PartyType, Prisma, RiskLevel, SettlementMode, TransactionType } from "@/generated/prisma/client";
import { getRequestMeta } from "@/lib/auth/guards";

export interface SerializedParty {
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
  creditLimitPaisa: string | null;
  guarantorName: string | null;
  guarantorPhone: string | null;
  guarantorRelation: string | null;
  settlementMode: SettlementMode;
  monthlyCycleDay: number | null;
  harvestDueDate: string | null;
  harvestDueNote: string | null;
  pauseRemindersUntil: string | null;
  lateFeeWaived: boolean;
  trustScore: number;
  riskLevel: RiskLevel;
  isArchived: boolean;
  mergedIntoPartyId: string | null;
  createdAt: string;
  updatedAt: string;
  formattedBalance: string;
  status: "LENA_HAI" | "DENA_HAI" | "NIL";
  statusUrdu: string;
  statusEnglish: string;
  tags: { id: string; name: string; color: string }[];
}

export async function getPartiesAction(params?: {
  type?: PartyType;
  search?: string;
  tagId?: string;
  isArchived?: boolean;
}) {
  const { shop } = await requireCurrentShop();
  const typeFilter = params?.type;
  const isArchivedFilter = params?.isArchived ?? false;

  const whereClause: Prisma.PartyWhereInput = {
    shopId: shop.id,
    isArchived: isArchivedFilter,
  };
  if (typeFilter) {
    whereClause.type = typeFilter;
  }
  if (params?.tagId) {
    whereClause.tags = {
      some: { partyTagId: params.tagId },
    };
  }

  const [parties, totalReceivableAgg, totalPayableAgg, tags] = await Promise.all([
    prisma.party.findMany({
      where: whereClause,
      include: {
        tags: {
          include: { tag: true },
        },
      },
      orderBy: { updatedAt: "desc" },
    }),
    prisma.party.aggregate({
      where: {
        shopId: shop.id,
        type: PartyType.CUSTOMER,
        balancePaisa: { gt: 0n },
        isArchived: false,
      },
      _sum: { balancePaisa: true },
    }),
    prisma.party.aggregate({
      where: {
        shopId: shop.id,
        OR: [
          { type: PartyType.SUPPLIER, balancePaisa: { gt: 0n }, isArchived: false },
          { type: PartyType.CUSTOMER, balancePaisa: { lt: 0n }, isArchived: false },
        ],
      },
      _sum: { balancePaisa: true },
    }),
    prisma.partyTag.findMany({
      where: { shopId: shop.id },
      orderBy: { name: "asc" },
    }),
  ]);

  let filtered = parties;
  if (params?.search && params.search.trim()) {
    const q = params.search.trim();
    filtered = parties.filter((p) => matchesSearchQuery(p, q));
  }

  const serializedParties: SerializedParty[] = filtered.map((p) => {
    const summary = getPartyBalanceSummary({
      id: p.id,
      type: p.type,
      balancePaisa: p.balancePaisa,
      creditLimitPaisa: p.creditLimitPaisa,
    });

    return {
      id: p.id,
      shopId: p.shopId,
      userId: p.userId,
      khataNumber: p.khataNumber,
      type: p.type,
      name: p.name,
      urduName: p.urduName,
      phone: p.phone,
      whatsappPhone: p.whatsappPhone,
      address: p.address,
      notes: p.notes,
      photoUrl: p.photoUrl,
      openingBalancePaisa: p.openingBalancePaisa.toString(),
      balancePaisa: p.balancePaisa.toString(),
      creditLimitPaisa: p.creditLimitPaisa?.toString() ?? null,
      guarantorName: p.guarantorName,
      guarantorPhone: p.guarantorPhone,
      guarantorRelation: p.guarantorRelation,
      settlementMode: p.settlementMode,
      monthlyCycleDay: p.monthlyCycleDay,
      harvestDueDate: p.harvestDueDate?.toISOString() ?? null,
      harvestDueNote: p.harvestDueNote,
      pauseRemindersUntil: p.pauseRemindersUntil?.toISOString() ?? null,
      lateFeeWaived: p.lateFeeWaived,
      trustScore: p.trustScore,
      riskLevel: p.riskLevel,
      isArchived: p.isArchived,
      mergedIntoPartyId: p.mergedIntoPartyId,
      createdAt: p.createdAt.toISOString(),
      updatedAt: p.updatedAt.toISOString(),
      formattedBalance: summary.formatted,
      status: summary.status,
      statusUrdu: summary.statusUrdu,
      statusEnglish: summary.statusEnglish,
      tags: p.tags.map((t) => ({
        id: t.tag.id,
        name: t.tag.name,
        color: t.tag.color,
      })),
    };
  });

  const totalReceivablePaisa = totalReceivableAgg._sum.balancePaisa ?? 0n;
  const rawPayable = totalPayableAgg._sum.balancePaisa ?? 0n;
  const totalPayablePaisa = rawPayable < 0n ? -rawPayable : rawPayable;

  return {
    parties: serializedParties,
    totalCount: filtered.length,
    totals: {
      totalReceivablePaisa: totalReceivablePaisa.toString(),
      totalReceivableFormatted: formatPaisa(totalReceivablePaisa),
      totalPayablePaisa: totalPayablePaisa.toString(),
      totalPayableFormatted: formatPaisa(totalPayablePaisa),
    },
    tags: tags.map((t) => ({ id: t.id, name: t.name, color: t.color })),
  };
}

export async function getPartyDetailAction(partyId: string) {
  const { shop } = await requireCurrentShop();

  const party = await prisma.party.findUnique({
    where: { id: partyId },
    include: {
      tags: { include: { tag: true } },
      transactions: {
        where: { deletedAt: null },
        orderBy: { transactionDate: "desc" },
        take: 100,
        include: {
          createdBy: { select: { id: true, name: true, role: true } },
          walletAccount: { select: { id: true, name: true, type: true } },
        },
      },
    },
  });

  if (!party || party.shopId !== shop.id) {
    throw new Error("Party not found or unauthorized");
  }

  const summary = getPartyBalanceSummary({
    id: party.id,
    type: party.type,
    balancePaisa: party.balancePaisa,
    creditLimitPaisa: party.creditLimitPaisa,
  });

  return {
    party: {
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
      balancePaisa: party.balancePaisa.toString(),
      creditLimitPaisa: party.creditLimitPaisa?.toString() ?? null,
      guarantorName: party.guarantorName,
      guarantorPhone: party.guarantorPhone,
      guarantorRelation: party.guarantorRelation,
      settlementMode: party.settlementMode,
      monthlyCycleDay: party.monthlyCycleDay,
      harvestDueDate: party.harvestDueDate?.toISOString() ?? null,
      harvestDueNote: party.harvestDueNote,
      pauseRemindersUntil: party.pauseRemindersUntil?.toISOString() ?? null,
      lateFeeWaived: party.lateFeeWaived,
      trustScore: party.trustScore,
      riskLevel: party.riskLevel,
      isArchived: party.isArchived,
      mergedIntoPartyId: party.mergedIntoPartyId,
      createdAt: party.createdAt.toISOString(),
      updatedAt: party.updatedAt.toISOString(),
      formattedBalance: summary.formatted,
      status: summary.status,
      statusUrdu: summary.statusUrdu,
      statusEnglish: summary.statusEnglish,
      isOverLimit: summary.isOverLimit,
      availableCreditFormatted: summary.availableCreditPaisa !== null ? formatPaisa(summary.availableCreditPaisa) : null,
      advanceAvailableFormatted: formatPaisa(summary.advanceAvailablePaisa),
      tags: party.tags.map((t) => ({
        id: t.tag.id,
        name: t.tag.name,
        color: t.tag.color,
      })),
    },
    transactions: party.transactions.map((tx) => ({
      id: tx.id,
      type: tx.type,
      amountPaisa: tx.amountPaisa.toString(),
      amountFormatted: formatPaisa(tx.amountPaisa),
      consumedAdvancePaisa: tx.consumedAdvancePaisa.toString(),
      consumedAdvanceFormatted: formatPaisa(tx.consumedAdvancePaisa),
      runningBalancePaisa: tx.runningBalancePaisa.toString(),
      runningBalanceFormatted: formatPaisa(tx.runningBalancePaisa),
      quantityMilli: tx.quantityMilli,
      unit: tx.unit,
      ratePaisa: tx.ratePaisa?.toString() ?? null,
      rateFormatted: tx.ratePaisa ? formatPaisa(tx.ratePaisa) : null,
      itemNote: tx.itemNote,
      attachmentUrl: tx.attachmentUrl,
      paymentMethod: tx.paymentMethod,
      walletName: tx.walletAccount?.name ?? null,
      transactionDate: tx.transactionDate.toISOString(),
      dueDate: tx.dueDate?.toISOString() ?? null,
      harvestDueNote: tx.harvestDueNote,
      disputed: tx.disputed,
      disputeReason: tx.disputeReason,
      disputeStatus: tx.disputeStatus,
      verifiedAt: tx.verifiedAt ? tx.verifiedAt.toISOString() : null,
      isWrittenOff: tx.isWrittenOff,
      createdByName: tx.createdBy.name ?? "Staff",
    })),
  };
}

export async function createPartyAction(input: {
  type: PartyType;
  name: string;
  urduName?: string | null;
  khataNumber?: string | null;
  phone?: string | null;
  whatsappPhone?: string | null;
  address?: string | null;
  notes?: string | null;
  openingBalancePkr?: string | null;
  creditLimitPkr?: string | null;
  guarantorName?: string | null;
  guarantorPhone?: string | null;
  guarantorRelation?: string | null;
  settlementMode?: SettlementMode;
  monthlyCycleDay?: number | null;
  harvestDueDate?: string | null;
  harvestDueNote?: string | null;
  tagIds?: string[];
}) {
  const { user, shop } = await requireCurrentShop();
  const meta = await getRequestMeta();

  const name = input.name.trim();
  if (!name) {
    throw new Error("Party name is required");
  }

  const khataNumber = input.khataNumber?.trim() || (await getNextKhataNumber(shop.id));

  // Check unique khata number per shop
  const existing = await prisma.party.findUnique({
    where: { shopId_khataNumber: { shopId: shop.id, khataNumber } },
  });
  if (existing) {
    throw new Error(`Khata number "${khataNumber}" is already in use.`);
  }

  const openingBalancePaisa = input.openingBalancePkr ? pkrStringToPaisa(input.openingBalancePkr) : 0n;
  const creditLimitPaisa = input.creditLimitPkr ? pkrStringToPaisa(input.creditLimitPkr) : null;

  const romanSearchTokens = generatePartySearchTokens({
    khataNumber,
    name,
    urduName: input.urduName,
    phone: input.phone,
    guarantorName: input.guarantorName,
  });

  const harvestDueDate = input.harvestDueDate ? new Date(input.harvestDueDate) : null;

  const party = await prisma.$transaction(async (tx) => {
    const created = await tx.party.create({
      data: {
        shopId: shop.id,
        khataNumber,
        type: input.type,
        name,
        urduName: input.urduName?.trim() || null,
        romanSearchTokens,
        phone: input.phone?.trim() || null,
        whatsappPhone: input.whatsappPhone?.trim() || null,
        address: input.address?.trim() || null,
        notes: input.notes?.trim() || null,
        openingBalancePaisa,
        balancePaisa: openingBalancePaisa,
        creditLimitPaisa,
        guarantorName: input.guarantorName?.trim() || null,
        guarantorPhone: input.guarantorPhone?.trim() || null,
        guarantorRelation: input.guarantorRelation?.trim() || null,
        settlementMode: input.settlementMode ?? SettlementMode.RUNNING,
        monthlyCycleDay: input.monthlyCycleDay ?? null,
        harvestDueDate,
        harvestDueNote: input.harvestDueNote?.trim() || null,
        tags: input.tagIds && input.tagIds.length > 0
          ? {
              create: input.tagIds.map((tagId) => ({ partyTagId: tagId })),
            }
          : undefined,
      },
    });

    // If non-zero opening balance, create an initial ledger transaction record
    if (openingBalancePaisa !== 0n) {
      let txType: TransactionType;
      if (input.type === PartyType.CUSTOMER) {
        txType = openingBalancePaisa > 0n ? TransactionType.UDHAAR_GIVEN : TransactionType.PAYMENT_RECEIVED;
      } else {
        txType = openingBalancePaisa > 0n ? TransactionType.SUPPLIER_BILL : TransactionType.SUPPLIER_PAYMENT;
      }

      const absPaisa = openingBalancePaisa < 0n ? -openingBalancePaisa : openingBalancePaisa;

      await tx.transaction.create({
        data: {
          shopId: shop.id,
          partyId: created.id,
          createdById: user.id,
          type: txType,
          amountPaisa: absPaisa,
          runningBalancePaisa: openingBalancePaisa,
          itemNote: "Opening Balance / پرانا بقایا",
          transactionDate: new Date(),
        },
      });
    }

    await createAuditLog(
      {
        shopId: shop.id,
        actorId: user.id,
        action: "CREATE_PARTY",
        entityType: "PARTY",
        entityId: created.id,
        partyId: created.id,
        summary: `Created party ${created.name} (${created.khataNumber}) with opening balance ${formatPaisa(openingBalancePaisa)}`,
        afterJson: {
          khataNumber: created.khataNumber,
          name: created.name,
          phone: created.phone,
          openingBalancePaisa: openingBalancePaisa.toString(),
        },
        ipAddress: meta.ipAddress,
      },
      tx
    );

    return created;
  });

  revalidatePath("/parties");
  revalidatePath(`/parties/${party.id}`);
  return { success: true, partyId: party.id };
}

export async function updatePartyAction(
  partyId: string,
  input: {
    name: string;
    urduName?: string | null;
    phone?: string | null;
    whatsappPhone?: string | null;
    address?: string | null;
    notes?: string | null;
    creditLimitPkr?: string | null;
    guarantorName?: string | null;
    guarantorPhone?: string | null;
    guarantorRelation?: string | null;
    settlementMode?: SettlementMode;
    monthlyCycleDay?: number | null;
    harvestDueDate?: string | null;
    harvestDueNote?: string | null;
    tagIds?: string[];
  }
) {
  const { user, shop } = await requireCurrentShop();
  const meta = await getRequestMeta();

  const current = await prisma.party.findUnique({
    where: { id: partyId },
    include: { tags: true },
  });
  if (!current || current.shopId !== shop.id) {
    throw new Error("Party not found or unauthorized");
  }

  const name = input.name.trim();
  if (!name) throw new Error("Name is required");

  const creditLimitPaisa = input.creditLimitPkr ? pkrStringToPaisa(input.creditLimitPkr) : null;
  const harvestDueDate = input.harvestDueDate ? new Date(input.harvestDueDate) : null;

  const romanSearchTokens = generatePartySearchTokens({
    khataNumber: current.khataNumber,
    name,
    urduName: input.urduName,
    phone: input.phone,
    guarantorName: input.guarantorName,
  });

  await prisma.$transaction(async (tx) => {
    // Update tags
    if (input.tagIds) {
      await tx.partyPartyTag.deleteMany({ where: { partyId } });
      if (input.tagIds.length > 0) {
        await tx.partyPartyTag.createMany({
          data: input.tagIds.map((tid) => ({ partyId, partyTagId: tid })),
        });
      }
    }

    const updated = await tx.party.update({
      where: { id: partyId },
      data: {
        name,
        urduName: input.urduName?.trim() || null,
        romanSearchTokens,
        phone: input.phone?.trim() || null,
        whatsappPhone: input.whatsappPhone?.trim() || null,
        address: input.address?.trim() || null,
        notes: input.notes?.trim() || null,
        creditLimitPaisa,
        guarantorName: input.guarantorName?.trim() || null,
        guarantorPhone: input.guarantorPhone?.trim() || null,
        guarantorRelation: input.guarantorRelation?.trim() || null,
        settlementMode: input.settlementMode ?? current.settlementMode,
        monthlyCycleDay: input.monthlyCycleDay ?? null,
        harvestDueDate,
        harvestDueNote: input.harvestDueNote?.trim() || null,
      },
    });

    await createAuditLog(
      {
        shopId: shop.id,
        actorId: user.id,
        action: "UPDATE_PARTY",
        entityType: "PARTY",
        entityId: partyId,
        partyId,
        summary: `Updated party ${updated.name} (${updated.khataNumber})`,
        beforeJson: {
          name: current.name,
          phone: current.phone,
          address: current.address,
          creditLimitPaisa: current.creditLimitPaisa?.toString(),
        },
        afterJson: {
          name: updated.name,
          phone: updated.phone,
          address: updated.address,
          creditLimitPaisa: updated.creditLimitPaisa?.toString(),
        },
        ipAddress: meta.ipAddress,
      },
      tx
    );
  });

  revalidatePath("/parties");
  revalidatePath(`/parties/${partyId}`);
  return { success: true };
}

export async function archivePartyAction(partyId: string, isArchived: boolean) {
  const { user, shop } = await requireCurrentShop();
  const meta = await getRequestMeta();

  const party = await prisma.party.findUnique({
    where: { id: partyId },
  });
  if (!party || party.shopId !== shop.id) {
    throw new Error("Party not found");
  }

  await prisma.party.update({
    where: { id: partyId },
    data: { isArchived },
  });

  await createAuditLog({
    shopId: shop.id,
    actorId: user.id,
    action: isArchived ? "ARCHIVE_PARTY" : "UNARCHIVE_PARTY",
    entityType: "PARTY",
    entityId: partyId,
    partyId,
    summary: `${isArchived ? "Archived" : "Unarchived"} party ${party.name} (${party.khataNumber})`,
    ipAddress: meta.ipAddress,
  });

  revalidatePath("/parties");
  revalidatePath(`/parties/${partyId}`);
  return { success: true };
}

export async function mergePartiesAction(params: {
  sourcePartyId: string;
  targetPartyId: string;
  reason: string;
}) {
  const { user, shop } = await requireCurrentShop();
  const meta = await getRequestMeta();

  const [source, target] = await Promise.all([
    prisma.party.findUnique({ where: { id: params.sourcePartyId } }),
    prisma.party.findUnique({ where: { id: params.targetPartyId } }),
  ]);

  if (!source || !target || source.shopId !== shop.id || target.shopId !== shop.id) {
    throw new Error("One or both parties not found in this shop");
  }
  if (source.id === target.id) {
    throw new Error("Cannot merge a party into itself");
  }
  if (source.type !== target.type) {
    throw new Error("Cannot merge parties of different types (Customer vs Supplier)");
  }

  await prisma.$transaction(async (tx) => {
    // 1. Move all transactions from source to target
    await tx.transaction.updateMany({
      where: { partyId: source.id },
      data: { partyId: target.id },
    });

    // 2. Combine balance into target
    const combinedBalance = target.balancePaisa + source.balancePaisa;
    await tx.party.update({
      where: { id: target.id },
      data: { balancePaisa: combinedBalance },
    });

    // 3. Mark source as merged and archived
    await tx.party.update({
      where: { id: source.id },
      data: {
        isArchived: true,
        balancePaisa: 0n,
        mergedIntoPartyId: target.id,
        notes: `${source.notes ?? ""}\n[Merged into ${target.name} (${target.khataNumber}) on ${new Date().toLocaleDateString()}: ${params.reason}]`.trim(),
      },
    });

    await createAuditLog(
      {
        shopId: shop.id,
        actorId: user.id,
        action: "MERGE_PARTIES",
        entityType: "PARTY",
        entityId: target.id,
        partyId: target.id,
        summary: `Merged ${source.name} (${source.khataNumber}) into ${target.name} (${target.khataNumber}). Reason: ${params.reason}`,
        beforeJson: {
          sourceBalance: source.balancePaisa.toString(),
          targetBalance: target.balancePaisa.toString(),
        },
        afterJson: {
          combinedBalance: combinedBalance.toString(),
        },
        ipAddress: meta.ipAddress,
      },
      tx
    );
  });

  revalidatePath("/parties");
  revalidatePath(`/parties/${target.id}`);
  return { success: true, targetId: target.id };
}
