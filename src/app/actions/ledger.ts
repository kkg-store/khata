"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db/prisma";
import { requireCurrentShop } from "@/lib/ledger/context";
import { requireShopMember } from "@/server/authz";
import {
  calculateNewBalance,
  reverseTransactionEffect,
  evaluateSuspiciousActivity,
} from "@/lib/ledger/calculations";
import { createAuditLog, undoAuditEntry } from "@/lib/ledger/audit";
import { formatPaisa, pkrStringToPaisa } from "@/lib/money";
import {
  ItemUnit,
  PaymentMethod,
  Prisma,
  RiskLevel,
  TransactionType,
} from "@/generated/prisma/client";
import { getRequestMeta } from "@/lib/auth/guards";
import { verify } from "@node-rs/argon2";

export interface CreateTransactionFormInput {
  partyId: string;
  type: TransactionType;
  amountPkr: string;
  quantityMilli?: number | null;
  unit?: ItemUnit | null;
  ratePkr?: string | null;
  itemNote?: string | null;
  attachmentUrl?: string | null;
  paymentMethod?: PaymentMethod;
  walletAccountId?: string | null;
  transactionDate?: string;
  dueDate?: string | null;
  harvestDueNote?: string | null;
  clientMutationId?: string | null;
  bypassCreditLimit?: boolean;
  ownerPin?: string | null;
}

