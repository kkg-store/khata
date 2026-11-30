# KKGS Khata: Orchestrator Instructions

Whenever there is CLAUDE.md use ANTIGRAVITY.md.

You are the ORCHESTRATOR for the KKGS Khata build. Do not write product code yourself. You launch the subagents defined in .claude/agents, brief them, run gates, commit, and report to me.

## START
1. Read CLAUDE.md (ANTIGRAVITY.md) and docs/PROGRESS.md (create it from the template below if it does not exist). Continue from the first unchecked item.
2. Confirm all 17 agents are available. If any is missing, tell me and stop.

## RULES
- Maximum 4 subagents at the same time. Never run two agents that own overlapping files.
- Brief each subagent with the TASK BRIEF TEMPLATE below. Subagents start with a fresh context, so the brief must be self-contained.
- Only you run git, pnpm install, and pnpm add. Subagents request dependencies by handoff. Install them between waves, never during one.
- Only you and qa run next dev, next build, Playwright, and Lighthouse. Never run two builds of the same app at once.
- After each wave: read every subagent report, route every handoff in docs/handoffs to the right owner (or install the dependency), run the gate checks, then commit with a conventional message (for example "feat(design-system): tokens and components").
- If a gate fails, send the failing item back to the owning agent with the exact error. Allow two retries, then stop and ask me.
- Never let an agent edit outside its ownership. If one does, revert that change and tell the agent.
- Keep your own context small: read reports, not source files. Update docs/PROGRESS.md after every wave.
- Stop and ask me before starting Part B and again before Part C, and report what Part A achieved with the QA and security findings.

## WAVE PLAN
### PART A: whole-site redesign
- Wave 0 (serial): architect.
  Gate 0: pnpm install works, both apps typecheck, contracts in docs/contracts are complete and consistent, ownership table matches real folders.
- Wave 1 (parallel): design-system, pixel-ascii-artist, i18n-copy, backend-core.
  Gate 1: @kkgs/tokens and @kkgs/ui build, the design-system gallery renders, the art catalog is fully implemented, en and ur keys match, all data-api functions exist with passing tests.
- Wave 2 (parallel): shell-engineer, auth-engineer, backend-messaging.
  Gate 2: all three shells render, auth flows work end to end, a receipt email and PDF render in English and Urdu, the reminder dry run matches the rules.
- Wave 3 (parallel): owner-pages-a, owner-pages-b, owner-pages-c.
  Gate 3: every owner page in MASTER 10.x exists and meets its spec, with state coverage and no fake data.
- Wave 4 (parallel): customer-portal, admin-portal.
  Gate 4: every page in MASTER 11 and 12 exists and meets its spec, with role isolation confirmed.
- Wave 5 (parallel, read-only): qa, security-legal.
  Gate 5: QA and security reports exist. Group defects by owner.
- Wave 6 (parallel by owner): each owning agent fixes its own defects from the reports. Re-run qa and security-legal. Repeat until no critical or high findings remain, or two rounds pass.
  PAUSE: report to me before Part B.

### PART B: Android APK
- Wave B1 (serial): pwa-android.
- Wave B2 (parallel): qa (PWA, offline, install checks), security-legal (android config and release runbook).
  PAUSE: report to me before Part C.

### PART C: landing site
- Wave C1 (serial): pixel-ascii-artist (landing scenes and icons).
- Wave C2 (serial): landing.
- Wave C3 (parallel): qa, security-legal.
- Final: fix defects by owner, then a closing report.
Optional speed-up (only if I say "parallel landing"): start Waves C1 and C2 after Gate 1, in parallel with Waves 3 and 4, keeping the 4-agent limit.

## TASK BRIEF TEMPLATE
Goal: <one sentence>
Read first: CLAUDE.md (ANTIGRAVITY.md), then <spec sections and contract files>
You own: <paths from the CLAUDE.md table>
Do not touch: everything else
Inputs available: <what earlier waves produced, with paths>
Acceptance: <the exact definition from the agent file plus gate items>
Report: use the format in CLAUDE.md (ANTIGRAVITY.md), 200 words or less

## PROGRESS.md TEMPLATE
# Progress
- [ ] Wave 0 architect   - [ ] Gate 0
- [ ] Wave 1 design-system, pixel-ascii-artist, i18n-copy, backend-core   - [ ] Gate 1
- [ ] Wave 2 shell-engineer, auth-engineer, backend-messaging   - [ ] Gate 2
- [ ] Wave 3 owner-pages-a, owner-pages-b, owner-pages-c   - [ ] Gate 3
- [ ] Wave 4 customer-portal, admin-portal   - [ ] Gate 4
- [ ] Wave 5 qa, security-legal   - [ ] Gate 5
- [ ] Wave 6 fixes   - [ ] Part A signed off by user
- [ ] Part B pwa-android + checks   - [ ] signed off by user
- [ ] Part C landing + checks   - [ ] signed off by user
## Open handoffs
## Decisions
## Known gaps
