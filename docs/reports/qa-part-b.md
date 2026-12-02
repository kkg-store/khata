# KKGS Khata — Wave B2 QA Report (Part B: PWA & Android TWA)

**Agent:** `qa`  
**Scope:** Part B — PWA manifest, service worker, offline sync, install/update hooks, `/api/version`, Android TWA config  
**Status:** Pass (with pre-release asset notes)

---

## 1. Automated Test & Typecheck Results

| Check | Command | Result | Details |
|---|---|---|---|
| Test Suite | `npx tsx --test tests/backend-core.test.ts tests/messaging.test.ts tests/role-isolation.test.ts tests/pwa.test.ts` | **Passed (44/44)** | 0 failed, 0 skipped (`8048ms`) |
| Typecheck | `pnpm typecheck` (`tsc --noEmit`) | **Passed** | Exit code 0, 0 errors |

### `tests/pwa.test.ts` Coverage (5/5 Passed)
1. **Manifest validity & icons:** `public/manifest.webmanifest` parses as valid JSON; has `name`, `short_name`, `start_url: "/app"`, `display: "standalone"`, `background_color: "#F6F7F6"`, `theme_color: "#2C423F"`; all referenced icon paths (`icon-192.png`, `icon-512.png`, `maskable-512.png`, `icon-monochrome.svg`) exist on disk under `public/`.
2. **No route shadowing:** `src/app/manifest.ts` does not exist.
3. **Service Worker (`public/sw.js`):** Registers `install`, `activate`, `fetch`, and `sync` (`kkgs-offline-sync`) listeners; handles `SKIP_WAITING` message; includes `/offline` navigation fallback.
4. **Version API (`src/app/api/version/route.ts`):** `GET` handler returns HTTP 200 with `Cache-Control: no-store` and valid `{ versionName, versionCode, releasedAt, minSupportedCode }`.
5. **Android TWA (`android/twa-manifest.json`):** Valid JSON with matching `packageId` (`pk.kkgs.khata`), `host` (`khata.kkgs.pk`), `startUrl` (`/app`), `display` (`standalone`), `themeColor`, and `backgroundColor`.

---

## 2. PWA, Offline & Install Readiness

- **Manifest & Metadata:** `src/app/layout.tsx` links `/manifest.webmanifest` and `src/proxy.ts` permits `/manifest.webmanifest` without auth redirect.
- **Service Worker & Offline Sync:** `src/components/providers/AppProviders.tsx` registers `/sw.js`. `public/sw.js` caches app shell assets, falls back to `src/app/offline/page.tsx` on offline navigation, and replays `pendingMutations` from IndexedDB (`kkgs_offline_khata_db`) to `src/app/api/offline/sync/route.ts` (`src/lib/offline/sync-engine.ts` also targets `/api/offline/sync`).
- **Update & Install Hooks:** `src/components/shell/UpdateBanner.tsx` polls `/api/version` and posts `SKIP_WAITING` to the active/waiting service worker. `src/components/shell/InstallPromptSheet.tsx` is present in `src/components/shell/`.

---

## 3. Defects & Readiness Gaps

| Severity | Finding | Owning Agent |
|---|---|---|
| Minor (Pre-Lighthouse) | `public/manifest.webmanifest` references `/screenshots/owner-home-mobile.png` and `/screenshots/khata-profile-mobile.png`, which do not exist on disk yet. | `pwa-android` (or `qa` screenshot capture during live E2E) |
| Info (Pre-Release) | `public/.well-known/assetlinks.json` uses placeholder `REPLACE_WITH_RELEASE_KEYSTORE_SHA256_FINGERPRINT` until the release keystore is generated. | `pwa-android` / Release operator |