export async function createTransactionAction(input: CreateTransactionFormInput) {
  const { user, shop } = await requireShopMember(undefined, "CREATE_ENTRIES");
  const meta = await getRequestMeta();

  const amountPaisa = pkrStringToPaisa(input.amountPkr);
  if (amountPaisa <= 0n) {
    throw new Error("Amount must be greater than zero");
  }

  const ratePaisa = input.ratePkr ? pkrStringToPaisa(input.ratePkr) : null;
  if (ratePaisa !== null && ratePaisa <= 0n) {
    throw new Error("Rate must be positive");
  }
  const txDate = input.transactionDate ? new Date(input.transactionDate) : new Date();
  const dueDate = input.dueDate ? new Date(input.dueDate) : null;

  return prisma.$transaction(async (tx) => {
    // 1. Fetch party & shop settings
    const [party, settings] = await Promise.all([
      tx.party.findUnique({
        where: { id: input.partyId },
      }),
      tx.shopSettings.findUnique({
        where: { shopId: shop.id },
      }),
    ]);

    if (!party || party.shopId !== shop.id) {
      throw new Error("Party not found in this shop");
    }

    // 2. Compute new balance and advance consumption
    const { newBalancePaisa, consumedAdvancePaisa } = calculateNewBalance(
      party.type,
      party.balancePaisa,
      input.type,
      amountPaisa
    );

    // 3. Credit limit validation for customers
    if (
      party.type === "CUSTOMER" &&
      party.creditLimitPaisa !== null &&
      newBalancePaisa > party.creditLimitPaisa
    ) {
      if (!input.bypassCreditLimit) {
        const breachAmount = newBalancePaisa - party.creditLimitPaisa;
        return {
          requiresApproval: true,
          breachAmountFormatted: formatPaisa(breachAmount),
          creditLimitFormatted: formatPaisa(party.creditLimitPaisa),
          newBalanceFormatted: formatPaisa(newBalancePaisa),
          message: `Udhaar limit (${formatPaisa(party.creditLimitPaisa)}) cross ho rahi hai! Zaayid raqam: ${formatPaisa(breachAmount)}`,
        };
      }

      // If bypassing, verify owner PIN unless the user is already OWNER
      if (user.role !== "OWNER") {
        if (!input.ownerPin) {
          throw new Error("Owner PIN is required to override customer credit limit");
        }
        if (!settings?.ownerPinHash) {
          throw new Error("Owner PIN has not been configured in shop settings");
        }
        const pinValid = await verify(settings.ownerPinHash, input.ownerPin);
        if (!pinValid) {
          throw new Error("Invalid Owner PIN");
        }
      }
    }

    // 4. Check suspicious activity
    const suspiciousCheck = evaluateSuspiciousActivity({
      amountPaisa,
      transactionDate: txDate,
      shopThresholdLargePaisa: settings?.suspiciousLargeAmountPaisa ?? 5000000n,
      shopSuspiciousOldHours: settings?.suspiciousOldEditHours ?? 24,
    });

    // 5. Adjust wallet account if applicable
    let walletAccountId = input.walletAccountId ?? null;
    if (
      input.paymentMethod &&
      input.paymentMethod !== PaymentMethod.CREDIT_ADJUSTMENT &&
      input.paymentMethod !== PaymentMethod.CHEQUE
    ) {
      // Find default wallet if not specified
      if (!walletAccountId) {
        const defaultWallet = await tx.walletAccount.findFirst({
          where: { shopId: shop.id, isDefault: true, isActive: true },
        });
        if (defaultWallet) {
          walletAccountId = defaultWallet.id;
        }
      }

      if (walletAccountId) {
        let walletDelta = 0n;
        if (input.type === TransactionType.PAYMENT_RECEIVED) {
          walletDelta = amountPaisa; // Cash came in
        } else if (input.type === TransactionType.SUPPLIER_PAYMENT) {
          walletDelta = -amountPaisa; // Cash went out
        }

        if (walletDelta !== 0n) {
          await tx.walletAccount.update({
            where: { id: walletAccountId },
            data: { balancePaisa: { increment: walletDelta } },
          });
        }
      }
    }

    // 6. Update Party balance
    await tx.party.update({
      where: { id: party.id },
      data: {
        balancePaisa: newBalancePaisa,
        updatedAt: new Date(),
      },
    });

    // 7. Create Transaction record
    const createdTx = await tx.transaction.create({
      data: {
        shopId: shop.id,
        partyId: party.id,
        createdById: user.id,
        type: input.type,
        amountPaisa,
        consumedAdvancePaisa,
        runningBalancePaisa: newBalancePaisa,
        quantityMilli: input.quantityMilli ?? null,
        unit: input.unit ?? null,
        ratePaisa,
        itemNote: input.itemNote?.trim() || null,
        attachmentUrl: input.attachmentUrl || null,
        paymentMethod: input.paymentMethod ?? PaymentMethod.CASH,
        walletAccountId,
        transactionDate: txDate,
        dueDate,
        harvestDueNote: input.harvestDueNote?.trim() || null,
        clientMutationId: input.clientMutationId || null,
      },
    });

    // 8. Audit log entry
    await createAuditLog(
      {
        shopId: shop.id,
        actorId: user.id,
        action: "CREATE_TRANSACTION",
        entityType: "TRANSACTION",
        entityId: createdTx.id,
        partyId: party.id,
        summary: `${input.type} of ${formatPaisa(amountPaisa)} for ${party.name} (${party.khataNumber}). New balance: ${formatPaisa(newBalancePaisa)}`,
        afterJson: {
          txId: createdTx.id,
          type: input.type,
          amountPaisa: amountPaisa.toString(),
          consumedAdvancePaisa: consumedAdvancePaisa.toString(),
          runningBalancePaisa: newBalancePaisa.toString(),
        },
        isSuspicious: suspiciousCheck.isSuspicious,
        suspiciousReason: suspiciousCheck.reason ?? null,
        ipAddress: meta.ipAddress,
      },
      tx
    );

    revalidatePath("/parties");
    revalidatePath(`/parties/${party.id}`);
    revalidatePath("/transactions");
    revalidatePath("/activity");

    return {
      success: true,
      transactionId: createdTx.id,
      consumedAdvanceFormatted: consumedAdvancePaisa > 0n ? formatPaisa(consumedAdvancePaisa) : null,
      newBalanceFormatted: formatPaisa(newBalancePaisa),
    };
  });
}

