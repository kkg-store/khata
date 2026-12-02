"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db/prisma";
import { requireCustomerContext } from "@/lib/auth/customer-guard";
import { requireRole } from "@/lib/auth/guards";
import { requireCurrentShop } from "@/lib/ledger/context";
import { requireShopMember } from "@/server/authz";
import { formatPaisa, pkrStringToPaisa } from "@/lib/money";
import { createAuditLog } from "@/lib/ledger/audit";
import { PaymentMethod, TransactionType } from "@/generated/prisma/enums";

// Re-export modern feature actions for customer portal as explicit async functions
// so Next.js 16 Turbopack recognizes every export in this "use server" file.
import {
  confirmCustomerEntryAction as confirmCustomerEntryActionImpl,
  disputeCustomerEntryAction as disputeCustomerEntryActionImpl,
  submitCustomerPaymentProofAction as submitCustomerPaymentProofActionImpl,
  submitCustomerPromiseAction as submitCustomerPromiseActionImpl,
  placeCustomerOrderAction as placeCustomerOrderActionImpl,
  reportOrderProblemAction as reportOrderProblemActionImpl,
  emailCustomerReceiptAction as emailCustomerReceiptActionImpl,
  updateCustomerConsentSettingsAction as updateCustomerConsentSettingsActionImpl,
  inviteHouseholdMemberAction as inviteHouseholdMemberActionImpl,
  removeHouseholdMemberAction as removeHouseholdMemberActionImpl,
  updateCustomerProfileAction as updateCustomerProfileActionImpl,
  requestCustomerDataDeletionAction as requestCustomerDataDeletionActionImpl,
  submitCustomerHelpTicketAction as submitCustomerHelpTicketActionImpl,
} from "@/features/customer/server/actions";

export async function confirmCustomerEntryAction(
  ...args: Parameters<typeof confirmCustomerEntryActionImpl>
) {
  return confirmCustomerEntryActionImpl(...args);
}

export async function disputeCustomerEntryAction(
  ...args: Parameters<typeof disputeCustomerEntryActionImpl>
) {
  return disputeCustomerEntryActionImpl(...args);
}

export async function submitCustomerPaymentProofAction(
  ...args: Parameters<typeof submitCustomerPaymentProofActionImpl>
) {
  return submitCustomerPaymentProofActionImpl(...args);
}

export async function submitCustomerPromiseAction(
  ...args: Parameters<typeof submitCustomerPromiseActionImpl>
) {
  return submitCustomerPromiseActionImpl(...args);
}

export async function placeCustomerOrderAction(
  ...args: Parameters<typeof placeCustomerOrderActionImpl>
) {
  return placeCustomerOrderActionImpl(...args);
}

export async function reportOrderProblemAction(
  ...args: Parameters<typeof reportOrderProblemActionImpl>
) {
  return reportOrderProblemActionImpl(...args);
}

export async function emailCustomerReceiptAction(
  ...args: Parameters<typeof emailCustomerReceiptActionImpl>
) {
  return emailCustomerReceiptActionImpl(...args);
}

export async function updateCustomerConsentSettingsAction(
  ...args: Parameters<typeof updateCustomerConsentSettingsActionImpl>
) {
  return updateCustomerConsentSettingsActionImpl(...args);
}

export async function inviteHouseholdMemberAction(
  ...args: Parameters<typeof inviteHouseholdMemberActionImpl>
) {
  return inviteHouseholdMemberActionImpl(...args);
}

export async function removeHouseholdMemberAction(
  ...args: Parameters<typeof removeHouseholdMemberActionImpl>
) {
  return removeHouseholdMemberActionImpl(...args);
}

export async function updateCustomerProfileAction(
  ...args: Parameters<typeof updateCustomerProfileActionImpl>
) {
  return updateCustomerProfileActionImpl(...args);
}

