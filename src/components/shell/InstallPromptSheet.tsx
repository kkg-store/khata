"use client";

import { useEffect, useState } from "react";
import { Download, Share2, PlusSquare, X } from "lucide-react";
import { Button } from "@/components/ui/Button";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export function InstallPromptSheet() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [showPrompt, setShowPrompt] = useState(false);
  const [isIos, setIsIos] = useState(false);

  useEffect(() => {
    // Check if launched as installed PWA already
    const isStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone;
    if (isStandalone) return;

    // Check if dismissed in this session
    if (sessionStorage.getItem("kkgs_install_dismissed") === "true") return;

    // Detect iOS Safari
    const userAgent = window.navigator.userAgent.toLowerCase();
    const isIosDevice = /iphone|ipad|ipod/.test(userAgent);
    setIsIos(isIosDevice);

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      // Wait 4 seconds after page load before displaying install sheet
      setTimeout(() => setShowPrompt(true), 4000);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);

    // For iOS, show after delay if visiting repeatedly
    if (isIosDevice) {
      const visitCount = parseInt(localStorage.getItem("kkgs_visit_count") || "0", 10) + 1;
      localStorage.setItem("kkgs_visit_count", String(visitCount));
      if (visitCount >= 2) {
        setTimeout(() => setShowPrompt(true), 5000);
      }
    }

    return () => window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === "accepted") {
      setShowPrompt(false);
    }
    setDeferredPrompt(null);
  };

  const handleDismiss = () => {
    setShowPrompt(false);
    sessionStorage.setItem("kkgs_install_dismissed", "true");
  };

  if (!showPrompt) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-50 p-4 sm:p-6 flex justify-center pointer-events-none animate-in fade-in slide-in-from-bottom-6 duration-300">
      <div className="w-full max-w-md pointer-events-auto rounded-3xl bg-[var(--paper)] border border-[var(--line)] p-5 shadow-2xl space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 rounded-2xl bg-[var(--kkgs-pine)] text-white flex items-center justify-center font-display font-bold text-lg shadow-sm">
              K
            </div>
            <div>
              <h3 className="font-display text-base font-bold text-[var(--text-strong)]">
                Install KKGS Khata / ایپ انسٹال کریں
              </h3>
              <p className="text-xs text-[var(--text-muted)]">
                Fast counter billing & offline ledger access
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleDismiss}
            className="h-8 w-8 rounded-lg hover:bg-[var(--muted-bg)] flex items-center justify-center text-[var(--text-muted)]"
            aria-label="Dismiss install prompt"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {isIos ? (
          <div className="p-3 rounded-2xl bg-[var(--muted-bg)] border border-[var(--line)] text-xs text-[var(--text-strong)] space-y-2">
            <p className="font-semibold">To install on your iPhone / iPad:</p>
            <ol className="list-decimal list-inside space-y-1 text-[11px] text-[var(--text-muted)]">
              <li className="flex items-center gap-1.5">
                <span>1. Tap Share</span> <Share2 className="h-3.5 w-3.5 text-[var(--kkgs-pine)] inline" />
              </li>
              <li className="flex items-center gap-1.5">
                <span>2. Scroll down and tap Add to Home Screen</span>{" "}
                <PlusSquare className="h-3.5 w-3.5 text-[var(--kkgs-pine)] inline" />
              </li>
            </ol>
          </div>
        ) : (
          <div className="flex items-center gap-2 pt-1">
            <Button
              variant="primary"
              size="md"
              onClick={handleInstallClick}
              className="flex-1"
              leftIcon={<Download className="h-4 w-4" />}
            >
              Install App / انسٹال کریں
            </Button>
            <Button variant="secondary" size="md" onClick={handleDismiss}>
              Later
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
