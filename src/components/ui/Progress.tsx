"use client";

import React from "react";

export interface ProgressProps {
  value: number; // 0 to 100
  label?: string;
  className?: string;
}

export function Progress({ value, label, className = "" }: ProgressProps) {
  const clamped = Math.min(Math.max(value, 0), 100);

  return (
    <div className={`flex flex-col gap-1 w-full select-none ${className}`}>
      {label && (
        <div className="flex justify-between text-xs font-medium text-[var(--kkgs-slate)]">
          <span>{label}</span>
          <span className="font-mono tabular-nums">{clamped}%</span>
        </div>
      )}
      <div
        className="w-full h-2.5 rounded-full bg-[var(--line)] overflow-hidden"
        role="progressbar"
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className="h-full bg-[var(--kkgs-pine)] transition-all duration-300 rounded-full"
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  );
}