export async function requestCustomerDataDeletionAction(
  ...args: Parameters<typeof requestCustomerDataDeletionActionImpl>
) {
  return requestCustomerDataDeletionActionImpl(...args);
}

export async function submitCustomerHelpTicketAction(
  ...args: Parameters<typeof submitCustomerHelpTicketActionImpl>
) {
  return submitCustomerHelpTicketActionImpl(...args);
}

export async function getCustomerOverviewAction(selectedPartyId?: string) {
  const ctx = await requireCustomerContext(selectedPartyId);

  if (ctx.unlinked || !ctx.activeParty || !ctx.shop) {
    // Return pending requests if any
    const pendingRequests = await prisma.customerLinkRequest.findMany({
      where: { userId: ctx.user.id },
      orderBy: { createdAt: "desc" },
      include: { shop: { include: { settings: true } } },
    });

    return {
      unlinked: true,
      user: {
        id: ctx.user.id,
        name: ctx.user.name,
        phone: ctx.user.phone,
        email: ctx.user.email,
      },
      pendingRequests: pendingRequests.map((r) => ({
        id: r.id,
        shopName: r.shop.settings?.name ?? "KKGS",
        phone: r.phone,
        khataNumber: r.khataNumber,
        status: r.status,
        createdAt: r.createdAt.toISOString(),
      })),
      activeParty: null,
      shop: null,
      linkedParties: [],
      transactions: [],
      paymentSubmissions: [],
      paymentWallets: [],
    };
  }

  const { activeParty, shop, linkedParties } = ctx;

  const [transactions, paymentSubmissions, paymentWallets] = await Promise.all([
    prisma.transaction.findMany({
      where: {
        shopId: shop.id,
        partyId: activeParty.id,
        deletedAt: null,
      },
      orderBy: { transactionDate: "desc" },
      take: 60,
    }),
    prisma.paymentSubmission.findMany({
      where: {
        shopId: shop.id,
        partyId: activeParty.id,
      },
      orderBy: { createdAt: "desc" },
      take: 20,
    }),
    prisma.walletAccount.findMany({
      where: { shopId: shop.id, isActive: true },
      select: {
        id: true,
        name: true,
        type: true,
        accountNumber: true,
      },
      orderBy: { isDefault: "desc" },
    }),
  ]);

  const balance = activeParty.balancePaisa;
  const isOwed = balance > 0n;
  const isAdvance = balance < 0n;
  const absBalance = balance < 0n ? -balance : balance;

  const creditLimit = activeParty.creditLimitPaisa ?? 0n;
  const availableCreditPaisa =
    creditLimit > 0n
      ? isOwed && balance < creditLimit
        ? creditLimit - balance
        : isAdvance
          ? creditLimit + absBalance
          : 0n
      : 0n;

  return {
    unlinked: false,
    user: {
      id: ctx.user.id,
      name: ctx.user.name,
      phone: ctx.user.phone,
      email: ctx.user.email,
    },
    pendingRequests: [],
    activeParty: {
      id: activeParty.id,
      khataNumber: activeParty.khataNumber,
      name: activeParty.name,
      urduName: activeParty.urduName,
      phone: activeParty.phone,
      balancePaisa: balance.toString(),
      balanceFormatted: formatPaisa(absBalance),
      isOwed,
      isAdvance,
      trustScore: activeParty.trustScore,
      riskLevel: activeParty.riskLevel,
      creditLimitFormatted: creditLimit > 0n ? formatPaisa(creditLimit) : null,
      availableCreditFormatted: creditLimit > 0n ? formatPaisa(availableCreditPaisa) : null,
      whatsappConsent: activeParty.whatsappConsent,
      smsConsent: activeParty.smsConsent,
    },
    shop: {
      id: shop.id,
      name: shop.settings?.name ?? "KKGS",
      fullName: shop.settings?.fullName ?? "Kamran Karyana General Store",
      phone: shop.settings?.phone ?? "+92-300-0000000",
      tagline: shop.settings?.tagline ?? "آپ کا اپنا بااعتماد کریانہ اسٹور",
    },
    linkedParties: linkedParties.map((p) => ({
      id: p.id,
      shopId: p.shopId,
      shopName: p.shop.settings?.name ?? "KKGS",
      khataNumber: p.khataNumber,
      name: p.name,
      balanceFormatted: formatPaisa(p.balancePaisa < 0n ? -p.balancePaisa : p.balancePaisa),
      isOwed: p.balancePaisa > 0n,
    })),
    transactions: transactions.map((t) => ({
      id: t.id,
      type: t.type,
      amountFormatted: formatPaisa(t.amountPaisa),
      runningBalanceFormatted: formatPaisa(t.runningBalancePaisa),
      quantityMilli: t.quantityMilli,
      unit: t.unit,
      ratePaisa: t.ratePaisa ? formatPaisa(t.ratePaisa) : null,
      itemNote: t.itemNote,
      paymentMethod: t.paymentMethod,
      transactionDate: t.transactionDate.toISOString(),
      disputed: t.disputed,
      disputeReason: t.disputeReason,
      disputeStatus: t.disputeStatus,
      verifiedAt: t.verifiedAt ? t.verifiedAt.toISOString() : null,
    })),
    paymentSubmissions: paymentSubmissions.map((s) => ({
      id: s.id,
      amountFormatted: formatPaisa(s.amountPaisa),
      paymentMethod: s.paymentMethod,
      transactionRef: s.transactionRef,
      note: s.note,
      status: s.status,
      rejectionReason: s.rejectionReason,
      createdAt: s.createdAt.toISOString(),
    })),
    paymentWallets,
  };
}

