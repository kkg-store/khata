"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { CheckCircle2, RotateCcw } from "lucide-react";

interface HisabChuktaStampProps {
  partyName?: string;
  dateStr?: string;
  amountPkr?: string;
  onSettled?: () => void;
  className?: string;
  colorScheme?: "green" | "rose" | "blue";
}

function playStampThud() {
  try {
    const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(140, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(35, ctx.currentTime + 0.12);

    gain.gain.setValueAtTime(0.4, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.12);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + 0.12);
  } catch {
    // Audio context may be blocked by autoplay policies
  }
}

export function HisabChuktaStamp({
  partyName = "Ali Retail Store",
  dateStr = new Date().toLocaleDateString("en-PK"),
  amountPkr = "Rs 14,850.00",
  onSettled,
  className = "",
  colorScheme = "green",
}: HisabChuktaStampProps) {
  const [isStamped, setIsStamped] = useState(false);

  const colors = {
    green: {
      border: "border-[var(--green-700)]",
      text: "text-[var(--green-700)]",
      bg: "bg-[var(--green-100)]",
      fill: "rgba(47, 122, 98, 0.12)",
      primaryHex: "#2F7A62",
    },
    rose: {
      border: "border-[var(--rose-600)]",
      text: "text-[var(--rose-600)]",
      bg: "bg-[var(--rose-100)]",
      fill: "rgba(194, 84, 80, 0.12)",
      primaryHex: "#C25450",
    },
    blue: {
      border: "border-[var(--blue-600)]",
      text: "text-[var(--blue-600)]",
      bg: "bg-[var(--sky-100)]",
      fill: "rgba(63, 114, 175, 0.12)",
      primaryHex: "#3F72AF",
    },
  }[colorScheme];

  const triggerStamp = () => {
    setIsStamped(true);
    playStampThud();
    if (onSettled) onSettled();
  };

  const resetStamp = () => {
    setIsStamped(false);
  };

  return (
    <div className={`relative flex flex-col items-center justify-center p-6 rounded-2xl border border-[var(--sky-200)] bg-[var(--cream-50)] shadow-xs ${className}`}>
      {/* Underlying Ledger Slip preview */}
      <div className="w-full max-w-sm p-4 rounded-xl border border-[var(--sky-200)] bg-[var(--cream-100)] space-y-2 select-none relative overflow-hidden">
        <div className="flex justify-between items-center text-xs font-semibold text-[var(--slate-800)] border-b border-[var(--sky-200)] pb-2">
          <span>{partyName}</span>
          <span className="font-mono text-[10px] text-[var(--slate-500)]">{dateStr}</span>
        </div>
        <div className="flex justify-between items-center text-xs pt-1">
          <span className="text-[var(--slate-500)]">Ledger Balance:</span>
          <span className={`font-mono font-bold ${isStamped ? "line-through text-[var(--slate-500)]" : "text-[var(--slate-900)]"}`}>
            {amountPkr}
          </span>
        </div>
        <div className="flex justify-between items-center text-xs">
          <span className="text-[var(--slate-500)]">Payment Mode:</span>
          <span className="font-semibold text-[var(--slate-800)]">Cash / Counter Full Settlement</span>
        </div>

        {/* Animated Rubber Stamp Overlay */}
        <AnimatePresence>
          {isStamped && (
            <motion.div
              initial={{ scale: 2.4, opacity: 0, rotate: -22 }}
              animate={{
                scale: [2.4, 0.92, 1],
                opacity: 1,
                rotate: -7,
                transition: {
                  type: "spring",
                  stiffness: 450,
                  damping: 24,
                },
              }}
              exit={{ scale: 0.8, opacity: 0 }}
              className="absolute inset-0 m-auto w-52 h-24 flex items-center justify-center pointer-events-none"
            >
              {/* Expanding Shockwave Ring */}
              <motion.div
                initial={{ scale: 0.8, opacity: 0.6 }}
                animate={{ scale: 1.8, opacity: 0 }}
                transition={{ duration: 0.5, ease: "easeOut" }}
                className={`absolute inset-0 rounded-2xl border-4 ${colors.border}`}
              />

              {/* Weathered Rubber Stamp Box */}
              <div
                className={`w-full h-full rounded-xl border-4 border-dashed ${colors.border} ${colors.bg} p-2 flex flex-col items-center justify-center shadow-lg transform -rotate-2 backdrop-blur-[2px]`}
                style={{
                  boxShadow: `0 0 0 2px ${colors.primaryHex}33, inset 0 0 12px ${colors.primaryHex}22`,
                }}
              >
                <div className="flex items-center gap-1.5">
                  <span className={`font-urdu text-base font-bold tracking-wide ${colors.text}`}>
                    حساب چکتہ
                  </span>
                  <CheckCircle2 className={`h-4 w-4 ${colors.text}`} />
                </div>
                <div className={`font-mono text-xs font-black tracking-widest uppercase ${colors.text}`}>
                  PAID IN FULL
                </div>
                <div className={`text-[9px] font-mono font-semibold opacity-80 ${colors.text}`}>
                  VERIFIED • ZERO BALANCE • {dateStr}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Stamp Controls */}
      <div className="mt-4 flex items-center gap-2">
        {!isStamped ? (
          <button
            type="button"
            onClick={triggerStamp}
            className="ledger-btn-primary min-h-[40px] px-4 text-xs flex items-center gap-1.5 shadow-sm active:scale-95 transition"
          >
            <CheckCircle2 className="h-4 w-4" />
            <span>Slam &quot;Hisab Chukta&quot; Stamp</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={resetStamp}
            className="ledger-btn-secondary min-h-[40px] px-4 text-xs flex items-center gap-1.5 shadow-xs active:scale-95 transition"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Reset Demo</span>
          </button>
        )}
      </div>
    </div>
  );
}
