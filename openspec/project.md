# Project: Ghost Tracks (Mobile)

## Purpose
Ghost Tracks is a Strava-art route planner for runners and cyclists. You pick a
neighborhood or describe a shape ("a fox"), and the app proposes a recognizable
shape, snaps it onto the real street network, and draws the resulting "ghost
line" on a map. Export as GPX, follow the line, post the art.

This is a **mobile-native rebuild** of the original polyglot web app
(SvelteKit + Rust/WASM + Python CV + Hono). The heavy geometry/CV pipeline is
replaced by an LLM for shape ideation plus a routing API for street-snapping,
orchestrated entirely inside Convex.

## Product Principles
- **Shape-first, discrete UI.** No turn-by-turn navigation chrome. No distance,
  time, or pace surfaced in the UI. "Follow the white line." Distance is computed
  only for the GPX file, never shown.
- **Frictionless.** No mandatory sign-in for the core loop. Anonymous device
  identity; a route library that just works.
- **Curated magic.** The shape ideation should feel human and playful.

## Tech Stack
- **App**: Expo (React Native, TypeScript), Expo Router.
- **UI**: Tamagui (tokens, themes, components).
- **Map**: `react-native-maps` with the Google provider (`PROVIDER_GOOGLE`).
- **Backend**: Convex (schema, queries, mutations, actions). Single source of
  truth; reactive queries; server-side orchestration in actions.
- **AI**: NVIDIA NIM (OpenAI-compatible chat completions) called from a Convex
  action for shape ideation (generate + describe modes).
- **Routing**: Google Directions API (waypoints → street-following polyline),
  accessed through a `RoutingService` interface so the provider is swappable.
- **Export**: GPX 1.1 generated client-side from route coordinates.

## Architecture (MVC / Clean)
```
src/
  models/      Pure domain types & invariants (no I/O, no React)
  services/    Side-effectful adapters (Convex client, routing, gpx, storage)
  viewmodels/  Hooks & state machines that orchestrate models + services
  components/  Tamagui presentational components (props in, events out)
  theme/       Tamagui config & tokens
app/           Expo Router screens (Views) — thin, delegate to viewmodels
convex/        Backend: schema.ts, queries, mutations, actions
```
Dependency rule: `app` → `viewmodels` → `services` → `models`. Inner layers
never import outer layers. `models` has zero dependencies.

## Conventions
- TypeScript strict. No `any` in domain code.
- Domain types live in `src/models` and are shared with Convex via a thin
  re-export; Convex validators (`v.*`) are the wire contract.
- Components are pure projections of props; all side effects live in viewmodels
  or services.
- One boolean flag that starts splitting behavior → extract a clearer type.
- Distance/time exist in data and GPX but MUST NOT be rendered in any View.

## External Services & Keys
- `EXPO_PUBLIC_CONVEX_URL` — Convex deployment URL (app).
- `NIM_API_KEY`, `NIM_BASE_URL`, `NIM_MODEL` — NVIDIA NIM (Convex env only).
- `GOOGLE_MAPS_API_KEY` — Directions API (Convex env, server-side snapping).
- `EXPO_PUBLIC_GOOGLE_MAPS_ANDROID_KEY` / `...IOS_KEY` — map rendering (app).

## Testing
- Unit (Vitest): GPX serialization, shape normalization, bbox math, the
  generation state machine reducer.
- Convex function tests via `convex-test` for queries/mutations.
- E2E (Maestro) for the core loop: pick neighborhood → generate → view line →
  export GPX.
