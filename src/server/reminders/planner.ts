import { prisma } from "@/lib/db/prisma";
import { ReminderStage } from "@/generated/prisma/enums";
import { formatPaisa } from "@/lib/money";
import { sha256Hex } from "@/lib/security/crypto";
import { canSendNotificationNow, DEFAULT_QUIET_HOURS, QuietHoursConfig } from "@/lib/reminders/quiet-hours";
import { REMINDER_TEMPLATES, renderReminderMessage } from "@/lib/reminders/engine";

export interface PlannerRunSummary {
  planned: number;
  skipped: number;
  reasons: Record<string, number>;
  quietHoursActive: boolean;
  killSwitchActive: boolean;
}

/**
 * Deterministic idempotency key calculation
 * Contract: CONTRACT-005-EVENTS-JOBS Section 3.1
 * SHA256(partyId:ruleCode:dueDateStr:stage)
 */
export function computeReminderIdempotencyKey(
  partyId: string,
  ruleCode: string,
  dueDateStr: string,
  stage: string
): string {
  return sha256Hex(`${partyId}:${ruleCode}:${dueDateStr}:${stage}`);
}

/**
 * Computes appropriate reminder stage based on days overdue
 */
export function determineReminderStage(daysOverdue: number): ReminderStage {
  if (daysOverdue <= 7) return ReminderStage.STAGE_1_FRIENDLY;
  if (daysOverdue <= 21) return ReminderStage.STAGE_2_POLITE;
  if (daysOverdue <= 45) return ReminderStage.STAGE_3_FIRM;
  return ReminderStage.STAGE_4_FINAL;
}

/**
 * 15-Minute Automated Reminder Planner
 * Evaluates all shops and creates idempotent ReminderJob records
 */
export async function runRemindersPlanner(now = new Date()): Promise<PlannerRunSummary> {
  const summary: PlannerRunSummary = {
    planned: 0,
    skipped: 0,
    reasons: {},
    quietHoursActive: false,
    killSwitchActive: false,
  };

  const recordSkip = (reason: string) => {
    summary.skipped++;
    summary.reasons[reason] = (summary.reasons[reason] || 0) + 1;
  };

  // 1. Global Kill Switch Check
  const killSwitchFlag = await prisma.featureFlag.findUnique({
    where: { key: "GLOBAL_MESSAGING_KILL_SWITCH" },
  });
  if (killSwitchFlag && killSwitchFlag.isGlobalEnabled) {
    summary.killSwitchActive = true;
    recordSkip("GLOBAL_MESSAGING_KILL_SWITCH_ACTIVE");
    return summary;
  }

  // 2. Fetch all active shops with their configs
  const shops = await prisma.shop.findMany({
    where: { isActive: true, archivedAt: null },
    include: {
      settings: true,
      quietHours: true,
      reminderChannelConfig: true,
    },
  });

  const todayKey = now.toISOString().slice(0, 10);

  for (const shop of shops) {
    // Check shop-level toggle
    const channelConfig = shop.reminderChannelConfig;
    if (channelConfig && !channelConfig.globalShopEnabled) {
      recordSkip("SHOP_MESSAGING_DISABLED");
      continue;
    }

    // Quiet hours & prayer check
    const quietConfig: QuietHoursConfig = shop.quietHours
      ? {
          startHour: shop.quietHours.startHour,
          endHour: shop.quietHours.endHour,
          skipPrayerWindows: shop.quietHours.skipPrayerWindows,
          fridayJummaPause: shop.quietHours.fridayJummaPause,
          ramadanAfterIftar: shop.quietHours.ramadanAfterIftar,
          timezone: shop.quietHours.timezone,
        }
      : DEFAULT_QUIET_HOURS;

    const quietCheck = canSendNotificationNow(now, quietConfig);
    if (!quietCheck.allowed) {
      summary.quietHoursActive = true;
      recordSkip(quietCheck.reason || "QUIET_HOURS");
      continue;
    }

    // Fetch candidate parties with outstanding balance
    const parties = await prisma.party.findMany({
      where: {
        shopId: shop.id,
        balancePaisa: { gt: 0n },
        isArchived: false,
        deletedAt: null,
      },
      include: {
        transactions: {
          where: { type: "UDHAAR_GIVEN", deletedAt: null },
          orderBy: { transactionDate: "asc" },
          take: 1,
          select: { transactionDate: true, disputed: true, disputeStatus: true },
        },
        paymentSubmissions: {
          where: { status: "PENDING" },
          take: 1,
        },
      },
    });

    for (const party of parties) {
      // Skip rule: User paused reminders
      if (party.pauseRemindersUntil && party.pauseRemindersUntil > now) {
        recordSkip("PAUSED_BY_USER");
        continue;
      }

      // Skip rule: Harvest due date in future
      if (party.harvestDueDate && party.harvestDueDate > now) {
        recordSkip("HARVEST_PAUSE");
        continue;
      }

      // Skip rule: Active pending payment submission / promise
      if (party.paymentSubmissions.length > 0) {
        recordSkip("ACTIVE_PAYMENT_PROMISE");
        continue;
      }

      // Skip rule: Active disputed transaction
      const hasDispute = party.transactions.some((t) => t.disputed && t.disputeStatus !== "RESOLVED");
      if (hasDispute) {
        recordSkip("DISPUTED_TRANSACTION");
        continue;
      }

      // Compute overdue days
      const oldestTxDate = party.transactions[0]?.transactionDate ?? party.createdAt;
      const daysOverdue = Math.max(0, Math.floor((now.getTime() - oldestTxDate.getTime()) / (1000 * 60 * 60 * 24)));
      const stage = determineReminderStage(daysOverdue);

      const ruleCode = `OVERDUE_${stage}`;
      const idempotencyKey = computeReminderIdempotencyKey(party.id, ruleCode, todayKey, stage);

      // Check if job already planned for this party today for this stage
      const existingJob = await prisma.reminderJob.findFirst({
        where: {
          shopId: shop.id,
          partyId: party.id,
          ruleCode,
          createdAt: {
            gte: new Date(now.getFullYear(), now.getMonth(), now.getDate()),
          },
        },
      });

      if (existingJob) {
        recordSkip("IDEMPOTENT_ALREADY_EXISTS");
        continue;
      }

      // Build personalized reminder message
      const toneMap: Record<ReminderStage, "FRIENDLY" | "POLITE" | "FIRM" | "FINAL"> = {
        [ReminderStage.STAGE_1_FRIENDLY]: "FRIENDLY",
        [ReminderStage.STAGE_2_POLITE]: "POLITE",
        [ReminderStage.STAGE_3_FIRM]: "FIRM",
        [ReminderStage.STAGE_4_FINAL]: "FINAL",
      };
      const template = REMINDER_TEMPLATES[toneMap[stage]].urdu;
      const messageText = renderReminderMessage(template, {
        customerName: party.urduName || party.name,
        amountDuePaisa: party.balancePaisa,
        dueDate: oldestTxDate,
        shopName: shop.settings?.name || "KKGS",
        shopPhone: shop.settings?.phone || "+92-300-0000000",
        khataNumber: party.khataNumber,
      });

      // Insert queued job
      await prisma.reminderJob.create({
        data: {
          shopId: shop.id,
          partyId: party.id,
          ruleCode,
          channel: "EMAIL",
          stage,
          recipientPhone: party.whatsappPhone || party.phone || "",
          recipientName: party.name,
          amountPaisa: party.balancePaisa,
          messageText,
          status: "QUEUED",
          scheduledFor: now,
        },
      });

      summary.planned++;
    }
  }

  return summary;
}
