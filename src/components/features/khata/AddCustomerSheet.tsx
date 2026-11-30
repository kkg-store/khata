"use client";

import React, { useState, useTransition } from "react";
import { X, AlertTriangle, UserCheck, Plus } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { AmountInput } from "@/components/ui/AmountInput";
import { createCustomerAction } from "@/server/actions/customer";
import type { PartySummaryDto } from "@/server/queries/khata";

export interface AddCustomerSheetProps {
  isOpen: boolean;
  onClose: () => void;
  existingCustomers?: PartySummaryDto[];
  onCustomerCreated?: (party: any) => void;
}

export function AddCustomerSheet({
  isOpen,
  onClose,
  existingCustomers = [],
  onCustomerCreated,
}: AddCustomerSheetProps) {
  const [name, setName] = useState("");
  const [urduName, setUrduName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [openingBalancePaisa, setOpeningBalancePaisa] = useState(0);
  const [openingBalanceType, setOpeningBalanceType] = useState<"LENA_HAI" | "DENA_HAI">("LENA_HAI");
  const [creditLimitPaisa, setCreditLimitPaisa] = useState(5000000); // Default Rs 50,000
  const [notes, setNotes] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  // Duplicate detection
  const cleanPhone = phone.replace(/[^0-9]/g, "");
  const duplicateMatch = existingCustomers.find((c) => {
    if (cleanPhone.length >= 7 && c.phone) {
      const existingClean = c.phone.replace(/[^0-9]/g, "");
      if (existingClean.includes(cleanPhone) || cleanPhone.includes(existingClean)) {
        return true;
      }
    }
    if (name.trim().length >= 3 && c.name.toLowerCase() === name.trim().toLowerCase()) {
      return true;
    }
    return false;
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError("Customer name is required (گاہک کا نام ضروری ہے)");
      return;
    }

    setError(null);

    const actualOpeningPaisa =
      openingBalanceType === "DENA_HAI" ? -openingBalancePaisa : openingBalancePaisa;

    startTransition(async () => {
      try {
        const res = await createCustomerAction({
          name: name.trim(),
          urduName: urduName.trim() || undefined,
          phone: phone.trim() || undefined,
          address: address.trim() || undefined,
          openingBalancePaisa: actualOpeningPaisa,
          creditLimitPaisa: creditLimitPaisa > 0 ? creditLimitPaisa : undefined,
          notes: notes.trim() || undefined,
          email: email.trim() || undefined,
          tagIds: [],
        });

        if (res.success) {
          onCustomerCreated?.(res.party);
          onClose();
        }
      } catch (err: any) {
        setError(err?.message || "Failed to create customer");
      }
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-xs transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Sheet Content */}
      <div className="relative z-10 w-full sm:w-[460px] bg-white h-full flex flex-col shadow-2xl border-s border-[var(--line)] animate-in slide-in-from-right duration-200">
        {/* Header */}
        <div className="px-5 py-4 border-b border-[var(--line)] flex items-center justify-between bg-[var(--paper)] shrink-0">
          <div>
            <h2 className="font-display font-bold text-lg text-[var(--kkgs-pine)]">
              Add New Customer / نیا کھاتہ
            </h2>
            <p className="text-xs text-[var(--kkgs-slate)]">
              Register customer for digital ledger & receipts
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

        {/* Scrollable Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 space-y-4">
          {error && (
            <div className="p-3 bg-[var(--danger-bg)] text-[var(--danger)] border border-[var(--danger)]/20 rounded-[8px] text-xs flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Duplicate Warning */}
          {duplicateMatch && (
            <div className="p-3.5 bg-amber-50 border border-amber-300 rounded-[10px] space-y-1.5 text-xs text-amber-900">
              <div className="flex items-center gap-1.5 font-bold">
                <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0" />
                <span>Possible Duplicate Detected!</span>
              </div>
              <p>
                A customer named <strong>{duplicateMatch.name}</strong> (Khata: {duplicateMatch.khataNumber}) with phone <strong>{duplicateMatch.phone || "N/A"}</strong> already exists.
              </p>
              <div className="pt-1 flex gap-2">
                <a
                  href={`/app/khata/${duplicateMatch.id}`}
                  className="px-2.5 py-1 bg-amber-200/70 hover:bg-amber-300 font-semibold rounded-[6px] text-amber-950 inline-block"
                >
                  View Existing Profile
                </a>
              </div>
            </div>
          )}

          {/* Full Name */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[var(--kkgs-pine)]">
              Customer Name / گاہک کا نام *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Muhammad Tariq"
              className="w-full px-3.5 py-2.5 text-xs rounded-[10px] border border-[var(--line-strong)] bg-white outline-none focus:ring-2 focus:ring-[var(--kkgs-slate)] min-h-[44px]"
            />
          </div>

          {/* Urdu Name */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[var(--kkgs-pine)]">
              Urdu Name / نام اردو میں (اختیاری)
            </label>
            <input
              type="text"
              dir="rtl"
              value={urduName}
              onChange={(e) => setUrduName(e.target.value)}
              placeholder="مثال: محمد طارق"
              className="w-full px-3.5 py-2.5 text-xs font-urdu rounded-[10px] border border-[var(--line-strong)] bg-white outline-none focus:ring-2 focus:ring-[var(--kkgs-slate)] min-h-[44px]"
            />
          </div>

          {/* Phone */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[var(--kkgs-pine)]">
              Mobile Phone / فون نمبر
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="0300-1234567"
              className="w-full px-3.5 py-2.5 text-xs rounded-[10px] border border-[var(--line-strong)] bg-white outline-none focus:ring-2 focus:ring-[var(--kkgs-slate)] min-h-[44px]"
            />
          </div>

          {/* Address */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[var(--kkgs-pine)]">
              Address / محلہ یا پتہ
            </label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="e.g. Mohallah Eidgah, Main Bazaar"
              className="w-full px-3.5 py-2.5 text-xs rounded-[10px] border border-[var(--line-strong)] bg-white outline-none focus:ring-2 focus:ring-[var(--kkgs-slate)] min-h-[44px]"
            />
          </div>

          {/* Opening Balance */}
          <div className="space-y-2 pt-1 border-t border-[var(--line)]">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-[var(--kkgs-pine)]">
                Opening Balance / سابقہ بقایا رقم
              </label>
              <div className="flex bg-[var(--muted-bg)] p-0.5 rounded-[6px] text-[11px] font-semibold">
                <button
                  type="button"
                  onClick={() => setOpeningBalanceType("LENA_HAI")}
                  className={`px-2 py-0.5 rounded-[4px] transition ${
                    openingBalanceType === "LENA_HAI"
                      ? "bg-white text-[var(--danger)] shadow-xs"
                      : "text-[var(--kkgs-slate)]"
                  }`}
                >
                  Lena hai (لینا ہے)
                </button>
                <button
                  type="button"
                  onClick={() => setOpeningBalanceType("DENA_HAI")}
                  className={`px-2 py-0.5 rounded-[4px] transition ${
                    openingBalanceType === "DENA_HAI"
                      ? "bg-white text-[var(--success)] shadow-xs"
                      : "text-[var(--kkgs-slate)]"
                  }`}
                >
                  Advance (پیشگی)
                </button>
              </div>
            </div>

            <AmountInput
              valuePaisa={openingBalancePaisa}
              onChangePaisa={setOpeningBalancePaisa}
              label=""
              showUrduWords={true}
            />
          </div>

          {/* Credit Limit */}
          <div className="space-y-1.5 pt-1">
            <AmountInput
              valuePaisa={creditLimitPaisa}
              onChangePaisa={setCreditLimitPaisa}
              label="Credit Limit / ادھار کی حد (روپے)"
              showUrduWords={false}
            />
          </div>

          {/* Notes */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[var(--kkgs-pine)]">
              Notes / خصوصی ہدایات
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Pays weekly on Friday, trusted customer"
              className="w-full px-3.5 py-2 text-xs rounded-[10px] border border-[var(--line-strong)] bg-white outline-none focus:ring-2 focus:ring-[var(--kkgs-slate)]"
            />
          </div>

          {/* Footer Submit */}
          <div className="pt-4 border-t border-[var(--line)] flex items-center gap-3">
            <Button
              type="submit"
              variant="primary"
              size="lg"
              className="flex-1"
              isLoading={isPending}
            >
              Create Khata (کھاتہ بنائیں)
            </Button>
            <Button type="button" variant="ghost" size="lg" onClick={onClose}>
              Cancel
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
