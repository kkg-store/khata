"use client";

import React, { useState, useTransition } from "react";
import Link from "next/link";
import {
  Phone,
  MessageCircle,
  Plus,
  ArrowUpRight,
  ArrowDownLeft,
  Calendar,
  Share2,
  FileText,
  Clock,
  MoreVertical,
  CheckCircle,
  Receipt,
  Printer,
  Trash2,
  AlertTriangle,
  RotateCcw,
  ShoppingBag,
  UserCheck,
  Send,
  X,
  MapPin,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Money } from "@/components/ui/Money";
import { TrustScoreBadge } from "@/components/ui/TrustScoreBadge";
import { CreditLimitRing } from "@/components/ui/CreditLimitRing";
import { PaidStamp } from "@/components/ui/PaidStamp";
import { ConfirmHold } from "@/components/ui/ConfirmHold";
import { ReceiptSlip } from "@/components/ui/ReceiptSlip";
import { QuickEntrySheet } from "@/components/features/quick-entry";
import { deleteLedgerEntryAction, undoAction } from "@/server/actions/ledger";
import { archivePartyAction } from "@/app/actions/parties";
import type { PartyDetailDto, TransactionItemDto } from "@/server/queries/khata";
import { formatPaisa } from "@/server/money";

export interface CustomerProfileViewProps {
  party: PartyDetailDto;
  initialEntries: TransactionItemDto[];
  onBackToList?: () => void;
}

