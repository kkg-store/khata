# Part B Security & Compliance Audit Report (PWA, Android TWA, Versioning & Runbooks)

**Auditor:** `security-legal`  
**Date:** December 2, 2026  
**Scope:** `android/twa-manifest.json`, `android/intent-filters-snippet.xml`, `android/README.md`, `public/.well-known/assetlinks.json`, `public/sw.js`, `src/app/api/version/route.ts`, `docs/release-runbook.md`, `docs/keystore-backup.md` (read-only audit).

---

## 1. Executive Summary

An audit of the Part B Android TWA, Digital Asset Links, Service Worker, `/api/version`, and release/keystore documentation was completed.

- **No Critical vulnerabilities** were found: no real keystore, password, or invented SHA-256 fingerprint is committed; `public/.well-known/assetlinks.json` uses an explicit placeholder (`REPLACE_WITH_RELEASE_KEYSTORE_SHA256_FINGERPRINT`) and matches `pk.kkgs.khata`; `public/sw.js` bypasses `/api/*` requests; and `src/app/api/version/route.ts` leaks no secrets.
- **4 actionable findings** were identified: **0 Critical**, **1 High**, **1 Medium**, and **3 Low** (5 total items including informational/hardening).

| Severity | Count | Summary | Owning Agent(s) |
|---|---:|---|---|
| Critical | 0 | None | — |
| High | 1 | Authenticated navigation HTML cached in `RUNTIME_CACHE` without sign-out purge or `no-store` respect | `pwa-android` |
| Medium | 1 | Repo-relative keystore path in `twa-manifest.json` paired with missing `*.keystore` / `*.jks` rules in `.gitignore` | `pwa-android`, `architect` |
| Low | 3 | Unvalidated `notificationclick` URL; missing `apksigner verify` / `assetlinks.json` check in runbook; dynamic `releasedAt` fallback in `/api/version` | `pwa-android` |

---

## 2. Verification Matrix (Passed Controls)

| Control | File(s) | Result |
|---|---|---|
| No committed keystores/passwords/invented fingerprints | `android/twa-manifest.json`, `public/.well-known/assetlinks.json`, `android/README.md` | **Pass** — `fingerprints: []` in `twa-manifest.json`; explicit placeholder `REPLACE_WITH_RELEASE_KEYSTORE_SHA256_FINGERPRINT` in `assetlinks.json`. |
| Package ID & production origin alignment | `android/twa-manifest.json`, `public/.well-known/assetlinks.json` | **Pass** — `pk.kkgs.khata` and `https://khata.kkgs.pk/` match across all files. |
| Cleartext traffic disabled & deep links scoped | `android/intent-filters-snippet.xml`, `android/README.md` | **Pass** — `android:usesCleartextTraffic="false"` documented; deep links (`/r/`, `/verify/`, `/link`) scoped to `https://khata.kkgs.pk` with `android:autoVerify="true"`. |
| API routes excluded from SW cache | `public/sw.js` (line 58) | **Pass** — `if (url.pathname.startsWith("/api/")) return;` prevents caching `/api/**` responses. |
| `/api/version` secret hygiene | `src/app/api/version/route.ts` | **Pass** — Exposes only `versionName`, `versionCode`, `releasedAt`, `minSupportedCode` with `Cache-Control: no-store`. |
| Keystore backup & Windows release hygiene | `docs/release-runbook.md`, `docs/keystore-backup.md` | **Pass** — Covers offline keystore generation, 3-2-1 encrypted backups, password rotation, PowerShell SHA-256 checksums, and Android developer verification registration. |

---

## 3. Findings Ranked by Severity

### 3.1 High Severity

#### FINDING-PARTB-HIGH-01: Service Worker Caches Authenticated Navigation HTML Without Sign-Out Purge or `no-store` Check
- **File:** `public/sw.js` (lines 60–77)
- **Owning Agent:** `pwa-android` (coordinate sign-out message hook with `auth-engineer`)
- **Details:**  
  For every same-origin `navigate` request (`request.mode === "navigate"`), `sw.js` caches `response.clone()` into `RUNTIME_CACHE` whenever `response.ok` is true:
  ```javascript
  if (response.ok) {
    const copy = response.clone();
    caches.open(RUNTIME_CACHE).then((cache) => cache.put(request, copy));
  }
  ```
  This caches authenticated Next.js SSR/RSC HTML payloads for `/app/**`, `/me/**`, `/admin/**`, and `/r/[token]` (which contain serialized customer balances, phone numbers, and ledger data). When offline or on network error, `caches.match(request)` serves the cached page even if the user has signed out or another user has signed in on a shared shop device. Additionally, `RUNTIME_CACHE` is never cleared on sign-out, and `Cache-Control: no-store` headers are not respected.
