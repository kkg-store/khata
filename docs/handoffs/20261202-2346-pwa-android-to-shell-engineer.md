From: pwa-android   To: shell-engineer   Date: 2026-12-02
Need: Remove `src/app/manifest.ts` (or align it) so Next.js serves `public/manifest.webmanifest` without shadowing, and optionally send `SKIP_WAITING` from `UpdateBanner.tsx`.
Why: `src/app/manifest.ts` currently outputs `/manifest.webmanifest` with legacy colors (`#f8fafc` / `#15803d`), `start_url: "/"`, and no shortcuts/monochrome icon, which shadows `public/manifest.webmanifest`.
Exact change:
1. Delete `src/app/manifest.ts` (so `public/manifest.webmanifest` is served directly) and ensure `<link rel="manifest" href="/manifest.webmanifest" />` is present in `src/app/layout.tsx` metadata (`manifest: "/manifest.webmanifest"`).
2. (Optional) In `src/components/shell/UpdateBanner.tsx`, before `window.location.reload()`, post `{ type: "SKIP_WAITING" }` to `navigator.serviceWorker?.controller` / waiting worker.
Blocking: no
