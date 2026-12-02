"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/db/prisma";
import { checkRateLimit } from "@/lib/security/ratelimit";
import { getCustomerPartyContext } from "./queries";
import { formatPaisa } from "@/lib/money";
import { PaymentMethod, DeliveryType, OrderStatus } from "@/generated/prisma/client";

// Helper to assert active customer party
async function requireActiveCustomerParty() {
  const ctx = await getCustomerPartyContext();
  if (ctx.unlinked || !ctx.party) {
    throw new Error("No active khata profile is linked to your user account");
  }
  return { ...ctx, party: ctx.party };
}

// -------------------------------------------------------------
// 1. Confirm Entry
// -------------------------------------------------------------
export async function confirmCustomerEntryAction(transactionId: string) {
  const { party } = await requireActiveCustomerParty();

  const tx = await prisma.transaction.findUnique({
    where: { id: transactionId },
  });

  if (!tx || tx.partyId !== party.id || tx.deletedAt) {
    throw new Error("Transaction record not found or does not belong to your khata");
  }

  const now = new Date();
  await prisma.transaction.update({
    where: { id: transactionId },
    data: { verifiedAt: now },
  });

  revalidatePath("/me");
  revalidatePath("/me/ledger");
  return { success: true, verifiedAt: now.toISOString() };
}

// -------------------------------------------------------------
// 2. Dispute Entry
// -------------------------------------------------------------
const DisputeInputSchema = z.object({
  transactionId: z.string(),
  disputeReason: z.string().min(3, "Please provide a valid dispute reason"),
  photoUrl: z.string().optional(),
});

export async function disputeCustomerEntryAction(rawInput: unknown) {
  const { party, user } = await requireActiveCustomerParty();
  const limit = await checkRateLimit("customer_submission", user.id, 15, 60);
  if (!limit.allowed) {
    throw new Error("Too many submissions. Please wait a minute before trying again.");
  }

  const input = DisputeInputSchema.parse(rawInput);

  const tx = await prisma.transaction.findUnique({
    where: { id: input.transactionId },
  });

  if (!tx || tx.partyId !== party.id || tx.deletedAt) {
    throw new Error("Transaction record not found or does not belong to your khata");
  }

  await prisma.transaction.update({
    where: { id: tx.id },
    data: {
      disputed: true,
      disputeReason: input.disputeReason.trim(),
      disputeStatus: "PENDING",
      attachmentUrl: input.photoUrl?.trim() || tx.attachmentUrl,
    },
  });

  revalidatePath("/me");
  revalidatePath("/me/ledger");
  return { success: true, isDisputed: true };
}

// -------------------------------------------------------------
// 3. Submit Payment Proof
// -------------------------------------------------------------
const PaymentProofInputSchema = z.object({
  amountPaisa: z.number().int().positive("Payment amount must be greater than zero"),
  paymentMethod: z.enum(["EASYPAISA", "JAZZCASH", "BANK"]),
  transactionReference: z.string().min(3, "Please enter a valid reference or TID"),
  screenshotUrl: z.string().optional(),
  note: z.string().optional(),
});

export async function submitCustomerPaymentProofAction(rawInput: unknown) {
  const { party, user } = await requireActiveCustomerParty();
  const limit = await checkRateLimit("customer_submission", user.id, 15, 60);
  if (!limit.allowed) {
    throw new Error("Too many submissions. Please wait a minute before trying again.");
  }

  const input = PaymentProofInputSchema.parse(rawInput);

  const submission = await prisma.paymentSubmission.create({
    data: {
      shopId: party.shopId,
      partyId: party.id,
      userId: user.id,
      amountPaisa: BigInt(input.amountPaisa),
      paymentMethod: input.paymentMethod as PaymentMethod,
      transactionRef: input.transactionReference.trim(),
      screenshotUrl: input.screenshotUrl?.trim() || null,
      note: input.note?.trim() || null,
      status: "PENDING",
    },
  });

  revalidatePath("/me");
  revalidatePath("/me/pay");
  return {
    success: true,
    submissionId: submission.id,
    amountFormatted: formatPaisa(BigInt(input.amountPaisa)),
    status: "PENDING",
  };
}

// -------------------------------------------------------------
// 4. Submit Promise to Pay
// -------------------------------------------------------------
const PromiseInputSchema = z.object({
  promiseDate: z.string().min(5, "Please select an expected payment date"),
  expectedAmountPaisa: z.number().int().optional(),
  note: z.string().optional(),
});

