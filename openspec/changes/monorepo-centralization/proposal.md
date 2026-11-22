# Change: Centralize Ghost Tracks into one scalable monorepo

## Why

Ghost Tracks exists four times. `ghost-tracks` (SvelteKit + FastAPI) holds the
measured billing seam and marketing assets; `nuxt-ghost-tracks` (Nuxt + FastAPI)
holds the richest engine (graph, routing, placement, scoring, eval datasets);
`ghost-tracks-vanilla-alpine-php` holds dependency-free reference code and landing
copy; `swift-ghost-tracks` holds the only native SwiftUI client and its Motion
polish. This repo, `ghost-tracks-expo-js`, holds the one working, gate-green product
loop (Expo + Tamagui, 132+ tests, live simulator surface).

Four repos for one product means four dependency graphs, four openspec sets, and
four places a fix can be lost. The owner's correction: prototype in one place,
keep it simple, centralize the idea. This change makes this repo that place.

## What Changes

- **NEW** Turborepo + npm workspaces root: `apps/` (mobile, web, api) and
  `packages/` (core, ui, contracts, config).
- **RELOCATE** the working Expo app into `apps/mobile/` with `git mv` — no logic
  rewrite, same screens, same tests, same demo mode.
- **EXTRACT** pure domain (`src/models`, `src/lib`) into `packages/core` with zero
  dependencies — the one code shape all platforms can share.
- **NEW** `apps/api`: Hono service mirroring the existing endpoints
  (`/generate`, `/describe`, `/area/check`, `/billing/*`) with Drizzle ORM over
  Turso (libSQL) for routes, license keys and credit balances.
- **NEW** `packages/contracts`: one typed wire contract shared by api, web and
  mobile. Replaces the duplicated interfaces in `src/services/api.ts`.
- **NEW** `apps/web`: Next.js (App Router) with Tamagui for themed components and
  Uno CSS for web-only layout utilities. MapLibre GL is the web map (ported from
  the Nuxt repo); `react-native-maps` stays native.
- **EXTRACT** the Tamagui token set and dumb components into `packages/ui`, shared
  by web and mobile. Tokens stay closed per `DESIGN.md`.
- **PORT** reference material from the four legacy repos into `docs/legacy/`
  (engine algorithms, eval fixtures, billing contract, marketing copy, Swift
  Motion patterns). Origin repos are **not** deleted or archived here.
- **REPLACE** `verify.sh` with a Turbo-orchestrated gate that keeps the current
  lint/typecheck/test/factory/openspec checks and the `NOT PROVEN` list.

## Explicit scope decisions

- **Hono replaces the FastAPI reference, not the product contract.** The Python
  engine in `nuxt-ghost-tracks` is reference material for later TS ports; Python
  is not a runtime dependency of the requested stack.
- **The native surface is not regressed.** `react-native-maps`, AsyncStorage and
  Expo Router stay in `apps/mobile`; the unverified map-line rendering issue in
  `tasks/state.json` is not silently "fixed" by a rewrite.
- **One `@tamagui/web` instance, hoisted.** npm workspaces, no `--legacy-peer-deps`.
  Every install re-runs the CLAUDE.md §12 invariant checks.
- **Uno CSS and Tamagui do not overlap.** Tamagui paints themed stateful
  components from tokens; Uno CSS paints web-only structural layout. No raw hex
  or px in components.
- **The product law still holds.** No distance/time/pace in generator or library
  on any platform. Honest grade badges remain the one exception.

## Impact

- Affected specs: all canonical specs move to a shared `packages/core` +
  `packages/contracts` seam; `billing` gains a durable server ledger.
- Affected code: every file in `app/` and `src/` is relocated; imports change from
  `@/*` to package imports. No domain logic is rewritten in the same step.
- New dependencies: turbo, next, hono, drizzle-orm, @libsql/client, unocss,
  @tamagui/next-plugin, maplibre-gl.
- Removed from this repo's runtime: nothing (FastAPI was never a local runtime here).
- Migration is incremental: each phase leaves the existing gate green, so a bad
  step is reverted with one git revert, never debugged across five subsystems.
