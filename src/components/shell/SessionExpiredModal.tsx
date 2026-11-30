"use client";

import { useEffect, useState } from "react";
import { Dialog, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/Dialog";
import { Button } from "@/components/ui/Button";
import { Lock, LogIn } from "lucide-react";

export function SessionExpiredModal() {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    // Listen for custom 401 / session-expired event
    const handleSessionExpired = () => {
      setIsOpen(true);
    };

    window.addEventListener("kkgs-session-expired", handleSessionExpired);
    return () => window.removeEventListener("kkgs-session-expired", handleSessionExpired);
  }, []);

  const handleSignIn = () => {
    // Retain current path for post-login redirect
    const returnUrl = encodeURIComponent(window.location.pathname + window.location.search);
    window.location.href = `/login?returnUrl=${returnUrl}`;
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <div className="space-y-4">
        <DialogHeader className="space-y-3">
          <div className="mx-auto h-12 w-12 rounded-2xl bg-[var(--warning-bg)] text-[var(--warning)] flex items-center justify-center">
            <Lock className="h-6 w-6" />
          </div>
          <DialogTitle className="text-center font-display text-lg font-bold text-[var(--text-strong)]">
            Session Expired / سیشن ختم ہو گیا ہے
          </DialogTitle>
          <DialogDescription className="text-center text-xs text-[var(--text-muted)] leading-relaxed">
            Your login session has expired. Any unsaved ledger drafts have been preserved locally on this device. Please sign in to resume.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="mt-4 sm:justify-center">
          <Button
            variant="primary"
            onClick={handleSignIn}
            className="w-full sm:w-auto"
            leftIcon={<LogIn className="h-4 w-4" />}
          >
            Sign in again / دوبارہ لاگ اِن کریں
          </Button>
        </DialogFooter>
      </div>
    </Dialog>
  );
}
