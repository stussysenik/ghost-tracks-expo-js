# Tasks: MVP Mobile Rebuild

## 1. Project scaffold
- [ ] 1.1 Expo + TypeScript + Expo Router app at repo root
- [ ] 1.2 Tamagui install + `tamagui.config.ts` + provider wiring
- [ ] 1.3 Convex init (`convex/`), `EXPO_PUBLIC_CONVEX_URL` wiring, ConvexProvider
- [ ] 1.4 `react-native-maps` config plugin (Google provider) + dev-client notes
- [ ] 1.5 MVC folder layout (`models/services/viewmodels/components/theme`)
- [ ] 1.6 `.env.example`, `.gitignore`, README run steps

## 2. Domain models (`src/models`)
- [ ] 2.1 Geo primitives: `LngLat`, `BoundingBox`, `NormalizedPoint`, bbox helpers
- [ ] 2.2 `ShapeIdea`, `GhostRoute`, `Neighborhood`, `SavedRoute`
- [ ] 2.3 Typed errors `IdeationError`, `RoutingError`
- [ ] 2.4 Unit tests for bbox math + normalized→bbox mapping

## 3. Convex backend
- [ ] 3.1 `schema.ts`: neighborhoods, shapeTemplates, savedRoutes (+ indexes)
- [ ] 3.2 Seed mutation: Prague neighborhoods + shape templates
- [ ] 3.3 Queries: `listNeighborhoods`, `listShapeTemplates`, `listSavedRoutes`
- [ ] 3.4 Mutations: `saveRoute`, `deleteRoute`
- [ ] 3.5 `ShapeIdeationProvider` (NIM) action helper + JSON schema validation
- [ ] 3.6 `RoutingService` (Google Directions) helper + segment/stitch + polyline decode
- [ ] 3.7 Action `generateRoute(neighborhoodSlug, ideaIndex?)`
- [ ] 3.8 Action `describeRoute(prompt, neighborhoodSlug?)`
- [ ] 3.9 Convex function tests (`convex-test`) for queries/mutations + validators

## 4. Services (`src/services`)
- [ ] 4.1 Convex client + typed hooks wrappers
- [ ] 4.2 `deviceId` service (persistent anonymous id)
- [ ] 4.3 `gpx` service: serialize `GhostRoute` → GPX 1.1 + write temp file + share
- [ ] 4.4 Unit tests for GPX serialization

## 5. ViewModels (`src/viewmodels`)
- [ ] 5.1 `useGenerationMachine` reducer (idle→…→success/failure) + tests
- [ ] 5.2 `useRouteLibrary` (list/save/delete via Convex)
- [ ] 5.3 `useGhostRoute` (current route + map-fit signal)

## 6. Views (`app/`, `src/components`)
- [ ] 6.1 Tabs: Discover (map) / Library
- [ ] 6.2 `GhostMap` component (Google provider, Polyline, fit-to-bbox, re-fit)
- [ ] 6.3 Mode switcher (Generate / Describe) — discrete, no metrics
- [ ] 6.4 Neighborhood picker
- [ ] 6.5 Generate panel (idea chips) + Describe panel (text input)
- [ ] 6.6 Route actions bar: regenerate / save / export (no distance/time)
- [ ] 6.7 Library screen: list + delete
- [ ] 6.8 Toast / error surface with retry

## 7. Verification
- [ ] 7.1 `tsc --noEmit` clean; lint clean
- [ ] 7.2 Convex dev deploy + seed runs
- [ ] 7.3 Maestro E2E: pick neighborhood → generate → line drawn → export GPX
- [ ] 7.4 Manual: confirm no distance/time/turn-by-turn anywhere in UI
