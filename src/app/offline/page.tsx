"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AsciiArt } from "@/components/art/AsciiArt";
import { sceneOffline } from "@/lib/art/ascii";
import { Button } from "@/components/ui/Button";
import { RefreshCw, Database, House } from "lucide-react";
import { refreshPendingCount } from "@/lib/offline/sync-engine";

export default function OfflinePage() {
  const [queuedCount, setQueuedCount] = useState<number>(0);
  const [isRetrying, setIsRetrying] = useState(false);

  useEffect(() => {
    // Check pending queued offline mutations
    refreshPendingCount()
      .then((count: number) => setQueuedCount(count))
      .catch(() => setQueuedCount(0));
  }, []);

  const handleRetry = () => {
    setIsRetrying(true);
    setTimeout(() => {
      window.location.reload();
    }, 400);
  };

  return (
    <div className="min-h-[100dvh] flex flex-col items-center justify-center p-6 bg-[var(--paper)] text-[var(--text-strong)] font-ui selection:bg-[var(--accent-soft)] selection:text-[var(--kkgs-pine)]">
      <div className="max-w-md w-full rounded-3xl border border-[var(--line)] bg-[var(--card)] p-6 sm:p-8 text-center space-y-6 shadow-xl animate-in fade-in duration-200">
        {/* ASCII Plug / Disconnected Line */}
        <div className="p-4 rounded-2xl bg-[var(--muted-bg)] border border-[var(--line)] flex items-center justify-center overflow-x-auto text-[var(--kkgs-pine)]">
          <AsciiArt scene={sceneOffline} label="Offline — Disconnected plug" />
        </div>

        {/* Title and Message */}
        <div className="space-y-2">
          <h1 className="font-display text-2xl font-bold tracking-tight text-[var(--text-strong)]">
            You are offline / آپ آف لائن ہیں
          </h1>
          <p dir="rtl" className="font-urdu-ui text-base text-[var(--text-muted)]">
            آپ کا انٹرنیٹ منقطع ہے۔ آپ کے اندراجات محفوظ ہیں۔
          </p>
          <p className="text-xs text-[var(--text-muted)] leading-relaxed">
            KKGS Khata works seamlessly offline. Any counter sales or udhaar transactions you record right now are saved securely in your browser and will automatically sync once you reconnect.
          </p>
        </div>

        {/* Queued Sync Status Pill */}
        <div className="p-3 rounded-2xl bg-[var(--accent-soft)] border border-[var(--line)] flex items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <Database className="h-4 w-4 text-[var(--kkgs-pine)]" />
            <span className="font-semibold text-[var(--kkgs-pine)]">
              Local Offline Queue:
            </span>
          </div>
          <span className="font-mono font-bold px-2 py-0.5 rounded-full bg-[var(--kkgs-pine)] text-white text-xs">
            {queuedCount} {queuedCount === 1 ? "entry" : "entries"}
          </span>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <Button
            variant="primary"
            size="md"
            onClick={handleRetry}
            isLoading={isRetrying}
            className="w-full sm:w-auto"
            leftIcon={<RefreshCw className="h-4 w-4" />}
          >
            Retry connection / دوبارہ چیک کریں
          </Button>

          <Link href="/app" className="w-full sm:w-auto">
            <Button
              variant="secondary"
              size="md"
              className="w-full"
              leftIcon={<House className="h-4 w-4" />}
            >
              Continue Offline
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
