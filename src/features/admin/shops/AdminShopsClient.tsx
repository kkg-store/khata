"use client";

import React, { useState } from "react";
import {
  Store,
  Search,
  CheckCircle,
  AlertTriangle,
  Clock,
  ShieldCheck,
  ShieldAlert,
  Radio,
  FileText,
  Activity,
  Layers,
  Sparkles,
  X,
  ExternalLink,
} from "lucide-react";
import { AdminHeader } from "@/features/admin/shared/AdminHeader";
import { MaskedCell } from "@/features/admin/shared/MaskedCell";
import { ReasonDialog } from "@/features/admin/shared/ReasonDialog";
import { AuditHashBadge } from "@/features/admin/shared/AuditHashBadge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Drawer } from "@/components/ui/Drawer";
import { formatPaisaToPkr } from "@/lib/money";
import {
  getAdminShopsAction,
  getShopDetailsAction,
  toggleShopStatusAction,
  requestSupportAccessAction,
  revokeSupportAccessAction,
} from "@/app/actions/admin";

export interface AdminShopsClientProps {
  initialShops: Array<{
    id: string;
    slug: string;
    name: string;
    fullName: string;
    maskedPhone: string;
    maskedOwnerEmail: string;
    ownerName: string;
    ownerId: string;
    isActive: boolean;
    createdAt: string;
    lastActive: string;
    subscriptionStatus: string;
    planName: string;
    planCode: string;
    partyCount: number;
    transactionCount: number;
    productCount: number;
    orderCount: number;
    reminderSuccessRate: number;
    healthScore: number;
    healthReasons: string[];
  }>;
}

