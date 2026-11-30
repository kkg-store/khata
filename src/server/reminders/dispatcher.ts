import { prisma } from "@/lib/db/prisma";
import { formatPaisa } from "@/lib/money";
import { canSendNotificationNow, DEFAULT_QUIET_HOURS } from "@/lib/reminders/quiet-hours";
import { sendReminderEmail } from "@/server/email";

export interface DispatchSummary {
  processed: number;
  sent: number;
  skipped: number;
  failed: number;
  deadLetter: number;
}

/**
 * Calculates exponential retry delay according to CONTRACT-005-EVENTS-JOBS Section 3.4
 * Attempt 1: 5m, Attempt 2: 15m, Attempt 3: 60m, Attempt 4: 240m, Attempt 5+: DEAD_LETTER
 */
export function getRetryDelayMinutes(attempt: number): number | null {
  if (attempt === 1) return 5;
  if (attempt === 2) return 15;
  if (attempt === 3) return 60;
  if (attempt === 4) return 240;
  return null; // Dead letter
}

/**
 * Dispatches queued reminder jobs with real-time balance recomputation and skip rules.
 */
export async function dispatchReadyReminders(limit = 50, now = new Date()): Promise<DispatchSummary> {
  const summary: DispatchSummary = {
    processed: 0,
    sent: 0,
    skipped: 0,
    failed: 0,
    deadLetter: 0,
  };

  // 1. Global kill switch check
  const killSwitchFlag = await prisma.featureFlag.findUnique({
    where: { key: "GLOBAL_MESSAGING_KILL_SWITCH" },
  });
  if (killSwitchFlag && killSwitchFlag.isGlobalEnabled) {
    return summary;
  }

  // 2. Fetch pending jobs
  const jobs = await prisma.reminderJob.findMany({
    where: {
      status: "QUEUED",
      scheduledFor: { lte: now },
    },
    include: {
      shop: {
        include: {
          settings: true,
          quietHours: true,
          reminderChannelConfig: true,
        },
      },
      party: {
        include: {
          partyEmails: {
            where: { optedOutAt: null },
            orderBy: { createdAt: "desc" },
            take: 1,
          },
          transactions: {
            where: { disputed: true, disputeStatus: { not: "RESOLVED" } },
            take: 1,
          },
          paymentSubmissions: {
            where: { status: "PENDING" },
            take: 1,
          },
        },
      },
    },
    take: limit,
  });

  for (const job of jobs) {
    summary.processed++;

    // Shop quiet hours check
    const quietConfig = job.shop.quietHours
      ? {
          startHour: job.shop.quietHours.startHour,
          endHour: job.shop.quietHours.endHour,
          skipPrayerWindows: job.shop.quietHours.skipPrayerWindows,
          fridayJummaPause: job.shop.quietHours.fridayJummaPause,
          ramadanAfterIftar: job.shop.quietHours.ramadanAfterIftar,
          timezone: job.shop.quietHours.timezone,
        }
      : DEFAULT_QUIET_HOURS;

    const quietCheck = canSendNotificationNow(now, quietConfig);
    if (!quietCheck.allowed) {
      // Postpone job
      continue;
    }

    const party = job.party;

    // Send-time balance recomputation (Contract 3.3)
    if (party.balancePaisa <= 0n) {
      await prisma.reminderJob.update({
        where: { id: job.id },
        data: { status: "SKIPPED", skipReason: "BALANCE_CLEARED" },
      });
      summary.skipped++;
      continue;
    }

    if (party.pauseRemindersUntil && party.pauseRemindersUntil > now) {
      await prisma.reminderJob.update({
        where: { id: job.id },
        data: { status: "SKIPPED", skipReason: "PAUSED_BY_USER" },
      });
      summary.skipped++;
      continue;
    }

    if (party.harvestDueDate && party.harvestDueDate > now) {
      await prisma.reminderJob.update({
        where: { id: job.id },
        data: { status: "SKIPPED", skipReason: "HARVEST_PAUSE" },
      });
      summary.skipped++;
      continue;
    }

    if (party.transactions.length > 0) {
      await prisma.reminderJob.update({
        where: { id: job.id },
        data: { status: "SKIPPED", skipReason: "DISPUTED_TRANSACTION" },
      });
      summary.skipped++;
      continue;
    }

    if (party.paymentSubmissions.length > 0) {
      await prisma.reminderJob.update({
        where: { id: job.id },
        data: { status: "SKIPPED", skipReason: "ACTIVE_PAYMENT_PROMISE" },
      });
      summary.skipped++;
      continue;
    }

    // Check dry run mode
    const isDryRun = job.shop.reminderChannelConfig?.dryRunMode ?? false;
    if (isDryRun) {
      await prisma.reminderJob.update({
        where: { id: job.id },
        data: { status: "PROCESSED_DRY_RUN", sentAt: now },
      });
      summary.sent++;
      continue;
    }

    // Check customer email
    const recipientEmail = party.partyEmails[0]?.email;
    if (recipientEmail && job.channel === "EMAIL") {
      const emailRes = await sendReminderEmail(recipientEmail, {
        customerName: party.name,
        customerUrduName: party.urduName,
        khataNumber: party.khataNumber,
        amountFormatted: formatPaisa(party.balancePaisa),
        shopName: job.shop.settings?.name || "KKGS",
        shopFullName: job.shop.settings?.fullName || "Kamran Karyana General Store",
        shopPhone: job.shop.settings?.phone || "+92-300-0000000",
        stage: job.stage as any,
      });

      if (emailRes.success) {
        await prisma.reminderJob.update({
          where: { id: job.id },
          data: { status: "SENT", sentAt: now },
        });
        summary.sent++;
      } else {
        await handleJobFailure(job.id, 1, emailRes.error || "Email delivery failed");
        summary.failed++;
      }
    } else {
      // In-app or manual WhatsApp simulation (marked as READY)
      await prisma.reminderJob.update({
        where: { id: job.id },
        data: { status: "SENT", sentAt: now },
      });
      summary.sent++;
    }
  }

  return summary;
}

async function handleJobFailure(jobId: string, currentAttempt: number, errorMsg: string): Promise<void> {
  const nextAttempt = currentAttempt + 1;
  const delayMinutes = getRetryDelayMinutes(currentAttempt);

  if (delayMinutes === null) {
    // 5th consecutive failure -> DEAD_LETTER
    await prisma.reminderJob.update({
      where: { id: jobId },
      data: {
        status: "DEAD_LETTER",
        skipReason: `EXHAUSTED_RETRIES: ${errorMsg}`,
      },
    });
  } else {
    const nextScheduledFor = new Date(Date.now() + delayMinutes * 60 * 1000);
    await prisma.reminderJob.update({
      where: { id: jobId },
      data: {
        status: "QUEUED",
        scheduledFor: nextScheduledFor,
        skipReason: `RETRY_ATTEMPT_${nextAttempt}: ${errorMsg}`,
      },
    });
  }
}
