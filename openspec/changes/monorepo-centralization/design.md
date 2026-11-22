# Design: monorepo-centralization

## Context

One repo, two platform targets, one product. Build order follows the dependency
graph bottom-up: config → pure domain → contract → tokens/DB → API/UI → apps.
The most verified thing (the Expo surface) relocates early with a green gate
before anything new is built on top of it.

```mermaid
flowchart LR
    CFG[packages/config] --> CORE[packages/core<br/>pure domain]
    CORE --> CONTRACT[packages/contracts<br/>typed wire contract]
    TOK[packages/ui/src/tokens.ts] --> TAM[tamagui.config.ts]
    TOK --> UNO[uno.config.ts]
    CORE --> DB[packages/db<br/>Drizzle schema]
    DB --> API[packages/api<br/>one Hono app]
    CONTRACT --> API
    TAM --> WEB[apps/web<br/>Next + UnoCSS]
    UNO --> WEB
    API -->|Next catch-all| WEB
    CONTRACT --> MOBILE[apps/mobile<br/>Expo]
    TAM --> MOBILE
    API -->|HTTP when configured| MOBILE
    TU[Turborepo] --> WEB
    TU --> MOBILE
```

## Layout

```
apps/
  mobile/            Expo SDK 56 — current app/, src/services+viewmodels, ios/, assets/
  web/               Next.js App Router — app/ routes only, src/components + src/lib
packages/
  config/            shared tsconfig / vitest / lint base, pinned toolchain
  core/              src/models + src/lib (zero deps, pure, untouched tests)
  contracts/         shared API types — one wire contract
  db/                Drizzle schema, local libSQL + remote Turso clients
  api/               one Hono app, mounted by web, standalone dev server
  ui/                tokens.ts (canonical), tamagui.config, dumb components
docs/
  interaction-foundation.md   IxDF rules, each checkable
  legacy/                     ported reference material from four origin repos
scripts/check-structure.mjs   fails on layout violations
openspec/specs/interaction-foundation/spec.md
turbo.json                    task graph + caching
verify.sh                     Turbo-orchestrated cumulative gate
```

## Decisions

1. **Turborepo wraps package scripts.** `turbo.json` declares `typecheck`, `test`,
   `lint`, `build` and a non-cached `dev`; root scripts delegate to turbo.
2. **npm workspaces, not pnpm.** CLAUDE.md §12 pins one hoisted `@tamagui/web`;
   npm hoists by default. Plain `npm install` only — never `--legacy-peer-deps`.
3. **Hono mounted once.** `packages/api` exports one Hono app; `apps/web` mounts it
   at `app/api/[[...route]]/route.ts` via `@hono/vercel`. Mobile calls the same
   routes over HTTP when configured. One router, two entrypoints, no duplication.
4. **One Drizzle schema, two drivers.** `packages/db` exports tables plus
   `createLocalClient(path)` and `createRemoteClient(url, token)`. Turso is
   opt-in: no env vars means no network call and a tested dormant state.
5. **Tokens one way out.** `packages/ui/src/tokens.ts` is canonical. Tamagui and
   Uno CSS derive from it; a test asserts colour parity in both appearances.
6. **Structure is a contract, not a convention.** Fixed folder roles: `app/`
   holds only framework routes, `src/components/` rendered pieces, `src/lib/`
   pure logic, tests beside source, one export per file, named exports only,
   barrels export only. `scripts/check-structure.mjs` fails on forbidden folders,
   PascalCase filenames, logic in barrels and duplicate fact files.
7. **IxDF foundation as testable requirements.** Visibility of status (honest
   idle/loading/empty/error/success), match with user language, user control
   (reversible actions), consistency (one token/component contract), error
   prevention (invalid states unrepresentable), recognition over recall (labels
   with icons), minimalist density, recoverable errors with a stated cause,
   accessibility (visible focus, keyboard reach, 44px targets, reduced motion).
   Each rule is a spec requirement in `interaction-foundation/spec.md` and lands
   in `docs/interaction-foundation.md`. Untested rules are not written.
8. **Reproducibility is a gate.** Pinned toolchain in `engines` and a `.nvmrc`;
   workspace-wide Vitest with hermetic tests (no network, no clock, no shared
   files); `npm ci` from the committed lockfile on a clean tree; a `NOT PROVEN`
   list in verify.sh stays honest about everything the gate cannot see.
9. **Legacy material is copied, never deleted.** Origin repos stay untouched;
   archiving is an owner decision. The Python engine is reference for later TS
   ports, not a runtime dependency of the requested stack.

## Dependency rule

`config → core → {contracts, tokens} → {db, ui} → api → {mobile, web}`.
Inner layers never import outer. `core` stays dependency-free (no React, no I/O).

## Cross-platform seams

- **Styling**: Tamagui owns themed components on both platforms. Uno CSS owns
  web-only structural layout in `apps/web` only. No raw hex/px in components.
- **Maps**: `react-native-maps` native; MapLibre GL web. The route shape is
  shared coordinates from `core`; the widget is platform-owned.
- **Storage**: AsyncStorage in mobile; Turso/Drizzle durable server state in db;
  web uses the api over HTTP. Demo mode with no backend URL stays zero-secret.

## Risks and mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| npm re-nests 37 copies of `@tamagui/web` | app crashes | hoist check in gate after every install |
| relocating the app breaks `@/` imports | typecheck red | move, then one import sweep, gate between |
| Hono endpoint drift from client | broken loop | shared `contracts` + inferred RPC type |
| Uno CSS fights Tamagui | visual defects | disjoint ownership, parity test on tokens |
| structure rules become busywork | churn | check only invariants, not style |
| IxDF rules stay aspirational | hollow doc | each rule maps to a test or build assertion |
