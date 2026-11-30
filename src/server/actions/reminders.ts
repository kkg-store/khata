"use server";

import { z } from "zod";
import { prisma } from "@/lib/db/prisma";
import { requireShopMember } from "@/server/authz";
import { ReceiptDeliveryStatus } from "@/generated/prisma/client";

export const ResendReceiptInputSchema = z.object({
  receiptId: z.string(),
  channel: z.enum(["EMAIL", "WHATSAPP"]),
  targetAddress: z.string(),
});

export type ResendReceiptInput = z.infer<typeof ResendReceiptInputSchema>;

/**
 * 2.7 Reminders & Receipts: resendReceiptAction(receiptId, channel, targetAddress)
 */
export async function resendReceiptAction(
  receiptIdOrInput: string | ResendReceiptInput,
  channel?: "EMAIL" | "WHATSAPP",
  targetAddress?: string,
  shopIdParam?: string
): Promise<{ success: true; deliveryId: string }> {
  const { shopId } = await requireShopMember(shopIdParam, "RESEND_RECEIPTS");

  let parsed: ResendReceiptInput;
  if (typeof receiptIdOrInput === "object" && receiptIdOrInput !== null) {
    parsed = ResendReceiptInputSchema.parse(receiptIdOrInput);
  } else {
    parsed = ResendReceiptInputSchema.parse({
      receiptId: receiptIdOrInput,
      channel,
      targetAddress,
    });
  }

  const receipt = await prisma.receipt.findUnique({
    where: { id: parsed.receiptId },
  });

  if (!receipt || receipt.shopId !== shopId) {
    throw new Error("Receipt not found in this shop");
  }

  const delivery = await prisma.receiptDelivery.create({
    data: {
      receiptId: receipt.id,
      channel: parsed.channel,
      toAddressMasked: parsed.targetAddress,
      status: ReceiptDeliveryStatus.QUEUED,
    },
  });

  return {
    success: true,
    deliveryId: delivery.id,
  };
}
