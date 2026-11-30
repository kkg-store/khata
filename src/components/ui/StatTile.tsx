"use client";

import React from "react";
import { type LucideIcon } from "lucide-react";
import { Card } from "./Card";

export interface StatTileProps {
  title: string;
  value: string | React.ReactNode;
  subtitle?: string;
  delta?: { value: string; isPositive: boolean };
  sparklineData?: number[];
  icon?: LucideIcon;
  className?: string;
}

export function StatTile({
  title,
  value,
  subtitle,
  delta,
  sparklineData,
  icon: Icon,
  className = "",
}: StatTileProps) {
  return (
    <Card className={`flex flex-col justify-between h-full min-h-[140px] p-5 ${className}`}>
      {/* Top row: Title and Icon */}
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs sm:text-sm font-medium text-[var(--kkgs-slate)] tracking-tight">
          {title}
        </span>
        {Icon && (
          <div className="p-2 rounded-[8px] bg-[var(--muted-bg)] text-[var(--kkgs-pine)] shrink-0">
            <Icon className="h-4 w-4" aria-hidden="true" />
          </div>
        )}
      </div>

      {/* Middle row: Large KPI Number */}
      <div className="my-2">
        <div className="font-display font-bold text-2xl sm:text-3xl text-[var(--kkgs-pine)] tabular-nums tracking-tight">
          {value}
        </div>
      </div>

      {/* Bottom row: Delta & Subtitle or Sparkline */}
      <div className="flex items-center justify-between text-xs pt-1">
        {delta && (
          <span
            className={`inline-flex items-center gap-1 font-semibold px-2 py-0.5 rounded-full ${
              delta.isPositive
                ? "bg-[var(--success-bg)] text-[var(--success)]"
                : "bg-[var(--danger-bg)] text-[var(--danger)]"
            }`}
          >
            <span>{delta.isPositive ? "+" : "-"}</span>
            <span>{delta.value}</span>
          </span>
        )}

        {subtitle && (
          <span className="text-[var(--kkgs-stone)] font-medium text-[11px] truncate">
            {subtitle}
          </span>
        )}

        {/* Micro Sparkline SVG */}
        {sparklineData && sparklineData.length > 1 && (
          <div className="w-16 h-5 shrink-0 ms-auto">
            <svg viewBox="0 0 60 20" className="w-full h-full overflow-visible">
              {(() => {
                const max = Math.max(...sparklineData);
                const min = Math.min(...sparklineData);
                const range = max - min || 1;
                const points = sparklineData
                  .map((val, idx) => {
                    const x = (idx / (sparklineData.length - 1)) * 60;
                    const y = 20 - ((val - min) / range) * 16 - 2;
                    return `${x},${y}`;
                  })
                  .join(" ");
                return (
                  <polyline
                    fill="none"
                    stroke="var(--kkgs-pine)"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    points={points}
                  />
                );
              })()}
            </svg>
          </div>
        )}
      </div>
    </Card>
  );
}
