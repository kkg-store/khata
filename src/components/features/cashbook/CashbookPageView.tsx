"use client";

import React, { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  Wallet,
  ArrowDownLeft,
  ArrowUpRight,
  Plus,
  ArrowLeftRight,
  Calendar,
  CheckCircle,
  AlertTriangle,
  Receipt,
  X,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Money } from "@/components/ui/Money";
import { AmountInput } from "@/components/ui/AmountInput";
import { PixelSprite } from "@/components/art/PixelSprite";
import { QuickEntrySheet } from "@/components/features/quick-entry";
import { closeDayEndAction } from "@/server/actions/cashbook";
import { createAccountTransferAction } from "@/app/actions/cashbook";
import type { CashbookSummaryDto } from "@/server/queries/cashbook";
import { formatPaisa } from "@/server/money";

export interface CashbookPageViewProps {
  summary: CashbookSummaryDto;
  selectedDate: string;
}

export function CashbookPageView({ summary, selectedDate }: CashbookPageViewProps) {
  const router = useRouter();
  const [date, setDate] = useState(selectedDate);
  const [quickEntryOpen, setQuickEntryOpen] = useState(false);
  const [quickEntryMode, setQuickEntryMode] = useState<"PAYMENT_RECEIVED" | "EXPENSE">("PAYMENT_RECEIVED");
  const [showTransferModal, setShowTransferModal] = useState(false);
  const [showCloseDayModal, setShowCloseDayModal] = useState(false);

  // Transfer state
  const [fromAccountId, setFromAccountId] = useState(summary.accounts[0]?.id || "");
  const [toAccountId, setToAccountId] = useState(
    summary.accounts[1]?.id || summary.accounts[0]?.id || ""
  );
  const [transferAmountPaisa, setTransferAmountPaisa] = useState(0);
  const [transferNote, setTransferNote] = useState("");
  const [transferError, setTransferError] = useState<string | null>(null);

  // Day-end closing state
  const [countedCashPaisa, setCountedCashPaisa] = useState(0);
  const [closingNotes, setClosingNotes] = useState("");
  const [closeResult, setCloseResult] = useState<{
    differencePaisa: string;
    status: "MATCHED" | "DISCREPANCY";
  } | null>(null);
  const [isPending, startTransition] = useTransition();

  const openingPaisa = BigInt(summary.openingBalancePaisa || "0");
  const cashInPaisa = BigInt(summary.cashInPaisa || "0");
  const cashOutPaisa = BigInt(summary.cashOutPaisa || "0");
  const closingPaisa = BigInt(summary.closingBalancePaisa || "0");

  const expectedCashPaisa = Number(closingPaisa);
  const differencePaisa = countedCashPaisa - expectedCashPaisa;

  // Handle transfer
  const handleTransferSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (fromAccountId === toAccountId) {
      setTransferError("From and To accounts cannot be identical.");
      return;
    }
    if (transferAmountPaisa <= 0) {
      setTransferError("Amount must be greater than zero.");
      return;
    }
    setTransferError(null);

    startTransition(async () => {
      try {
        await createAccountTransferAction({
          fromAccountId,
          toAccountId,
          amountPkr: String(Math.floor(transferAmountPaisa / 100)),
          note: transferNote.trim() || undefined,
        });
        setShowTransferModal(false);
        setTransferAmountPaisa(0);
        setTransferNote("");
        router.refresh();
      } catch (err: any) {
        setTransferError(err?.message || "Transfer failed");
      }
    });
  };

  // Handle Day-end close
  const handleDayEndClose = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      try {
        const res = await closeDayEndAction({
          actualCashCountPaisa: countedCashPaisa,
          closingNotes: closingNotes.trim() || undefined,
        });
        if (res.success) {
          setCloseResult(res);
        }
      } catch (err: any) {
        alert(err?.message || "Failed to complete day-end closing");
      }
    });
  };

  return (
    <div className="mx-auto max-w-[1300px] space-y-6 pb-16">
      {/* 1. Header & Date Picker Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-2xl text-[var(--kkgs-pine)] flex items-center gap-2">
            <Wallet className="h-6 w-6 text-[var(--kkgs-pine)]" />
            <span>Cashbook & Daily Ledger (روزنامچہ کیش بک)</span>
          </h1>
          <p className="text-xs text-[var(--kkgs-slate)] mt-0.5">
            Real-time daily cash inflows, store expenses, and account reconciliations
          </p>
        </div>

        {/* Date Selector & Primary Action */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-[10px] border border-[var(--line-strong)] text-xs font-bold text-[var(--kkgs-pine)]">
            <Calendar className="h-4 w-4 text-[var(--kkgs-slate)]" />
            <input
              type="date"
              value={date}
              onChange={(e) => {
                setDate(e.target.value);
                router.push(`/app/cashbook?date=${e.target.value}`);
              }}
              className="bg-transparent outline-none cursor-pointer text-xs font-semibold"
            />
          </div>

          <Button
            variant="primary"
            size="md"
            onClick={() => setShowCloseDayModal(true)}
            leftIcon={<CheckCircle className="h-4 w-4" />}
          >
            Close day (دن بند کریں)
          </Button>
        </div>
      </div>

      {/* 2. Top Summary KPI Row: Opening, In, Out, Closing */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {/* Opening Balance */}
        <div className="p-4 rounded-[16px] border border-[var(--line)] bg-white shadow-xs">
          <span className="text-xs font-bold text-[var(--kkgs-slate)] uppercase tracking-wider">
            Opening Balance (افتتاحی رقم)
          </span>
          <div className="mt-2 font-display font-bold text-xl sm:text-2xl text-[var(--kkgs-pine)]">
            <Money paisa={openingPaisa.toString()} direction="neutral" />
          </div>
          <span className="text-[11px] text-[var(--kkgs-slate)] mt-1 block">Carried over from yesterday</span>
        </div>

        {/* Cash In */}
        <div className="p-4 rounded-[16px] border border-emerald-200 bg-emerald-50/50 shadow-xs">
          <span className="text-xs font-bold text-[var(--success)] flex items-center gap-1 uppercase tracking-wider">
            <ArrowDownLeft className="h-4 w-4" />
            <span>Cash In (آمد / وصولی)</span>
          </span>
          <div className="mt-2 font-display font-bold text-xl sm:text-2xl text-[var(--success)]">
            <Money paisa={cashInPaisa.toString()} direction="receivable" />
          </div>
          <span className="text-[11px] text-emerald-800 mt-1 block">Customer receipts today</span>
        </div>

        {/* Cash Out */}
        <div className="p-4 rounded-[16px] border border-rose-200 bg-rose-50/50 shadow-xs">
          <span className="text-xs font-bold text-[var(--danger)] flex items-center gap-1 uppercase tracking-wider">
            <ArrowUpRight className="h-4 w-4" />
            <span>Cash Out (خرچ و ادائیگیاں)</span>
          </span>
          <div className="mt-2 font-display font-bold text-xl sm:text-2xl text-[var(--danger)]">
            <Money paisa={cashOutPaisa.toString()} direction="payable" />
          </div>
          <span className="text-[11px] text-rose-800 mt-1 block">Daily expenses & suppliers</span>
        </div>

        {/* Closing Balance */}
        <div className="p-4 rounded-[16px] border border-[var(--line-strong)] bg-white shadow-xs">
          <span className="text-xs font-bold text-[var(--kkgs-pine)] uppercase tracking-wider">
            Closing Balance (کل اختتامی کیش)
          </span>
          <div className="mt-2 font-display font-bold text-xl sm:text-2xl text-[var(--kkgs-pine)]">
            <Money paisa={closingPaisa.toString()} direction="neutral" />
          </div>
          <span className="text-[11px] text-[var(--kkgs-slate)] mt-1 block">Expected cash in drawer</span>
        </div>
      </div>

      {/* 3. Accounts Strip (Cash drawer, Easypaisa, JazzCash, Banks) */}
      <div className="rounded-[16px] border border-[var(--line)] bg-white p-5 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display font-bold text-sm text-[var(--kkgs-pine)]">
              Accounts & Wallets (کھاتے اور بٹوے)
            </h2>
            <p className="text-xs text-[var(--kkgs-slate)]">
              Real-time balances across cash drawer, mobile wallets and bank accounts
            </p>
          </div>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setShowTransferModal(true)}
            leftIcon={<ArrowLeftRight className="h-3.5 w-3.5" />}
          >
            Transfer (رقم منتقل کریں)
          </Button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
          {summary.accounts.map((acc) => (
            <div
              key={acc.id}
              className="p-3.5 rounded-[12px] border border-[var(--line)] bg-[var(--paper)] flex flex-col justify-between"
            >
              <div>
                <span className="text-[11px] font-bold text-[var(--kkgs-slate)] uppercase">
                  {acc.name}
                </span>
                <div className="mt-1 font-display font-bold text-base text-[var(--kkgs-pine)]">
                  {acc.formattedBalance}
                </div>
              </div>
              <span className="text-[10px] text-[var(--kkgs-slate)] mt-2">
                Type: {acc.type}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* 4. Day's Ledger Entries Table */}
      <div className="rounded-[16px] border border-[var(--line)] bg-white shadow-xs overflow-hidden">
        <div className="px-5 py-4 border-b border-[var(--line)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-display font-bold text-base text-[var(--kkgs-pine)]">
              Today's Income & Expense Entries (آج کا روزنامچہ اندراج)
            </h2>
            <p className="text-xs text-[var(--kkgs-slate)]">
              {summary.transactions.length} total entries recorded on {date}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setQuickEntryMode("PAYMENT_RECEIVED");
                setQuickEntryOpen(true);
              }}
              leftIcon={<Plus className="h-3.5 w-3.5" />}
            >
              Add income
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setQuickEntryMode("EXPENSE");
                setQuickEntryOpen(true);
              }}
              leftIcon={<Plus className="h-3.5 w-3.5" />}
            >
              Add expense
            </Button>
          </div>
        </div>

        {summary.transactions.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-start text-xs">
              <thead>
                <tr className="border-b border-[var(--line)] bg-[var(--paper)] text-[11px] font-bold text-[var(--kkgs-slate)] uppercase tracking-wider">
                  <th className="ps-5 pe-3 py-3 text-start">Type</th>
                  <th className="px-3 py-3 text-start">Category</th>
                  <th className="px-3 py-3 text-start">Account</th>
                  <th className="px-3 py-3 text-start">Note</th>
                  <th className="pe-5 ps-3 py-3 text-end">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--line)]">
                {summary.transactions.map((tx) => {
                  const isIn = tx.entryType === "CASH_IN";
                  return (
                    <tr key={tx.id} className="hover:bg-[var(--paper)] transition">
                      <td className="ps-5 pe-3 py-3.5 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                            isIn ? "bg-emerald-100 text-[var(--success)]" : "bg-rose-100 text-[var(--danger)]"
                          }`}
                        >
                          {isIn ? <ArrowDownLeft className="h-3 w-3" /> : <ArrowUpRight className="h-3 w-3" />}
                          <span>{isIn ? "Cash In (آمد)" : "Cash Out (خرچ)"}</span>
                        </span>
                      </td>
                      <td className="px-3 py-3.5 font-bold text-[var(--kkgs-pine)] whitespace-nowrap">
                        <span className="px-2 py-0.5 rounded-[6px] bg-[var(--paper)] border border-[var(--line)] text-[11px]">
                          {tx.category}
                        </span>
                      </td>
                      <td className="px-3 py-3.5 text-[var(--kkgs-slate)] whitespace-nowrap">
                        {tx.accountName || "Cash Drawer"}
                      </td>
                      <td className="px-3 py-3.5 text-[var(--kkgs-slate)] max-w-sm truncate">
                        {tx.note || "—"}
                      </td>
                      <td className="pe-5 ps-3 py-3.5 text-end font-display font-bold text-sm whitespace-nowrap">
                        <Money paisa={tx.amountPaisa} direction={isIn ? "receivable" : "payable"} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-10 text-center text-xs text-[var(--kkgs-slate)] space-y-2">
            <PixelSprite name="calculator" scale={3} label="Calculator" />
            <div className="font-bold text-[var(--kkgs-pine)]">No entries for this day</div>
            <p className="max-w-xs mx-auto">
              Use the buttons above to record today's cash collections or daily shop expenses.
            </p>
          </div>
        )}
      </div>

      {/* Transfer Modal */}
      {showTransferModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setShowTransferModal(false)}
          />
          <div className="relative bg-white rounded-[16px] max-w-md w-full p-6 shadow-2xl space-y-4 z-10">
            <div className="flex justify-between items-center pb-2 border-b border-[var(--line)]">
              <div>
                <h3 className="font-display font-bold text-base text-[var(--kkgs-pine)]">
                  Account Transfer (رقم منتقل کریں)
                </h3>
                <p className="text-xs text-[var(--kkgs-slate)]">
                  Transfer balance between cash drawer, Easypaisa, or bank
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowTransferModal(false)}
                className="p-1 rounded-full hover:bg-[var(--line)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {transferError && (
              <div className="p-3 bg-[var(--danger-bg)] text-[var(--danger)] text-xs rounded-[8px] flex items-center gap-1.5">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <span>{transferError}</span>
              </div>
            )}

            <form onSubmit={handleTransferSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-[var(--kkgs-pine)]">From Account</label>
                  <select
                    value={fromAccountId}
                    onChange={(e) => setFromAccountId(e.target.value)}
                    className="w-full p-2.5 text-xs rounded-[8px] border border-[var(--line-strong)] bg-white outline-none"
                  >
                    {summary.accounts.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.name} ({a.formattedBalance})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-[var(--kkgs-pine)]">To Account</label>
                  <select
                    value={toAccountId}
                    onChange={(e) => setToAccountId(e.target.value)}
                    className="w-full p-2.5 text-xs rounded-[8px] border border-[var(--line-strong)] bg-white outline-none"
                  >
                    {summary.accounts.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.name} ({a.formattedBalance})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <AmountInput
                valuePaisa={transferAmountPaisa}
                onChangePaisa={setTransferAmountPaisa}
                label="Transfer Amount / رقم (روپے)"
                showUrduWords={true}
              />

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[var(--kkgs-pine)]">Note / تفصیل</label>
                <input
                  type="text"
                  value={transferNote}
                  onChange={(e) => setTransferNote(e.target.value)}
                  placeholder="e.g. Bank cash deposit for wholesaler"
                  className="w-full p-2.5 text-xs rounded-[8px] border border-[var(--line-strong)] bg-white outline-none"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  className="flex-1"
                  isLoading={isPending}
                >
                  Confirm Transfer
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="md"
                  onClick={() => setShowTransferModal(false)}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Day-End Closing Panel Modal */}
      {showCloseDayModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setShowCloseDayModal(false)}
          />
          <div className="relative bg-white rounded-[16px] max-w-md w-full p-6 shadow-2xl space-y-4 z-10">
            <div className="flex justify-between items-center pb-2 border-b border-[var(--line)]">
              <div>
                <h3 className="font-display font-bold text-base text-[var(--kkgs-pine)]">
                  Day-End Cash Reconciliation (دن کا اختتام)
                </h3>
                <p className="text-xs text-[var(--kkgs-slate)]">
                  Verify physical cash in drawer against system expected balance
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowCloseDayModal(false)}
                className="p-1 rounded-full hover:bg-[var(--line)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {closeResult ? (
              <div className="text-center py-6 space-y-4">
                <div
                  className={`p-3 rounded-full w-fit mx-auto ${
                    closeResult.status === "MATCHED"
                      ? "bg-[var(--success-bg)] text-[var(--success)]"
                      : "bg-amber-100 text-amber-800"
                  }`}
                >
                  <CheckCircle className="h-8 w-8" />
                </div>
                <div>
                  <h4 className="font-display font-bold text-lg text-[var(--kkgs-pine)]">
                    {closeResult.status === "MATCHED"
                      ? "Cash Reconciled (حساب مکمل میچ ہو گیا)"
                      : "Discrepancy Logged in Audit Trail"}
                  </h4>
                  <p className="text-xs text-[var(--kkgs-slate)] mt-1">
                    Difference: {formatPaisa(closeResult.differencePaisa)}
                  </p>
                </div>
                <Button variant="primary" size="md" onClick={() => setShowCloseDayModal(false)}>
                  Done
                </Button>
              </div>
            ) : (
              <form onSubmit={handleDayEndClose} className="space-y-4">
                <div className="p-3.5 bg-[var(--paper)] rounded-[12px] border border-[var(--line)] text-xs flex justify-between items-center">
                  <span className="text-[var(--kkgs-slate)]">System Expected Cash:</span>
                  <span className="font-display font-bold text-base text-[var(--kkgs-pine)]">
                    {formatPaisa(closingPaisa.toString())}
                  </span>
                </div>

                <AmountInput
                  valuePaisa={countedCashPaisa}
                  onChangePaisa={setCountedCashPaisa}
                  label="Counted Physical Cash / دراز میں گنا ہوا کیش *"
                  showUrduWords={true}
                />

                {countedCashPaisa > 0 && (
                  <div
                    className={`p-3 rounded-[10px] text-xs font-bold flex justify-between items-center ${
                      differencePaisa === 0
                        ? "bg-emerald-50 text-[var(--success)] border border-emerald-200"
                        : "bg-rose-50 text-[var(--danger)] border border-rose-200"
                    }`}
                  >
                    <span>
                      {differencePaisa === 0
                        ? "✓ Perfectly matched"
                        : differencePaisa > 0
                        ? "Surplus (اضافی کیش):"
                        : "Shortage (کمی):"}
                    </span>
                    <span>{formatPaisa(differencePaisa)}</span>
                  </div>
                )}

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-[var(--kkgs-pine)]">
                    Closing Notes / ریمارکس
                  </label>
                  <textarea
                    rows={2}
                    value={closingNotes}
                    onChange={(e) => setClosingNotes(e.target.value)}
                    placeholder="e.g. Verified by Kamran with drawer physical count"
                    className="w-full p-2.5 text-xs rounded-[8px] border border-[var(--line-strong)] bg-white outline-none"
                  />
                </div>

                <div className="flex gap-2 pt-2">
                  <Button
                    type="submit"
                    variant="primary"
                    size="md"
                    className="flex-1"
                    isLoading={isPending}
                  >
                    Confirm & Close Day
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="md"
                    onClick={() => setShowCloseDayModal(false)}
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Quick Entry Drawer */}
      <QuickEntrySheet
        isOpen={quickEntryOpen}
        onClose={() => setQuickEntryOpen(false)}
        defaultMode={quickEntryMode}
        onSuccess={() => router.refresh()}
      />
    </div>
  );
}
