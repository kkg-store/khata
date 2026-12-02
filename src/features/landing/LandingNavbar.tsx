"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X, Globe, Download, ArrowUpRight } from "lucide-react";
import { PixelSprite } from "@/components/art";
import type { LandingCopy } from "./copy";

export function LandingNavbar({ copy }: { copy: LandingCopy }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const homeHref = copy.locale === "ur" ? "/ur" : "/";
  const downloadHref = copy.locale === "ur" ? "/ur#download" : "#download";

  const navLinks = [
    { href: "#features", label: copy.nav.features },
    { href: "#how-it-works", label: copy.nav.howItWorks },
    { href: "#screens", label: copy.nav.screens },
    { href: downloadHref, label: copy.nav.download },
    { href: "#faq", label: copy.nav.faq },
  ];

  return (
    <header className="sticky top-0 z-20 border-b border-[var(--line)] bg-[var(--paper)]/95 backdrop-blur-sm supports-[backdrop-filter]:bg-[var(--paper)]/85">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <Link
          href={homeHref}
          className="flex min-h-[44px] items-center gap-2.5 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]"
        >
          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center border border-[var(--kkgs-pine)] bg-[var(--card)] shadow-[var(--shadow-pixel)]">
            <PixelSprite name="ledger" scale={2} />
          </span>
          <span className="flex flex-col leading-tight">
            <span className="font-[var(--font-display)] text-base font-bold tracking-tight text-[var(--kkgs-pine)]">
              {copy.brandName}
            </span>
            <span className="hidden text-[12px] text-[var(--kkgs-slate)] sm:block">
              {copy.brandSubtitle}
            </span>
          </span>
        </Link>

        <nav
          aria-label="Primary"
          className="hidden items-center gap-6 lg:flex"
        >
          {navLinks.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-[var(--kkgs-slate)] transition-colors hover:text-[var(--kkgs-pine)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--ring)]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-2.5 lg:flex">
          <Link
            href={copy.nav.switchLangHref}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-[10px] border border-[var(--line-strong)] bg-[var(--card)] px-3 text-sm font-medium text-[var(--kkgs-pine)] transition-colors hover:bg-[var(--muted-bg)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]"
          >
            <Globe className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{copy.nav.switchLangLabel}</span>
          </Link>
          <Link
            href="/app"
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-[10px] border border-[var(--kkgs-pine)] bg-[var(--card)] px-3.5 text-sm font-semibold text-[var(--kkgs-pine)] transition-colors hover:bg-[var(--accent-soft)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]"
          >
            <span>{copy.nav.openWebApp}</span>
            <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
          </Link>
          <a
            href={downloadHref}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-[10px] bg-[var(--primary)] px-4 text-sm font-semibold text-[var(--primary-fg)] transition-colors hover:bg-[var(--primary-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]"
          >
            <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{copy.nav.downloadApk}</span>
          </a>
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          <Link
            href={copy.nav.switchLangHref}
            className="inline-flex min-h-[44px] items-center gap-1 rounded-[10px] border border-[var(--line-strong)] bg-[var(--card)] px-3 text-sm font-medium text-[var(--kkgs-pine)]"
          >
            <Globe className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{copy.nav.switchLangLabel}</span>
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? copy.nav.closeMenuLabel : copy.nav.menuLabel}
            className="inline-flex h-11 w-11 items-center justify-center rounded-[10px] border border-[var(--line-strong)] bg-[var(--card)] text-[var(--kkgs-pine)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-[var(--line)] bg-[var(--card)] px-4 py-4 lg:hidden">
          <nav aria-label="Mobile" className="flex flex-col gap-1">
            {navLinks.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="flex min-h-[44px] items-center rounded-lg px-3 text-base font-medium text-[var(--kkgs-pine)] hover:bg-[var(--muted-bg)]"
              >
                {item.label}
              </a>
            ))}
          </nav>
          <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <Link
              href="/app"
              onClick={() => setMobileOpen(false)}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[10px] border border-[var(--kkgs-pine)] bg-[var(--card)] px-4 text-sm font-semibold text-[var(--kkgs-pine)]"
            >
              <span>{copy.nav.openWebApp}</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <a
              href={downloadHref}
              onClick={() => setMobileOpen(false)}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[10px] bg-[var(--primary)] px-4 text-sm font-semibold text-[var(--primary-fg)]"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>{copy.nav.downloadApk}</span>
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
