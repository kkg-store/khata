"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "motion/react";
import { ArrowDownLeft, ArrowUpRight, Check, ChevronRight, Clock, CheckCircle } from "lucide-react";
import type { FollowUpItem } from "@/lib/ledger/dashboard-selector";
import { NumberTicker } from "@/components/motion/NumberTicker";

interface TodayCardProps {
  cashInRupees: number;
  cashOutRupees: number;
  netRupees: number;
  inflowPercent: number;
  initialFollowUps: FollowUpItem[];
  lang?: string;
}

export function TodayCard({
  cashInRupees,
  cashOutRupees,
  netRupees,
  inflowPercent,
  initialFollowUps,
  lang = "en",
}: TodayCardProps) {
  const isUrdu = lang === "ur";
  const [followUps, setFollowUps] = useState(initialFollowUps);

  const handleCheck = (id: string) => {
    setFollowUps((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <div className="space-y-4">
      {/* 1. Today Cash In vs Out Card */}
      <div className="rounded-2xl border border-[var(--sky-200)] bg-[var(--cream-50)] p-4 sm:p-5 shadow-xs space-y-3.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-[var(--slate-500)]">
            {isUrdu ? "آج کا کیش بیلنس" : "Today's Cash Flow"}
          </span>
          <Link
            href="/cashbook"
            className="text-xs font-semibold text-[var(--blue-600)] hover:text-[var(--blue-700)] hover:underline flex items-center gap-1"
          >
            <span>{isUrdu ? "کیش بک دیکھیں" : "View cashbook"}</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {/* Compact Cash In vs Cash Out Numbers */}
        <div className="grid grid-cols-2 gap-2">
          <div className="space-y-0.5">
            <span className="text-[11px] font-semibold text-[var(--green-700)] flex items-center gap-1">
              <ArrowDownLeft className="h-3 w-3" />
              <span>{isUrdu ? "آمد (In)" : "Cash In"}</span>
            </span>
            <div className="text-lg font-bold font-mono text-[var(--slate-900)] tabular-nums">
              <NumberTicker value={cashInRupees} prefix="Rs " />
            </div>
          </div>

          <div className="space-y-0.5">
            <span className="text-[11px] font-semibold text-[var(--rose-600)] flex items-center gap-1">
              <ArrowUpRight className="h-3 w-3" />
              <span>{isUrdu ? "خرچ (Out)" : "Cash Out"}</span>
            </span>
            <div className="text-lg font-bold font-mono text-[var(--slate-900)] tabular-nums">
              <NumberTicker value={cashOutRupees} prefix="Rs " />
            </div>
          </div>
        </div>

        {/* Compact Bar (No extra ratio text) */}
        <div className="w-full h-2.5 rounded-full bg-[var(--sky-200)] overflow-hidden flex shadow-inner">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${inflowPercent}%` }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="h-full bg-[var(--green-700)]"
          />
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${100 - inflowPercent}%` }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="h-full bg-[var(--rose-600)]"
          />
        </div>

        {/* Net Cash Figure */}
        <div className="flex justify-between items-center text-xs pt-1 border-t border-[var(--sky-200)]">
          <span className="text-[var(--slate-500)]">{isUrdu ? "خالص بچت:" : "Net in drawer:"}</span>
          <span className="font-bold font-mono text-sm text-[var(--slate-900)] tabular-nums">
            <NumberTicker value={netRupees} prefix="Rs " />
          </span>
        </div>
      </div>

      {/* 2. Follow-ups Due Today */}
      <div className="rounded-2xl border border-[var(--sky-200)] bg-[var(--cream-50)] p-4 sm:p-5 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-[var(--slate-500)] flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5 text-[var(--blue-600)]" />
            <span>{isUrdu ? "آج کی وصولی یاد دہانی" : "Follow-ups Due Today"}</span>
          </span>
          <span className="px-2 py-0.5 rounded-full bg-[var(--sky-100)] text-[10px] font-mono font-bold text-[var(--blue-700)]">
            {followUps.length}
          </span>
        </div>

        {followUps.length === 0 ? (
          <div className="py-6 text-center text-xs text-[var(--slate-500)] space-y-1">
            <CheckCircle className="h-6 w-6 text-[var(--green-700)] mx-auto opacity-70" />
            <p>{isUrdu ? "آج کوئی فالو اپ باقی نہیں ہے" : "All customer follow-ups completed!"}</p>
          </div>
        ) : (
          <div className="space-y-2">
            <AnimatePresence>
              {followUps.map((item) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0, x: 20 }}
                  transition={{ duration: 0.2 }}
                  className="p-2.5 rounded-xl border border-[var(--sky-200)] bg-[var(--cream-100)] flex items-start gap-2.5 text-xs group"
                >
                  <button
                    type="button"
                    onClick={() => handleCheck(item.id)}
                    className="mt-0.5 h-4 w-4 rounded border border-[var(--sky-300)] bg-[var(--cream-50)] hover:bg-[var(--green-100)] hover:border-[var(--green-700)] text-transparent hover:text-[var(--green-700)] flex items-center justify-center transition"
                  >
                    <Check className="h-3 w-3 stroke-[3]" />
                  </button>
                  <div className="min-w-0 flex-1">
                    <div className="font-semibold text-[var(--slate-900)] truncate">
                      {item.customerName}
                    </div>
                    <div className="text-[11px] text-[var(--slate-500)] truncate">
                      {item.note}
                    </div>
                  </div>
                  <span className="font-mono text-[10px] text-[var(--slate-500)] shrink-0">
                    {item.promiseDate}
                  </span>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}
