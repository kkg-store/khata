"use client";

import React from "react";
import {
  CheckCircle2,
  Clock,
  AlertTriangle,
  HelpCircle,
  FileText,
  Send,
  XCircle,
  Check,
} from "lucide-react";

export type StatusType =
  | "Paid"
  | "Partial"
  | "Overdue"
  | "Disputed"
  | "Pending approval"
  | "Verified"
  | "Draft"
  | "Sent"
  | "Failed";

export interface StatusChipProps {
  status: StatusType;
  className?: string;
  showIcon?: boolean;
}

export function StatusChip({ status, className = "", showIcon = true }: StatusChipProps) {
  let colorStyles = "";
  let IconComponent = CheckCircle2;

  switch (status) {
    case "Paid":
    case "Verified":
      colorStyles = "bg-[var(--success-bg)] text-[var(--success)] border-[var(--success)]/20";
      IconComponent = status === "Verified" ? Check : CheckCircle2;
      break;
    case "Partial":
      colorStyles = "bg-[var(--warning-bg)] text-[var(--warning)] border-[var(--warning)]/20";
      IconComponent = Clock;
      break;
    case "Overdue":
    case "Failed":
      colorStyles = "bg-[var(--danger-bg)] text-[var(--danger)] border-[var(--danger)]/20";
      IconComponent = status === "Failed" ? XCircle : AlertTriangle;
      break;
    case "Disputed":
      colorStyles = "bg-[#FBE8E8] text-[#8E2828] border-[#8E2828]/20";
      IconComponent = AlertTriangle;
      break;
    case "Pending approval":
      colorStyles = "bg-[var(--accent-soft)] text-[var(--kkgs-pine)] border-[var(--line)]";
      IconComponent = HelpCircle;
      break;
    case "Sent":
      colorStyles = "bg-[var(--muted-bg)] text-[var(--kkgs-slate)] border-[var(--line)]";
      IconComponent = Send;
      break;
    case "Draft":
    default:
      colorStyles = "bg-[var(--paper)] text-[var(--kkgs-slate)] border-[var(--line)]";
      IconComponent = FileText;
      break;
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border select-none ${colorStyles} ${className}`}
    >
      {showIcon && <IconComponent className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
      <span>{status}</span>
    </span>
  );
}
