# 👻 Ghost Tracks (Mobile)

Discover hidden shapes in city streets. Pick a neighborhood or describe a shape
("a fox"), and Ghost Tracks proposes a recognizable figure, snaps it onto the
real street network, and draws the **ghost line** on the map. Export GPX, follow
the line, post the art.

This is a **mobile-native rebuild** of the original
[ghost-tracks](https://github.com/stussysenik/ghost-tracks) web app — the
Rust/WASM + Python CV geometry pipeline is replaced by an LLM for shape ideation
plus a routing API for street-snapping, orchestrated entirely inside Convex.

## Stack
- **Expo** (React Native, TypeScript) + **Expo Router**
- **Tamagui** UI (dark, discrete, shape-first)
- **react-native-maps** (Google provider)
- **Convex** backend (schema, queries, mutations, actions)
- **NVIDIA NIM** for shape ideation · **Google Directions** for snapping

## Architecture (MVC / clean)
```
src/
  models/      Pure domain types & geometry (no I/O, no React)
  services/    Convex client, device id, GPX, mappers
  viewmodels/  Generation state machine + hooks (orchestration)
  components/  Tamagui presentational components
app/           Expo Router screens (Views)
convex/        Backend — schema, queries, mutations, actions, providers
openspec/      Specs: project.md + the mvp-mobile-rebuild change
```
Dependency rule: `app → viewmodels → services → models`. `models` has no deps.

> **Product rule:** the UI shows no distance, time, pace, or turn-by-turn. "Follow
> the line." Distance is computed only for the GPX file.

## Getting started
```bash
npm install

# 1) Backend: provision a Convex dev deployment (prints EXPO_PUBLIC_CONVEX_URL).
npx convex dev            # leave running; writes .env.local
npm run seed              # seed Prague neighborhoods + shape templates

# 2) (optional) real AI + routing — without these the app runs in demo mode
npx convex env set NIM_API_KEY nvapi-...
npx convex env set GOOGLE_MAPS_API_KEY ...

# 3) App: react-native-maps needs a dev client (not Expo Go).
cp .env.example .env.local   # fill in the EXPO_PUBLIC_* keys
npx expo prebuild
npm run ios                  # or: npm run android
```

### Demo mode
With no `NIM_API_KEY` / `GOOGLE_MAPS_API_KEY` set in Convex, the app still works
end-to-end: it uses seeded shape templates and draws straight lines between the
shape's anchor points. Add the keys to get AI ideation + street-snapped routes.

## Tests
```bash
npm run typecheck   # tsc --noEmit
npm test            # vitest: geo math, GPX serialization, generation machine
```

## Specs
See [`openspec/`](./openspec): `project.md` for conventions, and
`changes/mvp-mobile-rebuild/` for the proposal, design, tasks, and the five
capability specs (shape-ideation, route-snapping, map-discovery, route-library,
gpx-export).
