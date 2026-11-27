# JOURNAL.md — decisions, in order

Append-only. A changed mind is a new entry marking the old one superseded.
The full record lives here; code comments carry only the one-line why.

## 2026-11-22 — monorepo centralization opened

- Pulled `ULTIMATE.md` (`stussysenik/ULTIMATE.md`, already up to date).
- Surveyed the four legacy repos; all clean, all local on Desktop.
- Owner goal: one centralized repo here with Next.js + Expo + Tamagui + Hono +
  Turborepo + Drizzle + Turso + Uno CSS for web and cross-platform.
- Decision: copy legacy material into `docs/legacy/`, leave the four origin repos
  untouched. Deleting or archiving them is an owner one-way door, not an agent call.
- Decision: npm workspaces (not pnpm) — CLAUDE.md §12 requires a single hoisted
  `@tamagui/web`; npm keeps that invariant without extra config.
- Plan lives in `openspec/changes/monorepo-centralization/`. No source moved yet;
  implementation awaits owner go-ahead.

## 2026-11-22 — monorepo landed on a feature branch

- Owner approved with "write openspecs and everything ... use git often", so work
  runs on `feat/monorepo-centralization`, never `main`. No push or PR yet.
- `94343d0` plan committed; `93771f9` workspace foundation green; `764dae9` api;
  `8deb85f` owner notes ignored. Hono HTTP and Next `/api/health` verified by curl.
- npm nested 37 identical `@tamagui/web` copies (the documented §12 failure).
  `scripts/hoist-deps.mjs` now runs as postinstall and verify.sh asserts count = 1.
  Deviation from plan: standalone api uses `tsx`, not native strip-types — Node ESM
  cannot resolve the extensionless imports the bundlers handle.
- Deviation from plan: Next mounts Hono by calling `app.fetch` under `/api`
  instead of `@hono/vercel`. Same one-app outcome, one fewer dependency; curl proof
  in the 2026-11-22 session log.
- IxDF rules land in `openspec/specs/interaction-foundation/spec.md` and
  `docs/interaction-foundation.md`; the five-state vocabulary is pinned by
  `apps/web/src/lib/status.test.ts` and token parity by `packages/ui/src/tokens.test.ts`.
- Four legacy repos catalogued in `docs/legacy/`; origins untouched. Archiving
  them remains an owner one-way door.

## 2026-11-23 — branch published

- Owner authorized a push to remote. Pushed `feat/monorepo-centralization` with
  upstream tracking; 7 commits ahead of `origin/main`, tip `5ddd85f`.
- Verified with `git ls-remote origin refs/heads/feat/monorepo-centralization` —
  remote tip matches local `HEAD`. No PR opened (separate owner gate).

## 2026-11-27 — portfolio README

- README rewritten as a portfolio brief over the monorepo; install, Expo and verify commands unchanged
- Evidence: tracked captures `docs/img/berlin-summon.png` and `docs/img/berlin-ghost-line.png`
2026-11-27 — desktop sync: local work pushed to remote; tip verified against remote ref
