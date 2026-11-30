import { NextRequest, NextResponse } from "next/server";
import { runRemindersPlanner } from "@/server/reminders/planner";
import { dispatchReadyReminders } from "@/server/reminders/dispatcher";

/**
 * 15-Minute Automated Reminder Cron Job
 * Protected by Authorization: Bearer CRON_SECRET
 * Contract: CONTRACT-005-EVENTS-JOBS Section 2
 */
export async function GET(req: NextRequest) {
  const authHeader = req.headers.get("authorization");
  const cronSecret = process.env.CRON_SECRET;

  if (cronSecret) {
    if (!authHeader || authHeader !== `Bearer ${cronSecret}`) {
      return NextResponse.json(
        { error: "UNAUTHORIZED: Invalid or missing CRON_SECRET" },
        { status: 401 }
      );
    }
  }

  const now = new Date();

  try {
    // 1. Run the planner to schedule any newly eligible jobs
    const planSummary = await runRemindersPlanner(now);

    // 2. Dispatch queued eligible jobs
    const dispatchSummary = await dispatchReadyReminders(50, now);

    return NextResponse.json({
      ok: true,
      timestamp: now.toISOString(),
      planSummary,
      dispatchSummary,
    });
  } catch (err: unknown) {
    const error = err instanceof Error ? err.message : String(err);
    console.error("[CRON /api/cron/reminders Error]:", error);
    return NextResponse.json({ ok: false, error }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  return GET(req);
}
