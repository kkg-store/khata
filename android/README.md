# KKGS Khata — Android TWA Configuration (`android/`)

This directory holds the Bubblewrap Trusted Web Activity (TWA) configuration for **KKGS Khata** (`pk.kkgs.khata`).

## 1. Identity & Domain
- **Package ID:** `pk.kkgs.khata` (immutable once published)
- **Production Host:** `khata.kkgs.pk` (custom domain; never use `vercel.app` for TWA verification)
- **Digital Asset Links:** Served from `https://khata.kkgs.pk/.well-known/assetlinks.json`

## 2. Visual & Branding Tokens
- **Background / Splash Color:** `#F6F7F6` (Paper)
- **Status Bar / Theme Color:** `#2C423F` (Pine)
- **Navigation Bar Color:** `#F6F7F6` (Paper) with `#DADFDD` divider
- **Splash Screen:** Pixel ledger icon on Paper (`#F6F7F6`), fade-out duration `800ms` (< 1.2s per spec)
- **App Icon:** Pixel `K` (`icon-512.png`, `maskable-512.png`)
- **Notification Icon:** Monochrome pixel bell/icon (`icon-monochrome.svg` / `drawable/ic_notification_icon.xml`)

## 3. Navigation, Back Button & Safe Areas
- **Back Button Behavior:**
  - Web app modals/sheets listen to `popstate` / Escape so pressing Android Back closes open sheets/drawers first.
  - Subsequent Back presses navigate through browser history inside the TWA.
  - At the root (`/app` or `/me`), Back exits the app cleanly.
- **Safe-Area & Display Cutouts:**
  - `viewport-fit=cover` and CSS `env(safe-area-inset-*)` handle notch/cutout spacing in standalone TWA mode.
  - `android:usesCleartextTraffic="false"` enforces HTTPS-only connections.

## 4. Deep Links & Shortcuts
- **Deep Link Intent Filters** (see `intent-filters-snippet.xml`):
  - `https://khata.kkgs.pk/r/*` — Secure digital receipt viewer (`/r/[token]`)
  - `https://khata.kkgs.pk/verify/*` — Public verification links (`/verify/[code]`)
  - `https://khata.kkgs.pk/link*` — Customer khata invite links
- **Launcher Shortcuts** (long-press app icon):
  - `New entry` (`/app?action=new-entry`)
  - `Paise mile` (`/app?action=payment`)
  - `Scan item` (`/app/pos`)
  - `Customers` (`/app/khata`)

## 5. Security Notice
**Never commit `kkgs-release.keystore`, `*.jks`, or keystore passwords.** Keep keystores outside the repository and follow `docs/keystore-backup.md`.
