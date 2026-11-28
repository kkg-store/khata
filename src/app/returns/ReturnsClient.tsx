"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { createSaleReturnAction } from "@/app/actions/pos";
import { ItemUnit, PaymentMethod } from "@/generated/prisma/enums";

export function ReturnsClient({
  parties,
  wallets,
  recentReturns,
}: {
  parties: Array<{ id: string; name: string; khataNumber: string }>;
  wallets: Array<{ id: string; name: string; type: string }>;
  recentReturns: Array<{
    id: string;
    reason: string;
    totalRefundFormatted: string;
    refundMethod: string;
    creditToAdvance: boolean;
    partyName: string | null;
    itemCount: number;
    createdByName: string;
    createdAt: string;
  }>;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [itemName, setItemName] = useState("");
  const [qty, setQty] = useState("1");
  const [unit, setUnit] = useState<ItemUnit>(ItemUnit.PIECE);
  const [ratePkr, setRatePkr] = useState("");
  const [reason, setReason] = useState("خراب نکلا / تبدیل کرنا ہے");

  const [partyId, setPartyId] = useState("");
  const [refundMethod, setRefundMethod] = useState<PaymentMethod>(PaymentMethod.CASH);
  const [creditToAdvance, setCreditToAdvance] = useState(false);
  const [walletAccountId, setWalletAccountId] = useState(wallets[0]?.id ?? "");

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!itemName.trim() || !ratePkr.trim() || !reason.trim()) return;
    setErrorMsg(null);
    setSuccessMsg(null);

    startTransition(async () => {
      try {
        const res = await createSaleReturnAction({
          partyId: partyId || null,
          reason,
          refundMethod,
          creditToAdvance,
          walletAccountId: walletAccountId || null,
          items: [
            {
              name: itemName.trim(),
              quantityMilli: Math.round((parseFloat(qty) || 1) * 1000),
              unit,
              ratePkr,
            },
          ],
        });

        setSuccessMsg(`واپسی مال کامیاب! کل ریفنڈ: ${res.totalRefundFormatted}`);
        setItemName("");
        setQty("1");
        setRatePkr("");
        router.refresh();
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : "واپسی عمل میں نہیں آ سکی";
        setErrorMsg(msg);
      }
    });
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Link
          href="/pos"
          className="p-2 rounded-xl border border-border hover:bg-muted text-muted-foreground transition"
        >
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <div>
          <h1 className="text-xl font-bold flex items-center gap-2">
            <RotateCcw className="h-5 w-5 text-amber-600" />
            <span>واپسی مال اور ریفنڈ (Sale Returns & Refunds)</span>
          </h1>
          <p className="text-xs text-muted-foreground">
            خراب یا زائد سامان کی واپسی، نقد ریفنڈ یا کسٹمر کے کھاتے میں ایڈوانس جمع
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

      {/* Return Form */}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="p-5 rounded-3xl border border-border bg-card space-y-4">
          <div className="text-sm font-bold text-foreground">واپس کیے جانے والے سامان کی تفصیل</div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
            <input
              type="text"
              required
              value={itemName}
              onChange={(e) => setItemName(e.target.value)}
              placeholder="چیز کا نام (Item Name) *"
              className="sm:col-span-2 min-h-11 px-3 rounded-xl border border-border bg-background text-xs font-medium"
            />
            <div className="flex items-center gap-1">
              <input
                type="number"
                step="any"
                value={qty}
                onChange={(e) => setQty(e.target.value)}
                placeholder="مقدار"
                className="w-16 min-h-11 px-2 rounded-xl border border-border bg-background text-xs font-mono text-center"
              />
              <select
                value={unit}
                onChange={(e) => setUnit(e.target.value as ItemUnit)}
                className="flex-1 min-h-11 px-1 rounded-xl border border-border bg-background text-xs"
              >
                <option value="PIECE">عدد</option>
                <option value="KG">کلو</option>
                <option value="LITER">لیٹر</option>
                <option value="PACK">پیکٹ</option>
                <option value="BORI">بوری</option>
                <option value="DOZEN">درجن</option>
              </select>
            </div>
            <input
              type="text"
              required
              value={ratePkr}
              onChange={(e) => setRatePkr(e.target.value)}
              placeholder="ریٹ فی یونٹ (PKR) *"
              className="min-h-11 px-3 rounded-xl border border-border bg-background text-xs font-mono font-bold"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">
                واپسی کی وجہ (Reason) *
              </label>
              <input
                type="text"
                required
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="خراب نکلا / تاریخ ختم / تبدیل کرنا ہے"
                className="w-full min-h-11 px-3 rounded-xl border border-border bg-background text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">
                گاہک کا کھاتہ (اختیاری)
              </label>
              <select
                value={partyId}
                onChange={(e) => setPartyId(e.target.value)}
                className="w-full min-h-11 px-3 rounded-xl border border-border bg-background text-xs font-medium"
              >
                <option value="">کوئی نہیں (عام نقد گاہک)</option>
                {parties.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.khataNumber} • {p.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Refund Destination */}
          <div className="p-3.5 rounded-2xl bg-muted/40 border border-border space-y-2">
            <div className="text-xs font-bold text-foreground">ریفنڈ کی رقم کی ادائیگی:</div>
            <div className="flex items-center gap-4 text-xs">
              <label className="flex items-center gap-1.5 cursor-pointer font-medium">
                <input
                  type="radio"
                  name="refundType"
                  checked={!creditToAdvance}
                  onChange={() => setCreditToAdvance(false)}
                />
                <span>نقد / دراز سے کیش واپس کریں</span>
              </label>
              {partyId && (
                <label className="flex items-center gap-1.5 cursor-pointer font-medium text-emerald-600">
                  <input
                    type="radio"
                    name="refundType"
                    checked={creditToAdvance}
                    onChange={() => setCreditToAdvance(true)}
                  />
                  <span>گاہک کے ادھار کھاتے میں ایڈوانس جمع کریں</span>
                </label>
              )}
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={isPending}
              className="min-h-12 px-6 rounded-2xl bg-amber-600 hover:bg-amber-700 text-white text-sm font-bold shadow-md transition disabled:opacity-50"
            >
              {isPending ? "واپسی محفوظ ہو رہی ہے..." : "واپسی مال ریکارڈ کریں (Confirm Return)"}
            </button>
          </div>
        </div>
      </form>

      {/* Recent Returns Log */}
      <div className="space-y-3 pt-2">
        <h2 className="text-sm font-bold text-foreground">حالیہ واپسی لاگ (Recent Returns)</h2>
        {recentReturns.length === 0 ? (
          <div className="py-8 text-center rounded-2xl border border-dashed border-border bg-card/50 text-xs text-muted-foreground">
            کوئی واپسی ریکارڈ نہیں ہوئی
          </div>
        ) : (
          <div className="space-y-2">
            {recentReturns.map((r) => (
              <div
                key={r.id}
                className="p-3.5 rounded-2xl border border-border bg-card flex items-center justify-between text-xs"
              >
                <div>
                  <div className="font-bold flex items-center gap-2">
                    <span>{r.reason}</span>
                    {r.partyName && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-muted text-muted-foreground">
                        {r.partyName}
                      </span>
                    )}
                  </div>
                  <div className="text-muted-foreground mt-0.5">
                    طریقہ: {r.creditToAdvance ? "کھاتے میں ایڈوانس" : "نقد"} •{" "}
                    {new Date(r.createdAt).toLocaleDateString()}
                  </div>
                </div>

                <div className="font-mono font-black text-sm text-amber-600">
                  {r.totalRefundFormatted}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
