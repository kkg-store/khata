import crypto from "crypto";
import { prisma } from "@/lib/db/prisma";
import type { Prisma } from "@/generated/prisma/client";

export const GENESIS_ADMIN_HASH = "0".repeat(64);

export interface RecordAdminAuditInput {
  adminId: string;
  action: string;
  targetType: string;
  targetId: string;
  reason?: string | null;
  metadata?: Record<string, unknown> | null;
  ipAddress?: string | null;
}

export function computeAdminAuditEntryHash(params: {
  prevHash: string;
  createdAt: Date | string;
  adminId: string;
  action: string;
  targetType: string;
  targetId: string;
  reason?: string | null;
  metadata?: unknown;
}): string {
  const dateStr =
    params.createdAt instanceof Date
      ? params.createdAt.toISOString()
      : new Date(params.createdAt).toISOString();
  const metaStr =
    params.metadata !== undefined && params.metadata !== null
      ? typeof params.metadata === "string"
        ? params.metadata
        : JSON.stringify(params.metadata)
      : "";

  const payload = [
    params.prevHash || GENESIS_ADMIN_HASH,
    dateStr,
    params.adminId,
    params.action,
    params.targetType,
    params.targetId,
    params.reason || "",
    metaStr,
  ].join("::");

  return crypto.createHash("sha256").update(payload).digest("hex");
}

/**
 * Records an immutable, cryptographically chained administrative action in AdminAuditLog.
 */
export async function recordAdminAuditLog(
  input: RecordAdminAuditInput,
  tx?: Prisma.TransactionClient
) {
  const db = tx ?? prisma;
  const now = new Date();

  // Find latest entry for chaining
  const latest = await db.adminAuditLog.findFirst({
    orderBy: { createdAt: "desc" },
    select: { id: true, hash: true },
  });

  const prevHash = latest?.hash || GENESIS_ADMIN_HASH;

  const hash = computeAdminAuditEntryHash({
    prevHash,
    createdAt: now,
    adminId: input.adminId,
    action: input.action,
    targetType: input.targetType,
    targetId: input.targetId,
    reason: input.reason,
    metadata: input.metadata,
  });

  return db.adminAuditLog.create({
    data: {
      adminId: input.adminId,
      action: input.action,
      targetType: input.targetType,
      targetId: input.targetId,
      reason: input.reason,
      metadata: (input.metadata ?? {}) as Prisma.InputJsonValue,
      ipAddress: input.ipAddress,
      prevHash,
      hash,
      createdAt: now,
    },
  });
}

/**
 * Verifies the mathematical integrity of the AdminAuditLog cryptographic chain.
 */
export async function verifyAdminAuditChain(): Promise<{
  valid: boolean;
  totalVerified: number;
  brokenAtId?: string;
  failureReason?: string;
}> {
  const logs = await prisma.adminAuditLog.findMany({
    orderBy: { createdAt: "asc" },
  });

  if (logs.length === 0) {
    return { valid: true, totalVerified: 0 };
  }

  let expectedPrevHash = GENESIS_ADMIN_HASH;

  for (let i = 0; i < logs.length; i++) {
    const entry = logs[i];

    // If entry has a recorded prevHash, verify match
    if (entry.prevHash && entry.prevHash !== expectedPrevHash) {
      return {
        valid: false,
        totalVerified: i,
        brokenAtId: entry.id,
        failureReason: `Chain link broken at record ${entry.id}. Expected prevHash: ${expectedPrevHash.slice(0, 8)}..., found: ${entry.prevHash.slice(0, 8)}...`,
      };
    }

    // Recompute hash if hash exists
    if (entry.hash) {
      const computed = computeAdminAuditEntryHash({
        prevHash: entry.prevHash || expectedPrevHash,
        createdAt: entry.createdAt,
        adminId: entry.adminId,
        action: entry.action,
        targetType: entry.targetType,
        targetId: entry.targetId,
        reason: entry.reason,
        metadata: entry.metadata,
      });

      if (computed !== entry.hash) {
        return {
          valid: false,
          totalVerified: i,
          brokenAtId: entry.id,
          failureReason: `Hash mismatch at record ${entry.id}. Tamper detected.`,
        };
      }
      expectedPrevHash = entry.hash;
    } else {
      // Legacy or genesis fallback
      expectedPrevHash = entry.prevHash || expectedPrevHash;
    }
  }

  return { valid: true, totalVerified: logs.length };
}