export async function confirmCustomerTransactionAction(transactionId: string) {
  const ctx = await requireCustomerContext();
  if (ctx.unlinked || !ctx.activeParty) {
    throw new Error("No active khata linked to this account");
  }

  const tx = await prisma.transaction.findUnique({
    where: { id: transactionId },
  });

  if (!tx || tx.partyId !== ctx.activeParty.id) {
    throw new Error("Transaction not found or not owned by your account");
  }

  await prisma.transaction.update({
    where: { id: tx.id },
    data: { verifiedAt: new Date() },
  });

  revalidatePath("/me");
  revalidatePath("/me/ledger");
  revalidatePath("/customer");
  return { success: true };
}

export async function raiseCustomerDisputeAction(input: {
  transactionId: string;
  reason: string;
}) {
  const ctx = await requireCustomerContext();
  if (ctx.unlinked || !ctx.activeParty) {
    throw new Error("No active khata linked to this account");
  }

  const tx = await prisma.transaction.findUnique({
    where: { id: input.transactionId },
  });

  if (!tx || tx.partyId !== ctx.activeParty.id) {
    throw new Error("Transaction not found or not owned by your account");
  }

  await prisma.transaction.update({
    where: { id: tx.id },
    data: {
      disputed: true,
      disputeReason: input.reason.trim(),
      disputeStatus: "PENDING",
    },
  });

  revalidatePath("/me");
  revalidatePath("/me/ledger");
  revalidatePath("/customer");
  return { success: true };
}

export async function submitCustomerPaymentAction(input: {
  partyId: string;
  amountPkr: string;
  paymentMethod: PaymentMethod;
  transactionRef?: string;
  note?: string;
}) {
  const ctx = await requireCustomerContext(input.partyId);
  if (ctx.unlinked || !ctx.activeParty || ctx.activeParty.id !== input.partyId) {
    throw new Error("Party not authorized for payment submission");
  }

  const amountPaisa = pkrStringToPaisa(input.amountPkr);
  if (amountPaisa <= 0n) {
    throw new Error("ادائیگی کی رقم درست درج کریں");
  }

  const submission = await prisma.paymentSubmission.create({
    data: {
      shopId: ctx.shop.id,
      partyId: ctx.activeParty.id,
      userId: ctx.user.id,
      amountPaisa,
      paymentMethod: input.paymentMethod,
      transactionRef: input.transactionRef?.trim() || null,
      note: input.note?.trim() || null,
      status: "PENDING",
    },
  });

  revalidatePath("/me");
  revalidatePath("/me/pay");
  revalidatePath("/customer");

  return {
    success: true,
    id: submission.id,
    amountFormatted: formatPaisa(amountPaisa),
  };
}

