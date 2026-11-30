"use client";

import Link from "next/link";
import { ArrowUpRight, TrendingUp, Calendar, ChevronRight } from "lucide-react";
import { NumberTicker } from "@/components/motion/NumberTicker";
import type { SparklinePoint } from "@/lib/ledger/dashboard-selector";

interface HeroBalanceCardProps {
  amountPaisa: string;
  amountRupees: number;
  changeText: string;
  isPositiveChange?: boolean;
  sparkline: SparklinePoint[];
  lang?: string;
  showUrduSecondary?: boolean;
}

export function HeroBalanceCard({
  amountPaisa,
  amountRupees,
  changeText,
  isPositiveChange = true,
  sparkline,
  lang = "en",
  showUrduSecondary = false,
}: HeroBalanceCardProps) {
  const isUrdu = lang === "ur";

  // Calculate SVG sparkline points
  const width = 280;
  const height = 64;
  const values = sparkline.map((p) => p.value);
  const min = Math.min(...values, 0);
  const max = Math.max(...values, 100);
  const range = max - min || 1;

  const points = values
    .map((val, i) => {
      const x = (i / (values.length - 1)) * width;
      const y = height - ((val - min) / range) * (height - 12) - 6;
      return `${x},${y}`;
    })
    .join(" ");

  return (
    <div className="rounded-2xl border border-[var(--sky-200)] bg-[var(--cream-50)] p-5 sm:p-6 shadow-xs flex flex-col justify-between space-y-4">
      {/* Top Header */}
      <div className="flex items-center justify-between">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[var(--slate-500)] flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[var(--green-700)]" />
            <span>{isUrdu ? "کل رقم جو گاہکوں سے لینی ہے" : "Total Customer Receivable"}</span>
          </span>
          {showUrduSecondary && !isUrdu && (
            <span className="font-urdu text-[11px] text-[var(--slate-500)] block mt-0.5">
              کل رقم جو گاہکوں سے لینی ہے (لینا ہے)
            </span>
          )}
        </div>

        <Link
          href="/reports"
          className="text-xs font-semibold text-[var(--blue-600)] hover:text-[var(--blue-700)] hover:underline inline-flex items-center gap-1 transition"
        >
          <span>{isUrdu ? "ایجنگ رپورٹ دیکھیں" : "View ageing"}</span>
          <ChevronRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Main Balance & Sparkline Row */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pt-1">
        <div className="space-y-1.5">
          <div className="text-3xl sm:text-4xl font-extrabold font-mono text-[var(--green-700)] tracking-tight tabular-nums">
            <NumberTicker value={amountRupees} prefix="Rs " />
          </div>

          {/* Change vs last week chip */}
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[var(--green-100)] text-[var(--green-700)] text-xs font-semibold">
              <ArrowUpRight className="h-3.5 w-3.5" />
              <span>{changeText}</span>
            </span>
            <span className="text-xs text-[var(--slate-500)]">vs last week</span>
          </div>
        </div>

        {/* 30-Day Sparkline SVG */}
        <div className="w-full sm:w-auto flex flex-col items-end">
          <div className="text-[10px] text-[var(--slate-500)] font-mono mb-1">
            30-day recovery trend
          </div>
          <svg
            width={width}
            height={height}
            className="overflow-visible stroke-[var(--green-700)] fill-none"
            viewBox={`0 0 ${width} ${height}`}
          >
            {/* Gradient Area fill */}
            <defs>
              <linearGradient id="heroSparklineGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--kkgs-pine)" stopOpacity="0.25" />
                <stop offset="100%" stopColor="var(--kkgs-pine)" stopOpacity="0.0" />
              </linearGradient>
            </defs>

            {/* Shaded Area */}
            <polygon
              points={`0,${height} ${points} ${width},${height}`}
              fill="url(#heroSparklineGrad)"
              className="stroke-none"
            />

            {/* Line */}
            <polyline
              points={points}
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* End Point Dot */}
            {points && (
              <circle
                cx={points.split(" ").slice(-1)[0].split(",")[0]}
                cy={points.split(" ").slice(-1)[0].split(",")[1]}
                r="4"
                className="fill-[var(--green-700)] stroke-[var(--cream-50)] stroke-2"
              />
            )}
          </svg>
        </div>
      </div>
    </div>
  );
}
