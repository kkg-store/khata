"use client";

import { useState } from "react";
import { X, AlertTriangle, Send } from "lucide-react";
import { getCustomerString } from "../translations";
import { disputeCustomerEntryAction } from "../server/actions";

interface DisputeEntryModalProps {
  isOpen: boolean;
  onClose: () => void;
  entry: {
    id: string;
    itemNote: string;
    amountFormatted: string;
    formattedDate: string;
  } | null;
  lang?: "en" | "ur";
}

export function DisputeEntryModal({ isOpen, onClose, entry, lang = "en" }: DisputeEntryModalProps) {
  const [selectedReason, setSelectedReason] = useState("");
  const [customReason, setCustomReason] = useState("");
  const [photoUrl, setPhotoUrl] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen || !entry) return null;

  const reasons = [
    getCustomerString("disputeReason1", lang),
    getCustomerString("disputeReason2", lang),
    getCustomerString("disputeReason3", lang),
    getCustomerString("disputeReason4", lang),
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const finalReason = selectedReason === reasons[3] ? customReason : selectedReason || customReason;
    if (!finalReason.trim()) {
      setErrorMsg(lang === "ur" ? "براہ کرم اعتراض کی وجہ منتخب یا درج فرمائیں۔" : "Please select or enter a dispute reason");
      return;
    }

    try {
      setIsSubmitting(true);
      setErrorMsg(null);
      await disputeCustomerEntryAction({
        transactionId: entry.id,
        disputeReason: finalReason,
        photoUrl: photoUrl.trim() || undefined,
      });
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to submit dispute");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs select-none">
      <div className="bg-[var(--card)] border border-[var(--line)] rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-xl animate-in fade-in zoom-in-95">
        <div className="flex items-center justify-between border-b border-[var(--line)] pb-4 mb-4">
          <div className="flex items-center gap-2 text-[var(--danger)]">
            <AlertTriangle className="h-5 w-5" />
            <h3 className="font-display font-bold text-lg text-[var(--text-strong)]">
              {getCustomerString("disputeModalTitle", lang)}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl hover:bg-[var(--muted-bg)] text-[var(--text-muted)] transition"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Entry Summary */}
        <div className="bg-[var(--paper)] p-3.5 rounded-2xl border border-[var(--line)] mb-4 text-xs sm:text-sm">
          <div className="flex justify-between font-semibold text-[var(--text-strong)]">
            <span>{entry.itemNote}</span>
            <span className="text-[var(--danger)]">{entry.amountFormatted}</span>
          </div>
          <p className="text-[11px] text-[var(--text-muted)] mt-1">{entry.formattedDate}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[var(--text-strong)] mb-2">
              {getCustomerString("disputeReasonPlaceholder", lang)}
            </label>
            <div className="space-y-2">
              {reasons.map((r) => (
                <label
                  key={r}
                  className={`flex items-center gap-3 p-3 rounded-xl border text-xs sm:text-sm cursor-pointer transition ${
                    selectedReason === r
                      ? "border-[var(--kkgs-pine)] bg-[var(--accent-soft)]/40 font-semibold"
                      : "border-[var(--line)] hover:bg-[var(--muted-bg)]"
                  }`}
                >
                  <input
                    type="radio"
                    name="disputeReason"
                    value={r}
                    checked={selectedReason === r}
                    onChange={(e) => setSelectedReason(e.target.value)}
                    className="accent-[var(--kkgs-pine)]"
                  />
                  <span>{r}</span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[var(--text-strong)] mb-1">
              {getCustomerString("disputePhotoLabel", lang)}
            </label>
            <input
              type="url"
              placeholder={getCustomerString("disputePhotoPlaceholder", lang)}
              value={photoUrl}
              onChange={(e) => setPhotoUrl(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--line)] bg-[var(--paper)] text-xs text-[var(--text-strong)] focus:outline-hidden focus:border-[var(--kkgs-pine)]"
            />
          </div>

          {errorMsg && (
            <p className="text-xs text-[var(--danger)] font-medium">{errorMsg}</p>
          )}

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2.5 rounded-xl border border-[var(--line)] text-xs font-semibold hover:bg-[var(--muted-bg)]"
            >
              {getCustomerString("cancel", lang)}
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[var(--danger)] hover:bg-[var(--danger)]/90 text-white text-xs font-semibold shadow-xs"
            >
              <Send className="h-3.5 w-3.5" />
              <span>{isSubmitting ? getCustomerString("loading", lang) : getCustomerString("disputeSubmitBtn", lang)}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
