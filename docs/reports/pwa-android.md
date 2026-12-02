# KKGS Khata — Part B: PWA & Android TWA Report

**Agent:** `pwa-android`  
**Task:** Part B — PWA hardening, service worker, `/api/version`, `assetlinks.json`, Bubblewrap TWA config, release & keystore runbooks  
**Status:** Complete

---

## Deliverables Created / Updated

1. **Web Manifest (`public/manifest.webmanifest`)**
   - `name`: `"KKGS Khata — Kamran Karyana General Store"`, `short_name`: `"KKGS"`, `start_url`: `"/app"`, `display`: `"standalone"`, `orientation`: `"any"`.
   - Colors from Paper/Pine tokens (`background_color: "#F6F7F6"`, `theme_color: "#2C423F"`).
   - Icons: `icon-192.png` (any), `icon-512.png` (any), `maskable-512.png` (maskable), `icon-monochrome.svg` (monochrome).
   - Shortcuts: `New entry`, `Paise mile`, `Scan item`, `Customers`.
   - Screenshots metadata: 1080×1920 narrow form-factor entries (`/screenshots/owner-home-mobile.png`, `/screenshots/khata-profile-mobile.png`).

2. **Service Worker (`public/sw.js`)**
   - Versioned caches (`kkgs-khata-v2`, `kkgs-khata-runtime-v2`) with automatic cleanup on `activate`.
   - App-shell & static asset caching (`/_next/static/`, `/icons/`, `/fonts/`, `/screenshots/`, `/manifest.webmanifest`).
   - Network-first navigation with `/offline` fallback.
   - `SKIP_WAITING` and `TRIGGER_SYNC` message handlers for `UpdateBanner` and manual sync.
   - Background `sync` (`kkgs-offline-sync`) replaying `pendingMutations` from IndexedDB (`kkgs_offline_khata_db`) to `/api/offline/sync` and notifying window clients.
   - Push notification & `notificationclick` handlers with monochrome badge (`/icons/icon-monochrome.svg`).

3. **Version Endpoint (`src/app/api/version/route.ts`)**
   - `GET /api/version` (`force-dynamic`, `Cache-Control: no-store`) returning `{ versionName, versionCode, releasedAt, minSupportedCode }`.

4. **Digital Asset Links (`public/.well-known/assetlinks.json`)**
   - Configured for `pk.kkgs.khata` with documented placeholder `REPLACE_WITH_RELEASE_KEYSTORE_SHA256_FINGERPRINT`.

5. **Android Bubblewrap TWA (`android/`)**
   - `android/twa-manifest.json`: `pk.kkgs.khata`, `khata.kkgs.pk`, Paper/Pine colors, `800ms` splash fade-out, shortcuts, monochrome icon.
   - `android/intent-filters-snippet.xml`: `autoVerify` deep links for `/r/*`, `/verify/*`, `/link`, plus `usesCleartextTraffic="false"` and cutout/splash metadata.
   - `android/README.md`: Architecture, back-button, safe-area, and security notes.

6. **Runbooks (`docs/`)**
   - `docs/release-runbook.md`: Windows PowerShell steps for Bubblewrap build/sign, version bump, `Get-FileHash` SHA-256 + `public/apk/latest.json`, EN/UR install guide, and Android Developer Console registration.
   - `docs/keystore-backup.md`: Keystore generation, SHA-256 extraction, 3-2-1 offline backup, and password rotation.

---

## Verification
- `pnpm typecheck` (`tsc --noEmit`): **Passed** (exit code 0, 0 errors).

## Handoffs Created
- `docs/handoffs/20261202-2346-pwa-android-to-shell-engineer.md`: Remove legacy `src/app/manifest.ts` so `public/manifest.webmanifest` is served without shadowing.

## Risks / Notes
- `public/screenshots/owner-home-mobile.png` and `khata-profile-mobile.png` are referenced in `public/manifest.webmanifest` and should be captured from the live app before running Lighthouse/TWA build.
- `public/.well-known/assetlinks.json` intentionally uses a placeholder fingerprint until the release keystore is generated.
