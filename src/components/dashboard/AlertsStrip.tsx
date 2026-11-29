"use client";

import Link from "next/link";
import {
  AlertTriangle,
  BellOff,
  Boxes,
  CreditCard,
  FileText,
  MailWarning,
} from "lucide-react";
import type { DashboardData } from "@/lib/ledger/dashboard-selector";

export function AlertsStrip({
  alerts,
}: {
  alerts: DashboardData["alerts"];
}) {
  if (!alerts) return null;

  const alertItems = [
    {
      key: "lowStock",
      count: alerts.lowStockCount,
      label: "Low Stock Items",
      labelUrdu: "کم اسٹاک",
      icon: Boxes,
      href: "/inventory?filter=low_stock",
      color: "border-[var(--amber-200)] bg-[var(--cream-100)] text-[var(--amber-800)]",
    },
    {
      key: "chequesDue",
      count: alerts.chequesDueCount,
      label: "Cheques Due Today",
      labelUrdu: "آج کے چیک",
      icon: CreditCard,
      href: "/transactions?type=CHEQUE",
      color: "border-[var(--sky-200)] bg-[var(--sky-50)] text-[var(--blue-700)]",
    },
    {
      key: "billsDue",
      count: alerts.billsDueCount,
      label: "Bills Due",
      labelUrdu: "واجب الادا بل",
      icon: FileText,
      href: "/reports/bills",
      color: "border-[var(--rose-200)] bg-[var(--cream-100)] text-[var(--rose-600)]",
    },
    {
      key: "failedReminders",
      count: alerts.failedRemindersCount,
      label: "Failed WhatsApp/SMS",
      labelUrdu: "ناکام پیغامات",
      icon: BellOff,
      href: "/reminders?status=FAILED",
      color: "border-[var(--rose-200)] bg-[var(--cream-100)] text-[var(--rose-600)]",
    },
    {
      key: "failedReceipts",
      count: alerts.failedReceiptEmailsCount,
      label: "Failed Receipt Emails",
      labelUrdu: "ناکام ای میل رسیدیں",
      icon: MailWarning,
      href: "/settings/security",
      color: "border-[var(--amber-200)] bg-[var(--cream-100)] text-[var(--amber-800)]",
    },
  ].filter((item) => item.count > 0);

  if (alertItems.length === 0) {
    return null;
  }

  return (
    <div className="flex flex-wrap items-center gap-2.5 pt-2">
      <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--slate-500)] flex items-center gap-1.5 pe-1">
        <AlertTriangle className="h-3.5 w-3.5 text-[var(--amber-600)]" />
        <span>Alerts:</span>
      </span>

      {alertItems.map((item) => {
        const Icon = item.icon;
        return (
          <Link
            key={item.key}
            href={item.href}
            className={`inline-flex items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-medium shadow-xs transition hover:scale-[1.02] active:scale-[0.98] ${item.color}`}
          >
            <Icon className="h-3.5 w-3.5 shrink-0" />
            <span>
              <strong>{item.count}</strong> {item.label}
            </span>
          </Link>
        );
      })}
    </div>
  );
}
