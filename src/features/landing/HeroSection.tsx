import Link from "next/link";
import { Check, Download, ArrowUpRight, Store } from "lucide-react";
import { LandingStreetScene, PixelSprite } from "@/components/art";
import type { LandingCopy } from "./copy";

export function HeroSection({ copy }: { copy: LandingCopy }) {
  const isRtl = copy.dir === "rtl";

  return (
    <section className="relative overflow-hidden border-b border-[var(--line)] pb-12 pt-10 sm:pb-16 sm:pt-14 lg:pb-20 lg:pt-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 border border-[var(--kkgs-pine)] bg-[var(--card)] px-3 py-1.5 shadow-[var(--shadow-pixel)]">
              <PixelSprite name="coin" scale={2} />
              <span
                className={
                  isRtl
                    ? "text-sm font-semibold text-[var(--kkgs-pine)]"
                    : "font-[var(--font-pixel)] text-sm uppercase tracking-[0.08em] text-[var(--kkgs-pine)]"
                }
              >
                {copy.hero.kicker}
              </span>
            </div>

            <h1
              className={
                isRtl
                  ? "urdu-prose mt-6 text-3xl font-bold leading-[1.6] text-[var(--kkgs-pine)] sm:text-5xl sm:leading-[1.5]"
                  : "mt-6 font-[var(--font-display)] text-4xl font-bold leading-[1.06] tracking-[-0.02em] text-[var(--kkgs-pine)] sm:text-5xl lg:text-6xl"
              }
            >
              {copy.hero.headline}
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-relaxed text-[var(--kkgs-slate)] sm:text-lg">
              {copy.hero.subheadline}
            </p>

            <div className="mt-8 grid grid-cols-1 gap-3 sm:flex sm:flex-wrap sm:items-center">
              <a
                href="#download"
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-[10px] bg-[var(--primary)] px-6 text-base font-semibold text-[var(--primary-fg)] shadow-[var(--shadow-sm)] transition-transform active:scale-[0.98] hover:bg-[var(--primary-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]"
              >
                <Download className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span>{copy.hero.ctaDownload}</span>
              </a>
              <Link
                href="/app"
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-[10px] border border-[var(--kkgs-pine)] bg-[var(--card)] px-6 text-base font-semibold text-[var(--kkgs-pine)] shadow-[var(--shadow-sm)] transition-transform active:scale-[0.98] hover:bg-[var(--accent-soft)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]"
              >
                <span>{copy.hero.ctaWebApp}</span>
                <ArrowUpRight className="h-5 w-5 shrink-0" aria-hidden="true" />
              </Link>
            </div>

            <ul className="mt-7 flex flex-wrap gap-2.5" aria-label="Highlights">
              {copy.hero.trustChips.map((chip) => (
                <li
                  key={chip}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-[var(--line)] bg-[var(--card)] px-3.5 py-1 text-sm font-medium text-[var(--kkgs-pine)]"
                >
                  <Check
                    className="h-4 w-4 shrink-0 text-[var(--success)]"
                    aria-hidden="true"
                  />
                  <span>{chip}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-5">
            <div className="mx-auto max-w-sm rounded-[20px] border-2 border-[var(--kkgs-pine)] bg-[var(--card)] p-4 shadow-[var(--shadow-md)]">
              <div className="flex items-center justify-between border-b border-[var(--line)] pb-3">
                <div className="flex items-center gap-2">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--accent-soft)] text-[var(--kkgs-pine)]">
                    <Store className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="font-[var(--font-display)] text-sm font-bold text-[var(--kkgs-pine)]">
                    {copy.hero.previewShopName}
                  </span>
                </div>
                <span className="rounded-full bg-[var(--success-bg)] px-2.5 py-0.5 text-xs font-semibold text-[var(--success)]">
                  /app
                </span>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2.5">
                <div className="rounded-xl border border-[var(--line)] bg-[var(--paper)] p-3">
                  <p className="text-xs text-[var(--kkgs-slate)]">
                    {copy.hero.previewCollectLabel}
                  </p>
                  <p
                    dir="ltr"
                    className="tabular-nums mt-1 font-[var(--font-display)] text-lg font-bold text-[var(--danger)]"
                  >
                    {copy.hero.previewCollectAmount}
                  </p>
                </div>
                <div className="rounded-xl border border-[var(--line)] bg-[var(--paper)] p-3">
                  <p className="text-xs text-[var(--kkgs-slate)]">
                    {copy.hero.previewPayableLabel}
                  </p>
                  <p
                    dir="ltr"
                    className="tabular-nums mt-1 font-[var(--font-display)] text-lg font-bold text-[var(--kkgs-pine)]"
                  >
                    {copy.hero.previewPayableAmount}
                  </p>
                </div>
              </div>

              <div className="mt-2.5 flex items-center justify-between rounded-xl border border-[var(--line)] bg-[var(--success-bg)]/55 px-3 py-2.5">
                <span className="text-xs font-medium text-[var(--kkgs-pine)]">
                  {copy.hero.previewTodayLabel}
                </span>
                <span
                  dir="ltr"
                  className="tabular-nums font-[var(--font-display)] text-base font-bold text-[var(--success)]"
                >
                  {copy.hero.previewTodayAmount}
                </span>
              </div>

              <div className="mt-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-[var(--kkgs-slate)]">
                  {copy.hero.previewRecentTitle}
                </p>
                <div className="mt-2 divide-y divide-[var(--line)] rounded-xl border border-[var(--line)] bg-[var(--paper)]">
                  <div className="flex items-center justify-between px-3 py-2.5">
                    <div>
                      <p className="text-sm font-semibold text-[var(--kkgs-pine)]">
                        {copy.hero.previewRow1Name}
                      </p>
                      <p className="text-xs text-[var(--kkgs-slate)]">
                        {copy.hero.previewRow1Meta}
                      </p>
                    </div>
                    <span
                      dir="ltr"
                      className="tabular-nums text-sm font-bold text-[var(--danger)]"
                    >
                      {copy.hero.previewRow1Amount}
                    </span>
                  </div>
                  <div className="flex items-center justify-between px-3 py-2.5">
                    <div>
                      <p className="text-sm font-semibold text-[var(--kkgs-pine)]">
                        {copy.hero.previewRow2Name}
                      </p>
                      <p className="text-xs text-[var(--kkgs-slate)]">
                        {copy.hero.previewRow2Meta}
                      </p>
                    </div>
                    <span
                      dir="ltr"
                      className="tabular-nums text-sm font-bold text-[var(--success)]"
                    >
                      {copy.hero.previewRow2Amount}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--card)] p-2 shadow-[var(--shadow-sm)] sm:p-3">
          <LandingStreetScene className="w-full" scale={3} />
        </div>
      </div>
    </section>
  );
}
