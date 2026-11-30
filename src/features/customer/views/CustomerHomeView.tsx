"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, AlertTriangle, ArrowRight, Bell, ShieldCheck, CreditCard, ShoppingBag } from "lucide-react";
import type { CustomerHomeData } from "../types";
import { getCustomerString } from "../translations";
import { CustomerHeader } from "../components/CustomerHeader";
import { CustomerBalanceHero } from "../components/CustomerBalanceHero";
import { CustomerEmptyState } from "../components/CustomerEmptyState";
import { DisputeEntryModal } from "../components/DisputeEntryModal";
import { confirmCustomerEntryAction } from "../server/actions";

interface CustomerHomeViewProps {
  data: CustomerHomeData;
  lang?: "en" | "ur";
}

export function CustomerHomeView({ data, lang = "en" }: CustomerHomeViewProps) {
  const [selectedDisputeEntry, setSelectedDisputeEntry] = useState<{
    id: string;
    itemNote: string;
    amountFormatted: string;
    formattedDate: string;
  } | null>(null);
  const [confirmingId, setConfirmingId] = useState<string | null>(null);
  const [confirmedIds, setConfirmedIds] = useState<Set<string>>(new Set());

  const handleConfirm = async (id: string) => {
    try {
      setConfirmingId(id);
      await confirmCustomerEntryAction(id);
      setConfirmedIds((prev) => new Set([...prev, id]));
    } catch {
      // Ignored
    } finally {
      setConfirmingId(null);
    }
  };

  const isUrdu = lang === "ur";

  // Unlinked state
  if (data.unlinked) {
    return (
      <div className="max-w-4xl mx-auto py-6">
        <CustomerHeader shop={data.shop} greetingName={data.user.name} lang={lang} />
        <div className="bg-[var(--card)] border border-[var(--line)] rounded-3xl p-8 text-center max-w-xl mx-auto shadow-sm space-y-4 my-8">
          <div className="h-14 w-14 rounded-2xl bg-[var(--accent-soft)] text-[var(--kkgs-pine)] flex items-center justify-center font-bold text-2xl mx-auto">
            K
          </div>
          <h2 className="font-display text-2xl font-bold text-[var(--text-strong)]">
            {isUrdu ? "اپنا کھاتہ منسلک کریں" : "Link Your Store Khata"}
          </h2>
          <p className="text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed">
            {isUrdu
              ? `آپ کا موبائل نمبر (${data.user.phone || "دستیاب نہیں"}) ابھی تک کامران کریانہ اسٹور کے کھاتے کے ساتھ منسلک نہیں ہے۔ دکاندار سے کہیں کہ وہ آپ کے کھاتے پر یہ موبائل نمبر درج کرے۔`
              : `Your account (${data.user.phone || data.user.email}) is awaiting connection to your customer khata at ${data.shop.name}. Ask the shopkeeper to record your phone number on your ledger.`}
          </p>
          <div className="pt-2">
            <a
              href={`tel:${data.shop.phone}`}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-[var(--kkgs-pine)] text-white text-xs font-semibold shadow-xs"
            >
              <span>{getCustomerString("directCall", lang)}</span>
            </a>
          </div>
        </div>
      </div>
    );
  }

  const unconfirmedEntries = data.pendingConfirmations.filter((t) => !confirmedIds.has(t.id));
  const showEmptyHero = data.balance.isZero && unconfirmedEntries.length === 0;

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* 1. Shop & Customer Header */}
      <CustomerHeader
        shop={data.shop}
        greetingName={data.customer?.urduName && isUrdu ? data.customer.urduName : data.customer?.name}
        lang={lang}
      />

      {/* 2. Large Balance Card */}
      <CustomerBalanceHero
        balanceFormatted={data.balance.balanceFormatted}
        balanceInWordsUrdu={data.balance.balanceInWordsUrdu}
        isOwed={data.balance.isOwed}
        isAdvance={data.balance.isAdvance}
        isZero={data.balance.isZero}
        nextDueDate={data.balance.nextDueDate}
        lastPaymentDate={data.balance.lastPaymentDate}
        lastPaymentAmountFormatted={data.balance.lastPaymentAmountFormatted}
        lang={lang}
      />

      {/* 3. Empty State if Balance is Cleared and no pending items */}
      {showEmptyHero && (
        <CustomerEmptyState
          titleKey="emptyKhataTitle"
          descKey="emptyKhataDesc"
          spriteName="shop_front"
          actionLabel={getCustomerString("quickOrderGroceries", lang)}
          onAction={() => (window.location.href = "/me/shop")}
          lang={lang}
        />
      )}

      {/* 4. Pending Confirmations List */}
      {unconfirmedEntries.length > 0 && (
        <div className="bg-[var(--card)] border border-[var(--line)] rounded-3xl p-6 sm:p-8 shadow-xs">
          <div className="flex items-center justify-between pb-4 border-b border-[var(--line)] mb-4">
            <div className="flex items-center gap-2">
              <span className="p-1.5 rounded-lg bg-[var(--danger-bg)] text-[var(--danger)]">
                <AlertTriangle className="h-4 w-4" />
              </span>
              <div>
                <h3 className="font-display font-bold text-base sm:text-lg text-[var(--text-strong)]">
                  {getCustomerString("pendingConfirmationsTitle", lang)}
                </h3>
                <p className="text-xs text-[var(--text-muted)]">
                  {getCustomerString("pendingConfirmationsDesc", lang)}
                </p>
              </div>
            </div>
            <Link
              href="/me/ledger"
              className="hidden sm:inline-flex items-center gap-1 text-xs font-semibold text-[var(--kkgs-pine)] hover:underline"
            >
              <span>{getCustomerString("ledger", lang)}</span>
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>

          <div className="space-y-3">
            {unconfirmedEntries.map((item) => (
              <div
                key={item.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-[var(--paper)] border border-[var(--line)] text-xs transition hover:border-[var(--line-strong)]"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-semibold text-sm text-[var(--text-strong)]">{item.itemNote}</span>
                    <span className="text-[var(--line-strong)]">•</span>
                    <span className="text-xs text-[var(--text-muted)]">{item.date}</span>
                  </div>
                  <p className="text-sm font-bold text-[var(--danger)] mt-0.5">{item.amountFormatted}</p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => handleConfirm(item.id)}
                    disabled={confirmingId === item.id}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[var(--kkgs-pine)] hover:bg-[var(--kkgs-pine)]/90 text-white font-semibold transition active:scale-[0.98]"
                  >
                    <Check className="h-3.5 w-3.5" />
                    <span>{confirmingId === item.id ? getCustomerString("loading", lang) : getCustomerString("confirm", lang)}</span>
                  </button>

                  <button
                    onClick={() =>
                      setSelectedDisputeEntry({
                        id: item.id,
                        itemNote: item.itemNote,
                        amountFormatted: item.amountFormatted,
                        formattedDate: item.date,
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[var(--line)] bg-[var(--card)] hover:bg-[var(--danger-bg)] hover:text-[var(--danger)] font-semibold text-[var(--text-muted)] transition active:scale-[0.98]"
                  >
                    <AlertTriangle className="h-3.5 w-3.5" />
                    <span>{getCustomerString("dispute", lang)}</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 5. Active Installment Progress Card */}
      {data.activeInstallmentPlan && (
        <div className="bg-[var(--card)] border border-[var(--line)] rounded-3xl p-6 sm:p-8 shadow-xs">
          <div className="flex items-center justify-between pb-3 border-b border-[var(--line)] mb-4">
            <h3 className="font-display font-bold text-base sm:text-lg text-[var(--text-strong)]">
              {getCustomerString("activeInstallmentTitle", lang)}
            </h3>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[var(--accent-soft)] text-[var(--kkgs-pine)]">
              {data.activeInstallmentPlan.frequency}
            </span>
          </div>

          <div className="space-y-3">
            <div className="flex justify-between text-xs sm:text-sm">
              <span className="text-[var(--text-muted)]">{getCustomerString("installmentProgress", lang)}:</span>
              <strong className="text-[var(--text-strong)]">
                {data.activeInstallmentPlan.paidFormatted} / {data.activeInstallmentPlan.totalAmountFormatted} ({data.activeInstallmentPlan.progressPercent}%)
              </strong>
            </div>

            {/* Progress Bar */}
            <div className="w-full h-3 rounded-full bg-[var(--paper)] border border-[var(--line)] overflow-hidden">
              <div
                className="h-full bg-[var(--kkgs-pine)] rounded-full transition-all duration-500"
                style={{ width: `${data.activeInstallmentPlan.progressPercent}%` }}
              />
            </div>

            <div className="flex justify-between text-xs text-[var(--text-muted)] pt-1">
              <span>
                {getCustomerString("remainingAmount", lang)}: <strong>{data.activeInstallmentPlan.remainingFormatted}</strong>
              </span>
              {data.activeInstallmentPlan.nextDueDate && (
                <span>
                  {getCustomerString("nextDueDateLabel", lang)}: <strong>{data.activeInstallmentPlan.nextDueDate}</strong>
                </span>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 6. Shop Notice Board */}
      {data.shopNotices.length > 0 && (
        <div className="bg-[var(--card)] border border-[var(--line)] rounded-3xl p-6 sm:p-8 shadow-xs">
          <div className="flex items-center gap-2 pb-3 border-b border-[var(--line)] mb-4">
            <Bell className="h-4 w-4 text-[var(--kkgs-pine)]" />
            <h3 className="font-display font-bold text-base sm:text-lg text-[var(--text-strong)]">
              {getCustomerString("noticeBoardTitle", lang)}
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {data.shopNotices.map((n) => (
              <div
                key={n.id}
                className="p-4 rounded-2xl bg-[var(--paper)] border border-[var(--line)] space-y-1.5 text-xs"
              >
                <div className="flex justify-between items-start">
                  <h4 className="font-bold text-sm text-[var(--text-strong)]">
                    {isUrdu && n.titleUrdu ? n.titleUrdu : n.title}
                  </h4>
                  <span className="text-[10px] text-[var(--text-muted)] bg-[var(--card)] px-2 py-0.5 rounded-md border border-[var(--line)]">
                    {n.date}
                  </span>
                </div>
                <p className="text-[var(--text-muted)] leading-relaxed">
                  {isUrdu && n.contentUrdu ? n.contentUrdu : n.content}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Modal */}
      <DisputeEntryModal
        isOpen={Boolean(selectedDisputeEntry)}
        onClose={() => setSelectedDisputeEntry(null)}
        entry={selectedDisputeEntry}
        lang={lang}
      />
    </div>
  );
}
