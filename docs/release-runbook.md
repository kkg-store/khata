# KKGS Khata — Android Release Runbook (Windows)

This runbook documents how to build, sign, verify, and publish the **KKGS Khata** Android APK (`pk.kkgs.khata`) on Windows using Bubblewrap.

---

## 1. Prerequisites (Windows)

1. **Node.js 20+** and **pnpm** installed.
2. **JDK 17** (Eclipse Temurin or Microsoft OpenJDK) with `keytool` on `PATH`.
3. **Bubblewrap CLI**:
   ```powershell
   npm install -g @bubblewrap/cli
   ```
4. **Android SDK** (Bubblewrap can download Android SDK & Build Tools on first run, or point it to an existing `ANDROID_HOME`).
5. **Production Deployment**: Ensure `https://khata.kkgs.pk` is live over HTTPS with:
   - `https://khata.kkgs.pk/manifest.webmanifest`
   - `https://khata.kkgs.pk/.well-known/assetlinks.json` containing the release keystore's SHA-256 fingerprint.

---

## 2. Bump Version

Every release **must** increment `versionCode` (strictly increasing integer) and update `versionName` (semantic `MAJOR.MINOR.PATCH`):

1. Update `android/twa-manifest.json`:
   - `appVersionName`: e.g. `"1.0.1"`
   - `appVersion`: `"1.0.1"`
   - `appVersionCode`: e.g. `2`
2. Update `package.json` `"version"` to match `versionName`.
3. Set deployment environment variables for `/api/version`:
   - `NEXT_PUBLIC_APP_VERSION=1.0.1`
   - `APP_VERSION_CODE=2`
   - `APP_RELEASED_AT=2026-12-02T18:00:00Z`
   - `MIN_SUPPORTED_VERSION_CODE=1`

---

## 3. Build & Sign APK and AAB

Navigate to `android/` (or your Bubblewrap project folder):

```powershell
cd d:\khata\android
```

### First-time setup (generates Gradle wrapper & Android project)
```powershell
bubblewrap init --manifest="https://khata.kkgs.pk/manifest.webmanifest"
```
> When prompted for the signing key, point to your **offline** keystore path (e.g. `C:\Users\<You>\Keys\kkgs-release.keystore`) with alias `kkgs-khata-key`. Never place the keystore inside `d:\khata`.

### Apply custom manifest additions
Ensure `app/src/main/AndroidManifest.xml` includes the deep links (`/r/`, `/verify/`, `/link`) and `android:usesCleartextTraffic="false"` from `android/intent-filters-snippet.xml`.

### Build signed APK & AAB
```powershell
bubblewrap update
bubblewrap build
```
Bubblewrap outputs:
- `app-release-signed.apk` (for direct download)
- `app-release-bundle.aab` (for future Google Play upload)

---

## 4. Verify Signature, Asset Links & Generate `latest.json`

Verify the APK signing certificate and confirm it matches the live Digital Asset Links file:

```powershell
# 1. Verify APK signature and print signing certificate SHA-256 digest
apksigner verify --print-certs d:\khata\android\app-release-signed.apk

# 2. Verify live assetlinks.json contains the matching SHA-256 fingerprint (no placeholders)
curl https://khata.kkgs.pk/.well-known/assetlinks.json
```

Compute the APK SHA-256 checksum and file size in PowerShell:

```powershell
$apkPath = "d:\khata\android\app-release-signed.apk"
$hash = (Get-FileHash -Path $apkPath -Algorithm SHA256).Hash.ToLower()
$size = (Get-Item $apkPath).Length
Write-Output "SHA-256: $hash"
Write-Output "Size (bytes): $size"
```

Create or update `public/apk/latest.json` (used by the landing page download section):

```json
{
  "version": "1.0.1",
  "versionCode": 2,
  "date": "2026-12-02",
  "sizeBytes": 4200000,
  "sha256": "<paste-64-char-lowercase-sha256-here>",
  "minAndroid": "5.0 (API 21)",
  "downloadUrl": "https://github.com/<org>/<repo>/releases/download/v1.0.1/kkgs-khata-v1.0.1.apk",
  "changelog": [
    "Offline khata sync improvements",
    "Receipt deep links and Urdu layout polish"
  ]
}
```

---

## 5. Android Developer Verification Registration

Before distributing the APK publicly:
1. Register a developer account in the **Android Developer Console / Google Play Console**.
2. Register package name `pk.kkgs.khata` and associate your release signing key's SHA-256 certificate fingerprint.
3. Re-check Google's current Android developer verification rules before every release, as verification requirements are rolled out in stages.

---

## 6. Pre-Release Testing Checklist

Test the signed APK on **at least two real Android devices** (including one low-end Android phone over slow 3G/4G mobile data):
- [ ] App opens full screen without a Chrome address bar (`assetlinks.json` verified).
- [ ] Splash screen shows Paper background (`#F6F7F6`) and fades out under 1.2s.
- [ ] Back button closes open sheets/modals first, then navigates back, then exits.
- [ ] Deep links (`https://khata.kkgs.pk/r/<token>`) open directly in the app.
- [ ] Offline entry creation queues in IndexedDB and syncs when data reconnects.
- [ ] Update banner appears when `/api/version` returns a newer `versionName`.

---

## 7. End-User Install Guide (English & Urdu)

Include these honest instructions on the download page:

**English:**
1. Tap **Download APK** and open the downloaded `kkgs-khata.apk` file.
2. Android may ask to allow **"Install unknown apps"** from your browser — tap **Settings** and enable it for this browser.
3. If Google Play Protect shows a prompt because the app is downloaded outside Google Play, verify the SHA-256 checksum matches the website, then tap **Install anyway**.

**Urdu (اردو):**
1. **Download APK** پر ٹیپ کریں اور ڈاؤن لوڈ کی گئی `kkgs-khata.apk` فائل کھولیں۔
2. اینڈرائیڈ آپ کے براؤزر سے **"Install unknown apps" (اس ذرائع سے انسٹال کریں)** کی اجازت مانگ سکتا ہے — **Settings** پر ٹیپ کر کے اجازت دیں۔
3. اگر Google Play Protect کوئی پیغام دکھائے تو ویب سائٹ پر دیے گئے SHA-256 چیک سم سے تصدیق کریں اور **Install anyway** پر ٹیپ کریں۔
