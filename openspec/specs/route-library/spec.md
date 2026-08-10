# Route Library

## ADDED Requirements

### Requirement: Anonymous device identity

The system SHALL identify a user by a persistent anonymous device id without
requiring sign-in for the core loop. The device id is the seam at which a future
server sync can attach the same library to a real account.

#### Scenario: First launch provisions an identity

- **WHEN** the app launches for the first time
- **THEN** a stable device id is generated and persisted on the device
- **AND** subsequent launches reuse the same id

### Requirement: Save a generated route locally first

The system SHALL let a user save a generated route to their library, persisting
the shape metadata, neighborhood, coordinates, and bounding box to local storage
keyed by device id. The library is local-first: it works fully offline and is the
source of truth on the device.

#### Scenario: Saving a route

- **WHEN** a user saves the currently displayed route
- **THEN** the route is stored against the device id in local storage
- **AND** it appears in the library list without a manual refresh

### Requirement: List and delete saved routes

The system SHALL let a user view and delete their saved routes.

#### Scenario: Listing saved routes

- **WHEN** a user opens the library
- **THEN** their saved routes are listed, newest first
- **AND** each entry shows the shape name and emoji (no distance/time)

#### Scenario: Deleting a route

- **WHEN** a user deletes a saved route
- **THEN** it is removed from local storage
- **AND** it disappears from the list
