"use client";

import { useUiPreferences } from "./UiPreferenceContext";
import { Sparkles, X } from "lucide-react";

export function MotionNotice() {
  const { showMotionNotice, dismissMotionNotice, setMotionSetting, osReducedMotionDetected } =
    useUiPreferences();

  if (!showMotionNotice) return null;

  return (
    <div
      role="status"
      className="fixed top-16 inset-x-4 sm:inset-x-auto sm:end-6 sm:max-w-md z-40 p-3 rounded-2xl bg-[var(--paper)] border border-[var(--line)] shadow-lg flex items-center justify-between gap-3 text-xs text-[var(--text-strong)] animate-in fade-in slide-in-from-top-2 duration-200"
    >
      <div className="flex items-center gap-2">
        <Sparkles className="h-4 w-4 text-[var(--kkgs-pine)] shrink-0" />
        <span>
          {osReducedMotionDetected
            ? "Reduced motion detected from your system settings."
            : "Lightweight animations active for smoother performance."}
        </span>
      </div>
      <div className="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={() => setMotionSetting("full")}
          className="px-2 py-1 rounded-lg bg-[var(--kkgs-pine)] text-white text-[11px] font-semibold hover:bg-[var(--primary-hover)] transition"
        >
          Use full animations
        </button>
        <button
          type="button"
          onClick={dismissMotionNotice}
          className="h-6 w-6 rounded-md hover:bg-[var(--muted-bg)] flex items-center justify-center text-[var(--text-muted)]"
          aria-label="Dismiss notice"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
