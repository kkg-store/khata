"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Wallet,
  ArrowDownLeft,
  ArrowUpRight,
  Plus,
  ArrowLeftRight,
  CheckCircle2,
  AlertTriangle,
  Receipt,
  AlertCircle,
  X,
} from "lucide-react";
import { createExpenseAction } from "@/app/actions/cashbook";

export function CashbookClient({
  overview,
  recentExpenses,
}: {
  overview: {
    totalCashInWalletsFormatted: string;
    todayExpensesFormatted: string;
    todaySalesFormatted: string;
    todayReceiptsFormatted: string;
    wallets: Array<{
      id: string;
      name: string;
      type: string;
      balanceFormatted: string;
      isDefault: boolean;
    }>;
    recentClosings: Array<{
      id: string;
      walletName: string;
      businessDate: string;
      expectedFormatted: string;
      actualFormatted: string;
      differenceFormatted: string;
      flagged: boolean;
      closedByName: string;
      closedAt: string;
    }>;
  };
  recentExpenses: Array<{
    id: string;
    category: string;
    amountFormatted: string;
    note: string | null;
    walletName: string | null;
    expenseDate: string;
    createdByName: string;
  }>;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [showExpenseModal, setShowExpenseModal] = useState(false);
  const [category, setCategory] = useState("TEA_SNACKS");
  const [amountPkr, setAmountPkr] = useState("");
  const [note, setNote] = useState("");
  const [walletAccountId, setWalletAccountId] = useState(overview.wallets[0]?.id ?? "");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleExpenseSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    startTransition(async () => {
      try {
        await createExpenseAction({
          category,
          amountPkr,
          walletAccountId: walletAccountId || null,
          note: note.trim() || null,
        });

        setShowExpenseModal(false);
        setAmountPkr("");
        setNote("");
        router.refresh();
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : "خرچہ محفوظ نہیں ہو سکا";
        setErrorMsg(msg);
      }
    });
  };

  return (
    <div className="space-y-5">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold flex items-center gap-2">
            <Wallet className="h-5 w-5 text-[var(--kkgs-primary)]" />
            <span>روزانہ کیش بک (Rozana Hisaab / Cash Book)</span>
          </h1>
          <p className="text-xs text-muted-foreground">
            دکان کے تمام کیش دراز، والٹس، روزانہ اخراجات اور دن کے اختتام کا حساب
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowExpenseModal(true)}
            className="min-h-11 px-4 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm active:scale-95 transition"
          >
            <Plus className="h-4 w-4" />
            <span>+ خرچہ درج کریں</span>
          </button>
          <Link
            href="/cashbook/closing"
            className="min-h-11 px-4 rounded-xl bg-[var(--kkgs-primary)] text-white text-xs font-bold flex items-center gap-1.5 shadow-sm active:scale-95 transition"
          >
            <CheckCircle2 className="h-4 w-4" />
            <span>دن کا حساب بند کریں</span>
          </Link>
          <Link
            href="/cashbook/wallets"
            className="min-h-11 px-3 rounded-xl border border-border text-xs font-semibold hover:bg-muted flex items-center gap-1.5 transition text-muted-foreground"
          >
            <ArrowLeftRight className="h-4 w-4" />
            <span className="hidden sm:inline">رقم ٹرانسفر</span>
          </Link>
        </div>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-4 rounded-2xl border border-border bg-card">
          <div className="text-xs font-semibold text-muted-foreground flex items-center gap-1.5">
            <Wallet className="h-4 w-4 text-[var(--kkgs-primary)]" />
            <span>کل دستیاب کیش</span>
          </div>
          <div className="mt-2 text-xl sm:text-2xl font-black text-[var(--kkgs-primary)]">
            {overview.totalCashInWalletsFormatted}
          </div>
          <div className="text-[11px] text-muted-foreground mt-0.5">تمام والٹس میں کل رقم</div>
        </div>

        <div className="p-4 rounded-2xl border border-emerald-200 dark:border-emerald-950 bg-emerald-50/50 dark:bg-emerald-950/20">
          <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
            <ArrowUpRight className="h-4 w-4" />
            <span>آج کی کاؤنٹر سیل</span>
          </div>
          <div className="mt-2 text-xl sm:text-2xl font-black text-emerald-600 dark:text-emerald-400">
            {overview.todaySalesFormatted}
          </div>
          <div className="text-[11px] text-muted-foreground mt-0.5">نقد و ادھار کل فروخت</div>
        </div>

        <div className="p-4 rounded-2xl border border-emerald-200 dark:border-emerald-950 bg-emerald-50/50 dark:bg-emerald-950/20">
          <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
            <ArrowDownLeft className="h-4 w-4" />
            <span>آج کی وصولی (آمدن)</span>
          </div>
          <div className="mt-2 text-xl sm:text-2xl font-black text-emerald-600 dark:text-emerald-400">
            {overview.todayReceiptsFormatted}
          </div>
          <div className="text-[11px] text-muted-foreground mt-0.5">گاہکوں سے موصول ادھار</div>
        </div>

        <div className="p-4 rounded-2xl border border-red-200 dark:border-red-950 bg-red-50/50 dark:bg-red-950/20">
          <div className="text-xs font-semibold text-red-700 dark:text-red-400 flex items-center gap-1.5">
            <Receipt className="h-4 w-4" />
            <span>آج کے اخراجات</span>
          </div>
          <div className="mt-2 text-xl sm:text-2xl font-black text-red-600 dark:text-red-400">
            {overview.todayExpensesFormatted}
          </div>
          <div className="text-[11px] text-muted-foreground mt-0.5">کرایہ، چائے، بل وغیرہ</div>
        </div>
      </div>

      {/* Wallets Grid */}
      <div className="space-y-3">
        <h2 className="text-sm font-bold text-foreground">کیش دراز اور ڈیجیٹل اکاؤنٹس (Wallets)</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {overview.wallets.map((w) => (
            <div
              key={w.id}
              className="p-4 rounded-2xl border border-border bg-card shadow-xs flex items-center justify-between"
            >
              <div>
                <div className="font-bold text-sm flex items-center gap-1.5">
                  <span>{w.name}</span>
                  {w.isDefault && (
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-muted text-muted-foreground">
                      ڈیفالٹ
                    </span>
                  )}
                </div>
                <div className="text-[11px] text-muted-foreground mt-0.5">قسم: {w.type}</div>
              </div>
              <div className="text-end">
                <div className="text-lg font-black text-foreground">{w.balanceFormatted}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Two-column layout: Recent Expenses & Day-End Closings */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-2">
        {/* Recent Expenses */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold">حالیہ اخراجات (Recent Expenses)</h2>
            <button
              type="button"
              onClick={() => setShowExpenseModal(true)}
              className="text-xs font-semibold text-red-600 hover:underline"
            >
              + نیا خرچہ
            </button>
          </div>

          {recentExpenses.length === 0 ? (
            <div className="py-8 text-center rounded-2xl border border-dashed border-border bg-card/50 text-xs text-muted-foreground">
              ابھی تک کوئی خرچہ ریکارڈ نہیں ہوا
            </div>
          ) : (
            <div className="space-y-2">
              {recentExpenses.map((exp) => (
                <div
                  key={exp.id}
                  className="p-3 rounded-2xl border border-border bg-card flex items-center justify-between text-xs"
                >
                  <div>
                    <div className="font-bold text-foreground">
                      {exp.category} {exp.note ? `• ${exp.note}` : ""}
                    </div>
                    <div className="text-muted-foreground mt-0.5">
                      {exp.walletName || "نقد"} •{" "}
                      {new Date(exp.expenseDate).toLocaleDateString("en-GB", {
                        day: "numeric",
                        month: "short",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </div>
                  </div>
                  <div className="font-black text-red-600 text-sm">
                    - {exp.amountFormatted}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Day-End Closings */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold">دن کے اختتام کا ریکارڈ (Day-End Closings)</h2>
            <Link
              href="/cashbook/closing"
              className="text-xs font-semibold text-[var(--kkgs-primary)] hover:underline"
            >
              نیا کلوزنگ
            </Link>
          </div>

          {overview.recentClosings.length === 0 ? (
            <div className="py-8 text-center rounded-2xl border border-dashed border-border bg-card/50 text-xs text-muted-foreground">
              ابھی تک کوئی دن بند نہیں کیا گیا
            </div>
          ) : (
            <div className="space-y-2">
              {overview.recentClosings.map((c) => (
                <div
                  key={c.id}
                  className={`p-3 rounded-2xl border bg-card flex items-center justify-between text-xs ${
                    c.flagged
                      ? "border-amber-300 dark:border-amber-900 bg-amber-50/20"
                      : "border-border"
                  }`}
                >
                  <div>
                    <div className="font-bold flex items-center gap-1.5">
                      <span>{c.walletName}</span>
                      {c.flagged ? (
                        <span className="text-[10px] px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-700 dark:text-amber-300 font-bold flex items-center gap-1">
                          <AlertTriangle className="h-3 w-3" />
                          <span>فرق: {c.differenceFormatted}</span>
                        </span>
                      ) : (
                        <span className="text-[10px] px-1.5 py-0.2 rounded bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-bold">
                          برابر
                        </span>
                      )}
                    </div>
                    <div className="text-muted-foreground mt-0.5">
                      تاریخ: {new Date(c.businessDate).toLocaleDateString()} • بند کنندہ:{" "}
                      {c.closedByName}
                    </div>
                  </div>

                  <div className="text-end">
                    <div className="font-bold">{c.actualFormatted}</div>
                    <div className="text-[10px] text-muted-foreground">گنتی شدہ کیش</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Add Expense Modal */}
      {showExpenseModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-3xl border border-border bg-card p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div>
                <div className="font-bold text-base">دکان کا خرچہ درج کریں (Record Expense)</div>
                <div className="text-xs text-muted-foreground">
                  رقم اور خرچے کی کیٹیگری درج کریں
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowExpenseModal(false)}
                className="p-1 rounded-lg text-muted-foreground hover:text-foreground"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {errorMsg && (
              <div className="p-3 rounded-xl bg-red-50 text-red-700 text-xs flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleExpenseSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-muted-foreground mb-1">
                  خرچے کی رقم (PKR) *
                </label>
                <input
                  type="text"
                  required
                  autoFocus
                  value={amountPkr}
                  onChange={(e) => setAmountPkr(e.target.value)}
                  placeholder="e.g. 250"
                  className="w-full min-h-12 px-3 rounded-2xl border border-border bg-background text-lg font-bold font-mono focus:ring-2 focus:ring-[var(--kkgs-primary)] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-muted-foreground mb-1">
                  کیٹیگری (Category) *
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full min-h-11 px-3 rounded-xl border border-border bg-background text-xs font-semibold"
                >
                  <option value="TEA_SNACKS">چائے و ناشتہ (Tea & Snacks)</option>
                  <option value="ELECTRICITY">بجلی بل (Electricity Bill)</option>
                  <option value="RENT">دکان کا کرایہ (Shop Rent)</option>
                  <option value="PACKAGING">شاپر و تھیلے (Bags & Packaging)</option>
                  <option value="TRANSPORT">کرایہ گاڑی / سامان ترسیل (Transport)</option>
                  <option value="MAINTENANCE">مرمت و صفائی (Maintenance)</option>
                  <option value="STAFF_MEAL">کھانا ملازمین (Staff Meal)</option>
                  <option value="OTHER">دیگر متفرق (Other)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-muted-foreground mb-1">
                  کس دراز / والٹ سے ادائیگی ہوئی؟
                </label>
                <select
                  value={walletAccountId}
                  onChange={(e) => setWalletAccountId(e.target.value)}
                  className="w-full min-h-11 px-3 rounded-xl border border-border bg-background text-xs font-semibold"
                >
                  {overview.wallets.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.name} ({w.balanceFormatted})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-muted-foreground mb-1">
                  اضافی تفصیل / نوٹ (Note)
                </label>
                <input
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="مثلاً چائے بسکٹ مہمانوں کے لیے"
                  className="w-full min-h-11 px-3 rounded-xl border border-border bg-background text-sm"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowExpenseModal(false)}
                  className="min-h-11 px-4 rounded-xl border border-border text-xs font-semibold"
                >
                  منسوخ کریں
                </button>
                <button
                  type="submit"
                  disabled={isPending || !amountPkr}
                  className="min-h-11 px-5 rounded-xl bg-red-600 text-white text-xs font-bold hover:bg-red-700 disabled:opacity-50 transition"
                >
                  {isPending ? "محفوظ ہو رہا ہے..." : "خرچہ درج کریں"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
