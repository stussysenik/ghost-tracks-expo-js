# Shape Ideation

## ADDED Requirements

### Requirement: Generate shape ideas for a neighborhood

The system SHALL produce a set of recognizable shape ideas fitted to a selected
neighborhood via the FastAPI `/generate` endpoint, where each idea includes a name,
emoji, category, and normalized control points describing the shape's outline.

#### Scenario: Generate mode returns ideas

- **WHEN** a user selects a neighborhood and requests shape ideas
- **THEN** the system returns between 3 and 6 shape ideas
- **AND** each idea has a non-empty `name`, an `emoji`, a `category` of
  `creature`, `letter`, or `geometric`, and at least 4 `controlPoints`
- **AND** every control point has `lng` and `lat` within the neighborhood's
  bounding box

#### Scenario: Ideation provider is unavailable

- **WHEN** the FastAPI `/generate` endpoint returns an error or times out
- **THEN** the action fails with a typed `IdeationError`
- **AND** the app surfaces a non-blocking message and offers retry
- **AND** no partial or malformed ideas are returned to the client

### Requirement: Describe a shape in words

The system SHALL accept a free-text description and return a single shape idea
fitted to a neighborhood via the FastAPI `/describe` endpoint, selecting a
neighborhood automatically when none is provided. This text-input path is the
primary way a runner summons a ghost.

#### Scenario: Describe mode with explicit neighborhood

- **WHEN** a user submits the text "a running fox" with a chosen neighborhood
- **THEN** the system returns one shape idea whose control points lie within that
  neighborhood's bounding box

#### Scenario: Describe mode without a neighborhood

- **WHEN** a user submits a description and no neighborhood
- **THEN** the system picks a seeded neighborhood and returns the chosen
  neighborhood alongside the shape idea

### Requirement: Validated, provider-agnostic ideation contract

Shape ideation SHALL run behind a `ShapeIdeationProvider` interface so the vision
provider can be swapped, and all model output SHALL be validated before reaching
the client. The Cerebras vision LLM is the current generation implementation.

#### Scenario: Malformed model output is rejected

- **WHEN** the model returns JSON missing required fields or with out-of-range
  coordinates
- **THEN** the validator rejects the response
- **AND** the action retries up to a bounded number of attempts before failing
  with `IdeationError`
