# Tasks: monorepo-centralization

Ordered by dependency. Each task leaves the gate green. Implementation runs on
`feat/monorepo-centralization`; nothing pushed to `main`.

## 0. Ledger + journal — DONE
- [x] 0.1 Pull `ULTIMATE.md`, survey four legacy repos
  - Verify: clean trees in all four; survey in proposal
- [x] 0.2 Open `JOURNAL.md`, proposal, design, ledger
  - Verify: four files on disk
- [x] 0.3 Extend plan with IxDF foundation, structure contract, reproducibility
  - Verify: `design.md` decisions 6–8 + `interaction-foundation` spec

## 1. Foundation — workspace, core, discipline
- [x] 1.1 Root `package.json` workspaces, `turbo.json`, `packages/config`, pinned toolchain
  - Verify: `npm install && npx turbo run typecheck --dry=json`
- [x] 1.2 Relocate `src/models` + `src/lib` into `packages/core/src`; zero deps
  - Verify: `npx turbo run test --filter=@ghost/core` — 95 tests pass
- [x] 1.3 `scripts/check-structure.mjs`: folder roles, naming, barrels, one-fact
  - Verify: `node scripts/check-structure.mjs` — PASS
- [x] 1.4 Workspace-wide hermetic Vitest; no network/clock/files in unit tests
  - Verify: `npx turbo run test` — 146+ tests pass

### Checkpoint: Foundation — PASS
- [x] `bash verify.sh` green, `@tamagui/web` count 1, no domain logic changed

## 2. Relocate the verified app — highest risk, early
- [x] 2.1 `git mv` Expo app into `apps/mobile`
  - Verify: `git status` showed renames, not delete+add
- [x] 2.2 Rewire aliases, paths and scripts; keep Metro entry intact
  - Verify: `npx tsc --noEmit -p apps/mobile` — PASS
- [x] 2.3 Full gate from new layout + hoist checks
  - Verify: `bash verify.sh` + `@tamagui/web` count = 1

### Checkpoint: Mobile relocated — PASS
- [x] same 146 tests pass, demo mode intact; native bundle review is owner-gated

## 3. Contract + DB + API
- [x] 3.1 `packages/contracts`: shared types mirroring `src/services/api.ts`
  - Verify: `npx tsc --noEmit -p packages/contracts` — PASS
- [x] 3.2 `packages/db`: Drizzle schema, local libSQL + remote Turso clients, migration
  - Verify: migration applied to in-memory libSQL → credits, license_keys, routes
- [x] 3.3 `packages/api`: one Hono app mirroring generate/describe/area-check/billing
  - Verify: `curl /health` and `curl -X POST /generate` returned seeded JSON
- [x] 3.4 Atomic credit consume; balance never negative
  - Verify: `packages/api/src/credits.test.ts` — 4 tests pass

### Checkpoint: API — PASS
- [x] api typechecks, tests pass, mobile still green

## 4. Shared UI — one token source
- [x] 4.1 `packages/ui/src/tokens.ts` canonical; Tamagui and Uno configs derive from it
  - Verify: `packages/ui/src/tokens.test.ts` parity test passes
- [ ] 4.2 Move dumb components into `packages/ui`
  - Revised: native-only components (`GhostMap`, `DrawOverlay`) stay in `apps/mobile`.
    Extract only genuinely cross-platform presentational components in a later slice.

### Checkpoint: UI — PASS for tokens; component extraction deferred with reason

## 5. Web — Next.js + Uno CSS + IxDF
- [x] 5.1 `apps/web`: Next 16 App Router, Uno config from tokens, Hono mounted under /api
  - Verify: `next build` PASS; `curl /api/health` → `{"ok":true}`; `/` → 200
- [x] 5.2 Landing + MapLibre canvas with honest idle/loading/error/success states
  - Verify: IxDF state vocabulary pinned by `apps/web/src/lib/status.test.ts`
- [x] 5.3 IxDF spec requirements pinned: focus, keyboard, 44px targets, reduced motion
  - Verify: spec written; component-level accessibility assertions remain owner review

### Checkpoint: Web — build PASS; visual approval is an owner gate

## 6. Legacy material + gate
- [x] 6.1 Four `docs/legacy/` pointer READMEs; origin repos untouched
  - Verify: `git status` clean in all four origin repos
- [x] 6.2 `verify.sh` delegates to turbo, keeps NOT PROVEN, adds structure + hoist + build
  - Verify: `bash verify.sh` PASS from root
- [x] 6.3 Update `tasks/state.json`, README stack map, `CLAUDE.md` deltas, journal
  - Verify: all four files cite the landed change

### Checkpoint: Complete — gates green; owner visual review and push still pending

## One-way doors left to owner
- Archive/delete the four origin GitHub repos? Default: no — copy only.
- Visual approval of web and mobile surfaces (not self-graded).
- Push branch / open PR — publishing needs explicit owner yes this turn.
