"use server";

import { prisma } from "@/lib/db/prisma";
import { requireCurrentShop } from "@/lib/ledger/context";
import { createAuditLog } from "@/lib/ledger/audit";
import { getRequestMeta } from "@/lib/auth/guards";

export interface SupportTicketInput {
  subject: string;
  message: string;
  urgency: "LOW" | "NORMAL" | "HIGH" | "CRITICAL";
  phone?: string;
}

export async function submitSupportTicketAction(input: SupportTicketInput): Promise<{
  success: boolean;
  ticketId: string;
  message: string;
}> {
  const { user, shop } = await requireCurrentShop();
  const meta = await getRequestMeta();

  const ticketId = `TKT-${Date.now().toString(36).toUpperCase()}-${Math.floor(Math.random() * 1000)}`;

  // Log as support audit request
  await createAuditLog({
    shopId: shop.id,
    actorId: user.id,
    action: "SUBMIT_SUPPORT_TICKET",
    entityType: "SHOP_SETTINGS",
    entityId: ticketId,
    summary: `Support request [${input.urgency}]: ${input.subject} - Contact: ${input.phone || user.phone || user.email}`,
    ipAddress: meta.ipAddress,
  });

  return {
    success: true,
    ticketId,
    message: "آپ کی سپورٹ درخواست موصول ہو گئی ہے۔ سپورٹ ٹیم جلد رابطہ کرے گی۔ (Support ticket submitted successfully)",
  };
}
