"use client";

import { useState } from "react";
import { formatPaisaToPkr } from "@/lib/money";
import {
  toggleShopStatusAction,
  updateShopSubscriptionAction,
  toggleFeatureFlagAction,
} from "@/app/actions/admin";
import {
  Building2,
  Users,
  CreditCard,
  Flag,
  Activity,
  CheckCircle,
  Search,
  Server,
} from "lucide-react";
import { SubscriptionStatus } from "@/generated/prisma/client";

interface AdminDashboardClientProps {
  stats: {
    totalShops: number;
    activeShops: number;
    totalUsers: number;
    totalTransactions: number;
    totalVolumePaisa: string;
    activeSubscriptions: number;
  };
  initialShops: Array<{
    id: string;
    slug: string;
    name: string;
    fullName: string;
    phone: string;
    ownerEmail: string;
    ownerName: string;
    isActive: boolean;
    createdAt: string;
    subscriptionStatus: string;
    planName: string;
    planCode: string;
    partyCount: number;
    transactionCount: number;
    productCount: number;
    orderCount: number;
  }>;
  initialSubscriptions: {
    plans: Array<{ id: string; code: string; name: string; priceMonthlyPaisa: string; isActive: boolean }>;
    subscriptions: Array<{
      id: string;
      shopId: string;
      shopName: string;
      ownerEmail: string;
      planCode: string;
      planName: string;
      status: string;
      currentPeriodEnd: string | null;
    }>;
  };
  initialFlags: Array<{ id: string; key: string; description: string; isGlobalEnabled: boolean }>;
  health: {
    status: string;
    dbLatencyMs: number;
    uptimeSeconds: number;
    memoryMb: { heapUsed: number; heapTotal: number; rss: number };
    nodeVersion: string;
    platform: string;
    recentLogs: Array<{ id: string; adminEmail: string; action: string; targetType: string; targetId: string; createdAt: string }>;
  };
}

