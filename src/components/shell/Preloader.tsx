"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { PixelSprite } from "@/components/art/PixelSprite";
import { ledgerFlip } from "@/lib/art/sprites/animated";
import { formatProgressBar } from "@/lib/art/ascii";
import { useUiPreferences } from "@/components/providers/UiPreferenceContext";

export function Preloader() {
  const [visible, setVisible] = useState(false);
  const [curtainActive, setCurtainActive] = useState(false);
  const [progress, setProgress] = useState(0);
  const { isReducedMotion } = useUiPreferences();

  useEffect(() => {
    // 1. Skip on reduced motion or if already played in this session
    if (isReducedMotion) return;
    if (typeof window === "undefined") return;

    const hasPreloaded = sessionStorage.getItem("kkgs_preloaded");
    if (hasPreloaded) return;

    // 2. Skip on installed standalone PWA
    const isStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone;
    if (isStandalone) return;

    setVisible(true);

    const startTime = performance.now();
    const durationMs = 1100;

    const interval = setInterval(() => {
      const elapsed = performance.now() - startTime;
      const currentPercent = Math.min(100, Math.round((elapsed / durationMs) * 100));
      setProgress(currentPercent);

      if (elapsed >= durationMs) {
        clearInterval(interval);
        setCurtainActive(true);
        setTimeout(() => {
          setVisible(false);
          sessionStorage.setItem("kkgs_preloaded", "true");
        }, 350);
      }
    }, 50);

    return () => clearInterval(interval);
  }, [isReducedMotion]);

  if (!visible) return null;

  return (
    <AnimatePresence>
      <motion.div
        key="kkgs-preloader"
        className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[var(--paper)] text-[var(--text-strong)] select-none overflow-hidden"
        initial={{ opacity: 1 }}
        animate={curtainActive ? { y: "-100%", opacity: 0.9 } : { y: 0, opacity: 1 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        aria-hidden="true"
      >
        <div className="relative flex flex-col items-center max-w-sm px-6 text-center space-y-5">
          {/* Pixel Ledger flipping pages */}
          <div className="p-4 rounded-3xl bg-white border border-[var(--line)] shadow-sm flex items-center justify-center">
            <PixelSprite
              sprite={ledgerFlip}
              scale={3}
              fps={8}
              label="KKGS Digital Ledger"
            />
          </div>

          {/* Wordmark and title */}
          <div className="space-y-1">
            <h2 className="font-display text-xl font-bold tracking-tight text-[var(--kkgs-pine)]">
              Kamran Karyana General Store
            </h2>
            <p className="font-pixel text-xs uppercase tracking-widest text-[var(--kkgs-slate)]">
              KKGS Khata Digital Ledger
            </p>
          </div>

          {/* ASCII Progress Bar */}
          <div className="px-3 py-1.5 rounded-xl bg-[var(--muted-bg)] border border-[var(--line)] font-mono text-xs text-[var(--kkgs-pine)] tracking-wider">
            {formatProgressBar(progress, 18)}
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}

export default Preloader;
