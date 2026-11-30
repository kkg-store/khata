"use client";

import React, { useState } from "react";
import { Dialog } from "@/components/ui/Dialog";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { ShieldAlert, AlertTriangle } from "lucide-react";

export interface ReasonDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  titleUrdu?: string;
  description: string;
  descriptionUrdu?: string;
  confirmLabel?: string;
  confirmLabelUrdu?: string;
  variant?: "destructive" | "primary";
  isLoading?: boolean;
  onConfirm: (reason: string) => Promise<void> | void;
}

export function ReasonDialog({
  open,
  onOpenChange,
  title,
  titleUrdu,
  description,
  descriptionUrdu,
  confirmLabel = "Confirm Action",
  confirmLabelUrdu = "تصدیق کریں",
  variant = "destructive",
  isLoading = false,
  onConfirm,
}: ReasonDialogProps) {
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);

  const isValid = reason.trim().length >= 10;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid) {
      setError("Administrative reason must be at least 10 characters long.");
      return;
    }
    setError(null);
    try {
      await onConfirm(reason.trim());
      setReason("");
      onOpenChange(false);
    } catch (err: any) {
      setError(err?.message || "Failed to execute administrative action");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex items-start gap-3">
          <div
            className={`h-10 w-10 rounded-xl flex items-center justify-center shrink-0 border ${
              variant === "destructive"
                ? "bg-[var(--danger-bg)] text-[var(--danger)] border-[var(--danger)]/30"
                : "bg-[var(--kkgs-pine)]/10 text-[var(--kkgs-pine)] border-[var(--kkgs-pine)]/20"
            }`}
          >
            {variant === "destructive" ? (
              <AlertTriangle className="h-5 w-5" />
            ) : (
              <ShieldAlert className="h-5 w-5" />
            )}
          </div>
          <div>
            <h3 className="text-base font-bold text-[var(--text-strong)] flex items-center gap-2 flex-wrap">
              <span>{title}</span>
              {titleUrdu && (
                <span className="text-xs font-urdu text-[var(--kkgs-pine)]">
                  ({titleUrdu})
                </span>
              )}
            </h3>
            <p className="text-xs text-[var(--text-muted)] mt-1 leading-relaxed">
              {description}
            </p>
            {descriptionUrdu && (
              <p className="text-xs font-urdu text-[var(--text-muted)] mt-0.5 opacity-90">
                {descriptionUrdu}
              </p>
            )}
          </div>
        </div>

        <div className="bg-[var(--paper)] border border-[var(--line)] rounded-xl p-3.5 space-y-2">
          <label
            htmlFor="admin-reason-input"
            className="block text-xs font-semibold text-[var(--text-strong)]"
          >
            Administrative Justification (Mandatory / لازمی وجہ) *
          </label>
          <p className="text-[11px] text-[var(--text-muted)]">
            This action will be permanently recorded in the immutable SHA-256 audit ledger with your credentials.
          </p>
          <textarea
            id="admin-reason-input"
            rows={3}
            value={reason}
            onChange={(e) => {
              setReason(e.target.value);
              if (error && e.target.value.trim().length >= 10) setError(null);
            }}
            placeholder="e.g., Customer requested verification via phone ticket #402, authorized by manager"
            className="w-full text-xs rounded-lg border border-[var(--line)] bg-white p-2.5 text-[var(--text-strong)] focus:outline-none focus:ring-2 focus:ring-[var(--kkgs-pine)]"
            required
          />
          <div className="flex justify-between items-center text-[11px]">
            <span
              className={
                reason.trim().length < 10
                  ? "text-[var(--warning)] font-medium"
                  : "text-[var(--success)] font-medium"
              }
            >
              {reason.trim().length}/10 min characters
            </span>
            {error && <span className="text-[var(--danger)]">{error}</span>}
          </div>
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-2">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => onOpenChange(false)}
            disabled={isLoading}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant={variant === "destructive" ? "destructive" : "primary"}
            size="sm"
            disabled={!isValid || isLoading}
            isLoading={isLoading}
          >
            <span>{confirmLabel}</span>
            {confirmLabelUrdu && (
              <span className="ms-1.5 font-urdu text-[11px]">
                ({confirmLabelUrdu})
              </span>
            )}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
