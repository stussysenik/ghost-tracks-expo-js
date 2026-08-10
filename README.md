# 👻 Ghost Tracks (Mobile & Web)

Discover hidden shapes in city streets. Pick a neighborhood, describe a shape ("a fox"), or draw on the map. Ghost Tracks proposes a recognizable figure, snaps it onto the real street network with measured precision, and draws the **ghost line** on the map. Export GPX, follow the line, post the art.

Ghost Tracks 1.0.0 is a mobile-native & web application engineered with local-first persistence, XState state machines, honest route contract grading, live GPS run tracking, and measured routing.

---

## 🌟 Key Features

- **Shape Ideation & Freehand Drawing**: Describe a shape via AI prompt or draw freehand directly on the interactive map with real-time geometric evaluation feedback.
- **Measured Street-Snapping**: Snaps abstract geometry to actual street graphs with loop-closure, distance honesty, and low repeat ratio verification.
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
- **Maps**: `react-native-maps` (Google / Mapbox map rendering)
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

