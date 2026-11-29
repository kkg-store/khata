"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import {
  ArrowDownLeft,
  ArrowUpRight,
  ChevronRight,
  Mic,
  Plus,
  Wallet,
  Landmark,
  TrendingUp,
} from "lucide-react";
import type { DashboardData, DebtorItem } from "@/lib/ledger/dashboard-selector";
import { HeroBalanceCard } from "@/components/dashboard/HeroBalanceCard";
import { StatTile } from "@/components/dashboard/StatTile";
import { DebtorRow } from "@/components/dashboard/DebtorRow";
import { TodayCard } from "@/components/dashboard/TodayCard";
import { ActivityTable } from "@/components/dashboard/ActivityTable";
import { AlertsStrip } from "@/components/dashboard/AlertsStrip";
import { OnboardingChecklist } from "@/components/dashboard/OnboardingChecklist";
import { QuickEntrySheet } from "@/components/layout/QuickEntrySheet";

export function HomeDashboardClient({ data }: { data: DashboardData }) {
  const [quickEntryOpen, setQuickEntryOpen] = useState(false);
  const [quickEntryType, setQuickEntryType] = useState<"UDHAAR_GIVEN" | "PAYMENT_RECEIVED" | "EXPENSE">("UDHAAR_GIVEN");
  const [selectedPartyId, setSelectedPartyId] = useState<string | undefined>(undefined);

  const handleOpenQuickEntry = (
    type: "UDHAAR_GIVEN" | "PAYMENT_RECEIVED" | "EXPENSE" = "UDHAAR_GIVEN",
    partyId?: string
  ) => {
    setQuickEntryType(type);
    setSelectedPartyId(partyId);
    setQuickEntryOpen(true);
  };

  const receivableRupees = Number(BigInt(data.keyMetrics.totalReceivablePaisa || "0") / 100n);
  const payableRupees = Number(BigInt(data.keyMetrics.totalPayablePaisa || "0") / 100n);
  const cashInDrawerRupees = Number(BigInt(data.keyMetrics.cashInDrawerPaisa || "0") / 100n);
  const todayRecoveryRupees = Number(BigInt(data.keyMetrics.todayRecoveryPaisa || "0") / 100n);

  const cashInRupees = Number(BigInt(data.todaySummary.cashInPaisa || "0") / 100n);
  const cashOutRupees = Number(BigInt(data.todaySummary.cashOutPaisa || "0") / 100n);
  const netRupees = Number(BigInt(data.todaySummary.netPaisa || "0") / 100n);

  return (
    <div className="mx-auto max-w-[1200px] space-y-6 pb-12">
      {/* Row 0: Header & Quick Actions */}
      <motion.div
        initial={{ opacity: 0, y: -6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
      >
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight text-[var(--slate-900)]">
            Assalam-o-Alaikum, {data.ownerName || "Merchant"}
          </h1>
          <p className="text-xs text-[var(--slate-500)] mt-0.5">
            {data.todayDateFormatted} • {data.shopName}
          </p>
        </div>

        {/* Quick Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          {/* New Entry Primary */}
          <button
            type="button"
            onClick={() => handleOpenQuickEntry("UDHAAR_GIVEN")}
            className="ledger-btn-primary flex items-center gap-1.5 text-xs shadow-sm hover:scale-[1.01] active:scale-[0.98]"
          >
            <Plus className="h-4 w-4" />
            <span>New Entry</span>
          </button>

          {/* Udhaar Diya (Debit) */}
          <button
            type="button"
            onClick={() => handleOpenQuickEntry("UDHAAR_GIVEN")}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[var(--rose-200)] bg-[var(--cream-50)] px-3 py-1.5 text-xs font-semibold text-[var(--rose-600)] shadow-xs transition hover:bg-[var(--rose-100)] active:scale-[0.98]"
          >
            <ArrowUpRight className="h-4 w-4" />
            <span>Udhaar Diya</span>
          </button>

          {/* Paise Mile (Credit) */}
          <button
            type="button"
            onClick={() => handleOpenQuickEntry("PAYMENT_RECEIVED")}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[var(--green-200)] bg-[var(--cream-50)] px-3 py-1.5 text-xs font-semibold text-[var(--green-700)] shadow-xs transition hover:bg-[var(--green-100)] active:scale-[0.98]"
          >
            <ArrowDownLeft className="h-4 w-4" />
            <span>Paise Mile</span>
          </button>

          {/* Expense */}
          <button
            type="button"
            onClick={() => handleOpenQuickEntry("EXPENSE")}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[var(--sky-200)] bg-[var(--cream-50)] px-3 py-1.5 text-xs font-semibold text-[var(--slate-700)] shadow-xs transition hover:bg-[var(--sky-100)] active:scale-[0.98]"
          >
            <Wallet className="h-4 w-4 text-[var(--slate-500)]" />
            <span>Expense</span>
          </button>

          {/* Voice Entry */}
          <button
            type="button"
            onClick={() => handleOpenQuickEntry("UDHAAR_GIVEN")}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[var(--sky-200)] bg-[var(--cream-50)] px-3 py-1.5 text-xs font-semibold text-[var(--blue-600)] shadow-xs transition hover:bg-[var(--sky-100)] active:scale-[0.98]"
            title="Voice Ledger Entry"
          >
            <Mic className="h-4 w-4" />
            <span className="hidden sm:inline">Voice</span>
          </button>
        </div>
      </motion.div>

      {/* Onboarding Checklist for new shops */}
      {data.isOnboarding && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <OnboardingChecklist progress={data.onboardingProgress} />
        </motion.div>
      )}

      {/* Row 1: Hero Lena Hai (7 cols) + 3 Stat Tiles (5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7">
          <HeroBalanceCard
            amountPaisa={data.keyMetrics.totalReceivablePaisa}
            amountRupees={receivableRupees}
            changeText={data.keyMetrics.receivableChangeVsLastWeek.diffPkrFormatted}
            isPositiveChange={!data.keyMetrics.receivableChangeVsLastWeek.isIncrease}
            sparkline={data.keyMetrics.sparkline}
          />
        </div>

        <div className="lg:col-span-5 flex flex-col justify-between gap-3">
          {/* Tile 1: Dena Hai */}
          <StatTile
            label="Dena Hai (Payable)"
            labelUrdu="دینا ہے"
            amountRupees={payableRupees}
            icon={Landmark}
            deltaText="to suppliers & advance"
            isPositiveDelta={false}
            deltaGood={false}
          />

          {/* Tile 2: Cash in Drawer */}
          <StatTile
            label="Cash in Drawer"
            labelUrdu="روکڑ / دراز"
            amountRupees={cashInDrawerRupees}
            icon={Wallet}
            deltaText="reconciled balance"
            isPositiveDelta={true}
            deltaGood={true}
          />

          {/* Tile 3: Today's Recovery */}
          <StatTile
            label="Today's Recovery"
            labelUrdu="آج کی وصولی"
            amountRupees={todayRecoveryRupees}
            icon={TrendingUp}
            deltaText="received today"
            isPositiveDelta={true}
            deltaGood={true}
          />
        </div>
      </div>

      {/* Row 2: Who Owes You (7 cols) + Today's Cash Flow & Follow-ups (5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left 7 cols: Who Owes You */}
        <div className="lg:col-span-7 rounded-2xl border border-[var(--sky-200)] bg-[var(--cream-50)] p-5 shadow-sm">
          <div className="flex items-center justify-between border-b border-[var(--sky-200)] pb-4">
            <div>
              <h2 className="font-serif text-base font-bold text-[var(--slate-900)]">
                Who Owes You Today
              </h2>
              <p className="text-xs text-[var(--slate-500)]">
                Ranked by overdue urgency score (balance × days overdue)
              </p>
            </div>
            <Link
              href="/parties"
              className="text-xs font-semibold text-[var(--blue-600)] hover:underline flex items-center gap-1"
            >
              <span>View all</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="divide-y divide-[var(--sky-200)] mt-2">
            {data.whoOwesYou && data.whoOwesYou.length > 0 ? (
              data.whoOwesYou.map((debtor) => (
                <DebtorRow
                  key={debtor.id}
                  debtor={debtor}
                  onAddPayment={(d: DebtorItem) => handleOpenQuickEntry("PAYMENT_RECEIVED", d.id)}
                />
              ))
            ) : (
              <div className="py-8 text-center text-xs text-[var(--slate-500)]">
                All customer accounts are clear. Zero outstanding balances.
              </div>
            )}
          </div>
        </div>

        {/* Right 5 cols: Today's Cash Summary & Follow-ups */}
        <div className="lg:col-span-5">
          <TodayCard
            cashInRupees={cashInRupees}
            cashOutRupees={cashOutRupees}
            netRupees={netRupees}
            inflowPercent={data.todaySummary.inflowPercent}
            initialFollowUps={data.followUpsDueToday}
          />
        </div>
      </div>

      {/* Row 3: Recent Activity (Dense Table) */}
      <div>
        <ActivityTable
          activities={data.recentActivity}
          onOpenQuickEntry={() => handleOpenQuickEntry("UDHAAR_GIVEN")}
        />
      </div>

      {/* Row 4: Horizontal Alerts Strip */}
      <div>
        <AlertsStrip alerts={data.alerts} />
      </div>

      {/* Quick Entry Drawer / Modal */}
      <QuickEntrySheet
        isOpen={quickEntryOpen}
        onClose={() => setQuickEntryOpen(false)}
        defaultMode={quickEntryType}
        initialPartyId={selectedPartyId}
      />
    </div>
  );
}
