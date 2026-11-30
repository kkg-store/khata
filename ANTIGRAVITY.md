# KKGS Khata: shared project memory (every agent reads this first)

## Mission
Build KKGS Khata for Kamran Karyana General Store: owner app (/app), customer portal (/me), admin (/admin), an Android APK (Trusted Web Activity), and a separate landing site with an APK download. Quality bar: professional, original, fast on a low-end Android phone, fully Urdu and English.

## Specs
- docs/spec/MASTER.md: UX/UI, stack, every page, APK, landing site. MASTER wins on anything visual, structural, or about the stack.
- docs/spec/PROMPT.md: business rules (ledger math, reminders, receipts, roles, legal).
- docs/contracts/*.md: cross-agent contracts written by the architect. Contracts win over your own assumptions.
- Read only the sections named in your agent file. Do not read whole specs.

## Hard rules
1. No emojis anywhere. Lucide icons for functional icons. Pixel and ASCII art only through the @kkgs/ui art components.
2. Every visible string comes from i18n keys (packages/tokens/i18n). No hard-coded UI text.
3. Light theme only. Colors, spacing, radii, fonts, and motion come from tokens. No raw hex values in components.
4. Fonts: Bricolage Grotesque, Onest, Pixelify Sans (accents only), JetBrains Mono (ASCII only), Noto Nastaliq Urdu, Noto Naskh Arabic. No serif fonts, no monospace money.
5. Money is integer paisa. Use the shared money helpers. Totals come only from the backend-core query layer.
6. No fake data, no lorem ipsum, no TODO placeholders. Sample data exists only in the dev seed, flagged is_sample, with a visible "Sample data" banner.
7. Every page ships loading, empty, error, and offline states, RTL support, keyboard support, and a 360px mobile layout.
8. Authorization is enforced on the server in every query and action (shop scope, customer party scope). Hiding things in the UI is never enough.
9. Use logical CSS properties only (ms, me, ps, pe, start, end).
10. Do not copy third-party art, logos, code, or copy. Record every dependency and template license in docs/THIRD_PARTY_NOTICES.md.

## Packages and commands
- Workspace packages: web (apps/web), landing (apps/landing), @kkgs/tokens, @kkgs/ui, @kkgs/db.
- Every package exposes typecheck, lint, and test scripts.
- Allowed for agents: pnpm --filter <package> typecheck, pnpm --filter <package> lint, pnpm --filter <package> test.
- Orchestrator and qa only: pnpm install, pnpm add, next dev, next build, git commands, Playwright and Lighthouse runs.

## File ownership (edit only what you own)
| Agent | May edit |
|---|---|
| architect | root configs, .env.example, packages/db/prisma/**, docs/contracts/** |
| design-system | packages/tokens/theme.css, fonts.ts, motion.ts, index.ts; packages/ui/src/components/**; apps/web/src/components/ui/**; apps/web/src/app/(admin)/admin/design-system/** |
| pixel-ascii-artist | packages/tokens/pixel/**, packages/tokens/ascii/**, packages/ui/src/art/** |
| i18n-copy | packages/tokens/i18n/** |
| backend-core | packages/db/src/queries/**, apps/web/src/server/{queries,actions,authz,money}/** |
| backend-messaging | apps/web/src/server/{receipts,reminders,email,jobs}/**, apps/web/src/emails/**, apps/web/src/app/api/{cron,webhooks/resend}/**, apps/web/src/app/(public)/** |
| shell-engineer | apps/web/src/components/shell/**, apps/web/src/app/layout.tsx, route-group layouts, global state pages |
| auth-engineer | apps/web/src/app/(auth)/**, apps/web/src/middleware.ts, apps/web/src/lib/auth/**, apps/web/src/app/api/webhooks/clerk/** |
| owner-pages-a | owner Home, Khata, customer profile, quick entry, Transactions, Cashbook (routes and features) |
| owner-pages-b | owner POS, Orders, Stock, Receipts UI, Reminders UI, Reports |
| owner-pages-c | owner Staff, Online shop, Settings, Backup, Security, Activity, Help |
| customer-portal | apps/web/src/app/(customer)/me/**, apps/web/src/features/customer/** |
| admin-portal | apps/web/src/app/(admin)/admin/** except design-system, apps/web/src/features/admin/** |
| pwa-android | apps/web/public/manifest*, apps/web/public/.well-known/**, service worker files, apps/web/src/app/api/version/**, android/**, docs/release-runbook.md, docs/keystore-backup.md |
| landing | apps/landing/** |
| qa | tests/**, docs/reports/qa-*.md (read-only on source code) |
| security-legal | docs/legal/**, docs/THIRD_PARTY_NOTICES.md, docs/reports/security-*.md (read-only on source code) |
| orchestrator | CLAUDE.md, docs/PROGRESS.md, git, dependency installs |

## Collaboration protocol
- Only edit files you own. If you need a change in someone else's files, write docs/handoffs/<yyyymmdd-hhmm>-<from>-to-<owner>.md and finish the rest of your task.
- Need a new dependency? Write a handoff to the orchestrator with the exact package, version, and reason. Never edit lockfiles.
- Contracts in docs/contracts are the interface between agents. Never change a contract; request a change from the architect through a handoff.
- Brief your final report in 200 words or less. Put long detail in docs/reports/<agent>-<task>.md.

## Handoff template
```
From: <agent>   To: <agent>   Date: <date>
Need: <one sentence>
Why: <one sentence>
Exact change: <file, function, or package, with the signature if relevant>
Blocking: yes or no
```

## Report format
```
Agent: <name>   Task: <name>
Done: <bullets of what exists now, with file paths>
Verified: <commands run and results>
Not done: <bullets, with reasons>
Handoffs created: <file names>
Risks: <bullets>
```

## Definition of done (every task)
- Typecheck, lint, and tests pass for every package you touched.
- Every visible string is an i18n key. No raw hex values. No emoji. No TODO.
- Loading, empty, error, and offline states exist and use the shared components.
- Layout checked at 360px and 1440px widths, in English (LTR) and Urdu (RTL).
- Keyboard focus works and every icon-only control has an aria-label.
