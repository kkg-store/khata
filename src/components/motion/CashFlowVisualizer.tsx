"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { ArrowDownLeft, ArrowUpRight, Wallet, Sparkles } from "lucide-react";
import { NumberTicker } from "./NumberTicker";

interface CashFlowVisualizerProps {
  initialCashIn?: number;
  initialCashOut?: number;
  className?: string;
}

export function CashFlowVisualizer({
  initialCashIn = 42800,
  initialCashOut = 18450,
  className = "",
}: CashFlowVisualizerProps) {
  const [cashIn, setCashIn] = useState(initialCashIn);
  const [cashOut, setCashOut] = useState(initialCashOut);

  const total = cashIn + cashOut;
  const inPercent = total > 0 ? Math.round((cashIn / total) * 100) : 50;
  const netBalance = cashIn - cashOut;

  const simulateAddIn = (amt: number) => {
    setCashIn((v) => v + amt);
  };

  const simulateAddOut = (amt: number) => {
    setCashOut((v) => v + amt);
  };

  const resetFlow = () => {
    setCashIn(initialCashIn);
    setCashOut(initialCashOut);
  };

  return (
    <div className={`p-5 rounded-2xl border border-[var(--sky-200)] bg-[var(--cream-50)] shadow-xs space-y-4 ${className}`}>
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[var(--sky-200)] pb-3">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-lg bg-[var(--sky-100)] text-[var(--blue-600)] flex items-center justify-center">
            <Wallet className="h-4 w-4" />
          </div>
          <div>
            <h3 className="font-serif text-sm font-bold text-[var(--slate-900)]">
              Daily Cash Drawer Flow Visualizer
            </h3>
            <p className="text-[11px] text-[var(--slate-500)]">
              Real-time balance distribution of counter collections vs payouts
            </p>
          </div>
        </div>

        {/* Net in-drawer badge */}
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--sky-100)] border border-[var(--sky-200)] text-xs">
          <span className="text-[var(--slate-500)] text-[11px]">Net In Drawer:</span>
          <NumberTicker
            value={netBalance}
            prefix="Rs "
            className="font-bold text-[var(--slate-900)]"
          />
        </div>
      </div>

      {/* KPI Cards: In vs Out */}
      <div className="grid grid-cols-2 gap-3">
        {/* Cash In */}
        <div className="p-3.5 rounded-xl border border-[var(--green-700)]/30 bg-[var(--green-100)] space-y-1">
          <div className="flex items-center justify-between text-xs text-[var(--green-700)] font-semibold">
            <span className="flex items-center gap-1">
              <ArrowDownLeft className="h-3.5 w-3.5" />
              <span>Cash In (آمد)</span>
            </span>
            <span className="font-mono text-[10px]">{inPercent}%</span>
          </div>
          <div className="text-xl sm:text-2xl font-bold font-mono text-[var(--green-700)]">
            <NumberTicker value={cashIn} prefix="Rs " />
          </div>
          <div className="text-[10px] text-[var(--green-700)]/80">
            Counter sales & udhaar recovery
          </div>
        </div>

        {/* Cash Out */}
        <div className="p-3.5 rounded-xl border border-[var(--rose-600)]/30 bg-[var(--rose-100)] space-y-1">
          <div className="flex items-center justify-between text-xs text-[var(--rose-600)] font-semibold">
            <span className="flex items-center gap-1">
              <ArrowUpRight className="h-3.5 w-3.5" />
              <span>Cash Out (خرچ)</span>
            </span>
            <span className="font-mono text-[10px]">{100 - inPercent}%</span>
          </div>
          <div className="text-xl sm:text-2xl font-bold font-mono text-[var(--rose-600)]">
            <NumberTicker value={cashOut} prefix="Rs " />
          </div>
          <div className="text-[10px] text-[var(--rose-600)]/80">
            Wholesale, supplier & store expense
          </div>
        </div>
      </div>

      {/* Animated Ratio Bar */}
      <div className="space-y-1.5">
        <div className="flex justify-between text-[11px] font-mono font-semibold text-[var(--slate-700)]">
          <span>Inflow Ratio: {inPercent}%</span>
          <span>Outflow Ratio: {100 - inPercent}%</span>
        </div>
        <div className="w-full h-3 rounded-full bg-[var(--sky-200)] overflow-hidden flex shadow-inner">
          <motion.div
            animate={{ width: `${inPercent}%` }}
            transition={{ type: "spring", stiffness: 120, damping: 20 }}
            className="h-full bg-[var(--green-700)]"
          />
          <motion.div
            animate={{ width: `${100 - inPercent}%` }}
            transition={{ type: "spring", stiffness: 120, damping: 20 }}
            className="h-full bg-[var(--rose-600)]"
          />
        </div>
      </div>

      {/* Quick Interactive Simulation Controls */}
      <div className="pt-2 flex flex-wrap items-center gap-2">
        <span className="text-[11px] text-[var(--slate-500)] font-medium">Simulate:</span>
        <button
          type="button"
          onClick={() => simulateAddIn(2500)}
          className="min-h-[32px] px-2.5 rounded-lg bg-[var(--green-100)] text-[var(--green-700)] text-[11px] font-semibold border border-[var(--green-700)]/30 hover:bg-[var(--green-700)] hover:text-white transition active:scale-95"
        >
          + Rs 2,500 Sale
        </button>
        <button
          type="button"
          onClick={() => simulateAddOut(1200)}
          className="min-h-[32px] px-2.5 rounded-lg bg-[var(--rose-100)] text-[var(--rose-600)] text-[11px] font-semibold border border-[var(--rose-600)]/30 hover:bg-[var(--rose-600)] hover:text-white transition active:scale-95"
        >
          - Rs 1,200 Expense
        </button>
        <button
          type="button"
          onClick={resetFlow}
          className="min-h-[32px] px-2 rounded-lg text-[11px] text-[var(--slate-500)] hover:text-[var(--slate-800)] hover:bg-[var(--sky-100)] transition"
        >
          Reset
        </button>
      </div>
    </div>
  );
}
