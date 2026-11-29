"use client";

import { CheckCircle2, Download, Printer, ShieldCheck } from "lucide-react";

export function PublicReceiptClient({
  receipt,
}: {
  receipt: any;
}) {
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-[var(--cream-100)] py-8 px-4 sm:px-6">
      <div className="mx-auto max-w-xl space-y-4">
        {/* Top Control Bar (hidden in print) */}
        <div className="flex items-center justify-between print:hidden">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--green-100)] text-[var(--green-700)]">
              <ShieldCheck className="h-4 w-4" />
            </span>
            <span className="text-xs font-semibold text-[var(--slate-700)]">
              Verified Digital Receipt
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--sky-200)] bg-[var(--cream-50)] px-3 py-1.5 text-xs font-semibold text-[var(--slate-800)] shadow-xs hover:bg-[var(--sky-100)] transition"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>Print</span>
            </button>
          </div>
        </div>

        {/* Paper Receipt Card */}
        <div className="rounded-2xl border border-[var(--sky-200)] bg-[var(--cream-50)] p-6 sm:p-8 shadow-sm space-y-6 print:border-none print:shadow-none print:p-0">
          {/* Shop Header */}
          <div className="text-center border-b border-[var(--sky-200)] pb-5">
            <div className="text-[11px] font-bold uppercase tracking-widest text-[var(--blue-600)]">
              KKGS Khata Digital Ledger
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
                Receipt Number
              </div>
              <div className="font-mono font-bold text-[var(--blue-600)] mt-0.5">
                {receipt.number}
              </div>
            </div>
            <div className="text-end">
              <div className="text-[10px] uppercase font-semibold text-[var(--slate-500)] tracking-wider">
                Date & Time
              </div>
              <div className="font-medium text-[var(--slate-800)] mt-0.5">
                {new Date(receipt.issuedAt).toLocaleString("en-PK", {
                  timeZone: "Asia/Karachi",
                  dateStyle: "medium",
                  timeStyle: "short",
                })}
              </div>
            </div>
          </div>

          {/* Customer Info */}
          {receipt.party && (
            <div className="border-b border-[var(--sky-200)] pb-4 text-xs">
              <div className="text-[10px] uppercase font-semibold text-[var(--slate-500)] tracking-wider">
                Customer Details
              </div>
              <div className="font-bold text-sm text-[var(--slate-900)] mt-0.5">
                {receipt.party.name}
              </div>
              <div className="text-[11px] font-mono text-[var(--slate-600)]">
                Khata #{receipt.party.khataNumber} {receipt.party.phone ? `• ${receipt.party.phone}` : ""}
              </div>
            </div>
          )}

          {/* Line Items */}
          <div className="space-y-3">
            <div className="flex justify-between text-[11px] font-semibold uppercase tracking-wider text-[var(--slate-500)] border-b border-[var(--sky-200)] pb-2">
              <span>Description</span>
              <span className="text-end">Amount</span>
            </div>

            {receipt.lines.map((line: any) => (
              <div key={line.id} className="flex justify-between items-start text-xs">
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
              <span className="text-[var(--slate-600)]">Receipt Total:</span>
              <span className="font-mono font-bold text-sm text-[var(--slate-900)]">
                {receipt.amountFormatted}
              </span>
            </div>

            {receipt.balanceBeforeFormatted && (
              <div className="flex justify-between text-[var(--slate-600)]">
                <span>Previous Balance:</span>
                <span className="font-mono">{receipt.balanceBeforeFormatted}</span>
              </div>
            )}

            {receipt.balanceAfterFormatted && (
              <div className="flex justify-between rounded-xl bg-[var(--sky-100)] p-3 text-xs font-bold text-[var(--slate-900)] border border-[var(--sky-200)]">
                <span>Net Remaining Balance:</span>
                <span className="font-mono text-sm text-[var(--green-700)]">
                  {receipt.balanceAfterFormatted}
                </span>
              </div>
            )}
          </div>

          {/* Verification Footer */}
          <div className="border-t border-[var(--sky-200)] pt-4 text-center space-y-1">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[var(--green-700)]">
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>Cryptographically Tamper-Evident</span>
            </div>
            <div className="font-mono text-[10px] text-[var(--slate-400)]">
              Code: {receipt.verificationCode}
            </div>
            <div className="text-[10px] text-[var(--slate-400)] max-w-sm mx-auto pt-1">
              Issued via KKGS Khata Digital Ledger. Mathematical precision guaranteed.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
