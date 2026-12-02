# Part C Security & Legal/Compliance Audit Report (Landing Site, APK Metadata, SEO & Legal Links)

**Auditor:** `security-legal`  
**Date:** December 2, 2026  
**Scope:** `src/features/landing/**`, `src/app/page.tsx`, `src/app/ur/**`, `public/apk/latest.json`, `src/app/sitemap.ts`, `src/app/robots.ts`, `src/app/(public)/{privacy,terms,cookies,data-deletion}/page.tsx` (read-only audit).

---

## 1. Executive Summary

An audit of the Part C landing site, APK download manifest, JSON-LD, QR code rendering, Urdu 404/catch-all routes, SEO files, and legal links was completed.

- **No Critical vulnerabilities** were found: no Google Play claims, no bank-grade security claims, and no invented testimonials or fake user metrics appear; `/ur/not-found.tsx` and `/ur/[...slug]/page.tsx` both export `robots: { index: false, follow: false }` and leak no internal IDs or stack traces.
- **6 actionable findings** were identified: **0 Critical**, **1 High**, **3 Medium**, and **2 Low**.

| Severity | Count | Summary | Owning Agent(s) |
|---|---:|---|---|
| Critical | 0 | None | — |
| High | 1 | `public/apk/latest.json` & `FALLBACK_MANIFEST` use empty-string SHA-256 (`e3b0c442...`) with missing APK binary while rendering active download/copy UI | `pwa-android`, `landing` |
| Medium | 3 | Unvalidated `manifest.apkPath` in `DownloadSection`; unescaped `<` in JSON-LD `JSON.stringify`; missing `/cookies` link in footer, `sitemap.ts`, and `robots.ts` | `landing` |
| Low | 2 | Contact email & lawyer-review banner inconsistency on `/privacy` and `/terms`; default domain fallback mismatch (`kkgs-khata.pk` vs `khata.kkgs.pk`) | `landing`, `pwa-android`, `architect` |

---

## 2. Verification Matrix (Passed Controls)

| Control | File(s) | Result |
|---|---|---|
| No Google Play / bank-grade / invented testimonial claims | `src/features/landing/copy.ts` (lines 427–440, 462–464, 493–495, 792–805, 827–828, 858–860) | **Pass** — Explicitly states direct APK distribution (not on Google Play) and plain-language security safeguards without exaggerated claims. |
| Urdu 404 & catch-all `noindex, nofollow` + no leak | `src/app/ur/not-found.tsx`, `src/app/ur/[...slug]/page.tsx`, `src/features/landing/LandingNotFound.tsx` | **Pass** — Both export `robots: { index: false, follow: false }`; `LandingNotFound` renders only static copy and ASCII art. |
| QR SVG generation safety | `src/features/landing/LandingPage.tsx` (lines 52–60), `DownloadSection.tsx` (line 123) | **Pass** — Generated server-side by `qrcode` from `NEXT_PUBLIC_APP_URL` + static locale anchor; no user-controlled input. |
| External links (`target="_blank"`) | `src/features/landing/*.tsx` | **Pass** — No `target="_blank"` external links exist; links are internal `<Link>`, `#download` anchors, or `mailto:`. |

---

## 3. Findings Ranked by Severity

### 3.1 High Severity

#### FINDING-PARTC-HIGH-01: Placeholder Empty-String SHA-256 & Missing APK Binary Presented as Live Download
- **Files:** `public/apk/latest.json` (lines 9–10), `src/features/landing/LandingPage.tsx` (`FALLBACK_MANIFEST`, lines 27–28), `src/features/landing/DownloadSection.tsx` (lines 65–80, 200–229)
- **Owning Agents:** `pwa-android` (`public/apk/latest.json` & APK artifact), `landing` (`DownloadSection.tsx` & `FALLBACK_MANIFEST`)
- **Details:**  
  `public/apk/latest.json` and `FALLBACK_MANIFEST` specify `"apkPath": "/apk/kkgs-khata-v1.0.0.apk"` and `"sha256": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"` (which is the SHA-256 digest of an empty 0-byte input `""`). However, `public/apk/kkgs-khata-v1.0.0.apk` does not exist in `public/apk/`, and `latest.json` has no `isPlaceholder` / `status` field. `DownloadSection.tsx` renders an active `<a href={manifest.apkPath} download>` button and a "Copy checksum" button for the empty-file hash, causing a broken 404 download and misleading verification metadata.
