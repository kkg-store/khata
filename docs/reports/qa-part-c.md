# KKGS Khata — Wave C3 QA Audit & Test Report (Part C: Landing Site)

Agent: `qa`  
Scope: Part C (`/`, `/ur`, `#download`, SEO, Landing 404)

## Automated Test & Check Results
- `npx tsx --test tests/backend-core.test.ts tests/messaging.test.ts tests/role-isolation.test.ts tests/pwa.test.ts tests/landing.test.ts`: **48/48 passed** (0 failed).
  - [tests/landing.test.ts](file:///d:/khata/tests/landing.test.ts) (4/4 passed):
    - `public/apk/latest.json`: valid JSON with `versionName`, `versionCode`, `releaseDate`, `sha256`, `apkPath`, `permissions` (EN/UR), and matching EN/UR `changelog`.
    - `src/features/landing/copy.ts`: complete EN/UR UI copy parity, 0 emojis, no Google Play listing claims, no invented statistics.
    - `src/app/ur/not-found.tsx`, `src/app/ur/[...slug]/page.tsx`, and `src/features/landing/LandingNotFound.tsx`: `notFound()` and `robots: { index: false, follow: false }` present; `scene404` and all 3 required buttons (`Back to home`, `Download APK`, `Open web app`) rendered.
    - `src/app/sitemap.ts` and `src/app/robots.ts`: valid metadata exports with `/` and `/ur` `hreflang` alternates and `/app/`, `/admin/` disallows.
- `pnpm i18n:check`: **Passed** (36 namespaces, 861/861 keys in EN and UR).
- `pnpm typecheck`: **Passed** (`tsc --noEmit`, exit code 0).

## Static Audit (`src/features/landing/**`)
- **Zero emojis**: Verified across all 16 files in `src/features/landing/`.
- **Light-theme tokens**: Uses CSS variables (`var(--paper)`, `var(--kkgs-pine)`, `var(--card)`, etc.) with zero `dark:` classes. (`LandingPage.tsx` passes `#2C423F`/`#FFFFFF` to `QRCode.toString` options.)
- **Logical CSS**: Zero physical directional Tailwind utilities (`pl-`, `pr-`, `ml-`, `mr-`, `left-`, `right-`, `text-left`, `text-right`).
- **360px–1440px responsiveness**: Responsive `px-4 sm:px-6 lg:px-8` containers, mobile-first `grid-cols-1` stacking, and `min-h-[40px]`–`min-h-[48px]` touch targets.
- **Reduced motion**: `prefers-reduced-motion: reduce` respected in `CoinShowerEasterEgg.tsx` and `HowItWorksSection.tsx`, `motion-reduce:*` utilities in `FeaturesBentoSection.tsx`, and `Skip animation` / `Replay demo` controls in `TerminalDemoSection.tsx`.

## Minor Observations / Non-Blocking Defects
1. **`landing` (`src/features/landing/copy.ts`)**: `seo.keywords` has 7 EN entries vs 6 UR entries (all UI copy sections have 100% parity).
2. **`pwa-android` (`public/apk/latest.json`)**: Uses placeholder `sha256` and `/apk/kkgs-khata-v1.0.0.apk` path until the signed APK binary is published.
3. **Runtime browser checks**: Live Playwright overflow/axe and Lighthouse mobile runs were not part of this pass.
