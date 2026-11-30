"use client";

import { useState } from "react";
import {
  CreditCard,
  QrCode,
  Copy,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Upload,
  Calendar,
  Send,
  Building,
  Smartphone,
  ChevronRight,
  ArrowRight,
} from "lucide-react";
import type { CustomerPaymentData, CustomerPaymentOption } from "../types";
import { getCustomerString } from "../translations";
import { submitCustomerPaymentProofAction, submitCustomerPromiseAction } from "../server/actions";

interface CustomerPayViewProps {
  data: CustomerPaymentData;
  lang?: "en" | "ur";
}

export function CustomerPayView({ data, lang = "en" }: CustomerPayViewProps) {
  const isUrdu = lang === "ur";

  // Stepper state: 1, 2, 3, 4
  const [currentStep, setCurrentStep] = useState<1 | 2 | 3 | 4>(1);

  // Step 1: Amount Selection
  const balanceNum = Math.max(0, Number(data.balancePaisa) / 100);
  const [amountType, setAmountType] = useState<"FULL" | "HALF" | "CUSTOM">("FULL");
  const [customAmount, setCustomAmount] = useState<string>("");

  const selectedAmountPkr =
    amountType === "FULL"
      ? balanceNum
      : amountType === "HALF"
      ? Math.round(balanceNum / 2)
      : parseFloat(customAmount) || 0;

  // Step 2: Method Selection
  const [selectedMethod, setSelectedMethod] = useState<CustomerPaymentOption | null>(
    data.paymentOptions[0] || null
  );
  const [copiedText, setCopiedText] = useState<string | null>(null);

  // Step 3: Submission Details
  const [txnRef, setTxnRef] = useState("");
  const [screenshotUrl, setScreenshotUrl] = useState("");
  const [note, setNote] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Promise to Pay state
  const [promiseDate, setPromiseDate] = useState("");
  const [promiseAmount, setPromiseAmount] = useState("");
  const [promiseNote, setPromiseNote] = useState("");
  const [isPromising, setIsPromising] = useState(false);
  const [promiseSuccess, setPromiseSuccess] = useState(false);

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(text);
    setTimeout(() => setCopiedText(null), 2500);
  };

  const handlePaymentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!txnRef.trim()) {
      setSubmitError(isUrdu ? "براہ کرم ٹرانزیکشن ریفرنس آئی ڈی درج فرمائیں۔" : "Please enter your transaction ID or reference number");
      return;
    }
    if (selectedAmountPkr <= 0) {
      setSubmitError(isUrdu ? "رقم درست درج کریں۔" : "Payment amount must be greater than zero");
      return;
    }

    try {
      setIsSubmitting(true);
      setSubmitError(null);
      await submitCustomerPaymentProofAction({
        amountPaisa: Math.round(selectedAmountPkr * 100),
        paymentMethod: selectedMethod?.method || "EASYPAISA",
        transactionReference: txnRef.trim(),
        screenshotUrl: screenshotUrl.trim() || undefined,
        note: note.trim() || undefined,
      });
      setCurrentStep(4);
    } catch (err: any) {
      setSubmitError(err.message || "Failed to submit payment");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePromiseSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!promiseDate) return;

    try {
      setIsPromising(true);
      await submitCustomerPromiseAction({
        promiseDate,
        expectedAmountPaisa: promiseAmount ? Math.round(parseFloat(promiseAmount) * 100) : undefined,
        note: promiseNote.trim() || undefined,
      });
      setPromiseSuccess(true);
      setTimeout(() => setPromiseSuccess(false), 5000);
    } catch {
      // Ignored
    } finally {
      setIsPromising(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Title Card */}
      <div className="bg-[var(--card)] border border-[var(--line)] rounded-3xl p-6 sm:p-8 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <CreditCard className="h-5 w-5 text-[var(--kkgs-pine)]" />
              <h1 className="font-display text-2xl font-bold tracking-tight text-[var(--text-strong)]">
                {getCustomerString("payTitle", lang)}
              </h1>
            </div>
            <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-1">
              {getCustomerString("paySubtitle", lang)}
            </p>
          </div>

          <div className="text-start sm:text-end shrink-0">
            <span className="text-xs text-[var(--text-muted)] block">
              {getCustomerString("myBalance", lang)}
            </span>
            <span className="font-display text-2xl sm:text-3xl font-extrabold text-[var(--text-strong)] tabular-nums">
              {data.balanceFormatted}
            </span>
          </div>
        </div>
      </div>

      {/* 4-Step Pay Flow */}
      <div className="bg-[var(--card)] border border-[var(--line)] rounded-3xl p-6 sm:p-8 shadow-xs space-y-6">
        {/* Step Indicator */}
        <div className="grid grid-cols-4 gap-2 pb-6 border-b border-[var(--line)] text-center text-xs">
          {[
            { step: 1, label: getCustomerString("step1Title", lang) },
            { step: 2, label: getCustomerString("step2Title", lang) },
            { step: 3, label: getCustomerString("step3Title", lang) },
            { step: 4, label: getCustomerString("step4Title", lang) },
          ].map((s) => (
            <div
              key={s.step}
              className={`p-2 rounded-2xl border transition ${
                currentStep === s.step
                  ? "bg-[var(--accent-soft)] border-[var(--kkgs-pine)] text-[var(--kkgs-pine)] font-bold shadow-xs"
                  : currentStep > s.step
                  ? "bg-[var(--paper)] border-[var(--line)] text-[var(--success)] font-semibold"
                  : "bg-[var(--paper)] border-[var(--line)] text-[var(--text-muted)]"
              }`}
            >
              <div className="flex items-center justify-center gap-1">
                {currentStep > s.step && <CheckCircle2 className="h-3.5 w-3.5" />}
                <span className="truncate">{s.label}</span>
              </div>
            </div>
          ))}
        </div>

        {/* STEP 1: CHOOSE AMOUNT */}
        {currentStep === 1 && (
          <div className="space-y-4 max-w-lg mx-auto py-4">
            <h3 className="font-display font-bold text-lg text-[var(--text-strong)] text-center">
              {getCustomerString("step1Title", lang)}
            </h3>

            <div className="space-y-3">
              <label
                onClick={() => setAmountType("FULL")}
                className={`flex items-center justify-between p-4 rounded-2xl border cursor-pointer transition ${
                  amountType === "FULL"
                    ? "border-[var(--kkgs-pine)] bg-[var(--accent-soft)]/40 font-semibold"
                    : "border-[var(--line)] bg-[var(--paper)] hover:bg-[var(--muted-bg)]"
                }`}
              >
                <div className="flex items-center gap-3">
                  <input
                    type="radio"
                    name="amountType"
                    checked={amountType === "FULL"}
                    onChange={() => setAmountType("FULL")}
                    className="accent-[var(--kkgs-pine)]"
                  />
                  <span className="text-xs sm:text-sm">{getCustomerString("amountOptionFull", lang)}</span>
                </div>
                <strong className="text-sm font-bold text-[var(--kkgs-pine)]">
                  Rs {balanceNum.toLocaleString("en-PK")}
                </strong>
              </label>

              {balanceNum > 100 && (
                <label
                  onClick={() => setAmountType("HALF")}
                  className={`flex items-center justify-between p-4 rounded-2xl border cursor-pointer transition ${
                    amountType === "HALF"
                      ? "border-[var(--kkgs-pine)] bg-[var(--accent-soft)]/40 font-semibold"
                      : "border-[var(--line)] bg-[var(--paper)] hover:bg-[var(--muted-bg)]"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="amountType"
                      checked={amountType === "HALF"}
                      onChange={() => setAmountType("HALF")}
                      className="accent-[var(--kkgs-pine)]"
                    />
                    <span className="text-xs sm:text-sm">{getCustomerString("amountOptionHalf", lang)}</span>
                  </div>
                  <strong className="text-sm font-bold text-[var(--text-strong)]">
                    Rs {Math.round(balanceNum / 2).toLocaleString("en-PK")}
                  </strong>
                </label>
              )}

              <label
                onClick={() => setAmountType("CUSTOM")}
                className={`flex flex-col p-4 rounded-2xl border cursor-pointer transition space-y-2 ${
                  amountType === "CUSTOM"
                    ? "border-[var(--kkgs-pine)] bg-[var(--accent-soft)]/40"
                    : "border-[var(--line)] bg-[var(--paper)] hover:bg-[var(--muted-bg)]"
                }`}
              >
                <div className="flex items-center gap-3">
                  <input
                    type="radio"
                    name="amountType"
                    checked={amountType === "CUSTOM"}
                    onChange={() => setAmountType("CUSTOM")}
                    className="accent-[var(--kkgs-pine)]"
                  />
                  <span className="text-xs sm:text-sm font-semibold">{getCustomerString("amountOptionCustom", lang)}</span>
                </div>
                {amountType === "CUSTOM" && (
                  <div className="pt-2">
                    <input
                      type="number"
                      placeholder="e.g. 5000"
                      value={customAmount}
                      onChange={(e) => setCustomAmount(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--line)] bg-[var(--card)] text-sm font-bold text-[var(--text-strong)]"
                      autoFocus
                    />
                  </div>
                )}
              </label>
            </div>

            <div className="pt-4 flex justify-end">
              <button
                type="button"
                onClick={() => setCurrentStep(2)}
                disabled={selectedAmountPkr <= 0}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-[var(--kkgs-pine)] hover:bg-[var(--kkgs-pine)]/90 text-white font-semibold text-xs shadow-xs transition active:scale-[0.98]"
              >
                <span>Continue (Rs {selectedAmountPkr.toLocaleString("en-PK")})</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: SELECT METHOD & DETAILS */}
        {currentStep === 2 && (
          <div className="space-y-6 max-w-lg mx-auto py-2">
            <h3 className="font-display font-bold text-lg text-[var(--text-strong)] text-center">
              {getCustomerString("step2Title", lang)}
            </h3>

            {/* Methods Tabs */}
            <div className="grid grid-cols-3 gap-2">
              {data.paymentOptions.map((opt) => (
                <button
                  key={opt.method}
                  type="button"
                  onClick={() => setSelectedMethod(opt)}
                  className={`p-3 rounded-2xl border text-center transition flex flex-col items-center gap-1.5 ${
                    selectedMethod?.method === opt.method
                      ? "bg-[var(--accent-soft)] border-[var(--kkgs-pine)] text-[var(--kkgs-pine)] font-bold shadow-xs"
                      : "bg-[var(--paper)] border-[var(--line)] text-[var(--text-muted)] hover:text-[var(--text-strong)]"
                  }`}
                >
                  {opt.method === "BANK" ? (
                    <Building className="h-5 w-5" />
                  ) : (
                    <Smartphone className="h-5 w-5" />
                  )}
                  <span className="text-xs truncate w-full">
                    {isUrdu ? opt.titleUrdu : opt.title.split(" ")[0]}
                  </span>
                </button>
              ))}
            </div>

            {/* Selected Method Details Box */}
            {selectedMethod && (
              <div className="p-5 rounded-3xl bg-[var(--paper)] border border-[var(--line)] space-y-4">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-bold text-sm text-[var(--text-strong)]">
                      {isUrdu ? selectedMethod.titleUrdu : selectedMethod.title}
                    </h4>
                    <p className="text-xs text-[var(--text-muted)] mt-0.5">
                      {isUrdu ? selectedMethod.instructionsUrdu : selectedMethod.instructions}
                    </p>
                  </div>
                </div>

                <div className="space-y-2 text-xs">
                  <div className="flex justify-between items-center p-3 rounded-xl bg-[var(--card)] border border-[var(--line)]">
                    <div>
                      <span className="text-[11px] text-[var(--text-muted)] block">
                        {getCustomerString("accountTitleLabel", lang)}
                      </span>
                      <strong className="text-xs text-[var(--text-strong)]">{selectedMethod.accountTitle}</strong>
                    </div>
                  </div>

                  <div className="flex justify-between items-center p-3 rounded-xl bg-[var(--card)] border border-[var(--line)]">
                    <div>
                      <span className="text-[11px] text-[var(--text-muted)] block">
                        {getCustomerString("accountNumberLabel", lang)}
                      </span>
                      <strong className="text-sm font-mono text-[var(--text-strong)]">
                        {selectedMethod.accountNumber}
                      </strong>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopy(selectedMethod.accountNumber)}
                      className="px-2.5 py-1.5 rounded-lg border border-[var(--line)] bg-[var(--paper)] text-[11px] font-semibold text-[var(--kkgs-pine)] flex items-center gap-1 hover:bg-[var(--muted-bg)]"
                    >
                      <Copy className="h-3 w-3" />
                      <span>{copiedText === selectedMethod.accountNumber ? getCustomerString("copied", lang) : getCustomerString("copy", lang)}</span>
                    </button>
                  </div>

                  {selectedMethod.iban && (
                    <div className="flex justify-between items-center p-3 rounded-xl bg-[var(--card)] border border-[var(--line)]">
                      <div>
                        <span className="text-[11px] text-[var(--text-muted)] block">IBAN</span>
                        <strong className="text-xs font-mono text-[var(--text-strong)]">{selectedMethod.iban}</strong>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCopy(selectedMethod.iban!)}
                        className="px-2.5 py-1.5 rounded-lg border border-[var(--line)] bg-[var(--paper)] text-[11px] font-semibold text-[var(--kkgs-pine)] flex items-center gap-1 hover:bg-[var(--muted-bg)]"
                      >
                        <Copy className="h-3 w-3" />
                        <span>{copiedText === selectedMethod.iban ? getCustomerString("copied", lang) : getCustomerString("copy", lang)}</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}

            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                onClick={() => setCurrentStep(1)}
                className="px-4 py-2.5 rounded-xl border border-[var(--line)] text-xs font-semibold"
              >
                Back
              </button>
              <button
                type="button"
                onClick={() => setCurrentStep(3)}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-2xl bg-[var(--kkgs-pine)] hover:bg-[var(--kkgs-pine)]/90 text-white font-semibold text-xs shadow-xs"
              >
                <span>Enter Payment Proof</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: SUBMIT TRANSACTION DETAILS */}
        {currentStep === 3 && (
          <form onSubmit={handlePaymentSubmit} className="space-y-4 max-w-lg mx-auto py-2">
            <h3 className="font-display font-bold text-lg text-[var(--text-strong)] text-center">
              {getCustomerString("step3Title", lang)}
            </h3>

            <div className="p-3.5 rounded-2xl bg-[var(--accent-soft)]/50 border border-[var(--line)] text-xs flex justify-between items-center">
              <span>Amount: <strong>Rs {selectedAmountPkr.toLocaleString("en-PK")}</strong></span>
              <span>Method: <strong>{selectedMethod?.method}</strong></span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--text-strong)] mb-1">
                {getCustomerString("txnRefLabel", lang)} *
              </label>
              <input
                type="text"
                required
                placeholder={getCustomerString("txnRefPlaceholder", lang)}
                value={txnRef}
                onChange={(e) => setTxnRef(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--line)] bg-[var(--paper)] text-xs text-[var(--text-strong)]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--text-strong)] mb-1">
                {getCustomerString("screenshotLabel", lang)} (Optional)
              </label>
              <input
                type="url"
                placeholder={getCustomerString("screenshotPlaceholder", lang)}
                value={screenshotUrl}
                onChange={(e) => setScreenshotUrl(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--line)] bg-[var(--paper)] text-xs text-[var(--text-strong)]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--text-strong)] mb-1">
                {getCustomerString("paymentNoteLabel", lang)}
              </label>
              <input
                type="text"
                placeholder={getCustomerString("paymentNotePlaceholder", lang)}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--line)] bg-[var(--paper)] text-xs text-[var(--text-strong)]"
              />
            </div>

            {submitError && (
              <p className="text-xs text-[var(--danger)] font-medium">{submitError}</p>
            )}

            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                onClick={() => setCurrentStep(2)}
                disabled={isSubmitting}
                className="px-4 py-2.5 rounded-xl border border-[var(--line)] text-xs font-semibold"
              >
                Back
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-2xl bg-[var(--kkgs-pine)] hover:bg-[var(--kkgs-pine)]/90 text-white font-semibold text-xs shadow-xs"
              >
                <span>{isSubmitting ? getCustomerString("loading", lang) : getCustomerString("submitPaymentBtn", lang)}</span>
                <Send className="h-3.5 w-3.5" />
              </button>
            </div>
          </form>
        )}

        {/* STEP 4: CONFIRMATION */}
        {currentStep === 4 && (
          <div className="text-center max-w-md mx-auto py-8 space-y-4 animate-in zoom-in-95">
            <div className="h-16 w-16 rounded-full bg-[var(--success-bg)] text-[var(--success)] flex items-center justify-center font-bold text-2xl mx-auto shadow-sm">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <h3 className="font-display text-xl font-bold text-[var(--text-strong)]">
              {isUrdu ? "ادائیگی کی تفصیل جمع ہو گئی ہے" : "Payment Proof Submitted"}
            </h3>
            <p className="text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed">
              {getCustomerString("paymentPendingNotice", lang)}
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => {
                  setCurrentStep(1);
                  setTxnRef("");
                  setScreenshotUrl("");
                  setNote("");
                }}
                className="px-6 py-2.5 rounded-xl bg-[var(--kkgs-pine)] text-white text-xs font-semibold shadow-xs"
              >
                Make Another Payment
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Status Tracker: Recent Submissions */}
      {data.recentSubmissions.length > 0 && (
        <div className="bg-[var(--card)] border border-[var(--line)] rounded-3xl p-6 sm:p-8 shadow-xs">
          <h3 className="font-display font-bold text-base sm:text-lg text-[var(--text-strong)] mb-4">
            {getCustomerString("recentSubmissionsTitle", lang)}
          </h3>

          <div className="space-y-3">
            {data.recentSubmissions.map((sub) => (
              <div
                key={sub.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-[var(--paper)] border border-[var(--line)] text-xs"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-[var(--text-strong)]">{sub.amountFormatted}</span>
                    <span className="text-[var(--text-muted)]">•</span>
                    <span className="font-semibold text-xs text-[var(--kkgs-pine)]">{sub.paymentMethod}</span>
                    <span className="text-[var(--text-muted)]">•</span>
                    <span className="font-mono text-[11px] text-[var(--text-muted)]">Ref: {sub.transactionRef || "N/A"}</span>
                  </div>
                  <p className="text-[11px] text-[var(--text-muted)] mt-1">{sub.formattedDate}</p>
                </div>

                <div className="shrink-0">
                  {sub.status === "APPROVED" ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--success)] bg-[var(--success-bg)] px-3 py-1 rounded-full border border-[var(--success)]/20">
                      <CheckCircle2 className="h-3 w-3" />
                      {getCustomerString("statusApproved", lang)}
                    </span>
                  ) : sub.status === "REJECTED" ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--danger)] bg-[var(--danger-bg)] px-3 py-1 rounded-full border border-[var(--danger)]/20">
                      <AlertTriangle className="h-3 w-3" />
                      {getCustomerString("statusRejected", lang)} {sub.rejectionReason ? `(${sub.rejectionReason})` : ""}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--kkgs-pine)] bg-[var(--accent-soft)] px-3 py-1 rounded-full border border-[var(--line)]">
                      <Clock className="h-3 w-3" />
                      {getCustomerString("statusPending", lang)}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Promise to Pay (Wada-e-Adaigi) */}
      <div className="bg-[var(--card)] border border-[var(--line)] rounded-3xl p-6 sm:p-8 shadow-xs">
        <div className="flex items-center gap-2 pb-2 border-b border-[var(--line)] mb-4">
          <Calendar className="h-5 w-5 text-[var(--kkgs-pine)]" />
          <div>
            <h3 className="font-display font-bold text-base sm:text-lg text-[var(--text-strong)]">
              {getCustomerString("promiseToPayTitle", lang)}
            </h3>
            <p className="text-xs text-[var(--text-muted)]">
              {getCustomerString("promiseToPayDesc", lang)}
            </p>
          </div>
        </div>

        <form onSubmit={handlePromiseSubmit} className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div>
            <label className="block text-[11px] font-semibold text-[var(--text-strong)] mb-1">
              {getCustomerString("promiseDateLabel", lang)} *
            </label>
            <input
              type="date"
              required
              value={promiseDate}
              onChange={(e) => setPromiseDate(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-[var(--line)] bg-[var(--paper)] text-xs text-[var(--text-strong)]"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-[var(--text-strong)] mb-1">
              {getCustomerString("promiseAmountLabel", lang)}
            </label>
            <input
              type="number"
              placeholder="e.g. 10000"
              value={promiseAmount}
              onChange={(e) => setPromiseAmount(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-[var(--line)] bg-[var(--paper)] text-xs text-[var(--text-strong)]"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-[var(--text-strong)] mb-1">
              {getCustomerString("promiseNoteLabel", lang)}
            </label>
            <input
              type="text"
              placeholder="e.g. Will pay after salary on 5th"
              value={promiseNote}
              onChange={(e) => setPromiseNote(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-[var(--line)] bg-[var(--paper)] text-xs text-[var(--text-strong)]"
            />
          </div>

          <div className="sm:col-span-3 flex items-center justify-between pt-2">
            {promiseSuccess ? (
              <span className="text-xs text-[var(--success)] font-semibold flex items-center gap-1">
                <CheckCircle2 className="h-4 w-4" />
                {getCustomerString("promiseSuccessToast", lang)}
              </span>
            ) : <span />}

            <button
              type="submit"
              disabled={isPromising}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[var(--kkgs-pine)] hover:bg-[var(--kkgs-pine)]/90 text-white text-xs font-semibold shadow-xs"
            >
              <Send className="h-3.5 w-3.5" />
              <span>{isPromising ? getCustomerString("loading", lang) : getCustomerString("promiseSubmitBtn", lang)}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