export function AdminShopsClient({ initialShops }: AdminShopsClientProps) {
  const [shops, setShops] = useState(initialShops);
  const [search, setSearch] = useState("");
  const [planFilter, setPlanFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [loading, setLoading] = useState(false);

  // Drawer state
  const [selectedShopId, setSelectedShopId] = useState<string | null>(null);
  const [shopDetails, setShopDetails] = useState<any | null>(null);
  const [drawerLoading, setDrawerLoading] = useState(false);

  // Reason dialog state
  const [dialogConfig, setDialogConfig] = useState<{
    open: boolean;
    title: string;
    titleUrdu: string;
    description: string;
    variant: "destructive" | "primary";
    confirmLabel: string;
    onConfirm: (reason: string) => Promise<void>;
  }>({
    open: false,
    title: "",
    titleUrdu: "",
    description: "",
    variant: "primary",
    confirmLabel: "",
    onConfirm: async () => {},
  });

  const handleFilter = async (s = search, p = planFilter, st = statusFilter) => {
    setLoading(true);
    try {
      const res = await getAdminShopsAction({ search: s, plan: p, status: st });
      setShops(res);
    } finally {
      setLoading(false);
    }
  };

  const openDrawer = async (shopId: string) => {
    setSelectedShopId(shopId);
    setDrawerLoading(true);
    try {
      const details = await getShopDetailsAction(shopId);
      setShopDetails(details);
    } finally {
      setDrawerLoading(false);
    }
  };

  const triggerToggleShopStatus = (shop: { id: string; name: string; isActive: boolean }) => {
    const nextState = !shop.isActive;
    setDialogConfig({
      open: true,
      title: nextState ? `Activate Shop: ${shop.name}` : `Suspend Shop: ${shop.name}`,
      titleUrdu: nextState ? "دکان بحال کریں" : "دکان معطل کریں",
      description: nextState
        ? "Reactivating this store tenant restores point-of-sale, customer portal, and inventory operations."
        : "Suspending this store will immediately prevent any customer orders, staff login, and ledger writes.",
      variant: nextState ? "primary" : "destructive",
      confirmLabel: nextState ? "Activate Tenant" : "Suspend Tenant",
      onConfirm: async (reason: string) => {
        await toggleShopStatusAction(shop.id, nextState, reason);
        await handleFilter();
        if (selectedShopId === shop.id) openDrawer(shop.id);
      },
    });
  };

  const triggerRequestSupportAccess = (shop: { id: string; name: string }) => {
    setDialogConfig({
      open: true,
      title: `Request Temporary Support Access: ${shop.name}`,
      titleUrdu: "عارضی سپورٹ رسائی کی درخواست",
      description: "Grants time-bounded 60-minute diagnostic access to inspect store balance disputes and receipt logs. A persistent warning banner will remain visible while active.",
      variant: "primary",
      confirmLabel: "Grant 60m Support Access",
      onConfirm: async (reason: string) => {
        await requestSupportAccessAction({ shopId: shop.id, durationMinutes: 60, reason });
        await openDrawer(shop.id);
      },
    });
  };

  const triggerRevokeSupportAccess = (shop: { id: string; name: string }) => {
    setDialogConfig({
      open: true,
      title: `Revoke Support Access: ${shop.name}`,
      titleUrdu: "سپورٹ رسائی ختم کریں",
      description: "Immediately expires active support token and closes diagnostic access.",
      variant: "destructive",
      confirmLabel: "Revoke Access",
      onConfirm: async (reason: string) => {
        await revokeSupportAccessAction({ shopId: shop.id, reason });
        await openDrawer(shop.id);
      },
    });
  };

  return (
    <div className="space-y-6">
      <AdminHeader
        title="Store Registry & Tenant Health"
        titleUrdu="دکانوں کی فہرست"
        description="Comprehensive tenant directory, plan tiers, plain-language operational health scores, and time-bounded support access controls."
        descriptionUrdu="دکانوں کی کارکردگی، پلان کی تفصیلات اور تکنیکی سپورٹ کی نگرانی۔"
        icon={Store}
        badge={`${shops.length} Shards`}
      />

      {/* Filter toolbar */}
      <Card className="p-4">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <div className="relative flex-1">
            <Search className="absolute start-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--text-muted)]" />
            <input
              type="text"
              placeholder="Search by store name, slug, owner..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                handleFilter(e.target.value, planFilter, statusFilter);
              }}
              className="w-full ps-9 pe-3 py-2 text-xs rounded-xl border border-[var(--line)] bg-[var(--paper)] text-[var(--text-strong)] focus:outline-none focus:ring-2 focus:ring-[var(--kkgs-pine)]"
            />
          </div>

          <div className="flex items-center gap-2">
            <select
              value={planFilter}
              onChange={(e) => {
                setPlanFilter(e.target.value);
                handleFilter(search, e.target.value, statusFilter);
              }}
              className="px-3 py-2 text-xs rounded-xl border border-[var(--line)] bg-[var(--paper)] text-[var(--text-strong)] font-medium focus:outline-none focus:ring-2 focus:ring-[var(--kkgs-pine)]"
            >
              <option value="ALL">All Plans</option>
              <option value="FREE_TRIAL">Free Trial</option>
              <option value="KARYANA_PRO">Karyana Pro</option>
              <option value="ENTERPRISE">Enterprise</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                handleFilter(search, planFilter, e.target.value);
              }}
              className="px-3 py-2 text-xs rounded-xl border border-[var(--line)] bg-[var(--paper)] text-[var(--text-strong)] font-medium focus:outline-none focus:ring-2 focus:ring-[var(--kkgs-pine)]"
            >
              <option value="ALL">All Statuses</option>
              <option value="ACTIVE">Active Only</option>
              <option value="SUSPENDED">Suspended Only</option>
            </select>
          </div>
        </div>
      </Card>

      {/* Shops Table */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-start text-xs border-collapse">
            <thead className="bg-[var(--paper)] border-b border-[var(--line)]">
              <tr className="text-[var(--text-muted)] text-[11px] font-semibold text-start">
                <th className="py-3 px-4 font-normal">Store Tenant</th>
                <th className="py-3 px-4 font-normal">Owner Identity</th>
                <th className="py-3 px-4 font-normal">Subscription Plan</th>
                <th className="py-3 px-4 font-normal">Health Score</th>
                <th className="py-3 px-4 font-normal">Reminder Delivery</th>
                <th className="py-3 px-4 font-normal">Last Active</th>
                <th className="py-3 px-4 text-end font-normal">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--line)]">
              {shops.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-xs text-[var(--text-muted)]">
                    No matching shops found.
                  </td>
                </tr>
              ) : (
                shops.map((s) => (
                  <tr key={s.id} className="hover:bg-[var(--muted-bg)]/40 transition">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2.5">
                        <div className="h-8 w-8 rounded-xl bg-[var(--kkgs-pine)] text-white font-bold text-xs flex items-center justify-center shrink-0">
                          {s.name.slice(0, 1).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <button
                            type="button"
                            onClick={() => openDrawer(s.id)}
                            className="font-bold text-[var(--text-strong)] hover:text-[var(--kkgs-pine)] hover:underline truncate block text-start"
                          >
                            {s.name}
                          </button>
                          <span className="text-[10px] font-mono text-[var(--text-muted)] block truncate">
                            /{s.slug} · ID: {s.id.slice(0, 8)}
                          </span>
                        </div>
                      </div>
                    </td>

                    <td className="py-3 px-4">
                      <div className="space-y-0.5">
                        <p className="font-semibold text-[var(--text-strong)]">{s.ownerName}</p>
                        <MaskedCell userId={s.ownerId} maskedValue={s.maskedOwnerEmail} type="email" />
                      </div>
                    </td>

                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className="inline-block px-2 py-0.5 rounded font-mono text-[10px] font-bold bg-[var(--paper)] border border-[var(--line)] text-[var(--kkgs-pine)]">
                        {s.planName}
                      </span>
                    </td>

                    <td className="py-3 px-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <div
                          className={`h-2.5 w-2.5 rounded-full ${
                            s.healthScore >= 80
                              ? "bg-[var(--success)]"
                              : s.healthScore >= 50
                              ? "bg-[var(--warning)]"
                              : "bg-[var(--danger)]"
                          }`}
                        />
                        <span className="font-mono font-bold text-xs text-[var(--text-strong)]">
                          {s.healthScore}/100
                        </span>
                      </div>
                    </td>

                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className="font-mono font-semibold text-xs text-[var(--text-strong)]">
                        {s.reminderSuccessRate}%
                      </span>
                    </td>

                    <td className="py-3 px-4 text-[var(--text-muted)] font-mono text-[11px] whitespace-nowrap">
                      {new Date(s.lastActive).toLocaleDateString()}
                    </td>

                    <td className="py-3 px-4 text-end whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => openDrawer(s.id)}
                          className="h-7 px-2 text-[11px]"
                        >
                          Drawer
                        </Button>

                        <Button
                          variant={s.isActive ? "destructive" : "primary"}
                          size="sm"
                          onClick={() => triggerToggleShopStatus(s)}
                          className="h-7 px-2 text-[11px]"
                        >
                          {s.isActive ? "Suspend" : "Activate"}
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Shop Detail Drawer */}
      <Drawer
        open={!!selectedShopId}
        onOpenChange={(open) => !open && setSelectedShopId(null)}
      >
        {drawerLoading || !shopDetails ? (
          <div className="py-12 text-center text-xs text-[var(--text-muted)]">
            Loading tenant diagnostics & support context...
          </div>
        ) : (
          <div className="space-y-6">
            <div className="flex items-start justify-between border-b border-[var(--line)] pb-4">
              <div>
                <h3 className="text-base font-bold text-[var(--text-strong)]">
                  {shopDetails.name}
                </h3>
                <p className="text-xs text-[var(--text-muted)] font-mono">
                  Slug: {shopDetails.slug} · ID: {shopDetails.id}
                </p>
                <div className="flex items-center gap-2 mt-2">
                  <Badge variant="secondary">{shopDetails.subscription.planName}</Badge>
                  {shopDetails.isActive ? (
                    <Badge variant="default">Active Tenant</Badge>
                  ) : (
                    <Badge variant="danger">Suspended</Badge>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedShopId(null)}
                className="p-1 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-strong)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Support Access Grant Section per MASTER 12.3 */}
            <div className="bg-[var(--paper)] p-4 rounded-xl border border-[var(--line)] space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-[var(--text-strong)] uppercase tracking-wider flex items-center gap-1.5">
                  <ShieldAlert className="h-4 w-4 text-[var(--warning)]" />
                  <span>Administrative Support Access</span>
                </h4>
                {shopDetails.supportAccess?.active ? (
                  <span className="text-[10px] font-bold text-[var(--success)] bg-[var(--success-bg)] px-2 py-0.5 rounded-full border border-[var(--success)]/30">
                    Active (Expires: {new Date(shopDetails.supportAccess.expiresAt).toLocaleTimeString()})
                  </span>
                ) : (
                  <span className="text-[10px] text-[var(--text-muted)]">Inactive</span>
                )}
              </div>
              <p className="text-xs text-[var(--text-muted)]">
                Super admins cannot access tenant customer ledgers without an explicit, time-bounded support grant.
              </p>
              {shopDetails.supportAccess?.active ? (
                <Button
                  variant="destructive"
                  size="sm"
                  className="w-full text-xs"
                  onClick={() => triggerRevokeSupportAccess(shopDetails)}
                >
                  Revoke Support Access
                </Button>
              ) : (
                <Button
                  variant="primary"
                  size="sm"
                  className="w-full text-xs"
                  onClick={() => triggerRequestSupportAccess(shopDetails)}
                >
                  Request 60-Minute Support Access
                </Button>
              )}
            </div>

            {/* Usage Metrics */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-[var(--text-strong)] uppercase tracking-wider flex items-center gap-1.5">
                <Activity className="h-3.5 w-3.5 text-[var(--kkgs-pine)]" />
                <span>Tenant Usage Statistics</span>
              </h4>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="p-2.5 rounded-lg bg-[var(--paper)] border border-[var(--line)]">
                  <p className="text-[10px] text-[var(--text-muted)]">Parties / Customers</p>
                  <p className="text-base font-bold font-mono text-[var(--text-strong)]">
                    {shopDetails.counts.parties}
                  </p>
                </div>
                <div className="p-2.5 rounded-lg bg-[var(--paper)] border border-[var(--line)]">
                  <p className="text-[10px] text-[var(--text-muted)]">Ledger Transactions</p>
                  <p className="text-base font-bold font-mono text-[var(--text-strong)]">
                    {shopDetails.counts.transactions}
                  </p>
                </div>
                <div className="p-2.5 rounded-lg bg-[var(--paper)] border border-[var(--line)]">
                  <p className="text-[10px] text-[var(--text-muted)]">Catalog Products</p>
                  <p className="text-base font-bold font-mono text-[var(--text-strong)]">
                    {shopDetails.counts.products}
                  </p>
                </div>
                <div className="p-2.5 rounded-lg bg-[var(--paper)] border border-[var(--line)]">
                  <p className="text-[10px] text-[var(--text-muted)]">Grocery Orders</p>
                  <p className="text-base font-bold font-mono text-[var(--text-strong)]">
                    {shopDetails.counts.orders}
                  </p>
                </div>
              </div>
              <div className="p-2.5 rounded-lg bg-[var(--paper)] border border-[var(--line)] text-xs flex justify-between">
                <span className="text-[var(--text-muted)]">Total Transacted GMV:</span>
                <span className="font-mono font-bold text-[var(--kkgs-pine)]">
                  {formatPaisaToPkr(BigInt(shopDetails.counts.totalVolumePaisa))}
                </span>
              </div>
            </div>

            {/* Plain language health score breakdown */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-[var(--text-strong)] uppercase tracking-wider flex items-center gap-1.5">
                <CheckCircle className="h-3.5 w-3.5 text-[var(--kkgs-pine)]" />
                <span>Health Score Analysis</span>
              </h4>
              <div className="space-y-1">
                <div className="p-2 rounded-lg bg-[var(--paper)] border border-[var(--line)] text-xs">
                  <p className="font-semibold text-[var(--text-strong)]">
                    Tenant status: {shopDetails.isActive ? "Verified & Operational (+10)" : "Suspended (-30)"}
                  </p>
                  <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
                    Evaluated daily based on error logs, overdue debt ratios, and customer dispute resolution speed.
                  </p>
                </div>
              </div>
            </div>

            {/* Staff Members */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-[var(--text-strong)] uppercase tracking-wider">
                Store Staff ({shopDetails.members.length})
              </h4>
              <div className="space-y-1">
                {shopDetails.members.map((m: any) => (
                  <div key={m.id} className="p-2 rounded-lg bg-[var(--paper)] border border-[var(--line)] text-xs flex justify-between">
                    <div>
                      <p className="font-semibold text-[var(--text-strong)]">{m.name}</p>
                      <p className="text-[10px] font-mono text-[var(--text-muted)]">{m.maskedEmail}</p>
                    </div>
                    <Badge variant="secondary" className="text-[10px] self-center">
                      {m.role}
                    </Badge>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </Drawer>

      {/* Mandatory Reason Dialog */}
      <ReasonDialog
        open={dialogConfig.open}
        onOpenChange={(open) => setDialogConfig((prev) => ({ ...prev, open }))}
        title={dialogConfig.title}
        titleUrdu={dialogConfig.titleUrdu}
        description={dialogConfig.description}
        variant={dialogConfig.variant}
        confirmLabel={dialogConfig.confirmLabel}
        onConfirm={dialogConfig.onConfirm}
      />
    </div>
  );
}
