# honest-grading

## ADDED Requirements

### Requirement: Badges render measured truth, never rounded success

The system SHALL render route quality using the backend's measured grading
signals through the canonical contract rule, so a badge a runner sees and the
eval scoreboard can never disagree. A closed shape that failed to close reads as
a failure; a route that could not reach its target reads as a best-effort miss,
never as the target rounded into place.

#### Scenario: Closed loop that closes

- **WHEN** a generated route has `shape_is_closed = true` and `is_loop = true`
- **THEN** the loop badge reads "Loop ✓" with tone `good`

#### Scenario: Closed loop that fails to close

- **WHEN** a generated route has `shape_is_closed = true` and `is_loop = false`
- **THEN** the loop badge reads "Loop ✗" with tone `bad`

#### Scenario: Open shape is not graded as a failed close

- **WHEN** a generated route has `shape_is_closed = false`
- **THEN** the loop badge reads "Point to point" with tone `neutral` (not `bad`)

#### Scenario: On-target distance

- **WHEN** a route has a `target_distance_km`, `best_effort = false`, and `distance_km` equals the target
- **THEN** the distance badge reads "<target> km target ✓" with tone `good`

#### Scenario: Best-effort miss is reported honestly

- **WHEN** a route has a `target_distance_km` and `best_effort = true`
- **THEN** the distance badge reads "±<delta> km off target" with tone `warn`, and the title states the closest achievable distance — it MUST NOT display the target as if reached

#### Scenario: Repeat ratio escalates good→warn→bad

- **WHEN** `repeat_ratio` is ≤ 0.25 / ≤ 0.40 / > 0.40
- **THEN** the repeat badge tone is `good` / `warn` / `bad` respectively

### Requirement: App and scoreboard share one grading rule

The grading rule used by the app's badges and the backend's eval scoreboard
SHALL be the same function, so a regression in one is a regression in the other.

#### Scenario: Shared rule

- **WHEN** either the app or the eval scores a fixture route
- **THEN** both produce identical badge tones for loop, distance, and repeat
