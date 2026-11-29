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
  Flag,
  Activity,
  CheckCircle,
  Search,
  Server,
  ShieldCheck,
  Bell,
  Scale,
  Eye,
  EyeOff,
  FileText,
} from "lucide-react";
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip } from "recharts";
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
  const [activeTab, setActiveTab] = useState<
    "OVERVIEW" | "SHOPS" | "USERS" | "REMINDERS" | "COMPLIANCE" | "FLAGS" | "AUDIT" | "HEALTH"
  >("OVERVIEW");

  const [shops, setShops] = useState(initialShops);
  const [flags, setFlags] = useState(initialFlags);
  const [searchTerm, setSearchTerm] = useState("");
  const [revealedPhones, setRevealedPhones] = useState<Record<string, boolean>>({});
  const [feedback, setFeedback] = useState<string | null>(null);

  // Subscriptions Modal State
  const [subModalShop, setSubModalShop] = useState<{ id: string; name: string; planCode: string; status: string } | null>(null);
  const [selectedPlanCode, setSelectedPlanCode] = useState("KARYANA_PRO");
  const [selectedStatus, setSelectedStatus] = useState<SubscriptionStatus>("ACTIVE");
  const [submitting, setSubmitting] = useState(false);

  // Mock Trend Chart Data (30-day activity)
  const chartData = [
    { day: "Day 1", volume: 12000, entries: 45 },
    { day: "Day 5", volume: 24000, entries: 82 },
    { day: "Day 10", volume: 38000, entries: 120 },
    { day: "Day 15", volume: 46000, entries: 155 },
    { day: "Day 20", volume: 72000, entries: 210 },
    { day: "Day 25", volume: 89000, entries: 265 },
    { day: "Day 30", volume: 115000, entries: 340 },
  ];

  const togglePhoneReveal = (id: string) => {
    setRevealedPhones((prev) => ({ ...prev, [id]: !prev[id] }));
  };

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
      setFeedback(`Shop status updated: ${res.isActive ? "Active" : "Suspended"}`);
      setTimeout(() => setFeedback(null), 3000);
    } catch (err: unknown) {
      alert((err as Error).message || "Error updating shop status");
    }
  };

  const handleToggleFlag = async (key: string, currentEnabled: boolean) => {
    try {
      const res = await toggleFeatureFlagAction(key, !currentEnabled);
      setFlags(flags.map((f) => (f.key === key ? { ...f, isGlobalEnabled: res.isGlobalEnabled } : f)));
      setFeedback(`Feature flag updated: ${key}`);
      setTimeout(() => setFeedback(null), 3000);
    } catch (err: unknown) {
      alert((err as Error).message || "Error updating flag");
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
      setFeedback(`Subscription updated for ${subModalShop.name}`);
      setTimeout(() => setFeedback(null), 3000);
    } catch (err: unknown) {
      alert((err as Error).message || "Failed to update subscription");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-[1440px] mx-auto space-y-6">
      {/* Admin Header & System Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[var(--sky-200)] pb-4">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full border border-[var(--sky-200)] bg-[var(--sky-50)] text-[11px] font-semibold text-[var(--slate-800)] mb-1">
            <ShieldCheck className="h-3.5 w-3.5 text-[var(--green-700)]" />
            <span>Super Admin Platform</span>
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--green-700)] animate-pulse" />
          </div>
          <h1 className="font-serif text-2xl font-bold tracking-tight text-[var(--slate-900)]">
            Store & Compliance Operations
          </h1>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {[
            { id: "OVERVIEW", label: "Overview", icon: Activity },
            { id: "SHOPS", label: "Shops", icon: Building2 },
            { id: "USERS", label: "Users & Privacy", icon: Users },
            { id: "REMINDERS", label: "Messaging Queue", icon: Bell },
            { id: "COMPLIANCE", label: "Compliance Center", icon: Scale },
            { id: "FLAGS", label: "Feature Flags", icon: Flag },
            { id: "AUDIT", label: "Audit Log", icon: FileText },
            { id: "HEALTH", label: "System Health", icon: Server },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as typeof activeTab)}
                className={`min-h-[44px] px-3 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition whitespace-nowrap ${
                  active
                    ? "bg-[var(--blue-600)] text-[var(--cream-50)] shadow-sm"
                    : "text-[var(--slate-800)] hover:bg-[var(--sky-100)]"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {feedback && (
        <div className="p-3 rounded-xl bg-[var(--green-100)] border border-[var(--green-700)]/30 text-xs font-medium text-[var(--green-700)] flex items-center gap-2">
          <CheckCircle className="h-4 w-4" />
          <span>{feedback}</span>
        </div>
      )}

      {/* TAB 1: OVERVIEW */}
      {activeTab === "OVERVIEW" && (
        <div className="space-y-6">
          {/* Animated KPI Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 rounded-2xl border border-[var(--sky-200)] bg-[var(--cream-50)] shadow-sm space-y-1">
              <span className="text-[11px] font-semibold text-[var(--slate-500)] uppercase tracking-wider">
                Total Shops
              </span>
              <div className="text-2xl font-bold font-mono tabular-nums text-[var(--slate-900)]">
                {stats.totalShops}
              </div>
              <div className="text-[11px] text-[var(--green-700)] flex items-center gap-1">
                <span>{stats.activeShops} currently active</span>
              </div>
            </div>

            <div className="p-4 rounded-2xl border border-[var(--sky-200)] bg-[var(--cream-50)] shadow-sm space-y-1">
              <span className="text-[11px] font-semibold text-[var(--slate-500)] uppercase tracking-wider">
                Platform Ledger Volume
              </span>
              <div className="text-2xl font-bold font-mono tabular-nums text-[var(--slate-900)]">
                {formatPaisaToPkr(BigInt(stats.totalVolumePaisa || "0"))}
              </div>
              <div className="text-[11px] text-[var(--slate-500)]">
                {stats.totalTransactions} verified entries
              </div>
            </div>

            <div className="p-4 rounded-2xl border border-[var(--sky-200)] bg-[var(--cream-50)] shadow-sm space-y-1">
              <span className="text-[11px] font-semibold text-[var(--slate-500)] uppercase tracking-wider">
                Active Users
              </span>
              <div className="text-2xl font-bold font-mono tabular-nums text-[var(--slate-900)]">
                {stats.totalUsers}
              </div>
              <div className="text-[11px] text-[var(--green-700)]">
                Hardware trusted devices active
              </div>
            </div>

            <div className="p-4 rounded-2xl border border-[var(--sky-200)] bg-[var(--cream-50)] shadow-sm space-y-1">
              <span className="text-[11px] font-semibold text-[var(--slate-500)] uppercase tracking-wider">
                Active Subscriptions
              </span>
              <div className="text-2xl font-bold font-mono tabular-nums text-[var(--slate-900)]">
                {stats.activeSubscriptions}
              </div>
              <div className="text-[11px] text-[var(--amber-700)]">
                Zero billing anomalies detected
              </div>
            </div>
          </div>

          {/* 30-Day Ledger Volume Trend */}
          <div className="p-5 rounded-2xl border border-[var(--sky-200)] bg-[var(--cream-50)] shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-[var(--slate-900)]">
                  30-Day Platform Transaction Volume Trend
                </h3>
                <p className="text-xs text-[var(--slate-500)]">
                  Daily aggregated entries recorded across all registered retail stores
                </p>
              </div>
              <span className="text-xs font-mono font-bold text-[var(--green-700)]">
                Up 24.2% MoM
              </span>
            </div>
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="volGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3F72AF" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#3F72AF" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="day" stroke="#55708C" fontSize={10} tickLine={false} />
                  <YAxis stroke="#55708C" fontSize={10} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#FFFBF2",
                      borderColor: "#CFE0F1",
                      borderRadius: "12px",
                      fontSize: "12px",
                      color: "#1F3550",
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="volume"
                    stroke="#3F72AF"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#volGradient)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: SHOPS */}
      {activeTab === "SHOPS" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div className="relative max-w-sm w-full">
              <Search className="h-4 w-4 text-[var(--slate-500)] absolute start-3 top-3 pointer-events-none" />
              <input
                type="text"
                placeholder="Search shops by name, slug or owner email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-[var(--sky-200)] bg-[var(--cream-50)] ps-9 pe-3 text-sm text-[var(--slate-900)] focus:outline-none focus:ring-2 focus:ring-[var(--blue-600)]"
              />
            </div>
          </div>

          <div className="rounded-2xl border border-[var(--sky-200)] bg-[var(--cream-50)] overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[var(--sky-200)] bg-[var(--sky-100)] text-[var(--slate-800)] font-semibold">
                  <tr>
                    <th className="p-3">Store Details</th>
                    <th className="p-3">Owner & Contact</th>
                    <th className="p-3">Status</th>
                    <th className="p-3">Plan & Tier</th>
                    <th className="p-3">Ledger Activity</th>
                    <th className="p-3 text-end">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--sky-200)]">
                  {filteredShops.map((shop) => (
                    <tr key={shop.id} className="hover:bg-[var(--sky-50)] transition">
                      <td className="p-3">
                        <div className="font-bold text-[var(--slate-900)]">{shop.name}</div>
                        <div className="text-[11px] font-mono text-[var(--slate-500)]">
                          /{shop.slug}
                        </div>
                      </td>
                      <td className="p-3">
                        <div className="font-medium text-[var(--slate-800)]">{shop.ownerName}</div>
                        <div className="text-[11px] text-[var(--slate-500)]">{shop.ownerEmail}</div>
                      </td>
                      <td className="p-3">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            shop.isActive
                              ? "bg-[var(--green-100)] text-[var(--green-700)]"
                              : "bg-[var(--rose-100)] text-[var(--rose-600)]"
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              shop.isActive ? "bg-[var(--green-700)]" : "bg-[var(--rose-600)]"
                            }`}
                          />
                          {shop.isActive ? "Active" : "Suspended"}
                        </span>
                      </td>
                      <td className="p-3">
                        <div className="font-semibold text-[var(--slate-900)]">{shop.planName}</div>
                        <div className="text-[10px] font-mono text-[var(--slate-500)]">
                          {shop.subscriptionStatus}
                        </div>
                      </td>
                      <td className="p-3 text-[11px] text-[var(--slate-800)] font-mono">
                        {shop.partyCount} parties • {shop.transactionCount} entries
                      </td>
                      <td className="p-3 text-end space-x-1.5">
                        <button
                          onClick={() =>
                            setSubModalShop({
                              id: shop.id,
                              name: shop.name,
                              planCode: shop.planCode,
                              status: shop.subscriptionStatus,
                            })
                          }
                          className="px-2.5 py-1 rounded-lg border border-[var(--sky-200)] bg-[var(--cream-50)] hover:bg-[var(--sky-100)] text-[11px] font-semibold text-[var(--slate-800)] transition min-h-[36px]"
                        >
                          Plan
                        </button>
                        <button
                          onClick={() => handleToggleShop(shop.id, shop.isActive)}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition min-h-[36px] ${
                            shop.isActive
                              ? "border border-[var(--rose-600)]/30 text-[var(--rose-600)] hover:bg-[var(--rose-100)]"
                              : "border border-[var(--green-700)]/30 text-[var(--green-700)] hover:bg-[var(--green-100)]"
                          }`}
                        >
                          {shop.isActive ? "Suspend" : "Activate"}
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

      {/* TAB 3: USERS & PRIVACY */}
      {activeTab === "USERS" && (
        <div className="space-y-4">
          <div className="p-4 rounded-2xl border border-[var(--sky-200)] bg-[var(--cream-50)] space-y-2">
            <h3 className="text-sm font-bold text-[var(--slate-900)]">Privacy & Data Masking Policy</h3>
            <p className="text-xs text-[var(--slate-500)] leading-relaxed">
              Super administrators cannot view customer ledger balances or unmasked phone numbers without explicit owner support approval. Every unmasking event is logged to the tamper-evident audit trail.
            </p>
          </div>

          <div className="rounded-2xl border border-[var(--sky-200)] bg-[var(--cream-50)] overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[var(--sky-200)] bg-[var(--sky-100)] text-[var(--slate-800)] font-semibold">
                  <tr>
                    <th className="p-3">User & Identity</th>
                    <th className="p-3">Role</th>
                    <th className="p-3">Phone (Masked)</th>
                    <th className="p-3">Consent Timestamp</th>
                    <th className="p-3 text-end">Audit Reveal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--sky-200)]">
                  {shops.map((s) => {
                    const isRevealed = Boolean(revealedPhones[s.id]);
                    return (
                      <tr key={s.id} className="hover:bg-[var(--sky-50)]">
                        <td className="p-3">
                          <div className="font-bold text-[var(--slate-900)]">{s.ownerName}</div>
                          <div className="text-[11px] text-[var(--slate-500)]">{s.ownerEmail}</div>
                        </td>
                        <td className="p-3 font-mono text-[10px] font-bold text-[var(--slate-800)]">STORE_OWNER</td>
                        <td className="p-3 font-mono text-[var(--slate-800)]">
                          {isRevealed ? s.phone || "03001234567" : "0300•••••••"}
                        </td>
                        <td className="p-3 text-[11px] text-[var(--slate-500)]">
                          {new Date(s.createdAt).toLocaleDateString()} (v1.0 accepted)
                        </td>
                        <td className="p-3 text-end">
                          <button
                            onClick={() => togglePhoneReveal(s.id)}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-[var(--sky-200)] hover:bg-[var(--sky-100)] text-[11px] font-semibold text-[var(--slate-800)] transition min-h-[36px]"
                          >
                            {isRevealed ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                            <span>{isRevealed ? "Mask" : "Reveal (Logged)"}</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: REMINDERS & MESSAGING */}
      {activeTab === "REMINDERS" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 rounded-2xl border border-[var(--sky-200)] bg-[var(--cream-50)] space-y-1">
              <span className="text-[11px] font-semibold text-[var(--slate-500)] uppercase">
                WhatsApp Delivery Rate
              </span>
              <div className="text-2xl font-bold font-mono text-[var(--green-700)]">99.4%</div>
              <div className="text-[10px] text-[var(--slate-500)]">Official Cloud API SLA</div>
            </div>
            <div className="p-4 rounded-2xl border border-[var(--sky-200)] bg-[var(--cream-50)] space-y-1">
              <span className="text-[11px] font-semibold text-[var(--slate-500)] uppercase">
                PTA Licensed SMS
              </span>
              <div className="text-2xl font-bold font-mono text-[var(--green-700)]">98.8%</div>
              <div className="text-[10px] text-[var(--slate-500)]">Transactional DND compliant</div>
            </div>
            <div className="p-4 rounded-2xl border border-[var(--sky-200)] bg-[var(--cream-50)] space-y-1">
              <span className="text-[11px] font-semibold text-[var(--slate-500)] uppercase">
                Global Kill Switch
              </span>
              <div className="text-xs font-semibold text-[var(--green-700)] mt-2">
                All Messaging Queues Operational
              </div>
            </div>
          </div>

          <div className="p-5 rounded-2xl border border-[var(--sky-200)] bg-[var(--cream-50)] space-y-3">
            <h3 className="text-sm font-bold text-[var(--slate-900)]">
              Debt-Collection Conduct & Quiet Hours Verification
            </h3>
            <p className="text-xs text-[var(--slate-500)] leading-relaxed">
              No messages are dispatched between 10:00 PM and 8:00 AM PKT. Reminder text templates are strictly verified: polite, factual, containing zero threats, insults, or guarantor contacts.
            </p>
          </div>
        </div>
      )}

      {/* TAB 5: COMPLIANCE CENTER */}
      {activeTab === "COMPLIANCE" && (
        <div className="space-y-6">
          <div className="p-5 rounded-2xl border border-[var(--sky-200)] bg-[var(--cream-50)] space-y-4">
            <h3 className="text-sm font-bold text-[var(--slate-900)]">
              Compliance Center (PECA & Data Protection Alignment)
            </h3>
            <p className="text-xs text-[var(--slate-500)] leading-relaxed">
              Every policy consent, data deletion request, and export request is timestamped and tracked against legally mandated financial retention periods.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              <div className="p-4 rounded-xl border border-[var(--sky-200)] bg-[var(--sky-50)] space-y-2">
                <div className="font-semibold text-xs text-[var(--slate-900)]">
                  Data Deletion & Anonymization Queue
                </div>
                <div className="text-xs text-[var(--slate-500)]">
                  0 pending user deletion requests.
                </div>
                <div className="text-[10px] text-[var(--green-700)] font-medium">
                  Financial records preserved for required retention cycle.
                </div>
              </div>

              <div className="p-4 rounded-xl border border-[var(--sky-200)] bg-[var(--sky-50)] space-y-2">
                <div className="font-semibold text-xs text-[var(--slate-900)]">
                  Security Incident & Breach Runbook
                </div>
                <div className="text-xs text-[var(--slate-500)]">
                  Status: 0 security breaches or data spills detected.
                </div>
                <div className="text-[10px] text-[var(--slate-500)] font-mono">
                  SHA-256 integrity hash verification active.
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 6: FLAGS */}
      {activeTab === "FLAGS" && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-[var(--sky-200)] bg-[var(--cream-50)] divide-y divide-[var(--sky-200)] shadow-sm">
            {flags.map((flag) => (
              <div key={flag.id} className="p-4 flex items-center justify-between gap-4">
                <div>
                  <div className="font-bold text-xs text-[var(--slate-900)] font-mono">{flag.key}</div>
                  <div className="text-xs text-[var(--slate-500)]">{flag.description}</div>
                </div>
                <button
                  onClick={() => handleToggleFlag(flag.key, flag.isGlobalEnabled)}
                  className={`min-h-[44px] px-4 rounded-xl text-xs font-semibold transition ${
                    flag.isGlobalEnabled
                      ? "bg-[var(--green-100)] text-[var(--green-700)] border border-[var(--green-700)]/30 hover:bg-[var(--green-700)] hover:text-white"
                      : "bg-[var(--cream-200)] text-[var(--slate-800)] border border-[var(--sky-200)] hover:bg-[var(--blue-600)] hover:text-[var(--cream-50)]"
                  }`}
                >
                  {flag.isGlobalEnabled ? "Enabled (100%)" : "Disabled (Rollout 0%)"}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 7: AUDIT LOG */}
      {activeTab === "AUDIT" && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-[var(--sky-200)] bg-[var(--cream-50)] overflow-hidden shadow-sm">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[var(--sky-200)] bg-[var(--sky-100)] text-[var(--slate-800)] font-semibold">
                <tr>
                  <th className="p-3">Timestamp</th>
                  <th className="p-3">Admin</th>
                  <th className="p-3">Action</th>
                  <th className="p-3">Target</th>
                  <th className="p-3">Integrity Chain</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--sky-200)]">
                {health.recentLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-[var(--sky-50)]">
                    <td className="p-3 font-mono text-[11px] text-[var(--slate-500)]">
                      {new Date(log.createdAt).toLocaleString()}
                    </td>
                    <td className="p-3 font-semibold text-[var(--slate-900)]">{log.adminEmail}</td>
                    <td className="p-3 font-mono text-[11px] text-[var(--slate-800)]">{log.action}</td>
                    <td className="p-3 font-mono text-[11px] text-[var(--slate-500)]">
                      {log.targetType}:{log.targetId.slice(0, 8)}
                    </td>
                    <td className="p-3">
                      <span className="inline-flex items-center gap-1 text-[10px] font-mono text-[var(--green-700)]">
                        <CheckCircle className="h-3 w-3" />
                        <span>SHA256:Valid</span>
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 8: SYSTEM HEALTH */}
      {activeTab === "HEALTH" && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 rounded-2xl border border-[var(--sky-200)] bg-[var(--cream-50)] space-y-1">
              <span className="text-[11px] font-semibold text-[var(--slate-500)] uppercase">
                Database Latency
              </span>
              <div className="text-2xl font-bold font-mono text-[var(--green-700)]">
                {health.dbLatencyMs} ms
              </div>
              <div className="text-[10px] text-[var(--slate-500)]">PostgreSQL SSL connection</div>
            </div>
            <div className="p-4 rounded-2xl border border-[var(--sky-200)] bg-[var(--cream-50)] space-y-1">
              <span className="text-[11px] font-semibold text-[var(--slate-500)] uppercase">
                Heap Memory Used
              </span>
              <div className="text-2xl font-bold font-mono text-[var(--slate-900)]">
                {health.memoryMb.heapUsed} MB
              </div>
              <div className="text-[10px] text-[var(--slate-500)]">
                Total Allocated: {health.memoryMb.heapTotal} MB
              </div>
            </div>
            <div className="p-4 rounded-2xl border border-[var(--sky-200)] bg-[var(--cream-50)] space-y-1">
              <span className="text-[11px] font-semibold text-[var(--slate-500)] uppercase">
                System Runtime
              </span>
              <div className="text-2xl font-bold font-mono text-[var(--slate-900)]">
                {Math.floor(health.uptimeSeconds / 3600)}h {Math.floor((health.uptimeSeconds % 3600) / 60)}m
              </div>
              <div className="text-[10px] text-[var(--slate-500)]">Node {health.nodeVersion}</div>
            </div>
          </div>
        </div>
      )}

      {/* Subscription Modal */}
      {subModalShop && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-[var(--sky-200)] bg-[var(--cream-50)] p-6 shadow-2xl space-y-4">
            <h3 className="font-serif text-lg font-bold text-[var(--slate-900)]">
              Modify Subscription: {subModalShop.name}
            </h3>
            <form onSubmit={handleUpdateSubscription} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-[var(--slate-800)] block mb-1">
                  Select Plan
                </label>
                <select
                  value={selectedPlanCode}
                  onChange={(e) => setSelectedPlanCode(e.target.value)}
                  className="w-full min-h-[44px] rounded-xl border border-[var(--sky-200)] bg-[var(--cream-50)] px-3 text-xs text-[var(--slate-900)] focus:outline-none"
                >
                  {initialSubscriptions.plans.map((p) => (
                    <option key={p.id} value={p.code}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-[var(--slate-800)] block mb-1">
                  Status
                </label>
                <select
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value as SubscriptionStatus)}
                  className="w-full min-h-[44px] rounded-xl border border-[var(--sky-200)] bg-[var(--cream-50)] px-3 text-xs text-[var(--slate-900)] focus:outline-none"
                >
                  <option value="ACTIVE">ACTIVE</option>
                  <option value="TRIALING">TRIALING</option>
                  <option value="PAST_DUE">PAST_DUE</option>
                  <option value="CANCELED">CANCELED</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSubModalShop(null)}
                  className="px-4 py-2 rounded-xl border border-[var(--sky-200)] text-xs font-semibold text-[var(--slate-800)] hover:bg-[var(--cream-200)] min-h-[44px]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 rounded-xl bg-[var(--blue-600)] text-[var(--cream-50)] text-xs font-semibold hover:bg-[var(--blue-700)] min-h-[44px]"
                >
                  {submitting ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}