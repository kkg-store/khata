"use client";

import React, { useState } from "react";
import {
  Flag,
  RotateCcw,
  CheckCircle,
  XCircle,
  Sliders,
  DollarSign,
  CreditCard,
  Building,
  Layers,
  Edit2,
  Check,
  X,
  ExternalLink,
} from "lucide-react";
import { AdminHeader } from "@/features/admin/shared/AdminHeader";
import { ReasonDialog } from "@/features/admin/shared/ReasonDialog";
import { Dialog } from "@/components/ui/Dialog";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { formatPaisaToPkr } from "@/lib/money";
import {
  getAdminFeatureFlagsAction,
  updateFeatureFlagRolloutAction,
  saveShopFlagOverrideAction,
  rollbackFeatureFlagAction,
  getAdminSubscriptionsAction,
  updatePlanAction,
  getPaymentSubmissionsAction,
  reviewPaymentSubmissionAction,
} from "@/app/actions/admin";

export interface AdminFlagsClientProps {
  initialFlags: Array<{
    id: string;
    key: string;
    description: string;
    isGlobalEnabled: boolean;
    rolloutPercent: number;
    shopOverridesCount: number;
    shopOverrides: Record<string, any>;
    updatedAt: string;
  }>;
  initialPlans: {
    plans: Array<{
      id: string;
      code: string;
      name: string;
      priceMonthlyPaisa: string;
      maxParties: number;
      maxTransactionsPerMonth: number;
      isActive: boolean;
    }>;
    subscriptions: Array<any>;
  };
  initialPayments: Array<{
    id: string;
    shopId: string;
    partyId: string;
    amountPaisa: string;
    paymentMethod: string;
    transactionRef: string;
    screenshotUrl: string | null;
    note: string | null;
    status: string;
    createdAt: string;
  }>;
}

