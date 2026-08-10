# Change: Ghost Tracks 1.0.0 — Measured, Billable, Local-First

## Why
The mobile MVP (the `mvp-mobile-rebuild` change) proved the product loop on
device: pick a neighborhood or describe a shape, get a street-following route,
draw the line, export GPX. It shipped on Convex + NVIDIA NIM + Google
Directions — a clean demo stack, but one that silently abandoned the thing that
makes Ghost Tracks trustworthy.

The original `ghost-tracks` backend is the measured engine: it routes on its own
OSM graph (no third-party Directions dependency), grades every route with an
eval harness (loop closure, distance honesty, repeat ratio, snap deviation in
meters), runs a Cerebras vision judge, and bills through Polar. Those grades are
the product — a runner who follows a Ghost Track and finds it actually closes,
actually hits the length, actually doesn't retrace itself, is a runner who pays.
The Convex MVP had none of it: no eval, no honest badges, no billing.

This change makes 1.0.0 the shippable product by doing three things that each
pay for themselves:

1. **Reconnect to the measured backend.** Replace the Convex service layer with
   a thin FastAPI client. Routing, ideation, grading, and billing move back to
   the FastAPI engine that actually measures them. The app becomes a consumer, not
   a reimplementation.
2. **Make it billable from day one.** Wire Polar export credits through the
   backend's existing license gate. Every GPX export consumes a credit; credits
   are Polar license keys. No new payment plumbing — it already exists.
3. **Make it local-first at the edge, server-truth at the core.** The route
   library lives on device (AsyncStorage + anonymous deviceId) for instant,
   offline, no-sign-in v1 — honoring the "frictionless" product principle. The
   deviceId seam means server-backed sync is a later addition, not a rewrite.
   All heavy compute (routing, inference, eval, billing) stays server-side where
   it belongs.

The result is a mobile + web + native app whose every claim is measured, whose
export is billable, and whose library works offline on day one.

## What Changes
- **REPLACE** the Convex backend with the measured FastAPI backend
  (`ghost-tracks/backend`): OSM-graph routing, eval harness, vision judge, Polar.
- **NEW** FastAPI service layer in the app (`src/services/api.ts`): typed client
  over `/generate`, `/describe`, `/area/check` — the three endpoints the product
  uses.
- **NEW** honest grading surfaced in the UI: the runnable-route contract badges
  (loop closure, distance-vs-target with `best_effort`, repeat ratio) rendered
  from the backend's own grading signals, so a badge a runner sees and the
  eval scoreboard can never disagree.
- **NEW** billing: GPX export gated on a Polar license key, validated server-side.
- **REPLACE** the Convex-backed route library with a device-local library
  (AsyncStorage + deviceId), keeping the same `useRouteLibrary` surface.
- **UPGRADE** the generation state machine from the hand-rolled reducer to XState
  (it is already "a port of the XState flow"; this makes it the real thing).
- **NEW** software-factory harness in `tasks/` (factory gating, modes, protocol):
  every task's `Verify:` command must pass before it closes, so nothing ships on
  faith — the same discipline the backend's eval applies to routes.
- **NEW** live run tracking (v1.1 runway, specced here): GPS breadcrumb + pace via
  `expo-location`, the one surface that earns native over webview.
- **DEPRECATE** the original SvelteKit web frontend in `ghost-tracks/` once the
  Expo app ships web (the Expo build covers web too).

### Explicit scope decisions
- **UI still omits distance/time/pace/turn-by-turn in the generator.** The product
  rule stands: "follow the line." Grading badges are the one honest exception —
  they report measured truth, not navigation chrome. Live run tracking (v1.1)
  is where pace/distance appear, on-wrist, after a route is chosen.
- **Local-first library for v1; server-sync is a v1.1+ addition.** deviceId is the
  seam. No mandatory sign-in.
- **react-native-maps (Google) stays for maps** — already wired iOS/Android/web.
  Mapbox GL native is the documented perf upgrade path, not a v1 blocker.
- **Single FastAPI backend of record.** No Convex, no second backend. The engine
  that measures is the engine that ships.

## Impact
- Affected specs: `backend-integration`, `honest-grading`, `billing`,
  `local-library`, `xstate-machine`, `run-tracking` (new); supersedes the
  `mvp-mobile-rebuild` change's Convex-based specs.
- Affected code: `src/services/*` (replace convex client), `src/viewmodels/*`
  (XState), `src/models/*` (add grading signals), `src/components/*` (badges),
  `tasks/*` (harness), `convex/` (removed).
- Removed external dependencies: Convex, NVIDIA NIM, Google Directions.
- Retained external dependencies: Mapbox (map rendering), Google Maps (native map
  provider), Polar (billing), Cerebras (vision judge, via FastAPI).
- Migration: the Convex service layer is replaced wholesale; the clean MVC
  seam (viewmodels → services → models) means nothing above `services/` changes
  except swapping `useAction`/`useQuery` for `await api.*`.
- Specs: the canonical spec set (merged mvp + 1.0.0) now lives in
  `openspec/specs/`; the superseded `mvp-mobile-rebuild` change is archived at
  `openspec/changes/archive/mvp-mobile-rebuild/`.
