"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowLeftRight,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { createAccountTransferAction } from "@/app/actions/cashbook";

export function WalletTransfersClient({
  wallets,
  recentTransfers,
}: {
  wallets: Array<{
    id: string;
    name: string;
    type: string;
    balanceFormatted: string;
  }>;
  recentTransfers: Array<{
    id: string;
    fromName: string;
    toName: string;
    amountFormatted: string;
    note: string | null;
    createdByName: string;
    createdAt: string;
  }>;
}) {
  const router = useRouter();
  const [fromId, setFromId] = useState(wallets[0]?.id ?? "");
  const [toId, setToId] = useState(wallets[1]?.id ?? wallets[0]?.id ?? "");
  const [amountPkr, setAmountPkr] = useState("");
  const [note, setNote] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleTransfer = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    startTransition(async () => {
      try {
        await createAccountTransferAction({
          fromAccountId: fromId,
          toAccountId: toId,
          amountPkr,
          note: note.trim() || null,
        });

        setSuccessMsg("رقم کامیابی سے منتقل ہو گئی!");
        setAmountPkr("");
        setNote("");
        router.refresh();
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : "منتقلی ناکام ہو گئی";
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
            <ArrowLeftRight className="h-5 w-5 text-[var(--kkgs-primary)]" />
            <span>رقم منتقل کریں (Transfer Between Wallets)</span>
          </h1>
          <p className="text-xs text-muted-foreground">
            کیش دراز سے ایزی پیسہ، جاز کیش یا بینک میں رقم جمع یا منتقل کریں
          </p>
        </div>
      </div>

      {successMsg && (
        <div className="p-4 rounded-2xl bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300 text-sm flex items-center gap-2 border border-emerald-300">
          <CheckCircle2 className="h-5 w-5 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-4 rounded-2xl bg-red-50 text-red-700 dark:bg-red-950/50 dark:text-red-300 text-sm flex items-center gap-2 border border-red-200">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <form onSubmit={handleTransfer} className="space-y-4">
        <div className="p-5 rounded-3xl border border-border bg-card space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">
                کہاں سے نکالیں (From Wallet) *
              </label>
              <select
                value={fromId}
                onChange={(e) => setFromId(e.target.value)}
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
                کہاں بھیجیں (To Wallet) *
              </label>
              <select
                value={toId}
                onChange={(e) => setToId(e.target.value)}
                className="w-full min-h-11 px-3 rounded-xl border border-border bg-background text-xs font-semibold"
              >
                {wallets.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.name} ({w.balanceFormatted})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-muted-foreground mb-1">
              منتقل کی جانے والی رقم (Amount in PKR) *
            </label>
            <input
              type="text"
              required
              value={amountPkr}
              onChange={(e) => setAmountPkr(e.target.value)}
              placeholder="e.g. 5000"
              className="w-full min-h-12 px-3 rounded-2xl border border-border bg-background text-lg font-bold font-mono focus:ring-2 focus:ring-[var(--kkgs-primary)] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-muted-foreground mb-1">
              وجہ / تفصیل (Note)
            </label>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="مثلاً کیش دراز سے ایزی پیسہ میں لوڈ ڈلوایا"
              className="w-full min-h-11 px-3 rounded-xl border border-border bg-background text-sm"
            />
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={isPending || !amountPkr || fromId === toId}
              className="min-h-12 px-6 rounded-2xl bg-[var(--kkgs-primary)] text-white text-sm font-bold shadow-md hover:opacity-95 disabled:opacity-50 transition"
            >
              {isPending ? "رقم منتقل ہو رہی ہے..." : "رقم منتقل کریں (Confirm Transfer)"}
            </button>
          </div>
        </div>
      </form>

      {/* Transfer History */}
      <div className="space-y-3 pt-2">
        <h2 className="text-sm font-bold text-foreground">حالیہ منتقلی کی تاریخ (Transfer History)</h2>
        {recentTransfers.length === 0 ? (
          <div className="py-8 text-center rounded-2xl border border-dashed border-border bg-card/50 text-xs text-muted-foreground">
            ابھی تک کوئی منتقلی نہیں ہوئی
          </div>
        ) : (
          <div className="space-y-2">
            {recentTransfers.map((t) => (
              <div
                key={t.id}
                className="p-3.5 rounded-2xl border border-border bg-card flex items-center justify-between text-xs"
              >
                <div>
                  <div className="font-bold flex items-center gap-1.5">
                    <span>{t.fromName}</span>
                    <ArrowLeftRight className="h-3.5 w-3.5 text-muted-foreground" />
                    <span>{t.toName}</span>
                  </div>
                  <div className="text-muted-foreground mt-0.5">
                    {t.note ? `${t.note} • ` : ""}
                    {new Date(t.createdAt).toLocaleDateString("en-GB", {
                      day: "numeric",
                      month: "short",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </div>
                </div>
                <div className="font-mono font-black text-sm text-[var(--kkgs-primary)]">
                  {t.amountFormatted}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
