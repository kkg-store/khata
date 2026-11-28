import { prisma } from "@/lib/db/prisma";
import { formatPaisa } from "@/lib/money";
import { reverseTransactionEffect } from "./calculations";
import type { Prisma } from "@/generated/prisma/client";

export interface LogAuditParams {
  shopId: string;
  actorId: string;
  action: string;
  entityType: "PARTY" | "TRANSACTION" | "SHOP_SETTINGS" | "SETTLEMENT";
  entityId: string;
  partyId?: string | null;
  summary: string;
  beforeJson?: Record<string, unknown> | null;
  afterJson?: Record<string, unknown> | null;
  isSuspicious?: boolean;
  suspiciousReason?: string | null;
  ipAddress?: string | null;
}

/**
 * Records an immutable audit log entry.
 */
export async function createAuditLog(
  params: LogAuditParams,
  tx?: Prisma.TransactionClient
) {
  const db = tx ?? prisma;
  return db.auditLog.create({
    data: {
      shopId: params.shopId,
      actorId: params.actorId,
      action: params.action,
      entityType: params.entityType,
      entityId: params.entityId,
      partyId: params.partyId,
      summary: params.summary,
      beforeJson: (params.beforeJson ?? {}) as Prisma.InputJsonValue,
      afterJson: (params.afterJson ?? {}) as Prisma.InputJsonValue,
      isSuspicious: params.isSuspicious ?? false,
      suspiciousReason: params.suspiciousReason,
      ipAddress: params.ipAddress,
    },
  });
}

/**
 * Reverts the most recent action for an audit log record (Undo functionality).
 */
export async function undoAuditEntry(params: {
  auditLogId: string;
  actorId: string;
  shopId: string;
}): Promise<{ success: boolean; message: string }> {
  const { auditLogId, actorId, shopId } = params;

  return prisma.$transaction(async (tx) => {
    const log = await tx.auditLog.findUnique({
      where: { id: auditLogId },
    });

    if (!log || log.shopId !== shopId) {
      throw new Error("Audit log record not found or unauthorized");
    }

    if (log.action.startsWith("UNDO_")) {
      throw new Error("Cannot undo an already reversed undo action");
    }

    if (log.entityType === "TRANSACTION") {
      const targetTx = await tx.transaction.findUnique({
        where: { id: log.entityId },
        include: { party: true },
      });

      if (!targetTx) {
        throw new Error("Transaction to undo was not found");
      }

      if (log.action === "CREATE_TRANSACTION") {
        // Revert creation by soft-deleting the transaction
        if (targetTx.deletedAt) {
          throw new Error("Transaction is already deleted");
        }

        const reversedBalance = reverseTransactionEffect(
          targetTx.party.type,
          targetTx.party.balancePaisa,
          targetTx.type,
          targetTx.amountPaisa
        );

        await tx.transaction.update({
          where: { id: targetTx.id },
          data: {
            deletedAt: new Date(),
            deletedById: actorId,
            deleteReason: `Undo action via Audit Log #${auditLogId}`,
          },
        });

        await tx.party.update({
          where: { id: targetTx.partyId },
          data: { balancePaisa: reversedBalance },
        });

        // Revert wallet if cash/bank was affected
        if (targetTx.walletAccountId) {
          const wallet = await tx.walletAccount.findUnique({
            where: { id: targetTx.walletAccountId },
          });
          if (wallet) {
            let walletAdjustment = 0n;
            if (targetTx.type === "PAYMENT_RECEIVED") {
              walletAdjustment = -targetTx.amountPaisa;
            } else if (targetTx.type === "SUPPLIER_PAYMENT") {
              walletAdjustment = targetTx.amountPaisa;
            }
            if (walletAdjustment !== 0n) {
              await tx.walletAccount.update({
                where: { id: wallet.id },
                data: { balancePaisa: wallet.balancePaisa + walletAdjustment },
              });
            }
          }
        }

        await tx.auditLog.create({
          data: {
            shopId,
            actorId,
            action: `UNDO_${log.action}`,
            entityType: "TRANSACTION",
            entityId: targetTx.id,
            partyId: targetTx.partyId,
            summary: `Undid transaction ${targetTx.type} of ${formatPaisa(targetTx.amountPaisa)}`,
            beforeJson: { originalAuditId: auditLogId },
          },
        });

        return {
          success: true,
          message: `Transaction ${formatPaisa(targetTx.amountPaisa)} reversed successfully.`,
        };
      }

      if (log.action === "DELETE_TRANSACTION") {
        // Restore soft-deleted transaction
        if (!targetTx.deletedAt) {
          throw new Error("Transaction is not in deleted state");
        }

        let newBalance = targetTx.party.balancePaisa;
        if (targetTx.party.type === "CUSTOMER") {
          if (targetTx.type === "UDHAAR_GIVEN" || targetTx.type === "LATE_FEE") {
            newBalance += targetTx.amountPaisa;
          } else {
            newBalance -= targetTx.amountPaisa;
          }
        } else {
          if (targetTx.type === "SUPPLIER_BILL") {
            newBalance += targetTx.amountPaisa;
          } else {
            newBalance -= targetTx.amountPaisa;
          }
        }

        await tx.transaction.update({
          where: { id: targetTx.id },
          data: {
            deletedAt: null,
            deletedById: null,
            deleteReason: null,
          },
        });

        await tx.party.update({
          where: { id: targetTx.partyId },
          data: { balancePaisa: newBalance },
        });

        await tx.auditLog.create({
          data: {
            shopId,
            actorId,
            action: `UNDO_${log.action}`,
            entityType: "TRANSACTION",
            entityId: targetTx.id,
            partyId: targetTx.partyId,
            summary: `Restored soft-deleted transaction ${formatPaisa(targetTx.amountPaisa)}`,
            beforeJson: { originalAuditId: auditLogId },
          },
        });

        return {
          success: true,
          message: `Transaction ${formatPaisa(targetTx.amountPaisa)} restored successfully.`,
        };
      }
    }

    if (log.entityType === "PARTY" && log.beforeJson) {
      // Revert party fields to beforeJson state
      const before = log.beforeJson as Record<string, unknown>;
      await tx.party.update({
        where: { id: log.entityId },
        data: {
          name: typeof before.name === "string" ? before.name : undefined,
          urduName: typeof before.urduName === "string" ? before.urduName : undefined,
          phone: typeof before.phone === "string" ? before.phone : undefined,
          address: typeof before.address === "string" ? before.address : undefined,
          notes: typeof before.notes === "string" ? before.notes : undefined,
          guarantorName: typeof before.guarantorName === "string" ? before.guarantorName : undefined,
          guarantorPhone: typeof before.guarantorPhone === "string" ? before.guarantorPhone : undefined,
          creditLimitPaisa: typeof before.creditLimitPaisa === "string" ? BigInt(before.creditLimitPaisa) : undefined,
          isArchived: typeof before.isArchived === "boolean" ? before.isArchived : undefined,
        },
      });

      await tx.auditLog.create({
        data: {
          shopId,
          actorId,
          action: `UNDO_${log.action}`,
          entityType: "PARTY",
          entityId: log.entityId,
          partyId: log.entityId,
          summary: `Reverted party changes from audit log #${auditLogId}`,
          beforeJson: { originalAuditId: auditLogId },
        },
      });

      return {
        success: true,
        message: "Party information restored to previous state.",
      };
    }

    throw new Error(`Undo not supported for action ${log.action} on ${log.entityType}`);
  });
}
