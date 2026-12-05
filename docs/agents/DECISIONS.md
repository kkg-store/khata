# KKGS Business — Decisions Log (Append Only)

- **2026-12-04 (A0):** Precedence order locked: Addendum > SPEC-1 > SPEC-2 > SPEC-3 > SPEC-4 > V3 Master Prompt.
- **2026-12-04 (A0):** Palette locked to `#000000`, `#1F150C`, `#412D15`, `#E1DCC9` via `packages/tokens/theme.css` (`color-scheme: dark`).
- **2026-12-04 (A0):** Email sending unified in `src/lib/email/send-email.ts` (Brevo -> Gmail SMTP -> Resend).
- **2026-12-04 (A0):** `packages/domain` created as pure framework-free TypeScript package with Vitest (`12/12` passing).
- **2026-12-05 (A0):** Wave 0 Gate G0 passed (`pnpm typecheck` 0 errors, `packages/domain` 14/14 passing, `pnpm build` 111/111 routes). Tagged `gate-W0`.
