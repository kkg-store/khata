"use client";

import { useEffect, useRef, useState } from "react";
import { PixelSprite, AsciiArt } from "@/components/art";
import { dividers } from "@/lib/art/ascii";
import type { LandingCopy } from "./copy";

export function HowItWorksSection({ copy }: { copy: LandingCopy }) {
  const sectionRef = useRef<HTMLElement>(null);
  const [scrollStep, setScrollStep] = useState(0);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches) return;

    const onScroll = () => {
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const progress = Math.max(
        0,
        Math.min(1, (window.innerHeight - rect.top) / (window.innerHeight + rect.height))
      );
      setScrollStep(Math.min(2, Math.floor(progress * 3)));
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <section
      id="how-it-works"
      ref={sectionRef}
      className="scroll-mt-20 py-12 sm:py-16"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <p className="font-[var(--font-pixel)] text-xs uppercase tracking-[0.08em] text-[var(--kkgs-slate)] sm:text-sm">
              {copy.howItWorks.kicker}
            </p>
            <h2 className="mt-1.5 font-[var(--font-display)] text-2xl font-bold text-[var(--kkgs-pine)] sm:text-4xl">
              {copy.howItWorks.title}
            </h2>
            <p className="mt-2.5 text-base text-[var(--kkgs-slate)]">
              {copy.howItWorks.subtitle}
            </p>
          </div>

          <div
            aria-hidden="true"
            className="hidden items-center gap-2 rounded-xl border border-[var(--line)] bg-[var(--card)] px-3 py-2 sm:inline-flex"
          >
            <PixelSprite name="ledger_flip" scale={2} fps={scrollStep + 4} />
          </div>
        </div>

        <ol className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
          {copy.howItWorks.steps.map((step, index) => (
            <li
              key={step.stepNumber}
              className={`rounded-2xl border bg-[var(--card)] p-6 transition-colors ${
                scrollStep === index
                  ? "border-[var(--kkgs-pine)] shadow-[var(--shadow-sm)]"
                  : "border-[var(--line)]"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-[var(--font-pixel)] text-sm font-bold text-[var(--kkgs-slate)]">
                  {step.stepNumber}
                </span>
                <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[var(--line)] bg-[var(--paper)]">
                  <PixelSprite name={step.sprite} scale={2} />
                </div>
              </div>
              <h3 className="mt-4 font-[var(--font-display)] text-lg font-bold text-[var(--kkgs-pine)]">
                {step.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--kkgs-slate)]">
                {step.body}
              </p>
            </li>
          ))}
        </ol>

        <div className="mt-12 flex justify-center overflow-hidden" aria-hidden="true">
          <AsciiArt
            lines={[dividers.dots]}
            className="text-xs text-[var(--kkgs-stone)]"
          />
        </div>
      </div>
    </section>
  );
}
