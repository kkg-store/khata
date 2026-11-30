"use client";

import React from "react";
import { ArrowUpRight, ArrowDownRight, Minus } from "lucide-react";

export interface KpiDeltaProps {
  value: string | number;
  isPositive?: boolean;
  isNeutral?: boolean;
  suffix?: string;
  className?: string;
}

export function KpiDelta({
  value,
  isPositive = true,
  isNeutral = false,
  suffix = "%",
  className = "",
}: KpiDeltaProps) {
  if (isNeutral) {
    return (
      <span
        className={`inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full bg-[var(--muted-bg)] text-[var(--kkgs-slate)] tabular-nums ${className}`}
      >
        <Minus className="h-3 w-3" />
        <span>{value}{suffix}</span>
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full tabular-nums ${
        isPositive
          ? "bg-[var(--success-bg)] text-[var(--success)]"
          : "bg-[var(--danger-bg)] text-[var(--danger)]"
      } ${className}`}
    >
      {isPositive ? (
        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
      ) : (
        <ArrowDownRight className="h-3.5 w-3.5" aria-hidden="true" />
      )}
      <span>
        {isPositive ? "+" : "-"}
        {value}
        {suffix}
      </span>
    </span>
  );
}