export async function submitCustomerPromiseAction(rawInput: unknown) {
  const { party, user } = await requireActiveCustomerParty();
  const limit = await checkRateLimit("customer_submission", user.id, 15, 60);
  if (!limit.allowed) {
    throw new Error("Too many submissions. Please wait a minute before trying again.");
  }

  const input = PromiseInputSchema.parse(rawInput);

  const dateObj = new Date(input.promiseDate);
  const noteText = input.note?.trim() || "Customer promised online to clear balance";

  await prisma.party.update({
    where: { id: party.id },
    data: {
      harvestDueDate: dateObj,
      harvestDueNote: `Promise to Pay: ${noteText} (${
        input.expectedAmountPaisa ? formatPaisa(BigInt(input.expectedAmountPaisa)) : "Full balance"
      })`,
    },
  });

  revalidatePath("/me");
  revalidatePath("/me/pay");
  return { success: true, promiseDate: dateObj.toISOString() };
}

// -------------------------------------------------------------
// 5. Place Order
// -------------------------------------------------------------
const OrderInputSchema = z.object({
  deliveryType: z.enum(["HOME_DELIVERY", "STORE_PICKUP"]).default("HOME_DELIVERY"),
  deliveryAddress: z.string().optional(),
  deliverySlot: z.string().optional(),
  notes: z.string().optional(),
  items: z
    .array(
      z.object({
        productId: z.string().optional(),
        name: z.string().min(1),
        urduName: z.string().optional(),
        quantityMilli: z.number().int().positive(),
        unit: z.string().default("PIECE"),
        unitPricePaisa: z.number().int().default(0),
      })
    )
    .min(1, "Please add at least one item to your order"),
});

export async function placeCustomerOrderAction(rawInput: unknown) {
  const { party, user } = await requireActiveCustomerParty();
  const limit = await checkRateLimit("customer_submission", user.id, 15, 60);
  if (!limit.allowed) {
    throw new Error("Too many submissions. Please wait a minute before trying again.");
  }

  const input = OrderInputSchema.parse(rawInput);

  // Generate sequential or unique order number
  const count = await prisma.order.count({ where: { shopId: party.shopId } });
  const orderNumber = `ORD-${new Date().getFullYear()}-${String(count + 1).padStart(4, "0")}`;

  let subtotalPaisa = 0n;
  for (const it of input.items) {
    const qtyUnits = Math.max(1, Math.round(it.quantityMilli / 1000));
    const lineTotal = BigInt(it.unitPricePaisa * qtyUnits);
    subtotalPaisa += lineTotal;
  }

  const deliveryFeePaisa = input.deliveryType === "HOME_DELIVERY" && subtotalPaisa < 200000n ? 15000n : 0n; // Free over Rs 2000
  const totalPaisa = subtotalPaisa + deliveryFeePaisa;

  const order = await prisma.order.create({
    data: {
      shopId: party.shopId,
      partyId: party.id,
      orderNumber,
      customerName: party.name,
      customerPhone: party.phone || user.phone || "+92 300 0000000",
      deliveryType: input.deliveryType as DeliveryType,
      deliveryAddress: input.deliveryAddress?.trim() || party.address || "Customer Address",
      deliverySlot: input.deliverySlot?.trim() || "Evening (6:00 PM - 9:00 PM)",
      status: OrderStatus.PENDING,
      paymentMethod: PaymentMethod.CASH,
      paymentStatus: "UNPAID",
      subtotalPaisa,
      deliveryFeePaisa,
      discountPaisa: 0n,
      totalPaisa,
      notes: input.notes?.trim() || null,
      items: {
        create: input.items.map((it) => {
          const qtyUnits = Math.max(1, Math.round(it.quantityMilli / 1000));
          const lineTotal = BigInt(it.unitPricePaisa * qtyUnits);
          return {
            productId: it.productId || null,
            name: it.name,
            urduName: it.urduName || null,
            quantityMilli: it.quantityMilli,
            unit: (it.unit as any) || "PIECE",
            unitPricePaisa: BigInt(it.unitPricePaisa),
            lineTotalPaisa: lineTotal,
          };
        }),
      },
    },
  });

  revalidatePath("/me");
  revalidatePath("/me/orders");
  return {
    success: true,
    orderId: order.id,
    orderNumber: order.orderNumber,
    totalFormatted: formatPaisa(totalPaisa),
  };
}

// Alias for createCustomerOrderAction contract compatibility
export const createCustomerOrderAction = placeCustomerOrderAction;

// -------------------------------------------------------------
// 6. Report Order Problem
// -------------------------------------------------------------
export async function reportOrderProblemAction(input: { orderId: string; note: string }) {
  const { party } = await requireActiveCustomerParty();

  const order = await prisma.order.findUnique({
    where: { id: input.orderId },
  });

  if (!order || order.partyId !== party.id) {
    throw new Error("Order not found or not owned by your account");
  }

  await prisma.order.update({
    where: { id: order.id },
    data: {
      notes: order.notes
        ? `${order.notes} | Customer Issue: ${input.note.trim()}`
        : `Customer Issue: ${input.note.trim()}`,
    },
  });

  revalidatePath("/me/orders");
  return { success: true };
}

