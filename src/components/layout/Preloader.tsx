"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useMotionPreference } from "@/hooks/useMotionPreference";

export function Preloader() {
  const [visible, setVisible] = useState(false);
  const [curtainActive, setCurtainActive] = useState(false);
  const { isReduced } = useMotionPreference();

  useEffect(() => {
    // Check if reduced motion or already visited in this session
    if (isReduced) return;
    const hasPreloaded = sessionStorage.getItem("kkgs_preloaded");
    if (hasPreloaded) return;

    // Check if launched as installed standalone PWA
    const isStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone;
    if (isStandalone) return;

    setVisible(true);

    const startTime = performance.now();
    const minDuration = 700;
    const maxDuration = 1600;

    const timer = setTimeout(() => {
      setCurtainActive(true);
      setTimeout(() => {
        setVisible(false);
        sessionStorage.setItem("kkgs_preloaded", "true");
      }, 450);
    }, Math.min(maxDuration, Math.max(minDuration, performance.now() - startTime + 800)));

    return () => clearTimeout(timer);
  }, [isReduced]);

  if (!visible) return null;

  return (
    <AnimatePresence>
      <motion.div
        key="preloader"
        className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[var(--cream-100)] text-[var(--slate-900)] overflow-hidden"
        initial={{ opacity: 1 }}
        animate={curtainActive ? { y: "-100%" } : { y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        aria-hidden="true"
      >
        {/* Soft sky-200 curtain backdrop layer */}
        <div className="absolute inset-0 bg-[var(--sky-100)]/40 pointer-events-none" />

        <div className="relative flex flex-col items-center max-w-sm px-6 text-center space-y-6">
          {/* Animated SVG Monogram in blue-600 on cream-50 */}
          <svg
            className="w-20 h-20"
            viewBox="0 0 100 100"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            {/* Outline Box */}
            <motion.rect
              x="5"
              y="5"
              width="90"
              height="90"
              rx="18"
              stroke="var(--sky-300)"
              strokeWidth="2.5"
              fill="var(--cream-50)"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.6, ease: "easeInOut" }}
            />
            {/* Monogram Strokes in blue-600 */}
            <motion.path
              d="M28 26V74"
              stroke="var(--blue-600)"
              strokeWidth="4.5"
              strokeLinecap="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.5, delay: 0.15 }}
            />
            <motion.path
              d="M28 50L54 26"
              stroke="var(--blue-600)"
              strokeWidth="4.5"
              strokeLinecap="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.4, delay: 0.25 }}
            />
            <motion.path
              d="M40 38L66 74"
              stroke="var(--blue-600)"
              strokeWidth="4.5"
              strokeLinecap="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.4, delay: 0.35 }}
            />
            <motion.path
              d="M48 50H72V68C72 71.3 69.3 74 66 74H56"
              stroke="var(--blue-700)"
              strokeWidth="3.5"
              strokeLinecap="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.5, delay: 0.45 }}
            />
          </svg>

          {/* Shop Name & Subtitle */}
          <div className="space-y-1">
            <motion.h2
              className="font-serif text-xl font-bold tracking-tight text-[var(--slate-900)]"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.3 }}
            >
              Kamran Karyana General Store
            </motion.h2>
            <motion.p
              className="text-xs font-mono uppercase tracking-widest text-[var(--slate-500)]"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.3, delay: 0.4 }}
            >
              KKGS Digital Ledger
            </motion.p>
          </div>

          {/* Thin Sky-200 Progress Bar with Blue-600 active runner */}
          <div className="w-48 h-1 rounded-full bg-[var(--sky-200)] overflow-hidden">
            <motion.div
              className="h-full bg-[var(--blue-600)]"
              initial={{ width: "0%" }}
              animate={{ width: "100%" }}
              transition={{ duration: 0.8, ease: "easeInOut" }}
            />
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
