# billing

## ADDED Requirements

### Requirement: GPX export is gated on Polar credits

The system SHALL consume one Polar export credit per GPX export, validated and
decremented server-side. The app NEVER holds the Polar access token; it only
sends a user license key to claim credits.

#### Scenario: Licensed export

- **WHEN** a user with remaining credits exports a route
- **THEN** the backend validates the license, decrements one credit, and the GPX is shared

#### Scenario: Unlicensed export

- **WHEN** a user with zero credits attempts to export
- **THEN** the app surfaces a prompt to add a Polar license key and does NOT export

### Requirement: Credits are visible but not pushy

The system SHALL show remaining credits (when licensed) in a discrete indicator.
It MUST NOT show distance, time, or pace — billing status is not navigation
chrome.

#### Scenario: Credit indicator

- **WHEN** a user is licensed
- **THEN** a discrete indicator shows remaining credits; nothing else about the route is shown
