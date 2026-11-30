"use server";

import { z } from "zod";
import { prisma } from "@/lib/db/prisma";
import { requireShopMember, requireCustomerParty } from "@/server/authz";
import { formatPaisa } from "@/server/money";
import { createAuditChainEntry } from "@/server/audit";
import { getCustomerProfile, PartyDetailDto } from "@/server/queries/khata";
import { PaymentMethod } from "@/generated/prisma/client";

export const CreateCustomerInputSchema = z.object({
  name: z.string().min(2),
  urduName: z.string().optional(),
  phone: z.string().optional(),
  address: z.string().optional(),
  openingBalancePaisa: z.number().int().default(0),
  creditLimitPaisa: z.number().int().optional(),
  tagIds: z.array(z.string()).default([]),
  notes: z.string().optional(),
  email: z.string().email().optional(),
});

export type CreateCustomerInput = z.infer<typeof CreateCustomerInputSchema>;

/**
 * 2.3 Khata: createCustomerAction(input)
 */
export async function createCustomerAction(
  rawInput: unknown,
  shopIdParam?: string
): Promise<{ success: true; party: PartyDetailDto }> {
  const { user, shopId } = await requireShopMember(shopIdParam, "CREATE_ENTRIES");
  const input = CreateCustomerInputSchema.parse(rawInput);

  const count = await prisma.party.count({ where: { shopId } });
  const khataNumber = `C-${String(count + 1).padStart(4, "0")}`;

  const openingPaisa = BigInt(input.openingBalancePaisa);
  const creditLimitPaisa = input.creditLimitPaisa ? BigInt(input.creditLimitPaisa) : null;

  const createdParty = await prisma.$transaction(async (tx) => {
    const party = await tx.party.create({
      data: {
        shopId,
        khataNumber,
        type: "CUSTOMER",
        name: input.name.trim(),
        urduName: input.urduName?.trim() ?? null,
        phone: input.phone?.trim() ?? null,
        address: input.address?.trim() ?? null,
        openingBalancePaisa: openingPaisa,
        balancePaisa: openingPaisa,
        creditLimitPaisa,
        notes: input.notes?.trim() ?? null,
        tags: input.tagIds.length > 0 ? {
          create: input.tagIds.map((tid) => ({
            tag: { connect: { id: tid } },
          })),
        } : undefined,
      },
    });

    if (input.email) {
      await tx.partyEmail.create({
        data: {
          partyId: party.id,
          email: input.email.toLowerCase().trim(),
        },
      });
    }

    await createAuditChainEntry(
      {
        shopId,
        actorId: user.id,
        action: "CREATE_CUSTOMER",
        entityType: "PARTY",
        entityId: party.id,
        partyId: party.id,
        summary: `Created customer ${party.name} (${party.khataNumber})`,
        afterJson: { name: party.name, balancePaisa: party.balancePaisa.toString() },
      },
      tx
    );

    return party;
  });

  const profile = await getCustomerProfile(createdParty.id, shopId);
  return { success: true, party: profile };
}

/**
 * 2.8 Customer Portal: confirmLedgerEntryAction(transactionId)
 */
export async function confirmLedgerEntryAction(
  transactionId: string
): Promise<{ success: true; verifiedAt: string }> {
  const { party } = await requireCustomerParty();

  const tx = await prisma.transaction.findUnique({
    where: { id: transactionId },
  });

  if (!tx || tx.partyId !== party.id || tx.deletedAt) {
    throw new Error("Transaction not found for your account");
  }

  const now = new Date();
  await prisma.transaction.update({
    where: { id: transactionId },
    data: {
      verifiedAt: now,
    },
  });

  return {
    success: true,
    verifiedAt: now.toISOString(),
  };
}

export const DisputeLedgerEntryInputSchema = z.object({
  transactionId: z.string(),
  disputeReason: z.string().min(5),
  photoUrl: z.string().optional(),
});

/**
 * 2.8 Customer Portal: disputeLedgerEntryAction(input)
 */
