import { prisma } from "@/lib/db/prisma";
import { requireShopMember } from "@/server/authz";
import { formatPaisa } from "@/server/money";

export interface ReminderJobDto {
  id: string;
  partyId: string;
  partyName: string;
  partyPhone: string;
  stage: string;
  scheduledAt: string;
  status: string;
  balancePaisa: string;
  formattedBalance: string;
}

export interface RemindersQueueDto {
  queue: ReminderJobDto[];
  dryRunEnabled: boolean;
  globalKillSwitch: boolean;
}

/**
 * 2.7 Reminders: getRemindersQueue()
 */
export async function getRemindersQueue(shopIdParam?: string): Promise<RemindersQueueDto> {
  const { shopId } = await requireShopMember(shopIdParam, "MANAGE_REMINDERS");

  const [jobs, killSwitchFlag] = await Promise.all([
    prisma.reminderJob.findMany({
      where: {
        shopId,
        status: { in: ["QUEUED", "PROCESSING", "FAILED"] },
      },
      include: {
        party: { select: { name: true, phone: true, balancePaisa: true } },
      },
      orderBy: { scheduledFor: "asc" },
      take: 50,
    }),

    prisma.featureFlag.findUnique({
      where: { key: "GLOBAL_MESSAGING_KILL_SWITCH" },
      select: { isGlobalEnabled: true },
    }),
  ]);

  return {
    queue: jobs.map((j) => ({
      id: j.id,
      partyId: j.partyId,
      partyName: j.party.name,
      partyPhone: j.party.phone || "",
      stage: j.stage,
      scheduledAt: j.scheduledFor.toISOString(),
      status: j.status,
      balancePaisa: j.party.balancePaisa.toString(),
      formattedBalance: formatPaisa(j.party.balancePaisa),
    })),
    dryRunEnabled: false,
    globalKillSwitch: killSwitchFlag ? !killSwitchFlag.isGlobalEnabled : false,
  };
}
