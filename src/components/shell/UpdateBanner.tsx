"use client";

import { useEffect, useState } from "react";
import { Sparkles, RefreshCw, X } from "lucide-react";
import { Button } from "@/components/ui/Button";

export function UpdateBanner() {
  const [hasUpdate, setHasUpdate] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);

  useEffect(() => {
    // Periodically poll /api/version for updates (every 5 minutes)
    let currentVersion: string | null = null;

    const checkVersion = async () => {
      try {
        const res = await fetch("/api/version");
        if (!res.ok) return;
        const data = await res.json();
        const incomingVersion = data.versionName || data.versionCode || data.version;

        if (incomingVersion) {
          if (!currentVersion) {
            currentVersion = incomingVersion;
          } else if (currentVersion !== incomingVersion) {
            setHasUpdate(true);
          }
        }
      } catch {
        // Ignore network errors in update check
      }
    };

    checkVersion();
    const interval = setInterval(checkVersion, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  const handleRefresh = async () => {
    try {
      if ("serviceWorker" in navigator) {
        navigator.serviceWorker.controller?.postMessage({ type: "SKIP_WAITING" });
        const registration = await navigator.serviceWorker.getRegistration();
        registration?.waiting?.postMessage({ type: "SKIP_WAITING" });
      }
    } catch {
      // Ignore service worker messaging errors before reload
    }
    window.location.reload();
  };

  if (!hasUpdate || isDismissed) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 sm:bottom-6 start-4 end-4 sm:start-auto sm:end-6 sm:max-w-md z-40 p-3.5 rounded-2xl bg-[var(--kkgs-pine)] text-white shadow-xl border border-white/10 flex items-center justify-between gap-3 animate-in fade-in slide-in-from-bottom-4 duration-200"
    >
      <div className="flex items-center gap-2.5 min-w-0">
        <div className="h-8 w-8 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
          <Sparkles className="h-4 w-4 text-[var(--brass-light)]" />
        </div>
        <div className="text-xs">
          <div className="font-bold">A new version is ready</div>
          <div className="text-white/80 text-[11px]">نیا ورژن دستیاب ہے، ریفریش کریں</div>
        </div>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        <Button
          variant="secondary"
          size="sm"
          onClick={handleRefresh}
          leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
          className="text-xs font-semibold !h-8 !px-2.5"
        >
          Refresh
        </Button>
        <button
          type="button"
          onClick={() => setIsDismissed(true)}
          className="h-8 w-8 rounded-lg hover:bg-white/10 text-white/70 hover:text-white flex items-center justify-center transition"
          aria-label="Dismiss update notification"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
