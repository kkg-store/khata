"use client";

import Link from "next/link";
import { AsciiArt } from "@/components/art/AsciiArt";
import { sceneMaintenance } from "@/lib/art/ascii";
import { Button } from "@/components/ui/Button";
import { Clock, RefreshCw, ExternalLink } from "lucide-react";

export default function MaintenancePage() {
  return (
    <div className="min-h-[100dvh] flex flex-col items-center justify-center p-6 bg-[var(--paper)] text-[var(--text-strong)] font-ui selection:bg-[var(--accent-soft)] selection:text-[var(--kkgs-pine)]">
      <div className="max-w-md w-full rounded-3xl border border-[var(--line)] bg-[var(--card)] p-6 sm:p-8 text-center space-y-6 shadow-xl animate-in fade-in duration-200">
        {/* ASCII Shutter Down */}
        <div className="p-4 rounded-2xl bg-[var(--muted-bg)] border border-[var(--line)] flex items-center justify-center overflow-x-auto text-[var(--kkgs-pine)]">
          <AsciiArt scene={sceneMaintenance} label="Maintenance — Store roller shutter down" />
        </div>

        {/* Title and Message */}
        <div className="space-y-2">
          <h1 className="font-display text-2xl font-bold tracking-tight text-[var(--text-strong)]">
            Store under maintenance / دکان کی مرمت
          </h1>
          <p dir="rtl" className="font-urdu-ui text-base text-[var(--text-muted)]">
            سسٹم کی ضروری بہتری کے لیے دکان کا شٹر عارضی طور پر بند ہے۔
          </p>
          <p className="text-xs text-[var(--text-muted)] leading-relaxed">
            KKGS Khata is undergoing scheduled maintenance to upgrade security and database performance. No transaction data has been affected.
          </p>
        </div>

        {/* Expected return timer chip */}
        <div className="p-3 rounded-2xl bg-[var(--warning-bg)] border border-[var(--warning)]/30 flex items-center justify-center gap-2 text-xs font-semibold text-[var(--warning)]">
          <Clock className="h-4 w-4" />
          <span>Expected Return: ~15 minutes (ایشیا/کراچی)</span>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <Button
            variant="primary"
            size="md"
            onClick={() => window.location.reload()}
            className="w-full sm:w-auto"
            leftIcon={<RefreshCw className="h-4 w-4" />}
          >
            Check status / دوبارہ جانچیں
          </Button>

          <Link href="/privacy" className="w-full sm:w-auto">
            <Button
              variant="secondary"
              size="md"
              className="w-full"
              rightIcon={<ExternalLink className="h-3.5 w-3.5" />}
            >
              System Notices
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