export async function softDeleteTransactionAction(params: {
  transactionId: string;
  deleteReason: string;
}) {
  const { user, shop } = await requireCurrentShop();
  const meta = await getRequestMeta();

  if (!params.deleteReason.trim()) {
    throw new Error("A reason for deleting the transaction is required");
  }

  await prisma.$transaction(async (tx) => {
    const targetTx = await tx.transaction.findUnique({
      where: { id: params.transactionId },
      include: { party: true },
    });

    if (!targetTx || targetTx.shopId !== shop.id) {
      throw new Error("Transaction not found in this shop");
    }
    if (targetTx.deletedAt) {
      throw new Error("Transaction is already deleted");
    }

    // Revert balance
    const reversedBalance = reverseTransactionEffect(
      targetTx.party.type,
      targetTx.party.balancePaisa,
      targetTx.type,
      targetTx.amountPaisa
    );

    // Update transaction
    await tx.transaction.update({
      where: { id: targetTx.id },
      data: {
        deletedAt: new Date(),
        deletedById: user.id,
        deleteReason: params.deleteReason.trim(),
      },
    });

    // Update party balance
    await tx.party.update({
      where: { id: targetTx.partyId },
      data: { balancePaisa: reversedBalance },
    });

    // Revert wallet if applicable
    if (targetTx.walletAccountId) {
      let walletDelta = 0n;
      if (targetTx.type === TransactionType.PAYMENT_RECEIVED) {
        walletDelta = -targetTx.amountPaisa;
      } else if (targetTx.type === TransactionType.SUPPLIER_PAYMENT) {
        walletDelta = targetTx.amountPaisa;
      }
      if (walletDelta !== 0n) {
        await tx.walletAccount.update({
          where: { id: targetTx.walletAccountId },
          data: { balancePaisa: { increment: walletDelta } },
        });
      }
    }

    await createAuditLog(
      {
        shopId: shop.id,
        actorId: user.id,
        action: "DELETE_TRANSACTION",
        entityType: "TRANSACTION",
        entityId: targetTx.id,
        partyId: targetTx.partyId,
        summary: `Deleted transaction #${targetTx.id} (${targetTx.type} ${formatPaisa(targetTx.amountPaisa)}). Reason: ${params.deleteReason}`,
        beforeJson: {
          balancePaisa: targetTx.party.balancePaisa.toString(),
        },
        afterJson: {
          reversedBalancePaisa: reversedBalance.toString(),
          deleteReason: params.deleteReason,
        },
        ipAddress: meta.ipAddress,
      },
      tx
    );
  });

  revalidatePath("/parties");
  revalidatePath("/transactions");
  revalidatePath("/activity");
  return { success: true };
}

export async function applySettlementWaiverAction(params: {
  partyId: string;
  waiverPkr: string;
  reason?: string;
}) {
  const { user, shop } = await requireCurrentShop();
  const meta = await getRequestMeta();

  const waiverPaisa = pkrStringToPaisa(params.waiverPkr);
  if (waiverPaisa <= 0n) {
    throw new Error("Waiver amount must be greater than zero");
  }

  return prisma.$transaction(async (tx) => {
    const party = await tx.party.findUnique({
      where: { id: params.partyId },
    });

    if (!party || party.shopId !== shop.id) {
      throw new Error("Party not found");
    }

    const newBalancePaisa = party.balancePaisa - waiverPaisa;

    await tx.party.update({
      where: { id: party.id },
      data: { balancePaisa: newBalancePaisa },
    });

    const createdTx = await tx.transaction.create({
      data: {
        shopId: shop.id,
        partyId: party.id,
        createdById: user.id,
        type: TransactionType.DISCOUNT_WAIVER,
        amountPaisa: waiverPaisa,
        runningBalancePaisa: newBalancePaisa,
        itemNote: params.reason?.trim() || "Discount / Chhoot (معافی / رعایت)",
        paymentMethod: PaymentMethod.CREDIT_ADJUSTMENT,
      },
    });

    await createAuditLog(
      {
        shopId: shop.id,
        actorId: user.id,
        action: "APPLY_WAIVER",
        entityType: "TRANSACTION",
        entityId: createdTx.id,
        partyId: party.id,
        summary: `Applied discount waiver of ${formatPaisa(waiverPaisa)} for ${party.name}`,
        afterJson: {
          waiverPaisa: waiverPaisa.toString(),
          newBalancePaisa: newBalancePaisa.toString(),
        },
        ipAddress: meta.ipAddress,
      },
      tx
    );

    revalidatePath("/parties");
    revalidatePath(`/parties/${party.id}`);
    revalidatePath("/transactions");

    return { success: true, newBalanceFormatted: formatPaisa(newBalancePaisa) };
  });
}

