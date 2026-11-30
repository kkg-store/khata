"use client";

import React from "react";
import { Info, CheckCircle2, AlertTriangle, AlertCircle, X } from "lucide-react";

export interface BannerProps {
  type?: "info" | "success" | "warning" | "danger";
  title?: string;
  description: React.ReactNode;
  onDismiss?: () => void;
  className?: string;
}

export function Banner({
  type = "info",
  title,
  description,
  onDismiss,
  className = "",
}: BannerProps) {
  let style = "bg-[var(--info-bg)] text-[var(--kkgs-pine)] border-[var(--line)]";
  let Icon = Info;

  if (type === "success") {
    style = "bg-[var(--success-bg)] text-[var(--success)] border-[var(--success)]/20";
    Icon = CheckCircle2;
  } else if (type === "warning") {
    style = "bg-[var(--warning-bg)] text-[var(--warning)] border-[var(--warning)]/20";
    Icon = AlertTriangle;
  } else if (type === "danger") {
    style = "bg-[var(--danger-bg)] text-[var(--danger)] border-[var(--danger)]/20";
    Icon = AlertCircle;
  }

  return (
    <div
      role="alert"
      className={`relative flex items-start gap-3 p-3.5 sm:p-4 rounded-[12px] border text-xs sm:text-sm select-none ${style} ${className}`}
    >
      <Icon className="h-5 w-5 shrink-0 mt-0.5" aria-hidden="true" />
      <div className="flex-1 space-y-0.5">
        {title && <h5 className="font-bold">{title}</h5>}
        <div className="leading-relaxed opacity-90">{description}</div>
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          className="p-1 rounded hover:bg-black/5 min-h-[44px] min-w-[44px] inline-flex items-center justify-center -me-2 -mt-2 outline-none"
          aria-label="Dismiss banner"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
