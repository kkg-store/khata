"use server";

import crypto from "crypto";
import { z } from "zod";
import { prisma } from "@/lib/db/prisma";
import { requireShopMember } from "@/server/authz";
import { formatPaisa } from "@/server/money";
import { createAuditChainEntry } from "@/server/audit";
import {
  ItemUnit,
  PaymentMethod,
  ReceiptType,
  TransactionType,
} from "@/generated/prisma/client";

const CreateLedgerEntryInputSchema = z.object({
  partyId: z.string(),
  type: z.enum(["UDHAAR_GIVEN", "PAYMENT_RECEIVED", "DISCOUNT_WAIVER"]),
  amountPaisa: z.number().int().positive(),
  note: z.string().optional(),
  quantity: z.number().optional(),
  unit: z.string().optional(),
  ratePaisa: z.number().int().optional(),
  paymentMethod: z.enum(["CASH", "EASYPAISA", "JAZZCASH", "BANK"]).default("CASH"),
  accountId: z.string().optional(),
  dueDate: z.string().optional(),
  receiptPhotoUrl: z.string().optional(),
  sendReceiptEmail: z.boolean().default(true),
});

export type CreateLedgerEntryInput = z.infer<typeof CreateLedgerEntryInputSchema>;

export interface CreateLedgerEntryResponse {
  success: true;
  transactionId: string;
  newBalancePaisa: string;
  receipt: {
    id: string;
    number: string;
    publicUrl: string;
  };
}

/**
 * 2.3 Khata: createLedgerEntryAction(input)
 */
export async function createLedgerEntryAction(
  rawInput: unknown,
  shopIdParam?: string
): Promise<CreateLedgerEntryResponse> {
  const { user, shopId } = await requireShopMember(shopIdParam, "CREATE_ENTRIES");
  const input = CreateLedgerEntryInputSchema.parse(rawInput);

  const amountPaisa = BigInt(input.amountPaisa);

  return prisma.$transaction(async (tx) => {
    // 1. Fetch party & verify tenancy
    const party = await tx.party.findUnique({
      where: { id: input.partyId },
    });

    if (!party || party.shopId !== shopId || party.deletedAt) {
      throw new Error("Customer party not found in current shop");
    }

    const previousBalance = party.balancePaisa;
    let newBalance = previousBalance;

    // 2. Compute new balance based on transaction type
    if (input.type === "UDHAAR_GIVEN") {
      newBalance = previousBalance + amountPaisa;
    } else if (input.type === "PAYMENT_RECEIVED" || input.type === "DISCOUNT_WAIVER") {
      newBalance = previousBalance - amountPaisa;
    }

    // 3. Map unit enum if provided
    let unitEnum: ItemUnit | null = null;
    if (input.unit) {
      const upperUnit = input.unit.toUpperCase();
      if (upperUnit in ItemUnit) {
        unitEnum = upperUnit as ItemUnit;
      }
    }

    // 4. Create transaction row
    const transaction = await tx.transaction.create({
      data: {
        shopId,
        partyId: party.id,
        createdById: user.id,
        type: input.type as TransactionType,
        amountPaisa,
        runningBalancePaisa: newBalance,
        itemNote: input.note ?? null,
        quantityMilli: input.quantity ? Math.round(input.quantity * 1000) : null,
        unit: unitEnum,
        ratePaisa: input.ratePaisa ? BigInt(input.ratePaisa) : null,
        paymentMethod: input.paymentMethod as PaymentMethod,
        walletAccountId: input.accountId ?? null,
        dueDate: input.dueDate ? new Date(input.dueDate) : null,
        attachmentUrl: input.receiptPhotoUrl ?? null,
        transactionDate: new Date(),
      },
    });

    // 5. Update party balance
    await tx.party.update({
      where: { id: party.id },
      data: { balancePaisa: newBalance },
    });

    // 6. Update wallet account if cash/bank received
    if (input.accountId && input.type === "PAYMENT_RECEIVED") {
      await tx.walletAccount.update({
        where: { id: input.accountId },
        data: { balancePaisa: { increment: amountPaisa } },
      });
    }

    // 7. Generate gapless receipt number and create receipt record
    const year = new Date().getFullYear();
    const count = await tx.receipt.count({ where: { shopId } });
    const receiptNumber = `KKGS-${year}-${String(count + 1).padStart(6, "0")}`;

    const contentHash = crypto
      .createHash("sha256")
      .update(`${receiptNumber}:${amountPaisa}:${previousBalance}:${newBalance}`)
      .digest("hex");
    const publicTokenHash = crypto
      .createHash("sha256")
      .update(`${receiptNumber}:${Date.now()}:${Math.random()}`)
      .digest("hex");
    const expiresAt = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000);

    const receipt = await tx.receipt.create({
      data: {
        shopId,
        partyId: party.id,
        transactionId: transaction.id,
        number: receiptNumber,
        type: input.type === "PAYMENT_RECEIVED" ? ReceiptType.PAYMENT_RECEIVED : ReceiptType.UDHAAR_ENTRY,
        amountPaisa,
        balanceBeforePaisa: previousBalance,
        balanceAfterPaisa: newBalance,
        contentHash,
        publicTokenHash,
        expiresAt,
      },
    });

    // 8. Record in audit hash chain
    await createAuditChainEntry(
      {
        shopId,
        actorId: user.id,
        action: `CREATE_${input.type}`,
        entityType: "TRANSACTION",
        entityId: transaction.id,
        partyId: party.id,
        summary: `Created ${input.type} of ${formatPaisa(amountPaisa)} for ${party.name}`,
        beforeJson: { balancePaisa: previousBalance.toString() },
        afterJson: { balancePaisa: newBalance.toString(), transactionId: transaction.id },
      },
      tx
    );

    return {
      success: true,
      transactionId: transaction.id,
      newBalancePaisa: newBalance.toString(),
      receipt: {
        id: receipt.id,
        number: receipt.number,
        publicUrl: `/r/${receipt.id}`,
      },
    };
  });
}

