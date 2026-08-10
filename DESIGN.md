# DESIGN.md — The Interface & Token Contract

The falsifiable claim: **every pixel the surface paints is `UI = f(theme, tokens)` —
a token resolved from a named Tamagui scale, never a literal invented at render
time.**

This document defines the interface contract for Ghost Tracks. It adheres to the
**Apple Human Interface Guidelines** as the interaction law and the **Tamagui**
token system as the visual seam.

## The token seam — `tamagui.config.ts`

The closed token set lives in `tamagui.config.ts`. It composes the **Tamagui v4
default scales** (colors, fonts, sizes, space, radius, zindex — see `@tamagui/config/v4`,
referenced, not redefined here) with the Ghost Tracks brand colors:

| token | value | why |
|---|---|---|
| `$ghostInk` | `#0B0B0F` | canvas background |
| `$ghostSurface` | `#15151C` | panels, docks, sidebars |
| `$ghostLine` | `#E8FF59` | the "white line" — neon, visible on the map |
| `$ghostMuted` | `#6B6B78` | secondary text |
| `$ghostText` | `#F4F4F6` | primary text |

These are the **only** brand tokens. A new token is a decision, not a convenience.

## The three design laws

### Law 1 — Token-only surfaces

A hex literal, a px literal, or a color/spacing/radius outside the Tamagui token
set is a defect. Every surface paints `UI = f(theme, tokens)`. Components consume
tokens (`$ghostInk`, `$4`, `$radius$4`), never raw values. A raw value in a
component file is a defect the linter and a design pass both catch.

### Law 2 — No metrics in the generator (the product law)

Distance, duration, and pace MUST NOT appear in the generator or the route
library. They appear only during an active run, on-wrist, after a route is
chosen. Grading badges are the one honest exception — they render measured
truth. This is `CLAUDE.md §4` and is load-bearing here too.

### Law 3 — Apple HIG is the interaction law

Every surface is engineered against the Apple Human Interface Guidelines:

- **Clarity** — text is legible, icons precise, decoration purposeful. The map
  is full-screen; chrome is discrete and shape-first.
- **Deference** — the content fills the screen; UI stays out of the way. The
  ghost line is the hero; nothing competes with it.
- **Depth** — the tab bar and sheets use real motion and a layered visual hierarchy.
- **User control** — every data-affecting action (save, export, start run) is
  explicit and opt-in. Nothing happens without a deliberate gesture. Run tracking
  is opt-in and begins only after a route is chosen.
- **Integrity** — the app looks and behaves like something a runner would trust
  with a payment. The billing prompt is honest; the credit indicator is discrete.

A surface that violates HIG is a defect, the same as a stray hex literal.

## Type-safe UI

1. **Strict props:** component props use discriminated unions to eliminate
   impossible states (a button cannot be both `loading` and freely pressable).
2. **Exhaustive theme resolution:** if a new token is added, TypeScript MUST fail
   to compile until it is handled everywhere it is consumed.
3. **Immutability:** `readonly` arrays and properties everywhere in the component API.
4. **Dumb components:** components render data and dispatch intents. They do not
   route, grade, or bill. See the MVC contract in `CLAUDE.md §2`.

## Live surface map — what renders on Diamond Automation 18.6 (iOS 18.6)

The Discover screen (`app/(tabs)/index.tsx`) is the home surface and the one
currently verified live on the simulator. From the FlowDeck screenshot it paints
this stack, bottom-up, over a full-screen `GhostMap`:

1. **Map canvas** — `react-native-maps` (Apple Maps provider), full-bleed,
   `$ghostInk` canvas. Empty state shows the fallback center (Prague, the
   hardcoded `PRAGUE` constant) until a route is generated.
2. **Bottom sheet** (`$ghostSurface` family, `$8` top radius) — the dock:
   - `ModeSwitcher` — **Generate / Describe / Draw** pill toggle (`$ghostLine`
     active).
   - **Generate mode** (default): `SportPicker` (running / cycling / hiking /
     trail / walking — shapes the kind of route summoned) → `NeighborhoodPicker`
     (seeded demo neighborhoods) → the neon **"Summon a ghost route"** button
     (`$ghostLine` fill, `$ghostInk` text, weight 800). Generation is sport-aware:
     candidates are scored by `sportFitScore` + `scoreShape` and the best is
     fitted to the chosen neighborhood.
   - **Describe mode**: `DescribeInput` text field → submits the prompt.
   - **Draw mode**: `DrawOverlay` (transparent `PanResponder` surface over the
     map) captures a freehand stroke; a live **S / A / B / C** badge renders
     from `scoreShape` as the user draws. `DrawPanel` offers undo / clear /
     commit. A committed stroke becomes a `GhostRoute` and flows into the result
     dock — saveable and exportable like any other.
   - Busy state: `ActivityIndicator` ($ghostLine) + "Tracing streets…".
3. **Result dock** (after a successful grade):
   - `Grades` — the honest-grading badges (**S / A / B / C**).
   - `RouteActionBar` — name + emoji, regenerate / save / export / re-fit,
     with the `CreditIndicator` trailing when licensed.
   - `BuyCreditsPrompt` — slides in when an export attempt hits a zero balance.
4. **Export gate** — one GPX export consumes exactly one credit (`credits.
   consume()`). Zero balance → `BuyCreditsPrompt`; server decides the credit,
   never the client. This is the loss function's moment of truth.

The tab bar has three tabs — **Discover**, **Library**, and **Run**:
- **Library** lists saved routes newest-first (name + emoji). Routes persist
  locally (AsyncStorage, keyed by anonymous device id) — offline-first, no
  account, server-sync-ready.
- **Run** is the active-run surface: a native GPS breadcrumb traced over the
  map with a live on-wrist readback (distance, elapsed, current + average
  pace). Start / pause / resume / stop drive a finite-state machine; the
  measured numbers come from `lib/run/stats` (the only place distance/pace
  surface — Law 2).

### Component inventory (`src/components`)

`GhostMap · ModeSwitcher · SportPicker · NeighborhoodPicker · DescribeInput ·
RouteActionBar · Grades · CreditIndicator · BuyCreditsPrompt · DrawOverlay ·
DrawPanel` — each a dumb surface that renders data and dispatches intents.
Generation state lives in `@/viewmodels/useGeneration`; drawing state in
`useDrawing`; library state in `useRouteLibrary`; credits in `useCredits`.
Grading runs in `@/lib/grading/contract` (a pure function, the only place
measured distance is allowed to surface — see Law 2). The drawing→score→route
seam lives in `@/lib/shape/draw` (pure: screen px → normalized → `GhostRoute`).
The sport-aware candidate generator lives in `@/lib/shape/generate` (pure,
seedable); `@/lib/shape/fit` fits a generated expr into a real bbox. The
active-run readback lives in `@/lib/run/stats` (pure: timestamped fixes →
elapsed/distance/pace); the run state machine in `@/viewmodels/runMachine`.

### Demo mode — zero secrets

The full generate→grade→export loop runs on seeded data when
`EXPO_PUBLIC_BACKEND_URL` is unset. The simulator build verified here runs demo
mode. `CEREBRAS_API_KEY` in `.env.local` is a **backend** secret and is never
bundled into the client — do not block the visual on it.
