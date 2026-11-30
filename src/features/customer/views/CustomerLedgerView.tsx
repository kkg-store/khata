"use client";

import { useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  Search,
  CheckCircle2,
  AlertTriangle,
  Receipt,
  ArrowUpRight,
  ArrowDownLeft,
  Filter,
  Calendar,
  X,
  ExternalLink,
} from "lucide-react";
import type { CustomerLedgerData, CustomerLedgerEntry } from "../types";
import { getCustomerString } from "../translations";
import { DisputeEntryModal } from "../components/DisputeEntryModal";
import { confirmCustomerEntryAction } from "../server/actions";

interface CustomerLedgerViewProps {
  data: CustomerLedgerData;
  lang?: "en" | "ur";
}

export function CustomerLedgerView({ data, lang = "en" }: CustomerLedgerViewProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [typeFilter, setTypeFilter] = useState<"ALL" | "UDHAAR" | "PAYMENT">("ALL");
  const [dateFilter, setDateFilter] = useState<"ALL" | "THIS_MONTH" | "LAST_MONTH">("ALL");

  const [selectedEntry, setSelectedEntry] = useState<CustomerLedgerEntry | null>(null);
  const [disputeEntry, setDisputeEntry] = useState<CustomerLedgerEntry | null>(null);
  const [confirmingId, setConfirmingId] = useState<string | null>(null);
  const [verifiedIds, setVerifiedIds] = useState<Set<string>>(new Set());

  const handleConfirm = async (id: string) => {
    try {
      setConfirmingId(id);
      await confirmCustomerEntryAction(id);
      setVerifiedIds((prev) => new Set([...prev, id]));
      if (selectedEntry?.id === id) {
        setSelectedEntry({ ...selectedEntry, isVerified: true });
      }
    } catch {
      // Ignored
    } finally {
      setConfirmingId(null);
    }
  };

  // Filter logic
  const filteredEntries = data.entries.filter((entry) => {
    // Type filter
    if (typeFilter === "UDHAAR" && !(entry.type === "UDHAAR_GIVEN" || entry.type === "INVOICE")) return false;
    if (typeFilter === "PAYMENT" && !(entry.type === "PAYMENT_RECEIVED" || entry.type === "WAIVER" || entry.type === "DISCOUNT")) return false;

    // Search filter
    if (searchTerm.trim().length > 0) {
      const q = searchTerm.toLowerCase();
      const matchNote = entry.itemNote.toLowerCase().includes(q);
      const matchAmount = entry.amountFormatted.toLowerCase().includes(q);
      if (!matchNote && !matchAmount) return false;
    }

    return true;
  });

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Page Title & Ledger Summary */}
      <div className="bg-[var(--card)] border border-[var(--line)] rounded-3xl p-6 sm:p-8 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[var(--line)]">
          <div>
            <div className="flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-[var(--kkgs-pine)]" />
              <h1 className="font-display text-2xl font-bold tracking-tight text-[var(--text-strong)]">
                {getCustomerString("ledgerTitle", lang)}
              </h1>
            </div>
            <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-1">
              {getCustomerString("ledgerSubtitle", lang)}
            </p>
          </div>

          <div className="text-start sm:text-end shrink-0">
            <span className="text-xs text-[var(--text-muted)] block">
              {getCustomerString("myBalance", lang)}
            </span>
            <span className="font-display text-2xl sm:text-3xl font-extrabold text-[var(--text-strong)] tabular-nums">
              {data.balanceFormatted}
            </span>
          </div>
        </div>

        {/* Totals Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-4 text-xs">
          <div className="p-3 rounded-2xl bg-[var(--paper)] border border-[var(--line)]">
            <span className="text-[var(--text-muted)] block mb-0.5">{getCustomerString("totalPurchases", lang)}</span>
            <strong className="text-sm font-bold text-[var(--danger)]">{data.summary.totalUdhaarFormatted}</strong>
          </div>
          <div className="p-3 rounded-2xl bg-[var(--paper)] border border-[var(--line)]">
            <span className="text-[var(--text-muted)] block mb-0.5">{getCustomerString("totalPayments", lang)}</span>
            <strong className="text-sm font-bold text-[var(--success)]">{data.summary.totalPaidFormatted}</strong>
          </div>
          <div className="p-3 rounded-2xl bg-[var(--paper)] border border-[var(--line)] col-span-2 sm:col-span-1">
            <span className="text-[var(--text-muted)] block mb-0.5">{lang === "ur" ? "کل اندراجات" : "Total Entries"}</span>
            <strong className="text-sm font-bold text-[var(--text-strong)]">{data.summary.entryCount}</strong>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-[var(--card)] border border-[var(--line)] rounded-3xl p-4 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row gap-3">
          {/* Search */}
          <div className="relative flex-1">
            <Search className="absolute start-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--text-muted)]" />
            <input
              type="text"
              placeholder={getCustomerString("filterSearchPlaceholder", lang)}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full ps-10 pe-4 py-2.5 rounded-2xl border border-[var(--line)] bg-[var(--paper)] text-xs text-[var(--text-strong)] focus:outline-hidden focus:border-[var(--kkgs-pine)]"
            />
          </div>

          {/* Type segmented control */}
          <div className="flex items-center gap-1.5 p-1 rounded-2xl bg-[var(--paper)] border border-[var(--line)] shrink-0">
            <button
              onClick={() => setTypeFilter("ALL")}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                typeFilter === "ALL" ? "bg-[var(--card)] text-[var(--text-strong)] shadow-xs" : "text-[var(--text-muted)] hover:text-[var(--text-strong)]"
              }`}
            >
              {getCustomerString("filterAll", lang)}
            </button>
            <button
              onClick={() => setTypeFilter("UDHAAR")}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                typeFilter === "UDHAAR" ? "bg-[var(--card)] text-[var(--danger)] shadow-xs" : "text-[var(--text-muted)] hover:text-[var(--text-strong)]"
              }`}
            >
              {getCustomerString("filterUdhaar", lang)}
            </button>
            <button
              onClick={() => setTypeFilter("PAYMENT")}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                typeFilter === "PAYMENT" ? "bg-[var(--card)] text-[var(--success)] shadow-xs" : "text-[var(--text-muted)] hover:text-[var(--text-strong)]"
              }`}
            >
              {getCustomerString("filterPayments", lang)}
            </button>
          </div>
        </div>
      </div>

      {/* Ledger Timeline List */}
      <div className="bg-[var(--card)] border border-[var(--line)] rounded-3xl p-6 sm:p-8 shadow-xs">
        {filteredEntries.length === 0 ? (
          <div className="py-12 text-center text-xs text-[var(--text-muted)] space-y-2">
            <BookOpen className="h-8 w-8 mx-auto text-[var(--line-strong)]" />
            <p className="font-semibold text-sm text-[var(--text-strong)]">
              {lang === "ur" ? "کوئی اندراج دستیاب نہیں" : "No ledger entries found"}
            </p>
            <p>{lang === "ur" ? "فلٹر یا سرچ تبدیل کر کے دیکھیں۔" : "Try clearing filters or search criteria."}</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredEntries.map((entry) => {
              const isPayment = entry.type === "PAYMENT_RECEIVED" || entry.type === "WAIVER" || entry.type === "DISCOUNT";
              const isVerified = entry.isVerified || verifiedIds.has(entry.id);

              return (
                <div
                  key={entry.id}
                  onClick={() => setSelectedEntry(entry)}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-[var(--paper)] hover:bg-[var(--muted-bg)] border border-[var(--line)] text-xs transition cursor-pointer select-none"
                >
                  {/* Left: Direction icon and note */}
                  <div className="flex items-start gap-3 min-w-0">
                    <span
                      className={`p-2 rounded-xl shrink-0 mt-0.5 ${
                        isPayment
                          ? "bg-[var(--success-bg)] text-[var(--success)]"
                          : "bg-[var(--danger-bg)] text-[var(--danger)]"
                      }`}
                    >
                      {isPayment ? <ArrowDownLeft className="h-4 w-4" /> : <ArrowUpRight className="h-4 w-4" />}
                    </span>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold text-sm text-[var(--text-strong)] truncate">
                          {entry.itemNote}
                        </span>
                        {/* Status Badges */}
                        {isVerified ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[var(--success)] bg-[var(--success-bg)] px-2 py-0.5 rounded-md border border-[var(--success)]/20">
                            <CheckCircle2 className="h-3 w-3" />
                            {getCustomerString("verifiedBadge", lang)}
                          </span>
                        ) : entry.isDisputed ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[var(--danger)] bg-[var(--danger-bg)] px-2 py-0.5 rounded-md border border-[var(--danger)]/20">
                            <AlertTriangle className="h-3 w-3" />
                            {getCustomerString("disputedBadge", lang)}
                          </span>
                        ) : (
                          <span className="text-[10px] text-[var(--text-muted)] bg-[var(--card)] px-2 py-0.5 rounded-md border border-[var(--line)]">
                            {getCustomerString("unverifiedBadge", lang)}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2 text-[11px] text-[var(--text-muted)] mt-1 flex-wrap">
                        <span>{entry.formattedDate}</span>
                        <span>•</span>
                        <span>{entry.paymentMethod}</span>
                        {entry.receiptNumber && (
                          <>
                            <span>•</span>
                            <span className="flex items-center gap-1 font-mono text-[10px]">
                              <Receipt className="h-3 w-3" />
                              {entry.receiptNumber}
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Right: Amount & Running balance */}
                  <div className="text-start sm:text-end shrink-0 pt-2 sm:pt-0 border-t sm:border-0 border-[var(--line)]">
                    <span
                      className={`text-base font-extrabold tabular-nums block ${
                        isPayment ? "text-[var(--success)]" : "text-[var(--danger)]"
                      }`}
                    >
                      {isPayment ? `+ ${entry.amountFormatted}` : `- ${entry.amountFormatted}`}
                    </span>
                    <span className="text-[11px] text-[var(--text-muted)] block">
                      {lang === "ur" ? "بقایا" : "Balance"}: {entry.runningBalanceFormatted}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Entry Detail Drawer / Sheet */}
      {selectedEntry && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs select-none">
          <div className="bg-[var(--card)] border border-[var(--line)] rounded-3xl max-w-md w-full p-6 shadow-xl animate-in zoom-in-95 space-y-4">
            <div className="flex items-center justify-between border-b border-[var(--line)] pb-3">
              <h3 className="font-display font-bold text-lg text-[var(--text-strong)]">
                {lang === "ur" ? "اندراج کی تفصیل" : "Ledger Entry Details"}
              </h3>
              <button
                onClick={() => setSelectedEntry(null)}
                className="p-1 rounded-lg hover:bg-[var(--muted-bg)] text-[var(--text-muted)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-4 rounded-2xl bg-[var(--paper)] border border-[var(--line)] space-y-2">
                <div className="flex justify-between items-baseline">
                  <span className="font-semibold text-base text-[var(--text-strong)]">{selectedEntry.itemNote}</span>
                  <span className="font-extrabold text-base text-[var(--danger)]">{selectedEntry.amountFormatted}</span>
                </div>
                <div className="flex justify-between text-[var(--text-muted)]">
                  <span>{lang === "ur" ? "تاریخ" : "Date"}</span>
                  <span>{selectedEntry.formattedDate}</span>
                </div>
                <div className="flex justify-between text-[var(--text-muted)]">
                  <span>{lang === "ur" ? "طریقہ کار" : "Payment Method"}</span>
                  <span>{selectedEntry.paymentMethod}</span>
                </div>
                <div className="flex justify-between text-[var(--text-muted)]">
                  <span>{lang === "ur" ? "اس وقت کا کھاتہ بقایا" : "Running Balance"}</span>
                  <span className="font-bold text-[var(--text-strong)]">{selectedEntry.runningBalanceFormatted}</span>
                </div>
              </div>

              {selectedEntry.isDisputed && (
                <div className="p-3 rounded-xl bg-[var(--danger-bg)] text-[var(--danger)] text-xs border border-[var(--danger)]/20 space-y-1">
                  <strong className="block">{getCustomerString("disputedBadge", lang)}</strong>
                  <p>{selectedEntry.disputeReason}</p>
                </div>
              )}

              {/* Action Buttons */}
              <div className="pt-2 flex flex-col gap-2">
                {!selectedEntry.isVerified && !verifiedIds.has(selectedEntry.id) && (
                  <button
                    onClick={() => handleConfirm(selectedEntry.id)}
                    disabled={confirmingId === selectedEntry.id}
                    className="w-full py-2.5 rounded-xl bg-[var(--kkgs-pine)] hover:bg-[var(--kkgs-pine)]/90 text-white font-semibold flex items-center justify-center gap-2"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    <span>{confirmingId === selectedEntry.id ? getCustomerString("loading", lang) : getCustomerString("confirmEntryAction", lang)}</span>
                  </button>
                )}

                {!selectedEntry.isDisputed && (
                  <button
                    onClick={() => {
                      setDisputeEntry(selectedEntry);
                      setSelectedEntry(null);
                    }}
                    className="w-full py-2.5 rounded-xl border border-[var(--line)] hover:bg-[var(--danger-bg)] hover:text-[var(--danger)] text-[var(--text-muted)] font-semibold flex items-center justify-center gap-2"
                  >
                    <AlertTriangle className="h-4 w-4" />
                    <span>{getCustomerString("disputeEntryAction", lang)}</span>
                  </button>
                )}

                {selectedEntry.receiptId && (
                  <Link
                    href={`/r/${selectedEntry.receiptId}`}
                    target="_blank"
                    className="w-full py-2.5 rounded-xl bg-[var(--paper)] border border-[var(--line)] hover:bg-[var(--muted-bg)] text-[var(--text-strong)] font-semibold flex items-center justify-center gap-2"
                  >
                    <Receipt className="h-4 w-4" />
                    <span>{getCustomerString("viewReceipt", lang)}</span>
                    <ExternalLink className="h-3 w-3 text-[var(--text-muted)]" />
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Dispute Modal */}
      <DisputeEntryModal
        isOpen={Boolean(disputeEntry)}
        onClose={() => setDisputeEntry(null)}
        entry={disputeEntry}
        lang={lang}
      />
    </div>
  );
}
