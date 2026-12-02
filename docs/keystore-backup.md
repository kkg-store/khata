# KKGS Khata — Release Keystore & Backup Policy

The Android release keystore (`kkgs-release.keystore`) is the cryptographic identity of **KKGS Khata** (`pk.kkgs.khata`). If it is lost or compromised, you cannot ship updates to existing users without changing the package ID.

**NEVER commit `*.keystore`, `*.jks`, or keystore passwords to Git.**

---

## 1. Generate the Release Keystore (One-Time)

Store the keystore **outside** the repository (for example `C:\Users\<You>\Keys\kkgs-release.keystore`).

```powershell
mkdir -Force "$env:USERPROFILE\Keys"
keytool -genkeypair -v `
  -keystore "$env:USERPROFILE\Keys\kkgs-release.keystore" `
  -alias kkgs-khata-key `
  -keyalg RSA `
  -keysize 2048 `
  -validity 10000
```

When prompted:
- Use strong, distinct passwords for both the **keystore** and the **key** (store them immediately in your password manager).
- Enter organizational details for Kamran Karyana General Store (e.g., `CN=KKGS Khata, O=Kamran Karyana General Store, L=Karachi, C=PK`).

---

## 2. Extract SHA-256 Fingerprint for `assetlinks.json`

Run `keytool -list` to inspect the certificate fingerprint:

```powershell
keytool -list -v `
  -keystore "$env:USERPROFILE\Keys\kkgs-release.keystore" `
  -alias kkgs-khata-key
```

Copy the **SHA256** value (64 hex characters separated by colons, e.g. `AA:BB:CC:...`) and replace `REPLACE_WITH_RELEASE_KEYSTORE_SHA256_FINGERPRINT` in:
- `public/.well-known/assetlinks.json`

Verify live after deployment:
- `https://khata.kkgs.pk/.well-known/assetlinks.json` returns HTTP `200` with `Content-Type: application/json`.

---

## 3. Mandatory 3-2-1 Backup Procedure

Immediately after generating the keystore:
1. **Password Manager:** Save the keystore password, key password, alias (`kkgs-khata-key`), and SHA-256 fingerprint in your team password manager.
2. **Offline Backup #1:** Copy `kkgs-release.keystore` onto an encrypted USB drive stored in a secure physical location.
3. **Offline Backup #2:** Store a second encrypted copy (e.g. BitLocker/7-Zip AES-256 archive) on an offline external drive or secondary secure vault.
4. **Verify Restorability:** Test opening the backed-up keystore with `keytool -list` before deleting any temporary copy.

---

## 4. Password Rotation

If a team member with keystore access leaves or a password may have been exposed, rotate both passwords immediately:

### Rotate Keystore Password
```powershell
keytool -storepasswd `
  -keystore "$env:USERPROFILE\Keys\kkgs-release.keystore"
```

### Rotate Key Alias Password
```powershell
keytool -keypasswd `
  -keystore "$env:USERPROFILE\Keys\kkgs-release.keystore" `
  -alias kkgs-khata-key
```

After rotating passwords, update the password manager and replace both offline backups.
