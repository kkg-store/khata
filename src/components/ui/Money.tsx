"use client";

import React from "react";
import { ArrowDownLeft, ArrowUpRight } from "lucide-react";

export interface MoneyProps {
  /** Value in integer paisa (100 paisa = 1 Rupee) */
  paisa: number | bigint | string;
  /** Direction of money flow */
  direction?: "receivable" | "payable" | "neutral";
  /** Whether to show 'Rs' prefix (default true) */
  showCurrency?: boolean;
  /** Whether to show 'Lena hai' / 'Dena hai' badge label */
  showDirectionLabel?: boolean;
  /** Optional custom CSS class */
  className?: string;
  /** Size variant */
  size?: "sm" | "md" | "lg" | "xl";
}

export function Money({
  paisa,
  direction = "neutral",
  showCurrency = true,
  showDirectionLabel = false,
  className = "",
  size = "md",
}: MoneyProps) {
  const numericPaisa = typeof paisa === "bigint" ? Number(paisa) : Number(paisa) || 0;
  const isNegative = numericPaisa < 0;
  const absolutePaisa = Math.abs(numericPaisa);
  const rupees = Math.floor(absolutePaisa / 100);
  const paisaRemainder = absolutePaisa % 100;

  // Determine direction automatically if set to neutral but negative/positive
  let effectiveDir = direction;
  if (effectiveDir === "neutral") {
    if (numericPaisa > 0) effectiveDir = "receivable";
    else if (numericPaisa < 0) effectiveDir = "payable";
  }

  // Format with en-PK formatting
  const formattedRupees = rupees.toLocaleString("en-PK");
  const formattedWithDecimals =
    paisaRemainder > 0
      ? `${formattedRupees}.${paisaRemainder.toString().padStart(2, "0")}`
      : formattedRupees;

  // Color styles
  let colorClass = "text-[var(--kkgs-pine)]";
  let srLabel = `Rs ${formattedWithDecimals}`;

  if (effectiveDir === "receivable") {
    colorClass = "text-[var(--success)]";
    srLabel = `Rs ${formattedWithDecimals}, Lena hai (customer owes you)`;
  } else if (effectiveDir === "payable") {
    colorClass = "text-[var(--danger)]";
    srLabel = `Rs ${formattedWithDecimals}, Dena hai (you owe customer)`;
  }

  // Size typography
  let sizeClass = "text-base font-semibold";
  let iconSize = "h-4 w-4";
  if (size === "sm") {
    sizeClass = "text-sm font-medium";
    iconSize = "h-3.5 w-3.5";
  } else if (size === "lg") {
    sizeClass = "font-display text-xl sm:text-2xl font-bold";
    iconSize = "h-5 w-5";
  } else if (size === "xl") {
    sizeClass = "font-display text-3xl sm:text-4xl font-bold";
    iconSize = "h-6 w-6";
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 select-none ${colorClass} ${className}`}
      title={srLabel}
    >
      <span className="sr-only">{srLabel}</span>

      {/* Direction Icon */}
      {effectiveDir === "receivable" && (
        <ArrowDownLeft className={`${iconSize} shrink-0 stroke-[2.5]`} aria-hidden="true" />
      )}
      {effectiveDir === "payable" && (
        <ArrowUpRight className={`${iconSize} shrink-0 stroke-[2.5]`} aria-hidden="true" />
      )}

      {/* Numerical display with tabular numerals */}
      <span className={`tabular-nums ${sizeClass}`}>
        {showCurrency && <span className="text-[0.85em] font-normal pe-1">Rs</span>}
        {isNegative && effectiveDir === "neutral" ? "-" : ""}
        {formattedWithDecimals}
      </span>

      {/* Optional Lena / Dena chip */}
      {showDirectionLabel && effectiveDir !== "neutral" && (
        <span
          className={`text-[11px] font-bold px-1.5 py-0.5 rounded-full uppercase tracking-wider ms-1 ${
            effectiveDir === "receivable"
              ? "bg-[var(--success-bg)] text-[var(--success)]"
              : "bg-[var(--danger-bg)] text-[var(--danger)]"
          }`}
        >
          {effectiveDir === "receivable" ? "Lena hai" : "Dena hai"}
        </span>
      )}
    </span>
  );
}
