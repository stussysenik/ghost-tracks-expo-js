# Map Discovery

## ADDED Requirements

### Requirement: Full-screen map with the ghost line
The system SHALL present a full-screen Google-backed map that draws the generated
route as a single continuous polyline ("ghost line").

#### Scenario: Route is drawn after generation
- **WHEN** a route finishes snapping
- **THEN** the map draws the route polyline as an overlay
- **AND** the camera animates to fit the route's bounding box with padding

#### Scenario: Empty state before generation
- **WHEN** no route exists yet
- **THEN** the map shows the selected neighborhood (or the user's location)
- **AND** no polyline is drawn

### Requirement: Discrete, shape-first chrome
The map UI SHALL omit navigation chrome, turn-by-turn directions, and all
distance/time/pace readouts.

#### Scenario: No travel chrome is shown
- **WHEN** the map displays a route
- **THEN** there is no turn-by-turn panel, no maneuver list, and no
  distance/time/pace readout
- **AND** the primary affordances are limited to: regenerate, save, export, and
  re-fit to route

### Requirement: Re-fit to route
The system SHALL let the user re-center and re-fit the camera to the current
route's bounding box.

#### Scenario: User pans away and re-fits
- **WHEN** the user has panned or zoomed away from the route and taps re-fit
- **THEN** the camera animates back to the route's bounding box with padding
