"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  AlertTriangle,
  AlertCircle,
} from "lucide-react";
import { performDayEndClosingAction } from "@/app/actions/cashbook";
import { PAKISTANI_NOTES } from "@/lib/cashbook/denominations";
import { formatPaisa } from "@/lib/money";

export function DayEndClosingClient({
  wallets,
}: {
  wallets: Array<{
    id: string;
    name: string;
    type: string;
    balancePaisa: string;
    balanceFormatted: string;
    isDefault: boolean;
  }>;
}) {
  const [selectedWalletId, setSelectedWalletId] = useState(
    wallets.find((w) => w.isDefault)?.id ?? wallets[0]?.id ?? ""
  );
  const [businessDate, setBusinessDate] = useState(
    new Date().toISOString().slice(0, 10)
  );

  // Denominations state
  const [counts, setCounts] = useState<Record<string, number>>({
    "5000": 0,
    "1000": 0,
    "500": 0,
    "100": 0,
    "50": 0,
    "20": 0,
    "10": 0,
    coins: 0,
  });

  const [notes, setNotes] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successResult, setSuccessResult] = useState<{
    closingId: string;
    expectedCashFormatted: string;
    actualCashFormatted: string;
    differenceFormatted: string;
    status: string;
    isMismatch: boolean;
  } | null>(null);
  const [isPending, startTransition] = useTransition();

  const currentWallet = wallets.find((w) => w.id === selectedWalletId);
  const expectedPaisa = currentWallet ? BigInt(currentWallet.balancePaisa) : 0n;

  // Calculate physical cash live
  let physicalPaisa = 0n;
  for (const note of PAKISTANI_NOTES) {
    const c = counts[note.toString()] || 0;
    physicalPaisa += BigInt(note) * 100n * BigInt(c);
  }
  if (counts.coins) {
    physicalPaisa += BigInt(Math.trunc(counts.coins)) * 100n;
  }

  const differencePaisa = physicalPaisa - expectedPaisa;
  const isMatch = differencePaisa === 0n;
  const isSurplus = differencePaisa > 0n;
  const isShortage = differencePaisa < 0n;

  const handleCountChange = (key: string, val: string) => {
    const parsed = parseInt(val, 10);
    setCounts((prev) => ({
      ...prev,
      [key]: isNaN(parsed) || parsed < 0 ? 0 : parsed,
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentWallet) return;
    setErrorMsg(null);

    startTransition(async () => {
      try {
        const res = await performDayEndClosingAction({
          walletAccountId: currentWallet.id,
          businessDate,
          denominations: counts,
          notes,
        });

        setSuccessResult(res);
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : "کلوزنگ محفوظ نہیں ہو سکی";
        setErrorMsg(msg);
      }
    });
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Link
          href="/cashbook"
          className="p-2 rounded-xl border border-border hover:bg-muted text-muted-foreground transition"
        >
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <div>
          <h1 className="text-xl font-bold flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5 text-[var(--kkgs-primary)]" />
            <span>دن کا حساب بند کریں (Day-End Closing)</span>
          </h1>
          <p className="text-xs text-muted-foreground">
            کیش دراز میں موجود نوٹ گن کر درج کریں اور کھاتے سے ملائیں
          </p>
        </div>
      </div>

      {successResult && (
        <div className="p-5 rounded-3xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 space-y-3">
          <div className="flex items-center gap-2 text-emerald-800 dark:text-emerald-300 font-bold text-base">
            <CheckCircle2 className="h-5 w-5" />
            <span>دن کا حساب کامیابی سے بند اور محفوظ ہو گیا!</span>
          </div>
          <div className="text-xs space-y-1 text-muted-foreground">
            <div>
              کھاتے کے مطابق کیش: <strong>{successResult.expectedCashFormatted}</strong>
            </div>
            <div>
              گنتی شدہ کیش: <strong>{successResult.actualCashFormatted}</strong>
            </div>
            <div>
              فرق: <strong>{successResult.differenceFormatted}</strong> (
              {successResult.status === "EXACT"
                ? "برابر"
                : successResult.status === "SURPLUS"
                  ? "اضافی"
                  : "شارٹ"}
              )
            </div>
          </div>
          <Link
            href="/cashbook"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[var(--kkgs-primary)] text-white text-xs font-bold"
          >
            کیش بک پر واپس جائیں
          </Link>
        </div>
      )}

      {errorMsg && (
        <div className="p-4 rounded-2xl bg-red-50 text-red-700 dark:bg-red-950/50 dark:text-red-300 text-sm flex items-center gap-2 border border-red-200">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {!successResult && (
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Controls: Select Wallet & Date */}
          <div className="p-4 rounded-2xl border border-border bg-card grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">
                کیش دراز / والٹ منتخب کریں *
              </label>
              <select
                value={selectedWalletId}
                onChange={(e) => setSelectedWalletId(e.target.value)}
                className="w-full min-h-11 px-3 rounded-xl border border-border bg-background text-xs font-semibold"
              >
                {wallets.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.name} ({w.balanceFormatted})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">
                کاروباری تاریخ (Business Date) *
              </label>
              <input
                type="date"
                required
                value={businessDate}
                onChange={(e) => setBusinessDate(e.target.value)}
                className="w-full min-h-11 px-3 rounded-xl border border-border bg-background text-sm font-medium"
              />
            </div>
          </div>

          {/* Expected vs Counted Live Comparison */}
          <div className="grid grid-cols-2 gap-3">
            <div className="p-4 rounded-2xl border border-border bg-card">
              <div className="text-xs text-muted-foreground font-semibold">کھاتے کے مطابق مطلوب کیش</div>
              <div className="mt-1 text-xl sm:text-2xl font-black text-foreground">
                {currentWallet?.balanceFormatted}
              </div>
            </div>

            <div className="p-4 rounded-2xl border border-border bg-card">
              <div className="text-xs text-muted-foreground font-semibold">گنتی شدہ کل کیش (Counted)</div>
              <div className="mt-1 text-xl sm:text-2xl font-black text-[var(--kkgs-primary)]">
                {formatPaisa(physicalPaisa)}
              </div>
            </div>
          </div>

          {/* Difference Alert Banner */}
          <div
            className={`p-4 rounded-2xl border text-xs flex items-center justify-between ${
              isMatch
                ? "bg-emerald-50 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300"
                : isSurplus
                  ? "bg-blue-50 dark:bg-blue-950/30 border-blue-300 dark:border-blue-800 text-blue-800 dark:text-blue-300"
                  : "bg-red-50 dark:bg-red-950/30 border-red-300 dark:border-red-800 text-red-800 dark:text-red-300"
            }`}
          >
            <div className="flex items-center gap-2 font-bold">
              {isMatch ? (
                <CheckCircle2 className="h-5 w-5 shrink-0" />
              ) : (
                <AlertTriangle className="h-5 w-5 shrink-0" />
              )}
              <span>
                {isMatch
                  ? "حساب بالکل برابر ہے! کوئی فرق نہیں۔"
                  : isSurplus
                    ? `اضافی کیش (Surplus): ${formatPaisa(differencePaisa)} زائد پایا گیا`
                    : `شارٹیج (Shortage Alert): ${formatPaisa(-differencePaisa)} کیش کم ہے!`}
              </span>
            </div>
            <div className="font-mono font-black text-sm">
              {formatPaisa(differencePaisa, { showSign: true })}
            </div>
          </div>

          {/* Pakistani Denomination Table */}
          <div className="p-4 sm:p-5 rounded-3xl border border-border bg-card space-y-3">
            <div className="text-sm font-bold text-foreground">
              نوٹ گنیں (Pakistani Currency Notes Counter)
            </div>

            <div className="space-y-2">
              {PAKISTANI_NOTES.map((note) => {
                const count = counts[note.toString()] || 0;
                const subtotal = BigInt(note) * 100n * BigInt(count);

                return (
                  <div
                    key={note}
                    className="flex items-center justify-between gap-3 p-2.5 rounded-xl border border-border bg-background"
                  >
                    <div className="font-bold text-sm min-w-24">
                      Rs {note} <span className="text-xs text-muted-foreground font-normal">کا نوٹ</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted-foreground">تعداد:</span>
                      <input
                        type="number"
                        min={0}
                        value={count === 0 ? "" : count}
                        onChange={(e) => handleCountChange(note.toString(), e.target.value)}
                        placeholder="0"
                        className="w-20 min-h-10 px-2 rounded-lg border border-border bg-card text-center font-bold font-mono text-sm"
                      />
                    </div>

                    <div className="font-mono font-bold text-xs text-end min-w-24">
                      = {formatPaisa(subtotal)}
                    </div>
                  </div>
                );
              })}

              {/* Coins row */}
              <div className="flex items-center justify-between gap-3 p-2.5 rounded-xl border border-border bg-background">
                <div className="font-bold text-sm min-w-24">
                  سکے / ریزگاری <span className="text-xs text-muted-foreground font-normal">(Coins)</span>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground">کل روپے:</span>
                  <input
                    type="number"
                    min={0}
                    value={counts.coins === 0 ? "" : counts.coins}
                    onChange={(e) => handleCountChange("coins", e.target.value)}
                    placeholder="0"
                    className="w-20 min-h-10 px-2 rounded-lg border border-border bg-card text-center font-bold font-mono text-sm"
                  />
                </div>

                <div className="font-mono font-bold text-xs text-end min-w-24">
                  = Rs {counts.coins || 0}
                </div>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-muted-foreground mb-1">
              کلوزنگ ریمارکس / نوٹس (Notes)
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="اگر کیش میں کوئی کمی یا بیشی ہے تو اس کی وجہ لکھیں..."
              className="w-full min-h-11 px-3 rounded-xl border border-border bg-card text-sm"
            />
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={isPending}
              className="min-h-12 px-6 rounded-2xl bg-[var(--kkgs-primary)] text-white text-sm font-bold shadow-md hover:opacity-95 disabled:opacity-50 transition"
            >
              {isPending ? "دن کا حساب بند ہو رہا ہے..." : "دن کا حساب بند کریں (Submit Day-End)"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
