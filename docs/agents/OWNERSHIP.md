# KKGS Business — File Ownership Map

Each agent edits ONLY the paths it owns. Any cross-cutting change goes through `docs/agents/REQUESTS.md`.

| Agent | Role | Owned Paths |
|---|---|---|
| A0 | Lead Orchestrator | `docs/agents/**`, `docs/specs/**` |
| A1 | Platform & Foundation | `packages/db/**`, `packages/domain/src/core/**`, `packages/contracts/**`, `prisma/migrations/**` |
| A2 | Commerce Backend | `src/server/{orders,payments,checkout,wallet}/**`, `packages/domain/src/{orders,payments,wallet}/**` |
| A3 | Logistics | `src/server/{delivery,rider,pickup}/**`, `src/app/rider/**`, `packages/domain/src/delivery/**` |
| A4 | Stock & Purchasing | `src/server/{inventory,purchasing,suppliers}/**`, `packages/domain/src/inventory/**` |
| A5 | Growth & Service | `src/server/growth/**`, `packages/domain/src/{loyalty,subscriptions,promotions,returns}/**` |
| A6 | Owner App UI | `src/app/(owner)/**`, `src/nav/**` |
| A7 | Storefront & Portal | `src/app/{shop,track,(customer),me}/**`, `D:\khata-landing/**` |
| A8 | Design System & Motion | `packages/tokens/**`, `packages/ui/**`, motion gallery |
| A9 | QA & Test Engineering | `tests/**`, `e2e/**`, `.github/workflows` (test jobs), `docs/qa/**` |
| A10 | Security & Compliance | `docs/security/findings.md` (review rights on sensitive paths) |
| A11 | Owner Assistant (F20) | `src/server/assistant/**`, `docs/assistant/**` |
| A12 | Release, DevOps & Android | `.github/workflows` (deploy jobs), `android/**`, `docs/release/**` |
| A13 | Launch Video (SPEC-4) | `D:\kkgs-launch-video/**` |
