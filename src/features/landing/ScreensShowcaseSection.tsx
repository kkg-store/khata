"use client";

import { useState } from "react";
import { Store, UserCheck, CheckCircle2, CreditCard, FileDown } from "lucide-react";
import { AsciiArt } from "@/components/art";
import { divider } from "@/lib/art/ascii";
import type { LandingCopy } from "./copy";

export function ScreensShowcaseSection({ copy }: { copy: LandingCopy }) {
  const [activeTab, setActiveTab] = useState<"owner" | "customer">("owner");

  return (
    <section id="screens" className="scroll-mt-20 py-12 sm:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <p className="font-[var(--font-pixel)] text-xs uppercase tracking-[0.08em] text-[var(--kkgs-slate)] sm:text-sm">
              {copy.screens.kicker}
            </p>
            <h2 className="mt-1.5 font-[var(--font-display)] text-2xl font-bold text-[var(--kkgs-pine)] sm:text-4xl">
              {copy.screens.title}
            </h2>
            <p className="mt-2.5 text-base text-[var(--kkgs-slate)]">
              {copy.screens.subtitle}
            </p>
          </div>

          <div
            role="tablist"
            aria-label={copy.screens.title}
            className="inline-flex rounded-xl border border-[var(--line-strong)] bg-[var(--card)] p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "owner"}
              onClick={() => setActiveTab("owner")}
              className={`inline-flex min-h-[40px] items-center gap-2 rounded-lg px-4 text-sm font-semibold transition-colors ${
                activeTab === "owner"
                  ? "bg-[var(--primary)] text-[var(--primary-fg)]"
                  : "text-[var(--kkgs-slate)] hover:text-[var(--kkgs-pine)]"
              }`}
            >
              <Store className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{copy.screens.ownerTab}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "customer"}
              onClick={() => setActiveTab("customer")}
              className={`inline-flex min-h-[40px] items-center gap-2 rounded-lg px-4 text-sm font-semibold transition-colors ${
                activeTab === "customer"
                  ? "bg-[var(--primary)] text-[var(--primary-fg)]"
                  : "text-[var(--kkgs-slate)] hover:text-[var(--kkgs-pine)]"
              }`}
            >
              <UserCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{copy.screens.customerTab}</span>
            </button>
          </div>
        </div>

        <div className="mt-8 rounded-2xl border-2 border-[var(--kkgs-pine)] bg-[var(--card)] p-4 shadow-[var(--shadow-md)] sm:p-6">
          {activeTab === "owner" ? (
            <div role="tabpanel" aria-label={copy.screens.ownerTab}>
              <p className="mb-4 text-sm font-medium text-[var(--kkgs-slate)]">
                {copy.screens.ownerCaption}
              </p>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {copy.screens.ownerCards.map((card) => (
                  <div
                    key={card.label}
                    className="rounded-xl border border-[var(--line)] bg-[var(--paper)] p-4"
                  >
                    <p className="text-xs font-medium text-[var(--kkgs-slate)]">
                      {card.label}
                    </p>
                    <p
                      dir="ltr"
                      className="tabular-nums mt-1 font-[var(--font-display)] text-2xl font-bold text-[var(--kkgs-pine)]"
                    >
                      {card.value}
                    </p>
                    <p className="mt-1 text-xs text-[var(--kkgs-slate)]">
                      {card.note}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-4 rounded-xl border border-[var(--line)] bg-[var(--paper)] p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-[var(--kkgs-slate)]">
                  {copy.screens.ownerListTitle}
                </p>
                <div className="mt-2.5 divide-y divide-[var(--line)]">
                  {copy.screens.ownerRows.map((row) => (
                    <div
                      key={row.name}
                      className="flex items-center justify-between py-2.5 text-sm"
                    >
                      <div>
                        <span className="font-semibold text-[var(--kkgs-pine)]">
                          {row.name}
                        </span>
                        <span className="ms-2 rounded-full bg-[var(--muted-bg)] px-2 py-0.5 text-xs text-[var(--kkgs-slate)]">
                          {row.status}
                        </span>
                      </div>
                      <span
                        dir="ltr"
                        className="tabular-nums font-semibold text-[var(--kkgs-pine)]"
                      >
                        {row.amount}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div role="tabpanel" aria-label={copy.screens.customerTab}>
              <p className="mb-4 text-sm font-medium text-[var(--kkgs-slate)]">
                {copy.screens.customerCaption}
              </p>
              <div className="mx-auto max-w-xl rounded-2xl border border-[var(--line)] bg-[var(--paper)] p-5">
                <p className="text-xs font-semibold uppercase tracking-wide text-[var(--kkgs-slate)]">
                  {copy.screens.customerHeader}
                </p>
                <div className="mt-3 rounded-xl border border-[var(--line)] bg-[var(--card)] p-4">
                  <p className="text-sm text-[var(--kkgs-slate)]">
                    {copy.screens.customerBalanceLabel}
                  </p>
                  <p
                    dir="ltr"
                    className="tabular-nums mt-1 font-[var(--font-display)] text-3xl font-bold text-[var(--kkgs-pine)]"
                  >
                    {copy.screens.customerBalanceValue}
                  </p>
                </div>

                <div className="mt-3 rounded-xl border border-[var(--warning)]/30 bg-[var(--warning-bg)] p-4">
                  <p className="text-sm font-semibold text-[var(--kkgs-pine)]">
                    {copy.screens.customerConfirmLabel}
                  </p>
                  <p className="mt-1 text-xs text-[var(--kkgs-slate)]">
                    {copy.screens.customerConfirmNote}
                  </p>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-3">
                  <span className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg bg-[var(--primary)] px-3 text-xs font-semibold text-[var(--primary-fg)]">
                    <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{copy.screens.customerActions[0]}</span>
                  </span>
                  <span className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg border border-[var(--kkgs-pine)] bg-[var(--card)] px-3 text-xs font-semibold text-[var(--kkgs-pine)]">
                    <CreditCard className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{copy.screens.customerActions[1]}</span>
                  </span>
                  <span className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg border border-[var(--line-strong)] bg-[var(--card)] px-3 text-xs font-semibold text-[var(--kkgs-pine)]">
                    <FileDown className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{copy.screens.customerActions[2]}</span>
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="mt-12 flex justify-center overflow-hidden" aria-hidden="true">
          <AsciiArt
            lines={[divider]}
            className="text-xs text-[var(--kkgs-stone)]"
          />
        </div>
      </div>
    </section>
  );
}
