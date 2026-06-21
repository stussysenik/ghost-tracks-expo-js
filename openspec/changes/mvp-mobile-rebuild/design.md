# Design: MVP Mobile Rebuild

## Context
The original app split shape generation across a Rust/WASM geometry engine and a
Python CV service, with a Hono gateway and PostGIS store. For the mobile MVP we
collapse this into two server-side steps inside Convex: **ideate** (LLM) and
**snap** (routing API). This removes three runtimes and a database tier while
preserving the product's two flows (generate, describe).

## Goals / Non-Goals
**Goals**
- Ship the core loop on iOS + Android from one codebase.
- Keep all secrets and orchestration server-side (Convex actions).
- Disciplined MVC/clean layering with a strict dependency rule.
- Shape-first UI: no distance/time/turn-by-turn anywhere.

**Non-Goals**
- Image-upload tracing, multi-city, leaderboards, Strava OAuth, offline tiles.
- Real-time geometry optimization / sheaf-theoretic fidelity scoring.

## Key Decisions

### Decision: Convex as the only backend
Convex provides the database, reactive queries, and a place to run server-side
actions with secrets. Ideation and snapping are `action`s (they do network I/O);
library reads/writes are `query`/`mutation`. No separate API server.
- *Alternatives*: Hono on Vercel + Postgres (more moving parts), Supabase
  (no first-class action/orchestration model). Convex wins on MVP velocity.

### Decision: NVIDIA NIM for ideation (OpenAI-compatible)
NIM exposes an OpenAI-compatible `/chat/completions` endpoint. We call it from a
Convex action using `fetch`, request strict JSON, and validate with a schema.
A `ShapeIdeationProvider` interface wraps it so the model/provider can change.
- *Output contract*: the model returns control points in a **normalized 0..1**
  space; the action maps them into the neighborhood bbox. This keeps the prompt
  geometry-only and avoids asking the model for real lat/lng precision.

### Decision: Google Directions for snapping, behind `RoutingService`
Control points → Directions API `origin`/`destination` + `waypoints` → an
encoded polyline we decode to coordinates. Shares the Google key with the map.
Directions caps waypoints per request, so the `RoutingService` chunks long shapes
into ordered segments and stitches them (dropping duplicated junctions).
- *Alternatives*: Google Roads "Snap to Roads" (snaps existing GPS traces, not
  point-to-point routing — wrong tool); Mapbox Map Matching (second vendor/key).

### Decision: react-native-maps with Google provider
One map component renders on both platforms with `PROVIDER_GOOGLE`. The ghost
line is a `<Polyline>`. Camera fitting uses `fitToCoordinates` / `animateCamera`.
Requires a custom dev client (config plugin), not Expo Go.

### Decision: Generation state machine as a typed reducer
The original used XState. We reproduce the same states
(`idle → selectingNeighborhood → selectingShape → generating → success | failure`)
as a small typed `useReducer` hook to avoid a dependency. Transitions are pure
and unit-tested.

## Data Model (Convex)
```
neighborhoods:  { slug, label, icon, center:{lng,lat}, bbox:[n,n,n,n], seedCity }
shapeTemplates: { name, emoji, category, controlPoints:[{x,y}], tags }   // x,y in 0..1
savedRoutes:    { deviceId, name, emoji, category, neighborhoodSlug,
                  coordinates:[[lng,lat]], bbox:[n,n,n,n],
                  distanceMeters, createdAt }
```
`shapeTemplates` seed the describe-mode fallback and offline ideas; ideation may
also produce ad-hoc shapes not in this table.

## Domain Types (`src/models`)
- `LngLat`, `BoundingBox`, `NormalizedPoint {x,y}`
- `ShapeIdea { name, emoji, category, controlPoints: LngLat[], neighborhoodSlug }`
- `GhostRoute { idea, coordinates: LngLat[], bbox, distanceMeters }`
- `Neighborhood`, `SavedRoute`
- Errors: `IdeationError`, `RoutingError` (typed, carry a `kind`).

## Control Flow (generate mode)
```
View(GenerateScreen)
  → useGenerationMachine.dispatch(SELECT neighborhood)
  → dispatch(CHOOSE) → action: generateRoute(neighborhoodSlug, ideaIndex?)
       convex.action:
         ideas   = ShapeIdeationProvider.generate(neighborhood)   // NIM
         idea    = pick(ideas)
         route   = RoutingService.snap(idea, neighborhood)        // Google
         return GhostRoute
  → machine → success(result) → MapView draws polyline, fits bbox
```
Describe mode is the same with `ShapeIdeationProvider.describe(prompt, nb?)`.

## Risks / Mitigations
- **LLM returns invalid geometry** → normalized-space contract + schema
  validation + bounded retries; fall back to a seeded `shapeTemplate`.
- **Directions waypoint limit / unroutable gaps** → segment + stitch; typed
  `RoutingError` with regenerate affordance.
- **Map needs a dev client** → document `expo prebuild` / EAS dev build; Expo Go
  is not sufficient for `react-native-maps` Google provider.
- **Key leakage** → NIM and Directions keys live only in Convex env; the app
  only holds the public Convex URL and the map-render keys.

## Migration / Rollout
Greenfield. No data migration. Seed `neighborhoods` and `shapeTemplates` via a
Convex seed mutation on first deploy.
