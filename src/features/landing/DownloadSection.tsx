"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import {
  Download,
  ArrowUpRight,
  Copy,
  Check,
  ChevronDown,
  Info,
  Smartphone,
  ShieldAlert,
  LifeBuoy,
} from "lucide-react";
import { PixelSprite, AsciiArt } from "@/components/art";
import { loadingBarFrames } from "@/lib/art/ascii";
import type { LandingCopy } from "./copy";
import type { ApkReleaseManifest } from "./types";

interface DownloadSectionProps {
  copy: LandingCopy;
  manifest: ApkReleaseManifest;
  qrSvg: string;
}

const EMPTY_SHA256 =
  "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855";
const LOCAL_APK_PATH_RE = /^\/apk\/[a-zA-Z0-9._-]+\.apk$/;

function validateApkPath(apkPath: string): { valid: boolean; isExternal: boolean } {
  if (LOCAL_APK_PATH_RE.test(apkPath)) {
    return { valid: true, isExternal: false };
  }
  try {
    const parsed = new URL(apkPath);
    if (parsed.protocol === "https:") {
      return { valid: true, isExternal: true };
    }
  } catch {
    // Invalid URL
  }
  return { valid: false, isExternal: false };
}

function subscribeNoop() {
  return () => {};
}

function getDeviceSnapshot(): "android" | "ios" | "desktop" {
  if (typeof navigator === "undefined") return "desktop";
  const ua = navigator.userAgent || "";
  if (/android/i.test(ua)) return "android";
  if (/iphone|ipad|ipod/i.test(ua)) return "ios";
  return "desktop";
}

function getServerDeviceSnapshot(): "android" | "ios" | "desktop" {
  return "desktop";
}

