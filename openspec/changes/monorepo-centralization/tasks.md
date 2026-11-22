# Tasks: monorepo-centralization

Ordered by dependency. Each task leaves the gate green. Nothing is committed to
`main` — implementation runs on `feat/monorepo-centralization`.

## 0. Ledger + journal — DONE
- [x] 0.1 Pull `ULTIMATE.md` (already up to date), survey four legacy repos
  - Verify: clean trees in all four; survey in proposal
- [x] 0.2 Open `JOURNAL.md`, proposal, design, ledger
  - Verify: four files on disk
- [x] 0.3 Extend plan with IxDF interaction foundation, structure contract, reproducibility
  - Verify: `design.md` decisions 6–8 + `interaction-foundation` spec

## 1. Foundation — workspace, core, discipline
- [ ] 1.1 Root `package.json` workspaces, `turbo.json`, `packages/config`, pinned toolchain
  - Verify: `npm install && npx turbo run typecheck --dry=json`
- [ ] 1.2 Relocate `src/models` + `src/lib` into `packages/core/src`; zero deps
  - Verify: `npx turbo run test --filter=@ghost/core`
- [ ] 1.3 `scripts/check-structure.mjs`: folder roles, naming, barrels, one-fact
  - Verify: `node scripts/check-structure.mjs`
- [ ] 1.4 Workspace-wide hermetic Vitest; no network/clock/files in unit tests
  - Verify: `npx turbo run test`

### Checkpoint: Foundation
- [ ] `bash verify.sh` green, `@tamagui/web` count 1, no domain logic changed

## 2. Relocate the verified app — highest risk, early
- [ ] 2.1 `git mv` Expo app into `apps/mobile` (app/, services, viewmodels, components, assets, ios, configs)
  - Verify: `git status` shows renames
- [ ] 2.2 Rewire aliases (`@ghost/core`), paths and scripts; keep Metro entry intact
  - Verify: `npx tsc --noEmit -p apps/mobile`
- [ ] 2.3 Full gate from new layout + hoist checks
  - Verify: `bash verify.sh` + `@tamagui/web` count = 1

### Checkpoint: Mobile relocated
- [ ] same 146 tests pass, demo mode intact, no visual regression self-graded

## 3. Contract + DB + API
- [ ] 3.1 `packages/contracts`: shared types mirroring `src/services/api.ts`
  - Verify: `npx tsc --noEmit -p packages/contracts`
- [ ] 3.2 `packages/db`: Drizzle schema, local libSQL + remote Turso clients, migration
  - Verify: migration applies to local file; dormant state tested with no env
- [ ] 3.3 `packages/api`: one Hono app mirroring generate/describe/area-check/billing
  - Verify: `curl` local server returns seeded shape with no secret
- [ ] 3.4 Atomic credit consume; balance never negative
  - Verify: unit test green

### Checkpoint: API
- [ ] api typechecks, tests pass, mobile still green

## 4. Shared UI — one token source
- [ ] 4.1 `packages/ui/src/tokens.ts` canonical; Tamagui config derives from it
  - Verify: colour parity test in both appearances
- [ ] 4.2 Move dumb components into `packages/ui`; rewire mobile
  - Verify: `bash verify.sh` + `@tamagui/web` count = 1

### Checkpoint: UI
- [ ] no raw hex/px introduced, product law unchanged

## 5. Web — Next.js + Uno CSS + IxDF
- [ ] 5.1 `apps/web`: Next App Router, Uno config derived from tokens, Hono catch-all mount
  - Verify: `npx turbo run build --filter=@ghost/web`; `curl /api/health`
- [ ] 5.2 Landing + map + library surfaces with honest idle/loading/empty/error states
  - Verify: component tests for IxDF rules; `DESIGN.md` token audit
- [ ] 5.3 IxDF spec requirements pinned: focus, keyboard, 44px targets, reduced motion
  - Verify: `npx vitest run --dir apps/web`; visual review deferred to owner

### Checkpoint: Web
- [ ] web builds, shares core/ui/contracts/db/api, no second source of truth

## 6. Legacy material + gate
- [ ] 6.1 Copy reference material into `docs/legacy/` with pointer READMEs
  - Verify: four pointer READMEs, origin repos untouched
- [ ] 6.2 `verify.sh` delegates to turbo, keeps NOT PROVEN, adds structure + token checks
  - Verify: `bash verify.sh` green from root
- [ ] 6.3 Update `tasks/state.json`, README stack map, `CLAUDE.md` deltas, journal
  - Verify: journal cites the closed change

### Checkpoint: Complete
- [ ] all gates green; owner reviews rendered web + mobile surfaces; no push without yes

## Open questions for owner (one-way doors only)
- Archive/delete the four origin GitHub repos? Default: no — copy only.
- Web map provider: MapLibre GL (default, matches Nuxt engine) vs Mapbox.
