"use client";

import React, { useState } from "react";
import { Eye, EyeOff, ShieldCheck } from "lucide-react";
import { ReasonDialog } from "./ReasonDialog";
import { revealUserPiiAction } from "@/app/actions/admin";

export interface MaskedCellProps {
  userId: string;
  maskedValue: string;
  type: "email" | "phone";
  className?: string;
}

export function MaskedCell({
  userId,
  maskedValue,
  type,
  className = "",
}: MaskedCellProps) {
  const [unmasked, setUnmasked] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleReveal = async (reason: string) => {
    setLoading(true);
    try {
      const res = await revealUserPiiAction({ userId, reason });
      if (type === "email") {
        setUnmasked(res.unmaskedEmail);
      } else {
        setUnmasked(res.unmaskedPhone);
      }
    } finally {
      setLoading(false);
    }
  };

  if (unmasked) {
    return (
      <span className={`inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-[var(--kkgs-pine)] bg-[var(--kkgs-pine)]/10 px-2 py-0.5 rounded-md border border-[var(--kkgs-pine)]/20 ${className}`}>
        <ShieldCheck className="h-3 w-3" />
        <span>{unmasked}</span>
      </span>
    );
  }

  return (
    <>
      <div className={`inline-flex items-center gap-1.5 ${className}`}>
        <span className="font-mono text-xs text-[var(--text-strong)]">
          {maskedValue}
        </span>
        <button
          type="button"
          onClick={() => setDialogOpen(true)}
          className="p-1 rounded-md text-[var(--text-muted)] hover:text-[var(--kkgs-pine)] hover:bg-[var(--muted-bg)] transition"
          title={`Reveal confidential ${type} (Logged to audit ledger)`}
          aria-label={`Reveal confidential ${type}`}
        >
          <Eye className="h-3.5 w-3.5" />
        </button>
      </div>

      <ReasonDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        title={`Reveal Confidential Customer ${type.toUpperCase()}`}
        titleUrdu="پوشیدہ معلومات ظاہر کریں"
        description={`Unmasking customer ${type} is restricted under privacy compliance. You must provide a valid administrative reason to unmask this record.`}
        descriptionUrdu="یہ عمل آڈٹ لاگ میں محفوظ کیا جائے گا تاکہ رازداری کے قواعد کی تعمیل ہو سکے۔"
        confirmLabel="Reveal & Log to Audit"
        confirmLabelUrdu="ظاہر کریں"
        variant="primary"
        isLoading={loading}
        onConfirm={handleReveal}
      />
    </>
  );
}
