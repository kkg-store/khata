"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Barcode, Scan, X, Search, CheckCircle } from "lucide-react";

interface BarcodeScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onScanResult?: (code: string) => void;
}

function playScannerBeep() {
  try {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(1750, ctx.currentTime);

    gain.gain.setValueAtTime(0.3, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.08);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + 0.08);
  } catch {
    // Audio context may be blocked by autoplay policies
  }
}

export function BarcodeScannerModal({
  isOpen,
  onClose,
  onScanResult,
}: BarcodeScannerModalProps) {
  const [manualCode, setManualCode] = useState("");
  const [lastScanned, setLastScanned] = useState<string | null>(null);

  const sampleBarcodes = [
    { code: "8964000112233", name: "Tapal Danedar Tea 400g", price: "Rs 780" },
    { code: "8961000554411", name: "Dalda Cooking Oil 1L", price: "Rs 520" },
    { code: "8962000332211", name: "Shan Biryani Masala 50g", price: "Rs 140" },
    { code: "8963000778899", name: "Olper's Milk 1L Pack", price: "Rs 290" },
  ];

  const handleSimulateScan = (code: string) => {
    playScannerBeep();
    setLastScanned(code);
    if (onScanResult) onScanResult(code);
    setTimeout(() => {
      setLastScanned(null);
    }, 1500);
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualCode.trim()) return;
    handleSimulateScan(manualCode.trim());
    setManualCode("");
  };

  useEffect(() => {
    if (!isOpen) {
      setLastScanned(null);
      setManualCode("");
    }
  }, [isOpen]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0"
          />

          <motion.div
            initial={{ scale: 0.94, opacity: 0, y: 12 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.94, opacity: 0, y: 12 }}
            className="relative z-10 w-full max-w-md rounded-2xl border border-[var(--sky-200)] bg-[var(--cream-50)] p-5 shadow-2xl space-y-4"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[var(--sky-200)] pb-3">
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-lg bg-[var(--sky-100)] text-[var(--blue-600)] flex items-center justify-center">
                  <Scan className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="font-serif text-base font-bold text-[var(--slate-900)]">
                    Optical Barcode Viewfinder
                  </h3>
                  <p className="text-[11px] text-[var(--slate-500)]">
                    Align product barcode inside the illuminated target
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="h-8 w-8 rounded-lg hover:bg-[var(--sky-100)] flex items-center justify-center text-[var(--slate-500)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Viewfinder Canvas */}
            <div className="relative w-full h-56 rounded-xl bg-[var(--slate-900)] overflow-hidden flex items-center justify-center border-2 border-[var(--sky-300)] shadow-inner">
              {/* Target Brackets */}
              <div className="absolute inset-6 pointer-events-none">
                {/* Top-Left */}
                <div className="absolute top-0 start-0 w-6 h-6 border-t-2 border-s-2 border-[var(--blue-600)] rounded-tl-sm" />
                {/* Top-Right */}
                <div className="absolute top-0 end-0 w-6 h-6 border-t-2 border-e-2 border-[var(--blue-600)] rounded-tr-sm" />
                {/* Bottom-Left */}
                <div className="absolute bottom-0 start-0 w-6 h-6 border-b-2 border-s-2 border-[var(--blue-600)] rounded-bl-sm" />
                {/* Bottom-Right */}
                <div className="absolute bottom-0 end-0 w-6 h-6 border-b-2 border-e-2 border-[var(--blue-600)] rounded-br-sm" />
              </div>

              {/* Sweeping Laser Beam Animation */}
              <motion.div
                animate={{
                  y: [-80, 80, -80],
                }}
                transition={{
                  repeat: Infinity,
                  duration: 1.8,
                  ease: "easeInOut",
                }}
                className="w-full h-0.5 bg-gradient-to-r from-transparent via-red-500 to-transparent shadow-[0_0_12px_2px_rgba(239,68,68,0.8)] z-10"
              />

              {/* Center Guidance Text */}
              <div className="text-center text-white/50 space-y-1 select-none pointer-events-none">
                <Barcode className="h-10 w-10 mx-auto opacity-30 text-white" />
                <div className="text-xs font-mono tracking-widest uppercase">
                  {lastScanned ? (
                    <span className="text-[var(--green-700)] bg-[var(--green-100)] px-2 py-0.5 rounded-full font-bold">
                      SCAN DETECTED: {lastScanned}
                    </span>
                  ) : (
                    "CAMERA ACTIVE • READY"
                  )}
                </div>
              </div>
            </div>

            {/* Quick Simulate Buttons for Testing */}
            <div className="space-y-1.5">
              <span className="text-[11px] font-semibold text-[var(--slate-700)] block">
                Quick Test Items (Click to trigger scan & beep):
              </span>
              <div className="grid grid-cols-2 gap-2">
                {sampleBarcodes.map((item) => (
                  <button
                    key={item.code}
                    type="button"
                    onClick={() => handleSimulateScan(item.code)}
                    className="p-2 rounded-xl border border-[var(--sky-200)] bg-[var(--sky-50)] hover:bg-[var(--sky-100)] text-left transition flex flex-col justify-between min-h-[44px]"
                  >
                    <div className="text-[11px] font-semibold text-[var(--slate-900)] truncate">
                      {item.name}
                    </div>
                    <div className="flex justify-between items-center text-[10px] text-[var(--slate-500)] font-mono">
                      <span>{item.code.slice(-6)}</span>
                      <span className="font-bold text-[var(--blue-600)]">{item.price}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Manual Barcode Input */}
            <form onSubmit={handleManualSubmit} className="flex gap-2">
              <div className="relative flex-1">
                <Search className="h-4 w-4 text-[var(--slate-500)] absolute start-3 top-3 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Enter barcode or SKU number manually..."
                  value={manualCode}
                  onChange={(e) => setManualCode(e.target.value)}
                  className="w-full min-h-[44px] ps-9 pe-3 rounded-xl border border-[var(--sky-200)] bg-[var(--cream-50)] text-xs text-[var(--slate-900)] focus:outline-none focus:ring-2 focus:ring-[var(--blue-600)] font-mono"
                />
              </div>
              <button
                type="submit"
                className="ledger-btn-primary min-h-[44px] px-4 text-xs font-semibold whitespace-nowrap"
              >
                Enter
              </button>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
