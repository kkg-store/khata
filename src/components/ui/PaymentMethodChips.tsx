"use client";

import React from "react";
import { Banknote, CreditCard, Landmark, BookOpen, Smartphone } from "lucide-react";

export type PaymentMethod = "cash" | "udhaar" | "easypaisa" | "jazzcash" | "bank" | "cheque";

export interface PaymentMethodChipsProps {
  selectedMethod: PaymentMethod;
  onSelect: (method: PaymentMethod) => void;
  allowedMethods?: PaymentMethod[];
  className?: string;
}

const METHODS: { id: PaymentMethod; label: string; urduLabel: string; icon: React.ReactNode }[] = [
  { id: "cash", label: "Cash", urduLabel: "نقد", icon: <Banknote className="h-4 w-4" /> },
  { id: "udhaar", label: "Udhaar", urduLabel: "ادھار", icon: <BookOpen className="h-4 w-4" /> },
  { id: "easypaisa", label: "Easypaisa", urduLabel: "ایزی پیسہ", icon: <Smartphone className="h-4 w-4" /> },
  { id: "jazzcash", label: "JazzCash", urduLabel: "جاز کیش", icon: <Smartphone className="h-4 w-4" /> },
  { id: "bank", label: "Bank Transfer", urduLabel: "بینک", icon: <Landmark className="h-4 w-4" /> },
  { id: "cheque", label: "Cheque", urduLabel: "چیک", icon: <CreditCard className="h-4 w-4" /> },
];

export function PaymentMethodChips({
  selectedMethod,
  onSelect,
  allowedMethods,
  className = "",
}: PaymentMethodChipsProps) {
  const visibleMethods = allowedMethods
    ? METHODS.filter((m) => allowedMethods.includes(m.id))
    : METHODS;

  return (
    <div className={`flex flex-wrap items-center gap-2 ${className}`}>
      {visibleMethods.map((method) => {
        const isSelected = selectedMethod === method.id;
        return (
          <button
            key={method.id}
            type="button"
            onClick={() => onSelect(method.id)}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-[10px] text-xs font-semibold border min-h-[44px] transition-all select-none outline-none focus-visible:ring-2 focus-visible:ring-[var(--kkgs-slate)] ${
              isSelected
                ? "bg-[var(--kkgs-pine)] text-white border-[var(--kkgs-pine)] shadow-sm"
                : "bg-white text-[var(--kkgs-pine)] border-[var(--line-strong)] hover:border-[var(--kkgs-slate)] hover:bg-[var(--paper)]"
            }`}
          >
            <span className={isSelected ? "text-white" : "text-[var(--kkgs-slate)]"}>
              {method.icon}
            </span>
            <span>{method.label}</span>
            <span className="text-[10px] opacity-75 font-urdu font-normal">
              ({method.urduLabel})
            </span>
          </button>
        );
      })}
    </div>
  );
}