export function DownloadSection({ copy, manifest, qrSvg }: DownloadSectionProps) {
  const device = useSyncExternalStore(
    subscribeNoop,
    getDeviceSnapshot,
    getServerDeviceSnapshot
  );
  const [copiedSha, setCopiedSha] = useState(false);
  const [changelogOpen, setChangelogOpen] = useState(false);

  const handleCopySha = async () => {
    try {
      await navigator.clipboard.writeText(manifest.sha256);
      setCopiedSha(true);
      setTimeout(() => setCopiedSha(false), 2000);
    } catch {
      // Clipboard may be unavailable in restricted contexts
    }
  };

  const changelogItems =
    copy.locale === "ur" ? manifest.changelog.ur : manifest.changelog.en;

  const apkPathCheck = validateApkPath(manifest.apkPath);
  const isApkPending =
    Boolean(manifest.isPlaceholder) ||
    manifest.sha256.toLowerCase() === EMPTY_SHA256 ||
    !apkPathCheck.valid;

  const apkAction = isApkPending ? (
    <button
      type="button"
      disabled
      aria-disabled="true"
      className="inline-flex min-h-[48px] cursor-not-allowed items-center justify-center gap-2 rounded-[10px] border border-[var(--line-strong)] bg-[var(--muted-bg)] px-6 text-base font-semibold text-[var(--kkgs-slate)] opacity-75"
    >
      <Download className="h-5 w-5 shrink-0" aria-hidden="true" />
      <span>{copy.download.apkPendingLabel}</span>
    </button>
  ) : (
    <a
      href={manifest.apkPath}
      download={!apkPathCheck.isExternal ? true : undefined}
      target={apkPathCheck.isExternal ? "_blank" : undefined}
      rel={apkPathCheck.isExternal ? "noopener noreferrer" : undefined}
      className={`inline-flex min-h-[48px] items-center justify-center gap-2 rounded-[10px] px-6 text-base font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)] ${
        device === "android"
          ? "bg-[var(--primary)] text-[var(--primary-fg)] hover:bg-[var(--primary-hover)]"
          : "border border-[var(--kkgs-pine)] bg-[var(--card)] text-[var(--kkgs-pine)] hover:bg-[var(--accent-soft)]"
      }`}
    >
      <Download className="h-5 w-5 shrink-0" aria-hidden="true" />
      <span>
        {copy.download.apkButton} (v{manifest.versionName})
      </span>
    </a>
  );

  const webAction = (
    <Link
      href="/app"
      className={`inline-flex min-h-[48px] items-center justify-center gap-2 rounded-[10px] px-6 text-base font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)] ${
        device !== "android"
          ? "bg-[var(--primary)] text-[var(--primary-fg)] hover:bg-[var(--primary-hover)]"
          : "border border-[var(--kkgs-pine)] bg-[var(--card)] text-[var(--kkgs-pine)] hover:bg-[var(--accent-soft)]"
      }`}
    >
      <span>{copy.download.webAppButton}</span>
      <ArrowUpRight className="h-5 w-5 shrink-0" aria-hidden="true" />
    </Link>
  );

  return (
    <section id="download" className="scroll-mt-20 py-12 sm:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl border-2 border-[var(--kkgs-pine)] bg-[var(--card)] p-6 shadow-[var(--shadow-md)] sm:p-10">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            {/* Left: Pixel phone + ASCII progress bar + QR */}
            <div className="flex flex-col items-center justify-between gap-6 rounded-2xl border border-[var(--line)] bg-[var(--paper)] p-6 text-center lg:col-span-5">
              <div className="flex flex-col items-center gap-4">
                <div className="inline-flex h-24 w-24 items-center justify-center rounded-2xl border border-[var(--line)] bg-[var(--card)] shadow-[var(--shadow-pixel)]">
                  <PixelSprite name="phone" scale={3} />
                </div>
                <div dir="ltr" className="overflow-hidden">
                  <AsciiArt
                    animate="frames"
                    frames={loadingBarFrames}
                    speed={360}
                    align="center"
                    label="APK download readiness indicator"
                    className="text-xs text-[var(--kkgs-pine)]"
                  />
                </div>
              </div>

              <div className="w-full max-w-[220px] rounded-2xl border border-[var(--line)] bg-[var(--card)] p-4">
                <div
                  className="mx-auto h-36 w-36 overflow-hidden rounded-lg bg-white p-1 [&>svg]:h-full [&>svg]:w-full"
                  aria-hidden="true"
                  dangerouslySetInnerHTML={{ __html: qrSvg }}
                />
                <p className="mt-3 text-sm font-bold text-[var(--kkgs-pine)]">
                  {copy.download.qrTitle}
                </p>
                <p className="mt-1 text-xs text-[var(--kkgs-slate)]">
                  {copy.download.qrSubtitle}
                </p>
              </div>
            </div>

            {/* Right: Device-aware buttons, release facts, install steps */}
            <div className="lg:col-span-7">
              <p className="font-[var(--font-pixel)] text-xs uppercase tracking-[0.08em] text-[var(--kkgs-slate)] sm:text-sm">
                {copy.download.kicker}
              </p>
              <h2 className="mt-1.5 font-[var(--font-display)] text-2xl font-bold text-[var(--kkgs-pine)] sm:text-4xl">
                {copy.download.title}
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-[var(--kkgs-slate)] sm:text-base">
                {copy.download.subtitle}
              </p>

              <div className="mt-6 grid grid-cols-1 gap-3 sm:flex sm:flex-wrap">
                {device === "android" ? (
                  <>
                    {apkAction}
                    {webAction}
                  </>
                ) : (
                  <>
                    {webAction}
                    {apkAction}
                  </>
                )}
              </div>

              {/* Release facts table */}
              <div className="mt-7 rounded-2xl border border-[var(--line)] bg-[var(--paper)] p-4 sm:p-5">
                <h3 className="text-xs font-semibold uppercase tracking-wide text-[var(--kkgs-slate)]">
                  {copy.download.factsTitle}
                </h3>
                <dl className="mt-3 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
                  <div>
                    <dt className="text-xs text-[var(--kkgs-slate)]">
                      {copy.download.versionLabel}
                    </dt>
                    <dd dir="ltr" className="tabular-nums font-bold text-[var(--kkgs-pine)]">
                      v{manifest.versionName} ({manifest.versionCode})
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[var(--kkgs-slate)]">
                      {copy.download.releaseDateLabel}
                    </dt>
                    <dd dir="ltr" className="tabular-nums font-semibold text-[var(--kkgs-pine)]">
                      {manifest.releaseDate}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[var(--kkgs-slate)]">
                      {copy.download.sizeLabel}
                    </dt>
                    <dd dir="ltr" className="tabular-nums font-semibold text-[var(--kkgs-pine)]">
                      {manifest.fileSizeLabel}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[var(--kkgs-slate)]">
                      {copy.download.minAndroidLabel}
                    </dt>
                    <dd dir="ltr" className="font-semibold text-[var(--kkgs-pine)]">
                      {manifest.minAndroid}
                    </dd>
                  </div>
                </dl>

                <div className="mt-4 flex flex-col gap-2 border-t border-[var(--line)] pt-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <p className="text-xs text-[var(--kkgs-slate)]">
                      {copy.download.shaLabel}
                    </p>
                    <p
                      dir="ltr"
                      className="truncate font-[var(--font-mono)] text-xs text-[var(--kkgs-pine)]"
                    >
                      {manifest.sha256}
                    </p>
                  </div>
                  {!isApkPending && (
                    <button
                      type="button"
                      onClick={handleCopySha}
                      className="inline-flex min-h-[38px] shrink-0 items-center justify-center gap-1.5 rounded-lg border border-[var(--line-strong)] bg-[var(--card)] px-3 text-xs font-semibold text-[var(--kkgs-pine)] hover:bg-[var(--muted-bg)]"
                    >
                      {copiedSha ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-[var(--success)]" aria-hidden="true" />
                          <span>{copy.download.copiedShaLabel}</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{copy.download.copyShaLabel}</span>
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>

              {/* Changelog accordion */}
              <div className="mt-4 overflow-hidden rounded-xl border border-[var(--line)] bg-[var(--paper)]">
                <button
                  type="button"
                  aria-expanded={changelogOpen}
                  onClick={() => setChangelogOpen((v) => !v)}
                  className="flex min-h-[44px] w-full items-center justify-between px-4 py-2.5 text-start text-sm font-semibold text-[var(--kkgs-pine)] hover:bg-[var(--muted-bg)]"
                >
                  <span>{copy.download.changelogTitle}</span>
                  <ChevronDown
                    className={`h-4 w-4 transition-transform ${
                      changelogOpen ? "rotate-180" : ""
                    }`}
                    aria-hidden="true"
                  />
                </button>
                {changelogOpen && (
                  <ul className="space-y-1.5 border-t border-[var(--line)] px-4 py-3 text-sm text-[var(--kkgs-slate)]">
                    {changelogItems.map((line) => (
                      <li key={line} className="flex items-start gap-2">
                        <span aria-hidden="true">•</span>
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Direct APK note */}
              <div className="mt-4 flex items-start gap-3 rounded-xl border border-[var(--warning)]/30 bg-[var(--warning-bg)]/60 p-4 text-sm text-[var(--kkgs-pine)]">
                <Info className="mt-0.5 h-5 w-5 shrink-0 text-[var(--warning)]" aria-hidden="true" />
                <div>
                  <p className="font-bold">{copy.download.directApkNoteTitle}</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-[var(--kkgs-slate)] sm:text-sm">
                    {copy.download.directApkNoteBody}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* 3-step install guide + iOS + Permissions */}
          <div className="mt-10 grid grid-cols-1 gap-6 border-t border-[var(--line)] pt-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <h3 className="flex items-center gap-2 font-[var(--font-display)] text-lg font-bold text-[var(--kkgs-pine)]">
                <Smartphone className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span>{copy.download.installTitle}</span>
              </h3>
              <ol className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                {copy.download.installSteps.map((step) => (
                  <li
                    key={step.title}
                    className="rounded-xl border border-[var(--line)] bg-[var(--paper)] p-4"
                  >
                    <p className="text-sm font-bold text-[var(--kkgs-pine)]">
                      {step.title}
                    </p>
                    <p className="mt-1.5 text-xs leading-relaxed text-[var(--kkgs-slate)]">
                      {step.body}
                    </p>
                  </li>
                ))}
              </ol>

              <div className="mt-5 rounded-xl border border-[var(--line)] bg-[var(--paper)] p-4">
                <p className="text-sm font-bold text-[var(--kkgs-pine)]">
                  {copy.download.iosTitle}
                </p>
                <ol className="mt-2 list-inside list-decimal space-y-1 text-xs text-[var(--kkgs-slate)] sm:text-sm">
                  {copy.download.iosSteps.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ol>
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-2xl border border-[var(--line)] bg-[var(--paper)] p-5 lg:col-span-5">
              <div>
                <h3 className="flex items-center gap-2 font-[var(--font-display)] text-base font-bold text-[var(--kkgs-pine)]">
                  <ShieldAlert className="h-5 w-5 shrink-0" aria-hidden="true" />
                  <span>{copy.download.permissionsTitle}</span>
                </h3>
                <ul className="mt-3 space-y-2.5">
                  {manifest.permissions.map((perm) => (
                    <li key={perm.name} className="text-xs sm:text-sm">
                      <span
                        dir="ltr"
                        className="inline-block rounded bg-[var(--accent-soft)] px-1.5 py-0.5 font-[var(--font-mono)] text-xs font-semibold text-[var(--kkgs-pine)]"
                      >
                        {perm.name}
                      </span>
                      <p className="mt-1 text-[var(--kkgs-slate)]">
                        {copy.locale === "ur" ? perm.reasonUr : perm.reasonEn}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-5 border-t border-[var(--line)] pt-4">
                <a
                  href={`mailto:${copy.footer.contactEmail}?subject=KKGS%20Khata%20APK%20Support`}
                  className="inline-flex min-h-[40px] items-center gap-2 text-sm font-semibold text-[var(--kkgs-pine)] underline-offset-4 hover:underline"
                >
                  <LifeBuoy className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{copy.download.reportIssueLabel}</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
