# Backend Integration

## ADDED Requirements

### Requirement: App is a consumer of the measured FastAPI backend

The app SHALL obtain shape ideas, routed shapes, and area checks exclusively
through the FastAPI backend (`/generate`, `/describe`, `/area/check`). It MUST
NOT reimplement routing, shape generation, grading, or billing.

#### Scenario: Generate ideas for a dropped pin

- **WHEN** the app calls `api.generateIdeas({ center, target_distance_km, count })`
- **THEN** it POSTs to `/generate` and returns the backend's `ShapeIdea[]`

#### Scenario: Describe a shape into a routed route

- **WHEN** the app calls `api.describe({ description, center, target_distance_km })`
- **THEN** it POSTs to `/describe` and returns a `GhostRoute` carrying the
  backend's grading signals

#### Scenario: Area density gate

- **WHEN** the app calls `api.checkArea({ center, target_distance_km })`
- **THEN** it POSTs to `/area/check` and the backend reports whether the area has
  enough street density to route on

### Requirement: No second backend

After migration there SHALL be no Convex client, no Convex schema, and no Convex
dependency. The FastAPI backend is the single backend of record.

#### Scenario: Clean migration

- **WHEN** `npx tsc --noEmit` runs after the migration
- **THEN** there are zero imports of `convex/react`, `@convex/_generated`, or any
  Convex symbol, and `convex/` is absent from the dependency tree

### Requirement: Demo mode without keys

With no backend base URL configured, the app SHALL still run end-to-end using
seeded shape ideas and a local library, so the core loop is demonstrable with
zero secrets.

#### Scenario: Offline demo

- **WHEN** `EXPO_PUBLIC_BACKEND_URL` is unset
- **THEN** the app uses seeded ideas and AsyncStorage and the generate→draw→export
  loop works with straight-line fallback routes
