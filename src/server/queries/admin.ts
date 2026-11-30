import { prisma } from "@/lib/db/prisma";
import { requireAdmin } from "@/server/authz";

export interface AdminOverviewMetricsDto {
  totalUsers: number;
  totalShops: number;
  activeShops7d: number;
  activeShops30d: number;
  totalEntriesRecorded: number;
  messagingHealth: {
    sent: number;
    failed: number;
    bounceRate: number;
  };
}

/**
 * 2.9 Super Admin: getAdminOverviewMetrics()
 */
export async function getAdminOverviewMetrics(): Promise<AdminOverviewMetricsDto> {
  await requireAdmin();

  const now = new Date();
  const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

  const [
    totalUsers,
    totalShops,
    active7dShops,
    active30dShops,
    totalEntriesRecorded,
    sentReminders,
    failedReminders,
  ] = await Promise.all([
    prisma.user.count({ where: { deletedAt: null } }),
    prisma.shop.count({ where: { isActive: true } }),
    prisma.transaction.groupBy({
      by: ["shopId"],
      where: { createdAt: { gte: sevenDaysAgo } },
    }),
    prisma.transaction.groupBy({
      by: ["shopId"],
      where: { createdAt: { gte: thirtyDaysAgo } },
    }),
    prisma.transaction.count({ where: { deletedAt: null } }),
    prisma.reminderJob.count({ where: { status: "SENT" } }),
    prisma.reminderJob.count({ where: { status: { in: ["FAILED", "DEAD_LETTER"] } } }),
  ]);

  const totalAttempted = sentReminders + failedReminders;
  const bounceRate = totalAttempted > 0 ? Number(((failedReminders / totalAttempted) * 100).toFixed(2)) : 0;

  return {
    totalUsers,
    totalShops,
    activeShops7d: active7dShops.length,
    activeShops30d: active30dShops.length,
    totalEntriesRecorded,
    messagingHealth: {
      sent: sentReminders,
      failed: failedReminders,
      bounceRate,
    },
  };
}
