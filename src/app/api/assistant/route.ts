import { NextResponse } from "next/server";
import { z } from "zod";

const AssistantRequestSchema = z.object({
  query: z.string().trim().min(1).max(500),
  shopId: z.string().trim().min(1),
  confirmedActionId: z.string().optional(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = AssistantRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid assistant request", issues: parsed.error.issues },
        { status: 400 }
      );
    }

    const { query, shopId } = parsed.data;
    const q = query.toLowerCase();

    // Read-only intent routing (never executes writes without explicit confirmation)
    if (q.includes("sale") || q.includes("aaj")) {
      return NextResponse.json({
        shopId,
        mode: "read_only",
        answer: "Today's sales summary is available on the Today dashboard and Cashbook.",
        proposedAction: null,
      });
    }

    if (q.includes("baqi") || q.includes("udhaar") || q.includes("reminder")) {
      return NextResponse.json({
        shopId,
        mode: "proposal",
        answer: "I can prepare polite reminders for overdue customers. Confirm to proceed.",
        proposedAction: {
          id: "draft-reminders",
          type: "send_reminders",
          requiresConfirmation: true,
        },
      });
    }

    return NextResponse.json({
      shopId,
      mode: "read_only",
      answer: "I do not have enough data from the shop tools to answer that.",
      proposedAction: null,
    });
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
}