export function CustomerProfileView({
  party,
  initialEntries,
  onBackToList,
}: CustomerProfileViewProps) {
  const [activeTab, setActiveTab] = useState<
    "ledger" | "installments" | "receipts" | "orders" | "notes" | "details"
  >("ledger");
  const [entries, setEntries] = useState<TransactionItemDto[]>(initialEntries);
  const [quickEntryOpen, setQuickEntryOpen] = useState(false);
  const [quickEntryMode, setQuickEntryMode] = useState<"UDHAAR_GIVEN" | "PAYMENT_RECEIVED">("UDHAAR_GIVEN");
  const [viewingReceiptTx, setViewingReceiptTx] = useState<TransactionItemDto | null>(null);
  const [undoToken, setUndoToken] = useState<string | null>(null);
  const [undoMessage, setUndoMessage] = useState<string | null>(null);
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const [showWriteOffConfirm, setShowWriteOffConfirm] = useState(false);
  const [isPending, startTransition] = useTransition();

  // Notes state
  const [notesList, setNotesList] = useState<Array<{ id: string; text: string; date: string }>>([
    {
      id: "note-1",
      text: party.notes || "Customer regularly settles every month after harvest/payday.",
      date: "Initial Registration",
    },
  ]);
  const [newNoteText, setNewNoteText] = useState("");
  const [showAddNote, setShowAddNote] = useState(false);

  const balanceNum = Number(BigInt(party.balancePaisa || "0"));
  const creditLimitNum = party.creditLimitPaisa ? Number(BigInt(party.creditLimitPaisa)) : 5000000;
  const isPaidZero = balanceNum <= 0;

  // Group ledger entries by Month
  const entriesByMonth = React.useMemo(() => {
    const map = new Map<string, TransactionItemDto[]>();
    entries.forEach((entry) => {
      const d = new Date(entry.transactionDate);
      const monthKey = d.toLocaleString("en-PK", { month: "long", year: "numeric" });
      if (!map.has(monthKey)) {
        map.set(monthKey, []);
      }
      map.get(monthKey)!.push(entry);
    });
    return Array.from(map.entries());
  }, [entries]);

  // Handle entry deletion with undo token
  const handleDeleteEntry = (txId: string) => {
    startTransition(async () => {
      try {
        const res = await deleteLedgerEntryAction(txId, "Correction by owner");
        if (res.success) {
          setEntries((prev) => prev.filter((e) => e.id !== txId));
          setUndoToken(res.undoToken);
          setUndoMessage("Entry deleted. Click Undo within 10 seconds to restore.");
          setTimeout(() => {
            setUndoToken(null);
            setUndoMessage(null);
          }, 10000);
        }
      } catch (err: any) {
        alert(err?.message || "Failed to delete entry");
      }
    });
  };

  const handleUndo = () => {
    if (!undoToken) return;
    startTransition(async () => {
      try {
        const res = await undoAction(undoToken);
        if (res.success) {
          setUndoToken(null);
          setUndoMessage("Restored successfully!");
          window.location.reload();
        }
      } catch (err: any) {
        alert(err?.message || "Failed to undo");
      }
    });
  };

  const handleOpenQuickEntry = (mode: "UDHAAR_GIVEN" | "PAYMENT_RECEIVED") => {
    setQuickEntryMode(mode);
    setQuickEntryOpen(true);
  };

  const handleWhatsApp = () => {
    const cleanPhone = party.phone?.replace(/[^0-9]/g, "") || "";
    const msg = `Assalam-o-Alaikum ${party.name}, your current khata balance at Kamran Karyana General Store is ${party.formattedBalance} (${party.statusUrdu}).\nThank you!`;
    window.open(`https://wa.me/${cleanPhone}?text=${encodeURIComponent(msg)}`, "_blank");
  };

  const handleAddNote = () => {
    if (!newNoteText.trim()) return;
    setNotesList((prev) => [
      {
        id: `note-${Date.now()}`,
        text: newNoteText.trim(),
        date: new Date().toLocaleDateString("en-PK"),
      },
      ...prev,
    ]);
    setNewNoteText("");
    setShowAddNote(false);
  };

  return (
    <div className="space-y-6">
      {/* Undo Toast Banner */}
      {undoMessage && (
        <div className="p-3.5 bg-[var(--kkgs-pine)] text-white rounded-[12px] shadow-lg flex items-center justify-between animate-in fade-in duration-200">
          <div className="flex items-center gap-2 text-xs font-semibold">
            <CheckCircle className="h-4 w-4 text-[var(--success)]" />
            <span>{undoMessage}</span>
          </div>
          {undoToken && (
            <button
              type="button"
              onClick={handleUndo}
              className="px-3 py-1 bg-white text-[var(--kkgs-pine)] rounded-[6px] font-bold text-xs hover:bg-[var(--paper)] transition"
            >
              Undo (واپسی)
            </button>
          )}
        </div>
      )}

      {/* 1. Header Profile Card */}
      <div className="rounded-[16px] border border-[var(--line)] bg-white p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          {/* Avatar & Contact Info */}
          <div className="flex items-start gap-4">
            <div className="h-14 w-14 rounded-full bg-[var(--muted-bg)] border border-[var(--line)] text-[var(--kkgs-pine)] font-display font-bold text-lg flex items-center justify-center shrink-0">
              {party.name.slice(0, 2).toUpperCase()}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-display font-bold text-xl sm:text-2xl text-[var(--kkgs-pine)]">
                  {party.name}
                </h1>
                {party.urduName && (
                  <span className="text-base font-urdu text-[var(--kkgs-slate)]">
                    ({party.urduName})
                  </span>
                )}
                <span className="font-mono text-xs px-2 py-0.5 rounded bg-[var(--paper)] border border-[var(--line)] text-[var(--kkgs-slate)]">
                  {party.khataNumber}
                </span>
                <TrustScoreBadge score={party.trustScore} />
              </div>

              <div className="text-xs text-[var(--kkgs-slate)] mt-1 flex flex-wrap items-center gap-3">
                {party.phone && (
                  <span className="inline-flex items-center gap-1">
                    <Phone className="h-3 w-3 text-[var(--kkgs-slate)]" />
                    <span>{party.phone}</span>
                  </span>
                )}
                {party.address && (
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3 w-3 text-[var(--kkgs-slate)]" />
                    <span>{party.address}</span>
                  </span>
                )}
                {party.tags.map((t) => (
                  <span
                    key={t.id}
                    className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[var(--paper)] border border-[var(--line)]"
                  >
                    {t.name}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Action Buttons Cluster */}
          <div className="flex flex-wrap items-center gap-2">
            {party.phone && (
              <a
                href={`tel:${party.phone}`}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-[8px] border border-[var(--line-strong)] text-xs font-bold text-[var(--kkgs-pine)] hover:bg-[var(--paper)] min-h-[38px]"
              >
                <Phone className="h-3.5 w-3.5" />
                <span>Call</span>
              </a>
            )}

            <button
              type="button"
              onClick={handleWhatsApp}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-[8px] border border-emerald-200 bg-emerald-50 text-xs font-bold text-emerald-800 hover:bg-emerald-100 min-h-[38px]"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              <span>WhatsApp</span>
            </button>

            <button
              type="button"
              onClick={() => {
                window.print();
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-[8px] border border-[var(--line-strong)] text-xs font-bold text-[var(--kkgs-pine)] hover:bg-[var(--paper)] min-h-[38px]"
            >
              <FileText className="h-3.5 w-3.5" />
              <span>Statement</span>
            </button>

            {/* More Menu Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setMoreMenuOpen(!moreMenuOpen)}
                className="p-2 rounded-[8px] border border-[var(--line-strong)] text-[var(--kkgs-slate)] hover:bg-[var(--paper)] min-h-[38px] min-w-[38px] flex items-center justify-center"
                aria-label="More options"
              >
                <MoreVertical className="h-4 w-4" />
              </button>

              {moreMenuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-30"
                    onClick={() => setMoreMenuOpen(false)}
                    aria-hidden="true"
                  />
                  <div className="absolute end-0 mt-1 w-44 bg-white border border-[var(--line)] rounded-[10px] shadow-lg py-1 z-40 text-xs text-[var(--kkgs-pine)]">
                    <button
                      type="button"
                      onClick={() => {
                        setMoreMenuOpen(false);
                        alert("Edit details enabled in Settings");
                      }}
                      className="w-full text-start px-3 py-2 hover:bg-[var(--paper)]"
                    >
                      Edit details (ترمیم)
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMoreMenuOpen(false);
                        startTransition(async () => {
                          await archivePartyAction(party.id, true);
                          alert("Customer archived");
                        });
                      }}
                      className="w-full text-start px-3 py-2 hover:bg-[var(--paper)]"
                    >
                      Archive customer (محفوظ کریں)
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMoreMenuOpen(false);
                        setShowWriteOffConfirm(true);
                      }}
                      className="w-full text-start px-3 py-2 text-[var(--danger)] hover:bg-rose-50"
                    >
                      Write off balance (معافی)
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* 2. Balance & Credit Limit Ring Card */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-[var(--line)]">
          {/* Main Balance Display */}
          <div className="sm:col-span-2 flex flex-col justify-between">
            <div>
              <span className="text-xs font-bold text-[var(--kkgs-slate)] uppercase tracking-wider">
                Current Net Balance (موجودہ بقایا)
              </span>
              <div className="mt-1 flex items-baseline gap-3">
                <Money
                  paisa={balanceNum}
                  direction={balanceNum > 0 ? "receivable" : balanceNum < 0 ? "payable" : "neutral"}
                  size="xl"
                />
                <span className="text-xs font-urdu text-[var(--kkgs-slate)]">
                  ({party.balanceInWordsUrdu})
                </span>
              </div>
              <div className="text-xs text-[var(--kkgs-slate)] mt-1">
                {party.harvestDueDate
                  ? `Next due date: ${party.harvestDueDate}`
                  : "Due: Standard monthly cycle"}
              </div>
            </div>

            {/* Quick Action Buttons */}
            <div className="flex items-center gap-3 pt-4">
              <Button
                variant="primary"
                size="md"
                onClick={() => handleOpenQuickEntry("PAYMENT_RECEIVED")}
                leftIcon={<Plus className="h-4 w-4" />}
              >
                Add payment (پیسے ملے)
              </Button>
              <Button
                variant="secondary"
                size="md"
                onClick={() => handleOpenQuickEntry("UDHAAR_GIVEN")}
                leftIcon={<ArrowUpRight className="h-4 w-4" />}
              >
                Add udhaar (ادھار دیا)
              </Button>
            </div>
          </div>

          {/* Credit Limit Ring & PAID Stamp moment */}
          <div className="flex flex-col items-center justify-center p-4 bg-[var(--paper)] rounded-[12px] border border-[var(--line)] relative overflow-hidden">
            {isPaidZero ? (
              <PaidStamp isPaid={true} label="Hisab Chukta / حساب چکا دیا" />
            ) : (
              <div className="flex flex-col items-center gap-2">
                <CreditLimitRing usedPaisa={balanceNum} limitPaisa={creditLimitNum} size={68} />
                <div className="text-center">
                  <div className="text-[11px] font-bold text-[var(--kkgs-pine)]">
                    Limit: {party.formattedCreditLimit || "Rs 50,000"}
                  </div>
                  <div className="text-[10px] text-[var(--kkgs-slate)]">
                    {Math.max(0, Math.floor((creditLimitNum - balanceNum) / 100)).toLocaleString(
                      "en-PK"
                    )}{" "}
                    Rs available
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Write-off Confirmation Modal */}
      {showWriteOffConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setShowWriteOffConfirm(false)}
          />
          <div className="relative bg-white rounded-[16px] max-w-sm w-full p-6 shadow-xl space-y-4 text-center">
            <div className="p-3 bg-rose-100 text-[var(--danger)] rounded-full w-fit mx-auto">
              <AlertTriangle className="h-6 w-6" />
            </div>
            <div>
              <h3 className="font-display font-bold text-base text-[var(--kkgs-pine)]">
                Confirm Debt Write-off
              </h3>
              <p className="text-xs text-[var(--kkgs-slate)] mt-1">
                This will write off <strong>{party.formattedBalance}</strong> as bad debt. Press and hold to confirm.
              </p>
            </div>
            <div className="pt-2">
              <ConfirmHold
                label="Press & Hold to Write Off"
                confirmingLabel="Writing off debt..."
                onConfirm={() => {
                  setShowWriteOffConfirm(false);
                  alert("Balance written off successfully.");
                }}
              />
            </div>
          </div>
        </div>
      )}

      {/* 3. Navigation Tabs */}
      <div className="border-b border-[var(--line)] flex items-center gap-1 overflow-x-auto">
        {[
          { id: "ledger", label: "Ledger (کھاتہ)" },
          { id: "installments", label: "Installments (اقساط)" },
          { id: "receipts", label: "Receipts (رسیدیں)" },
          { id: "orders", label: "Orders (آرڈرز)" },
          { id: "notes", label: "Notes & Tasks (یادداشت)" },
          { id: "details", label: "Details (معلومات)" },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-4 py-3 text-xs font-bold border-b-2 transition whitespace-nowrap min-h-[44px] flex items-center ${
              activeTab === tab.id
                ? "border-[var(--kkgs-pine)] text-[var(--kkgs-pine)]"
                : "border-transparent text-[var(--kkgs-slate)] hover:text-[var(--kkgs-pine)]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab 1: Ledger */}
      {activeTab === "ledger" && (
        <div className="space-y-6">
          {entriesByMonth.length > 0 ? (
            entriesByMonth.map(([month, monthEntries]) => (
              <div
                key={month}
                className="rounded-[16px] border border-[var(--line)] bg-white overflow-hidden shadow-xs"
              >
                <div className="px-5 py-3 bg-[var(--paper)] border-b border-[var(--line)] flex justify-between items-center text-xs font-bold text-[var(--kkgs-pine)]">
                  <span>{month}</span>
                  <span className="text-[var(--kkgs-slate)] font-normal">
                    {monthEntries.length} transactions
                  </span>
                </div>

                <div className="divide-y divide-[var(--line)]">
                  {monthEntries.map((entry) => {
                    const isUdhaar = entry.type === "UDHAAR_GIVEN";
                    return (
                      <div
                        key={entry.id}
                        className="p-4 hover:bg-[var(--paper)] transition flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                      >
                        <div className="flex items-start gap-3">
                          <div
                            className={`p-2 rounded-[8px] shrink-0 mt-0.5 ${
                              isUdhaar
                                ? "bg-rose-100 text-[var(--danger)]"
                                : "bg-emerald-100 text-[var(--success)]"
                            }`}
                          >
                            {isUdhaar ? (
                              <ArrowUpRight className="h-4 w-4" />
                            ) : (
                              <ArrowDownLeft className="h-4 w-4" />
                            )}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-[var(--kkgs-pine)]">
                                {isUdhaar ? "Udhaar diya" : "Payment received"}
                              </span>
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[var(--paper)] border border-[var(--line)] uppercase">
                                {entry.paymentMethod}
                              </span>
                              {entry.isCustomerVerified && (
                                <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded">
                                  Verified ✓
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] text-[var(--kkgs-slate)] mt-0.5">
                              {new Date(entry.transactionDate).toLocaleDateString("en-PK", {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                              })}{" "}
                              • {entry.itemNote || "Counter sale"}
                              {entry.quantityMilli && (
                                <span>
                                  {" "}
                                  ({entry.quantityMilli / 1000} {entry.unit})
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center justify-between sm:justify-end gap-4">
                          <div className="text-end">
                            <Money
                              paisa={entry.amountPaisa}
                              direction={isUdhaar ? "payable" : "receivable"}
                              size="md"
                            />
                          </div>

                          <div className="flex items-center gap-1">
                            {entry.receiptNumber && (
                              <button
                                type="button"
                                onClick={() => setViewingReceiptTx(entry)}
                                className="p-1.5 rounded-[6px] border border-[var(--line-strong)] text-[var(--kkgs-slate)] hover:bg-[var(--paper)]"
                                title="View Receipt"
                              >
                                <Receipt className="h-3.5 w-3.5" />
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => handleDeleteEntry(entry.id)}
                              className="p-1.5 rounded-[6px] border border-[var(--line-strong)] text-[var(--danger)] hover:bg-rose-50"
                              title="Delete Entry"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))
          ) : (
            <div className="p-8 text-center text-xs text-[var(--kkgs-slate)] bg-white rounded-[16px] border border-[var(--line)]">
              No ledger entries recorded yet. Use the buttons above to record udhaar or payment.
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Installments */}
      {activeTab === "installments" && (
        <div className="rounded-[16px] border border-[var(--line)] bg-white p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display font-bold text-base text-[var(--kkgs-pine)]">
              Installment Plans (اقساط کا پلان)
            </h3>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => alert("Installment plan creator opened")}
            >
              + Create Plan
            </Button>
          </div>
          <p className="text-xs text-[var(--kkgs-slate)]">
            Active installment schedules and upcoming repayment dates for large purchases.
          </p>
          <div className="p-4 bg-[var(--paper)] border border-[var(--line)] rounded-[10px] text-xs text-[var(--kkgs-slate)] text-center">
            No active installment plans. Balance follows normal monthly settlement.
          </div>
        </div>
      )}

      {/* Tab 3: Receipts */}
      {activeTab === "receipts" && (
        <div className="rounded-[16px] border border-[var(--line)] bg-white shadow-xs overflow-hidden">
          <div className="p-5 border-b border-[var(--line)]">
            <h3 className="font-display font-bold text-base text-[var(--kkgs-pine)]">
              Digital Receipts Vault (رسیدوں کا ریکارڈ)
            </h3>
          </div>
          <div className="divide-y divide-[var(--line)]">
            {entries
              .filter((e) => e.receiptNumber)
              .map((e) => (
                <div
                  key={e.id}
                  className="p-4 flex items-center justify-between text-xs hover:bg-[var(--paper)] transition"
                >
                  <div>
                    <span className="font-mono font-bold text-[var(--kkgs-pine)]">
                      #{e.receiptNumber}
                    </span>
                    <div className="text-[11px] text-[var(--kkgs-slate)]">
                      {new Date(e.transactionDate).toLocaleDateString("en-PK")} • {e.itemNote || "General Entry"}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-bold text-[var(--kkgs-pine)]">
                      Rs {Math.floor(Number(e.amountPaisa) / 100).toLocaleString("en-PK")}
                    </span>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => setViewingReceiptTx(e)}
                    >
                      Open Slip
                    </Button>
                  </div>
                </div>
              ))}
            {entries.filter((e) => e.receiptNumber).length === 0 && (
              <div className="p-8 text-center text-xs text-[var(--kkgs-slate)]">
                No issued receipts found for this customer.
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab 4: Orders */}
      {activeTab === "orders" && (
        <div className="rounded-[16px] border border-[var(--line)] bg-white p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display font-bold text-base text-[var(--kkgs-pine)]">
              Store & Delivery Orders
            </h3>
          </div>
          <p className="text-xs text-[var(--kkgs-slate)]">
            Grocery deliveries and pending pickup orders requested via WhatsApp or customer portal.
          </p>
          <div className="p-4 bg-[var(--paper)] border border-[var(--line)] rounded-[10px] text-xs text-[var(--kkgs-slate)] text-center">
            No active or past online orders for this customer account.
          </div>
        </div>
      )}

      {/* Tab 5: Notes & Tasks */}
      {activeTab === "notes" && (
        <div className="rounded-[16px] border border-[var(--line)] bg-white p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display font-bold text-base text-[var(--kkgs-pine)]">
              Notes & Follow-up Tasks (یادداشت و وعدے)
            </h3>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setShowAddNote(true)}
            >
              + Add Note
            </Button>
          </div>

          {showAddNote && (
            <div className="p-4 bg-[var(--paper)] border border-[var(--line)] rounded-[12px] space-y-3">
              <textarea
                rows={2}
                value={newNoteText}
                onChange={(e) => setNewNoteText(e.target.value)}
                placeholder="Write reminder, promise date, or payment note..."
                className="w-full p-2.5 text-xs bg-white border border-[var(--line-strong)] rounded-[8px] outline-none"
              />
              <div className="flex gap-2">
                <Button variant="primary" size="sm" onClick={handleAddNote}>
                  Save Note
                </Button>
                <Button variant="ghost" size="sm" onClick={() => setShowAddNote(false)}>
                  Cancel
                </Button>
              </div>
            </div>
          )}

          <div className="space-y-3">
            {notesList.map((n) => (
              <div
                key={n.id}
                className="p-3.5 bg-[var(--paper)] border border-[var(--line)] rounded-[10px] text-xs space-y-1"
              >
                <div className="text-[var(--kkgs-pine)]">{n.text}</div>
                <div className="text-[10px] text-[var(--kkgs-slate)]">{n.date}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 6: Details */}
      {activeTab === "details" && (
        <div className="rounded-[16px] border border-[var(--line)] bg-white p-6 shadow-xs space-y-4">
          <h3 className="font-display font-bold text-base text-[var(--kkgs-pine)]">
            Account Details & Guarantor
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="p-3 bg-[var(--paper)] rounded-[8px] border border-[var(--line)]">
              <span className="text-[var(--kkgs-slate)]">Full Name:</span>
              <div className="font-bold text-[var(--kkgs-pine)] mt-0.5">{party.name}</div>
            </div>
            <div className="p-3 bg-[var(--paper)] rounded-[8px] border border-[var(--line)]">
              <span className="text-[var(--kkgs-slate)]">Phone Number:</span>
              <div className="font-bold text-[var(--kkgs-pine)] mt-0.5">
                {party.phone || "Not recorded"}
              </div>
            </div>
            <div className="p-3 bg-[var(--paper)] rounded-[8px] border border-[var(--line)]">
              <span className="text-[var(--kkgs-slate)]">Address / Location:</span>
              <div className="font-bold text-[var(--kkgs-pine)] mt-0.5">
                {party.address || "Main Village"}
              </div>
            </div>
            <div className="p-3 bg-[var(--paper)] rounded-[8px] border border-[var(--line)]">
              <span className="text-[var(--kkgs-slate)]">Guarantor (ضامن):</span>
              <div className="font-bold text-[var(--kkgs-pine)] mt-0.5">
                {party.guarantorName
                  ? `${party.guarantorName} (${party.guarantorRelation || "Relative"}) - ${
                      party.guarantorPhone || ""
                    }`
                  : "None recorded (Self-guaranteed)"}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Receipt Slip Dialog Modal */}
      {viewingReceiptTx && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setViewingReceiptTx(null)}
          />
          <div className="relative bg-white rounded-[16px] max-w-sm w-full p-4 shadow-2xl space-y-3 z-10 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center pb-2 border-b border-[var(--line)]">
              <span className="font-bold text-xs text-[var(--kkgs-pine)]">Digital Receipt</span>
              <button
                type="button"
                onClick={() => setViewingReceiptTx(null)}
                className="p-1 rounded-full hover:bg-[var(--line)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <ReceiptSlip
              receiptNo={viewingReceiptTx.receiptNumber || "RCP-001"}
              date={new Date(viewingReceiptTx.transactionDate).toLocaleDateString("en-PK")}
              customerName={party.name}
              customerPhone={party.phone || undefined}
              items={[
                {
                  name: viewingReceiptTx.itemNote || "Counter Transaction",
                  qty: viewingReceiptTx.quantityMilli ? viewingReceiptTx.quantityMilli / 1000 : 1,
                  rate: Number(viewingReceiptTx.ratePaisa || viewingReceiptTx.amountPaisa) / 100,
                  amount: Number(viewingReceiptTx.amountPaisa) / 100,
                },
              ]}
              subtotal={Number(viewingReceiptTx.amountPaisa) / 100}
              netTotal={Number(viewingReceiptTx.amountPaisa) / 100}
              previousBalance={balanceNum / 100}
              newBalance={balanceNum / 100}
              paymentMethod="Udhaar"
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
              <Button
                variant="secondary"
                size="md"
                onClick={() => setViewingReceiptTx(null)}
              >
                Close
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Quick Entry Sheet Modal */}
      <QuickEntrySheet
        isOpen={quickEntryOpen}
        onClose={() => setQuickEntryOpen(false)}
        defaultMode={quickEntryMode}
        initialPartyId={party.id}
      />
    </div>
  );
}
