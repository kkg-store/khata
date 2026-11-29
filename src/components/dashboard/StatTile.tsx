"use client";

import type { LucideIcon } from "lucide-react";
import { ArrowUpRight, ArrowDownLeft } from "lucide-react";
import { NumberTicker } from "@/components/motion/NumberTicker";

interface StatTileProps {
  icon: LucideIcon;
  label: string;
  labelUrdu?: string;
  amountRupees: number;
  deltaText: string;
  isPositiveDelta?: boolean;
  deltaGood?: boolean; // whether positive delta is good for business
  lang?: string;
  showUrduSecondary?: boolean;
}

export function StatTile({
  icon: Icon,
  label,
  labelUrdu,
  amountRupees,
  deltaText,
  isPositiveDelta = true,
  deltaGood = true,
  lang = "en",
  showUrduSecondary = false,
}: StatTileProps) {
  const isUrdu = lang === "ur";
  const isFavorable = isPositiveDelta ? deltaGood : !deltaGood;

  return (
    <div className="rounded-2xl border border-[var(--sky-200)] bg-[var(--cream-50)] p-4 shadow-xs flex flex-col justify-between space-y-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="h-9 w-9 rounded-xl bg-[var(--sky-100)] text-[var(--blue-600)] flex items-center justify-center shrink-0 border border-[var(--sky-200)]/60">
            <Icon className="h-4 w-4" />
          </div>
          <div>
            <span className="text-xs font-semibold text-[var(--slate-700)] block truncate">
              {isUrdu && labelUrdu ? labelUrdu : label}
            </span>
            {showUrduSecondary && !isUrdu && labelUrdu && (
              <span className="font-urdu text-[10px] text-[var(--slate-500)] block">
                {labelUrdu}
              </span>
            )}
          </div>
        </div>

        {/* Delta Chip */}
        <span
          className={`inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[10px] font-semibold ${
            isFavorable
              ? "bg-[var(--green-100)] text-[var(--green-700)]"
              : "bg-[var(--rose-100)] text-[var(--rose-600)]"
          }`}
        >
          {isPositiveDelta ? (
            <ArrowUpRight className="h-3 w-3" />
          ) : (
            <ArrowDownLeft className="h-3 w-3" />
          )}
          <span>{deltaText}</span>
        </span>
      </div>

      <div className="text-xl sm:text-2xl font-bold font-mono text-[var(--slate-900)] tracking-tight tabular-nums">
        <NumberTicker value={amountRupees} prefix="Rs " />
      </div>
    </div>
  );
}
