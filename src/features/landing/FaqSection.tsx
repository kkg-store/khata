"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { AsciiArt } from "@/components/art";
import { divider } from "@/lib/art/ascii";
import type { LandingCopy } from "./copy";

export function FaqSection({ copy }: { copy: LandingCopy }) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faq" className="scroll-mt-20 py-12 sm:py-16">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="text-start">
          <p className="font-[var(--font-pixel)] text-xs uppercase tracking-[0.08em] text-[var(--kkgs-slate)] sm:text-sm">
            {copy.faq.kicker}
          </p>
          <h2 className="mt-1.5 font-[var(--font-display)] text-2xl font-bold text-[var(--kkgs-pine)] sm:text-4xl">
            {copy.faq.title}
          </h2>
        </div>

        <div className="mt-8 divide-y divide-[var(--line)] overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--card)]">
          {copy.faq.items.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div key={item.q}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="flex min-h-[56px] w-full items-center justify-between gap-4 px-5 py-4 text-start font-[var(--font-display)] text-base font-semibold text-[var(--kkgs-pine)] transition-colors hover:bg-[var(--muted-bg)]/60 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--ring)] sm:px-6"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`h-5 w-5 shrink-0 text-[var(--kkgs-slate)] transition-transform duration-200 ${
                      isOpen ? "rotate-180" : ""
                    }`}
                    aria-hidden="true"
                  />
                </button>
                {isOpen && (
                  <div className="border-t border-[var(--line)] bg-[var(--paper)]/60 px-5 py-4 text-sm leading-relaxed text-[var(--kkgs-slate)] sm:px-6">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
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
