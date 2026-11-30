"use client";

import { useState } from "react";
import { CheckCircle2, Download, Printer, Receipt as ReceiptIcon, ShieldCheck } from "lucide-react";
import { CanonicalReceiptData, formatThermalSlip } from "@/lib/receipts/canonical";
import { ReceiptSlip } from "@/components/ui/ReceiptSlip";

export function PublicReceiptClient({
  receipt,
  qrCodeDataUrl,
}: {
  receipt: CanonicalReceiptData;
  qrCodeDataUrl?: string;
}) {
  const [viewMode, setViewMode] = useState<"standard" | "thermal">("standard");
  const [language, setLanguage] = useState<"en" | "ur">("en");

  const handlePrint = () => {
    window.print();
  };

  const isUrdu = language === "ur";

  return (
    <div className="min-h-screen bg-[var(--cream-100)] py-8 px-4 sm:px-6">
      <div className="mx-auto max-w-xl space-y-4">
        {/* Top Control Bar (hidden in print) */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--sky-200)] bg-[var(--cream-50)] p-3.5 shadow-xs print:hidden">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--green-100)] text-[var(--green-700)]">
              <ShieldCheck className="h-4 w-4" />
            </span>
            <span className="text-xs font-semibold text-[var(--slate-800)]">
              {isUrdu ? "تصدیق شدہ رسید" : "Verified Digital Receipt"}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {/* View Mode Toggle */}
            <button
              type="button"
              onClick={() => setViewMode(viewMode === "standard" ? "thermal" : "standard")}
              className="inline-flex items-center gap-1 rounded-xl border border-[var(--sky-200)] bg-white px-2.5 py-1 text-xs font-semibold text-[var(--slate-700)] hover:bg-[var(--sky-50)] transition"
              title="Toggle thermal slip layout"
            >
              <ReceiptIcon className="h-3.5 w-3.5 text-[var(--blue-600)]" />
              <span>{viewMode === "standard" ? "Thermal View" : "Full View"}</span>
            </button>

            {/* Language Toggle */}
            <button
              type="button"
              onClick={() => setLanguage(language === "en" ? "ur" : "en")}
              className="rounded-xl border border-[var(--sky-200)] bg-white px-2.5 py-1 text-xs font-semibold text-[var(--slate-700)] hover:bg-[var(--sky-50)] transition"
            >
              {language === "en" ? "اردو" : "English"}
            </button>

            {/* Print Button */}
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--blue-600)] px-3 py-1 text-xs font-semibold text-white shadow-xs hover:bg-[var(--blue-700)] transition"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>{isUrdu ? "پرنٹ" : "Print"}</span>
            </button>
          </div>
        </div>

        {/* View Mode: Thermal Slip */}
        {viewMode === "thermal" ? (
          <div className="py-4">
            <ReceiptSlip
              shopName={receipt.shop.fullName}
              shopAddress={receipt.shop.address}
              shopPhone={receipt.shop.phone}
              receiptNo={receipt.number}
              date={receipt.issuedAtFormatted}
              customerName={receipt.customer ? receipt.customer.name : "Counter Customer"}
              customerPhone={receipt.customer?.phone || undefined}
              items={receipt.lines.map((l) => ({
                name: l.description,
                qty: l.quantity,
                rate: Number(l.ratePaisa) / 100,
                amount: Number(l.amountPaisa) / 100,
              }))}
              subtotal={Number(receipt.amountPaisa) / 100}
              netTotal={Number(receipt.amountPaisa) / 100}
              previousBalance={receipt.balanceBeforePaisa ? Number(receipt.balanceBeforePaisa) / 100 : 0}
              newBalance={receipt.balanceAfterPaisa ? Number(receipt.balanceAfterPaisa) / 100 : 0}
              paymentMethod={receipt.type === "PAYMENT_RECEIVED" ? "Cash Settlement" : "Udhaar"}
            />
          </div>
        ) : (
          /* View Mode: Full Standard Paper Receipt Card */
          <div className="rounded-2xl border border-[var(--sky-200)] bg-[var(--cream-50)] p-6 sm:p-8 shadow-sm space-y-6 print:border-none print:shadow-none print:p-0">
            {/* Shop Header */}
            <div className="text-center border-b border-[var(--sky-200)] pb-5">
              <div className="text-[11px] font-bold uppercase tracking-widest text-[var(--blue-600)]">
                {isUrdu ? "کے کے جی ایس کھاتہ ڈیجیٹل لیجر" : "KKGS Khata Digital Ledger"}
              </div>
              <h1 className="font-serif text-2xl font-black text-[var(--slate-900)] mt-1">
                {receipt.shop.fullName}
              </h1>
              <p className="text-xs text-[var(--slate-500)] mt-1">
                {receipt.shop.address} • {receipt.shop.phone}
              </p>
            </div>

            {/* Meta Info */}
            <div className="grid grid-cols-2 gap-4 text-xs bg-[var(--sky-50)] rounded-xl p-3.5 border border-[var(--sky-200)]">
              <div>
                <div className="text-[10px] uppercase font-semibold text-[var(--slate-500)] tracking-wider">
                  {isUrdu ? "رسید نمبر" : "Receipt Number"}
                </div>
                <div className="font-mono font-bold text-[var(--blue-600)] mt-0.5">
                  {receipt.number}
                </div>
              </div>
              <div className="text-end">
                <div className="text-[10px] uppercase font-semibold text-[var(--slate-500)] tracking-wider">
                  {isUrdu ? "تاریخ اور وقت" : "Date & Time"}
                </div>
                <div className="font-medium text-[var(--slate-800)] mt-0.5">
                  {receipt.issuedAtFormatted}
                </div>
              </div>
            </div>

            {/* Customer Info */}
            {receipt.customer && (
              <div className="border-b border-[var(--sky-200)] pb-4 text-xs">
                <div className="text-[10px] uppercase font-semibold text-[var(--slate-500)] tracking-wider">
                  {isUrdu ? "گاہک کی تفصیل" : "Customer Details"}
                </div>
                <div className="font-bold text-sm text-[var(--slate-900)] mt-0.5">
                  {receipt.customer.name}
                  {receipt.customer.urduName && (
                    <span className="ms-1 font-serif text-[var(--slate-700)]">
                      ({receipt.customer.urduName})
                    </span>
                  )}
                </div>
                <div className="text-[11px] font-mono text-[var(--slate-600)]">
                  Khata #{receipt.customer.khataNumber}{" "}
                  {receipt.customer.phone ? `• ${receipt.customer.phone}` : ""}
                </div>
              </div>
            )}

            {/* Line Items */}
            <div className="space-y-3">
              <div className="flex justify-between text-[11px] font-semibold uppercase tracking-wider text-[var(--slate-500)] border-b border-[var(--sky-200)] pb-2">
                <span>{isUrdu ? "تفصیل اشیاء" : "Description"}</span>
                <span className="text-end">{isUrdu ? "رقم" : "Amount"}</span>
              </div>

              {receipt.lines.map((line) => (
                <div key={line.id || line.description} className="flex justify-between items-start text-xs">
                  <div>
                    <div className="font-medium text-[var(--slate-900)]">
                      {line.description}
                    </div>
                    <div className="text-[10px] text-[var(--slate-500)]">
                      {line.quantity} {line.unit} @ {line.rateFormatted}
                    </div>
                  </div>
                  <div className="font-mono font-bold text-[var(--slate-900)]">
                    {line.amountFormatted}
                  </div>
                </div>
              ))}
            </div>

            {/* Financial Totals */}
            <div className="border-t border-[var(--sky-200)] pt-4 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-[var(--slate-600)]">
                  {isUrdu ? "کل رقم:" : "Receipt Total:"}
                </span>
                <span className="font-mono font-bold text-sm text-[var(--slate-900)]">
                  {receipt.amountFormatted}
                </span>
              </div>

              {receipt.amountInUrduWords && (
                <div className="text-end text-[11px] font-medium text-[var(--blue-800)] font-serif">
                  {receipt.amountInUrduWords}
                </div>
              )}

              {receipt.balanceBeforeFormatted && (
                <div className="flex justify-between text-[var(--slate-600)]">
                  <span>{isUrdu ? "سابقہ بقایا:" : "Previous Balance:"}</span>
                  <span className="font-mono">{receipt.balanceBeforeFormatted}</span>
                </div>
              )}

              {receipt.balanceAfterFormatted && (
                <div className="flex justify-between rounded-xl bg-[var(--green-50)] p-3 text-xs font-bold text-[var(--slate-900)] border border-[var(--green-200)]">
                  <span className="text-[var(--green-900)]">
                    {isUrdu ? "بقایا ادھار:" : "Net Remaining Balance:"}
                  </span>
                  <span className="font-mono text-sm text-[var(--green-700)]">
                    {receipt.balanceAfterFormatted}
                  </span>
                </div>
              )}
            </div>

            {/* Cryptographic Verification Strip */}
            <div className="border-t border-[var(--sky-200)] pt-4 text-center space-y-2">
              <div className="flex items-center justify-center gap-3">
                <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[var(--green-700)]">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>{isUrdu ? "ڈیجیٹل تصدیق شدہ" : "Cryptographically Tamper-Evident"}</span>
                </div>
                {qrCodeDataUrl && (
                  <img
                    src={qrCodeDataUrl}
                    alt="Receipt Verification QR"
                    className="h-14 w-14 rounded-lg border border-[var(--sky-200)] bg-white p-0.5"
                  />
                )}
              </div>

              <div className="font-mono text-[10px] text-[var(--slate-500)]">
                Code: {receipt.verificationCode}
              </div>
              <div className="font-mono text-[9px] text-[var(--slate-400)] truncate max-w-sm mx-auto">
                Hash: {receipt.contentHash}
              </div>
              <div className="text-[10px] text-[var(--slate-400)] max-w-sm mx-auto pt-1">
                Issued via KKGS Khata Digital Ledger. Zero floating-point calculation error guaranteed.
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
