"use client";

import React from "react";
import { dividers } from "@/lib/art/ascii";

export interface ReceiptItem {
  name: string;
  qty: number;
  rate: number; // In rupees
  amount: number; // In rupees
}

export interface ReceiptSlipProps {
  shopName?: string;
  shopAddress?: string;
  shopPhone?: string;
  receiptNo: string;
  date: string;
  customerName: string;
  customerPhone?: string;
  items: ReceiptItem[];
  subtotal: number;
  discount?: number;
  netTotal: number;
  previousBalance: number;
  newBalance: number;
  paymentMethod?: string;
  className?: string;
}

export function ReceiptSlip({
  shopName = "Kamran Karyana Store",
  shopAddress = "Main Bazaar, Mandi Bahauddin",
  shopPhone = "0300-1234567",
  receiptNo,
  date,
  customerName,
  customerPhone,
  items,
  subtotal,
  discount = 0,
  netTotal,
  previousBalance,
  newBalance,
  paymentMethod = "Udhaar",
  className = "",
}: ReceiptSlipProps) {
  return (
    <div
      className={`receipt-slip font-mono text-xs bg-white text-[var(--kkgs-pine)] max-w-sm mx-auto p-4 sm:p-6 border border-dashed border-[var(--line-strong)] shadow-sm rounded-[4px] select-none ${className}`}
      style={{ fontFamily: "var(--font-mono), monospace" }}
    >
      {/* Dashed Top Edge Decorative */}
      <div className="text-center text-[var(--kkgs-stone)] overflow-hidden text-[10px] tracking-widest pb-2">
        {dividers.dash}
      </div>

      {/* Shop Header */}
      <div className="text-center space-y-0.5 pb-3 border-b border-[var(--line)]">
        <h4 className="font-bold text-sm uppercase tracking-wider">{shopName}</h4>
        <p className="text-[11px] text-[var(--kkgs-slate)]">{shopAddress}</p>
        <p className="text-[11px] text-[var(--kkgs-slate)]">Tel: {shopPhone}</p>
      </div>

      {/* Meta Information */}
      <div className="py-2.5 space-y-1 text-[11px] border-b border-[var(--line)]">
        <div className="flex justify-between">
          <span className="text-[var(--kkgs-slate)]">Receipt #:</span>
          <span className="font-bold">{receiptNo}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-[var(--kkgs-slate)]">Date:</span>
          <span>{date}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-[var(--kkgs-slate)]">Customer:</span>
          <span className="font-semibold">{customerName}</span>
        </div>
        {customerPhone && (
          <div className="flex justify-between">
            <span className="text-[var(--kkgs-slate)]">Phone:</span>
            <span>{customerPhone}</span>
          </div>
        )}
      </div>

      {/* Itemized Table */}
      <div className="py-2.5 border-b border-[var(--line)] space-y-1.5">
        <div className="flex justify-between font-bold text-[11px] pb-1 border-b border-dashed border-[var(--line)] text-[var(--kkgs-slate)]">
          <span className="w-1/2">Item</span>
          <span className="w-1/4 text-center">Qty x Rate</span>
          <span className="w-1/4 text-end">Amount</span>
        </div>

        {items.map((item, idx) => (
          <div key={idx} className="flex justify-between text-[11px]">
            <span className="w-1/2 truncate font-medium">{item.name}</span>
            <span className="w-1/4 text-center tabular-nums text-[var(--kkgs-slate)]">
              {item.qty} x {item.rate}
            </span>
            <span className="w-1/4 text-end tabular-nums font-semibold">
              Rs {item.amount.toLocaleString("en-PK")}
            </span>
          </div>
        ))}
      </div>

      {/* Financial Totals */}
      <div className="py-2.5 space-y-1 text-[11px] border-b border-[var(--line)]">
        <div className="flex justify-between">
          <span>Subtotal:</span>
          <span className="tabular-nums">Rs {subtotal.toLocaleString("en-PK")}</span>
        </div>
        {discount > 0 && (
          <div className="flex justify-between text-[var(--danger)]">
            <span>Discount:</span>
            <span className="tabular-nums">- Rs {discount.toLocaleString("en-PK")}</span>
          </div>
        )}
        <div className="flex justify-between font-bold text-xs pt-1 border-t border-[var(--line)]">
          <span>Bill Total:</span>
          <span className="tabular-nums">Rs {netTotal.toLocaleString("en-PK")}</span>
        </div>
        <div className="flex justify-between text-[var(--kkgs-slate)]">
          <span>Payment Mode:</span>
          <span className="font-semibold uppercase">{paymentMethod}</span>
        </div>
      </div>

      {/* Khata Balance Ledger Statement */}
      <div className="py-2.5 space-y-1 text-[11px] bg-[var(--paper)] p-2 rounded mt-2">
        <div className="flex justify-between text-[var(--kkgs-slate)]">
          <span>Previous Balance:</span>
          <span className="tabular-nums">Rs {previousBalance.toLocaleString("en-PK")}</span>
        </div>
        <div className="flex justify-between font-bold text-[var(--kkgs-pine)] border-t border-[var(--line)] pt-1">
          <span>Total Balance Due:</span>
          <span className="tabular-nums">Rs {newBalance.toLocaleString("en-PK")}</span>
        </div>
      </div>

      {/* Receipt Footer */}
      <div className="text-center pt-4 space-y-1 text-[10px] text-[var(--kkgs-stone)]">
        <p>Thank you for shopping with us!</p>
        <p>KKGS Khata Digital Ledger Verification</p>
        <div className="overflow-hidden tracking-widest pt-2">
          {dividers.dash}
        </div>
      </div>
    </div>
  );
}
