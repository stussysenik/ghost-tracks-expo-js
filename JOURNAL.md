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