- **Remediation:**
  1. Add an explicit status/placeholder field (or replace with the real signed APK binary and its computed SHA-256 before release) in `public/apk/latest.json` (`pwa-android`).
  2. In `DownloadSection.tsx`, if the manifest is a placeholder or `sha256` matches the empty-string hash, disable the download button with a clear "APK build pending" state rather than serving a 404 link and empty-file checksum (`landing`).

---

### 3.2 Medium Severity

#### FINDING-PARTC-MED-01: Unvalidated `manifest.apkPath` Passed to `<a href>`
- **File:** `src/features/landing/DownloadSection.tsx` (lines 66–68)
- **Owning Agent:** `landing`
- **Details:**  
  `DownloadSection.tsx` renders `<a href={manifest.apkPath} download>` without validating that `manifest.apkPath` is a safe local `/apk/...` path (or `https://` URL). If `latest.json` were ever misconfigured or tampered with (e.g., `javascript:...` or an external URL), it would execute or navigate externally without `rel="noopener noreferrer"`.
- **Remediation:**  
  Validate `manifest.apkPath` (e.g., require `/^\/apk\/[a-zA-Z0-9._-]+\.apk$/` or a strict `https:` allowlist with `rel="noopener noreferrer"`), falling back to disabled/safe state if invalid.

#### FINDING-PARTC-MED-02: Unescaped `<` in JSON-LD `dangerouslySetInnerHTML`
- **File:** `src/features/landing/LandingPage.tsx` (lines 96–103)
- **Owning Agent:** `landing`
- **Details:**  
  `softwareJsonLd` and `faqJsonLd` are serialized via `JSON.stringify(...)` inside `dangerouslySetInnerHTML`. While current inputs are static (`copy.ts` and `manifest.versionName`), `JSON.stringify` does not escape `<`. If a future manifest field contained `</script>`, it could break out of the script tag.
- **Remediation:**  
  Serialize with `JSON.stringify(data).replace(/</g, "\\u003c")` (and validate `manifest.versionName` format).

#### FINDING-PARTC-MED-03: Missing `/cookies` Link in Footer, `sitemap.ts`, and `robots.ts`
- **Files:** `src/features/landing/FinalCtaAndFooter.tsx` (lines 63–82), `src/features/landing/copy.ts` (lines 162–172, 528–538, 893–903), `src/app/sitemap.ts`, `src/app/robots.ts`
- **Owning Agent:** `landing`
- **Details:**  
  The footer, `sitemap.ts`, and `robots.ts` list `/privacy`, `/terms`, and `/data-deletion`, but omit `/cookies` even though `src/app/(public)/cookies/page.tsx` exists.
- **Remediation:**  
  Add `/cookies` to `FinalCtaAndFooter.tsx` (with EN/UR keys in `copy.ts`), `src/app/sitemap.ts`, and `src/app/robots.ts`.

---

### 3.3 Low Severity

#### FINDING-PARTC-LOW-01: Contact Email & Lawyer-Review Banner Inconsistency on Legal Pages
- **Files:** `src/features/landing/copy.ts` (lines 535, 900), `src/app/(public)/privacy/page.tsx`, `src/app/(public)/terms/page.tsx`, `src/app/(public)/data-deletion/page.tsx` (line 37)
- **Owning Agents:** `landing`, `backend-messaging`
- **Details:**  
  The landing footer and APK support link use `support@kkgs-khata.pk`, whereas `data-deletion/page.tsx` lists `kkgstore.official@gmail.com`. Additionally, `/privacy` and `/terms` lack the `"TEMPLATE: REVIEW BY A LAWYER BEFORE PUBLISHING"` banner present on `/cookies` and `/data-deletion`.
- **Remediation:**  
  Standardize the official support/privacy email across landing and `(public)` legal pages, and add the lawyer-review template banner to `/privacy` and `/terms`.

#### FINDING-PARTC-LOW-02: Default Production Origin Fallback Mismatch (`kkgs-khata.pk` vs `khata.kkgs.pk`)
- **Files:** `src/app/page.tsx` (line 6), `src/app/ur/page.tsx` (line 6), `src/app/sitemap.ts` (line 4), `src/app/robots.ts` (line 4), `src/features/landing/LandingPage.tsx` (line 49)
- **Owning Agents:** `landing`, `pwa-android`, `architect`
- **Details:**  
  Part C defaults `NEXT_PUBLIC_APP_URL` fallback to `https://kkgs-khata.pk`, whereas Part B (`public/.well-known/assetlinks.json` and `android/twa-manifest.json`) uses `https://khata.kkgs.pk`.
- **Remediation:**  
  Align the default fallback origin across Part B and Part C or enforce `NEXT_PUBLIC_APP_URL` in environment validation.
