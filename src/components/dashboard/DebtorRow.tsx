"use client";

import Link from "next/link";
import { Phone, MessageCircle, PlusCircle, FileText, CheckCircle2 } from "lucide-react";
import type { DebtorItem } from "@/lib/ledger/dashboard-selector";

interface DebtorRowProps {
  debtor: DebtorItem;
  onAddPayment?: (debtor: DebtorItem) => void;
  lang?: string;
}

export function DebtorRow({
  debtor,
  onAddPayment,
  lang = "en",
}: DebtorRowProps) {
  const isUrdu = lang === "ur";
  const overdueDays = debtor.overdueDays;

  // Overdue chip color: amber for 1-30, rose for 31+
  const isSevere = overdueDays > 30;
  const chipBg = isSevere ? "bg-[var(--rose-100)]" : "bg-[var(--amber-100)]";
  const chipText = isSevere ? "text-[var(--rose-600)]" : "text-[var(--amber-700)]";

  const handleWhatsApp = () => {
    const phone = debtor.phone ? debtor.phone.replace(/\D/g, "") : "";
    const cleanPhone = phone.startsWith("0") ? "92" + phone.slice(1) : phone;
    const msg = `Assalam o Alaikum ${debtor.name}, your outstanding udhaar balance at Kamran Karyana General Store is ${debtor.balanceFormatted}. Please arrange payment at your earliest convenience. Thank you!`;
    window.open(`https://wa.me/${cleanPhone}?text=${encodeURIComponent(msg)}`, "_blank");
  };

  return (
    <div className="min-h-[56px] p-3 rounded-xl border border-[var(--sky-200)] bg-[var(--cream-50)] hover:bg-[var(--sky-50)] transition flex flex-col sm:flex-row sm:items-center justify-between gap-3 group">
      {/* Customer Avatar & Name & Chip */}
      <div className="flex items-center gap-3 min-w-0">
        <div className="h-10 w-10 rounded-xl bg-[var(--sky-100)] border border-[var(--sky-200)] text-[var(--blue-700)] flex items-center justify-center font-bold font-mono text-xs shrink-0 shadow-xs">
          {debtor.initials}
        </div>

        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <Link
              href={`/parties/${debtor.id}`}
              className="font-bold text-sm text-[var(--slate-900)] hover:text-[var(--blue-600)] truncate transition"
            >
              {debtor.name}
            </Link>
            <span className="font-mono text-[10px] text-[var(--slate-500)] bg-[var(--sky-100)] px-1.5 py-0.5 rounded">
              {debtor.khataNumber}
            </span>
          </div>

          <div className="flex items-center gap-2 mt-0.5">
            {overdueDays > 0 ? (
              <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold ${chipBg} ${chipText}`}>
                {isUrdu ? `${overdueDays} دن زائد المیعاد` : `Overdue ${overdueDays}d`}
              </span>
            ) : (
              <span className="text-[11px] text-[var(--slate-500)]">Due this cycle</span>
            )}
            {debtor.phone && (
              <span className="text-[11px] text-[var(--slate-500)] font-mono hidden sm:inline">
                {debtor.phone}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Balance & Actions */}
      <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
        <div className="text-end">
          <div className="font-bold text-sm sm:text-base font-mono tabular-nums text-[var(--slate-900)]">
            {debtor.balanceFormatted}
          </div>
        </div>

        {/* Action Buttons: Visible on mobile, sliding in on desktop hover */}
        <div className="flex items-center gap-1 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity duration-200">
          {/* Call */}
          {debtor.phone && (
            <a
              href={`tel:${debtor.phone}`}
              title="Call customer"
              className="h-8 w-8 rounded-lg border border-[var(--sky-200)] bg-[var(--cream-100)] hover:bg-[var(--sky-100)] text-[var(--slate-700)] flex items-center justify-center transition"
            >
              <Phone className="h-3.5 w-3.5" />
            </a>
          )}

          {/* WhatsApp */}
          <button
            type="button"
            onClick={handleWhatsApp}
            title="WhatsApp reminder"
            className="h-8 w-8 rounded-lg border border-[var(--sky-200)] bg-[var(--cream-100)] hover:bg-[var(--green-100)] text-[var(--green-700)] flex items-center justify-center transition"
          >
            <MessageCircle className="h-3.5 w-3.5" />
          </button>

          {/* Add Payment */}
          <button
            type="button"
            onClick={() => onAddPayment && onAddPayment(debtor)}
            title="Record payment"
            className="h-8 w-8 rounded-lg border border-[var(--sky-200)] bg-[var(--cream-100)] hover:bg-[var(--sky-100)] text-[var(--blue-600)] flex items-center justify-center transition"
          >
            <PlusCircle className="h-3.5 w-3.5" />
          </button>

          {/* Statement */}
          <Link
            href={`/parties/${debtor.id}`}
            title="View statement"
            className="h-8 w-8 rounded-lg border border-[var(--sky-200)] bg-[var(--cream-100)] hover:bg-[var(--sky-100)] text-[var(--slate-700)] flex items-center justify-center transition"
          >
            <FileText className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