- **Remediation:**
  1. Exclude `/admin` and `/r/` (and any response with `Cache-Control: no-store`) from `RUNTIME_CACHE` in `public/sw.js`.
  2. Add a `CLEAR_USER_CACHES` message handler in `public/sw.js` that deletes `RUNTIME_CACHE` and clears `kkgs_offline_khata_db` (`pendingMutations`) on sign-out, and trigger it from the client sign-out flow.

---

### 3.2 Medium Severity

#### FINDING-PARTB-MED-01: Repo-Relative Keystore Path in `twa-manifest.json` Without `.gitignore` Protection
- **Files:** `android/twa-manifest.json` (lines 20–23), `.gitignore` (lines 1–50)
- **Owning Agents:** `pwa-android` (`android/twa-manifest.json`), `architect` (`.gitignore`)
- **Details:**  
  `android/twa-manifest.json` sets:
  ```json
  "signingKey": {
    "path": "./kkgs-release.keystore",
    "alias": "kkgs-khata-key"
  }
  ```
  Although `android/README.md`, `docs/release-runbook.md`, and `docs/keystore-backup.md` instruct developers to store `kkgs-release.keystore` outside the repository, `.gitignore` does **not** exclude `*.keystore` or `*.jks` (only `*.pem`). If a developer runs `bubblewrap` in `android/` using the manifest path, the release keystore would be created inside the repo and left untracked/unignored by Git.
- **Remediation:**
  1. Add `*.keystore` and `*.jks` (and `android/app/build/` / generated Bubblewrap artifacts if applicable) to `.gitignore` (`architect`).
  2. Document clearly in `android/README.md` or update `twa-manifest.json` `signingKey.path` to a non-repo placeholder path (e.g., `../keys/kkgs-release.keystore` or `%USERPROFILE%/Keys/kkgs-release.keystore`) (`pwa-android`).

---

### 3.3 Low Severity

#### FINDING-PARTB-LOW-01: Unvalidated Target URL in `notificationclick` Handler
- **File:** `public/sw.js` (lines 216–229)
- **Owning Agent:** `pwa-android`
- **Details:**  
  `self.addEventListener("notificationclick", ...)` passes `event.notification.data?.url || "/app"` directly to `self.clients.openWindow(targetUrl)` without verifying that `targetUrl` is a same-origin path.
- **Remediation:**  
  Normalize and validate `targetUrl` using `new URL(rawUrl, self.location.origin)` and fall back to `"/app"` if `parsed.origin !== self.location.origin`.

#### FINDING-PARTB-LOW-02: Missing Post-Build APK Signature & Live `assetlinks.json` Verification in Release Runbook
- **File:** `docs/release-runbook.md` (lines 56–64, 99–105)
- **Owning Agent:** `pwa-android`
- **Details:**  
  The Windows release runbook computes the APK file SHA-256 (`Get-FileHash`) but does not include an `apksigner verify --print-certs` step to verify the APK signing certificate matches the SHA-256 fingerprint deployed in `https://khata.kkgs.pk/.well-known/assetlinks.json` (nor a check that no `REPLACE_WITH_...` placeholder remains).
- **Remediation:**  
  Add an `apksigner verify --print-certs app-release-signed.apk` step and a live `curl`/`Invoke-RestMethod https://khata.kkgs.pk/.well-known/assetlinks.json` check to `docs/release-runbook.md`.

#### FINDING-PARTB-LOW-03: Dynamic `releasedAt` Fallback in `/api/version`
- **File:** `src/app/api/version/route.ts` (lines 11–12)
- **Owning Agent:** `pwa-android`
- **Details:**  
  When `APP_RELEASED_AT` is unset, `releasedAt` defaults to `new Date().toISOString()`, returning a new timestamp on every request. No secrets are leaked, but it can cause noisy diffs if clients compare `releasedAt`.
- **Remediation:**  
  Default `releasedAt` to `null` (or a static build-time ISO string) when `APP_RELEASED_AT` is not configured.
