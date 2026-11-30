"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Plus,
  ArrowUpRight,
  ArrowDownLeft,
  Receipt,
  Mic,
  Phone,
  MessageCircle,
  Clock,
  CheckCircle,
  ExternalLink,
  ChevronRight,
  Send,
  AlertCircle,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { HeroBalanceCard } from "@/components/ui/HeroBalanceCard";
import { StatTile } from "@/components/ui/StatTile";
import { Money } from "@/components/ui/Money";
import { PixelSprite } from "@/components/art/PixelSprite";
import { QuickEntrySheet } from "@/components/features/quick-entry";
import type {
  OwnerHomeSummaryDto,
  WhoOwesYouItemDto,
  FollowUpItemDto,
} from "@/server/queries/home";

export interface OwnerHomeViewProps {
  summary: OwnerHomeSummaryDto;
  whoOwesYou: WhoOwesYouItemDto[];
  followUps: FollowUpItemDto[];
  recentTransactions: Array<{
    id: string;
    partyId: string;
    partyName: string;
    partyKhataNumber: string;
    type: string;
    amountPaisa: string;
    formattedAmount: string;
    itemNote: string | null;
    paymentMethod: string;
    transactionDate: string;
    receipts?: Array<{ id: string; number: string }>;
  }>;
  shopName: string;
  ownerName: string;
  todayDateFormatted: string;
}

