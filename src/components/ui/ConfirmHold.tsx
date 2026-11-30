"use client";

import React, { useState, useRef, useEffect } from "react";
import { AlertTriangle, ShieldAlert } from "lucide-react";

export interface ConfirmHoldProps {
  /** Duration in milliseconds required to hold (default 2500ms) */
  durationMs?: number;
  /** Callback fired upon full completion of hold */
  onConfirm: () => void;
  /** Normal display label */
  label: string;
  /** Label shown while actively holding down */
  confirmingLabel: string;
  /** Variant style */
  variant?: "destructive" | "primary";
  /** Optional CSS class */
  className?: string;
  /** Disabled state */
  disabled?: boolean;
}

export function ConfirmHold({
  durationMs = 2500,
  onConfirm,
  label,
  confirmingLabel,
  variant = "destructive",
  className = "",
  disabled = false,
}: ConfirmHoldProps) {
  const [isHolding, setIsHolding] = useState(false);
  const [progress, setProgress] = useState(0); // 0 to 1
  const startTimeRef = useRef<number | null>(null);
  const animFrameRef = useRef<number | null>(null);

  const startHold = () => {
    if (disabled) return;
    setIsHolding(true);
    startTimeRef.current = performance.now();

    const tick = (now: number) => {
      if (!startTimeRef.current) return;
      const elapsed = now - startTimeRef.current;
      const currentProgress = Math.min(elapsed / durationMs, 1);
      setProgress(currentProgress);

      if (currentProgress >= 1) {
        setIsHolding(false);
        setProgress(0);
        startTimeRef.current = null;
        onConfirm();
      } else {
        animFrameRef.current = requestAnimationFrame(tick);
      }
    };

    animFrameRef.current = requestAnimationFrame(tick);
  };

  const cancelHold = () => {
    setIsHolding(false);
    setProgress(0);
    startTimeRef.current = null;
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
      }
    };
  }, []);

  const isDestructive = variant === "destructive";
  const bgStyle = isDestructive
    ? "bg-[var(--danger-bg)] text-[var(--danger)] border-[var(--danger)]"
    : "bg-[var(--accent-soft)] text-[var(--kkgs-pine)] border-[var(--kkgs-pine)]";

  const progressFill = isDestructive ? "bg-[var(--danger)]" : "bg-[var(--kkgs-pine)]";

  return (
    <button
      type="button"
      disabled={disabled}
      onMouseDown={startHold}
      onMouseUp={cancelHold}
      onMouseLeave={cancelHold}
      onTouchStart={startHold}
      onTouchEnd={cancelHold}
      onTouchCancel={cancelHold}
      className={`relative overflow-hidden inline-flex items-center justify-center border-2 font-medium px-5 py-2.5 rounded-[10px] min-h-[44px] select-none transition active:scale-[0.99] outline-none focus-visible:ring-2 focus-visible:ring-[var(--kkgs-slate)] focus-visible:ring-offset-2 ${bgStyle} ${className}`}
      aria-label={`${isHolding ? confirmingLabel : label} (Press and hold for 2.5 seconds)`}
    >
      {/* Background Fill Progress Bar */}
      <span
        className={`absolute inset-0 transition-all ${progressFill} opacity-20 pointer-events-none`}
        style={{
          width: `${progress * 100}%`,
          transition: isHolding ? "none" : "width 200ms ease-out",
        }}
        aria-hidden="true"
      />

      {/* Progress Ring / Icon */}
      <span className="relative z-10 flex items-center gap-2">
        {isDestructive ? (
          <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
        ) : (
          <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
        )}
        <span className="text-sm font-semibold">
          {isHolding ? confirmingLabel : label}
        </span>
        {isHolding && (
          <span className="text-xs font-mono font-bold tabular-nums ms-1">
            {Math.round(progress * 100)}%
          </span>
        )}
      </span>
    </button>
  );
}