export async function createCustomerLinkRequestAction(input: {
  shopSlug?: string;
  phone: string;
  khataNumber?: string;
}) {
  const ctx = await requireRole(["CUSTOMER"]);

  // Find shop: either specific slug or first shop
  const shop = input.shopSlug
    ? await prisma.shop.findUnique({ where: { slug: input.shopSlug } })
    : await prisma.shop.findFirst({ where: { isActive: true } });

  if (!shop) {
    throw new Error("دکان کا کھاتہ سسٹم میں دستیاب نہیں ہے");
  }

  const cleanPhone = input.phone.replace(/\D/g, "");

  // Check if a party with this phone or khata number already exists in this shop
  const matchingParty = await prisma.party.findFirst({
    where: {
      shopId: shop.id,
      OR: [
        { phone: { contains: cleanPhone } },
        ...(input.khataNumber ? [{ khataNumber: input.khataNumber.trim() }] : []),
      ],
    },
  });

  const request = await prisma.customerLinkRequest.create({
    data: {
      shopId: shop.id,
      userId: ctx.user.id,
      partyId: matchingParty?.id ?? null,
      phone: input.phone.trim(),
      khataNumber: input.khataNumber?.trim() || null,
      status: "PENDING",
    },
  });

  revalidatePath("/me");
  revalidatePath("/customer");
  return {
    success: true,
    id: request.id,
    matchedPartyName: matchingParty?.name ?? null,
  };
}

export async function updateCustomerConsentAction(input: {
  partyId: string;
  whatsappConsent: boolean;
  smsConsent: boolean;
}) {
  const ctx = await requireCustomerContext(input.partyId);
  if (ctx.unlinked || !ctx.activeParty || ctx.activeParty.id !== input.partyId) {
    throw new Error("Unauthorized to update party consent");
  }

  await prisma.party.update({
    where: { id: ctx.activeParty.id },
    data: {
      whatsappConsent: input.whatsappConsent,
      smsConsent: input.smsConsent,
    },
  });

  revalidatePath("/me");
  revalidatePath("/me/settings");
  revalidatePath("/customer");
  return { success: true };
}

// ==========================================
// SHOPKEEPER ACTIONS (Disputes & Approvals)
// ==========================================

export async function resolveDisputeAction(input: {
  transactionId: string;
  resolutionNote: string;
  status: "RESOLVED" | "REJECTED";
}) {
  const { user, shop } = await requireCurrentShop();

  const tx = await prisma.transaction.findUnique({
    where: { id: input.transactionId },
    include: { party: true },
  });

  if (!tx || tx.shopId !== shop.id) {
    throw new Error("Transaction not found in this shop");
  }

  await prisma.transaction.update({
    where: { id: tx.id },
    data: {
      disputed: input.status === "RESOLVED" ? false : tx.disputed,
      disputeStatus: input.status,
      disputeResolutionNote: input.resolutionNote.trim(),
      disputeResolvedAt: new Date(),
    },
  });

  await createAuditLog({
    shopId: shop.id,
    actorId: user.id,
    action: "UPDATE",
    entityType: "TRANSACTION",
    entityId: tx.id,
    summary: `Dispute ${input.status} for transaction on party ${tx.party.name}. Note: ${input.resolutionNote}`,
    afterJson: {
      status: input.status,
      resolutionNote: input.resolutionNote,
    },
  });

  revalidatePath("/me/ledger");
  revalidatePath("/customer");
  revalidatePath(`/parties/${tx.partyId}`);
  revalidatePath("/activity");

  return { success: true };
}