export function AdminDashboardClient({
  stats,
  initialShops,
  initialSubscriptions,
  initialFlags,
  health,
}: AdminDashboardClientProps) {
  const [activeTab, setActiveTab] = useState<"SHOPS" | "SUBSCRIPTIONS" | "FLAGS" | "HEALTH">("SHOPS");
  const [shops, setShops] = useState(initialShops);
  const [flags, setFlags] = useState(initialFlags);
  const [searchTerm, setSearchTerm] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);

  // Subscription Modal
  const [subModalShop, setSubModalShop] = useState<{ id: string; name: string; planCode: string; status: string } | null>(null);
  const [selectedPlanCode, setSelectedPlanCode] = useState("KARYANA_PRO");
  const [selectedStatus, setSelectedStatus] = useState<SubscriptionStatus>("ACTIVE");
  const [submitting, setSubmitting] = useState(false);

  const filteredShops = shops.filter(
    (s) =>
      s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.ownerEmail.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.slug.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleToggleShop = async (shopId: string, currentActive: boolean) => {
    try {
      const res = await toggleShopStatusAction(shopId, !currentActive);
      setShops(shops.map((s) => (s.id === shopId ? { ...s, isActive: res.isActive } : s)));
      setFeedback(`دکان کی حالت تبدیل ہو گئی: ${res.isActive ? "فعال (Active)" : "معطل (Suspended)"}`);
      setTimeout(() => setFeedback(null), 3000);
    } catch (err: unknown) {
      alert((err as Error).message || "Error toggling shop status");
    }
  };

  const handleToggleFlag = async (key: string, currentEnabled: boolean) => {
    try {
      const res = await toggleFeatureFlagAction(key, !currentEnabled);
      setFlags(flags.map((f) => (f.key === key ? { ...f, isGlobalEnabled: res.isGlobalEnabled } : f)));
      setFeedback(`فیچر فلیگ تبدیل ہو گیا: ${key}`);
      setTimeout(() => setFeedback(null), 3000);
    } catch (err: unknown) {
      alert((err as Error).message || "Error toggling flag");
    }
  };

  const handleUpdateSubscription = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subModalShop) return;

    setSubmitting(true);
    try {
      await updateShopSubscriptionAction({
        shopId: subModalShop.id,
        planCode: selectedPlanCode,
        status: selectedStatus,
        extendMonths: 1,
      });

      const plan = initialSubscriptions.plans.find((p) => p.code === selectedPlanCode);
      setShops(
        shops.map((s) =>
          s.id === subModalShop.id
            ? {
                ...s,
                planCode: selectedPlanCode,
                planName: plan?.name || selectedPlanCode,
                subscriptionStatus: selectedStatus,
              }
            : s
        )
      );

      setSubModalShop(null);
      setFeedback("سبسکرپشن کامیابی سے اپڈیٹ ہو گئی");
      setTimeout(() => setFeedback(null), 3000);
    } catch (err: unknown) {
      alert((err as Error).message || "Error updating subscription");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 pb-20">
      {/* Super Admin Hero Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
            <Server className="w-7 h-7 text-emerald-600" />
            سپر ایڈمن پورٹل (Super Admin Platform Portal)
          </h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            ملٹی ٹیننٹ اسٹورز، سبسکرپشنز، فیچر فلیگز اور پلیٹ فارم کی مجموعی صحت (Global Tenant Orchestration)
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 px-3 py-1 bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 rounded-full text-xs font-bold">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            System Online ({health.dbLatencyMs}ms DB)
          </span>
        </div>
      </div>

      {feedback && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm rounded-xl flex items-center gap-2 font-medium">
          <CheckCircle className="w-5 h-5 text-emerald-600" />
          {feedback}
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 shadow-xs">
          <div className="flex items-center justify-between text-zinc-500 text-xs">
            <span>کل دکانیں (Total Shops)</span>
            <Building2 className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-bold mt-2 text-zinc-900 dark:text-zinc-100">{stats.totalShops}</div>
          <div className="text-[11px] text-zinc-400 mt-1">{stats.activeShops} فعال (Active)</div>
        </div>

        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 shadow-xs">
          <div className="flex items-center justify-between text-zinc-500 text-xs">
            <span>رجسٹرڈ صارفین (Users)</span>
            <Users className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl font-bold mt-2 text-zinc-900 dark:text-zinc-100">{stats.totalUsers}</div>
          <div className="text-[11px] text-zinc-400 mt-1">مالک، عملہ اور گاہک</div>
        </div>

        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 shadow-xs">
          <div className="flex items-center justify-between text-zinc-500 text-xs">
            <span>پلیٹ فارم ٹرانزیکشنز</span>
            <CreditCard className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-2xl font-bold mt-2 text-zinc-900 dark:text-zinc-100">{stats.totalTransactions}</div>
          <div className="text-[11px] text-zinc-400 mt-1">حجم: {formatPaisaToPkr(stats.totalVolumePaisa)}</div>
        </div>

        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 shadow-xs">
          <div className="flex items-center justify-between text-zinc-500 text-xs">
            <span>فعال سبسکرپشنز</span>
            <Activity className="w-4 h-4 text-purple-600" />
          </div>
          <div className="text-2xl font-bold mt-2 text-zinc-900 dark:text-zinc-100">{stats.activeSubscriptions}</div>
          <div className="text-[11px] text-zinc-400 mt-1">باقاعدہ ادا شدہ پلانز</div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-zinc-200 dark:border-zinc-800 gap-2">
        <button
          onClick={() => setActiveTab("SHOPS")}
          className={`pb-3 px-3 text-sm font-bold border-b-2 transition flex items-center gap-1.5 ${
            activeTab === "SHOPS"
              ? "border-emerald-600 text-emerald-600"
              : "border-transparent text-zinc-500 hover:text-zinc-800"
          }`}
        >
          <Building2 className="w-4 h-4" />
          تمام دکانیں (All Shops)
        </button>
        <button
          onClick={() => setActiveTab("SUBSCRIPTIONS")}
          className={`pb-3 px-3 text-sm font-bold border-b-2 transition flex items-center gap-1.5 ${
            activeTab === "SUBSCRIPTIONS"
              ? "border-emerald-600 text-emerald-600"
              : "border-transparent text-zinc-500 hover:text-zinc-800"
          }`}
        >
          <CreditCard className="w-4 h-4" />
          سبسکرپشن اور پلانز (Subscriptions)
        </button>
        <button
          onClick={() => setActiveTab("FLAGS")}
          className={`pb-3 px-3 text-sm font-bold border-b-2 transition flex items-center gap-1.5 ${
            activeTab === "FLAGS"
              ? "border-emerald-600 text-emerald-600"
              : "border-transparent text-zinc-500 hover:text-zinc-800"
          }`}
        >
          <Flag className="w-4 h-4" />
          فیچر فلیگز (Feature Flags)
        </button>
        <button
          onClick={() => setActiveTab("HEALTH")}
          className={`pb-3 px-3 text-sm font-bold border-b-2 transition flex items-center gap-1.5 ${
            activeTab === "HEALTH"
              ? "border-emerald-600 text-emerald-600"
              : "border-transparent text-zinc-500 hover:text-zinc-800"
          }`}
        >
          <Activity className="w-4 h-4" />
          سسٹم صحت اور لاگز (Health & Audit)
        </button>
      </div>

      {/* TAB 1: ALL SHOPS */}
      {activeTab === "SHOPS" && (
        <div className="space-y-4">
          <div className="relative">
            <Search className="absolute left-3.5 top-3 w-4 h-4 text-zinc-400" />
            <input
              type="text"
              placeholder="دکان کا نام، مالک کی ای میل یا سلیگ تلاش کریں (Search shop, owner email, or slug)..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl text-sm"
            />
          </div>

          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-zinc-50 dark:bg-zinc-800/50 text-zinc-600 dark:text-zinc-400 font-medium border-b border-zinc-200 dark:border-zinc-800">
                  <tr>
                    <th className="px-4 py-3">دکان (Shop & Slug)</th>
                    <th className="px-4 py-3">مالک (Owner)</th>
                    <th className="px-4 py-3">پلان اور حالت (Plan & Sub)</th>
                    <th className="px-4 py-3">ریکارڈز (Records)</th>
                    <th className="px-4 py-3">سٹیٹس (Status)</th>
                    <th className="px-4 py-3 text-right">عمل (Actions)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                  {filteredShops.map((s) => (
                    <tr key={s.id} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-800/30 transition">
                      <td className="px-4 py-3">
                        <div className="font-bold text-zinc-900 dark:text-zinc-100">{s.name}</div>
                        <div className="text-xs text-zinc-500 font-mono">/{s.slug}</div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-medium text-zinc-800 dark:text-zinc-200">{s.ownerName}</div>
                        <div className="text-xs text-zinc-500 font-mono">{s.ownerEmail}</div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-semibold text-zinc-800 dark:text-zinc-200 text-xs">{s.planName}</div>
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider ${
                            s.subscriptionStatus === "ACTIVE"
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-amber-100 text-amber-800"
                          }`}
                        >
                          {s.subscriptionStatus}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-zinc-600 dark:text-zinc-400">
                        <div>{s.partyCount} کھاتے • {s.transactionCount} لین دین</div>
                        <div>{s.productCount} پروڈکٹس • {s.orderCount} آرڈرز</div>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                            s.isActive
                              ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
                              : "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300"
                          }`}
                        >
                          {s.isActive ? "فعال (Active)" : "معطل (Suspended)"}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right space-x-1">
                        <button
                          onClick={() =>
                            setSubModalShop({
                              id: s.id,
                              name: s.name,
                              planCode: s.planCode,
                              status: s.subscriptionStatus,
                            })
                          }
                          className="px-2.5 py-1 text-xs font-semibold bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 rounded-lg transition"
                        >
                          پلان
                        </button>
                        <button
                          onClick={() => handleToggleShop(s.id, s.isActive)}
                          className={`px-2.5 py-1 text-xs font-bold rounded-lg transition ${
                            s.isActive
                              ? "bg-red-50 text-red-600 hover:bg-red-100 dark:bg-red-950/40"
                              : "bg-emerald-50 text-emerald-600 hover:bg-emerald-100 dark:bg-emerald-950/40"
                          }`}
                        >
                          {s.isActive ? "معطل کریں" : "بحال کریں"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: SUBSCRIPTIONS & PLANS */}
      {activeTab === "SUBSCRIPTIONS" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {initialSubscriptions.plans.map((p) => (
              <div
                key={p.id}
                className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5 shadow-xs flex flex-col justify-between"
              >
                <div>
                  <div className="flex justify-between items-start">
                    <h3 className="font-bold text-zinc-900 dark:text-zinc-100 text-base">{p.name}</h3>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300">
                      {p.code}
                    </span>
                  </div>
                  <div className="text-2xl font-bold text-emerald-600 mt-3">
                    {formatPaisaToPkr(p.priceMonthlyPaisa)}
                    <span className="text-xs text-zinc-400 font-normal"> / month</span>
                  </div>
                </div>
                <div className="pt-4 border-t border-zinc-100 dark:border-zinc-800 mt-4 text-xs text-zinc-500">
                  اسٹیٹس: <span className="font-semibold text-emerald-600">فعال (Active)</span>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5 shadow-xs space-y-3">
            <h3 className="font-bold text-zinc-900 dark:text-zinc-100 text-base">
              حالیہ سبسکرپشن ریکارڈز (Tenant Subscriptions)
            </h3>
            <div className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {initialSubscriptions.subscriptions.map((sub) => (
                <div key={sub.id} className="py-3 flex items-center justify-between text-sm">
                  <div>
                    <div className="font-bold text-zinc-900 dark:text-zinc-100">{sub.shopName}</div>
                    <div className="text-xs text-zinc-500">{sub.ownerEmail}</div>
                  </div>
                  <div className="text-right">
                    <span className="font-semibold text-emerald-700 dark:text-emerald-400">{sub.planName}</span>
                    <div className="text-xs text-zinc-400">
                      ختم تاریخ: {sub.currentPeriodEnd ? new Date(sub.currentPeriodEnd).toLocaleDateString() : "Trial"}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: FEATURE FLAGS */}
      {activeTab === "FLAGS" && (
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5 shadow-xs space-y-4">
          <div>
            <h3 className="font-bold text-zinc-900 dark:text-zinc-100 text-base flex items-center gap-2">
              <Flag className="w-5 h-5 text-emerald-600" />
              پلیٹ فارم فیچر فلیگز (Global Platform Feature Flags)
            </h3>
            <p className="text-xs text-zinc-500 mt-0.5">
              یہاں سے پورے پلیٹ فارم کے لیے فیچرز کو ایک کلک پر آن یا آف کیا جا سکتا ہے (Instant Kill-Switch)
            </p>
          </div>

          <div className="divide-y divide-zinc-200 dark:divide-zinc-800">
            {flags.map((flag) => (
              <div key={flag.id} className="py-4 flex items-center justify-between">
                <div>
                  <div className="font-bold text-zinc-900 dark:text-zinc-100 text-sm font-mono">{flag.key}</div>
                  <div className="text-xs text-zinc-500 mt-0.5">{flag.description}</div>
                </div>
                <div>
                  <button
                    onClick={() => handleToggleFlag(flag.key, flag.isGlobalEnabled)}
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                      flag.isGlobalEnabled ? "bg-emerald-600" : "bg-zinc-300 dark:bg-zinc-700"
                    }`}
                  >
                    <span
                      className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${
                        flag.isGlobalEnabled ? "translate-x-5" : "translate-x-0"
                      }`}
                    />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: SYSTEM HEALTH & AUDIT */}
      {activeTab === "HEALTH" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 shadow-xs">
              <span className="text-xs text-zinc-500 font-medium">ڈیٹا بیس رسپانس (DB Ping)</span>
              <div className="text-2xl font-bold mt-2 text-emerald-600">{health.dbLatencyMs} ms</div>
              <div className="text-[11px] text-zinc-400 mt-1">PostgreSQL Connection Pool</div>
            </div>

            <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 shadow-xs">
              <span className="text-xs text-zinc-500 font-medium">سرور اپ ٹائم (Process Uptime)</span>
              <div className="text-2xl font-bold mt-2 text-zinc-900 dark:text-zinc-100">
                {Math.floor(health.uptimeSeconds / 60)} min
              </div>
              <div className="text-[11px] text-zinc-400 mt-1">Node.js {health.nodeVersion}</div>
            </div>

            <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 shadow-xs">
              <span className="text-xs text-zinc-500 font-medium">میموری استعمال (Memory RSS)</span>
              <div className="text-2xl font-bold mt-2 text-zinc-900 dark:text-zinc-100">
                {health.memoryMb.rss} MB
              </div>
              <div className="text-[11px] text-zinc-400 mt-1">Heap Used: {health.memoryMb.heapUsed} MB</div>
            </div>
          </div>

          {/* Audit Logs */}
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5 shadow-xs space-y-3">
            <h3 className="font-bold text-zinc-900 dark:text-zinc-100 text-base flex items-center gap-2">
              <Activity className="w-5 h-5 text-zinc-500" />
              سپر ایڈمن آڈٹ ٹریل (Super Admin Audit Trail)
            </h3>
            <div className="divide-y divide-zinc-200 dark:divide-zinc-800 text-xs">
              {health.recentLogs.length === 0 ? (
                <div className="py-4 text-center text-zinc-500">کوئی ایڈمن کارروائی لاگ موجود نہیں ہے</div>
              ) : (
                health.recentLogs.map((l) => (
                  <div key={l.id} className="py-2.5 flex items-center justify-between">
                    <div>
                      <span className="font-bold text-zinc-900 dark:text-zinc-100">{l.action}</span>
                      <span className="text-zinc-500 mx-2">•</span>
                      <span className="text-zinc-600 dark:text-zinc-400 font-mono">
                        {l.targetType}: {l.targetId}
                      </span>
                    </div>
                    <div className="text-zinc-400 font-mono text-[11px]">
                      {new Date(l.createdAt).toLocaleTimeString()}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Subscription Edit Modal */}
      {subModalShop && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl w-full max-w-sm p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-100 dark:border-zinc-800">
              <h2 className="text-base font-bold text-zinc-900 dark:text-zinc-100">
                سبسکرپشن اپڈیٹ کریں
              </h2>
              <button onClick={() => setSubModalShop(null)} className="text-zinc-400 font-bold">
                ✕
              </button>
            </div>
            <div className="py-2 text-xs text-zinc-600 dark:text-zinc-400">
              دکان: <strong>{subModalShop.name}</strong>
            </div>
            <form onSubmit={handleUpdateSubscription} className="space-y-3 pt-2">
              <div>
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                  پلان منتخب کریں (Select Plan)
                </label>
                <select
                  value={selectedPlanCode}
                  onChange={(e) => setSelectedPlanCode(e.target.value)}
                  className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-sm"
                >
                  {initialSubscriptions.plans.map((p) => (
                    <option key={p.code} value={p.code}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                  حالت (Status)
                </label>
                <select
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value as SubscriptionStatus)}
                  className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-sm"
                >
                  <option value="ACTIVE">ACTIVE (فعال)</option>
                  <option value="TRIALING">TRIALING (آزمائشی)</option>
                  <option value="PAST_DUE">PAST_DUE (بقایا جات)</option>
                  <option value="SUSPENDED">SUSPENDED (معطل)</option>
                  <option value="CANCELLED">CANCELLED (منسوخ)</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setSubModalShop(null)}
                  className="px-4 py-2 text-xs text-zinc-500"
                >
                  منسوخ کریں
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs rounded-xl shadow-xs"
                >
                  {submitting ? "محفوظ ہو رہا ہے..." : "سبسکرپشن اپڈیٹ کریں"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
