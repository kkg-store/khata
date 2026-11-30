"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import {
  ArrowLeftRight,
  Search,
  Plus,
  FileSpreadsheet,
  Calendar,
  Filter,
  ArrowUpRight,
  ArrowDownLeft,
  Receipt,
  Printer,
  Trash2,
  Share2,
  X,
  RotateCcw,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Money } from "@/components/ui/Money";
import { PixelSprite } from "@/components/art/PixelSprite";
import { ReceiptSlip } from "@/components/ui/ReceiptSlip";
import { QuickEntrySheet } from "@/components/features/quick-entry";
import { deleteLedgerEntryAction } from "@/server/actions/ledger";
import { formatPaisa } from "@/server/money";

export interface TransactionRowData {
  id: string;
  partyId: string;
  partyName: string;
  partyKhataNumber: string;
  type: string;
  amountPaisa: string;
  formattedAmount: string;
  itemNote: string | null;
  paymentMethod: string;
  transactionDate: string;
  receiptNumber?: string | null;
  status?: string;
}

export interface TransactionsPageViewProps {
  initialTransactions: TransactionRowData[];
  totalCount: number;
}

type SavedView = "ALL" | "TODAY_UDHAAR" | "TODAY_RECOVERY" | "HIGH_VALUE";

export function TransactionsPageView({
  initialTransactions,
  totalCount,
}: TransactionsPageViewProps) {
  const [transactions, setTransactions] = useState<TransactionRowData[]>(initialTransactions);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("ALL");
  const [methodFilter, setMethodFilter] = useState<string>("ALL");
  const [savedView, setSavedView] = useState<SavedView>("ALL");
  const [density, setDensity] = useState<"comfortable" | "compact">("comfortable");
  const [quickEntryOpen, setQuickEntryOpen] = useState(false);
  const [viewingReceipt, setViewingReceipt] = useState<TransactionRowData | null>(null);

  // Filter logic
  const filtered = useMemo(() => {
    const todayStr = new Date().toISOString().split("T")[0];

    return transactions.filter((t) => {
      // Saved views
      if (savedView === "TODAY_UDHAAR") {
        if (t.type !== "UDHAAR_GIVEN" || !t.transactionDate.startsWith(todayStr)) return false;
      } else if (savedView === "TODAY_RECOVERY") {
        if (t.type !== "PAYMENT_RECEIVED" || !t.transactionDate.startsWith(todayStr)) return false;
      } else if (savedView === "HIGH_VALUE") {
        if (Number(BigInt(t.amountPaisa)) < 500000) return false; // >= Rs 5,000
      }

      // Type filter
      if (typeFilter !== "ALL" && t.type !== typeFilter) return false;

      // Method filter
      if (methodFilter !== "ALL" && t.paymentMethod.toUpperCase() !== methodFilter.toUpperCase())
        return false;

      // Search query
      if (search.trim()) {
        const q = search.toLowerCase().trim();
        const matchName = t.partyName.toLowerCase().includes(q);
        const matchKhata = t.partyKhataNumber.toLowerCase().includes(q);
        const matchNote = t.itemNote?.toLowerCase().includes(q) ?? false;
        return matchName || matchKhata || matchNote;
      }

      return true;
    });
  }, [transactions, savedView, typeFilter, methodFilter, search]);

  // Compute footer totals
  const { totalUdhaarPaisa, totalRecoveryPaisa } = useMemo(() => {
    let udhaar = 0n;
    let recovery = 0n;
    filtered.forEach((t) => {
      const p = BigInt(t.amountPaisa || "0");
      if (t.type === "UDHAAR_GIVEN") {
        udhaar += p;
      } else {
        recovery += p;
      }
    });
    return {
      totalUdhaarPaisa: udhaar.toString(),
      totalRecoveryPaisa: recovery.toString(),
    };
  }, [filtered]);

  const handleExportCsv = () => {
    const headers = ["Date,KhataNumber,Customer,Type,Method,Note,AmountRupees,Receipt"];
    const rows = filtered.map(
      (t) =>
        `"${t.transactionDate.split("T")[0]}","${t.partyKhataNumber}","${t.partyName}","${
          t.type
        }","${t.paymentMethod}","${t.itemNote || ""}","${Number(t.amountPaisa) / 100}","${
          t.receiptNumber || ""
        }"`
    );
    const blob = new Blob([[...headers, ...rows].join("\n")], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `transactions-${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this transaction entry?")) return;
    try {
      const res = await deleteLedgerEntryAction(id, "Owner correction");
      if (res.success) {
        setTransactions((prev) => prev.filter((t) => t.id !== id));
      }
    } catch (e: any) {
      alert(e?.message || "Failed to delete");
    }
  };

  const clearFilters = () => {
    setSearch("");
    setTypeFilter("ALL");
    setMethodFilter("ALL");
    setSavedView("ALL");
  };

  return (
    <div className="mx-auto max-w-[1300px] space-y-5 pb-16">
      {/* 1. Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display font-bold text-2xl text-[var(--kkgs-pine)] flex items-center gap-2">
            <ArrowLeftRight className="h-6 w-6 text-[var(--kkgs-pine)]" />
            <span>Master Transactions (روزنامچہ لین دین)</span>
          </h1>
          <p className="text-xs text-[var(--kkgs-slate)] mt-0.5">
            Audit ledger of all customer credit, payments, and store income
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Button
            variant="secondary"
            size="md"
            onClick={handleExportCsv}
            leftIcon={<FileSpreadsheet className="h-4 w-4" />}
          >
            Export CSV
          </Button>

          <Button
            variant="primary"
            size="md"
            onClick={() => setQuickEntryOpen(true)}
            leftIcon={<Plus className="h-4 w-4" />}
          >
            Add entry (نیا اندراج)
          </Button>
        </div>
      </div>

      {/* 2. Saved Views Bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
        <span className="font-bold text-[var(--kkgs-slate)] pe-1">Views:</span>
        {[
          { id: "ALL", label: "All Transactions (تمام)" },
          { id: "TODAY_UDHAAR", label: "Today's Udhaar (آج کا ادھار)" },
          { id: "TODAY_RECOVERY", label: "Today's Recovery (آج کی وصولی)" },
          { id: "HIGH_VALUE", label: "High Value (Rs 5,000+)" },
        ].map((view) => (
          <button
            key={view.id}
            type="button"
            onClick={() => {
              setSavedView(view.id as SavedView);
              if (view.id === "TODAY_UDHAAR") setTypeFilter("UDHAAR_GIVEN");
              else if (view.id === "TODAY_RECOVERY") setTypeFilter("PAYMENT_RECEIVED");
              else setTypeFilter("ALL");
            }}
            className={`px-3 py-1.5 rounded-full font-bold whitespace-nowrap transition select-none border min-h-[34px] ${
              savedView === view.id
                ? "bg-[var(--kkgs-pine)] text-white border-[var(--kkgs-pine)] shadow-xs"
                : "bg-white text-[var(--kkgs-slate)] border-[var(--line)] hover:border-[var(--kkgs-slate)]"
            }`}
          >
            {view.label}
          </button>
        ))}
      </div>

      {/* 3. Filter Controls Bar */}
      <div className="p-4 rounded-[16px] border border-[var(--line)] bg-white shadow-xs space-y-3">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          {/* Search */}
          <div className="relative flex-1 w-full">
            <Search className="absolute start-3 top-3 h-4 w-4 text-[var(--kkgs-stone)] pointer-events-none" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search customer name, khata #, or item description..."
              className="w-full ps-9 pe-3 py-2 text-xs rounded-[10px] border border-[var(--line-strong)] bg-white placeholder:text-[var(--kkgs-stone)] outline-none focus:ring-2 focus:ring-[var(--kkgs-slate)] min-h-[40px]"
            />
          </div>

          {/* Type Filter */}
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="px-3 py-2 rounded-[10px] border border-[var(--line-strong)] bg-white text-xs font-semibold text-[var(--kkgs-pine)] min-h-[40px] outline-none"
            >
              <option value="ALL">All Types (تمام اقسام)</option>
              <option value="UDHAAR_GIVEN">Udhaar diya (ادھار دیا)</option>
              <option value="PAYMENT_RECEIVED">Paise mile (پیسے ملے)</option>
            </select>

            {/* Method Filter */}
            <select
              value={methodFilter}
              onChange={(e) => setMethodFilter(e.target.value)}
              className="px-3 py-2 rounded-[10px] border border-[var(--line-strong)] bg-white text-xs font-semibold text-[var(--kkgs-pine)] min-h-[40px] outline-none"
            >
              <option value="ALL">All Methods</option>
              <option value="CASH">Cash (نقد)</option>
              <option value="EASYPAISA">Easypaisa</option>
              <option value="JAZZCASH">JazzCash</option>
              <option value="BANK">Bank Transfer</option>
            </select>

            {/* Density switch */}
            <div className="hidden sm:flex items-center bg-[var(--paper)] border border-[var(--line)] rounded-[8px] p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setDensity("comfortable")}
                className={`px-2.5 py-1 rounded-[6px] font-bold ${
                  density === "comfortable" ? "bg-white shadow-xs text-[var(--kkgs-pine)]" : "text-[var(--kkgs-slate)]"
                }`}
              >
                Comfortable
              </button>
              <button
                type="button"
                onClick={() => setDensity("compact")}
                className={`px-2.5 py-1 rounded-[6px] font-bold ${
                  density === "compact" ? "bg-white shadow-xs text-[var(--kkgs-pine)]" : "text-[var(--kkgs-slate)]"
                }`}
              >
                Compact
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 4. Transactions Data Table */}
      <div className="rounded-[16px] border border-[var(--line)] bg-white shadow-xs overflow-hidden">
        {filtered.length > 0 ? (
          <>
            {/* Desktop Table View */}
            <div className="hidden sm:block overflow-x-auto">
              <table className="w-full text-start text-xs">
                <thead>
                  <tr className="border-b border-[var(--line)] bg-[var(--paper)] text-[11px] font-bold text-[var(--kkgs-slate)] uppercase tracking-wider">
                    <th className="ps-5 pe-3 py-3 text-start">Date</th>
                    <th className="px-3 py-3 text-start">Customer</th>
                    <th className="px-3 py-3 text-start">Type</th>
                    <th className="px-3 py-3 text-start">Method</th>
                    <th className="px-3 py-3 text-start">Item / Note</th>
                    <th className="px-3 py-3 text-end">Amount</th>
                    <th className="px-3 py-3 text-center">Receipt</th>
                    <th className="pe-5 ps-3 py-3 text-end">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--line)]">
                  {filtered.map((t) => {
                    const isUdhaar = t.type === "UDHAAR_GIVEN";
                    const rowPad = density === "comfortable" ? "py-3.5" : "py-2";

                    return (
                      <tr key={t.id} className="hover:bg-[var(--paper)] transition">
                        <td className={`ps-5 pe-3 ${rowPad} whitespace-nowrap text-[var(--kkgs-slate)]`}>
                          {new Date(t.transactionDate).toLocaleDateString("en-PK", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })}
                        </td>
                        <td className={`px-3 ${rowPad} font-bold text-[var(--kkgs-pine)] whitespace-nowrap`}>
                          <Link href={`/app/khata/${t.partyId}`} className="hover:underline">
                            {t.partyName}
                          </Link>
                          <span className="ms-1.5 font-mono text-[10px] font-normal text-[var(--kkgs-slate)]">
                            {t.partyKhataNumber}
                          </span>
                        </td>
                        <td className={`px-3 ${rowPad} whitespace-nowrap`}>
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                              isUdhaar
                                ? "bg-rose-100 text-[var(--danger)]"
                                : "bg-emerald-100 text-[var(--success)]"
                            }`}
                          >
                            {isUdhaar ? (
                              <ArrowUpRight className="h-3 w-3" />
                            ) : (
                              <ArrowDownLeft className="h-3 w-3" />
                            )}
                            <span>{isUdhaar ? "Udhaar diya" : "Paise mile"}</span>
                          </span>
                        </td>
                        <td className={`px-3 ${rowPad} text-[var(--kkgs-slate)] uppercase text-[10px] font-bold whitespace-nowrap`}>
                          {t.paymentMethod}
                        </td>
                        <td className={`px-3 ${rowPad} text-[var(--kkgs-slate)] max-w-xs truncate`}>
                          {t.itemNote || "—"}
                        </td>
                        <td className={`px-3 ${rowPad} text-end font-display font-bold text-sm whitespace-nowrap`}>
                          <Money paisa={t.amountPaisa} direction={isUdhaar ? "payable" : "receivable"} />
                        </td>
                        <td className={`px-3 ${rowPad} text-center whitespace-nowrap`}>
                          {t.receiptNumber ? (
                            <button
                              type="button"
                              onClick={() => setViewingReceipt(t)}
                              className="font-mono text-[10px] font-bold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 px-2 py-0.5 rounded-full border border-emerald-200 transition"
                            >
                              #{t.receiptNumber}
                            </button>
                          ) : (
                            <span className="text-[10px] text-[var(--kkgs-stone)]">Pending</span>
                          )}
                        </td>
                        <td className={`pe-5 ps-3 ${rowPad} text-end whitespace-nowrap`}>
                          <div className="flex items-center justify-end gap-1.5">
                            {t.receiptNumber && (
                              <button
                                type="button"
                                onClick={() => setViewingReceipt(t)}
                                className="p-1.5 rounded-[6px] border border-[var(--line-strong)] text-[var(--kkgs-slate)] hover:bg-[var(--paper)]"
                                title="View Receipt"
                              >
                                <Receipt className="h-3.5 w-3.5" />
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => handleDelete(t.id)}
                              className="p-1.5 rounded-[6px] border border-[var(--line-strong)] text-[var(--danger)] hover:bg-rose-50"
                              title="Delete Transaction"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Card List View */}
            <div className="sm:hidden divide-y divide-[var(--line)]">
              {filtered.map((t) => {
                const isUdhaar = t.type === "UDHAAR_GIVEN";
                return (
                  <div key={t.id} className="p-4 space-y-2 text-xs">
                    <div className="flex justify-between items-start">
                      <div>
                        <Link
                          href={`/app/khata/${t.partyId}`}
                          className="font-bold text-sm text-[var(--kkgs-pine)] hover:underline"
                        >
                          {t.partyName}
                        </Link>
                        <div className="text-[11px] text-[var(--kkgs-slate)] mt-0.5">
                          {t.partyKhataNumber} • {new Date(t.transactionDate).toLocaleDateString("en-PK")}
                        </div>
                      </div>

                      <div className="text-end">
                        <Money paisa={t.amountPaisa} direction={isUdhaar ? "payable" : "receivable"} size="md" />
                        <div className="text-[10px] text-[var(--kkgs-slate)] mt-0.5 uppercase font-bold">
                          {t.paymentMethod}
                        </div>
                      </div>
                    </div>

                    {t.itemNote && (
                      <div className="text-xs text-[var(--kkgs-slate)] bg-[var(--paper)] p-2 rounded-[6px]">
                        {t.itemNote}
                      </div>
                    )}

                    <div className="flex items-center justify-between pt-1">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          isUdhaar ? "bg-rose-100 text-[var(--danger)]" : "bg-emerald-100 text-[var(--success)]"
                        }`}
                      >
                        {isUdhaar ? "Udhaar diya" : "Paise mile"}
                      </span>

                      <div className="flex items-center gap-2">
                        {t.receiptNumber && (
                          <button
                            type="button"
                            onClick={() => setViewingReceipt(t)}
                            className="text-[11px] font-bold text-emerald-800 underline"
                          >
                            Receipt #{t.receiptNumber}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleDelete(t.id)}
                          className="text-[11px] font-bold text-[var(--danger)]"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* 5. Footer Totals Row */}
            <div className="px-5 py-4 bg-[var(--paper)] border-t border-[var(--line)] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <span className="font-semibold text-[var(--kkgs-slate)]">
                Showing {filtered.length} of {totalCount} records
              </span>

              <div className="flex flex-wrap items-center gap-4 text-xs font-bold">
                <div className="flex items-center gap-1.5 text-[var(--danger)]">
                  <span>Total Udhaar:</span>
                  <Money paisa={totalUdhaarPaisa} direction="payable" />
                </div>
                <div className="flex items-center gap-1.5 text-[var(--success)]">
                  <span>Total Received:</span>
                  <Money paisa={totalRecoveryPaisa} direction="receivable" />
                </div>
              </div>
            </div>
          </>
        ) : (
          <div className="p-12 text-center text-xs text-[var(--kkgs-slate)] space-y-3">
            <PixelSprite name="coin" scale={4} label="Pixel Coin" />
            <div>
              <h3 className="font-display font-bold text-base text-[var(--kkgs-pine)]">
                No Transactions Match These Filters
              </h3>
              <p className="mt-1 text-xs text-[var(--kkgs-slate)] max-w-sm mx-auto">
                No records found matching your selected date or criteria. Clear filters to see full history.
              </p>
            </div>
            <Button variant="secondary" size="sm" onClick={clearFilters}>
              Clear Filters
            </Button>
          </div>
        )}
      </div>

      {/* Thermal Receipt Slip Modal */}
      {viewingReceipt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setViewingReceipt(null)}
          />
          <div className="relative bg-white rounded-[16px] max-w-sm w-full p-4 shadow-2xl space-y-3 z-10 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center pb-2 border-b border-[var(--line)]">
              <span className="font-bold text-xs text-[var(--kkgs-pine)]">Digital Receipt</span>
              <button
                type="button"
                onClick={() => setViewingReceipt(null)}
                className="p-1 rounded-full hover:bg-[var(--line)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <ReceiptSlip
              receiptNo={viewingReceipt.receiptNumber || "RCP-001"}
              date={new Date(viewingReceipt.transactionDate).toLocaleDateString("en-PK")}
              customerName={viewingReceipt.partyName}
              items={[
                {
                  name: viewingReceipt.itemNote || "Store Transaction",
                  qty: 1,
                  rate: Number(viewingReceipt.amountPaisa) / 100,
                  amount: Number(viewingReceipt.amountPaisa) / 100,
                },
              ]}
              subtotal={Number(viewingReceipt.amountPaisa) / 100}
              netTotal={Number(viewingReceipt.amountPaisa) / 100}
              previousBalance={0}
              newBalance={Number(viewingReceipt.amountPaisa) / 100}
              paymentMethod={viewingReceipt.type === "PAYMENT" ? "Cash Settlement" : "Udhaar"}
              shopName="Kamran Karyana General Store"
              shopAddress="Main Bazaar, Eidgah Road"
              shopPhone="0300-1234567"
            />

            <div className="flex gap-2 pt-2">
              <Button
                variant="primary"
                size="md"
                className="flex-1"
                onClick={() => window.print()}
                leftIcon={<Printer className="h-4 w-4" />}
              >
                Print Slip
              </Button>
              <Button variant="secondary" size="md" onClick={() => setViewingReceipt(null)}>
                Close
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Quick Entry Drawer */}
      <QuickEntrySheet
        isOpen={quickEntryOpen}
        onClose={() => setQuickEntryOpen(false)}
        onSuccess={() => window.location.reload()}
      />
    </div>
  );
}