export function AdminFlagsClient({
  initialFlags,
  initialPlans,
  initialPayments,
}: AdminFlagsClientProps) {
  const [flags, setFlags] = useState(initialFlags);
  const [plans, setPlans] = useState(initialPlans.plans);
  const [payments, setPayments] = useState(initialPayments);
  const [activeTab, setActiveTab] = useState<"FLAGS" | "PLANS" | "PAYMENTS">("FLAGS");

  // Plan editor modal state
  const [editingPlan, setEditingPlan] = useState<any | null>(null);
  const [planName, setPlanName] = useState("");
  const [planPricePaisa, setPlanPricePaisa] = useState("");
  const [planParties, setPlanParties] = useState(100);
  const [planTxMonth, setPlanTxMonth] = useState(1000);
  const [planReason, setPlanReason] = useState("");
  const [savingPlan, setSavingPlan] = useState(false);

  // Shop override modal state
  const [overrideModalFlag, setOverrideModalFlag] = useState<string | null>(null);
  const [overrideShopSlug, setOverrideShopSlug] = useState("");
  const [overrideEnabled, setOverrideEnabled] = useState(true);
  const [overrideReason, setOverrideReason] = useState("");
  const [savingOverride, setSavingOverride] = useState(false);

  // Mandatory Reason Dialog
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
    variant: "destructive",
    confirmLabel: "",
    onConfirm: async () => {},
  });

  const refreshAll = async () => {
    const [freshFlags, freshPlans, freshPayments] = await Promise.all([
      getAdminFeatureFlagsAction(),
      getAdminSubscriptionsAction(),
      getPaymentSubmissionsAction(),
    ]);
    setFlags(freshFlags);
    setPlans(freshPlans.plans);
    setPayments(freshPayments);
  };

  const handleRolloutChange = (key: string, percent: number) => {
    setDialogConfig({
      open: true,
      title: `Update Canary Rollout: ${key} to ${percent}%`,
      titleUrdu: "رول آؤٹ فیصد تبدیل کریں",
      description: `Adjusts the percentage canary rollout for this capability. Will be enabled for ${percent}% of tenant instances.`,
      variant: "primary",
      confirmLabel: `Set to ${percent}%`,
      onConfirm: async (reason: string) => {
        await updateFeatureFlagRolloutAction({ key, percentage: percent, reason });
        await refreshAll();
      },
    });
  };

  const handleInstantRollback = (key: string) => {
    setDialogConfig({
      open: true,
      title: `EMERGENCY 1-CLICK ROLLBACK: ${key}`,
      titleUrdu: "فلیگ فوری طور پر واپس لیں",
      description: "Instantly terminates canary rollout, drops global percentage to 0%, and disables feature across all stores.",
      variant: "destructive",
      confirmLabel: "Rollback to 0%",
      onConfirm: async (reason: string) => {
        await rollbackFeatureFlagAction({ key, reason });
        await refreshAll();
      },
    });
  };

  const openPlanEditor = (p: any) => {
    setEditingPlan(p);
    setPlanName(p.name);
    setPlanPricePaisa(p.priceMonthlyPaisa);
    setPlanParties(p.maxParties);
    setPlanTxMonth(p.maxTransactionsPerMonth);
    setPlanReason("");
  };

  const handleSavePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPlan || planReason.trim().length < 10) return;
    setSavingPlan(true);
    try {
      await updatePlanAction({
        code: editingPlan.code,
        name: planName.trim(),
        priceMonthlyPaisa: planPricePaisa,
        maxParties: Number(planParties),
        maxTransactionsPerMonth: Number(planTxMonth),
        reason: planReason.trim(),
      });
      setEditingPlan(null);
      await refreshAll();
    } finally {
      setSavingPlan(false);
    }
  };

  const handleSaveShopOverride = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!overrideModalFlag || !overrideShopSlug || overrideReason.trim().length < 10) return;
    setSavingOverride(true);
    try {
      await saveShopFlagOverrideAction({
        key: overrideModalFlag,
        shopSlug: overrideShopSlug.trim(),
        enabled: overrideEnabled,
        reason: overrideReason.trim(),
      });
      setOverrideModalFlag(null);
      setOverrideShopSlug("");
      setOverrideReason("");
      await refreshAll();
    } finally {
      setSavingOverride(false);
    }
  };

  const triggerReviewPayment = (submissionId: string, status: "APPROVED" | "REJECTED") => {
    setDialogConfig({
      open: true,
      title: `${status} Bank Payment Submission`,
      titleUrdu: status === "APPROVED" ? "ادائیگی منظور کریں" : "ادائیگی مسترد کریں",
      description: status === "APPROVED"
        ? "Approving this deposit will credit the customer/tenant ledger and verify receipt."
        : "Rejecting this submission will flag it with reason and notify the merchant.",
      variant: status === "APPROVED" ? "primary" : "destructive",
      confirmLabel: `${status} Payment`,
      onConfirm: async (reason: string) => {
        await reviewPaymentSubmissionAction({
          submissionId,
          status,
          rejectionReason: status === "REJECTED" ? reason : undefined,
          reason,
        });
        await refreshAll();
      },
    });
  };

  return (
    <div className="space-y-6">
      <AdminHeader
        title="Feature Flags & Subscription Plans"
        titleUrdu="فیچر فلیگز اور سبسکرپشن"
        description="Canary percentage rollouts (5%, 25%, 100%), 1-click rollback, subscription tier limits editor, and manual bank payment approval queue."
        descriptionUrdu="نئے فیچرز کا رول آؤٹ، دکانوں کے فلیگ اوور رائڈز اور پلان پرائسنگ۔"
        icon={Flag}
        badge={`${flags.length} Flags Registered`}
      />

      {/* Tabs navigation */}
      <div className="flex border-b border-[var(--line)] gap-2 text-xs font-semibold">
        <button
          type="button"
          onClick={() => setActiveTab("FLAGS")}
          className={`pb-3 px-3 transition border-b-2 flex items-center gap-1.5 ${
            activeTab === "FLAGS"
              ? "border-[var(--kkgs-pine)] text-[var(--kkgs-pine)] font-bold"
              : "border-transparent text-[var(--text-muted)] hover:text-[var(--text-strong)]"
          }`}
        >
          <Flag className="h-4 w-4" />
          <span>Feature Flags & Canary</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("PLANS")}
          className={`pb-3 px-3 transition border-b-2 flex items-center gap-1.5 ${
            activeTab === "PLANS"
              ? "border-[var(--kkgs-pine)] text-[var(--kkgs-pine)] font-bold"
              : "border-transparent text-[var(--text-muted)] hover:text-[var(--text-strong)]"
          }`}
        >
          <Layers className="h-4 w-4" />
          <span>Plans & Tenant Limits</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("PAYMENTS")}
          className={`pb-3 px-3 transition border-b-2 flex items-center gap-1.5 ${
            activeTab === "PAYMENTS"
              ? "border-[var(--kkgs-pine)] text-[var(--kkgs-pine)] font-bold"
              : "border-transparent text-[var(--text-muted)] hover:text-[var(--text-strong)]"
          }`}
        >
          <CreditCard className="h-4 w-4" />
          <span>Payment Approvals ({payments.filter((p) => p.status === "PENDING").length})</span>
        </button>
      </div>

      {/* TAB 1: FEATURE FLAGS */}
      {activeTab === "FLAGS" && (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-start text-xs border-collapse">
              <thead className="bg-[var(--paper)] border-b border-[var(--line)]">
                <tr className="text-[var(--text-muted)] text-[11px] font-semibold text-start">
                  <th className="py-3 px-4 font-normal">Feature Key</th>
                  <th className="py-3 px-4 font-normal">Description</th>
                  <th className="py-3 px-4 font-normal">Canary Rollout</th>
                  <th className="py-3 px-4 font-normal">Tenant Overrides</th>
                  <th className="py-3 px-4 text-end font-normal">Safety Controls</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--line)]">
                {flags.map((flag) => (
                  <tr key={flag.id} className="hover:bg-[var(--muted-bg)]/40 transition">
                    <td className="py-3 px-4 font-mono font-bold text-[var(--text-strong)]">
                      {flag.key}
                    </td>

                    <td className="py-3 px-4 text-[var(--text-muted)] max-w-xs">
                      {flag.description}
                    </td>

                    <td className="py-3 px-4 whitespace-nowrap">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono font-bold text-xs text-[var(--kkgs-pine)] w-10">
                          {flag.rolloutPercent}%
                        </span>
                        <div className="inline-flex rounded-lg border border-[var(--line)] bg-[var(--paper)] p-0.5 text-[10px]">
                          {[0, 5, 25, 100].map((pct) => (
                            <button
                              key={pct}
                              type="button"
                              onClick={() => handleRolloutChange(flag.key, pct)}
                              className={`px-2 py-0.5 rounded font-mono transition ${
                                flag.rolloutPercent === pct
                                  ? "bg-[var(--kkgs-pine)] text-white font-bold"
                                  : "text-[var(--text-muted)] hover:text-[var(--text-strong)]"
                              }`}
                            >
                              {pct}%
                            </button>
                          ))}
                        </div>
                      </div>
                    </td>

                    <td className="py-3 px-4 whitespace-nowrap">
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => setOverrideModalFlag(flag.key)}
                        className="h-7 px-2 text-[11px]"
                      >
                        Overrides ({flag.shopOverridesCount})
                      </Button>
                    </td>

                    <td className="py-3 px-4 text-end whitespace-nowrap">
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => handleInstantRollback(flag.key)}
                        disabled={flag.rolloutPercent === 0}
                        className="h-7 px-2 text-[11px] gap-1"
                      >
                        <RotateCcw className="h-3 w-3" />
                        <span>Instant Rollback</span>
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* TAB 2: PLANS & LIMITS */}
      {activeTab === "PLANS" && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {plans.map((p) => (
            <Card key={p.code} className="p-5 flex flex-col justify-between space-y-4">
              <div>
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-base text-[var(--text-strong)]">{p.name}</h3>
                  <Badge variant="secondary" className="font-mono text-[10px]">
                    {p.code}
                  </Badge>
                </div>
                <p className="text-xl font-bold font-mono text-[var(--kkgs-pine)] mt-2">
                  {formatPaisaToPkr(BigInt(p.priceMonthlyPaisa))}
                  <span className="text-xs font-normal text-[var(--text-muted)]">/month</span>
                </p>
                <div className="space-y-2 mt-4 pt-4 border-t border-[var(--line)] text-xs">
                  <div className="flex justify-between">
                    <span className="text-[var(--text-muted)]">Customer/Party Limit:</span>
                    <span className="font-mono font-bold text-[var(--text-strong)]">
                      {p.maxParties.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[var(--text-muted)]">Tx Volume / Month:</span>
                    <span className="font-mono font-bold text-[var(--text-strong)]">
                      {p.maxTransactionsPerMonth.toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>

              <Button
                variant="secondary"
                size="sm"
                onClick={() => openPlanEditor(p)}
                className="w-full text-xs gap-1.5"
              >
                <Edit2 className="h-3.5 w-3.5" />
                <span>Edit Pricing & Quotas</span>
              </Button>
            </Card>
          ))}
        </div>
      )}

      {/* TAB 3: PAYMENT APPROVAL QUEUE */}
      {activeTab === "PAYMENTS" && (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-start text-xs border-collapse">
              <thead className="bg-[var(--paper)] border-b border-[var(--line)]">
                <tr className="text-[var(--text-muted)] text-[11px] font-semibold text-start">
                  <th className="py-3 px-4 font-normal">Transaction Ref</th>
                  <th className="py-3 px-4 font-normal">Method</th>
                  <th className="py-3 px-4 font-normal">Amount</th>
                  <th className="py-3 px-4 font-normal">Status</th>
                  <th className="py-3 px-4 font-normal">Submitted Date</th>
                  <th className="py-3 px-4 text-end font-normal">Review Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--line)]">
                {payments.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-xs text-[var(--text-muted)]">
                      No customer deposit receipts waiting in verification queue.
                    </td>
                  </tr>
                ) : (
                  payments.map((p) => (
                    <tr key={p.id} className="hover:bg-[var(--muted-bg)]/40 transition">
                      <td className="py-3 px-4 font-mono font-bold text-[var(--text-strong)]">
                        {p.transactionRef}
                      </td>

                      <td className="py-3 px-4 font-semibold text-[var(--text-strong)]">
                        {p.paymentMethod}
                      </td>

                      <td className="py-3 px-4 font-mono font-bold text-[var(--kkgs-pine)]">
                        {formatPaisaToPkr(BigInt(p.amountPaisa))}
                      </td>

                      <td className="py-3 px-4 whitespace-nowrap">
                        <Badge
                          variant={
                            p.status === "APPROVED"
                              ? "default"
                              : p.status === "REJECTED"
                              ? "danger"
                              : "secondary"
                          }
                          className="text-[10px]"
                        >
                          {p.status}
                        </Badge>
                      </td>

                      <td className="py-3 px-4 font-mono text-[11px] text-[var(--text-muted)]">
                        {new Date(p.createdAt).toLocaleString()}
                      </td>

                      <td className="py-3 px-4 text-end whitespace-nowrap">
                        {p.status === "PENDING" ? (
                          <div className="inline-flex items-center gap-1.5">
                            <Button
                              variant="primary"
                              size="sm"
                              onClick={() => triggerReviewPayment(p.id, "APPROVED")}
                              className="h-7 px-2 text-[11px] gap-1"
                            >
                              <Check className="h-3 w-3" />
                              <span>Approve</span>
                            </Button>
                            <Button
                              variant="destructive"
                              size="sm"
                              onClick={() => triggerReviewPayment(p.id, "REJECTED")}
                              className="h-7 px-2 text-[11px] gap-1"
                            >
                              <X className="h-3 w-3" />
                              <span>Reject</span>
                            </Button>
                          </div>
                        ) : (
                          <span className="text-[10px] font-mono text-[var(--text-muted)]">
                            Settled
                          </span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Plan Editor Modal */}
      <Dialog open={!!editingPlan} onOpenChange={(open) => !open && setEditingPlan(null)}>
        {editingPlan && (
          <form onSubmit={handleSavePlan} className="space-y-4">
            <div className="border-b border-[var(--line)] pb-3">
              <h3 className="text-base font-bold text-[var(--text-strong)]">
                Update Plan: {editingPlan.code}
              </h3>
              <p className="text-xs text-[var(--text-muted)]">
                Modifies monthly billing price in Paisa and quota limits.
              </p>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-[var(--text-strong)] mb-1">
                  Plan Display Name *
                </label>
                <input
                  type="text"
                  value={planName}
                  onChange={(e) => setPlanName(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-[var(--line)] bg-[var(--paper)] text-[var(--text-strong)]"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[var(--text-strong)] mb-1">
                  Monthly Price in Paisa (e.g. 150000 = Rs. 1,500) *
                </label>
                <input
                  type="text"
                  value={planPricePaisa}
                  onChange={(e) => setPlanPricePaisa(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-[var(--line)] bg-[var(--paper)] text-[var(--text-strong)] font-mono"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[var(--text-strong)] mb-1">
                    Max Parties *
                  </label>
                  <input
                    type="number"
                    value={planParties}
                    onChange={(e) => setPlanParties(Number(e.target.value))}
                    className="w-full px-3 py-1.5 text-xs rounded-lg border border-[var(--line)] bg-[var(--paper)] text-[var(--text-strong)] font-mono"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[var(--text-strong)] mb-1">
                    Monthly Transactions *
                  </label>
                  <input
                    type="number"
                    value={planTxMonth}
                    onChange={(e) => setPlanTxMonth(Number(e.target.value))}
                    className="w-full px-3 py-1.5 text-xs rounded-lg border border-[var(--line)] bg-[var(--paper)] text-[var(--text-strong)] font-mono"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[var(--text-strong)] mb-1">
                  Administrative Reason (Mandatory / لازمی وجہ) *
                </label>
                <input
                  type="text"
                  value={planReason}
                  onChange={(e) => setPlanReason(e.target.value)}
                  placeholder="Commercial review adjustment Q1"
                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-[var(--line)] bg-[var(--paper)] text-[var(--text-strong)]"
                  required
                />
                <span className="text-[10px] text-[var(--text-muted)] mt-0.5 block">
                  {planReason.trim().length}/10 min characters
                </span>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-[var(--line)]">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => setEditingPlan(null)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                size="sm"
                disabled={!planName || !planPricePaisa || planReason.trim().length < 10 || savingPlan}
                isLoading={savingPlan}
              >
                Save Plan Changes
              </Button>
            </div>
          </form>
        )}
      </Dialog>

      {/* Shop Override Modal */}
      <Dialog
        open={!!overrideModalFlag}
        onOpenChange={(open) => !open && setOverrideModalFlag(null)}
      >
        {overrideModalFlag && (
          <form onSubmit={handleSaveShopOverride} className="space-y-4">
            <div className="border-b border-[var(--line)] pb-3">
              <h3 className="text-base font-bold text-[var(--text-strong)]">
                Tenant Override: {overrideModalFlag}
              </h3>
              <p className="text-xs text-[var(--text-muted)]">
                Configure explicit feature enablement or disablement for a specific shop tenant slug.
              </p>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-[var(--text-strong)] mb-1">
                  Shop Slug (e.g. kamran-karyana) *
                </label>
                <input
                  type="text"
                  value={overrideShopSlug}
                  onChange={(e) => setOverrideShopSlug(e.target.value)}
                  placeholder="shop-slug"
                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-[var(--line)] bg-[var(--paper)] text-[var(--text-strong)] font-mono"
                  required
                />
              </div>

              <div className="flex items-center gap-2 p-2.5 rounded-lg bg-[var(--paper)] border border-[var(--line)]">
                <input
                  type="checkbox"
                  id="flag-enable-check"
                  checked={overrideEnabled}
                  onChange={(e) => setOverrideEnabled(e.target.checked)}
                  className="h-4 w-4 text-[var(--kkgs-pine)] rounded border-[var(--line)]"
                />
                <label htmlFor="flag-enable-check" className="text-xs text-[var(--text-strong)] select-none">
                  Enable capability for this tenant
                </label>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[var(--text-strong)] mb-1">
                  Administrative Reason (Mandatory / لازمی وجہ) *
                </label>
                <input
                  type="text"
                  value={overrideReason}
                  onChange={(e) => setOverrideReason(e.target.value)}
                  placeholder="Beta tester enrollment requested by shopkeeper"
                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-[var(--line)] bg-[var(--paper)] text-[var(--text-strong)]"
                  required
                />
                <span className="text-[10px] text-[var(--text-muted)] mt-0.5 block">
                  {overrideReason.trim().length}/10 min characters
                </span>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-[var(--line)]">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => setOverrideModalFlag(null)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                size="sm"
                disabled={!overrideShopSlug || overrideReason.trim().length < 10 || savingOverride}
                isLoading={savingOverride}
              >
                Save Override
              </Button>
            </div>
          </form>
        )}
      </Dialog>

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
