# KKGS Business — Test Strategy

- **Unit & Property Tests (`packages/domain`):** 100% coverage target on money math, order/payment state machines, FIFO/FEFO inventory allocation, promotions, loyalty, wallet, and bundles (`vitest run`).
- **Contract & Auth Matrix:** Zod validation on all routes/actions; tenant `shopId` scoping enforced.
- **E2E & Visual (`tests/`):** Playwright journeys at `1440` and `390` in English LTR and Urdu RTL with `?motion=test`.
- **CI Gate:** `.github/workflows/ci.yml` runs `pnpm typecheck`, `pnpm --filter @kkgs/domain test`, and `pnpm build` on every push/PR.
