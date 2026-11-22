# Spec: Interaction foundation (IxDF)

The interaction contract shared by `apps/web` and `apps/mobile`. IxDF heuristics
are translated into checkable requirements; a rule without a check is not written.

## ADDED Requirements

### Requirement: Visibility of system status
Every async surface SHALL render one of five named states: `idle`, `loading`,
`empty`, `error`, `success`. A surface SHALL NOT render a spinner where `empty`
or `error` is the truth.

#### Scenario: Empty library
- GIVEN the route library has zero saved routes
- WHEN the Library surface renders
- THEN it shows the empty state, not a loading indicator or a blank list

#### Scenario: Failed generation
- GIVEN generation failed
- WHEN the Discover surface renders
- THEN it shows an error state with the stated cause and a retry action

### Requirement: Match between system and the user's language
Chrome strings SHALL be nouns, values, or commands of at most two words. The
app SHALL use the domain words from `packages/core` (route, ghost line, grade),
not implementation words (payload, request, reducer).

#### Scenario: Chrome audit
- GIVEN any rendered chrome string
- THEN it contains no second person, no instruction, no apology, no exclamation

### Requirement: User control and freedom
Every data-affecting action SHALL be explicit and reversible. Destructive
actions (delete route, stop run) SHALL require a deliberate second gesture.

#### Scenario: Delete a route
- GIVEN a saved route
- WHEN delete is tapped
- THEN a confirmation is shown before the route is removed

### Requirement: Consistency and standards
Themed surfaces SHALL consume tokens from `packages/ui/src/tokens.ts` only.
Tamagui and Uno CSS SHALL resolve the same named colours in both appearances.
One concept SHALL have one home in the repository.

#### Scenario: Token parity
- GIVEN the canonical token set
- WHEN Tamagui and Uno themes are built
- THEN a test asserts both resolve identical values for every named colour

### Requirement: Error prevention
Invalid states SHALL be unrepresentable in the type system. Discriminated
unions SHALL replace boolean pairs that encode mutually exclusive states.

#### Scenario: Button state
- GIVEN a button that is loading
- THEN it cannot also be pressable in the same type

### Requirement: Recognition rather than recall
Every icon SHALL carry its noun. Controls SHALL show the value they hold.

#### Scenario: Labeled icon
- GIVEN an icon-only control
- THEN it exposes an accessible name with the noun

### Requirement: Aesthetic and minimalist design
Chrome type SHALL be 11/12/14px, rows 24px, gutters 8px, radii 2–6px. The
default proportion SHALL be 60/30/10 (work / controls / state). Distance,
duration and pace SHALL NOT appear in the generator or library.

#### Scenario: Generator law
- GIVEN the generator or library surface
- THEN no distance, duration or pace value is rendered

### Requirement: Help users recognise, diagnose and recover from errors
Errors SHALL state the cause in the user's language and offer one recovery
action. A status code alone SHALL NOT be presented as the whole message.

#### Scenario: Generation failure
- GIVEN generation failed with a provider status code
- WHEN the error renders
- THEN it shows the provider's stated reason plus Retry

### Requirement: Accessibility
Interactive targets SHALL be at least 44px. Visible focus SHALL be present on
every focusable control. Full keyboard operation SHALL work on web. Reduced
motion SHALL be respected.

#### Scenario: Reduced motion
- GIVEN the OS requests reduced motion
- WHEN a surface animates
- THEN transitions are disabled or reduced to a cross-fade
