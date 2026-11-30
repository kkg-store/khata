"use client";

import { useState } from "react";
import {
  FileSpreadsheet,
  Printer,
  Download,
  Share2,
  Calendar,
  ArrowUpRight,
  ArrowDownLeft,
  CheckCircle2,
} from "lucide-react";
import type { CustomerStatementData } from "../types";
import { getCustomerString } from "../translations";

interface CustomerStatementsViewProps {
  initialData: CustomerStatementData;
  lang?: "en" | "ur";
}

export function CustomerStatementsView({ initialData, lang = "en" }: CustomerStatementsViewProps) {
  const isUrdu = lang === "ur";
  const [data, setData] = useState<CustomerStatementData>(initialData);
  const [selectedPreset, setSelectedPreset] = useState("THIS_MONTH");
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerate = async (preset: string) => {
    setSelectedPreset(preset);
    try {
      setIsGenerating(true);
      const url = new URL(window.location.href);
      url.searchParams.set("range", preset);
      window.location.href = url.toString();
    } catch {
      // Ignored
    } finally {
      setIsGenerating(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const whatsappHref = `https://wa.me/?text=${data.whatsappShareText}`;

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Title & Toolbar */}
      <div className="bg-[var(--card)] border border-[var(--line)] rounded-3xl p-6 sm:p-8 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden">
        <div>
          <div className="flex items-center gap-2">
            <FileSpreadsheet className="h-5 w-5 text-[var(--kkgs-pine)]" />
            <h1 className="font-display text-2xl font-bold tracking-tight text-[var(--text-strong)]">
              {getCustomerString("statementsTitle", lang)}
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-1">
            {getCustomerString("statementsSubtitle", lang)}
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
          <button
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-[var(--paper)] hover:bg-[var(--muted-bg)] border border-[var(--line)] text-xs font-semibold text-[var(--text-strong)] transition"
          >
            <Printer className="h-4 w-4" />
            <span>{getCustomerString("downloadPdf", lang)}</span>
          </button>

          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-[var(--kkgs-pine)] hover:bg-[var(--kkgs-pine)]/90 text-white text-xs font-semibold shadow-xs transition"
          >
            <Share2 className="h-4 w-4" />
            <span>{getCustomerString("shareWhatsapp", lang)}</span>
          </a>
        </div>
      </div>

      {/* Preset Selector */}
      <div className="bg-[var(--card)] border border-[var(--line)] rounded-3xl p-4 sm:p-6 shadow-xs print:hidden space-y-3">
        <label className="block text-xs font-semibold text-[var(--text-strong)]">
          {getCustomerString("selectRangePreset", lang)}
        </label>
        <div className="flex items-center gap-2 flex-wrap">
          {[
            { id: "THIS_MONTH", label: getCustomerString("thisMonth", lang) },
            { id: "LAST_MONTH", label: getCustomerString("lastMonth", lang) },
            { id: "LAST_90_DAYS", label: getCustomerString("last90Days", lang) },
          ].map((p) => (
            <button
              key={p.id}
              onClick={() => handleGenerate(p.id)}
              disabled={isGenerating}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition ${
                selectedPreset === p.id
                  ? "bg-[var(--kkgs-pine)] text-white shadow-xs"
                  : "bg-[var(--paper)] text-[var(--text-muted)] border border-[var(--line)] hover:text-[var(--text-strong)]"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* Printable Statement Sheet */}
      <div className="bg-[var(--card)] border border-[var(--line)] rounded-3xl p-6 sm:p-10 shadow-sm space-y-6">
        {/* Statement Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start border-b border-[var(--line)] pb-6 gap-4">
          <div>
            <span className="text-[11px] font-bold text-[var(--kkgs-pine)] uppercase tracking-wider block">
              Official Account Statement
            </span>
            <h2 className="font-display text-2xl font-bold text-[var(--text-strong)] mt-0.5">
              {data.shop.fullName}
            </h2>
            <p className="text-xs text-[var(--text-muted)]">{data.shop.address}</p>
            <p className="text-xs text-[var(--text-muted)]">Tel: {data.shop.phone}</p>
          </div>

          <div className="text-start sm:text-end text-xs space-y-1">
            <p className="text-[var(--text-muted)]">
              Customer: <strong className="text-[var(--text-strong)] text-sm">{data.customer?.name}</strong>
            </p>
            <p className="text-[var(--text-muted)]">
              Khata ID: <strong className="font-mono text-[var(--text-strong)]">{data.customer?.khataNumber}</strong>
            </p>
            <p className="text-[var(--text-muted)]">
              Period: <strong className="text-[var(--text-strong)]">{data.dateRange.label}</strong> ({data.dateRange.startDate} - {data.dateRange.endDate})
            </p>
          </div>
        </div>

        {/* Financial Summary Boxes */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div className="p-3.5 rounded-2xl bg-[var(--paper)] border border-[var(--line)]">
            <span className="text-[var(--text-muted)] block mb-1">{getCustomerString("openingBalance", lang)}</span>
            <strong className="text-sm sm:text-base font-extrabold text-[var(--text-strong)] tabular-nums">
              {data.openingBalanceFormatted}
            </strong>
          </div>
          <div className="p-3.5 rounded-2xl bg-[var(--paper)] border border-[var(--line)]">
            <span className="text-[var(--text-muted)] block mb-1">{getCustomerString("totalPurchases", lang)}</span>
            <strong className="text-sm sm:text-base font-extrabold text-[var(--danger)] tabular-nums">
              + {data.totalDebitFormatted}
            </strong>
          </div>
          <div className="p-3.5 rounded-2xl bg-[var(--paper)] border border-[var(--line)]">
            <span className="text-[var(--text-muted)] block mb-1">{getCustomerString("totalPayments", lang)}</span>
            <strong className="text-sm sm:text-base font-extrabold text-[var(--success)] tabular-nums">
              - {data.totalCreditFormatted}
            </strong>
          </div>
          <div className="p-3.5 rounded-2xl bg-[var(--accent-soft)]/60 border border-[var(--line)]">
            <span className="text-[var(--kkgs-pine)] font-semibold block mb-1">{getCustomerString("closingBalance", lang)}</span>
            <strong className="text-sm sm:text-base font-extrabold text-[var(--kkgs-pine)] tabular-nums">
              {data.closingBalanceFormatted}
            </strong>
          </div>
        </div>

        {/* Ledger Entries Table */}
        <div className="space-y-2">
          <h3 className="font-bold text-sm text-[var(--text-strong)]">Statement Itemized Ledger</h3>
          {data.entries.length === 0 ? (
            <p className="text-xs text-[var(--text-muted)] py-6 text-center">No transactions recorded in this period.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-start">
                <thead>
                  <tr className="border-b border-[var(--line)] text-[var(--text-muted)] font-semibold">
                    <th className="py-2.5 ps-2">Date</th>
                    <th className="py-2.5">Description / Note</th>
                    <th className="py-2.5">Type</th>
                    <th className="py-2.5 text-end">Amount</th>
                    <th className="py-2.5 pe-2 text-end">Running Balance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--line)]">
                  {data.entries.map((entry) => {
                    const isPayment =
                      entry.type === "PAYMENT_RECEIVED" || entry.type === "WAIVER" || entry.type === "DISCOUNT";

                    return (
                      <tr key={entry.id} className="hover:bg-[var(--muted-bg)]/40 transition">
                        <td className="py-2.5 ps-2 font-mono text-[11px] text-[var(--text-muted)]">
                          {entry.formattedDate}
                        </td>
                        <td className="py-2.5 font-medium text-[var(--text-strong)]">{entry.itemNote}</td>
                        <td className="py-2.5 text-[var(--text-muted)]">{entry.type}</td>
                        <td
                          className={`py-2.5 text-end font-extrabold tabular-nums ${
                            isPayment ? "text-[var(--success)]" : "text-[var(--danger)]"
                          }`}
                        >
                          {isPayment ? `-${entry.amountFormatted}` : `+${entry.amountFormatted}`}
                        </td>
                        <td className="py-2.5 pe-2 text-end font-semibold text-[var(--text-strong)] tabular-nums">
                          {entry.runningBalanceFormatted}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Statement Footer */}
        <div className="border-t border-dashed border-[var(--line)] pt-6 text-[11px] text-[var(--text-muted)] text-center space-y-1">
          <p>This is a certified digital account statement issued by {data.shop.fullName} via KKGS Khata.</p>
          <p>For any queries or discrepancies, please contact store management directly.</p>
        </div>
      </div>
    </div>
  );
}
