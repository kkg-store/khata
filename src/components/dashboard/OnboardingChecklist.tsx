"use client";

import Link from "next/link";
import { Check, ArrowRight, Sparkles } from "lucide-react";
import type { DashboardData } from "@/lib/ledger/dashboard-selector";

export function OnboardingChecklist({
  progress,
}: {
  progress: DashboardData["onboardingProgress"];
}) {
  if (!progress || progress.completedCount === progress.totalCount) {
    return null;
  }

  const percentage = Math.round(
    (progress.completedCount / Math.max(1, progress.totalCount)) * 100
  );

  return (
    <div className="rounded-2xl border border-[var(--sky-200)] bg-[var(--cream-50)] p-6 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[var(--sky-200)] pb-5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--sky-100)] text-[var(--blue-600)]">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-serif text-base font-bold text-[var(--slate-900)]">
              Welcome to KKGS Khata Setup
            </h2>
            <p className="text-xs text-[var(--slate-500)]">
              Complete these steps to activate your digital store ledger and POS.
            </p>
          </div>
        </div>

        {/* Progress Pill */}
        <div className="flex items-center gap-3 self-start sm:self-auto">
          <div className="text-end">
            <span className="font-mono text-xs font-bold text-[var(--blue-600)]">
              {progress.completedCount} / {progress.totalCount} completed
            </span>
            <div className="h-2 w-32 rounded-full bg-[var(--sky-100)] overflow-hidden mt-1">
              <div
                className="h-full bg-[var(--blue-600)] transition-all duration-500"
                style={{ width: `${percentage}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        {progress.steps.map((step) => (
          <Link
            key={step.id}
            href={step.href}
            className={`group flex items-start gap-3 rounded-xl border p-3 text-xs transition ${
              step.completed
                ? "border-[var(--green-200)] bg-[var(--green-100)]/40 text-[var(--green-800)]"
                : "border-[var(--sky-200)] bg-[var(--cream-100)] hover:bg-[var(--sky-100)]/60 text-[var(--slate-800)]"
            }`}
          >
            <div
              className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full mt-0.5 ${
                step.completed
                  ? "bg-[var(--green-700)] text-[var(--cream-50)]"
                  : "border border-[var(--sky-200)] bg-[var(--cream-50)] text-[var(--slate-400)]"
              }`}
            >
              {step.completed ? <Check className="h-3 w-3" /> : null}
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-semibold truncate">{step.title}</div>
              <div className="text-[10px] text-[var(--slate-500)] mt-0.5">
                {step.titleUrdu}
              </div>
            </div>
            {!step.completed && (
              <ArrowRight className="h-3.5 w-3.5 text-[var(--slate-400)] group-hover:translate-x-0.5 transition-transform shrink-0 mt-0.5" />
            )}
          </Link>
        ))}
      </div>
    </div>
  );
}
