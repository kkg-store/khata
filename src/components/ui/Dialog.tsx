"use client";

import React, { useEffect, useRef } from "react";
import { X } from "lucide-react";

export interface DialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: React.ReactNode;
  className?: string;
}

export function Dialog({ open, onOpenChange, children, className = "" }: DialogProps) {
  const dialogRef = useRef<HTMLDivElement>(null);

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

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-[var(--kkgs-pine)]/40 backdrop-blur-sm transition-opacity"
        onClick={() => onOpenChange(false)}
        aria-hidden="true"
      />

      {/* Dialog Modal Container */}
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        className={`relative z-10 w-full max-w-lg bg-white rounded-[20px] border border-[var(--line)] p-6 shadow-xl transition-all scale-100 ${className}`}
      >
        <button
          type="button"
          onClick={() => onOpenChange(false)}
          className="absolute top-4 end-4 p-2 text-[var(--kkgs-slate)] hover:text-[var(--kkgs-pine)] rounded-full hover:bg-[var(--muted-bg)] min-h-[44px] min-w-[44px] inline-flex items-center justify-center outline-none"
          aria-label="Close dialog"
        >
          <X className="h-4 w-4" />
        </button>
        {children}
      </div>
    </div>
  );
}

export function DialogHeader({
  className = "",
  children,
}: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={`flex flex-col space-y-1.5 pb-4 ${className}`}>{children}</div>;
}

export function DialogTitle({
  className = "",
  children,
}: React.HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h2
      className={`font-display text-xl font-bold tracking-tight text-[var(--kkgs-pine)] ${className}`}
    >
      {children}
    </h2>
  );
}

export function DialogDescription({
  className = "",
  children,
}: React.HTMLAttributes<HTMLParagraphElement>) {
  return <p className={`text-sm text-[var(--kkgs-slate)] ${className}`}>{children}</p>;
}

export function DialogFooter({
  className = "",
  children,
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={`flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2 pt-5 border-t border-[var(--line)] gap-2 ${className}`}
    >
      {children}
    </div>
  );
}
