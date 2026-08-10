# Route Snapping

## ADDED Requirements

### Requirement: Snap control points to the street network

The system SHALL convert a shape idea's normalized control points into a
street-following route polyline via the FastAPI `/describe` endpoint, which routes
against the local OSM graph. It returns ordered `[lng, lat]` coordinates and a
bounding box.

#### Scenario: Control points become a street route

- **WHEN** a shape idea with N control points is submitted for snapping
- **THEN** the system returns a `GhostRoute` with an ordered coordinate list that
  follows real streets between the control points
- **AND** a `bbox` enclosing all returned coordinates
- **AND** an internal `distanceMeters` value used only for export

#### Scenario: Too many control points for one request

- **WHEN** a shape idea exceeds the routing provider's per-request waypoint limit
- **THEN** the system splits the points into ordered segments, routes each, and
  concatenates the results into one continuous polyline without duplicated
  junction points

#### Scenario: A segment cannot be routed

- **WHEN** the routing provider cannot connect two consecutive control points
- **THEN** the action fails with a typed `RoutingError` identifying the failing
  segment
- **AND** the app offers to regenerate the shape

### Requirement: Provider-agnostic routing interface

Snapping SHALL run behind a `RoutingService` interface, with the OSM-graph
implementation as the current provider, so the provider can be replaced without
changing callers.

#### Scenario: Swapping the routing provider

- **WHEN** the `RoutingService` implementation is replaced
- **THEN** the shape-ideation, map-discovery, and gpx-export capabilities require
  no changes
- **AND** the returned `GhostRoute` shape is identical

### Requirement: Distance and duration are never surfaced

The system SHALL NOT render route distance, duration, or pace in any View.

#### Scenario: Route is displayed without metrics

- **WHEN** a snapped route is shown on the map
- **THEN** no distance, time, or pace value appears in the UI
- **AND** `distanceMeters` is present in the data model solely for GPX export
