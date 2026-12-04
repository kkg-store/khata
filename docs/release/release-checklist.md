# KKGS Business — Release Checklist

1. **Database & Backup:** Take pre-migration snapshot; verify `prisma migrate deploy` on staging.
2. **Environment Variables:** Verify `BREVO_API_KEY`, `GMAIL_SMTP_USER`, `GMAIL_SMTP_PASS`, `EMAIL_FROM`, `DATABASE_URL`, and Clerk keys in Vercel.
3. **Email Verification:** Run "Send test email" from `/admin/messaging` and confirm delivery.
4. **Feature Flags:** Verify `F01`–`F20` defaults per shop mode (`OFFLINE`, `ONLINE`, `HYBRID`).
5. **Android APK:** Sign `app-release-signed.apk` with `kkgs-release.keystore`, verify with `apksigner verify`, and update `public/.well-known/assetlinks.json`.
6. **Quality Gates:** `pnpm typecheck`, `pnpm --filter @kkgs/domain test`, and `pnpm build` all green.
