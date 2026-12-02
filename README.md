![KKGS Khata Animated ASCII Banner](public/readme-ascii-banner.svg)

```text
 _  ___  ______  ____     _  ___  _    _  _____  _    
| |/ / |/ / ___|/ ___|   | |/ / || |  / \|_   _|/ \   
| ' /| ' / |  _ \___ \   | ' /| || | / _ \ | | / _ \  
| . \| . \ |_| | ___) |  | . \| __ |/ ___ \| |/ ___ \ 
|_|\_\_|\_\____|____/   |_|\_\_||_/_/   \_\_/_/   \_\
=======================================================
  KAMRAN KARYANA GENERAL STORE  |  DIGITAL PAPER KHATA
  EN (LTR)  /  UR (RTL)  |  INTEGER PAISA  |  OFFLINE
=======================================================
```

```diff
$ kkgs-khata record --customer "Ahmed Ali" --type UDHAAR --amount 2500.00
+ [LEDGER]   Entry #KKGS-2026-000142 recorded (250000 paisa)
+ [CHAIN]    SHA-256 Merkle seal verified: 9f4c...e81a -> a31b...04d2
+ [RECEIPT]  Thermal slip + PDF + /r/<token> generated
! [REMINDER] Deferred until 09:00 PKT (Asia/Karachi quiet hours active)
```

> A warm, paper-ledger financial platform for **Kamran Karyana General Store** — built with Next.js 16, Prisma 7, PostgreSQL, integer-paisa accounting, cryptographic audit chains, bilingual English/Urdu (RTL) support, PWA offline sync, and an Android Trusted Web Activity (TWA) wrapper.

---

## Architecture Map

```text
+-----------------------------------------------------------------------+
|                         KKGS KHATA PLATFORM                           |
+------------------+------------------+----------------+----------------+
|  Landing Site    |  Owner ERP       | Customer Portal| Admin Console  |
|  /  and  /ur     |  /app/*          | /me/*          | /admin/*       |
|------------------|------------------|----------------|----------------|
| - Pixel street   | - Home (3s view) | - My Khata     | - KPI Overview |
| - ASCII terminal | - Khata split    | - Ledger       | - Masked PII   |
| - APK #download  | - Counter (POS)  | - 4-step Pay   | - Support Mode |
| - EN / UR SEO    | - Cashbook       | - Orders/Shop  | - Kill Switch  |
| - Landing 404    | - Stock/Orders   | - Receipts PDF | - Broken Links |
+------------------+------------------+----------------+----------------+
         |                   |                 |                |
         +-------------------+--------+--------+----------------+
                                      |
                    +-----------------+-----------------+
                    |      CORE ENGINE & SECURITY       |
                    |-----------------------------------|
                    | - Integer Paisa Math (no floats)  |
                    | - SHA-256 Merkle Audit Chain      |
                    | - Role Isolation (7 RBAC roles)   |
                    | - Gapless Receipts + Resend Email |
                    | - PKT Quiet-Hour Reminder Planner |
                    +-----------------------------------+
```

---

## Core Guarantees

- **Zero Floating-Point Money**: Every rupee is stored and computed in integer `paisa` (`BigInt`), formatted in `en-PK` and Urdu words.
- **Tamper-Evident Audit Trails**: Ledger entries and admin actions are forward-chained with deterministic SHA-256 Merkle hashes.
- **Strict Role & Tenant Isolation**: 7 roles (`SUPER_ADMIN`, `OWNER`, `MANAGER`, `STAFF`, `ACCOUNTANT`, `DELIVERY`, `CUSTOMER`) enforced server-side via `requireShopMember`, `requireCustomerParty`, and `requireAdmin`.
- **Culturally Respectful Reminders**: Scheduled in `Asia/Karachi` with automatic pauses for night quiet hours (`21:00-09:00 PKT`), Friday Jumma (`12:30-14:30 PKT`), and daily prayer windows.
- **Bilingual EN (LTR) & UR (RTL)**: 861 synchronized i18n keys across 36 namespaces with CSS logical properties (`ps-`, `pe-`, `ms-`, `me-`).
- **Role-Aware 404 & Broken-Link Telemetry**: Dedicated `noindex` 404 pages inside each shell plus PII-sanitized broken-link tracking on `/admin/health`.

---

## Quick Start (Local Development)

### Prerequisites
- **Node.js 20+** and **pnpm 12+**
- **PostgreSQL** database

### Setup & Run
```powershell
# 1. Install dependencies & generate Prisma 7 client
pnpm install

# 2. Configure environment variables (never commit .env)
Copy-Item .env.example .env

# 3. Push schema and seed sample data
pnpm db:migrate
pnpm db:seed

# 4. Start development server
pnpm dev
```

