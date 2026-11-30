"use client";

import React, { useState, useEffect } from "react";
import { AlertCircle } from "lucide-react";
import { numberToUrduWords } from "@/lib/money/urdu-words";

export interface AmountInputProps {
  valuePaisa: number;
  onChangePaisa: (paisa: number) => void;
  currency?: string; // Default "Rs"
  maxPaisa?: number;
  error?: string;
  showUrduWords?: boolean;
  label?: string;
  className?: string;
  disabled?: boolean;
}

export function AmountInput({
  valuePaisa,
  onChangePaisa,
  currency = "Rs",
  maxPaisa,
  error,
  showUrduWords = true,
  label = "Amount",
  className = "",
  disabled = false,
}: AmountInputProps) {
  // Convert paisa to rupees string
  const rupees = Math.floor(valuePaisa / 100);
  const [displayValue, setDisplayValue] = useState(
    rupees > 0 ? rupees.toLocaleString("en-PK") : ""
  );

  useEffect(() => {
    const currentRupees = Math.floor(valuePaisa / 100);
    if (currentRupees === 0 && displayValue === "") return;
    const formatted = currentRupees.toLocaleString("en-PK");
    if (formatted !== displayValue) {
      setDisplayValue(currentRupees > 0 ? formatted : "");
    }
  }, [valuePaisa]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Remove non-numeric characters
    const rawVal = e.target.value.replace(/[^0-9]/g, "");
    if (!rawVal) {
      setDisplayValue("");
      onChangePaisa(0);
      return;
    }

    const numRupees = parseInt(rawVal, 10);
    const newPaisa = numRupees * 100;

    if (maxPaisa && newPaisa > maxPaisa) {
      return;
    }

    setDisplayValue(numRupees.toLocaleString("en-PK"));
    onChangePaisa(newPaisa);
  };

  const urduWords = showUrduWords && rupees > 0 ? numberToUrduWords(rupees) : null;
  const hasError = Boolean(error);

  return (
    <div className={`flex flex-col gap-1.5 w-full ${className}`}>
      {label && (
        <label className="text-xs sm:text-sm font-medium text-[var(--kkgs-pine)] select-none">
          {label}
        </label>
      )}

      <div
        className={`relative flex items-center bg-white rounded-[12px] border transition-all px-4 py-2 min-h-[56px] ${
          hasError
            ? "border-[var(--danger)] ring-1 ring-[var(--danger)]"
            : "border-[var(--line-strong)] hover:border-[var(--kkgs-slate)] focus-within:border-[var(--kkgs-slate)] focus-within:ring-2 focus-within:ring-[var(--kkgs-slate)]"
        } ${disabled ? "opacity-50 pointer-events-none bg-[var(--muted-bg)]" : ""}`}
      >
        <span className="font-display font-semibold text-lg text-[var(--kkgs-slate)] pe-2 select-none shrink-0">
          {currency}
        </span>

        <input
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          value={displayValue}
          onChange={handleChange}
          disabled={disabled}
          placeholder="0"
          className="w-full font-display font-bold text-2xl sm:text-3xl text-[var(--kkgs-pine)] bg-transparent outline-none placeholder:text-[var(--kkgs-stone)] tabular-nums"
        />

        {hasError && (
          <AlertCircle className="h-5 w-5 text-[var(--danger)] shrink-0 ms-2" aria-hidden="true" />
        )}
      </div>

      {/* Live Real-time Urdu Words Feedback */}
      {urduWords && (
        <div className="flex items-center justify-between text-xs px-1 text-[var(--kkgs-slate)] pt-0.5">
          <span className="text-[11px] font-sans text-[var(--kkgs-stone)]">In Urdu:</span>
          <span
            dir="rtl"
            className="font-urdu font-medium text-[var(--kkgs-pine)] tracking-wide"
            style={{ fontFamily: "var(--font-urdu-ui), sans-serif" }}
          >
            {urduWords}
          </span>
        </div>
      )}

      {hasError && (
        <p role="alert" className="text-xs text-[var(--danger)] font-medium ps-1">
          {error}
        </p>
      )}
    </div>
  );
}
