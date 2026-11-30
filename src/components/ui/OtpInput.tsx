"use client";

import React, { useRef, useState, useEffect } from "react";
import { RotateCcw } from "lucide-react";

export interface OtpInputProps {
  value: string;
  onChange: (otp: string) => void;
  onComplete: (otp: string) => void;
  length?: number; // Default 6
  isError?: boolean;
  isDisabled?: boolean;
  remainingCooldownSeconds?: number;
  onResend?: () => void;
  className?: string;
}

export function OtpInput({
  value = "",
  onChange,
  onComplete,
  length = 6,
  isError = false,
  isDisabled = false,
  remainingCooldownSeconds = 0,
  onResend,
  className = "",
}: OtpInputProps) {
  const inputsRef = useRef<(HTMLInputElement | null)[]>([]);
  const [shake, setShake] = useState(false);

  useEffect(() => {
    if (isError) {
      setShake(true);
      const timer = setTimeout(() => setShake(false), 500);
      return () => clearTimeout(timer);
    }
  }, [isError]);

  const handleChange = (index: number, char: string) => {
    if (isDisabled) return;
    const cleanChar = char.replace(/[^0-9]/g, "").slice(-1);

    const valArray = value.split("");
    valArray[index] = cleanChar;
    const nextOtp = valArray.join("");

    onChange(nextOtp);

    // Auto-advance
    if (cleanChar && index < length - 1) {
      inputsRef.current[index + 1]?.focus();
    }

    if (nextOtp.length === length && !nextOtp.includes(" ")) {
      onComplete(nextOtp);
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (isDisabled) return;

    if (e.key === "Backspace") {
      if (!value[index] && index > 0) {
        inputsRef.current[index - 1]?.focus();
      }
    } else if (e.key === "ArrowLeft" && index > 0) {
      inputsRef.current[index - 1]?.focus();
    } else if (e.key === "ArrowRight" && index < length - 1) {
      inputsRef.current[index + 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (isDisabled) return;

    const pastedData = e.clipboardData.getData("text/plain").replace(/[^0-9]/g, "").slice(0, length);
    if (!pastedData) return;

    onChange(pastedData);
    if (pastedData.length === length) {
      onComplete(pastedData);
      inputsRef.current[length - 1]?.focus();
    } else {
      inputsRef.current[pastedData.length]?.focus();
    }
  };

  const digits = Array.from({ length }, (_, i) => value[i] || "");

  return (
    <div className={`flex flex-col items-center gap-4 ${className}`}>
      {/* 6 Digit Cells */}
      <div
        className={`flex items-center gap-2 sm:gap-3 transition-transform ${
          shake ? "animate-bounce" : ""
        }`}
      >
        {digits.map((digit, i) => (
          <input
            key={i}
            ref={(el) => {
              inputsRef.current[i] = el;
            }}
            type="text"
            inputMode="numeric"
            maxLength={1}
            value={digit}
            disabled={isDisabled}
            onChange={(e) => handleChange(i, e.target.value)}
            onKeyDown={(e) => handleKeyDown(i, e)}
            onPaste={handlePaste}
            aria-label={`Digit ${i + 1} of ${length}`}
            className={`w-11 h-12 sm:w-12 sm:h-14 min-h-[44px] text-center text-xl sm:text-2xl font-bold font-mono rounded-[10px] bg-white border-2 outline-none transition-all tabular-nums select-none ${
              isError
                ? "border-[var(--danger)] text-[var(--danger)] bg-[var(--danger-bg)]/20"
                : digit
                ? "border-[var(--kkgs-pine)] text-[var(--kkgs-pine)]"
                : "border-[var(--line-strong)] text-[var(--kkgs-pine)] hover:border-[var(--kkgs-slate)]"
            } focus:border-[var(--kkgs-pine)] focus:ring-2 focus:ring-[var(--kkgs-slate)] focus:ring-offset-1 disabled:opacity-50`}
          />
        ))}
      </div>

      {/* Resend Cooldown Section */}
      {onResend && (
        <div className="flex items-center gap-2 text-xs text-[var(--kkgs-slate)]">
          {remainingCooldownSeconds > 0 ? (
            <div className="flex items-center gap-1.5 font-medium">
              <svg className="w-4 h-4 transform -rotate-90" viewBox="0 0 24 24">
                <circle
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  className="text-[var(--line)]"
                  fill="none"
                />
                <circle
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  className="text-[var(--kkgs-pine)] transition-all duration-1000"
                  fill="none"
                  strokeDasharray={62.8}
                  strokeDashoffset={62.8 * (1 - remainingCooldownSeconds / 60)}
                />
              </svg>
              <span>Resend code in {remainingCooldownSeconds}s</span>
            </div>
          ) : (
            <button
              type="button"
              onClick={onResend}
              className="inline-flex items-center gap-1 text-[var(--kkgs-pine)] font-semibold hover:underline min-h-[44px] py-2 px-1 outline-none"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Resend verification code</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
