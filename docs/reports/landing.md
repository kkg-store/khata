# KKGS Khata — Part C Landing Site Report

Agent: `landing`  
Task: Part C Landing Site (`/` EN, `/ur` UR RTL, `#download`, SEO, Landing 404)

## Done
- **APK Release Manifest**: Created [public/apk/latest.json](file:///d:/khata/public/apk/latest.json) with version, release date, file size, minimum Android version, SHA-256 checksum, bilingual EN/UR changelog, and explained permissions (`INTERNET`, `CAMERA`, `POST_NOTIFICATIONS`).
- **Landing Feature Modules** (`src/features/landing/`):
  - [types.ts](file:///d:/khata/src/features/landing/types.ts) and [copy.ts](file:///d:/khata/src/features/landing/copy.ts): Complete bilingual English (LTR) and Urdu (RTL) copy with zero emojis, no invented metrics, no Google Play claims, and no exaggerated security claims.
  - [LandingNavbar.tsx](file:///d:/khata/src/features/landing/LandingNavbar.tsx): Sticky navbar with KKGS pixel ledger badge, section links (`Features`, `How it works`, `Screens`, `Download`, `FAQ`), `/` <-> `/ur` language toggle, `Open web app` (`/app`), `Download APK` (`#download`), and accessible mobile drawer.
  - [HeroSection.tsx](file:///d:/khata/src/features/landing/HeroSection.tsx): `KHATA, BUT BETTER` pixel kicker, Bricolage headline (Urdu Nastaliq prose on `/ur`), equal CTAs, 3 trust chips, realistic shop preview card, and `LandingStreetScene`.
  - [TerminalDemoSection.tsx](file:///d:/khata/src/features/landing/TerminalDemoSection.tsx): Animated `AsciiArt` `terminalDemo` strip with `Skip animation` / `Replay demo` controls and static fallback.
  - [ProblemPromiseSection.tsx](file:///d:/khata/src/features/landing/ProblemPromiseSection.tsx): 3 cards (`receipt`, `hourglass`, `bell`) contrasting paper register issues with KKGS Khata.
  - [FeaturesBentoSection.tsx](file:///d:/khata/src/features/landing/FeaturesBentoSection.tsx): 9-card bento grid with `PixelSprite` icons, `cornerBracket` accents, and reduced-motion-safe hover lift.
  - [HowItWorksSection.tsx](file:///d:/khata/src/features/landing/HowItWorksSection.tsx): 3-step guide with `customer_list`, `ledger_coin`, `bell_envelope`, and scroll-linked `ledger_flip` accent.
  - [ScreensShowcaseSection.tsx](file:///d:/khata/src/features/landing/ScreensShowcaseSection.tsx): Accessible tabbed Owner (`/app`) and Customer (`/me`) screen previews.
  - [CustomerAndSecuritySection.tsx](file:///d:/khata/src/features/landing/CustomerAndSecuritySection.tsx): Customer portal overview (`/me`) and plain-language Security & Privacy bullets linking to `/privacy`.
  - [FaqSection.tsx](file:///d:/khata/src/features/landing/FaqSection.tsx): Accessible FAQ accordion covering free usage, offline mode, data safety, APK install, Google Play status, iPhone Add to Home Screen, and data isolation.
  - [DownloadSection.tsx](file:///d:/khata/src/features/landing/DownloadSection.tsx): Reads `public/apk/latest.json` on the server, generates local SVG QR code via `qrcode`, shows pixel phone + animated ASCII `loadingBarFrames`, device-aware CTA ordering (Android vs iOS/Desktop), SHA-256 copy button, changelog accordion, 3-step install guide, iOS Add to Home Screen steps, honest direct-APK note, permissions list, and support link.
  - [FinalCtaAndFooter.tsx](file:///d:/khata/src/features/landing/FinalCtaAndFooter.tsx): `shop_front` pixel CTA and footer with `/privacy`, `/terms`, `/data-deletion`, contact, language toggle, `wordmarkBanner`, `divider`, and release version.
  - [CoinShowerEasterEgg.tsx](file:///d:/khata/src/features/landing/CoinShowerEasterEgg.tsx): Desktop-only `"khata"` keyboard Easter egg triggering `coin_spin` shower (respects `prefers-reduced-motion`, disabled on mobile).
  - [LandingPage.tsx](file:///d:/khata/src/features/landing/LandingPage.tsx): Composes all sections with `SoftwareApplication` and `FAQPage` JSON-LD schemas.
  - [LandingNotFound.tsx](file:///d:/khata/src/features/landing/LandingNotFound.tsx): Standalone bilingual EN/UR 404 page using `AsciiArt` `scene404` (`aria-hidden` + `sr-only`) and buttons for Home, Download APK, and Open web app.
- **Routes & SEO**:
  - [src/app/page.tsx](file:///d:/khata/src/app/page.tsx): English landing `/` with `hreflang`, canonical, Open Graph, and Twitter metadata.
  - [src/app/ur/layout.tsx](file:///d:/khata/src/app/ur/layout.tsx) & [src/app/ur/page.tsx](file:///d:/khata/src/app/ur/page.tsx): Urdu RTL landing `/ur` (`dir="rtl"`, `lang="ur"`).
  - [src/app/ur/not-found.tsx](file:///d:/khata/src/app/ur/not-found.tsx) & [src/app/ur/[...slug]/page.tsx](file:///d:/khata/src/app/ur/%5B...slug%5D/page.tsx): Real HTTP 404 (`notFound()`) with `noindex, nofollow` in Urdu RTL landing style.
  - [src/app/sitemap.ts](file:///d:/khata/src/app/sitemap.ts), [src/app/robots.ts](file:///d:/khata/src/app/robots.ts), [src/app/opengraph-image.tsx](file:///d:/khata/src/app/opengraph-image.tsx).

## Verified
- `pnpm typecheck`: passed (exit code 0).
- `pnpm exec eslint src/features/landing src/app/page.tsx src/app/ur src/app/sitemap.ts src/app/robots.ts src/app/opengraph-image.tsx`: passed (0 errors, 0 warnings).

## Not done
- Live browser/Playwright/Lighthouse runtime checks were not run in this step (reserved for `qa` / orchestrator build verification).
- Actual signed `.apk` binary is owned by `pwa-android` (`public/apk/kkgs-khata-v1.0.0.apk` is referenced by `latest.json`).

## Handoffs created
- None required.

## Risks
- `public/apk/latest.json` uses a placeholder SHA-256 and `apkPath` until `pwa-android` publishes the signed APK artifact and updates `latest.json`.
