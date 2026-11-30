"use client";

import React, { useState } from "react";
import { ShieldCheck, Info } from "lucide-react";

export interface TrustScoreBadgeProps {
  score: number; // 0 to 100
  showDetails?: boolean;
  className?: string;
}

export function TrustScoreBadge({ score, showDetails = false, className = "" }: TrustScoreBadgeProps) {
  const [popoverOpen, setPopoverOpen] = useState(false);

  // Rating tiers:
  // Excellent (90-100, Green)
  // Good (70-89, Sage)
  // Moderate (50-69, Brass)
  // Risky (<50, Brick)
  let tierLabel = "Excellent";
  let tierStyle = "bg-[var(--success-bg)] text-[var(--success)] border-[var(--success)]/30";
  let explainer = "Pays on or before promise date. Zero bounced settlements.";

  if (score < 50) {
    tierLabel = "Risky";
    tierStyle = "bg-[var(--danger-bg)] text-[var(--danger)] border-[var(--danger)]/30";
    explainer = "High outstanding balance and recurring payment delays.";
  } else if (score < 70) {
    tierLabel = "Moderate";
    tierStyle = "bg-[var(--warning-bg)] text-[var(--warning)] border-[var(--warning)]/30";
    explainer = "Occasional payment delays, partial installments.";
  } else if (score < 90) {
    tierLabel = "Good";
    tierStyle = "bg-[#EEF1F0] text-[var(--kkgs-pine)] border-[var(--line)]";
    explainer = "Consistent khata customer with regular settlements.";
  }

  return (
    <div className={`relative inline-block ${className}`}>
      <button
        type="button"
        onClick={() => setPopoverOpen(!popoverOpen)}
        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border select-none outline-none focus-visible:ring-2 focus-visible:ring-[var(--kkgs-slate)] min-h-[32px] sm:min-h-0 ${tierStyle}`}
        aria-label={`Trust Score ${score} out of 100: ${tierLabel}`}
      >
        <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span className="tabular-nums font-mono">{score}</span>
        <span className="text-[10px] uppercase tracking-wide opacity-90">{tierLabel}</span>
      </button>

      {/* Explainer Popover */}
      {popoverOpen && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setPopoverOpen(false)}
            aria-hidden="true"
          />
          <div className="absolute z-50 start-0 mt-2 w-64 p-3 bg-white border border-[var(--line)] rounded-[12px] shadow-md text-xs text-[var(--kkgs-pine)] space-y-1.5">
            <div className="flex items-center justify-between font-bold">
              <span>Trust Reliability Score</span>
              <span className="font-mono text-xs">{score}/100</span>
            </div>
            <p className="text-[11px] text-[var(--kkgs-slate)] leading-relaxed">
              {explainer}
            </p>
            <div className="pt-1.5 border-t border-[var(--line)] flex justify-between text-[10px] text-[var(--kkgs-stone)] font-medium">
              <span>Automated KKGS Rating</span>
              <button
                type="button"
                onClick={() => setPopoverOpen(false)}
                className="text-[var(--kkgs-pine)] font-semibold hover:underline"
              >
                Close
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