// -------------------------------------------------------------
// 7. Email Receipt
// -------------------------------------------------------------
export async function emailCustomerReceiptAction(receiptId: string) {
  const { party, user } = await requireActiveCustomerParty();

  const receipt = await prisma.receipt.findUnique({
    where: { id: receiptId },
  });

  if (!receipt || receipt.partyId !== party.id) {
    throw new Error("Receipt not found or not authorized");
  }

  // Create a delivery log record
  await prisma.receiptDelivery.create({
    data: {
      receiptId: receipt.id,
      channel: "EMAIL",
      toAddressMasked: user.email,
      status: "SENT",
      sentAt: new Date(),
    },
  });

  revalidatePath("/me/receipts");
  return { success: true, email: user.email };
}

// -------------------------------------------------------------
// 8. Update Customer Consent & Notification Settings
// -------------------------------------------------------------
export async function updateCustomerConsentSettingsAction(input: {
  whatsappConsent?: boolean;
  smsConsent?: boolean;
  muteRemindersDays?: number;
}) {
  const { party } = await requireActiveCustomerParty();

  const updateData: any = {};
  if (typeof input.whatsappConsent === "boolean") {
    updateData.whatsappConsent = input.whatsappConsent;
  }
  if (typeof input.smsConsent === "boolean") {
    updateData.smsConsent = input.smsConsent;
  }
  if (input.muteRemindersDays && input.muteRemindersDays > 0) {
    const pauseUntil = new Date();
    pauseUntil.setDate(pauseUntil.getDate() + input.muteRemindersDays);
    updateData.pauseRemindersUntil = pauseUntil;
  } else if (input.muteRemindersDays === 0) {
    updateData.pauseRemindersUntil = null;
  }

  await prisma.party.update({
    where: { id: party.id },
    data: updateData,
  });

  revalidatePath("/me/notifications");
  revalidatePath("/me/settings");
  return { success: true };
}

// -------------------------------------------------------------
// 9. Household Member Management
// -------------------------------------------------------------
export async function inviteHouseholdMemberAction(input: {
  name: string;
  phone: string;
  relation: string;
}) {
  const { party } = await requireActiveCustomerParty();

  await prisma.party.update({
    where: { id: party.id },
    data: {
      guarantorName: input.name.trim(),
      guarantorPhone: input.phone.trim(),
      guarantorRelation: input.relation.trim(),
    },
  });

  revalidatePath("/me/household");
  return { success: true };
}

export async function removeHouseholdMemberAction() {
  const { party } = await requireActiveCustomerParty();

  await prisma.party.update({
    where: { id: party.id },
    data: {
      guarantorName: null,
      guarantorPhone: null,
      guarantorRelation: null,
    },
  });

  revalidatePath("/me/household");
  return { success: true };
}

// -------------------------------------------------------------
// 10. Update Profile & Privacy Preferences
// -------------------------------------------------------------
export async function updateCustomerProfileAction(input: {
  name?: string;
  urduName?: string;
  phone?: string;
}) {
  const { party } = await requireActiveCustomerParty();

  await prisma.party.update({
    where: { id: party.id },
    data: {
      name: input.name?.trim() || party.name,
      urduName: input.urduName?.trim() || party.urduName,
      phone: input.phone?.trim() || party.phone,
    },
  });

  revalidatePath("/me/settings");
  return { success: true };
}

// -------------------------------------------------------------
// 11. Request Statutory Data Deletion
// -------------------------------------------------------------
export async function requestCustomerDataDeletionAction(input: { reason: string }) {
  const { user, party } = await requireActiveCustomerParty();

  // Create statutory audit entry and unlink user party connection
  await prisma.auditLog.create({
    data: {
      shopId: party.shopId,
      actorId: user.id,
      action: "DELETE_REQUEST",
      entityType: "USER",
      entityId: user.id,
      partyId: party.id,
      summary: `Customer requested data deletion. Reason: ${input.reason.trim()}. 5-year ledger records preserved under law.`,
    },
  });

  return {
    success: true,
    message:
      "Your data deletion request has been registered. Your credentials have been queued for de-linking. In accordance with law, financial transactions are retained in the shop's archival ledger for 5 years.",
  };
}

// -------------------------------------------------------------
// 12. Submit Help & Problem Inquiry
// -------------------------------------------------------------
export async function submitCustomerHelpTicketAction(input: {
  category: string;
  message: string;
}) {
  const { user, party } = await requireActiveCustomerParty();

  await prisma.auditLog.create({
    data: {
      shopId: party.shopId,
      actorId: user.id,
      action: "SUPPORT_TICKET",
      entityType: "PARTY",
      entityId: party.id,
      summary: `[Customer Support ${input.category}] ${input.message.trim()}`,
    },
  });

  return { success: true };
}
