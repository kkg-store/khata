"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeftRight,
  Search,
  CreditCard,
} from "lucide-react";
import { TransactionType } from "@/generated/prisma/enums";

export interface TransactionRow {
  id: string;
  partyId: string;
  partyName: string;
  partyKhataNumber: string;
  partyType: "CUSTOMER" | "SUPPLIER";
  type: TransactionType;
  amountPaisa: string;
  amountFormatted: string;
  consumedAdvanceFormatted: string | null;
  runningBalanceFormatted: string;
  itemNote: string | null;
  unit: string | null;
  quantityMilli: number | null;
  paymentMethod: string;
  walletName: string | null;
  transactionDate: string;
  createdByName: string;
}

export function TransactionsClient({
  initialTransactions,
  totalCount,
}: {
  initialTransactions: TransactionRow[];
  totalCount: number;
}) {
  const transactions = initialTransactions;
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("ALL");

  const filtered = transactions.filter((t) => {
    if (typeFilter !== "ALL" && t.type !== typeFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase().trim();
      const matchName = t.partyName.toLowerCase().includes(q);
      const matchKhata = t.partyKhataNumber.toLowerCase().includes(q);
      const matchNote = t.itemNote?.toLowerCase().includes(q);
      return matchName || matchKhata || matchNote;
    }
    return true;
  });

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold flex items-center gap-2">
            <ArrowLeftRight className="h-5 w-5 text-[var(--kkgs-primary)]" />
            <span>روزنامچہ (Roznamcha / All Transactions)</span>
          </h1>
          <p className="text-xs text-muted-foreground">
            دکان کے تمام ادھار، وصولیوں اور ادائیگیوں کا مکمل روزانہ کھاتہ
          </p>
        </div>

        <div className="text-xs font-semibold px-3 py-1.5 rounded-full bg-muted text-muted-foreground self-start sm:self-auto">
          کل {totalCount} اندراجات
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="flex flex-col sm:flex-row items-center gap-2.5">
        <div className="relative flex-1 w-full">
          <Search className="absolute start-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="تلاش کریں... نام، کھاتہ نمبر یا سامان کی تفصیل"
            className="w-full min-h-11 ps-10 pe-3 rounded-2xl border border-border bg-card text-xs focus:ring-2 focus:ring-[var(--kkgs-primary)] focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 text-xs">
          <button
            type="button"
            onClick={() => setTypeFilter("ALL")}
            className={`min-h-9 px-3 rounded-xl font-medium whitespace-nowrap transition ${
              typeFilter === "ALL"
                ? "bg-foreground text-background"
                : "bg-muted text-muted-foreground hover:text-foreground"
            }`}
          >
            تمام
          </button>
          <button
            type="button"
            onClick={() => setTypeFilter("UDHAAR_GIVEN")}
            className={`min-h-9 px-3 rounded-xl font-medium whitespace-nowrap transition ${
              typeFilter === "UDHAAR_GIVEN"
                ? "bg-red-600 text-white"
                : "bg-muted text-muted-foreground hover:text-foreground"
            }`}
          >
            ادھار دیا
          </button>
          <button
            type="button"
            onClick={() => setTypeFilter("PAYMENT_RECEIVED")}
            className={`min-h-9 px-3 rounded-xl font-medium whitespace-nowrap transition ${
              typeFilter === "PAYMENT_RECEIVED"
                ? "bg-emerald-600 text-white"
                : "bg-muted text-muted-foreground hover:text-foreground"
            }`}
          >
            وصول ہوا
          </button>
          <button
            type="button"
            onClick={() => setTypeFilter("SUPPLIER_BILL")}
            className={`min-h-9 px-3 rounded-xl font-medium whitespace-nowrap transition ${
              typeFilter === "SUPPLIER_BILL"
                ? "bg-[var(--kkgs-accent)] text-white"
                : "bg-muted text-muted-foreground hover:text-foreground"
            }`}
          >
            سپلائر بل
          </button>
          <button
            type="button"
            onClick={() => setTypeFilter("DISCOUNT_WAIVER")}
            className={`min-h-9 px-3 rounded-xl font-medium whitespace-nowrap transition ${
              typeFilter === "DISCOUNT_WAIVER"
                ? "bg-purple-600 text-white"
                : "bg-muted text-muted-foreground hover:text-foreground"
            }`}
          >
            رعایت / معافی
          </button>
        </div>
      </div>

      {/* Transaction List */}
      <div className="space-y-2">
        {filtered.length === 0 ? (
          <div className="py-12 text-center rounded-2xl border border-dashed border-border bg-card/50">
            <CreditCard className="h-8 w-8 mx-auto text-muted-foreground/60 mb-2" />
            <div className="font-bold text-sm">کوئی اندراج نہیں ملا</div>
          </div>
        ) : (
          filtered.map((t) => {
            const isDebit =
              t.type === "UDHAAR_GIVEN" ||
              t.type === "SUPPLIER_BILL" ||
              t.type === "LATE_FEE";

            return (
              <div
                key={t.id}
                className="p-3.5 sm:p-4 rounded-2xl border border-border bg-card hover:border-[var(--kkgs-primary)]/40 transition flex items-center justify-between gap-3"
              >
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Link
                      href={`/parties/${t.partyId}`}
                      className="font-bold text-sm hover:text-[var(--kkgs-primary)] transition flex items-center gap-1"
                    >
                      <span>{t.partyName}</span>
                      <span className="font-mono text-[10px] text-muted-foreground">
                        ({t.partyKhataNumber})
                      </span>
                    </Link>

                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                        isDebit
                          ? "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300"
                          : "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
                      }`}
                    >
                      {t.type === "UDHAAR_GIVEN"
                        ? "ادھار دیا"
                        : t.type === "PAYMENT_RECEIVED"
                          ? "وصول ہوا"
                          : t.type === "SUPPLIER_BILL"
                            ? "سپلائر بل"
                            : t.type === "SUPPLIER_PAYMENT"
                              ? "سپلائر ادائیگی"
                              : t.type === "DISCOUNT_WAIVER"
                                ? "رعایت"
                                : t.type}
                    </span>

                    <span className="text-[11px] text-muted-foreground">
                      {new Date(t.transactionDate).toLocaleDateString("en-GB", {
                        day: "numeric",
                        month: "short",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>

                  <div className="text-xs text-muted-foreground truncate">
                    {t.itemNote || "کوئی تفصیل نہیں"} • درج کنندہ: {t.createdByName}
                  </div>
                </div>

                <div className="text-end shrink-0">
                  <div
                    className={`text-base font-black ${
                      isDebit
                        ? "text-red-600 dark:text-red-400"
                        : "text-emerald-600 dark:text-emerald-400"
                    }`}
                  >
                    {isDebit ? "+" : "-"} {t.amountFormatted}
                  </div>
                  <div className="text-[11px] text-muted-foreground">
                    بقایا: {t.runningBalanceFormatted}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