export async function writeOffBadDebtAction(params: {
  partyId: string;
  amountPkr: string;
  reason: string;
  ownerPin: string;
}) {
  const { user, shop } = await requireCurrentShop();
  const meta = await getRequestMeta();

  const [settings, party] = await Promise.all([
    prisma.shopSettings.findUnique({ where: { shopId: shop.id } }),
    prisma.party.findUnique({ where: { id: params.partyId } }),
  ]);

  if (!party || party.shopId !== shop.id) {
    throw new Error("Party not found");
  }

  if (user.role !== "OWNER") {
    if (!settings?.ownerPinHash) {
      throw new Error("Owner PIN has not been set");
    }
    const pinOk = await verify(settings.ownerPinHash, params.ownerPin);
    if (!pinOk) {
      throw new Error("Invalid Owner PIN");
    }
  }

  const writeOffPaisa = pkrStringToPaisa(params.amountPkr);
  if (writeOffPaisa <= 0n) {
    throw new Error("Write-off amount must be positive");
  }

  await prisma.$transaction(async (tx) => {
    const newBalance = party.balancePaisa - writeOffPaisa;

    await tx.party.update({
      where: { id: party.id },
      data: {
        balancePaisa: newBalance,
        riskLevel: RiskLevel.BLOCKED,
      },
    });

    const txRecord = await tx.transaction.create({
      data: {
        shopId: shop.id,
        partyId: party.id,
        createdById: user.id,
        type: TransactionType.BAD_DEBT_WRITEOFF,
        amountPaisa: writeOffPaisa,
        runningBalancePaisa: newBalance,
        isWrittenOff: true,
        itemNote: `Bad debt write-off: ${params.reason.trim()}`,
        paymentMethod: PaymentMethod.CREDIT_ADJUSTMENT,
      },
    });

    await createAuditLog(
      {
        shopId: shop.id,
        actorId: user.id,
        action: "BAD_DEBT_WRITEOFF",
        entityType: "TRANSACTION",
        entityId: txRecord.id,
        partyId: party.id,
        summary: `Wrote off bad debt ${formatPaisa(writeOffPaisa)} for ${party.name}. Account marked BLOCKED.`,
        afterJson: {
          writeOffPaisa: writeOffPaisa.toString(),
          reason: params.reason,
        },
        ipAddress: meta.ipAddress,
      },
      tx
    );
  });

  revalidatePath("/parties");
  revalidatePath(`/parties/${party.id}`);
  revalidatePath("/transactions");
  return { success: true };
}

export async function undoAction(auditLogId: string) {
  const { user, shop } = await requireCurrentShop();
  const res = await undoAuditEntry({
    auditLogId,
    actorId: user.id,
    shopId: shop.id,
  });

  revalidatePath("/parties");
  revalidatePath("/transactions");
  revalidatePath("/activity");
  return res;
}

