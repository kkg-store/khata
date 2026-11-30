"use client";

import React from "react";
import { ArrowDownLeft, TrendingUp } from "lucide-react";
import { Card } from "./Card";
import { Money } from "./Money";

export interface HeroBalanceCardProps {
  totalReceivablePaisa: number;
  lastWeekDeltaPercent?: number;
  sparklineData?: number[];
  onViewAgeing?: () => void;
  className?: string;
}

export function HeroBalanceCard({
  totalReceivablePaisa,
  lastWeekDeltaPercent = 4.2,
  sparklineData = [120, 140, 135, 160, 180, 210, 250],
  onViewAgeing,
  className = "",
}: HeroBalanceCardProps) {
  const isPositive = lastWeekDeltaPercent >= 0;

  return (
    <Card className={`relative overflow-hidden bg-white border border-[var(--line)] p-6 ${className}`}>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-[var(--success-bg)] text-[var(--success)]">
              <ArrowDownLeft className="h-3.5 w-3.5 stroke-[3]" />
              <span>Kul Lena Hai (Receivable)</span>
            </span>
            <span className="text-xs text-[var(--kkgs-stone)] font-medium">Updated live</span>
          </div>

          <div className="mt-3">
            <Money paisa={totalReceivablePaisa} size="xl" direction="receivable" />
          </div>

          <div className="mt-2 flex items-center gap-2 text-xs">
            <span
              className={`font-semibold inline-flex items-center gap-0.5 ${
                isPositive ? "text-[var(--success)]" : "text-[var(--danger)]"
              }`}
            >
              <TrendingUp className="h-3.5 w-3.5" />
              {isPositive ? `+${lastWeekDeltaPercent}%` : `${lastWeekDeltaPercent}%`}
            </span>
            <span className="text-[var(--kkgs-slate)]">versus last week</span>
          </div>
        </div>

        {/* Action Button & Sparkline */}
        <div className="flex flex-col items-start sm:items-end gap-3 w-full sm:w-auto">
          {sparklineData && sparklineData.length > 1 && (
            <div className="w-28 h-8">
              <svg viewBox="0 0 100 30" className="w-full h-full overflow-visible">
                {(() => {
                  const max = Math.max(...sparklineData);
                  const min = Math.min(...sparklineData);
                  const range = max - min || 1;
                  const points = sparklineData
                    .map((val, idx) => {
                      const x = (idx / (sparklineData.length - 1)) * 100;
                      const y = 30 - ((val - min) / range) * 24 - 3;
                      return `${x},${y}`;
                    })
                    .join(" ");
                  return (
                    <polyline
                      fill="none"
                      stroke="var(--success)"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      points={points}
                    />
                  );
                })()}
              </svg>
            </div>
          )}

          {onViewAgeing && (
            <button
              type="button"
              onClick={onViewAgeing}
              className="text-xs font-semibold text-[var(--kkgs-pine)] hover:underline min-h-[44px] sm:min-h-0 py-1"
            >
              View ageing report &rarr;
            </button>
          )}
        </div>
      </div>
    </Card>
  );
}
