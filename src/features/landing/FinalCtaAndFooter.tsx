import Link from "next/link";
import { Download, ArrowUpRight, Globe } from "lucide-react";
import { PixelSprite, AsciiArt } from "@/components/art";
import { wordmarkBanner, divider } from "@/lib/art/ascii";
import type { LandingCopy } from "./copy";

export function FinalCtaAndFooter({
  copy,
  versionName,
}: {
  copy: LandingCopy;
  versionName: string;
}) {
  return (
    <>
      <section className="py-12 sm:py-16">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center rounded-3xl border border-[var(--line)] bg-[var(--card)] px-6 py-10 text-center shadow-[var(--shadow-sm)] sm:px-10 sm:py-14">
            <div className="mb-5 inline-flex h-20 w-20 items-center justify-center rounded-2xl border border-[var(--line)] bg-[var(--paper)]">
              <PixelSprite name="shop_front" scale={3} />
            </div>

            <p className="font-[var(--font-pixel)] text-xs uppercase tracking-[0.08em] text-[var(--kkgs-slate)] sm:text-sm">
              {copy.finalCta.kicker}
            </p>
            <h2 className="mt-2 max-w-2xl font-[var(--font-display)] text-2xl font-bold text-[var(--kkgs-pine)] sm:text-4xl">
              {copy.finalCta.title}
            </h2>
            <p className="mt-3 max-w-xl text-sm text-[var(--kkgs-slate)] sm:text-base">
              {copy.finalCta.subtitle}
            </p>

            <div className="mt-7 grid w-full max-w-md grid-cols-1 gap-3 sm:flex sm:w-auto sm:max-w-none sm:justify-center">
              <a
                href="#download"
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-[10px] bg-[var(--primary)] px-6 text-base font-semibold text-[var(--primary-fg)] hover:bg-[var(--primary-hover)]"
              >
                <Download className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span>{copy.finalCta.ctaDownload}</span>
              </a>
              <Link
                href="/app"
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-[10px] border border-[var(--kkgs-pine)] bg-[var(--card)] px-6 text-base font-semibold text-[var(--kkgs-pine)] hover:bg-[var(--accent-soft)]"
              >
                <span>{copy.finalCta.ctaWebApp}</span>
                <ArrowUpRight className="h-5 w-5 shrink-0" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-[var(--line)] bg-[var(--card)] py-10">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
            <div>
              <p className="font-[var(--font-display)] text-base font-bold text-[var(--kkgs-pine)]">
                {copy.footer.shopName}
              </p>
              <p className="mt-1 text-sm text-[var(--kkgs-slate)]">
                {copy.footer.tagline}
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-4 text-sm">
                <Link
                  href="/privacy"
                  className="text-[var(--kkgs-pine)] underline-offset-4 hover:underline"
                >
                  {copy.footer.privacy}
                </Link>
                <Link
                  href="/terms"
                  className="text-[var(--kkgs-pine)] underline-offset-4 hover:underline"
                >
                  {copy.footer.terms}
                </Link>
                <Link
                  href="/cookies"
                  className="text-[var(--kkgs-pine)] underline-offset-4 hover:underline"
                >
                  {copy.footer.cookies}
                </Link>
                <Link
                  href="/data-deletion"
                  className="text-[var(--kkgs-pine)] underline-offset-4 hover:underline"
                >
                  {copy.footer.dataDeletion}
                </Link>
                <a
                  href={`mailto:${copy.footer.contactEmail}`}
                  className="text-[var(--kkgs-pine)] underline-offset-4 hover:underline"
                >
                  {copy.footer.contact}
                </a>
                <Link
                  href={copy.nav.switchLangHref}
                  className="inline-flex items-center gap-1.5 font-semibold text-[var(--kkgs-pine)] underline-offset-4 hover:underline"
                >
                  <Globe className="h-4 w-4" aria-hidden="true" />
                  <span>{copy.nav.switchLangLabel}</span>
                </Link>
              </div>
            </div>

            <div dir="ltr" className="overflow-hidden" aria-hidden="true">
              <AsciiArt
                scene={wordmarkBanner}
                className="text-[10px] text-[var(--kkgs-pine)] sm:text-xs"
              />
            </div>
          </div>

          <div className="my-6 flex justify-center overflow-hidden" aria-hidden="true">
            <AsciiArt
              lines={[divider]}
              className="text-xs text-[var(--kkgs-mist)]"
            />
          </div>

          <div className="flex flex-col justify-between gap-2 text-xs text-[var(--kkgs-slate)] sm:flex-row sm:items-center">
            <p>{copy.footer.legalNotice}</p>
            <p dir="ltr" className="font-[var(--font-pixel)] text-xs text-[var(--kkgs-pine)]">
              {copy.footer.versionPrefix} v{versionName}
            </p>
          </div>
        </div>
      </footer>
    </>
  );
}
