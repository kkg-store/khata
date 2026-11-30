"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AsciiArt } from "@/components/art/AsciiArt";
import { scene500 } from "@/lib/art/ascii";
import { Button } from "@/components/ui/Button";
import { RefreshCw, Headphones, House } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("KKGS Runtime Exception:", error);
  }, [error]);

  return (
    <div className="min-h-[100dvh] flex flex-col items-center justify-center p-6 bg-[var(--paper)] text-[var(--text-strong)] font-ui selection:bg-[var(--accent-soft)] selection:text-[var(--kkgs-pine)]">
      <div className="max-w-md w-full rounded-3xl border border-[var(--line)] bg-[var(--card)] p-6 sm:p-8 text-center space-y-6 shadow-xl animate-in fade-in duration-200">
        {/* ASCII Broken Scale / System Caution */}
        <div className="p-4 rounded-2xl bg-[var(--danger-bg)]/50 border border-[var(--danger)]/20 flex items-center justify-center overflow-x-auto text-[var(--danger)]">
          <AsciiArt scene={scene500} label="500 Server Error — Broken scale" />
        </div>

        {/* Title and Explanation */}
        <div className="space-y-2">
          <h1 className="font-display text-2xl font-bold tracking-tight text-[var(--text-strong)]">
            Something went wrong on our side
          </h1>
          <p dir="rtl" className="font-urdu-ui text-base text-[var(--text-muted)]">
            ہمارے سسٹم میں غیر متوقع خرابی پیش آئی ہے۔
          </p>
          <p className="text-xs text-[var(--text-muted)] leading-relaxed">
            Our team has been automatically alerted. Your local ledger data is safely preserved on this device.
          </p>
          {error.digest && (
            <p className="text-[10px] font-mono text-[var(--text-muted)]">
              Error Digest: {error.digest}
            </p>
          )}
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <Button
            variant="primary"
            size="md"
            onClick={() => reset()}
            className="w-full sm:w-auto"
            leftIcon={<RefreshCw className="h-4 w-4" />}
          >
            Try again / دوبارہ کوشش کریں
          </Button>

          <Link href="/app" className="w-full sm:w-auto">
            <Button
              variant="secondary"
              size="md"
              className="w-full"
              leftIcon={<House className="h-4 w-4" />}
            >
              Dashboard
            </Button>
          </Link>
        </div>

        <div className="pt-2 border-t border-[var(--line)]">
          <Link
            href="/accessibility"
            className="text-xs text-[var(--text-muted)] hover:text-[var(--kkgs-pine)] inline-flex items-center gap-1.5"
          >
            <Headphones className="h-3.5 w-3.5" />
            <span>Need assistance? Contact KKGS Store Support</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