export async function approvePaymentSubmissionAction(input: {
  submissionId: string;
  walletAccountId?: string;
}) {
  const { user, shop } = await requireShopMember(undefined, "CREATE_ENTRIES");

  const submission = await prisma.paymentSubmission.findUnique({
    where: { id: input.submissionId },
    include: { party: true },
  });

  if (!submission || submission.shopId !== shop.id) {
    throw new Error("Payment submission not found");
  }

  if (submission.status !== "PENDING") {
    throw new Error("Payment submission has already been processed");
  }

  return prisma.$transaction(async (tx) => {
    // 1. Calculate new party balance: balance - amount
    const party = await tx.party.findUniqueOrThrow({
      where: { id: submission.partyId },
    });
    const newBalancePaisa = party.balancePaisa - submission.amountPaisa;

    // 2. Create PAYMENT_RECEIVED transaction in party ledger
    const ledgerTx = await tx.transaction.create({
      data: {
        shopId: shop.id,
        partyId: party.id,
        createdById: user.id,
        type: TransactionType.PAYMENT_RECEIVED,
        amountPaisa: submission.amountPaisa,
        runningBalancePaisa: newBalancePaisa,
        paymentMethod: submission.paymentMethod,
        walletAccountId: input.walletAccountId ?? null,
        itemNote: `آن لائن ادائیگی بذریعہ کسٹمر پورٹل (${submission.transactionRef ?? "بغیر حوالہ"})`,
        verifiedAt: new Date(),
      },
    });

    // 3. Update party balance
    await tx.party.update({
      where: { id: party.id },
      data: { balancePaisa: newBalancePaisa },
    });

    // 4. Update wallet balance if specified
    if (input.walletAccountId) {
      await tx.walletAccount.update({
        where: { id: input.walletAccountId },
        data: { balancePaisa: { increment: submission.amountPaisa } },
      });
    }

    // 5. Update submission record
    await tx.paymentSubmission.update({
      where: { id: submission.id },
      data: {
        status: "APPROVED",
        approvedById: user.id,
        approvedAt: new Date(),
        linkedTxId: ledgerTx.id,
      },
    });

    await createAuditLog(
      {
        shopId: shop.id,
        actorId: user.id,
        action: "CREATE",
        entityType: "TRANSACTION",
        entityId: ledgerTx.id,
        summary: `Approved customer payment submission of ${formatPaisa(submission.amountPaisa)} for ${party.name}`,
        afterJson: {
          submissionId: submission.id,
          amountPaisa: submission.amountPaisa.toString(),
          newBalancePaisa: newBalancePaisa.toString(),
        },
      },
      tx
    );

    revalidatePath("/me");
    revalidatePath("/me/pay");
    revalidatePath("/customer");
    revalidatePath(`/parties/${party.id}`);
    revalidatePath("/transactions");
    revalidatePath("/cashbook");

    return {
      success: true,
      amountFormatted: formatPaisa(submission.amountPaisa),
      newBalanceFormatted: formatPaisa(newBalancePaisa < 0n ? -newBalancePaisa : newBalancePaisa),
    };
  });
}

export async function rejectPaymentSubmissionAction(input: {
  submissionId: string;
  reason: string;
}) {
  const { shop } = await requireShopMember(undefined, "CREATE_ENTRIES");

  const submission = await prisma.paymentSubmission.findUnique({
    where: { id: input.submissionId },
  });

  if (!submission || submission.shopId !== shop.id) {
    throw new Error("Payment submission not found");
  }

  await prisma.paymentSubmission.update({
    where: { id: submission.id },
    data: {
      status: "REJECTED",
      rejectionReason: input.reason.trim(),
    },
  });

  revalidatePath("/me/pay");
  revalidatePath("/customer");
  revalidatePath(`/parties/${submission.partyId}`);

  return { success: true };
}
