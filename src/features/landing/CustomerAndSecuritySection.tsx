import Link from "next/link";
import { ShieldCheck, ArrowUpRight, Check } from "lucide-react";
import { PixelSprite, AsciiArt } from "@/components/art";
import { dividers } from "@/lib/art/ascii";
import type { LandingCopy } from "./copy";

export function CustomerAndSecuritySection({ copy }: { copy: LandingCopy }) {
  return (
    <section className="py-12 sm:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="flex flex-col justify-between rounded-2xl border border-[var(--line)] bg-[var(--card)] p-6 shadow-[var(--shadow-sm)] sm:p-8">
            <div>
              <p className="font-[var(--font-pixel)] text-xs uppercase tracking-[0.08em] text-[var(--kkgs-slate)] sm:text-sm">
                {copy.customersSection.kicker}
              </p>
              <h2 className="mt-1.5 font-[var(--font-display)] text-2xl font-bold text-[var(--kkgs-pine)] sm:text-3xl">
                {copy.customersSection.title}
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-[var(--kkgs-slate)] sm:text-base">
                {copy.customersSection.subtitle}
              </p>

              <ul className="mt-6 space-y-4">
                {copy.customersSection.points.map((pt) => (
                  <li key={pt.title} className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--success-bg)] text-[var(--success)]">
                      <Check className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div>
                      <h3 className="text-sm font-bold text-[var(--kkgs-pine)]">
                        {pt.title}
                      </h3>
                      <p className="mt-0.5 text-sm text-[var(--kkgs-slate)]">
                        {pt.body}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-8">
              <Link
                href="/me"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-[10px] border border-[var(--kkgs-pine)] bg-[var(--paper)] px-5 text-sm font-semibold text-[var(--kkgs-pine)] transition-colors hover:bg-[var(--accent-soft)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]"
              >
                <span>{copy.customersSection.ctaLabel}</span>
                <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-2xl border border-[var(--line)] bg-[var(--card)] p-6 shadow-[var(--shadow-sm)] sm:p-8">
            <div>
              <div className="flex items-center justify-between gap-4">
                <p className="font-[var(--font-pixel)] text-xs uppercase tracking-[0.08em] text-[var(--kkgs-slate)] sm:text-sm">
                  {copy.securitySection.kicker}
                </p>
                <PixelSprite name="shield" scale={2} />
              </div>
              <h2 className="mt-1.5 font-[var(--font-display)] text-2xl font-bold text-[var(--kkgs-pine)] sm:text-3xl">
                {copy.securitySection.title}
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-[var(--kkgs-slate)] sm:text-base">
                {copy.securitySection.subtitle}
              </p>

              <ul className="mt-6 space-y-3">
                {copy.securitySection.bullets.map((bullet) => (
                  <li key={bullet} className="flex items-start gap-2.5 text-sm text-[var(--kkgs-pine)]">
                    <ShieldCheck
                      className="mt-0.5 h-4 w-4 shrink-0 text-[var(--success)]"
                      aria-hidden="true"
                    />
                    <span className="leading-relaxed">{bullet}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-8">
              <Link
                href="/privacy"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-[10px] border border-[var(--line-strong)] bg-[var(--paper)] px-5 text-sm font-semibold text-[var(--kkgs-pine)] transition-colors hover:bg-[var(--muted-bg)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]"
              >
                <span>{copy.securitySection.privacyLinkLabel}</span>
                <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-12 flex justify-center overflow-hidden" aria-hidden="true">
          <AsciiArt
            lines={[dividers.doubleDash]}
            className="text-xs text-[var(--kkgs-stone)]"
          />
        </div>
      </div>
    </section>
  );
}
