"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  GitMerge,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import { formatPaisa } from "@/lib/money";
import { mergePartiesAction } from "@/app/actions/parties";
import type { SerializedParty } from "@/app/actions/parties";

export function MergeClient({ parties }: { parties: SerializedParty[] }) {
  const router = useRouter();
  const [sourceId, setSourceId] = useState("");
  const [targetId, setTargetId] = useState("");
  const [reason, setReason] = useState("ڈپلیکیٹ کھاتہ ضم کیا گیا (Duplicate customer merged)");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const sourceParty = parties.find((p) => p.id === sourceId);
  const targetParty = parties.find((p) => p.id === targetId);

  const canMerge =
    sourceParty &&
    targetParty &&
    sourceParty.id !== targetParty.id &&
    sourceParty.type === targetParty.type;

  let combinedBalancePaisa = 0n;
  if (sourceParty && targetParty) {
    combinedBalancePaisa =
      BigInt(sourceParty.balancePaisa) + BigInt(targetParty.balancePaisa);
  }

  const handleMerge = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canMerge) return;
    setError(null);

    const confirmMsg = `کیا آپ واقعی ${sourceParty.name} (${sourceParty.khataNumber}) کو ${targetParty.name} (${targetParty.khataNumber}) میں ضم کرنا چاہتے ہیں؟\n\nتمام ٹرانزیکشنز منتقل ہو جائیں گی اور پرانا کھاتہ آرکائیو ہو جائے گا۔`;
    if (!confirm(confirmMsg)) return;

    startTransition(async () => {
      try {
        const res = await mergePartiesAction({
          sourcePartyId: sourceParty.id,
          targetPartyId: targetParty.id,
          reason,
        });

        if (res.success && res.targetId) {
          router.push(`/parties/${res.targetId}`);
        }
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : "Failed to merge parties";
        setError(msg);
      }
    });
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Link
          href="/parties"
          className="p-2 rounded-xl border border-border hover:bg-muted text-muted-foreground transition"
        >
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <div>
          <h1 className="text-xl font-bold flex items-center gap-2">
            <GitMerge className="h-5 w-5 text-[var(--kkgs-primary)]" />
            <span>کھاتے ضم کریں (Merge Duplicate Parties)</span>
          </h1>
          <p className="text-xs text-muted-foreground">
            دو ڈپلیکیٹ کھاتوں کا تمام ادھار، ادائیگی اور بیلنس ایک کھاتے میں یکجا کریں
          </p>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-red-50 text-red-700 dark:bg-red-950/50 dark:text-red-300 text-sm flex items-center gap-2 border border-red-200 dark:border-red-900">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleMerge} className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Source Party (To be archived) */}
          <div className="p-4 rounded-2xl border border-red-200 dark:border-red-950 bg-red-50/40 dark:bg-red-950/20 space-y-3">
            <div className="text-xs font-bold text-red-700 dark:text-red-400 uppercase tracking-wider">
              1. ڈپلیکیٹ کھاتہ (یہ آرکائیو ہو جائے گا)
            </div>
            <select
              value={sourceId}
              onChange={(e) => setSourceId(e.target.value)}
              className="w-full min-h-11 px-3 rounded-xl border border-border bg-card text-xs font-semibold focus:ring-2 focus:ring-red-500"
            >
              <option value="">کھاتہ منتخب کریں...</option>
              {parties
                .filter((p) => p.id !== targetId && !p.isArchived)
                .map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.khataNumber} • {p.name} ({p.formattedBalance})
                  </option>
                ))}
            </select>

            {sourceParty && (
              <div className="pt-2 border-t border-red-200/60 dark:border-red-900/60 text-xs space-y-1">
                <div className="font-bold text-foreground">{sourceParty.name}</div>
                <div className="text-muted-foreground">فون: {sourceParty.phone || "کوئی نہیں"}</div>
                <div className="font-semibold text-red-600">
                  بقایا بیلنس: {sourceParty.formattedBalance}
                </div>
              </div>
            )}
          </div>

          {/* Target Party (To keep active) */}
          <div className="p-4 rounded-2xl border border-emerald-200 dark:border-emerald-950 bg-emerald-50/40 dark:bg-emerald-950/20 space-y-3">
            <div className="text-xs font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider">
              2. اصل کھاتہ (تمام ڈیٹا اس میں آئے گا)
            </div>
            <select
              value={targetId}
              onChange={(e) => setTargetId(e.target.value)}
              className="w-full min-h-11 px-3 rounded-xl border border-border bg-card text-xs font-semibold focus:ring-2 focus:ring-emerald-500"
            >
              <option value="">کھاتہ منتخب کریں...</option>
              {parties
                .filter((p) => p.id !== sourceId && !p.isArchived)
                .map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.khataNumber} • {p.name} ({p.formattedBalance})
                  </option>
                ))}
            </select>

            {targetParty && (
              <div className="pt-2 border-t border-emerald-200/60 dark:border-emerald-900/60 text-xs space-y-1">
                <div className="font-bold text-foreground">{targetParty.name}</div>
                <div className="text-muted-foreground">فون: {targetParty.phone || "کوئی نہیں"}</div>
                <div className="font-semibold text-emerald-600">
                  موجودہ بیلنس: {targetParty.formattedBalance}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Combined Summary Callout */}
        {sourceParty && targetParty && (
          <div className="p-4 rounded-2xl border border-border bg-card space-y-2">
            <div className="flex items-center gap-2 font-bold text-sm text-foreground">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              <span>نیا مشترکہ بیلنس: {formatPaisa(combinedBalancePaisa)}</span>
            </div>
            <div className="text-xs text-muted-foreground">
              {sourceParty.name} کا بیلنس ({sourceParty.formattedBalance}) اور {targetParty.name} کا
              بیلنس ({targetParty.formattedBalance}) باہم جمع ہو جائیں گے اور تمام لین دین کی تاریخ
              محفوظ رہے گی۔
            </div>
          </div>
        )}

        <div>
          <label className="block text-xs font-semibold text-muted-foreground mb-1">
            ضم کرنے کی وجہ (Reason for Merge) *
          </label>
          <input
            type="text"
            required
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="w-full min-h-11 px-3 rounded-xl border border-border bg-card text-sm focus:ring-2 focus:ring-[var(--kkgs-primary)]"
          />
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          <Link
            href="/parties"
            className="min-h-12 px-5 rounded-2xl border border-border text-sm font-semibold hover:bg-muted flex items-center justify-center transition"
          >
            منسوخ کریں
          </Link>
          <button
            type="submit"
            disabled={!canMerge || isPending}
            className="min-h-12 px-6 rounded-2xl bg-[var(--kkgs-primary)] text-white text-sm font-bold shadow-md hover:opacity-95 disabled:opacity-50 active:scale-95 transition"
          >
            {isPending ? "کھاتے ضم ہو رہے ہیں..." : "کھاتے ضم کریں (Confirm Merge)"}
          </button>
        </div>
      </form>
    </div>
  );
}