### Verification Suite
```powershell
pnpm i18n:check                  # 100% EN/UR dictionary parity
npx tsx scripts/verify-art.ts    # Pixel sprite & ASCII grid validation
pnpm typecheck                   # TypeScript check (tsc --noEmit)
pnpm run build                   # Production Prisma + Next.js Turbopack build
npx tsx --test tests/backend-core.test.ts tests/messaging.test.ts tests/role-isolation.test.ts tests/pwa.test.ts tests/landing.test.ts
```

---

## Building the Android APK on a Low-End PC (8 GB RAM / 4 Cores / 1 GB GPU)

You **do not** need Android Studio (4-6 GB RAM) or the Android Emulator (2-4 GB RAM) to build and test the **KKGS Khata** Android TWA APK (`pk.kkgs.khata`). Using **Bubblewrap CLI + JDK 17 + Android Command-Line Tools** keeps peak build memory under ~2 GB.

### 1. Prepare Your PC (Before Building)
- Close heavy background apps (Chrome tabs, Discord, Docker, extra IDE windows) so Windows has ~4-5 GB of free RAM.
- Cap Gradle memory so your 4-core CPU and 8 GB RAM do not thrash disk swap. Create or edit `C:\Users\<YourUser>\.gradle\gradle.properties`:
  ```properties
  org.gradle.jvmargs=-Xmx1536m -XX:MaxMetaspaceSize=512m -XX:+HeapDumpOnOutOfMemoryError
  org.gradle.daemon=false
  org.gradle.parallel=false
  org.gradle.workers.max=2
  ```
  - `-Xmx1536m` caps the JVM heap at 1.5 GB.
  - `daemon=false` frees all RAM immediately after the build finishes.
  - `workers.max=2` keeps 2 CPU cores free so Windows stays responsive.

### 2. Install Lightweight Tooling
1. Install **JDK 17** (Eclipse Temurin 17 LTS) and verify `keytool -version` works in PowerShell.
2. Install **Bubblewrap CLI**:
   ```powershell
   npm install -g @bubblewrap/cli
   ```
   When Bubblewrap asks to download the Android SDK / Command-Line Tools on first run, accept (`yes`). It downloads only the lightweight CLI build tools (~300 MB), not Android Studio.

### 3. Generate Your Offline Signing Keystore (One-Time)
Store your keystore **outside** the git repository (e.g., `C:\kkgs-secrets\kkgs-release.keystore`):
```powershell
mkdir C:\kkgs-secrets
keytool -genkeypair -v `
  -keystore C:\kkgs-secrets\kkgs-release.keystore `
  -alias kkgs-khata-key `
  -keyalg RSA -keysize 2048 -validity 10000
```
Extract your release **SHA-256** fingerprint:
```powershell
keytool -list -v -keystore C:\kkgs-secrets\kkgs-release.keystore -alias kkgs-khata-key
```
Copy the `SHA256:` value into `public/.well-known/assetlinks.json`, commit, and deploy so `https://khata.kkgs.pk/.well-known/assetlinks.json` is live.

### 4. Build & Sign the APK
```powershell
cd d:\khata\android

# First-time setup (generates Gradle wrapper; point to C:\kkgs-secrets\kkgs-release.keystore)
bubblewrap init --manifest="https://khata.kkgs.pk/manifest.webmanifest"

# Build signed APK & AAB
bubblewrap update
bubblewrap build
```
Outputs in `d:\khata\android\`:
- `app-release-signed.apk` (for direct distribution)
- `app-release-bundle.aab` (for Play Console if needed later)

### 5. Verify Signature & Update `public/apk/latest.json`
```powershell
# Verify signing certificate
apksigner verify --print-certs d:\khata\android\app-release-signed.apk

# Compute SHA-256 checksum & size in bytes
$apk = "d:\khata\android\app-release-signed.apk"
(Get-FileHash -Path $apk -Algorithm SHA256).Hash.ToLower()
(Get-Item $apk).Length
```
Update `public/apk/latest.json` with the real `sha256`, `sizeBytes`, `apkPath`, and set `"isPlaceholder": false`.

### 6. Test Without an Emulator (Saves 3+ GB RAM)
- Copy `app-release-signed.apk` to your Android phone via USB/WhatsApp/Drive and tap to install, **or**
- Enable **USB Debugging** on your phone and run `adb install -r d:\khata\android\app-release-signed.apk`.

For full release hygiene and 3-2-1 keystore backup rules, see [docs/release-runbook.md](docs/release-runbook.md) and [docs/keystore-backup.md](docs/keystore-backup.md).

---

## Project Docs & Reports

- [MASTER Specification](MASTER.md)
- [Contracts Index](docs/contracts/routes.md)
- [Android Release Runbook](docs/release-runbook.md)
- [Keystore Backup Guide](docs/keystore-backup.md)
- [Third-Party Notices](docs/THIRD_PARTY_NOTICES.md)
- [Legal Policy Templates](docs/legal/privacy-policy.md)
