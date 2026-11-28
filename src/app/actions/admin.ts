"use server";

import { prisma } from "@/lib/db/prisma";
import { requireRole } from "@/lib/auth/guards";
import { revalidatePath } from "next/cache";
import { SubscriptionStatus } from "@/generated/prisma/client";

// Ensure default plans exist
async function ensureDefaultPlans() {
  const existing = await prisma.plan.count();
  if (existing > 0) return;

  await prisma.plan.createMany({
    data: [
      {
        code: "FREE_TRIAL",
        name: "Free Trial (14 Days)",
        priceMonthlyPaisa: 0n,
        limitsJson: { maxParties: 50, maxTransactionsPerMonth: 500 },
        featuresJson: { voiceAi: true, offlineSync: true, thermalPrint: true },
      },
      {
        code: "KARYANA_PRO",
        name: "Karyana Pro (Rs. 1,500/mo)",
        priceMonthlyPaisa: 150000n,
        limitsJson: { maxParties: 1000, maxTransactionsPerMonth: 10000 },
        featuresJson: {
          voiceAi: true,
          offlineSync: true,
          thermalPrint: true,
          storefront: true,
          whatsappReminders: true,
        },
      },
      {
        code: "ENTERPRISE",
        name: "Super Enterprise (Rs. 3,500/mo)",
        priceMonthlyPaisa: 350000n,
        limitsJson: { maxParties: 10000, maxTransactionsPerMonth: 100000 },
        featuresJson: { all: true, prioritySupport: true, multiBranch: true },
      },
    ],
  });
}

// Ensure default feature flags exist
async function ensureDefaultFlags() {
  const existing = await prisma.featureFlag.count();
  if (existing > 0) return;

  await prisma.featureFlag.createMany({
    data: [
      {
        key: "VOICE_AI",
        description: "Urdu & Roman Urdu Web Speech Voice Assistant",
        isGlobalEnabled: true,
      },
      {
        key: "ONLINE_STOREFRONT",
        description: "Customer-facing online storefront & ordering portal",
        isGlobalEnabled: true,
      },
      {
        key: "OFFLINE_SYNC",
        description: "Resilient IndexedDB offline mutation queue & background auto-sync",
        isGlobalEnabled: true,
      },
      {
        key: "WHATSAPP_REMINDERS",
        description: "Automated 1-tap WhatsApp payment reminders with prayer window pause",
        isGlobalEnabled: true,
      },
      {
        key: "THERMAL_ESC_POS",
        description: "Hardware 58mm/80mm ESC/POS thermal receipt printing",
        isGlobalEnabled: true,
      },
    ],
  });
}

export async function getAdminDashboardStatsAction() {
  await requireRole(["SUPER_ADMIN"]);
  await ensureDefaultPlans();
  await ensureDefaultFlags();

  const [
    totalShops,
    activeShops,
    totalUsers,
    totalTransactions,
    txAggregate,
    activeSubscriptions,
  ] = await Promise.all([
    prisma.shop.count(),
    prisma.shop.count({ where: { isActive: true } }),
    prisma.user.count(),
    prisma.transaction.count(),
    prisma.transaction.aggregate({
      _sum: { amountPaisa: true },
    }),
    prisma.subscription.count({
      where: { status: "ACTIVE" },
    }),
  ]);

  return {
    totalShops,
    activeShops,
    totalUsers,
    totalTransactions,
    totalVolumePaisa: (txAggregate._sum.amountPaisa || 0n).toString(),
    activeSubscriptions,
  };
}

