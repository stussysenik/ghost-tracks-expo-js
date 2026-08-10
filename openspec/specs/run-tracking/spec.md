# Run Tracking

## ADDED Requirements

### Requirement: Live run tracking via device GPS

The system SHALL track a run against a chosen Ghost Track using `expo-location`:
a GPS breadcrumb, elapsed time, and current/average pace, shown only after a
route is chosen (never in the generator). This is the one surface that earns
native over webview, and the only place pace/distance appear in the product.

#### Scenario: Start tracking a chosen route

- **WHEN** a user picks a saved route and starts a run
- **THEN** the app begins a background location session and shows elapsed time
  and current pace against the ghost line

#### Scenario: Background tracking

- **WHEN** the app is backgrounded during a run
- **THEN** location updates continue (foreground service on Android / background
  location on iOS) and the breadcrumb accumulates

### Requirement: Run tracking is opt-in and post-choice

The system MUST NOT show pace, distance, or time in the generator or the route
library. These appear only during an active run, on-wrist, after a route is
chosen — preserving the "follow the white line" product rule everywhere else.

#### Scenario: Generator shows no metrics

- **WHEN** a user is generating or viewing a route
- **THEN** no pace, distance, or time is shown (grading badges excepted, as
  measured truth)
