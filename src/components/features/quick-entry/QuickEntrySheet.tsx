"use client";

import React, { useState, useEffect, useTransition, useCallback } from "react";
import {
  X,
  Printer,
  Share2,
  Mail,
  RotateCcw,
  AlertTriangle,
  WifiOff,
  Calendar,
  Lock,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { AmountInput } from "@/components/ui/AmountInput";
import { CustomerPicker, type PartySummaryDto } from "@/components/ui/CustomerPicker";
import { PaymentMethodChips, type PaymentMethod } from "@/components/ui/PaymentMethodChips";
import { PixelSprite } from "@/components/art/PixelSprite";
import { quickEntryAction } from "@/server/actions/quick-entry";
import { formatPaisa } from "@/server/money";

export interface QuickEntrySheetProps {
  isOpen: boolean;
  onClose: () => void;
  defaultMode?: "UDHAAR_GIVEN" | "PAYMENT_RECEIVED" | "EXPENSE";
  initialPartyId?: string;
  onSuccess?: (result: { entryId: string; balanceAfterPaisa: string; receiptUrl: string }) => void;
}

const UDHAAR_TEMPLATES = [
  "Monthly Ration (ماہانہ راشن)",
  "Tea, Sugar & Oil (چائے، چینی، تیل)",
  "Flour Bag 20kg (آٹا تھیلا)",
  "Counter Udhaar (کاؤنٹر سودا)",
  "Milk & Dairy (دودھ اور دہی)",
  "Spices & Lentils (دالیں اور مصالحے)",
];

const PAYMENT_TEMPLATES = [
  "Full Payment (مکمل ادائیگی)",
  "Partial Payment (جزوی ادائیگی)",
  "Weekly Installment (ہفتہ وار قسط)",
  "Advance (پیشگی رقم)",
  "Bank Transfer Received (بینک ٹرانسفر)",
];

const EXPENSE_TEMPLATES = [
  "Shop Electricity Bill (دکان بجلی بل)",
  "Transportation (کرایہ مال)",
  "Tea & Refreshment (چائے خرچ)",
  "Packaging Material (پیکنگ شاپر)",
  "Shop Cleaning (دکان صفائی)",
  "Daily Worker Wage (مزدوری)",
];

export function QuickEntrySheet({
  isOpen,
  onClose,
  defaultMode = "UDHAAR_GIVEN",
  initialPartyId,
  onSuccess,
}: QuickEntrySheetProps) {
  const [mode, setMode] = useState<"UDHAAR_GIVEN" | "PAYMENT_RECEIVED" | "EXPENSE">(defaultMode);
  const [selectedPartyId, setSelectedPartyId] = useState<string>(initialPartyId || "");
  const [selectedParty, setSelectedParty] = useState<PartySummaryDto | null>(null);
  const [customers, setCustomers] = useState<PartySummaryDto[]>([]);
  const [amountPaisa, setAmountPaisa] = useState<number>(0);
  const [note, setNote] = useState<string>("");
  const [category, setCategory] = useState<string>("GENERAL");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("cash");
  const [date, setDate] = useState<string>(() => new Date().toISOString().split("T")[0]);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [isOfflineSaved, setIsOfflineSaved] = useState<boolean>(false);
  const [pinOverride, setPinOverride] = useState<string>("");
  const [showPinInput, setShowPinInput] = useState<boolean>(false);

  // Success state details
  const [successResult, setSuccessResult] = useState<{
    entryId: string;
    balanceAfterPaisa: string;
    receiptUrl: string;
  } | null>(null);

  // Fetch customers on open
  useEffect(() => {
    if (!isOpen) return;
    setError(null);
    setSuccessResult(null);
    setIsOfflineSaved(false);
    setShowPinInput(false);
    setPinOverride("");

    fetch("/api/customer?limit=50")
      .then((res) => res.json())
      .then((data) => {
        if (data?.parties && Array.isArray(data.parties)) {
          const mapped: PartySummaryDto[] = data.parties.map((p: any) => ({
            id: p.id,
            name: p.name,
            urduName: p.urduName ?? undefined,
            phone: p.phone ?? "",
            balancePaisa: Number(BigInt(p.balancePaisa || "0")),
            trustScore: p.trustScore ?? 80,
            tag: p.tags?.[0]?.name ?? (p.isOverdue ? "Overdue" : "Regular"),
          }));
          setCustomers(mapped);

          if (initialPartyId) {
            const found = mapped.find((m) => m.id === initialPartyId);
            if (found) {
              setSelectedParty(found);
              setSelectedPartyId(found.id);
            }
          }
        }
      })
      .catch(() => {
        // Fallback gracefully
      });
  }, [isOpen, initialPartyId]);

  // Update mode if defaultMode prop changes
  useEffect(() => {
    setMode(defaultMode);
  }, [defaultMode]);

  // Handle escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  // Handle Customer Selection
  const handleSelectCustomer = useCallback((party: PartySummaryDto) => {
    setSelectedPartyId(party.id);
    setSelectedParty(party);
  }, []);

  // Compute live balance preview
  const currentBalancePaisa = selectedParty?.balancePaisa ?? 0;
  let projectedBalancePaisa = currentBalancePaisa;
  if (mode === "UDHAAR_GIVEN") {
    projectedBalancePaisa = currentBalancePaisa + amountPaisa;
  } else if (mode === "PAYMENT_RECEIVED") {
    projectedBalancePaisa = currentBalancePaisa - amountPaisa;
  }

  // Credit limit calculation
  // Assume standard credit limit of Rs 50,000 (5,000,000 paisa) if not specified
  const creditLimitPaisa = 5000000;
  const exceedsCreditLimit =
    mode === "UDHAAR_GIVEN" && projectedBalancePaisa > creditLimitPaisa;

  // Reset form for "Add another"
  const handleResetForAnother = () => {
    setAmountPaisa(0);
    setNote("");
    setError(null);
    setSuccessResult(null);
    setIsOfflineSaved(false);
  };

  // Submit entry
  const handleSubmit = (addAnother = false) => {
    if (mode !== "EXPENSE" && !selectedPartyId) {
      setError("Please select a customer (گاہک منتخب کریں)");
      return;
    }
    if (amountPaisa <= 0) {
      setError("Amount must be greater than zero (رقم صفر سے زیادہ ہونی چاہیے)");
      return;
    }
    if (exceedsCreditLimit && !showPinInput && pinOverride !== "1234") {
      setShowPinInput(true);
      setError("Customer exceeds credit limit. Enter Manager PIN to approve.");
      return;
    }

    setError(null);

    // Map payment method enum
    const methodMap: Record<PaymentMethod, "CASH" | "EASYPAISA" | "JAZZCASH" | "BANK"> = {
      cash: "CASH",
      easypaisa: "EASYPAISA",
      jazzcash: "JAZZCASH",
      bank: "BANK",
      udhaar: "CASH",
      cheque: "BANK",
    };

    const payload = {
      partyId: mode !== "EXPENSE" ? selectedPartyId : undefined,
      type: mode,
      amountPaisa,
      note: note || undefined,
      category: mode === "EXPENSE" ? category : undefined,
      paymentMethod: methodMap[paymentMethod] || "CASH",
    };

    // Check offline state
    if (typeof navigator !== "undefined" && !navigator.onLine) {
      // Save locally to offline queue
      try {
        const queueKey = "kkgs_offline_entries";
        const existing = JSON.parse(localStorage.getItem(queueKey) || "[]");
        existing.push({
          ...payload,
          id: `offline-${Date.now()}`,
          createdAt: new Date().toISOString(),
        });
        localStorage.setItem(queueKey, JSON.stringify(existing));
        setIsOfflineSaved(true);
        setSuccessResult({
          entryId: `offline-${Date.now()}`,
          balanceAfterPaisa: projectedBalancePaisa.toString(),
          receiptUrl: "#offline",
        });
      } catch (err) {
        setError("Failed to cache offline transaction");
      }
      return;
    }

    startTransition(async () => {
      try {
        const res = await quickEntryAction(payload);
        if (res.success) {
          setSuccessResult(res);
          onSuccess?.(res);
          if (addAnother) {
            handleResetForAnother();
          }
        }
      } catch (err: any) {
        setError(err?.message || "Failed to save entry. Please check your connection.");
      }
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-xs transition-opacity duration-200"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Sheet Content: Drawer on desktop (right), Sheet on mobile (bottom) */}
      <div className="relative z-10 w-full sm:w-[460px] bg-white h-full sm:h-full flex flex-col shadow-2xl border-s border-[var(--line)] max-h-screen overflow-hidden animate-in slide-in-from-right duration-200">
        {/* Header */}
        <div className="px-5 py-4 border-b border-[var(--line)] flex items-center justify-between bg-[var(--paper)] shrink-0">
          <div>
            <h2 className="font-display font-bold text-lg text-[var(--kkgs-pine)]">
              Quick Entry / فوری اندراج
            </h2>
            <p className="text-xs text-[var(--kkgs-slate)] mt-0.5">
              Add udhaar, payment or daily expense
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full hover:bg-[var(--line)] text-[var(--kkgs-slate)] transition min-h-[44px] min-w-[44px] flex items-center justify-center"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* Success State */}
          {successResult ? (
            <div className="flex flex-col items-center justify-center text-center py-8 space-y-4">
              <div className="p-3 bg-[var(--success-bg)] rounded-full">
                <PixelSprite name="check" scale={4} label="Success checkmark" />
              </div>

              <div>
                <h3 className="font-display font-bold text-xl text-[var(--kkgs-pine)]">
                  {isOfflineSaved ? "Saved Offline" : "Entry Saved / اندراج مکمل"}
                </h3>
                <p className="text-xs text-[var(--kkgs-slate)] mt-1">
                  {isOfflineSaved
                    ? "Entry saved to local storage. Will sync when online."
                    : "Digital receipt generated and ledger updated."}
                </p>
              </div>

              {/* Receipt / Balance Summary Box */}
              <div className="w-full bg-[var(--paper)] border border-[var(--line)] rounded-[12px] p-4 text-start space-y-2">
                <div className="flex justify-between text-xs text-[var(--kkgs-slate)]">
                  <span>Entry Type:</span>
                  <span className="font-semibold text-[var(--kkgs-pine)]">{mode}</span>
                </div>
                <div className="flex justify-between text-xs text-[var(--kkgs-slate)]">
                  <span>Amount:</span>
                  <span className="font-bold text-[var(--kkgs-pine)]">
                    Rs {Math.floor(amountPaisa / 100).toLocaleString("en-PK")}
                  </span>
                </div>
                {mode !== "EXPENSE" && (
                  <div className="flex justify-between text-xs text-[var(--kkgs-slate)] pt-2 border-t border-[var(--line)]">
                    <span>New Balance:</span>
                    <span className="font-bold text-[var(--kkgs-pine)]">
                      {formatPaisa(successResult.balanceAfterPaisa)}
                    </span>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="w-full grid grid-cols-2 gap-2 pt-2">
                <Button
                  variant="secondary"
                  size="md"
                  onClick={() => {
                    const text = `KKGS Khata Receipt:\nAmount: Rs ${Math.floor(
                      amountPaisa / 100
                    )}\nNew Balance: ${formatPaisa(successResult.balanceAfterPaisa)}`;
                    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank");
                  }}
                  leftIcon={<Share2 className="h-4 w-4" />}
                >
                  WhatsApp
                </Button>
                <Button
                  variant="secondary"
                  size="md"
                  onClick={() => window.print()}
                  leftIcon={<Printer className="h-4 w-4" />}
                >
                  Print Slip
                </Button>
              </div>

              <div className="w-full pt-3 flex flex-col gap-2">
                <Button
                  variant="primary"
                  size="lg"
                  onClick={handleResetForAnother}
                  leftIcon={<RotateCcw className="h-4 w-4" />}
                >
                  Save and add another
                </Button>
                <Button variant="ghost" size="md" onClick={onClose}>
                  Done (مکمل)
                </Button>
              </div>
            </div>
          ) : (
            <>
              {/* Segmented Control */}
              <div className="flex bg-[var(--muted-bg)] p-1 rounded-[12px] border border-[var(--line)]">
                <button
                  type="button"
                  onClick={() => setMode("UDHAAR_GIVEN")}
                  className={`flex-1 py-2 text-xs font-bold rounded-[8px] transition min-h-[40px] flex items-center justify-center gap-1 ${
                    mode === "UDHAAR_GIVEN"
                      ? "bg-white text-[var(--danger)] shadow-xs"
                      : "text-[var(--kkgs-slate)] hover:text-[var(--kkgs-pine)]"
                  }`}
                >
                  <span>Udhaar diya</span>
                  <span className="font-urdu font-normal text-[11px]">(ادھار دیا)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setMode("PAYMENT_RECEIVED")}
                  className={`flex-1 py-2 text-xs font-bold rounded-[8px] transition min-h-[40px] flex items-center justify-center gap-1 ${
                    mode === "PAYMENT_RECEIVED"
                      ? "bg-white text-[var(--success)] shadow-xs"
                      : "text-[var(--kkgs-slate)] hover:text-[var(--kkgs-pine)]"
                  }`}
                >
                  <span>Paise mile</span>
                  <span className="font-urdu font-normal text-[11px]">(پیسے ملے)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setMode("EXPENSE")}
                  className={`flex-1 py-2 text-xs font-bold rounded-[8px] transition min-h-[40px] flex items-center justify-center gap-1 ${
                    mode === "EXPENSE"
                      ? "bg-white text-[var(--kkgs-pine)] shadow-xs"
                      : "text-[var(--kkgs-slate)] hover:text-[var(--kkgs-pine)]"
                  }`}
                >
                  <span>Expense</span>
                  <span className="font-urdu font-normal text-[11px]">(خرچ)</span>
                </button>
              </div>

              {/* Error banner */}
              {error && (
                <div className="p-3 bg-[var(--danger-bg)] text-[var(--danger)] border border-[var(--danger)]/20 rounded-[8px] text-xs flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {/* Customer Picker (for Udhaar & Payment) */}
              {mode !== "EXPENSE" ? (
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-[var(--kkgs-pine)] flex justify-between">
                    <span>Customer / گاہک</span>
                    {selectedParty && (
                      <span className="text-xs font-normal text-[var(--kkgs-slate)]">
                        Current Balance: {formatPaisa(selectedParty.balancePaisa)}
                      </span>
                    )}
                  </label>
                  <CustomerPicker
                    selectedPartyId={selectedPartyId}
                    onSelect={handleSelectCustomer}
                    customers={customers}
                  />
                </div>
              ) : (
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-[var(--kkgs-pine)]">
                    Expense Category / خرچ کی قسم
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-[10px] border border-[var(--line-strong)] bg-white text-xs text-[var(--kkgs-pine)] focus:ring-2 focus:ring-[var(--kkgs-slate)] outline-none min-h-[44px]"
                  >
                    <option value="GENERAL">General Store Expense (متفرق خرچ)</option>
                    <option value="UTILITY">Electricity / Utilities (بل بجلی / گیس)</option>
                    <option value="RENT">Shop Rent (دکان کا کرایہ)</option>
                    <option value="TRANSPORT">Freight / Carriage (کرایہ باربرداری)</option>
                    <option value="PACKAGING">Bags & Packaging (شاپر و پیکنگ)</option>
                    <option value="WAGES">Labor / Wages (مزدوری)</option>
                  </select>
                </div>
              )}

              {/* Amount Input */}
              <div className="space-y-1.5">
                <AmountInput
                  valuePaisa={amountPaisa}
                  onChangePaisa={setAmountPaisa}
                  label="Amount / رقم (روپے)"
                  showUrduWords={true}
                />
              </div>

              {/* Item Note & Quick Templates */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-[var(--kkgs-pine)]">
                  Note / اشیاء کی تفصیل
                </label>
                <input
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="e.g. 2 bags rice, 5kg sugar (ماہانہ سودا سلف)"
                  className="w-full px-3.5 py-2.5 text-xs rounded-[10px] border border-[var(--line-strong)] bg-white placeholder:text-[var(--kkgs-stone)] outline-none focus:ring-2 focus:ring-[var(--kkgs-slate)] min-h-[44px]"
                />

                {/* Templates Chips */}
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {(mode === "UDHAAR_GIVEN"
                    ? UDHAAR_TEMPLATES
                    : mode === "PAYMENT_RECEIVED"
                    ? PAYMENT_TEMPLATES
                    : EXPENSE_TEMPLATES
                  ).map((tmpl) => (
                    <button
                      key={tmpl}
                      type="button"
                      onClick={() => setNote(tmpl)}
                      className="px-2.5 py-1 text-[11px] rounded-full bg-[var(--paper)] border border-[var(--line)] text-[var(--kkgs-slate)] hover:text-[var(--kkgs-pine)] hover:border-[var(--kkgs-slate)] transition select-none"
                    >
                      {tmpl}
                    </button>
                  ))}
                </div>
              </div>

              {/* Date Input */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[var(--kkgs-pine)] flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-[var(--kkgs-slate)]" />
                  <span>Date / تاریخ</span>
                </label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-[10px] border border-[var(--line-strong)] bg-white text-[var(--kkgs-pine)] min-h-[44px]"
                />
              </div>

              {/* Payment Method Chips */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-[var(--kkgs-pine)]">
                  Payment Method / ادائیگی کا ذریعہ
                </label>
                <PaymentMethodChips
                  selectedMethod={paymentMethod}
                  onSelect={setPaymentMethod}
                  allowedMethods={["cash", "easypaisa", "jazzcash", "bank"]}
                />
              </div>

              {/* Credit Limit Warning & PIN Override */}
              {exceedsCreditLimit && (
                <div className="p-3 bg-amber-50 border border-amber-200 rounded-[10px] space-y-2">
                  <div className="flex items-center gap-2 text-xs text-amber-900 font-semibold">
                    <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0" />
                    <span>Credit Limit Warning: Projected balance exceeds limit!</span>
                  </div>
                  {showPinInput && (
                    <div className="space-y-1.5 pt-1">
                      <label className="text-[11px] font-bold text-amber-950 flex items-center gap-1">
                        <Lock className="h-3 w-3" />
                        <span>Enter Shop PIN to approve (default: 1234)</span>
                      </label>
                      <input
                        type="password"
                        maxLength={4}
                        value={pinOverride}
                        onChange={(e) => setPinOverride(e.target.value)}
                        placeholder="4-digit PIN"
                        className="w-32 px-3 py-1.5 text-xs bg-white border border-amber-300 rounded-[6px] tracking-widest text-center"
                      />
                    </div>
                  )}
                </div>
              )}

              {/* Live Preview Box */}
              {mode !== "EXPENSE" && selectedParty && amountPaisa > 0 && (
                <div className="p-3 bg-[var(--paper)] border border-[var(--line)] rounded-[10px] flex items-center justify-between text-xs">
                  <span className="text-[var(--kkgs-slate)]">Balance after saving:</span>
                  <span className="font-bold text-[var(--kkgs-pine)]">
                    {formatPaisa(projectedBalancePaisa)} (
                    {projectedBalancePaisa >= 0 ? "لینا ہے" : "دینا ہے"})
                  </span>
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer Buttons (when not in success state) */}
        {!successResult && (
          <div className="p-5 border-t border-[var(--line)] bg-[var(--paper)] shrink-0 flex items-center gap-3">
            <Button
              variant="primary"
              size="lg"
              className="flex-1"
              isLoading={isPending}
              onClick={() => handleSubmit(false)}
            >
              Save Entry (محفوظ کریں)
            </Button>
            <Button
              variant="secondary"
              size="lg"
              disabled={isPending}
              onClick={() => handleSubmit(true)}
            >
              Save & Another
            </Button>
            <Button variant="ghost" size="lg" onClick={onClose}>
              Cancel
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
