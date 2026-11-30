"use client";

import Link from "next/link";
import { CreditCard, FileSpreadsheet, ShoppingBag, ArrowUpRight, ArrowDownLeft, CheckCircle2, Calendar, Clock } from "lucide-react";
import { getCustomerString } from "../translations";

interface CustomerBalanceHeroProps {
  balanceFormatted: string;
  balanceInWordsUrdu: string;
  isOwed: boolean;
  isAdvance: boolean;
  isZero: boolean;
  nextDueDate: string | null;
  lastPaymentDate: string | null;
  lastPaymentAmountFormatted: string | null;
  lang?: "en" | "ur";
}

export function CustomerBalanceHero({
  balanceFormatted,
  balanceInWordsUrdu,
  isOwed,
  isAdvance,
  isZero,
  nextDueDate,
  lastPaymentDate,
  lastPaymentAmountFormatted,
  lang = "en",
}: CustomerBalanceHeroProps) {
  const isUrdu = lang === "ur";

  // Direction label
  const directionTitle = isZero
    ? getCustomerString("balanceCleared", lang)
    : isOwed
    ? getCustomerString("youOwe", lang)
    : getCustomerString("shopOwesYou", lang);

  return (
    <div className="bg-[var(--card)] border border-[var(--line)] rounded-3xl p-6 sm:p-8 mb-6 shadow-sm relative overflow-hidden">
      {/* Decorative subtle background tint based on balance state */}
      <div
        className={`absolute -top-24 -end-24 w-72 h-72 rounded-full blur-3xl pointer-events-none opacity-20 ${
          isZero
            ? "bg-[var(--success)]"
            : isOwed
            ? "bg-[var(--danger)]"
            : "bg-[var(--kkgs-pine)]"
        }`}
      />

      <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
        {/* Left: Direction and Big Figure */}
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            {isZero ? (
              <CheckCircle2 className="h-5 w-5 text-[var(--success)]" />
            ) : isOwed ? (
              <span className="p-1.5 rounded-lg bg-[var(--danger-bg)] text-[var(--danger)]">
                <ArrowUpRight className="h-4 w-4" />
              </span>
            ) : (
              <span className="p-1.5 rounded-lg bg-[var(--success-bg)] text-[var(--success)]">
                <ArrowDownLeft className="h-4 w-4" />
              </span>
            )}
            <span className="text-xs sm:text-sm font-semibold tracking-wide uppercase text-[var(--text-muted)]">
              {directionTitle}
            </span>
          </div>

          <div className="flex items-baseline gap-3 flex-wrap">
            <h2 className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-[var(--text-strong)] tabular-nums">
              {isZero ? "Rs 0" : balanceFormatted}
            </h2>
          </div>

          {/* Urdu Words representation */}
          <div className="inline-block px-3 py-1 rounded-xl bg-[var(--muted-bg)] border border-[var(--line)]">
            <p className="font-urdu-prose text-sm sm:text-base text-[var(--kkgs-pine)] leading-relaxed font-semibold">
              {balanceInWordsUrdu}
            </p>
          </div>

          {/* Due date & Last payment details */}
          <div className="flex flex-wrap items-center gap-4 pt-2 text-xs sm:text-sm text-[var(--text-muted)]">
            {nextDueDate && (
              <div className="flex items-center gap-1.5 bg-[var(--paper)] px-3 py-1 rounded-lg border border-[var(--line)]">
                <Calendar className="h-3.5 w-3.5 text-[var(--danger)]" />
                <span>
                  {getCustomerString("nextDueDateLabel", lang)}:{" "}
                  <strong className="text-[var(--text-strong)]">{nextDueDate}</strong>
                </span>
              </div>
            )}
            {lastPaymentDate && (
              <div className="flex items-center gap-1.5 bg-[var(--paper)] px-3 py-1 rounded-lg border border-[var(--line)]">
                <Clock className="h-3.5 w-3.5 text-[var(--success)]" />
                <span>
                  {getCustomerString("lastPaymentDateLabel", lang)}:{" "}
                  <strong className="text-[var(--text-strong)]">
                    {lastPaymentAmountFormatted} ({lastPaymentDate})
                  </strong>
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Right: Primary Call to Action Buttons */}
        <div className="flex flex-col sm:flex-row md:flex-col lg:flex-row gap-3 shrink-0">
          <Link
            href="/me/pay"
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-[var(--kkgs-pine)] hover:bg-[var(--kkgs-pine)]/90 text-white font-semibold text-sm shadow-sm transition active:scale-[0.98]"
          >
            <CreditCard className="h-4 w-4" />
            <span>{getCustomerString("quickPayNow", lang)}</span>
          </Link>

          <Link
            href="/me/statements"
            className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-[var(--paper)] hover:bg-[var(--muted-bg)] border border-[var(--line)] text-[var(--text-strong)] font-semibold text-sm transition active:scale-[0.98]"
          >
            <FileSpreadsheet className="h-4 w-4 text-[var(--kkgs-slate)]" />
            <span>{getCustomerString("quickViewStatement", lang)}</span>
          </Link>

          <Link
            href="/me/shop"
            className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-[var(--accent-soft)] hover:bg-[var(--accent-soft)]/80 text-[var(--kkgs-pine)] font-semibold text-sm border border-[var(--line)] transition active:scale-[0.98]"
          >
            <ShoppingBag className="h-4 w-4" />
            <span>{getCustomerString("quickOrderGroceries", lang)}</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