export async function getTransactionsAction(params?: {
  partyId?: string;
  type?: TransactionType;
  startDate?: string;
  endDate?: string;
  page?: number;
  limit?: number;
}) {
  const { shop } = await requireCurrentShop();
  const page = params?.page ?? 1;
  const limit = params?.limit ?? 50;
  const skip = (page - 1) * limit;

  const where: Prisma.TransactionWhereInput = {
    shopId: shop.id,
    deletedAt: null,
  };
  if (params?.partyId) where.partyId = params.partyId;
  if (params?.type) where.type = params.type;
  if (params?.startDate || params?.endDate) {
    where.transactionDate = {};
    if (params.startDate) where.transactionDate.gte = new Date(params.startDate);
    if (params.endDate) where.transactionDate.lte = new Date(params.endDate);
  }

  const [transactions, totalCount] = await Promise.all([
    prisma.transaction.findMany({
      where,
      orderBy: { transactionDate: "desc" },
      skip,
      take: limit,
      include: {
        party: { select: { id: true, name: true, urduName: true, khataNumber: true, type: true } },
        createdBy: { select: { id: true, name: true } },
        walletAccount: { select: { id: true, name: true } },
      },
    }),
    prisma.transaction.count({ where }),
  ]);

  return {
    transactions: transactions.map((t) => ({
      id: t.id,
      partyId: t.partyId,
      partyName: t.party.name,
      partyKhataNumber: t.party.khataNumber,
      partyType: t.party.type,
      type: t.type,
      amountPaisa: t.amountPaisa.toString(),
      amountFormatted: formatPaisa(t.amountPaisa),
      consumedAdvanceFormatted: t.consumedAdvancePaisa > 0n ? formatPaisa(t.consumedAdvancePaisa) : null,
      runningBalanceFormatted: formatPaisa(t.runningBalancePaisa),
      itemNote: t.itemNote,
      unit: t.unit,
      quantityMilli: t.quantityMilli,
      paymentMethod: t.paymentMethod,
      walletName: t.walletAccount?.name ?? null,
      transactionDate: t.transactionDate.toISOString(),
      createdByName: t.createdBy.name ?? "Staff",
    })),
    totalCount,
    totalPages: Math.ceil(totalCount / limit),
    currentPage: page,
  };
}

export async function getActivityLogsAction(limit = 50) {
  const { shop } = await requireCurrentShop();

  const logs = await prisma.auditLog.findMany({
    where: { shopId: shop.id },
    orderBy: { createdAt: "desc" },
    take: limit,
    include: {
      actor: { select: { id: true, name: true, role: true } },
    },
  });

  return logs.map((l) => ({
    id: l.id,
    action: l.action,
    entityType: l.entityType,
    entityId: l.entityId,
    partyId: l.partyId,
    summary: l.summary ?? "",
    actorName: l.actor.name ?? "User",
    isSuspicious: l.isSuspicious,
    suspiciousReason: l.suspiciousReason,
    createdAt: l.createdAt.toISOString(),
    canUndo:
      !l.action.startsWith("UNDO_") &&
      (l.action === "CREATE_TRANSACTION" || l.action === "DELETE_TRANSACTION" || l.action === "UPDATE_PARTY"),
  }));
}

export async function getEntryTemplatesAction() {
  const { shop } = await requireCurrentShop();
  const templates = await prisma.entryTemplate.findMany({
    where: { shopId: shop.id },
    orderBy: { name: "asc" },
  });

  return templates.map((t) => ({
    id: t.id,
    name: t.name,
    urduName: t.urduName,
    type: t.type,
    defaultAmountPaisa: t.defaultAmountPaisa?.toString() ?? null,
    defaultAmountFormatted: t.defaultAmountPaisa ? formatPaisa(t.defaultAmountPaisa) : null,
    itemNote: t.itemNote,
    unit: t.unit,
    ratePaisa: t.ratePaisa?.toString() ?? null,
  }));
}

export async function createEntryTemplateAction(input: {
  name: string;
  urduName?: string;
  type: TransactionType;
  defaultAmountPkr?: string;
  itemNote?: string;
  unit?: ItemUnit;
  ratePkr?: string;
}) {
  const { shop } = await requireCurrentShop();

  const defaultAmountPaisa = input.defaultAmountPkr ? pkrStringToPaisa(input.defaultAmountPkr) : null;
  const ratePaisa = input.ratePkr ? pkrStringToPaisa(input.ratePkr) : null;

  const tpl = await prisma.entryTemplate.create({
    data: {
      shopId: shop.id,
      name: input.name.trim(),
      urduName: input.urduName?.trim() || null,
      type: input.type,
      defaultAmountPaisa,
      itemNote: input.itemNote?.trim() || null,
      unit: input.unit ?? null,
      ratePaisa,
    },
  });

  return { success: true, id: tpl.id };
}
