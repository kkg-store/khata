import crypto from "crypto";
import { prisma } from "@/lib/db/prisma";
import type { Prisma } from "@/generated/prisma/client";

export const GENESIS_HASH = "0".repeat(64);

export interface ComputeAuditHashParams {
  prevHash: string;
  createdAt: Date | string;
  shopId?: string | null;
  actorId: string;
  action: string;
  entityType: string;
  entityId: string;
  payloadJson?: unknown;
}

/**
 * Computes deterministic SHA-256 Merkle chain hash for an audit entry.
 * Hash formula: SHA256(prevHash || createdAt.toISOString() || shopId || actorId || action || entityType || entityId || payloadJson)
 */
export function computeAuditHash(params: ComputeAuditHashParams): string {
  const {
    prevHash,
    createdAt,
    shopId = "",
    actorId,
    action,
    entityType,
    entityId,
    payloadJson,
  } = params;

  const dateStr = createdAt instanceof Date ? createdAt.toISOString() : new Date(createdAt).toISOString();
  const payloadStr = payloadJson !== undefined && payloadJson !== null
    ? (typeof payloadJson === "string" ? payloadJson : JSON.stringify(payloadJson))
    : "";

  const payload = [
    prevHash || GENESIS_HASH,
    dateStr,
    shopId ?? "",
    actorId,
    action,
    entityType,
    entityId,
    payloadStr,
  ].join("::");

  return crypto.createHash("sha256").update(payload).digest("hex");
}

export interface CreateAuditEntryInput {
  shopId: string;
  actorId: string;
  action: string;
  entityType: string;
  entityId: string;
  partyId?: string | null;
  summary?: string | null;
  beforeJson?: Record<string, unknown> | null;
  afterJson?: Record<string, unknown> | null;
  isSuspicious?: boolean;
  suspiciousReason?: string | null;
  ipAddress?: string | null;
}

/**
 * Records a forward-linked, tamper-evident audit record in the hash chain.
 */
export async function createAuditChainEntry(
  input: CreateAuditEntryInput,
  tx?: Prisma.TransactionClient
) {
  const db = tx ?? prisma;
  const now = new Date();

  // 1. Fetch latest audit entry for this shop to obtain prevHash
  const latestEntry = await db.auditLog.findFirst({
    where: { shopId: input.shopId },
    orderBy: { createdAt: "desc" },
    select: { id: true, hash: true },
  });

  const prevHash = latestEntry?.hash || GENESIS_HASH;

  // 2. Compute cryptographic seal
  const payloadJson = {
    before: input.beforeJson ?? null,
    after: input.afterJson ?? null,
    summary: input.summary ?? null,
  };

  const hash = computeAuditHash({
    prevHash,
    createdAt: now,
    shopId: input.shopId,
    actorId: input.actorId,
    action: input.action,
    entityType: input.entityType,
    entityId: input.entityId,
    payloadJson,
  });

  // 3. Insert audit log
  return db.auditLog.create({
    data: {
      shopId: input.shopId,
      actorId: input.actorId,
      action: input.action,
      entityType: input.entityType,
      entityId: input.entityId,
      partyId: input.partyId,
      summary: input.summary,
      beforeJson: (input.beforeJson ?? {}) as Prisma.InputJsonValue,
      afterJson: (input.afterJson ?? {}) as Prisma.InputJsonValue,
      isSuspicious: input.isSuspicious ?? false,
      suspiciousReason: input.suspiciousReason,
      ipAddress: input.ipAddress,
      prevHash,
      hash,
      createdAt: now,
    },
  });
}

/**
 * Verifies the mathematical integrity of the audit hash chain for a shop.
 * Detects any tampering, deletion, or modification of audit records.
 */
export async function verifyAuditChain(
  shopId: string,
  tx?: Prisma.TransactionClient
): Promise<{
  valid: boolean;
  count: number;
  brokenAtId?: string;
  reason?: string;
}> {
  const db = tx ?? prisma;

  // Fetch all audit records in chronological order
  const logs = await db.auditLog.findMany({
    where: { shopId },
    orderBy: { createdAt: "asc" },
  });

  if (logs.length === 0) {
    return { valid: true, count: 0 };
  }

  let expectedPrevHash = GENESIS_HASH;

  for (let i = 0; i < logs.length; i++) {
    const log = logs[i];

    // Check link to previous hash
    const actualPrevHash = log.prevHash || GENESIS_HASH;
    if (actualPrevHash !== expectedPrevHash) {
      return {
        valid: false,
        count: logs.length,
        brokenAtId: log.id,
        reason: `PrevHash mismatch at index ${i}: expected "${expectedPrevHash}", got "${actualPrevHash}"`,
      };
    }

    // Verify self-consistency of current hash
    const payloadJson = {
      before: log.beforeJson ?? null,
      after: log.afterJson ?? null,
      summary: log.summary ?? null,
    };

    const recomputedHash = computeAuditHash({
      prevHash: actualPrevHash,
      createdAt: log.createdAt,
      shopId: log.shopId,
      actorId: log.actorId,
      action: log.action,
      entityType: log.entityType,
      entityId: log.entityId,
      payloadJson,
    });

    if (log.hash && log.hash !== recomputedHash) {
      return {
        valid: false,
        count: logs.length,
        brokenAtId: log.id,
        reason: `Hash seal mismatch at index ${i}: stored "${log.hash}", recomputed "${recomputedHash}"`,
      };
    }

    expectedPrevHash = log.hash || recomputedHash;
  }

  return { valid: true, count: logs.length };
}
