"use client";

import React, { useEffect } from "react";
import { X } from "lucide-react";

export interface SheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: React.ReactNode;
  side?: "right" | "left";
  className?: string;
}

export function Sheet({
  open,
  onOpenChange,
  children,
  side = "right",
  className = "",
}: SheetProps) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && open) {
        onOpenChange(false);
      }
    };
    if (open) {
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", handleKeyDown);
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onOpenChange]);

  if (!open) return null;

  const sideStyles =
    side === "right"
      ? "inset-y-0 end-0 border-s border-[var(--line)]"
      : "inset-y-0 start-0 border-e border-[var(--line)]";

  return (
    <div className="fixed inset-0 z-50 flex">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-[var(--kkgs-pine)]/40 backdrop-blur-sm transition-opacity"
        onClick={() => onOpenChange(false)}
        aria-hidden="true"
      />

      {/* Sheet Panel */}
      <div
        role="dialog"
        aria-modal="true"
        className={`fixed z-10 w-full sm:max-w-md bg-white p-6 shadow-xl transition-transform overflow-y-auto ${sideStyles} ${className}`}
      >
        <button
          type="button"
          onClick={() => onOpenChange(false)}
          className="absolute top-4 end-4 p-2 text-[var(--kkgs-slate)] hover:text-[var(--kkgs-pine)] rounded-full hover:bg-[var(--muted-bg)] min-h-[44px] min-w-[44px] inline-flex items-center justify-center outline-none"
          aria-label="Close sheet"
        >
          <X className="h-4 w-4" />
        </button>
        {children}
      </div>
    </div>
  );
}
