import Link from "next/link";
import { Home, Download, ArrowUpRight } from "lucide-react";
import { AsciiArt } from "@/components/art";
import { scene404 } from "@/lib/art/ascii";
import { getLandingCopy } from "./copy";
import type { LandingLocale } from "./types";
import { LandingNavbar } from "./LandingNavbar";

export function LandingNotFound({ locale }: { locale: LandingLocale }) {
  const copy = getLandingCopy(locale);
  const homeHref = locale === "ur" ? "/ur" : "/";
  const downloadHref = locale === "ur" ? "/ur#download" : "/#download";

  return (
    <div
      dir={copy.dir}
      lang={locale}
      className="flex min-h-screen flex-col bg-[var(--paper)] text-[var(--kkgs-pine)] [background-image:radial-gradient(var(--line)_1px,transparent_1px)] [background-size:24px_24px]"
    >
      <LandingNavbar copy={copy} />

      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center px-4 py-14 text-center sm:px-6">
        <div
          dir="ltr"
          className="mb-6 rounded-2xl border-2 border-[var(--kkgs-pine)] bg-[var(--card)] p-5 shadow-[var(--shadow-pixel)]"
        >
          <AsciiArt
            scene={scene404}
            align="center"
            label={copy.notFound.title}
            className="text-xs text-[var(--kkgs-pine)] sm:text-sm"
          />
          <span className="sr-only">{copy.notFound.title}</span>
        </div>

        <p className="font-[var(--font-pixel)] text-xs uppercase tracking-[0.08em] text-[var(--kkgs-slate)] sm:text-sm">
          {copy.notFound.kicker}
        </p>
        <h1 className="mt-2 font-[var(--font-display)] text-3xl font-bold text-[var(--kkgs-pine)] sm:text-4xl">
          {copy.notFound.title}
        </h1>
        <p className="mt-3 max-w-lg text-sm leading-relaxed text-[var(--kkgs-slate)] sm:text-base">
          {copy.notFound.body}
        </p>

        <div className="mt-8 grid w-full max-w-md grid-cols-1 gap-3 sm:flex sm:w-auto sm:max-w-none sm:flex-wrap sm:justify-center">
          <Link
            href={homeHref}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[10px] bg-[var(--primary)] px-5 text-sm font-semibold text-[var(--primary-fg)] hover:bg-[var(--primary-hover)]"
          >
            <Home className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{copy.notFound.backHome}</span>
          </Link>
          <Link
            href={downloadHref}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[10px] border border-[var(--kkgs-pine)] bg-[var(--card)] px-5 text-sm font-semibold text-[var(--kkgs-pine)] hover:bg-[var(--accent-soft)]"
          >
            <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{copy.notFound.downloadApk}</span>
          </Link>
          <Link
            href="/app"
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[10px] border border-[var(--line-strong)] bg-[var(--card)] px-5 text-sm font-semibold text-[var(--kkgs-pine)] hover:bg-[var(--muted-bg)]"
          >
            <span>{copy.notFound.openWebApp}</span>
            <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
          </Link>
        </div>
      </main>
    </div>
  );
}