/**
 * Convenience helper: createEntry
 */
export async function createEntry(
  input: {
    partyId: string;
    amountPaisa: number | bigint;
    note?: string;
    dueDate?: string;
    quantity?: number;
    unit?: string;
    ratePaisa?: number | bigint;
  },
  shopIdParam?: string
) {
  return createLedgerEntryAction(
    {
      partyId: input.partyId,
      type: "UDHAAR_GIVEN",
      amountPaisa: Number(input.amountPaisa),
      note: input.note,
      dueDate: input.dueDate,
      quantity: input.quantity,
      unit: input.unit,
      ratePaisa: input.ratePaisa ? Number(input.ratePaisa) : undefined,
    },
    shopIdParam
  );
}

/**
 * Convenience helper: recordPayment
 */
export async function recordPayment(
  input: {
    partyId: string;
    amountPaisa: number | bigint;
    paymentMethod?: "CASH" | "EASYPAISA" | "JAZZCASH" | "BANK";
    accountId?: string;
    note?: string;
  },
  shopIdParam?: string
) {
  return createLedgerEntryAction(
    {
      partyId: input.partyId,
      type: "PAYMENT_RECEIVED",
      amountPaisa: Number(input.amountPaisa),
      paymentMethod: input.paymentMethod ?? "CASH",
      accountId: input.accountId,
      note: input.note,
    },
    shopIdParam
  );
}

/**
 * Convenience helper: createWaiver
 */
export async function createWaiver(
  input: {
    partyId: string;
    amountPaisa: number | bigint;
    note?: string;
  },
  shopIdParam?: string
) {
  return createLedgerEntryAction(
    {
      partyId: input.partyId,
      type: "DISCOUNT_WAIVER",
      amountPaisa: Number(input.amountPaisa),
      note: input.note ?? "Discount / Maaf",
    },
    shopIdParam
  );
}

/**
 * 2.3 Khata: deleteLedgerEntryAction(transactionId, reason)
 * Soft-deletes a transaction, reverses party balance, and returns an undo token.
 */
export async function deleteLedgerEntryAction(
  transactionId: string,
  reason?: string,
  shopIdParam?: string
): Promise<{ success: true; undoToken: string; expiresAt: string }> {
  const { user, shopId } = await requireShopMember(shopIdParam, "DELETE_ENTRIES");

  return prisma.$transaction(async (tx) => {
    const target = await tx.transaction.findUnique({
      where: { id: transactionId },
      include: { party: true },
    });

    if (!target || target.shopId !== shopId || target.deletedAt) {
      throw new Error("Transaction not found or already deleted");
    }

    const party = target.party;
    const currentBalance = party.balancePaisa;
    let reversedBalance = currentBalance;

    // Reverse transaction effect
    if (target.type === TransactionType.UDHAAR_GIVEN || target.type === TransactionType.LATE_FEE) {
      reversedBalance = currentBalance - target.amountPaisa;
    } else if (
      target.type === TransactionType.PAYMENT_RECEIVED ||
      target.type === TransactionType.DISCOUNT_WAIVER ||
      target.type === TransactionType.BAD_DEBT_WRITEOFF ||
      target.type === TransactionType.RETURN_CREDIT
    ) {
      reversedBalance = currentBalance + target.amountPaisa;
    }

    // Soft delete transaction
    await tx.transaction.update({
      where: { id: target.id },
      data: {
        deletedAt: new Date(),
        deletedById: user.id,
        deleteReason: reason ?? "Soft deleted by owner/manager",
      },
    });

    // Update party balance
    await tx.party.update({
      where: { id: party.id },
      data: { balancePaisa: reversedBalance },
    });

    // Revert wallet balance if affected
    if (target.walletAccountId && target.type === TransactionType.PAYMENT_RECEIVED) {
      await tx.walletAccount.update({
        where: { id: target.walletAccountId },
        data: { balancePaisa: { decrement: target.amountPaisa } },
      });
    }

    // Generate undo token valid for 10 minutes
    const expiresAtDate = new Date(Date.now() + 10 * 60 * 1000);
    const tokenPayload = `${target.id}:${expiresAtDate.getTime()}:${shopId}`;
    const tokenSignature = crypto.createHash("sha256").update(tokenPayload).digest("hex");
    const undoToken = Buffer.from(`${tokenPayload}:${tokenSignature}`).toString("base64url");

    // Record in audit hash chain
    await createAuditChainEntry(
      {
        shopId,
        actorId: user.id,
        action: "DELETE_TRANSACTION",
        entityType: "TRANSACTION",
        entityId: target.id,
        partyId: party.id,
        summary: `Soft deleted ${target.type} of ${formatPaisa(target.amountPaisa)} for ${party.name}`,
        beforeJson: { balancePaisa: currentBalance.toString() },
        afterJson: { balancePaisa: reversedBalance.toString(), deleteReason: reason },
      },
      tx
    );

    return {
      success: true,
      undoToken,
      expiresAt: expiresAtDate.toISOString(),
    };
  });
}

