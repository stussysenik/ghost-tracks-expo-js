# Design: Ghost Tracks 1.0.0

## Context
The mobile MVP shipped the product loop on Convex (ideation + snapping as
server actions, library as reactive queries). It proved the UX but abandoned the
measured backend. 1.0.0 reconnects the app to the FastAPI engine that grades and
bills, while keeping the clean MVC architecture and the local-first library. The
guiding principle: **the app renders truth the backend measured; it never
re-implements routing, grading, or billing.**

## Goals / Non-Goals
**Goals**
- Ship iOS + Android + web from one Expo codebase whose route claims are measured.
- Bill from day one via Polar export credits, validated server-side.
- Local-first route library: instant, offline, no sign-in on day one.
- Every task ships only when its `Verify:` gate runs green (factory discipline).

**Non-Goals**
- Real-time multiplayer, leaderboards, image-upload tracing, multi-city seeds.
- Server-backed library sync (v1.1+); deviceId is the seam.
- Mapbox GL native migration (documented upgrade path; react-native-maps stays).

## Key Decisions

### Decision: FastAPI backend of record, app is a consumer
The FastAPI backend owns routing (OSM graph), ideation (Cerebras Gemma vision
LLM), grading (eval harness: loop/distance/repeat/snap), and billing (Polar).
The app calls three endpoints: `/generate` (shape ideas for a pin),
`/describe` (routed shape), `/area/check` (street-density gate). Nothing is
reimplemented client-side.
- *Alternatives*: keep Convex (loses eval + billing + the measured engine);
  reimplement routing client-side (impossible on device — needs the OSM graph).
  FastAPI wins on truth and on reusing what already works.

### Decision: Honest grading surfaced as badges
The backend's `DescribeResponse` carries the measured signals
(`shape_is_closed`, `is_loop`, `target_distance_km`, `distance_km`, `best_effort`,
`repeat_ratio`). The app renders them with the canonical contract rule
(`src/lib/grading/contract.ts`) — the same rule the Svelte frontend and the eval
scoreboard use. A closed loop that didn't close reads "Loop ✗", not a rounded
success; a route that couldn't hit the target reads "best-effort off target",
not the target rounded into place. The scoreboard and the badge use the same
numbers, so they cannot disagree.

### Decision: Local-first library, server-sync-ready
Routes save to AsyncStorage keyed by an anonymous deviceId (already built). No
sign-in, works offline, zero backend work for v1. The deviceId is a stable seam:
a later server-backed sync stores `{deviceId, routes[]}` in FastAPI without
touching the viewmodel surface.
- *Alternatives*: server-backed from day one (needs auth + a routes table +
  delays v1); anonymous Convex (re-introduces the abandoned backend). Local-first
  ships fastest and honors "frictionless."

### Decision: Polar billing on export
GPX export calls a backend endpoint that validates/decrements a Polar license
key (the existing `POLAR_ACCESS_TOKEN` gate). No new payment plumbing. A user
with no credits gets a prompt to add a license key; the rest of the app stays
free. Export is the natural billing moment — the user already has something worth
keeping.

### Decision: XState for the generation machine
The current reducer is already "a port of the XState flow." This replaces it with
a real `xstate` state machine (idle → selecting → generating → success | failure)
so the visual state is inspectable, testable, and matches the original web app's
machine. The reducer's transition tests port over unchanged.

### Decision: Factory gating for all build tasks
Every task in tasks.md carries a `Verify:` command (`npm test`, `tsc --noEmit`,
a grading check). The factory (`tasks/factory.ts`) runs it; the task only closes
on exit 0. This is the same discipline the eval applies to routes, applied to the
build: nothing ships on faith.

## Data Flow (generate mode, after migration)
```
View(GenerateScreen)
  → useGeneration.dispatch(START)
  → api.describe({ description, center, target_distance_km })
       FastAPI /describe:
         idea    = ShapeGenerator (Cerebras vision LLM)
         route   = OSM-graph routing (measured, owns the graph)
         grades  = eval.score(route)   // loop/distance/repeat/snap
         return DescribeResponse + grades
  → api response → GhostRoute + contractBadges(route)
  → machine → success(route) → MapView draws polyline + badges
```
Describe mode is identical with a text prompt instead of a neighborhood idea.

## Domain Additions (`src/models`)
Add to the existing models, mirroring the backend's `DescribeResponse`:
- grading signals on `GhostRoute`: `shapeIsClosed`, `isLoop`,
  `targetDistanceKm`, `distanceKm`, `bestEffort`, `repeatRatio`.
- `PolarCredit` state: `licensed: boolean`, `remaining: number | null`.

## Grading Rule (`src/lib/grading/contract.ts`)
The canonical contract, shared with the web frontend and the eval scoreboard:
- closed loop + closes → good; closed + doesn't close → bad; open → neutral.
- target set + hit → good; target set + best-effort miss → warn.
- repeat ratio: ≤25% good, ≤40% warn, else bad.

## Risks / Mitigations
- **Backend unreachable on a run** → the route is already generated and saved
  locally; export works offline, billing re-syncs when back online.
- **Grading/eval drift between app and backend** → the backend is the single
  source of truth for grades; the app only renders them. The canonical contract
  test runs in CI on both sides.
- **Polar key misuse** → keys never touch the app; the backend validates and
  decrements. The app only sends a key to claim credits.
- **Map needs a dev client** → unchanged from MVP; document `expo prebuild` /
  EAS dev build.

## Migration / Rollout
Replace the Convex service layer and viewmodel data calls; remove `convex/`.
The clean MVC seam keeps the blast radius to `services/` + `viewmodels/` +
`models/`. The library swap (Convex → AsyncStorage) keeps the same
`useRouteLibrary` surface. Typecheck + the existing 19 tests + new grading tests
are the gate.