export function OwnerHomeView({
  summary,
  whoOwesYou,
  followUps: initialFollowUps,
  recentTransactions,
  shopName,
  ownerName,
  todayDateFormatted,
}: OwnerHomeViewProps) {
  const [quickEntryOpen, setQuickEntryOpen] = useState(false);
  const [quickEntryMode, setQuickEntryMode] = useState<"UDHAAR_GIVEN" | "PAYMENT_RECEIVED" | "EXPENSE">("UDHAAR_GIVEN");
  const [selectedPartyId, setSelectedPartyId] = useState<string | undefined>(undefined);
  const [followUps, setFollowUps] = useState(initialFollowUps);
  const [checklistDismissed, setChecklistDismissed] = useState(false);

  const handleOpenQuickEntry = (
    mode: "UDHAAR_GIVEN" | "PAYMENT_RECEIVED" | "EXPENSE" = "UDHAAR_GIVEN",
    partyId?: string
  ) => {
    setQuickEntryMode(mode);
    setSelectedPartyId(partyId);
    setQuickEntryOpen(true);
  };

  const handleToggleFollowUp = (id: string) => {
    setFollowUps((prev) =>
      prev.map((f) => (f.id === id ? { ...f, isCompleted: !f.isCompleted } : f))
    );
  };

  const totalReceivableNum = Number(BigInt(summary.totalReceivablePaisa || "0"));
  const totalPayableNum = Number(BigInt(summary.totalPayablePaisa || "0"));
  const cashInHandNum = Number(BigInt(summary.cashInHandPaisa || "0"));
  const todayRecoveryNum = Number(BigInt(summary.todayRecoveryPaisa || "0"));
  const todaySalesNum = Number(BigInt(summary.todaySalesPaisa || "0"));
  const todayUdhaarNum = Number(BigInt(summary.todayUdhaarPaisa || "0"));

  // Cash flow bar calculations
  const totalFlow = todayRecoveryNum + todayUdhaarNum || 1;
  const inflowPercent = Math.min(100, Math.round((todayRecoveryNum / totalFlow) * 100));

  const hasData = totalReceivableNum > 0 || recentTransactions.length > 0;

  return (
    <div className="mx-auto max-w-[1240px] space-y-6 pb-16">
      {/* 1. Header: Greeting & Date/Shop */}
      <div className="flex flex-col gap-1">
        <h1 className="font-display font-bold text-2xl sm:text-[28px] tracking-tight text-[var(--kkgs-pine)] truncate">
          Assalam-o-Alaikum, {ownerName || "Shopkeeper"}
        </h1>
        <p className="text-xs text-[var(--kkgs-slate)] flex items-center gap-2">
          <span>{todayDateFormatted}</span>
          <span>•</span>
          <span className="font-semibold text-[var(--kkgs-pine)]">{shopName}</span>
        </p>
      </div>

      {/* 2. Quick Actions Row (Never wraps or clips, horizontal scroll on mobile) */}
      <div className="overflow-x-auto pb-1 -mx-4 px-4 sm:mx-0 sm:px-0">
        <div className="flex items-center gap-2.5 min-w-max">
          {/* New Entry Primary */}
          <Button
            variant="primary"
            size="md"
            onClick={() => handleOpenQuickEntry("UDHAAR_GIVEN")}
            leftIcon={<Plus className="h-4 w-4" />}
            className="shadow-sm"
          >
            New entry (نیا اندراج)
          </Button>

          {/* Udhaar diya */}
          <button
            type="button"
            onClick={() => handleOpenQuickEntry("UDHAAR_GIVEN")}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[10px] text-xs font-bold border border-[var(--danger)]/30 bg-rose-50 text-[var(--danger)] hover:bg-rose-100 transition min-h-[40px] select-none"
          >
            <ArrowUpRight className="h-4 w-4" />
            <span>Udhaar diya (ادھار دیا)</span>
          </button>

          {/* Paise mile */}
          <button
            type="button"
            onClick={() => handleOpenQuickEntry("PAYMENT_RECEIVED")}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[10px] text-xs font-bold border border-[var(--success)]/30 bg-emerald-50 text-[var(--success)] hover:bg-emerald-100 transition min-h-[40px] select-none"
          >
            <ArrowDownLeft className="h-4 w-4" />
            <span>Paise mile (پیسے ملے)</span>
          </button>

          {/* Expense */}
          <button
            type="button"
            onClick={() => handleOpenQuickEntry("EXPENSE")}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[10px] text-xs font-bold border border-[var(--line-strong)] bg-white text-[var(--kkgs-pine)] hover:bg-[var(--paper)] transition min-h-[40px] select-none"
          >
            <Receipt className="h-4 w-4 text-[var(--kkgs-slate)]" />
            <span>Expense (خرچ)</span>
          </button>

          {/* Voice entry */}
          <button
            type="button"
            onClick={() => handleOpenQuickEntry("UDHAAR_GIVEN")}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[10px] text-xs font-bold border border-[var(--line-strong)] bg-white text-[var(--kkgs-pine)] hover:bg-[var(--paper)] transition min-h-[40px] select-none"
            title="Voice input"
          >
            <Mic className="h-4 w-4 text-[var(--kkgs-pine)]" />
            <span>Voice (بول کر لکھیں)</span>
          </button>
        </div>
      </div>

      {/* 3. Onboarding Checklist (for new shops or incomplete steps) */}
      {!checklistDismissed && !summary.onboardingChecklist.isComplete && (
        <div className="rounded-[16px] border border-[var(--line-strong)] bg-white p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="p-1.5 bg-amber-50 rounded-[8px] text-amber-700">
                <Sparkles className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-display font-bold text-sm text-[var(--kkgs-pine)]">
                  Welcome Checklist (شروع کرنے کے 5 مراحل)
                </h3>
                <p className="text-xs text-[var(--kkgs-slate)]">
                  {summary.onboardingChecklist.completedSteps} of {summary.onboardingChecklist.totalSteps} steps completed. Unlock the Kirana badge!
                </p>
              </div>
            </div>

            {summary.onboardingChecklist.completedSteps >= 2 && (
              <button
                type="button"
                onClick={() => setChecklistDismissed(true)}
                className="text-xs font-semibold text-[var(--kkgs-slate)] hover:text-[var(--kkgs-pine)]"
              >
                Dismiss
              </button>
            )}
          </div>

          {/* Progress bar */}
          <div className="w-full bg-[var(--muted-bg)] h-2 rounded-full overflow-hidden">
            <div
              className="bg-[var(--kkgs-pine)] h-full transition-all duration-500"
              style={{
                width: `${(summary.onboardingChecklist.completedSteps / summary.onboardingChecklist.totalSteps) * 100}%`,
              }}
            />
          </div>

          {/* Steps */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
            {summary.onboardingChecklist.steps.map((step, idx) => (
              <div
                key={step.id}
                className={`p-3 rounded-[10px] border flex items-center justify-between text-xs transition ${
                  step.completed
                    ? "bg-emerald-50/50 border-emerald-200 text-emerald-900"
                    : "bg-[var(--paper)] border-[var(--line)] text-[var(--kkgs-pine)]"
                }`}
              >
                <div className="flex items-center gap-2">
                  <div
                    className={`h-5 w-5 rounded-full flex items-center justify-center font-bold text-[10px] ${
                      step.completed ? "bg-[var(--success)] text-white" : "bg-white border text-[var(--kkgs-slate)]"
                    }`}
                  >
                    {step.completed ? "✓" : idx + 1}
                  </div>
                  <span className="font-semibold truncate">{step.title}</span>
                </div>

                {!step.completed && (
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      if (step.id === "create_entry") handleOpenQuickEntry("UDHAAR_GIVEN");
                    }}
                  >
                    Start
                  </Button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. Financial Hero & Stat Tiles Row (Equal height grid) */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Hero Card: Kul Lena Hai (Receivable) */}
        <div className="md:col-span-2">
          {hasData ? (
            <HeroBalanceCard
              totalReceivablePaisa={totalReceivableNum}
              lastWeekDeltaPercent={3.5}
              sparklineData={summary.sparklineReceivable}
              className="h-full"
            />
          ) : (
            <div className="rounded-[16px] border border-[var(--line)] bg-white p-6 h-full flex flex-col items-center justify-center text-center space-y-3">
              <PixelSprite name="shop_front" scale={3} label="Empty shop front" />
              <div>
                <h3 className="font-display font-bold text-base text-[var(--kkgs-pine)]">
                  Your Khata is Ready / کھاتہ تیار ہے
                </h3>
                <p className="text-xs text-[var(--kkgs-slate)] max-w-xs mt-1">
                  Add your first customer and record credit to see your Lena Hai totals and 30-day recovery trend.
                </p>
              </div>
              <Button
                variant="primary"
                size="md"
                onClick={() => handleOpenQuickEntry("UDHAAR_GIVEN")}
                leftIcon={<Plus className="h-4 w-4" />}
              >
                Add first udhaar
              </Button>
            </div>
          )}
        </div>

        {/* Stat Tile: Dena Hai (Payable) */}
        <StatTile
          title="Kul Dena Hai (Payable / دینا ہے)"
          value={<Money paisa={totalPayableNum} direction="payable" />}
          subtitle="Suppliers & Advances"
          delta={{ value: "1.2%", isPositive: false }}
          className="h-full"
        />

        {/* Stat Tile: Cash in Hand & Today Recovery */}
        <div className="flex flex-col gap-4">
          <StatTile
            title="Cash in Hand / کیش دراز"
            value={<Money paisa={cashInHandNum} direction="neutral" />}
            subtitle="Cash in drawer"
            className="flex-1"
          />
          <StatTile
            title="Today's Recovery / آج کی وصولی"
            value={<Money paisa={todayRecoveryNum} direction="receivable" />}
            subtitle="Customer payments today"
            className="flex-1"
          />
        </div>
      </div>

      {/* 5. Main Content Grid: Who Owes You + Today & Follow-ups */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Who Owes You (Top 6 Priority) */}
        <div className="lg:col-span-2 space-y-4">
          <div className="rounded-[16px] border border-[var(--line)] bg-white shadow-xs overflow-hidden">
            <div className="px-5 py-4 border-b border-[var(--line)] flex items-center justify-between">
              <div>
                <h2 className="font-display font-bold text-base text-[var(--kkgs-pine)]">
                  Who Owes You (کس کس سے رقم لینی ہے)
                </h2>
                <p className="text-xs text-[var(--kkgs-slate)]">
                  Top customers ranked by overdue days, balance, and reliability score
                </p>
              </div>
              <Link
                href="/app/khata"
                className="text-xs font-bold text-[var(--kkgs-pine)] hover:underline flex items-center gap-1"
              >
                <span>View all</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {/* List */}
            {whoOwesYou.length > 0 ? (
              <div className="divide-y divide-[var(--line)]">
                {whoOwesYou.map((debtor) => (
                  <div
                    key={debtor.partyId}
                    className="p-4 hover:bg-[var(--paper)] transition flex flex-col sm:flex-row sm:items-center justify-between gap-3 group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full bg-[var(--muted-bg)] border border-[var(--line)] text-[var(--kkgs-pine)] font-display font-bold text-xs flex items-center justify-center shrink-0">
                        {debtor.name.slice(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <Link
                            href={`/app/khata/${debtor.partyId}`}
                            className="font-bold text-sm text-[var(--kkgs-pine)] hover:underline"
                          >
                            {debtor.name}
                          </Link>
                          {debtor.daysOverdue > 0 ? (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-[var(--danger)]">
                              Overdue {debtor.daysOverdue}d
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-[var(--success)]">
                              Current
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-[var(--kkgs-slate)] mt-0.5">
                          {debtor.phone || "No phone"} • Trust {debtor.trustScore}/100
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-3">
                      <div className="text-end">
                        <Money paisa={debtor.balancePaisa} direction="receivable" size="md" />
                      </div>

                      {/* Actions: Call, Remind, Add Payment */}
                      <div className="flex items-center gap-1.5">
                        {debtor.phone && (
                          <a
                            href={`tel:${debtor.phone}`}
                            className="p-2 rounded-[8px] border border-[var(--line-strong)] hover:bg-[var(--paper)] text-[var(--kkgs-slate)] transition min-h-[36px] min-w-[36px] flex items-center justify-center"
                            title="Call customer"
                          >
                            <Phone className="h-3.5 w-3.5" />
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            const text = `Assalam-o-Alaikum ${debtor.name}, your outstanding udhaar balance at ${shopName} is Rs ${Math.floor(
                              Number(debtor.balancePaisa) / 100
                            )}. Please arrange payment at your convenience.`;
                            window.open(
                              `https://wa.me/${debtor.phone?.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(
                                text
                              )}`,
                              "_blank"
                            );
                          }}
                          className="p-2 rounded-[8px] border border-[var(--line-strong)] hover:bg-emerald-50 text-[var(--success)] transition min-h-[36px] min-w-[36px] flex items-center justify-center"
                          title="Send WhatsApp Reminder"
                        >
                          <MessageCircle className="h-3.5 w-3.5" />
                        </button>
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => handleOpenQuickEntry("PAYMENT_RECEIVED", debtor.partyId)}
                        >
                          + Pay
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-8 text-center text-xs text-[var(--kkgs-slate)]">
                No overdue debtors right now. All accounts are settled!
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Today Card & Follow-ups Checklist */}
        <div className="space-y-4">
          {/* Today's Cash Flow Card */}
          <div className="rounded-[16px] border border-[var(--line)] bg-white p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[var(--kkgs-pine)] uppercase tracking-wider">
                Today's Cashflow (آج کا بہاؤ)
              </span>
              <Link
                href="/app/cashbook"
                className="text-xs font-bold text-[var(--kkgs-pine)] hover:underline flex items-center gap-1"
              >
                <span>Open cashbook</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 rounded-[10px] bg-emerald-50/60 border border-emerald-100">
                <span className="text-[11px] font-semibold text-[var(--success)] flex items-center gap-1">
                  <ArrowDownLeft className="h-3.5 w-3.5" />
                  <span>Cash In</span>
                </span>
                <div className="mt-1 font-display font-bold text-lg text-[var(--kkgs-pine)]">
                  Rs {Math.floor(todayRecoveryNum / 100).toLocaleString("en-PK")}
                </div>
              </div>

              <div className="p-3 rounded-[10px] bg-rose-50/60 border border-rose-100">
                <span className="text-[11px] font-semibold text-[var(--danger)] flex items-center gap-1">
                  <ArrowUpRight className="h-3.5 w-3.5" />
                  <span>Cash Out</span>
                </span>
                <div className="mt-1 font-display font-bold text-lg text-[var(--kkgs-pine)]">
                  Rs {Math.floor(todayUdhaarNum / 100).toLocaleString("en-PK")}
                </div>
              </div>
            </div>

            {/* In vs Out Ratio Bar */}
            <div className="space-y-1.5">
              <div className="w-full bg-rose-200 h-2.5 rounded-full overflow-hidden flex">
                <div
                  className="bg-[var(--success)] h-full transition-all duration-500"
                  style={{ width: `${inflowPercent}%` }}
                />
              </div>
              <div className="flex justify-between text-[11px] text-[var(--kkgs-slate)]">
                <span>In: {inflowPercent}%</span>
                <span>Out: {100 - inflowPercent}%</span>
              </div>
            </div>
          </div>

          {/* Follow-ups Due Today */}
          <div className="rounded-[16px] border border-[var(--line)] bg-white p-5 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-[var(--kkgs-pine)]" />
                <h3 className="font-display font-bold text-sm text-[var(--kkgs-pine)]">
                  Follow-ups Due Today
                </h3>
              </div>
              <span className="text-xs text-[var(--kkgs-slate)] font-semibold">
                {followUps.filter((f) => !f.isCompleted).length} pending
              </span>
            </div>

            {followUps.length > 0 ? (
              <div className="space-y-2">
                {followUps.map((f) => (
                  <div
                    key={f.id}
                    onClick={() => handleToggleFollowUp(f.id)}
                    className={`p-2.5 rounded-[10px] border flex items-start gap-2.5 cursor-pointer transition select-none ${
                      f.isCompleted
                        ? "bg-[var(--muted-bg)] border-[var(--line)] opacity-60 line-through"
                        : "bg-[var(--paper)] border-[var(--line)] hover:border-[var(--kkgs-slate)]"
                    }`}
                  >
                    <div
                      className={`h-4 w-4 rounded-[4px] mt-0.5 border flex items-center justify-center ${
                        f.isCompleted
                          ? "bg-[var(--success)] border-[var(--success)] text-white"
                          : "border-[var(--kkgs-slate)] bg-white"
                      }`}
                    >
                      {f.isCompleted && "✓"}
                    </div>
                    <div className="flex-1 min-w-0 text-xs">
                      <div className="font-bold text-[var(--kkgs-pine)] truncate">{f.partyName}</div>
                      <div className="text-[11px] text-[var(--kkgs-slate)]">{f.note}</div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-[var(--kkgs-slate)] py-2 text-center">
                No reminders or promise dates due today.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* 6. Recent Activity Table (Last 8 transactions) */}
      <div className="rounded-[16px] border border-[var(--line)] bg-white shadow-xs overflow-hidden">
        <div className="px-5 py-4 border-b border-[var(--line)] flex items-center justify-between">
          <div>
            <h2 className="font-display font-bold text-base text-[var(--kkgs-pine)]">
              Recent Activity (حالیہ لین دین)
            </h2>
            <p className="text-xs text-[var(--kkgs-slate)]">
              Last 8 entries recorded with receipt delivery status
            </p>
          </div>
          <Link
            href="/app/transactions"
            className="text-xs font-bold text-[var(--kkgs-pine)] hover:underline flex items-center gap-1"
          >
            <span>View all</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
        </div>

        {recentTransactions.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-start text-xs">
              <thead>
                <tr className="border-b border-[var(--line)] bg-[var(--paper)] text-[11px] font-bold text-[var(--kkgs-slate)] uppercase tracking-wider">
                  <th className="ps-5 pe-3 py-3 text-start">Type</th>
                  <th className="px-3 py-3 text-start">Customer</th>
                  <th className="px-3 py-3 text-start">Method</th>
                  <th className="px-3 py-3 text-start">Note</th>
                  <th className="px-3 py-3 text-end">Amount</th>
                  <th className="px-3 py-3 text-center">Receipt</th>
                  <th className="pe-5 ps-3 py-3 text-end">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--line)]">
                {recentTransactions.map((tx) => {
                  const isUdhaar = tx.type === "UDHAAR_GIVEN";
                  return (
                    <tr key={tx.id} className="hover:bg-[var(--paper)] transition">
                      <td className="ps-5 pe-3 py-3.5 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            isUdhaar ? "bg-rose-100 text-[var(--danger)]" : "bg-emerald-100 text-[var(--success)]"
                          }`}
                        >
                          {isUdhaar ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownLeft className="h-3 w-3" />}
                          <span>{isUdhaar ? "Udhaar diya" : "Paise mile"}</span>
                        </span>
                      </td>
                      <td className="px-3 py-3.5 font-bold text-[var(--kkgs-pine)] whitespace-nowrap">
                        <Link href={`/app/khata/${tx.partyId}`} className="hover:underline">
                          {tx.partyName}
                        </Link>
                      </td>
                      <td className="px-3 py-3.5 text-[var(--kkgs-slate)] whitespace-nowrap uppercase text-[10px] font-bold">
                        {tx.paymentMethod}
                      </td>
                      <td className="px-3 py-3.5 text-[var(--kkgs-slate)] max-w-[200px] truncate">
                        {tx.itemNote || "—"}
                      </td>
                      <td className="px-3 py-3.5 text-end font-display font-bold text-[var(--kkgs-pine)] whitespace-nowrap">
                        <Money paisa={tx.amountPaisa} direction={isUdhaar ? "payable" : "receivable"} />
                      </td>
                      <td className="px-3 py-3.5 text-center whitespace-nowrap">
                        {tx.receipts?.[0] ? (
                          <span className="font-mono text-[10px] font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                            #{tx.receipts[0].number}
                          </span>
                        ) : (
                          <span className="text-[10px] text-[var(--kkgs-stone)]">Pending</span>
                        )}
                      </td>
                      <td className="pe-5 ps-3 py-3.5 text-end whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => {
                            const shareUrl = `/r/${tx.id}`;
                            navigator.clipboard?.writeText(window.location.origin + shareUrl);
                            alert("Receipt link copied!");
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[6px] border border-[var(--line-strong)] text-[11px] font-bold text-[var(--kkgs-pine)] hover:bg-[var(--paper)]"
                        >
                          <Send className="h-3 w-3" />
                          <span>Send</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-8 text-center text-xs text-[var(--kkgs-slate)]">
            No transactions recorded yet today. Click "New entry" to record your first sale.
          </div>
        )}
      </div>

      {/* Quick Entry Drawer Host */}
      <QuickEntrySheet
        isOpen={quickEntryOpen}
        onClose={() => setQuickEntryOpen(false)}
        defaultMode={quickEntryMode}
        initialPartyId={selectedPartyId}
      />
    </div>
  );
}
