"use server";

import { prisma } from "@/lib/db/prisma";
import { requireCurrentShop } from "@/lib/ledger/context";
import { formatPaisa } from "@/lib/money";
import { buildAgeingReport } from "@/lib/reports/ageing";
import { calculateShopZakat } from "@/lib/reports/zakat";
import { generateCsv } from "@/lib/reports/csv-export";
import { PartyType } from "@/generated/prisma/enums";

export async function getDashboardAnalyticsAction() {
  const { shop } = await requireCurrentShop();

  const now = new Date();
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfWeek = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  const [
    todaySalesAgg,
    weekSalesAgg,
    monthSalesAgg,
    todayPaymentsAgg,
    todayUdhaarAgg,
    topDebtors,
  ] = await Promise.all([
    prisma.posSale.aggregate({
      where: { shopId: shop.id, createdAt: { gte: startOfDay } },
      _sum: { totalPaisa: true },
    }),
    prisma.posSale.aggregate({
      where: { shopId: shop.id, createdAt: { gte: startOfWeek } },
      _sum: { totalPaisa: true },
    }),
    prisma.posSale.aggregate({
      where: { shopId: shop.id, createdAt: { gte: startOfMonth } },
      _sum: { totalPaisa: true },
    }),
    prisma.transaction.aggregate({
      where: {
        shopId: shop.id,
        type: "PAYMENT_RECEIVED",
        transactionDate: { gte: startOfMonth },
        deletedAt: null,
      },
      _sum: { amountPaisa: true },
    }),
    prisma.transaction.aggregate({
      where: {
        shopId: shop.id,
        type: "UDHAAR_GIVEN",
        transactionDate: { gte: startOfMonth },
        deletedAt: null,
      },
      _sum: { amountPaisa: true },
    }),
    prisma.party.findMany({
      where: {
        shopId: shop.id,
        type: PartyType.CUSTOMER,
        balancePaisa: { gt: 0n },
        isArchived: false,
      },
      orderBy: { balancePaisa: "desc" },
      take: 10,
      select: {
        id: true,
        name: true,
        urduName: true,
        khataNumber: true,
        phone: true,
        balancePaisa: true,
        riskLevel: true,
      },
    }),
  ]);

  const todaySales = todaySalesAgg._sum.totalPaisa ?? 0n;
  const weekSales = weekSalesAgg._sum.totalPaisa ?? 0n;
  const monthSales = monthSalesAgg._sum.totalPaisa ?? 0n;
  const monthPayments = todayPaymentsAgg._sum.amountPaisa ?? 0n;
  const monthUdhaar = todayUdhaarAgg._sum.amountPaisa ?? 0n;

  let recoveryRatePct = 100;
  if (monthUdhaar > 0n) {
    recoveryRatePct = Math.min(100, Math.round(Number((monthPayments * 100n) / monthUdhaar)));
  }

  return {
    todaySalesFormatted: formatPaisa(todaySales),
    weekSalesFormatted: formatPaisa(weekSales),
    monthSalesFormatted: formatPaisa(monthSales),
    monthPaymentsFormatted: formatPaisa(monthPayments),
    monthUdhaarFormatted: formatPaisa(monthUdhaar),
    recoveryRatePct,
    topDebtors: topDebtors.map((p) => ({
      id: p.id,
      name: p.name,
      urduName: p.urduName,
      khataNumber: p.khataNumber,
      phone: p.phone,
      balanceFormatted: formatPaisa(p.balancePaisa),
      riskLevel: p.riskLevel,
    })),
  };
}

export async function getAgeingReportAction() {
  const { shop } = await requireCurrentShop();

  const parties = await prisma.party.findMany({
    where: {
      shopId: shop.id,
      type: PartyType.CUSTOMER,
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
  });

  const settings = await prisma.shopSettings.findUnique({
    where: { shopId: shop.id },
    select: { name: true },
  });

  const report = buildAgeingReport({
    parties: parties.map((p) => ({
      id: p.id,
      name: p.name,
      urduName: p.urduName,
      khataNumber: p.khataNumber,
      phone: p.phone,
      whatsappPhone: p.whatsappPhone,
      balancePaisa: p.balancePaisa,
      oldestUnpaidDate: p.transactions[0]?.transactionDate ?? null,
      createdAt: p.createdAt,
      riskLevel: p.riskLevel,
    })),
    shopName: settings?.name ?? "KKGS",
  });

  return {
    formattedSummary: report.formattedSummary,
    parties: report.parties.map((p) => ({
      ...p,
      balanceFormatted: formatPaisa(p.balancePaisa),
    })),
  };
}

export async function getZakatReportAction() {
  const { shop } = await requireCurrentShop();

  const [wallets, recoverableAgg, supplierAgg] = await Promise.all([
    prisma.walletAccount.findMany({
      where: { shopId: shop.id, isActive: true },
      select: { balancePaisa: true },
    }),
    prisma.party.aggregate({
      where: {
        shopId: shop.id,
        type: PartyType.CUSTOMER,
        balancePaisa: { gt: 0n },
        trustScore: { gte: 70 },
        riskLevel: { not: "BLOCKED" },
        isArchived: false,
      },
      _sum: { balancePaisa: true },
    }),
    prisma.party.aggregate({
      where: {
        shopId: shop.id,
        type: PartyType.SUPPLIER,
        balancePaisa: { gt: 0n },
        isArchived: false,
      },
      _sum: { balancePaisa: true },
    }),
  ]);

  let cashInWalletsPaisa = 0n;
  wallets.forEach((w) => {
    cashInWalletsPaisa += w.balancePaisa;
  });

  const recoverableReceivablesPaisa = recoverableAgg._sum.balancePaisa ?? 0n;
  const shortTermPayablesPaisa = supplierAgg._sum.balancePaisa ?? 0n;

  const result = calculateShopZakat({
    cashInWalletsPaisa,
    recoverableReceivablesPaisa,
    shortTermPayablesPaisa,
  });

  return result.formatted;
}

export async function exportLedgerCsvAction() {
  const { shop } = await requireCurrentShop();

  const transactions = await prisma.transaction.findMany({
    where: { shopId: shop.id, deletedAt: null },
    orderBy: { transactionDate: "desc" },
    take: 500,
    include: { party: { select: { khataNumber: true, name: true } } },
  });

  const headers = [
    "Date",
    "Khata Number",
    "Party Name",
    "Type",
    "Amount (PKR)",
    "Running Balance (PKR)",
    "Payment Method",
    "Item Note",
  ];

  const rows = transactions.map((t) => [
    t.transactionDate.toISOString().slice(0, 10),
    t.party.khataNumber,
    t.party.name,
    t.type,
    (Number(t.amountPaisa) / 100).toFixed(2),
    (Number(t.runningBalancePaisa) / 100).toFixed(2),
    t.paymentMethod,
    t.itemNote ?? "",
  ]);

  return generateCsv(headers, rows);
}