export async function disputeLedgerEntryAction(
  rawInput: unknown
): Promise<{ success: true; isDisputed: true }> {
  const { party } = await requireCustomerParty();
  const input = DisputeLedgerEntryInputSchema.parse(rawInput);

  const tx = await prisma.transaction.findUnique({
    where: { id: input.transactionId },
  });

  if (!tx || tx.partyId !== party.id || tx.deletedAt) {
    throw new Error("Transaction not found for your account");
  }

  await prisma.transaction.update({
    where: { id: input.transactionId },
    data: {
      disputed: true,
      disputeReason: input.disputeReason,
      disputeStatus: "OPEN",
    },
  });

  return { success: true, isDisputed: true };
}

export const SubmitPaymentProofInputSchema = z.object({
  amountPaisa: z.number().int().positive(),
  paymentMethod: z.enum(["EASYPAISA", "JAZZCASH", "BANK"]),
  transactionReference: z.string().min(4),
  screenshotUrl: z.string().url(),
});

/**
 * 2.8 Customer Portal: submitPaymentProofAction(input)
 */
export async function submitPaymentProofAction(
  rawInput: unknown
): Promise<{ success: true; submissionId: string; status: "PENDING_APPROVAL" }> {
  const { party, user, shopId } = await requireCustomerParty();
  const input = SubmitPaymentProofInputSchema.parse(rawInput);

  const submission = await prisma.paymentSubmission.create({
    data: {
      shopId,
      partyId: party.id,
      userId: user.id,
      amountPaisa: BigInt(input.amountPaisa),
      paymentMethod: input.paymentMethod as PaymentMethod,
      transactionRef: input.transactionReference,
      screenshotUrl: input.screenshotUrl,
      status: "PENDING",
    },
  });

  return {
    success: true,
    submissionId: submission.id,
    status: "PENDING_APPROVAL",
  };
}

export const PromiseToPayInputSchema = z.object({
  promiseDate: z.string(),
  expectedAmountPaisa: z.number().int().optional(),
  note: z.string().optional(),
});

/**
 * Customer promise to pay
 */
export async function promiseToPayAction(
  rawInput: unknown
): Promise<{ success: true; promiseId: string }> {
  const { party } = await requireCustomerParty();
  const input = PromiseToPayInputSchema.parse(rawInput);

  const promiseDate = new Date(input.promiseDate);
  const note = input.note ?? "Customer promised to pay";

  await prisma.party.update({
    where: { id: party.id },
    data: {
      harvestDueDate: promiseDate,
      harvestDueNote: `Promise: ${note} (${input.expectedAmountPaisa ? formatPaisa(input.expectedAmountPaisa) : "Full balance"})`,
    },
  });

  return {
    success: true,
    promiseId: `promise_${party.id}_${promiseDate.getTime()}`,
  };
}

export const LinkKhataInputSchema = z.object({
  method: z.enum(["INVITE_CODE", "PHONE_REQUEST", "QR_CODE"]),
  inviteCode: z.string().optional(),
  shopSlug: z.string().optional(),
  customerPhone: z.string().optional(),
});

/**
 * 2.1 Auth: linkKhataAction(input)
 */
export async function linkKhataAction(
  rawInput: unknown
): Promise<{ success: true; status: "LINKED" | "PENDING_APPROVAL"; shopName: string }> {
  const { user } = await requireCustomerParty();
  const input = LinkKhataInputSchema.parse(rawInput);

  const targetShop = await prisma.shop.findFirst({
    where: input.shopSlug ? { slug: input.shopSlug } : { isActive: true },
    include: { settings: true },
  });

  if (!targetShop) {
    throw new Error("Target shop not found");
  }

  await prisma.customerLinkRequest.create({
    data: {
      shopId: targetShop.id,
      userId: user.id,
      phone: input.customerPhone || user.phone || "+92-300-0000000",
      status: "PENDING",
    },
  });

  return {
    success: true,
    status: "PENDING_APPROVAL",
    shopName: targetShop.settings?.name || "KKGS Store",
  };
}
