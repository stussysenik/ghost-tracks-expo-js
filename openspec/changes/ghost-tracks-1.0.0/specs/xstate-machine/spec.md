# Generation State Machine

## ADDED Requirements

### Requirement: Generation follows a finite state machine

The route-generation flow SHALL be modeled as a finite state machine with the
states `idle → selectingShape → generating → success | failure`. XState is the
canonical implementation; the pure reducer port MUST implement the same
transition function and states so the unit tests pass against either.

#### Scenario: Happy path

- **WHEN** the machine receives `SELECT_NEIGHBORHOOD` then `START` then
  `RESOLVE` with a route
- **THEN** the state sequence is `idle → selectingShape → generating → success`
- **AND** the `route` is set on `success`

#### Scenario: Generation fails

- **WHEN** the machine is `generating` and receives `REJECT` with an error
- **THEN** the state becomes `failure` and the `error` is set

#### Scenario: Reset returns to idle

- **WHEN** the machine is in `success` or `failure` and receives `RESET`
- **THEN** the state returns to `idle`, preserving the current mode

### Requirement: Mode and neighborhood guard

The machine SHALL support two modes, `generate` and `describe`. A `generate`
start requires a selected neighborhood; a `describe` start does not (one is
auto-picked). Starting while `generating` is a no-op.

#### Scenario: Generate mode requires a neighborhood

- **WHEN** mode is `generate` and no neighborhood is selected
- **THEN** `canStart` returns false

#### Scenario: Describe mode can start freely

- **WHEN** mode is `describe`
- **THEN** `canStart` returns true even without a neighborhood

### Requirement: Mode switch resets progress

Switching mode SHALL reset route, error, and status back to idle while keeping
the chosen mode, so a half-finished generate does not bleed into describe.

#### Scenario: Switching modes

- **WHEN** the machine is in `success` and receives `SET_MODE`
- **THEN** route and error are cleared and status returns to `idle`
