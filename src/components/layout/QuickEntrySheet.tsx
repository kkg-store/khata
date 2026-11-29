"use client";

import { useState, useEffect, useTransition } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  X,
  Check,
  Loader2,
  ArrowDownLeft,
  ArrowUpRight,
  Receipt,
  Share2,
  Printer,
  Calendar,
  Wallet,
  User,
  Search,
} from "lucide-react";
import { rupeesToUrduWords } from "@/lib/money-urdu";
import { createTransactionAction } from "@/app/actions/ledger";
import { formatPaisa } from "@/lib/money";

interface CustomerOption {
  id: string;
  name: string;
  khataNumber: string;
  phone: string | null;
  balanceFormatted: string;
  balancePaisa: string;
}

interface QuickEntrySheetProps {
  isOpen: boolean;
  onClose: () => void;
  defaultMode?: "UDHAAR_GIVEN" | "PAYMENT_RECEIVED" | "EXPENSE";
  initialPartyId?: string;
}

export function QuickEntrySheet({
  isOpen,
  onClose,
  defaultMode = "UDHAAR_GIVEN",
  initialPartyId,
}: QuickEntrySheetProps) {
  const [mode, setMode] = useState<"UDHAAR_GIVEN" | "PAYMENT_RECEIVED" | "EXPENSE">(defaultMode);
  const [amountStr, setAmountStr] = useState("");
  const [selectedPartyId, setSelectedPartyId] = useState(initialPartyId || "");
  const [partySearch, setPartySearch] = useState("");
  const [parties, setParties] = useState<CustomerOption[]>([]);
  const [itemNote, setItemNote] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"CASH" | "EASYPAISA" | "JAZZCASH" | "BANK">("CASH");
  const [txDate, setTxDate] = useState(() => new Date().toISOString().split("T")[0]);
  const [isSuccess, setIsSuccess] = useState(false);
  const [savedReceiptData, setSavedReceiptData] = useState<{
    txId: string;
    amountFormatted: string;
    partyName: string;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  // Load parties list when open
  useEffect(() => {
    if (!isOpen) return;
    setIsSuccess(false);
    setError(null);
    setAmountStr("");
    setSavedReceiptData(null);

    // Fetch customer list
    fetch("/api/customer?limit=20")
      .then((res) => res.json())
      .then((data) => {
        if (data?.parties) {
          setParties(data.parties);
          if (!selectedPartyId && data.parties.length > 0) {
            setSelectedPartyId(data.parties[0].id);
          }
        }
      })
      .catch(() => {
        // Fallback or demo options
      });
  }, [isOpen]);

  const numAmount = Number(amountStr.replace(/,/g, "")) || 0;
  const urduWords = numAmount > 0 ? rupeesToUrduWords(numAmount) : "";

  const selectedParty = parties.find((p) => p.id === selectedPartyId);
  const currentPartyBalance = selectedParty ? Number(BigInt(selectedParty.balancePaisa || "0") / 100n) : 0;
  const projectedBalance =
    mode === "UDHAAR_GIVEN"
      ? currentPartyBalance + numAmount
      : mode === "PAYMENT_RECEIVED"
      ? currentPartyBalance - numAmount
      : currentPartyBalance;

  const quickTemplates =
    mode === "UDHAAR_GIVEN"
      ? ["Monthly Ration (ماہانہ راشن)", "Tea, Sugar & Oil (چائے، چینی، تیل)", "Flour Bag 20kg (آٹا تھیلا)", "Counter Udhaar (کاؤنٹر سودا)"]
      : mode === "PAYMENT_RECEIVED"
      ? ["Cash Payment (کیش وصولی)", "Weekly Settlement (ہفتہ وار حساب)", "Partial Payment (جزوی رقم)", "Full Account Clear (مکمل چکتہ)"]
      : ["Shop Utility Bill (بل ادائیگی)", "Store Maintenance (مرمت)", "Tea & Refreshment (چائے خرچ)", "Transport / Delivery (کرایہ)"];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!amountStr || numAmount <= 0) {
      setError("Please enter a valid amount");
      return;
    }
    if (mode !== "EXPENSE" && !selectedPartyId) {
      setError("Please select a customer or supplier");
      return;
    }

    setError(null);
    startTransition(async () => {
      try {
        if (mode === "EXPENSE") {
          // Record expense
          const res = await fetch("/api/cashbook/expense", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              amountPkr: amountStr,
              categoryName: itemNote || "General Expense",
              paymentMethod,
              notes: itemNote,
            }),
          });
          if (!res.ok) throw new Error("Failed to record expense");
        } else {
          await createTransactionAction({
            partyId: selectedPartyId,
            type: mode,
            amountPkr: amountStr,
            paymentMethod,
            itemNote: itemNote || (mode === "UDHAAR_GIVEN" ? "Udhaar Goods" : "Payment Received"),
            transactionDate: txDate,
          });
        }

        setIsSuccess(true);
        setSavedReceiptData({
          txId: `KKGS-${Date.now().toString().slice(-6)}`,
          amountFormatted: `Rs ${numAmount.toLocaleString("en-PK")}`,
          partyName: selectedParty?.name || "Counter Party",
        });
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : "Failed to save entry");
      }
    });
  };

  const handleWhatsAppShare = () => {
    if (!savedReceiptData) return;
    const text = `*Kamran Karyana General Store*\nReceipt: ${savedReceiptData.txId}\nParty: ${savedReceiptData.partyName}\nAmount: ${savedReceiptData.amountFormatted}\nThank you for your business!`;
    const url = `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(url, "_blank");
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:justify-end">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/40 backdrop-blur-xs"
          />

          {/* Drawer / Sheet */}
          <motion.div
            initial={{ y: "100%", x: 0 }}
            animate={{ y: 0, x: 0 }}
            exit={{ y: "100%", x: 0 }}
            transition={{ type: "spring", stiffness: 380, damping: 32 }}
            className="relative z-10 w-full sm:max-w-md h-[92vh] sm:h-full bg-[var(--cream-50)] border-s border-[var(--sky-200)] shadow-2xl flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="p-4 sm:p-5 border-b border-[var(--sky-200)] flex items-center justify-between bg-[var(--sky-50)]">
              <div>
                <h2 className="font-serif text-base sm:text-lg font-bold text-[var(--slate-900)]">
                  Quick Entry (فوری کھاتہ اندراج)
                </h2>
                <p className="text-[11px] text-[var(--slate-500)]">
                  Record udhaar, payment or expense with instant receipt
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="h-8 w-8 rounded-lg hover:bg-[var(--sky-100)] flex items-center justify-center text-[var(--slate-500)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Scrollable Form Body */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
              {isSuccess ? (
                /* Success Receipt State */
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="py-8 text-center space-y-4"
                >
                  <div className="h-16 w-16 rounded-full bg-[var(--green-100)] border border-[var(--green-700)]/30 text-[var(--green-700)] flex items-center justify-center mx-auto shadow-sm">
                    <Check className="h-8 w-8 stroke-[3]" />
                  </div>
                  <div>
                    <h3 className="font-serif text-lg font-bold text-[var(--slate-900)]">
                      Entry Recorded & Receipt Ready!
                    </h3>
                    <p className="text-xs text-[var(--slate-500)] mt-0.5">
                      {savedReceiptData?.amountFormatted} for {savedReceiptData?.partyName}
                    </p>
                  </div>

                  <div className="p-4 rounded-xl border border-[var(--sky-200)] bg-[var(--cream-100)] text-xs text-[var(--slate-700)] space-y-2">
                    <div className="flex justify-between">
                      <span>Receipt ID:</span>
                      <span className="font-mono font-bold">{savedReceiptData?.txId}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Customer:</span>
                      <span className="font-semibold">{savedReceiptData?.partyName}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Status:</span>
                      <span className="text-[var(--green-700)] font-bold">Ledger Updated</span>
                    </div>
                  </div>

                  <div className="space-y-2 pt-2">
                    <button
                      type="button"
                      onClick={handleWhatsAppShare}
                      className="w-full min-h-[44px] rounded-xl bg-[#25D366] text-white text-xs font-bold flex items-center justify-center gap-2 shadow-xs hover:opacity-95"
                    >
                      <Share2 className="h-4 w-4" />
                      <span>Share on WhatsApp</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="w-full min-h-[44px] rounded-xl border border-[var(--sky-200)] bg-[var(--cream-50)] text-xs font-semibold text-[var(--slate-800)] flex items-center justify-center gap-2 hover:bg-[var(--sky-100)]"
                    >
                      <Printer className="h-4 w-4" />
                      <span>Print Thermal Slip</span>
                    </button>
                    <button
                      type="button"
                      onClick={onClose}
                      className="w-full min-h-[44px] rounded-xl text-xs font-semibold text-[var(--slate-500)] hover:text-[var(--slate-900)]"
                    >
                      Done
                    </button>
                  </div>
                </motion.div>
              ) : (
                /* Main Entry Form */
                <form onSubmit={handleSubmit} className="space-y-4">
                  {error && (
                    <div className="p-3 rounded-xl bg-[var(--rose-100)] border border-[var(--rose-600)]/30 text-xs font-medium text-[var(--rose-600)]">
                      {error}
                    </div>
                  )}

                  {/* 1. Mode Segmented Control */}
                  <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[var(--sky-100)] border border-[var(--sky-200)]">
                    <button
                      type="button"
                      onClick={() => setMode("UDHAAR_GIVEN")}
                      className={`min-h-[38px] rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5 ${
                        mode === "UDHAAR_GIVEN"
                          ? "bg-[var(--rose-100)] text-[var(--rose-600)] shadow-xs"
                          : "text-[var(--slate-700)] hover:bg-[var(--cream-200)]"
                      }`}
                    >
                      <ArrowUpRight className="h-3.5 w-3.5" />
                      <span>Udhaar Diya</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setMode("PAYMENT_RECEIVED")}
                      className={`min-h-[38px] rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5 ${
                        mode === "PAYMENT_RECEIVED"
                          ? "bg-[var(--green-100)] text-[var(--green-700)] shadow-xs"
                          : "text-[var(--slate-700)] hover:bg-[var(--cream-200)]"
                      }`}
                    >
                      <ArrowDownLeft className="h-3.5 w-3.5" />
                      <span>Paise Mile</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setMode("EXPENSE")}
                      className={`min-h-[38px] rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5 ${
                        mode === "EXPENSE"
                          ? "bg-[var(--sky-50)] text-[var(--blue-700)] shadow-xs"
                          : "text-[var(--slate-700)] hover:bg-[var(--cream-200)]"
                      }`}
                    >
                      <Wallet className="h-3.5 w-3.5" />
                      <span>Expense</span>
                    </button>
                  </div>

                  {/* 2. Customer Picker (if not expense) */}
                  {mode !== "EXPENSE" && (
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-[var(--slate-800)] flex items-center gap-1.5">
                        <User className="h-3.5 w-3.5 text-[var(--slate-500)]" />
                        <span>Customer / Party</span>
                      </label>
                      <select
                        value={selectedPartyId}
                        onChange={(e) => setSelectedPartyId(e.target.value)}
                        className="w-full min-h-[44px] rounded-xl border border-[var(--sky-200)] bg-[var(--cream-50)] px-3 text-sm text-[var(--slate-900)] focus:outline-none focus:ring-2 focus:ring-[var(--blue-600)]"
                      >
                        <option value="">Select party...</option>
                        {parties.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name} ({p.khataNumber}) — {p.balanceFormatted}
                          </option>
                        ))}
                      </select>

                      {/* Live Balance Preview */}
                      {selectedParty && numAmount > 0 && (
                        <div className="p-2.5 rounded-xl bg-[var(--sky-50)] border border-[var(--sky-200)] text-[11px] flex justify-between items-center font-mono">
                          <span className="text-[var(--slate-500)]">Balance after entry:</span>
                          <span className="font-bold text-[var(--slate-900)]">
                            Rs {projectedBalance.toLocaleString("en-PK")}
                          </span>
                        </div>
                      )}
                    </div>
                  )}

                  {/* 3. Large Numeric Amount Input with Live Urdu Words */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-[var(--slate-800)]">
                      Amount (رقم)
                    </label>
                    <div className="relative">
                      <span className="absolute start-3.5 top-1/2 -translate-y-1/2 font-bold font-mono text-base text-[var(--slate-500)]">
                        Rs
                      </span>
                      <input
                        type="number"
                        step="any"
                        required
                        placeholder="0"
                        value={amountStr}
                        onChange={(e) => setAmountStr(e.target.value)}
                        className="w-full min-h-[52px] rounded-xl border border-[var(--sky-200)] bg-[var(--cream-50)] ps-12 pe-4 text-xl sm:text-2xl font-mono font-bold text-[var(--slate-900)] focus:outline-none focus:ring-2 focus:ring-[var(--blue-600)]"
                      />
                    </div>
                    {/* Live Urdu Words translation */}
                    {urduWords && (
                      <div className="px-1 text-xs font-urdu text-[var(--blue-700)] font-bold tracking-wide">
                        {urduWords}
                      </div>
                    )}
                  </div>

                  {/* 4. Item Note & Quick Templates */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-[var(--slate-800)]">
                      Details / Note (تفصیل)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Monthly ration, tea & sugar..."
                      value={itemNote}
                      onChange={(e) => setItemNote(e.target.value)}
                      className="w-full min-h-[44px] rounded-xl border border-[var(--sky-200)] bg-[var(--cream-50)] px-3 text-xs text-[var(--slate-900)] focus:outline-none focus:ring-2 focus:ring-[var(--blue-600)]"
                    />
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {quickTemplates.map((tpl, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => setItemNote(tpl.split(" (")[0])}
                          className="px-2 py-1 rounded-lg bg-[var(--sky-100)] hover:bg-[var(--sky-200)] text-[10px] text-[var(--slate-700)] font-medium transition"
                        >
                          {tpl}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* 5. Date & Payment Method Chips */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[11px] font-semibold text-[var(--slate-800)] flex items-center gap-1">
                        <Calendar className="h-3 w-3 text-[var(--slate-500)]" />
                        <span>Date</span>
                      </label>
                      <input
                        type="date"
                        value={txDate}
                        onChange={(e) => setTxDate(e.target.value)}
                        className="w-full min-h-[40px] rounded-xl border border-[var(--sky-200)] bg-[var(--cream-50)] px-2.5 text-xs text-[var(--slate-900)] focus:outline-none"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-semibold text-[var(--slate-800)] flex items-center gap-1">
                        <Wallet className="h-3 w-3 text-[var(--slate-500)]" />
                        <span>Payment Method</span>
                      </label>
                      <select
                        value={paymentMethod}
                        onChange={(e) => setPaymentMethod(e.target.value as typeof paymentMethod)}
                        className="w-full min-h-[40px] rounded-xl border border-[var(--sky-200)] bg-[var(--cream-50)] px-2.5 text-xs text-[var(--slate-900)] focus:outline-none"
                      >
                        <option value="CASH">Cash (نقد)</option>
                        <option value="EASYPAISA">Easypaisa</option>
                        <option value="JAZZCASH">JazzCash</option>
                        <option value="BANK">Bank Transfer</option>
                      </select>
                    </div>
                  </div>

                  {/* Save Button */}
                  <div className="pt-3">
                    <button
                      type="submit"
                      disabled={isPending}
                      className="ledger-btn-primary w-full min-h-[48px] text-sm font-bold flex items-center justify-center gap-2 shadow-sm active:scale-98 transition"
                    >
                      {isPending ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin text-[var(--cream-50)]" />
                          <span>Saving Entry...</span>
                        </>
                      ) : (
                        <span>Save & Generate Receipt (اندراج محفوظ کریں)</span>
                      )}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
