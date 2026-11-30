"use client";

import React, { useEffect } from "react";

export interface DrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: React.ReactNode;
  className?: string;
}

export function Drawer({ open, onOpenChange, children, className = "" }: DrawerProps) {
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
    <div className="fixed inset-0 z-50 flex items-end sm:items-center sm:justify-center">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-[var(--kkgs-pine)]/40 backdrop-blur-sm transition-opacity"
        onClick={() => onOpenChange(false)}
        aria-hidden="true"
      />

      {/* Drawer Surface */}
      <div
        role="dialog"
        aria-modal="true"
        className={`relative z-10 w-full sm:max-w-md bg-white rounded-t-[20px] sm:rounded-[20px] p-6 shadow-2xl transition-transform max-h-[90vh] overflow-y-auto ${className}`}
      >
        {/* Grab Handle */}
        <div className="flex justify-center pb-4 -mt-2">
          <div className="w-12 h-1.5 rounded-full bg-[var(--line-strong)]" />
        </div>
        {children}
      </div>
    </div>
  );
}
