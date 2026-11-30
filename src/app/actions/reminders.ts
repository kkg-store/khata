"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db/prisma";
import { requireCurrentShop } from "@/lib/ledger/context";
import { formatPaisa, pkrStringToPaisa } from "@/lib/money";
import { createAuditLog } from "@/lib/ledger/audit";
import {
  REMINDER_TEMPLATES,
  renderReminderMessage,
  buildWhatsAppUrl,
  getToneStageByOverdueDays,
} from "@/lib/reminders/engine";
import { computeInstallmentSchedule } from "@/lib/reminders/installments";
import { PaymentMethod, TransactionType } from "@/generated/prisma/enums";

export async function getRemindersDashboardAction() {
  const { shop } = await requireCurrentShop();
  const now = new Date();

  const [parties, installmentPlans, cheques, channelConfig] = await Promise.all([
    prisma.party.findMany({
      where: {
        shopId: shop.id,
        balancePaisa: { gt: 0n },
        isArchived: false,
        OR: [
          { pauseRemindersUntil: null },
          { pauseRemindersUntil: { lt: now } },
        ],
      },
      include: {
        transactions: {
          where: { type: "UDHAAR_GIVEN", deletedAt: null },
          orderBy: { transactionDate: "asc" },
          take: 1,
          select: { transactionDate: true },
        },
      },
      orderBy: { balancePaisa: "desc" },
    }),
    prisma.installmentPlan.findMany({
      where: { shopId: shop.id, status: "ACTIVE" },
      include: {
        party: { select: { id: true, name: true, khataNumber: true, phone: true } },
        installments: { orderBy: { sequenceNumber: "asc" } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.cheque.findMany({
      where: { shopId: shop.id, status: "PENDING" },
      include: {
        party: { select: { id: true, name: true, khataNumber: true, phone: true } },
      },
      orderBy: { clearanceDate: "asc" },
    }),
    prisma.reminderChannelConfig.findUnique({
      where: { shopId: shop.id },
    }),
  ]);

  const settings = await prisma.shopSettings.findUnique({
    where: { shopId: shop.id },
  });

  const shopName = settings?.name ?? "KKGS";
  const shopPhone = settings?.phone ?? "+92-300-0000000";

  // Build ready-to-send WhatsApp reminder queue
  const queue = parties.map((p) => {
    const refDate = p.transactions[0]?.transactionDate ?? p.createdAt;
    const daysOverdue = Math.max(0, Math.floor((now.getTime() - refDate.getTime()) / (1000 * 60 * 60 * 24)));
    const stage = getToneStageByOverdueDays(daysOverdue);
    const template = REMINDER_TEMPLATES[stage].urdu;

    const messageText = renderReminderMessage(template, {
      customerName: p.urduName || p.name,
      amountDuePaisa: p.balancePaisa,
      dueDate: p.transactions[0]?.transactionDate,
      shopName,
      shopPhone,
      khataNumber: p.khataNumber,
    });

    const phoneNum = p.whatsappPhone || p.phone;
    const whatsappUrl = phoneNum ? buildWhatsAppUrl(phoneNum, messageText) : null;

    return {
      partyId: p.id,
      khataNumber: p.khataNumber,
      name: p.name,
      urduName: p.urduName,
      phone: phoneNum,
      balanceFormatted: formatPaisa(p.balancePaisa),
      daysOverdue,
      stage,
      messageText,
      whatsappUrl,
    };
  });

  return {
    queue,
    totalOverdueCount: queue.length,
    activeInstallmentPlans: installmentPlans.map((ip) => {
      const paidInstallments = ip.installments.filter((i) => i.status === "PAID").length;
      return {
        id: ip.id,
        partyName: ip.party.name,
        partyKhata: ip.party.khataNumber,
        partyPhone: ip.party.phone,
        totalFormatted: formatPaisa(ip.totalAmountPaisa),
        remainingFormatted: formatPaisa(ip.remainingPaisa),
        installmentCount: ip.installmentCount,
        paidInstallments,
        installments: ip.installments.map((i) => ({
          id: i.id,
          sequenceNumber: i.sequenceNumber,
          dueDate: i.dueDate.toISOString().slice(0, 10),
          amountFormatted: formatPaisa(i.amountPaisa),
          status: i.status,
        })),
      };
    }),
    pendingCheques: cheques.map((c) => {
      const daysUntilClearance = Math.ceil(
        (c.clearanceDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
      );
      return {
        id: c.id,
        partyName: c.party.name,
        partyKhata: c.party.khataNumber,
        chequeNumber: c.chequeNumber,
        bankName: c.bankName,
        amountFormatted: formatPaisa(c.amountPaisa),
        clearanceDate: c.clearanceDate.toISOString().slice(0, 10),
        daysUntilClearance,
        isApproaching: daysUntilClearance <= 3 && daysUntilClearance >= 0,
      };
    }),
    channelConfig: {
      globalShopEnabled: channelConfig?.globalShopEnabled ?? true,
      readyToSendQueueEnabled: channelConfig?.readyToSendQueueEnabled ?? true,
    },
  };
}

export async function snoozeReminderAction(input: {
  partyId: string;
  days: number;
}) {
  const { shop } = await requireCurrentShop();

  const pauseUntil = new Date(Date.now() + input.days * 24 * 60 * 60 * 1000);

  await prisma.party.update({
    where: { id: input.partyId, shopId: shop.id },
    data: { pauseRemindersUntil: pauseUntil },
  });

  revalidatePath("/reminders");
  revalidatePath(`/parties/${input.partyId}`);

  return { success: true, pauseUntilFormatted: pauseUntil.toLocaleDateString() };
}

export async function createInstallmentPlanAction(input: {
  partyId: string;
  totalAmountPkr: string;
  downPaymentPkr?: string;
  installmentCount: number;
  startDate: string;
  note?: string;
}) {
  const { user, shop } = await requireCurrentShop();

  const totalPaisa = pkrStringToPaisa(input.totalAmountPkr);
  const downPaymentPaisa = input.downPaymentPkr
    ? pkrStringToPaisa(input.downPaymentPkr)
    : 0n;

  if (totalPaisa <= 0n) {
    throw new Error("کل رقم 0 سے زیادہ ہونی چاہیے");
  }

  const startDate = new Date(input.startDate);
  const schedule = computeInstallmentSchedule({
    totalAmountPaisa: totalPaisa,
    downPaymentPaisa,
    installmentCount: input.installmentCount,
    startDate,
  });

  return prisma.$transaction(async (tx) => {
    const party = await tx.party.findUniqueOrThrow({
      where: { id: input.partyId, shopId: shop.id },
    });

    const plan = await tx.installmentPlan.create({
      data: {
        shopId: shop.id,
        partyId: party.id,
        totalAmountPaisa: totalPaisa,
        downPaymentPaisa,
        remainingPaisa: schedule.remainingPaisa,
        installmentCount: input.installmentCount,
        startDate,
        note: input.note?.trim() || null,
        status: "ACTIVE",
        installments: {
          create: schedule.installments.map((item) => ({
            sequenceNumber: item.sequenceNumber,
            dueDate: item.dueDate,
            amountPaisa: item.amountPaisa,
            status: "PENDING",
          })),
        },
      },
    });

    // If down payment is given, record transaction
    if (downPaymentPaisa > 0n) {
      const newBalance = party.balancePaisa - downPaymentPaisa;
      await tx.party.update({
        where: { id: party.id },
        data: { balancePaisa: newBalance },
      });

      await tx.transaction.create({
        data: {
          shopId: shop.id,
          partyId: party.id,
          createdById: user.id,
          type: TransactionType.PAYMENT_RECEIVED,
          amountPaisa: downPaymentPaisa,
          runningBalancePaisa: newBalance,
          itemNote: `قسط وار پلان ڈاؤن پیمنٹ (Down Payment)`,
          verifiedAt: new Date(),
        },
      });
    }

    await createAuditLog(
      {
        shopId: shop.id,
        actorId: user.id,
        action: "CREATE",
        entityType: "TRANSACTION",
        entityId: plan.id,
        summary: `Created ${input.installmentCount}-month installment plan of ${formatPaisa(totalPaisa)} for ${party.name}`,
      },
      tx
    );

    revalidatePath("/reminders");
    revalidatePath(`/parties/${party.id}`);

    return {
      success: true,
      planId: plan.id,
      remainingFormatted: formatPaisa(schedule.remainingPaisa),
    };
  });
}

export async function recordInstallmentPaymentAction(input: {
  installmentId: string;
  amountPkr: string;
  paymentMethod: PaymentMethod;
  walletAccountId?: string;
}) {
  const { user, shop } = await requireCurrentShop();

  const amountPaisa = pkrStringToPaisa(input.amountPkr);
  if (amountPaisa <= 0n) throw new Error("ادائیگی کی رقم درست درج کریں");

  return prisma.$transaction(async (tx) => {
    const installment = await tx.installment.findUniqueOrThrow({
      where: { id: input.installmentId },
      include: {
        installmentPlan: {
          include: { party: true },
        },
      },
    });

    if (installment.installmentPlan.shopId !== shop.id) {
      throw new Error("Installment not found in this shop");
    }

    const plan = installment.installmentPlan;
    const party = plan.party;

    // 1. Mark installment as PAID
    const newPaid = installment.paidPaisa + amountPaisa;
    const isFullyPaid = newPaid >= installment.amountPaisa;

    await tx.installment.update({
      where: { id: installment.id },
      data: {
        paidPaisa: newPaid,
        status: isFullyPaid ? "PAID" : "PARTIAL",
        paidAt: isFullyPaid ? new Date() : undefined,
      },
    });

    // 2. Reduce remaining on plan
    const newRemainingPlan =
      plan.remainingPaisa > amountPaisa ? plan.remainingPaisa - amountPaisa : 0n;

    await tx.installmentPlan.update({
      where: { id: plan.id },
      data: {
        remainingPaisa: newRemainingPlan,
        status: newRemainingPlan === 0n ? "COMPLETED" : "ACTIVE",
      },
    });

    // 3. Update party ledger
    const newBalancePaisa = party.balancePaisa - amountPaisa;
    await tx.party.update({
      where: { id: party.id },
      data: { balancePaisa: newBalancePaisa },
    });

    // 4. Create ledger transaction
    const ledgerTx = await tx.transaction.create({
      data: {
        shopId: shop.id,
        partyId: party.id,
        createdById: user.id,
        type: TransactionType.PAYMENT_RECEIVED,
        amountPaisa,
        runningBalancePaisa: newBalancePaisa,
        paymentMethod: input.paymentMethod,
        walletAccountId: input.walletAccountId ?? null,
        itemNote: `قسط #${installment.sequenceNumber} کی ادائیگی`,
        verifiedAt: new Date(),
      },
    });

    // 5. Update wallet if provided
    if (input.walletAccountId) {
      await tx.walletAccount.update({
        where: { id: input.walletAccountId },
        data: { balancePaisa: { increment: amountPaisa } },
      });
    }

    await createAuditLog(
      {
        shopId: shop.id,
        actorId: user.id,
        action: "CREATE",
        entityType: "TRANSACTION",
        entityId: ledgerTx.id,
        summary: `Recorded installment payment of ${formatPaisa(amountPaisa)} for ${party.name}`,
      },
      tx
    );

    revalidatePath("/reminders");
    revalidatePath(`/parties/${party.id}`);
    revalidatePath("/transactions");
    revalidatePath("/cashbook");

    return {
      success: true,
      amountFormatted: formatPaisa(amountPaisa),
      remainingPlanFormatted: formatPaisa(newRemainingPlan),
    };
  });
}

export async function createChequeAction(input: {
  partyId: string;
  chequeNumber: string;
  bankName: string;
  amountPkr: string;
  clearanceDate: string;
  notes?: string;
}) {
  const { user, shop } = await requireCurrentShop();

  const amountPaisa = pkrStringToPaisa(input.amountPkr);
  if (amountPaisa <= 0n) throw new Error("چیک کی رقم درست درج کریں");

  const cheque = await prisma.cheque.create({
    data: {
      shopId: shop.id,
      partyId: input.partyId,
      chequeNumber: input.chequeNumber.trim(),
      bankName: input.bankName.trim(),
      amountPaisa,
      clearanceDate: new Date(input.clearanceDate),
      notes: input.notes?.trim() || null,
      status: "PENDING",
    },
  });

  revalidatePath("/reminders");
  revalidatePath(`/parties/${input.partyId}`);

  return { success: true, chequeId: cheque.id };
}

export async function updateChequeStatusAction(input: {
  chequeId: string;
  status: "CLEARED" | "BOUNCED" | "RETURNED";
  bouncedReason?: string;
  walletAccountId?: string;
}) {
  const { user, shop } = await requireCurrentShop();

  return prisma.$transaction(async (tx) => {
    const cheque = await tx.cheque.findUniqueOrThrow({
      where: { id: input.chequeId, shopId: shop.id },
      include: { party: true },
    });

    if (cheque.status !== "PENDING") {
      throw new Error("Cheque has already been processed");
    }

    if (input.status === "CLEARED") {
      // Deduct balance and record PAYMENT_RECEIVED
      const newBalancePaisa = cheque.party.balancePaisa - cheque.amountPaisa;
      await tx.party.update({
        where: { id: cheque.party.id },
        data: { balancePaisa: newBalancePaisa },
      });

      const ledgerTx = await tx.transaction.create({
        data: {
          shopId: shop.id,
          partyId: cheque.party.id,
          createdById: user.id,
          type: TransactionType.PAYMENT_RECEIVED,
          amountPaisa: cheque.amountPaisa,
          runningBalancePaisa: newBalancePaisa,
          paymentMethod: PaymentMethod.CHEQUE,
          walletAccountId: input.walletAccountId ?? null,
          itemNote: `چیک کلیئر ہوا #${cheque.chequeNumber} (${cheque.bankName})`,
          verifiedAt: new Date(),
        },
      });

      if (input.walletAccountId) {
        await tx.walletAccount.update({
          where: { id: input.walletAccountId },
          data: { balancePaisa: { increment: cheque.amountPaisa } },
        });
      }

      await tx.cheque.update({
        where: { id: cheque.id },
        data: {
          status: "CLEARED",
          clearedAt: new Date(),
          linkedTxId: ledgerTx.id,
        },
      });
    } else {
      // BOUNCED or RETURNED
      await tx.cheque.update({
        where: { id: cheque.id },
        data: {
          status: input.status,
          bouncedReason: input.bouncedReason?.trim() || null,
        },
      });

      if (input.status === "BOUNCED") {
        // Decrease trust score on bounced cheque
        await tx.party.update({
          where: { id: cheque.party.id },
          data: {
            trustScore: Math.max(10, cheque.party.trustScore - 25),
            riskLevel: "HIGH",
          },
        });
      }
    }

    await createAuditLog(
      {
        shopId: shop.id,
        actorId: user.id,
        action: "UPDATE",
        entityType: "TRANSACTION",
        entityId: cheque.id,
        summary: `Cheque #${cheque.chequeNumber} marked as ${input.status} for ${cheque.party.name}`,
      },
      tx
    );

    revalidatePath("/reminders");
    revalidatePath(`/parties/${cheque.partyId}`);

    return { success: true };
  });
}

export async function getRemindersFullDashboardAction() {
  const { shop } = await requireCurrentShop();
  const now = new Date();
  const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);

  const [
    parties,
    jobs,
    rules,
    templates,
    channelConfig,
    installmentPlans,
    cheques,
    settings,
  ] = await Promise.all([
    prisma.party.findMany({
      where: {
        shopId: shop.id,
        balancePaisa: { gt: 0n },
        isArchived: false,
      },
      include: {
        transactions: {
          where: { type: "UDHAAR_GIVEN", deletedAt: null },
          orderBy: { transactionDate: "asc" },
          take: 1,
          select: { transactionDate: true },
        },
      },
      orderBy: { balancePaisa: "desc" },
    }),
    prisma.reminderJob.findMany({
      where: { shopId: shop.id },
      orderBy: { createdAt: "desc" },
      take: 50,
    }),
    prisma.reminderRule.findMany({
      where: { shopId: shop.id },
      orderBy: { offsetDays: "asc" },
    }),
    prisma.reminderTemplate.findMany({
      where: { shopId: shop.id },
    }),
    prisma.reminderChannelConfig.findUnique({
      where: { shopId: shop.id },
    }),
    prisma.installmentPlan.findMany({
      where: { shopId: shop.id, status: "ACTIVE" },
      include: {
        party: { select: { id: true, name: true, khataNumber: true, phone: true } },
        installments: { orderBy: { sequenceNumber: "asc" } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.cheque.findMany({
      where: { shopId: shop.id, status: "PENDING" },
      include: {
        party: { select: { id: true, name: true, khataNumber: true, phone: true } },
      },
      orderBy: { clearanceDate: "asc" },
    }),
    prisma.shopSettings.findUnique({
      where: { shopId: shop.id },
    }),
  ]);

  const shopName = settings?.name ?? "KKGS";
  const shopPhone = settings?.phone ?? "+92-300-0000000";

  // Build ready-to-send WhatsApp queue (today & tomorrow)
  const queue = parties.map((p) => {
    const isPaused = p.pauseRemindersUntil && p.pauseRemindersUntil > now;
    const refDate = p.transactions[0]?.transactionDate ?? p.createdAt;
    const daysOverdue = Math.max(0, Math.floor((now.getTime() - refDate.getTime()) / (1000 * 60 * 60 * 24)));
    const stage = getToneStageByOverdueDays(daysOverdue);
    const template = REMINDER_TEMPLATES[stage].urdu;

    const messageText = renderReminderMessage(template, {
      customerName: p.urduName || p.name,
      amountDuePaisa: p.balancePaisa,
      dueDate: p.transactions[0]?.transactionDate,
      shopName,
      shopPhone,
      khataNumber: p.khataNumber,
    });

    const phoneNum = p.whatsappPhone || p.phone;
    const whatsappUrl = phoneNum ? buildWhatsAppUrl(phoneNum, messageText) : null;

    // Is scheduled for today or tomorrow
    const scheduledBucket: "TODAY" | "TOMORROW" = daysOverdue > 0 ? "TODAY" : "TOMORROW";

    return {
      partyId: p.id,
      khataNumber: p.khataNumber,
      name: p.name,
      urduName: p.urduName,
      phone: phoneNum,
      balanceFormatted: formatPaisa(p.balancePaisa),
      balancePaisa: p.balancePaisa.toString(),
      daysOverdue,
      stage,
      messageText,
      whatsappUrl,
      isPaused: Boolean(isPaused),
      pauseUntil: p.pauseRemindersUntil ? p.pauseRemindersUntil.toISOString() : null,
      scheduledBucket,
    };
  });

  // History mapping
  const history = jobs.map((j) => ({
    id: j.id,
    partyId: j.partyId,
    recipientName: j.recipientName,
    recipientPhone: j.recipientPhone,
    channel: j.channel,
    stage: j.stage,
    amountFormatted: formatPaisa(j.amountPaisa),
    status: j.status,
    sentAt: j.sentAt ? j.sentAt.toISOString() : null,
    scheduledFor: j.scheduledFor.toISOString(),
    skipReason: j.skipReason,
    createdAt: j.createdAt.toISOString(),
  }));

  // Default rules if none seeded in DB
  const defaultRules = [
    { code: "DUE_TODAY", name: "Due Today Reminder", stage: "POLITE", offsetDays: 0, isEnabled: true },
    { code: "OVERDUE_7", name: "7 Days Overdue (Friendly)", stage: "POLITE", offsetDays: 7, isEnabled: true },
    { code: "OVERDUE_15", name: "15 Days Overdue (Standard)", stage: "FIRM", offsetDays: 15, isEnabled: true },
    { code: "OVERDUE_30", name: "30+ Days Overdue (Final Notice)", stage: "FINAL", offsetDays: 30, isEnabled: true },
  ];

  return {
    queue,
    history,
    rules: rules.length > 0 ? rules.map((r) => ({ id: r.id, code: r.code, name: r.name, stage: r.stage, offsetDays: r.offsetDays, isEnabled: r.isEnabled })) : defaultRules,
    templates,
    channelConfig: channelConfig || {
      globalShopEnabled: true,
      dryRunMode: false,
      readyToSendQueueEnabled: true,
      minGapHours: 24,
      maxPerCustomerPerWeek: 3,
    },
    activeInstallmentPlans: installmentPlans.map((ip) => {
      const paidPaisa = ip.totalAmountPaisa - ip.remainingPaisa;
      return {
        id: ip.id,
        partyName: ip.party.name,
        partyKhata: ip.party.khataNumber,
        partyPhone: ip.party.phone,
        totalFormatted: formatPaisa(ip.totalAmountPaisa),
        remainingFormatted: formatPaisa(ip.remainingPaisa),
        installmentCount: ip.installmentCount,
        paidInstallments: ip.installments.filter((i) => i.status === "PAID").length,
        installments: ip.installments.map((i) => ({
          id: i.id,
          sequenceNumber: i.sequenceNumber,
          dueDate: i.dueDate.toISOString().slice(0, 10),
          amountFormatted: formatPaisa(i.amountPaisa),
          status: i.status,
        })),
      };
    }),
    pendingCheques: cheques.map((c) => {
      const diffMs = c.clearanceDate.getTime() - now.getTime();
      const daysUntil = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
      return {
        id: c.id,
        partyName: c.party.name,
        partyKhata: c.party.khataNumber,
        chequeNumber: c.chequeNumber,
        bankName: c.bankName,
        amountFormatted: formatPaisa(c.amountPaisa),
        clearanceDate: c.clearanceDate.toISOString().slice(0, 10),
        daysUntilClearance: daysUntil,
        isApproaching: daysUntil <= 2 && daysUntil >= 0,
      };
    }),
  };
}

export async function togglePauseAllAction(paused: boolean) {
  const { shop } = await requireCurrentShop();

  await prisma.reminderChannelConfig.upsert({
    where: { shopId: shop.id },
    create: {
      shopId: shop.id,
      globalShopEnabled: !paused,
      readyToSendQueueEnabled: !paused,
    },
    update: {
      globalShopEnabled: !paused,
      readyToSendQueueEnabled: !paused,
    },
  });

  revalidatePath("/reminders");
  revalidatePath("/app/reminders");
  return { ok: true, paused };
}

export async function skipPartyReminderAction(partyId: string, days = 7) {
  const { shop } = await requireCurrentShop();
  const pauseUntil = new Date(Date.now() + days * 24 * 60 * 60 * 1000);

  await prisma.party.update({
    where: { id: partyId, shopId: shop.id },
    data: { pauseRemindersUntil: pauseUntil },
  });

  revalidatePath("/reminders");
  revalidatePath("/app/reminders");
  return { ok: true, pauseUntil: pauseUntil.toISOString() };
}

export async function updateReminderRuleAction(code: string, isEnabled: boolean) {
  const { shop } = await requireCurrentShop();

  const existing = await prisma.reminderRule.findFirst({
    where: { shopId: shop.id, code },
  });

  if (existing) {
    await prisma.reminderRule.update({
      where: { id: existing.id },
      data: { isEnabled },
    });
  }

  revalidatePath("/reminders");
  revalidatePath("/app/reminders");
  return { ok: true };
}
