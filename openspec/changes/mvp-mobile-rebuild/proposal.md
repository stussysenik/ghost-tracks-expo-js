# Change: MVP Mobile Rebuild

## Why
The original Ghost Tracks is a web app built on a polyglot, ops-heavy stack
(SvelteKit + Rust/WASM geometry + Python CV + Hono gateway + PostGIS). It is hard
to deploy, impossible to ship to an app store, and the "category-theoretic
functor" geometry engine is far more machinery than the product needs.

The product is actually simple: **turn a shape idea into a street-following route
and draw it on a map.** That decomposes into (1) ideate a shape with an LLM and
(2) snap control points to roads with a routing API. Both fit cleanly inside
Convex actions, which removes the entire Rust/Python/Postgres tier.

This change defines the first shippable mobile MVP: an Expo app with a Tamagui
UI, a Convex backend, NVIDIA NIM for ideation, and Google Directions for
snapping — built on a disciplined MVC/clean architecture.

## What Changes
- **NEW** `shape-ideation` capability: generate shape ideas for a neighborhood,
  or describe a shape in words, via a Convex action backed by NVIDIA NIM.
- **NEW** `route-snapping` capability: convert a shape's control points into a
  street-following polyline via a Convex action backed by Google Directions,
  behind a swappable `RoutingService` interface.
- **NEW** `map-discovery` capability: a full-screen Google-backed map that draws
  the generated ghost line and lets the user pan/zoom and re-fit to the route.
- **NEW** `route-library` capability: anonymous device identity; save, list, and
  delete generated routes (reactive Convex queries).
- **NEW** `gpx-export` capability: export the snapped route as a GPX 1.1 file and
  share it via the native share sheet.
- **NEW** project scaffold: Expo Router app, Tamagui theme, Convex schema,
  MVC/clean folder layout, env wiring, seed data for neighborhoods + shape
  templates.

### Explicit scope decisions
- **UI omits distance, time, pace, and turn-by-turn navigation.** These are not
  rendered anywhere. Distance is computed internally only for the GPX `<trk>`.
- No mandatory auth; anonymous device id for the route library.
- Single city seed (Prague) plus "use my location" neighborhood; multi-city is
  out of scope for the MVP.
- No image-upload tracing in the MVP (NIM is text-only here); the
  `ShapeIdeationProvider` interface leaves room to add a multimodal trace path.

## Impact
- Affected specs: `shape-ideation`, `route-snapping`, `map-discovery`,
  `route-library`, `gpx-export` (all new).
- Affected code: new Expo project at repo root (`app/`, `src/`, `convex/`).
- New external dependencies: Convex, NVIDIA NIM, Google Maps Platform
  (Maps SDK + Directions API).
- Migration: none (greenfield). Original web app remains untouched upstream.