export async function softDeleteEntry(
  transactionId: string,
  reason?: string,
  shopIdParam?: string
): Promise<{ success: true; undoToken: string; expiresAt: string }> {
  return deleteLedgerEntryAction(transactionId, reason, shopIdParam);
}

/**
 * 2.3 Khata: undoAction(undoToken)
 * Restores a soft-deleted transaction within the undo grace window.
 */
export async function undoAction(
  undoToken: string,
  shopIdParam?: string
): Promise<{ success: true; restoredEntityId: string }> {
  const { user, shopId } = await requireShopMember(shopIdParam, "CREATE_ENTRIES");

  // Decode undo token
  let decoded: string;
  try {
    decoded = Buffer.from(undoToken, "base64url").toString("utf-8");
  } catch {
    throw new Error("Invalid undo token format");
  }

  const [txId, expiresStr, tokenShopId, signature] = decoded.split(":");
  if (!txId || !expiresStr || !tokenShopId || !signature) {
    throw new Error("Malformed undo token");
  }

  const expectedSig = crypto
    .createHash("sha256")
    .update(`${txId}:${expiresStr}:${tokenShopId}`)
    .digest("hex");

  if (signature !== expectedSig) {
    throw new Error("Tampered or invalid undo token");
  }

  if (Date.now() > Number(expiresStr)) {
    throw new Error("Undo window has expired (10 minutes limit)");
  }

  if (tokenShopId !== shopId) {
    throw new Error("Undo token does not match active shop");
  }

  return prisma.$transaction(async (tx) => {
    const target = await tx.transaction.findUnique({
      where: { id: txId },
      include: { party: true },
    });

    if (!target || target.shopId !== shopId || !target.deletedAt) {
      throw new Error("Target transaction is not in soft-deleted state");
    }

    const party = target.party;
    const currentBalance = party.balancePaisa;
    let restoredBalance = currentBalance;

    // Re-apply original transaction effect
    if (target.type === TransactionType.UDHAAR_GIVEN || target.type === TransactionType.LATE_FEE) {
      restoredBalance = currentBalance + target.amountPaisa;
    } else if (
      target.type === TransactionType.PAYMENT_RECEIVED ||
      target.type === TransactionType.DISCOUNT_WAIVER ||
      target.type === TransactionType.BAD_DEBT_WRITEOFF ||
      target.type === TransactionType.RETURN_CREDIT
    ) {
      restoredBalance = currentBalance - target.amountPaisa;
    }

    // Restore transaction
    await tx.transaction.update({
      where: { id: target.id },
      data: {
        deletedAt: null,
        deletedById: null,
        deleteReason: null,
      },
    });

    // Update party balance
    await tx.party.update({
      where: { id: party.id },
      data: { balancePaisa: restoredBalance },
    });

    // Restore wallet balance if applicable
    if (target.walletAccountId && target.type === TransactionType.PAYMENT_RECEIVED) {
      await tx.walletAccount.update({
        where: { id: target.walletAccountId },
        data: { balancePaisa: { increment: target.amountPaisa } },
      });
    }

    // Record in audit hash chain
    await createAuditChainEntry(
      {
        shopId,
        actorId: user.id,
        action: "UNDO_DELETE_TRANSACTION",
        entityType: "TRANSACTION",
        entityId: target.id,
        partyId: party.id,
        summary: `Restored transaction ${target.id} of ${formatPaisa(target.amountPaisa)} for ${party.name}`,
        beforeJson: { balancePaisa: currentBalance.toString() },
        afterJson: { balancePaisa: restoredBalance.toString() },
      },
      tx
    );

    return {
      success: true,
      restoredEntityId: target.id,
    };
  });
}

export async function undoEntry(
  undoToken: string,
  shopIdParam?: string
): Promise<{ success: true; restoredEntityId: string }> {
  return undoAction(undoToken, shopIdParam);
}