export async function getAdminShopsAction() {
  await requireRole(["SUPER_ADMIN"]);

  const shops = await prisma.shop.findMany({
    include: {
      owner: { select: { id: true, name: true, email: true, phone: true } },
      settings: { select: { name: true, fullName: true, phone: true, address: true } },
      subscription: { include: { plan: true } },
      _count: {
        select: {
          parties: true,
          transactions: true,
          products: true,
          orders: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return shops.map((s) => ({
    id: s.id,
    slug: s.slug,
    name: s.settings?.name || s.slug,
    fullName: s.settings?.fullName || "",
    phone: s.settings?.phone || s.owner.phone || "-",
    ownerEmail: s.owner.email,
    ownerName: s.owner.name || "Owner",
    isActive: s.isActive,
    createdAt: s.createdAt.toISOString(),
    subscriptionStatus: s.subscription?.status || "TRIALING",
    planName: s.subscription?.plan.name || "Free Trial",
    planCode: s.subscription?.plan.code || "FREE_TRIAL",
    partyCount: s._count.parties,
    transactionCount: s._count.transactions,
    productCount: s._count.products,
    orderCount: s._count.orders,
  }));
}

export async function toggleShopStatusAction(shopId: string, isActive: boolean) {
  const ctx = await requireRole(["SUPER_ADMIN"]);

  const updated = await prisma.shop.update({
    where: { id: shopId },
    data: { isActive },
  });

  await prisma.adminAuditLog.create({
    data: {
      adminId: ctx.user.id,
      action: isActive ? "ACTIVATE_SHOP" : "SUSPEND_SHOP",
      targetType: "SHOP",
      targetId: shopId,
      metadata: { isActive },
    },
  });

  revalidatePath("/admin");
  return { success: true, isActive: updated.isActive };
}

export async function getAdminSubscriptionsAction() {
  await requireRole(["SUPER_ADMIN"]);
  await ensureDefaultPlans();

  const [plans, subscriptions] = await Promise.all([
    prisma.plan.findMany({ orderBy: { priceMonthlyPaisa: "asc" } }),
    prisma.subscription.findMany({
      include: {
        shop: { include: { settings: true, owner: true } },
        plan: true,
      },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return {
    plans: plans.map((p) => ({
      id: p.id,
      code: p.code,
      name: p.name,
      priceMonthlyPaisa: p.priceMonthlyPaisa.toString(),
      isActive: p.isActive,
    })),
    subscriptions: subscriptions.map((s) => ({
      id: s.id,
      shopId: s.shopId,
      shopName: s.shop.settings?.name || s.shop.slug,
      ownerEmail: s.shop.owner.email,
      planCode: s.plan.code,
      planName: s.plan.name,
      status: s.status,
      currentPeriodEnd: s.currentPeriodEnd ? s.currentPeriodEnd.toISOString() : null,
    })),
  };
}

export async function updateShopSubscriptionAction(data: {
  shopId: string;
  planCode: string;
  status: SubscriptionStatus;
  extendMonths?: number;
}) {
  const ctx = await requireRole(["SUPER_ADMIN"]);

  const plan = await prisma.plan.findUnique({
    where: { code: data.planCode },
  });

  if (!plan) throw new Error("Plan not found");

  const periodEnd = new Date();
  periodEnd.setMonth(periodEnd.getMonth() + (data.extendMonths || 1));

  const sub = await prisma.subscription.upsert({
    where: { shopId: data.shopId },
    update: {
      planId: plan.id,
      status: data.status,
      currentPeriodEnd: periodEnd,
    },
    create: {
      shopId: data.shopId,
      planId: plan.id,
      status: data.status,
      currentPeriodEnd: periodEnd,
    },
  });

  await prisma.adminAuditLog.create({
    data: {
      adminId: ctx.user.id,
      action: "UPDATE_SUBSCRIPTION",
      targetType: "SHOP_SUBSCRIPTION",
      targetId: data.shopId,
      metadata: { planCode: data.planCode, status: data.status },
    },
  });

  revalidatePath("/admin");
  return { success: true, subscriptionId: sub.id };
}

export async function getAdminFeatureFlagsAction() {
  await requireRole(["SUPER_ADMIN"]);
  await ensureDefaultFlags();

  const flags = await prisma.featureFlag.findMany({
    orderBy: { key: "asc" },
  });

  return flags.map((f) => ({
    id: f.id,
    key: f.key,
    description: f.description,
    isGlobalEnabled: f.isGlobalEnabled,
  }));
}

export async function toggleFeatureFlagAction(key: string, enabled: boolean) {
  const ctx = await requireRole(["SUPER_ADMIN"]);

  const updated = await prisma.featureFlag.update({
    where: { key },
    data: { isGlobalEnabled: enabled },
  });

  await prisma.adminAuditLog.create({
    data: {
      adminId: ctx.user.id,
      action: enabled ? "ENABLE_FEATURE_FLAG" : "DISABLE_FEATURE_FLAG",
      targetType: "FEATURE_FLAG",
      targetId: key,
      metadata: { enabled },
    },
  });

  revalidatePath("/admin");
  return { success: true, isGlobalEnabled: updated.isGlobalEnabled };
}

export async function getSystemHealthAction() {
  await requireRole(["SUPER_ADMIN"]);

  const startPing = Date.now();
  await prisma.$queryRaw`SELECT 1`;
  const dbLatencyMs = Date.now() - startPing;

  const memUsage = process.memoryUsage();
  const uptimeSeconds = Math.round(process.uptime());

  const recentLogs = await prisma.adminAuditLog.findMany({
    include: { admin: { select: { name: true, email: true } } },
    orderBy: { createdAt: "desc" },
    take: 15,
  });

  return {
    status: "HEALTHY",
    dbLatencyMs,
    uptimeSeconds,
    memoryMb: {
      heapUsed: Math.round(memUsage.heapUsed / 1024 / 1024),
      heapTotal: Math.round(memUsage.heapTotal / 1024 / 1024),
      rss: Math.round(memUsage.rss / 1024 / 1024),
    },
    nodeVersion: process.version,
    platform: process.platform,
    recentLogs: recentLogs.map((l) => ({
      id: l.id,
      adminEmail: l.admin.email,
      action: l.action,
      targetType: l.targetType,
      targetId: l.targetId,
      createdAt: l.createdAt.toISOString(),
    })),
  };
}
