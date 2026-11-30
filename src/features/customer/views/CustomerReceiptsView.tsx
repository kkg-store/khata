"use client";

import { useState } from "react";
import Link from "next/link";
import { Receipt, Mail, Printer, ExternalLink, Calendar, CheckCircle2, ArrowRight } from "lucide-react";
import type { CustomerReceiptsData, CustomerReceiptRecord } from "../types";
import { getCustomerString } from "../translations";
import { ThermalReceiptModal } from "../components/ThermalReceiptModal";
import { CustomerEmptyState } from "../components/CustomerEmptyState";
import { emailCustomerReceiptAction } from "../server/actions";

interface CustomerReceiptsViewProps {
  data: CustomerReceiptsData;
  lang?: "en" | "ur";
}

export function CustomerReceiptsView({ data, lang = "en" }: CustomerReceiptsViewProps) {
  const [selectedReceipt, setSelectedReceipt] = useState<CustomerReceiptRecord | null>(null);
  const [emailingId, setEmailingId] = useState<string | null>(null);
  const [emailedIds, setEmailedIds] = useState<Set<string>>(new Set());

  const handleQuickEmail = async (receiptId: string) => {
    try {
      setEmailingId(receiptId);
      await emailCustomerReceiptAction(receiptId);
      setEmailedIds((prev) => new Set([...prev, receiptId]));
    } catch {
      // Ignored
    } finally {
      setEmailingId(null);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="bg-[var(--card)] border border-[var(--line)] rounded-3xl p-6 sm:p-8 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Receipt className="h-5 w-5 text-[var(--kkgs-pine)]" />
            <h1 className="font-display text-2xl font-bold tracking-tight text-[var(--text-strong)]">
              {getCustomerString("receiptsTitle", lang)}
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-1">
            {getCustomerString("receiptsSubtitle", lang)}
          </p>
        </div>

        <Link
          href="/me/notifications"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-[var(--paper)] hover:bg-[var(--muted-bg)] border border-[var(--line)] text-xs font-semibold text-[var(--text-strong)] transition self-start sm:self-auto"
        >
          <Mail className="h-3.5 w-3.5 text-[var(--kkgs-slate)]" />
          <span>Email Preferences</span>
        </Link>
      </div>

      {/* Receipts Vault List */}
      {data.receipts.length === 0 ? (
        <CustomerEmptyState
          titleKey="emptyReceiptsTitle"
          descKey="emptyReceiptsDesc"
          spriteName="receipt"
          actionLabel={getCustomerString("backToHome", lang)}
          onAction={() => (window.location.href = "/me")}
          lang={lang}
        />
      ) : (
        <div className="bg-[var(--card)] border border-[var(--line)] rounded-3xl p-6 sm:p-8 shadow-xs space-y-3">
          {data.receipts.map((r) => {
            const isEmailed = emailedIds.has(r.id);

            return (
              <div
                key={r.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-[var(--paper)] border border-[var(--line)] text-xs transition hover:border-[var(--line-strong)]"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-sm text-[var(--text-strong)]">
                      {r.number}
                    </span>
                    <span className="text-[var(--text-muted)]">•</span>
                    <span className="text-xs font-semibold text-[var(--kkgs-pine)]">{r.type}</span>
                    <span className="text-[var(--text-muted)]">•</span>
                    <span className="font-bold text-sm text-[var(--text-strong)]">{r.amountFormatted}</span>
                  </div>
                  <p className="text-[11px] text-[var(--text-muted)] mt-1">{r.formattedDate}</p>
                </div>

                <div className="flex items-center gap-2 shrink-0 pt-2 sm:pt-0 border-t sm:border-0 border-[var(--line)]">
                  <button
                    onClick={() => setSelectedReceipt(r)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--card)] hover:bg-[var(--muted-bg)] border border-[var(--line)] text-xs font-semibold text-[var(--text-strong)] transition"
                  >
                    <Receipt className="h-3.5 w-3.5" />
                    <span>{getCustomerString("openThermalSlip", lang)}</span>
                  </button>

                  <button
                    onClick={() => handleQuickEmail(r.id)}
                    disabled={emailingId === r.id || isEmailed}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[var(--line)] bg-[var(--card)] hover:bg-[var(--muted-bg)] text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text-strong)] transition"
                  >
                    {isEmailed ? <CheckCircle2 className="h-3.5 w-3.5 text-[var(--success)]" /> : <Mail className="h-3.5 w-3.5" />}
                    <span>{isEmailed ? "Sent" : emailingId === r.id ? getCustomerString("loading", lang) : getCustomerString("emailReceiptBtn", lang)}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Thermal Receipt Modal */}
      <ThermalReceiptModal
        isOpen={Boolean(selectedReceipt)}
        onClose={() => setSelectedReceipt(null)}
        receipt={selectedReceipt}
        shop={data.shop}
        customerName={data.customer?.name}
        lang={lang}
      />
    </div>
  );
}
