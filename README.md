# 👻 Ghost Tracks (Mobile & Web)

Discover hidden shapes in city streets. Pick a neighborhood, describe a shape ("a fox"), or draw on the map. Ghost Tracks proposes a recognizable figure, snaps it onto the real street network with measured precision, and draws the **ghost line** on the map. Export GPX, follow the line, post the art.

**Summon a route in any city on Earth — no API keys, no backend, no account.** Ghost Tracks runs on open data: shapes are generated and graded on-device, snapped to real OpenStreetMap streets via OSRM, and places are resolved via Nominatim. Type "Berlin", tap Summon, run the art.

| Summon anywhere | The ghost line |
| --- | --- |
| ![Search any city](docs/img/berlin-summon.png) | ![Ghost line on real streets](docs/img/berlin-ghost-line.png) |

## Canonical monorepo

This repo is the single home for the product. Turborepo + npm workspaces run
one cached graph over lint, typecheck, test and build (`bash verify.sh`).

```
apps/mobile        Expo SDK 56 — iOS/Android, the verified simulator surface
apps/web           Next.js 16 + Uno CSS + MapLibre — the web surface
packages/core      pure domain: models + geometry/grading/shape, zero deps
packages/contracts one typed wire contract for api, web and mobile
packages/db        Drizzle schema + local libSQL / opt-in remote Turso
packages/api       one Hono app, mounted by web and served standalone for mobile
packages/ui        canonical tokens → Tamagui (both) + Uno CSS (web)
packages/config    shared tsconfig base + pinned toolchain
```

The four earlier repos are catalogued in [`docs/legacy/`](./docs/legacy/) as
read-only references. Their origin repos are untouched. The interaction contract
is [`docs/interaction-foundation.md`](./docs/interaction-foundation.md); its
requirements live in `openspec/specs/interaction-foundation/spec.md`.

Ghost Tracks 1.0.0 is a mobile-native & web application engineered with local-first persistence, XState state machines, honest route contract grading, live GPS run tracking, and measured routing.

---

## 🌟 Key Features

- **Summon Anywhere (open data)**: Type any city or neighborhood — Nominatim resolves it, the shape is fitted and snapped to real OSM streets via OSRM (foot/bike profiles matched to the sport). Zero API keys, zero backend, degrades gracefully offline.
- **Shape Ideation & Freehand Drawing**: Describe a shape via AI prompt or draw freehand directly on the interactive map with real-time geometric evaluation feedback. Curated, playful route names ("Midnight Fox", "Glass Koi") — never "loop #10".
- **Honest Contract Badges**: Visual badges for loop closure, distance target match (`best_effort`), and repeat ratio backed by an empirical evaluation engine.
- **Live Run Tracking**: Active GPS tracking with live breadcrumbs, distance, pace, and on-wrist readback stats.
- **Local-First Library**: Instant, offline route library powered by `AsyncStorage` + anonymous `deviceId` — zero mandatory sign-in.
- **Stripe & Polar Billing Gate**: GPX export gated on user export credits.
- **Tamagui Design System**: Discrete, shape-first UI with dual `ghost-light` and `ghost-dark` theme maps and tokenized styling.

---

## 🛠️ Stack & Architecture

- **Framework**: [Expo](https://expo.dev) (React Native, TypeScript) + [Expo Router](https://docs.expo.dev/router/introduction/)
- **State Management**: [XState 5](https://stately.ai/docs/xstate) (generation, location, run tracking state machines) + React hooks
- **UI & Design System**: [Tamagui v4](https://tamagui.dev) (`ghost-light` & `ghost-dark` themes, `$ghost*` tokens)
- **Maps**: `react-native-maps` (Apple Maps / Google provider) over OpenStreetMap data
- **Routing**: OSRM (FOSSGIS public instances — free, keyless) with sport-matched foot/bike profiles; provider-agnostic `RoutingService` seam
- **Places**: Nominatim (OSM) search — summon in any city, clamped to runnable 5km areas
- **Backend & Services**: Measured FastAPI engine (OSM-graph routing, geometry eval engine, vision judge) with offline/demo mode fallback
- **Testing & Tooling**: Vitest, Oxlint, TypeScript strict mode, software factory packet harness (`tasks/factory.ts`)

### Directory Structure (Clean / Layered Architecture)
```
src/
  models/      Pure domain types, shape DSL & geo math (no I/O, no React)
  services/    API client, device ID, GPX exporter, export credit gate
  viewmodels/  XState machines & hooks (generation, location, run tracking)
  components/  Tamagui presentational components & map drawing controls
  lib/         Geometry eval engine, shape fitting, drawing & run stats
app/           Expo Router screens & tabs (Views)
openspec/      Canonical specs & change proposals (ghost-tracks-1.0.0)
tasks/         Software factory packet harness & verification protocols
```

*Dependency rule*: `app → viewmodels → services → models`. `models` and `lib` are pure with no I/O dependencies.

> **Product Rule:** The generator UI hides distance, time, and pace. "Follow the line." Measured distance and honest contract badges are displayed only to verify route quality and format GPX files. Live pace/distance appear during active run tracking.

---

## 🚀 Getting Started

```bash
# 1. Install dependencies
npm install

# 2. Run in Demo Mode (zero secrets required)
# Runs the full generate → draw → export loop using local demo fallbacks and seeded shapes
npx expo start

# 3. Development Client / Native iOS & Android
npx expo prebuild
npm run ios        # or: npm run android
```

> **After any `npm install`**, verify the load-bearing invariants (break these and the bundle crashes):
> `find node_modules -path '*/@tamagui/web/package.json' | wc -l` must print `1` — if npm re-nested
> copies, hoist one to `node_modules/@tamagui/web` (matching tamagui's version) and delete the nested
> duplicates; `node_modules/babel-preset-expo` and `node_modules/react-native-worklets` must exist at
> the root (hoist from `node_modules/expo/node_modules/` if missing).

A short live demo of the summon loop is recorded at `.argent/recordings/` (simulator capture).

### 🗝️ Backend & Environment Setup
To connect to the live measured backend or external routing/AI providers, configure `.env.local`:
```bash
EXPO_PUBLIC_BACKEND_URL=https://your-backend-api.com
```

---

## 🧪 Verification & Tests

Run the full verification suite (linting, typechecking, vitest unit tests, and factory packet validation):

```bash
./verify.sh
```

Or run individual gates:

```bash
npm run lint        # Oxlint
npm run typecheck   # TypeScript noEmit
npm test            # Vitest unit test suite (15 test files, 132+ tests)
npm run factory     # Validate task packets & OpenSpec specs
```

---

## 📖 Specifications

See [`openspec/`](./openspec) for complete architectural documentation:
- `project.md`: Code conventions and stack invariants
- `specs/`: Canonical specs for backend integration, honest grading, route snapping, GPX export, run tracking, billing, and state machines
- `changes/ghost-tracks-1.0.0/`: Detailed proposal, design, and task verification packets for the 1.0.0 release

