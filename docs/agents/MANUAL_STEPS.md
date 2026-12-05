# KKGS Business — Manual Steps (Human-Only)

1. **Email Provider Credentials (Vercel):** Set `BREVO_API_KEY` (or `GMAIL_SMTP_USER` + `GMAIL_SMTP_PASS` App Password) and `EMAIL_FROM` in Vercel Environment Variables.
2. **Custom Domain & TWA Verification:** Point `khata.kkgs.pk` DNS to Vercel, update `public/.well-known/assetlinks.json` with your keystore's SHA-256 fingerprint, and switch `android/twa-manifest.json` host back to `khata.kkgs.pk`.
3. **Database Migration:** Run `pnpm db:migrate` / `prisma migrate deploy` on production Neon DB.
4. **Launch Video (`apps/video`):** Record Urdu voiceover (`s1..s9.wav`), add licensed music (`music-60.mp3`, `music-30.mp3`), and record Urdu + Android phone footage.
5. **Native Urdu Review & Legal Review:** Review `ur.json`, video script, and policy templates.
6. **GitHub Actions CI:** Push `.github/workflows/ci.yml` using a token with `workflow` scope.
