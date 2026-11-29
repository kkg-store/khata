"use client";

import Link from "next/link";
import {
  ArrowDownLeft,
  ArrowUpRight,
  CheckCheck,
  Mail,
  MailWarning,
  Minus,
  Receipt,
  ExternalLink,
} from "lucide-react";
import type { ActivityItem } from "@/lib/ledger/dashboard-selector";

export function ActivityTable({
  activities,
  onOpenQuickEntry,
}: {
  activities: ActivityItem[];
  onOpenQuickEntry?: () => void;
}) {
  if (!activities || activities.length === 0) {
    return (
      <div className="rounded-2xl border border-[var(--sky-200)] bg-[var(--cream-50)] p-8 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--sky-100)] text-[var(--blue-600)]">
          <Receipt className="h-6 w-6" />
        </div>
        <h3 className="mt-3 font-serif text-base font-bold text-[var(--slate-900)]">
          No Recent Activity
        </h3>
        <p className="mt-1 text-xs text-[var(--slate-500)] max-w-sm mx-auto">
          No transactions recorded yet today. Start your daily ledger by recording a payment or credit sale.
        </p>
        {onOpenQuickEntry && (
          <button
            type="button"
            onClick={onOpenQuickEntry}
            className="mt-4 ledger-btn-primary text-xs"
          >
            Create First Entry
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-[var(--sky-200)] bg-[var(--cream-50)] shadow-sm overflow-hidden">
      <div className="flex items-center justify-between border-b border-[var(--sky-200)] px-5 py-4">
        <div>
          <h2 className="font-serif text-base font-bold text-[var(--slate-900)]">
            Recent Activity
          </h2>
          <p className="text-xs text-[var(--slate-500)]">
            Last 8 transactions recorded across all customer accounts
          </p>
        </div>
        <Link
          href="/transactions"
          className="text-xs font-semibold text-[var(--blue-600)] hover:underline flex items-center gap-1"
        >
          <span>View all</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Desktop / Tablet Table */}
      <div className="hidden sm:block overflow-x-auto">
        <table className="w-full text-start text-xs">
          <thead>
            <tr className="border-b border-[var(--sky-200)] bg-[var(--cream-100)]/60 text-[11px] font-semibold uppercase tracking-wider text-[var(--slate-500)]">
              <th className="ps-5 pe-3 py-3 text-start">Type</th>
              <th className="px-3 py-3 text-start">Party / Customer</th>
              <th className="px-3 py-3 text-start">Method</th>
              <th className="px-3 py-3 text-start">Note / Detail</th>
              <th className="px-3 py-3 text-end">Amount</th>
              <th className="px-3 py-3 text-center">Receipt</th>
              <th className="pe-5 ps-3 py-3 text-end">Time</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--sky-200)]">
            {activities.map((item) => (
              <tr
                key={item.id}
                className="hover:bg-[var(--sky-100)]/40 transition-colors"
              >
                {/* Type Icon */}
                <td className="ps-5 pe-3 py-3.5 whitespace-nowrap">
                  <div className="flex items-center gap-2">
                    <div
                      className={`flex h-7 w-7 items-center justify-center rounded-lg ${
                        item.isDebit
                          ? "bg-[var(--rose-100)] text-[var(--rose-600)]"
                          : "bg-[var(--green-100)] text-[var(--green-700)]"
                      }`}
                    >
                      {item.isDebit ? (
                        <ArrowUpRight className="h-4 w-4" />
                      ) : (
                        <ArrowDownLeft className="h-4 w-4" />
                      )}
                    </div>
                    <span className="font-medium text-[var(--slate-800)]">
                      {item.type}
                    </span>
                  </div>
                </td>

                {/* Customer */}
                <td className="px-3 py-3.5 whitespace-nowrap">
                  <Link
                    href={`/parties/${item.partyId}`}
                    className="group flex flex-col hover:underline"
                  >
                    <span className="font-semibold text-[var(--slate-900)] group-hover:text-[var(--blue-600)]">
                      {item.partyName}
                    </span>
                    <span className="font-mono text-[10px] text-[var(--slate-500)]">
                      {item.partyKhataNumber}
                    </span>
                  </Link>
                </td>

                {/* Method */}
                <td className="px-3 py-3.5 whitespace-nowrap">
                  <span className="inline-flex items-center rounded-md border border-[var(--sky-200)] bg-[var(--cream-100)] px-2 py-0.5 text-[11px] font-medium text-[var(--slate-700)]">
                    {item.paymentMethod}
                  </span>
                </td>

                {/* Note */}
                <td className="px-3 py-3.5 max-w-[200px] truncate text-[var(--slate-600)]">
                  {item.itemNote || "—"}
                </td>

                {/* Amount */}
                <td className="px-3 py-3.5 text-end font-mono font-semibold whitespace-nowrap">
                  <span
                    className={
                      item.isDebit
                        ? "text-[var(--rose-600)]"
                        : "text-[var(--green-700)]"
                    }
                  >
                    {item.isDebit ? "-" : "+"} {item.amountFormatted}
                  </span>
                </td>

                {/* Receipt Status */}
                <td className="px-3 py-3.5 text-center whitespace-nowrap">
                  {item.receiptStatus === "SENT" ? (
                    <span
                      title="Receipt emailed & verified"
                      className="inline-flex items-center gap-1 text-[var(--green-700)]"
                    >
                      <CheckCheck className="h-4 w-4" />
                    </span>
                  ) : item.receiptStatus === "FAILED" ? (
                    <span
                      title="Receipt delivery failed"
                      className="inline-flex items-center gap-1 text-[var(--amber-600)]"
                    >
                      <MailWarning className="h-4 w-4" />
                    </span>
                  ) : (
                    <span
                      title="No receipt dispatched"
                      className="inline-flex items-center text-[var(--slate-400)]"
                    >
                      <Minus className="h-4 w-4" />
                    </span>
                  )}
                </td>

                {/* Time */}
                <td className="pe-5 ps-3 py-3.5 text-end text-[var(--slate-500)] whitespace-nowrap font-mono text-[11px]">
                  {item.timeFormatted}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Stacked List */}
      <div className="sm:hidden divide-y divide-[var(--sky-200)]">
        {activities.map((item) => (
          <div key={item.id} className="p-4 space-y-2">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2">
                <div
                  className={`flex h-8 w-8 items-center justify-center rounded-lg ${
                    item.isDebit
                      ? "bg-[var(--rose-100)] text-[var(--rose-600)]"
                      : "bg-[var(--green-100)] text-[var(--green-700)]"
                  }`}
                >
                  {item.isDebit ? (
                    <ArrowUpRight className="h-4 w-4" />
                  ) : (
                    <ArrowDownLeft className="h-4 w-4" />
                  )}
                </div>
                <div>
                  <Link
                    href={`/parties/${item.partyId}`}
                    className="font-semibold text-xs text-[var(--slate-900)] hover:underline"
                  >
                    {item.partyName}
                  </Link>
                  <div className="text-[10px] font-mono text-[var(--slate-500)]">
                    {item.partyKhataNumber} • {item.paymentMethod}
                  </div>
                </div>
              </div>
              <div className="text-end">
                <div
                  className={`font-mono font-bold text-xs ${
                    item.isDebit
                      ? "text-[var(--rose-600)]"
                      : "text-[var(--green-700)]"
                  }`}
                >
                  {item.isDebit ? "-" : "+"} {item.amountFormatted}
                </div>
                <div className="text-[10px] text-[var(--slate-500)] font-mono">
                  {item.timeFormatted}
                </div>
              </div>
            </div>
            {item.itemNote && (
              <p className="text-[11px] text-[var(--slate-600)] line-clamp-1 ps-10">
                {item.itemNote}
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
