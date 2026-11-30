"use client";

import React from "react";
import { PixelSprite } from "@/components/art/PixelSprite";

export interface PaidStampProps {
  /** Triggered once balance reaches zero */
  isPaid?: boolean;
  /** Custom accessible label */
  label?: string;
  className?: string;
}

export function PaidStamp({
  isPaid = true,
  label = "Balance cleared (Hisab Chukta)",
  className = "",
}: PaidStampProps) {
  if (!isPaid) return null;

  return (
    <div
      className={`relative inline-flex items-center justify-center p-2 transform -rotate-12 select-none animate-in fade-in zoom-in duration-300 ${className}`}
      role="status"
      aria-label={label}
    >
      <div className="border-2 border-[var(--success)] p-1 rounded-[4px] bg-[var(--success-bg)]/40 shadow-sm flex flex-col items-center">
        <PixelSprite
          name="paid_stamp_press"
          scale={3}
          fps={6}
          label={label}
        />
        <span className="font-pixel text-[10px] font-bold text-[var(--success)] tracking-widest uppercase mt-0.5">
          PAID / چکا دیا
        </span>
      </div>
    </div>
  );
}
