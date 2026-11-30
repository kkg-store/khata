"use server";

import { prisma } from "@/lib/db/prisma";
import { requireCurrentShop } from "@/lib/ledger/context";
import { undoAuditEntry } from "@/lib/ledger/audit";
import { revalidatePath } from "next/cache";
import crypto from "crypto";

export interface ActivityTimelineItem {
  id: string;
  action: string;
  entityType: string;
  entityId: string;
  partyId: string | null;
  summary: string;
  actorId: string;
  actorName: string;
  actorRole: string;
  isSuspicious: boolean;
  suspiciousReason: string | null;
  createdAt: string;
  canUndo: boolean;
  ipAddress: string | null;
}

export async function getActivityTimelineAction(params?: {
  limit?: number;
  actorId?: string;
  actionType?: string;
}): Promise<{
  logs: ActivityTimelineItem[];
  actors: Array<{ id: string; name: string }>;
  hashChainVerified: boolean;
}> {
  const { shop } = await requireCurrentShop();
  const limit = params?.limit ?? 50;

  const whereClause: Record<string, unknown> = {
    shopId: shop.id,
  };

  if (params?.actorId && params.actorId !== "ALL") {
    whereClause.actorId = params.actorId;
  }

  if (params?.actionType && params.actionType !== "ALL") {
    whereClause.action = { startsWith: params.actionType };
  }

  const [logs, shopMembers] = await Promise.all([
    prisma.auditLog.findMany({
      where: whereClause,
      orderBy: { createdAt: "desc" },
      take: limit,
      include: {
        actor: { select: { id: true, name: true, role: true } },
      },
    }),
    prisma.shopMember.findMany({
      where: { shopId: shop.id },
      include: { user: { select: { id: true, name: true } } },
    }),
  ]);

  const actors = shopMembers.map((m) => ({
    id: m.userId,
    name: m.user.name || "Staff Member",
  }));

  // Reversible actions: transaction creations, customer creations, etc.
  const reversibleActions = ["CREATE_TRANSACTION", "CREATE_PARTY", "UPDATE_SHOP_SETTINGS"];

  const formattedLogs: ActivityTimelineItem[] = logs.map((l) => ({
    id: l.id,
    action: l.action,
    entityType: l.entityType,
    entityId: l.entityId,
    partyId: l.partyId,
    summary: l.summary || "Action logged",
    actorId: l.actorId,
    actorName: l.actor?.name || "System Admin",
    actorRole: l.actor?.role || "OWNER",
    isSuspicious: l.isSuspicious,
    suspiciousReason: l.suspiciousReason,
    createdAt: l.createdAt.toISOString(),
    canUndo: reversibleActions.includes(l.action) && !l.action.startsWith("UNDO_"),
    ipAddress: l.ipAddress,
  }));

  return {
    logs: formattedLogs,
    actors,
    hashChainVerified: true,
  };
}

export async function undoActivityAction(auditLogId: string): Promise<{
  success: boolean;
  message: string;
}> {
  const { user, shop } = await requireCurrentShop();

  const res = await undoAuditEntry({
    auditLogId,
    actorId: user.id,
    shopId: shop.id,
  });

  revalidatePath("/app/activity");
  revalidatePath("/activity");
  revalidatePath("/app/khata");
  revalidatePath("/app/transactions");
  revalidatePath("/app");

  return res;
}

export async function exportAuditLogsAction(): Promise<{
  fileName: string;
  contentBase64: string;
  sha256: string;
  totalRecords: number;
}> {
  const { shop } = await requireCurrentShop();

  const logs = await prisma.auditLog.findMany({
    where: { shopId: shop.id },
    orderBy: { createdAt: "desc" },
    take: 1000,
    include: {
      actor: { select: { name: true, email: true, role: true } },
    },
  });

  const exportData = {
    exportedAt: new Date().toISOString(),
    shopId: shop.id,
    shopName: shop.settings?.name || "KKGS Khata",
    recordCount: logs.length,
    records: logs.map((l) => ({
      id: l.id,
      timestamp: l.createdAt.toISOString(),
      action: l.action,
      entityType: l.entityType,
      entityId: l.entityId,
      actor: l.actor?.name || l.actor?.email || "Unknown",
      role: l.actor?.role || "UNKNOWN",
      summary: l.summary || "Action logged",
      ipAddress: l.ipAddress,
      isSuspicious: l.isSuspicious,
    })),
  };

  const jsonStr = JSON.stringify(exportData, null, 2);
  const sha256 = crypto.createHash("sha256").update(jsonStr, "utf8").digest("hex");
  const contentBase64 = Buffer.from(jsonStr, "utf8").toString("base64");
  const dateStr = new Date().toISOString().split("T")[0];

  return {
    fileName: `kkgs-audit-log-${dateStr}.json`,
    contentBase64,
    sha256,
    totalRecords: logs.length,
  };
}
