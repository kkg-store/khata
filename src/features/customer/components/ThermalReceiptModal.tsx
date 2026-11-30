"use client";

import { useState } from "react";
import { X, Printer, Mail, Download, CheckCircle2 } from "lucide-react";
import type { CustomerReceiptRecord, CustomerShopInfo } from "../types";
import { getCustomerString } from "../translations";
import { emailCustomerReceiptAction } from "../server/actions";

interface ThermalReceiptModalProps {
  isOpen: boolean;
  onClose: () => void;
  receipt: CustomerReceiptRecord | null;
  shop: CustomerShopInfo;
  customerName?: string;
  lang?: "en" | "ur";
}

export function ThermalReceiptModal({
  isOpen,
  onClose,
  receipt,
  shop,
  customerName,
  lang = "en",
}: ThermalReceiptModalProps) {
  const [emailing, setEmailing] = useState(false);
  const [emailSuccess, setEmailSuccess] = useState(false);

  if (!isOpen || !receipt) return null;

  const handleEmail = async () => {
    try {
      setEmailing(true);
      await emailCustomerReceiptAction(receipt.id);
      setEmailSuccess(true);
      setTimeout(() => setEmailSuccess(false), 4000);
    } catch {
      // Ignored
    } finally {
      setEmailing(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs select-none">
      <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-[var(--line-strong)] text-black font-mono animate-in fade-in zoom-in-95 max-h-[90vh] flex flex-col">
        {/* Modal Top Actions */}
        <div className="flex items-center justify-between border-b border-dashed border-gray-300 pb-3 mb-4 print:hidden">
          <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">Thermal Slip</span>
          <button
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-gray-100 text-gray-500 transition"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Receipt Body */}
        <div className="overflow-y-auto flex-1 space-y-4 text-xs pr-1">
          {/* Header */}
          <div className="text-center space-y-1">
            <h2 className="font-bold text-base tracking-tight uppercase font-sans text-gray-900">{shop.name}</h2>
            <p className="text-[10px] text-gray-600">{shop.fullName}</p>
            <p className="text-[10px] text-gray-600">{shop.address}</p>
            <p className="text-[10px] text-gray-600">Tel: {shop.phone}</p>
            <div className="pt-2 text-[10px] tracking-widest text-gray-400">
              ================================
            </div>
          </div>

          {/* Metadata */}
          <div className="flex justify-between text-[11px] text-gray-700">
            <div>
              <p>Receipt: <strong className="text-gray-900">{receipt.number}</strong></p>
              <p>Customer: {customerName || "Walk-in"}</p>
            </div>
            <div className="text-right">
              <p>{receipt.formattedDate.split(",")[0]}</p>
              <p className="text-[10px] text-gray-500">{receipt.type}</p>
            </div>
          </div>

          <div className="text-[10px] tracking-widest text-gray-400">
            --------------------------------
          </div>

          {/* Line items */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-[10px] font-bold text-gray-600">
              <span>ITEM / QTY</span>
              <span>AMOUNT</span>
            </div>
            {receipt.lines.length > 0 ? (
              receipt.lines.map((l, idx) => (
                <div key={idx} className="flex justify-between text-[11px]">
                  <span>
                    {l.description} x{l.quantity}
                  </span>
                  <span className="font-semibold">{l.amountFormatted}</span>
                </div>
              ))
            ) : (
              <div className="flex justify-between text-[11px]">
                <span>Ledger Transaction Entry</span>
                <span className="font-semibold">{receipt.amountFormatted}</span>
              </div>
            )}
          </div>

          <div className="text-[10px] tracking-widest text-gray-400">
            ================================
          </div>

          {/* Totals */}
          <div className="space-y-1 text-right">
            <div className="flex justify-between font-bold text-sm text-gray-900">
              <span>TOTAL</span>
              <span>{receipt.amountFormatted}</span>
            </div>
            {receipt.balanceBeforeFormatted && (
              <div className="flex justify-between text-[11px] text-gray-500">
                <span>Previous Balance</span>
                <span>{receipt.balanceBeforeFormatted}</span>
              </div>
            )}
            {receipt.balanceAfterFormatted && (
              <div className="flex justify-between text-[11px] text-gray-800 font-semibold">
                <span>Updated Balance</span>
                <span>{receipt.balanceAfterFormatted}</span>
              </div>
            )}
          </div>

          {/* Footer ASCII Barcode simulation */}
          <div className="text-center pt-4 text-[10px] text-gray-500 space-y-1">
            <p>||| | |||| | ||| |||| | ||| |</p>
            <p className="text-[9px] tracking-widest">{receipt.publicToken.slice(0, 16)}</p>
            <p className="font-sans text-[10px] font-medium text-gray-600">Thank you for your business!</p>
          </div>
        </div>

        {/* Modal Bottom Actions */}
        <div className="border-t border-dashed border-gray-300 pt-3 mt-3 flex items-center justify-between gap-2 font-sans print:hidden">
          <button
            onClick={handlePrint}
            className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl border border-gray-300 text-xs font-semibold hover:bg-gray-50 text-gray-700"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>{getCustomerString("print", lang)}</span>
          </button>
          <button
            onClick={handleEmail}
            disabled={emailing || emailSuccess}
            className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-[var(--kkgs-pine)] hover:bg-[var(--kkgs-pine)]/90 text-white text-xs font-semibold shadow-xs"
          >
            {emailSuccess ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Mail className="h-3.5 w-3.5" />}
            <span>
              {emailSuccess
                ? "Sent!"
                : emailing
                ? getCustomerString("loading", lang)
                : getCustomerString("emailReceiptBtn", lang)}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
