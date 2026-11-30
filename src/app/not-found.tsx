"use client";

import Link from "next/link";
import { AsciiArt } from "@/components/art/AsciiArt";
import { scene404 } from "@/lib/art/ascii";
import { Button } from "@/components/ui/Button";
import { House, Search } from "lucide-react";

export default function NotFound() {
  const openSearch = () => {
    const event = new KeyboardEvent("keydown", {
      key: "k",
      ctrlKey: true,
      bubbles: true,
    });
    document.dispatchEvent(event);
  };

  return (
    <div className="min-h-[100dvh] flex flex-col items-center justify-center p-6 bg-[var(--paper)] text-[var(--text-strong)] font-ui selection:bg-[var(--accent-soft)] selection:text-[var(--kkgs-pine)]">
      <div className="max-w-md w-full rounded-3xl border border-[var(--line)] bg-[var(--card)] p-6 sm:p-8 text-center space-y-6 shadow-xl animate-in fade-in duration-200">
        {/* ASCII Closed-Shop Shelf Sign */}
        <div className="p-4 rounded-2xl bg-[var(--muted-bg)] border border-[var(--line)] flex items-center justify-center overflow-x-auto text-[var(--kkgs-pine)]">
          <AsciiArt scene={scene404} label="404 — Closed shelf sign" />
        </div>

        {/* Title and message */}
        <div className="space-y-2">
          <h1 className="font-display text-2xl font-bold tracking-tight text-[var(--text-strong)]">
            This page is not on our shelf
          </h1>
          <p dir="rtl" className="font-urdu-ui text-base text-[var(--text-muted)]">
            یہ صفحہ ہماری دکان کے شیلف پر موجود نہیں ہے۔
          </p>
          <p className="text-xs text-[var(--text-muted)] leading-relaxed">
            The link you followed may be broken, or the item has been moved. Check the address or return to the main store.
          </p>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <Link href="/app" className="w-full sm:w-auto">
            <Button
              variant="primary"
              size="md"
              className="w-full"
              leftIcon={<House className="h-4 w-4" />}
            >
              Go to Home / ہوم پر جائیں
            </Button>
          </Link>

          <Button
            variant="secondary"
            size="md"
            onClick={openSearch}
            className="w-full sm:w-auto"
            leftIcon={<Search className="h-4 w-4" />}
          >
            Search Khata (Ctrl+K)
          </Button>
        </div>
      </div>
    </div>
  );
}
