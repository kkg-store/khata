"use client";

import { motion, AnimatePresence } from "motion/react";
import { Printer, Share2, X, Check, Copy } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

interface ReceiptItem {
  name: string;
  qty: number;
  pricePkr: string;
}

interface ReceiptTearModalProps {
  isOpen: boolean;
  onClose: () => void;
  shopName?: string;
  shopPhone?: string;
  receiptNumber?: string;
  customerName?: string;
  dateStr?: string;
  items?: ReceiptItem[];
  totalPkr?: string;
  receivedPkr?: string;
  changePkr?: string;
}

export function ReceiptTearModal({
  isOpen,
  onClose,
  shopName = "Kamran Karyana General Store",
  shopPhone = "+92-300-1234567",
  receiptNumber = "KKGS-TX-84920",
  customerName = "Walk-in Customer",
  dateStr = new Date().toLocaleString("en-PK"),
  items = [
    { name: "Dal Chana (Special)", qty: 2, pricePkr: "Rs 640" },
    { name: "Cooking Oil 1L Pouch", qty: 1, pricePkr: "Rs 520" },
    { name: "Tapal Danedar Tea 400g", qty: 1, pricePkr: "Rs 780" },
    { name: "Sugar / Cheeni 2kg", qty: 2, pricePkr: "Rs 310" },
  ],
  totalPkr = "Rs 2,250.00",
  receivedPkr = "Rs 2,500.00",
  changePkr = "Rs 250.00",
}: ReceiptTearModalProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    const text = `*${shopName}*\nSlip: ${receiptNumber}\nDate: ${dateStr}\nCustomer: ${customerName}\nTotal: ${totalPkr}\nThank you for shopping!`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    toast.success("Receipt text copied to clipboard!");
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0"
          />

          <motion.div
            initial={{ scale: 0.94, opacity: 0, y: -20 }}
            animate={{
              scale: 1,
              opacity: 1,
              y: 0,
              transition: { type: "spring", stiffness: 350, damping: 28 },
            }}
            exit={{ scale: 0.94, opacity: 0, y: 15 }}
            className="relative z-10 w-full max-w-sm flex flex-col items-center"
          >
            {/* Thermal Printer Slot Header */}
            <div className="w-64 h-3 rounded-t-lg bg-[var(--slate-800)] border border-b-0 border-[var(--slate-900)] shadow-inner relative flex justify-center">
              <div className="w-48 h-1 rounded-full bg-black/60 mt-0.5" />
            </div>

            {/* Rolling Receipt Paper */}
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{
                height: "auto",
                opacity: 1,
                transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
              }}
              className="w-full bg-[#FFFDF7] text-[#1F3550] shadow-2xl rounded-b-xs border-x border-t border-[var(--sky-200)] p-5 space-y-4 font-mono text-xs select-none"
            >
              {/* Receipt Header */}
              <div className="text-center space-y-1 border-b border-dashed border-[var(--sky-300)] pb-3">
                <div className="font-serif font-black text-sm tracking-tight text-[var(--slate-900)]">
                  {shopName}
                </div>
                <div className="text-[10px] text-[var(--slate-500)]">{shopPhone}</div>
                <div className="text-[10px] text-[var(--slate-500)]">Retail Cash & Udhaar Khata</div>
              </div>

              {/* Meta details */}
              <div className="text-[11px] space-y-0.5 border-b border-dashed border-[var(--sky-300)] pb-2 text-[var(--slate-700)]">
                <div className="flex justify-between">
                  <span>Slip No:</span>
                  <span className="font-bold">{receiptNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span>Date:</span>
                  <span>{dateStr}</span>
                </div>
                <div className="flex justify-between">
                  <span>Customer:</span>
                  <span className="font-bold">{customerName}</span>
                </div>
              </div>

              {/* Items Table */}
              <div className="space-y-1.5 border-b border-dashed border-[var(--sky-300)] pb-3">
                <div className="flex justify-between text-[10px] font-bold text-[var(--slate-500)] uppercase">
                  <span>Item</span>
                  <span>Qty × Price</span>
                </div>
                {items.map((it, idx) => (
                  <div key={idx} className="flex justify-between text-[11px]">
                    <span className="truncate max-w-[170px]">{it.name}</span>
                    <span className="tabular-nums font-semibold">{it.qty} × {it.pricePkr}</span>
                  </div>
                ))}
              </div>

              {/* Totals */}
              <div className="space-y-1 text-xs">
                <div className="flex justify-between font-bold text-sm text-[var(--slate-900)] pt-1">
                  <span>TOTAL:</span>
                  <span className="tabular-nums">{totalPkr}</span>
                </div>
                <div className="flex justify-between text-[11px] text-[var(--slate-700)]">
                  <span>Cash Paid:</span>
                  <span className="tabular-nums">{receivedPkr}</span>
                </div>
                <div className="flex justify-between text-[11px] text-[var(--green-700)] font-bold">
                  <span>Change Due:</span>
                  <span className="tabular-nums">{changePkr}</span>
                </div>
              </div>

              {/* Barcode Mockup */}
              <div className="pt-2 flex flex-col items-center justify-center space-y-1">
                <div className="h-9 w-44 flex items-center justify-between px-1 bg-black/5 rounded-xs">
                  {Array.from({ length: 34 }).map((_, i) => (
                    <div
                      key={i}
                      className="bg-[#1F3550]"
                      style={{
                        width: i % 3 === 0 ? "3px" : i % 2 === 0 ? "2px" : "1px",
                        height: i % 5 === 0 ? "80%" : "100%",
                      }}
                    />
                  ))}
                </div>
                <div className="text-[9px] text-[var(--slate-500)] tracking-widest font-mono">
                  *{receiptNumber}*
                </div>
                <div className="text-[9px] text-center text-[var(--slate-500)] pt-1">
                  Thank you for visiting! • سافٹ ویئر کاپی
                </div>
              </div>
            </motion.div>

            {/* Perforated Jagged Bottom Edge */}
            <div className="w-full h-3 overflow-hidden flex -mt-0.5">
              {Array.from({ length: 32 }).map((_, i) => (
                <div
                  key={i}
                  className="w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-t-[8px] border-t-[#FFFDF7]"
                />
              ))}
            </div>

            {/* Actions Bar */}
            <div className="mt-4 flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopy}
                className="ledger-btn-secondary min-h-[40px] px-3.5 text-xs flex items-center gap-1.5 shadow-sm active:scale-95 transition"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-[var(--green-700)]" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copied ? "Copied" : "Copy Slip"}</span>
              </button>
              <button
                type="button"
                onClick={handlePrint}
                className="ledger-btn-primary min-h-[40px] px-4 text-xs flex items-center gap-1.5 shadow-sm active:scale-95 transition"
              >
                <Printer className="h-3.5 w-3.5" />
                <span>Print Slip</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                className="min-h-[40px] min-w-[40px] rounded-xl border border-[var(--sky-200)] bg-[var(--cream-50)] flex items-center justify-center text-[var(--slate-800)] hover:bg-[var(--sky-100)] active:scale-95 transition"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
