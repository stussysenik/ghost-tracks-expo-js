# Billing

## ADDED Requirements

### Requirement: GPX export is gated on billing credits

The system SHALL consume one export credit per GPX export, validated and
decremented server-side through the Stripe integration. Charging is the product's
loss function: nothing that costs a credit happens without a real, settled credit
behind it. The app NEVER holds the Stripe secret key; it sends only a user
license key (or payment intent reference) to claim/consume credits.

#### Scenario: Licensed export

- **WHEN** a user with remaining credits exports a route
- **THEN** the backend validates the credit via Stripe, decrements one, and the
  GPX is shared

#### Scenario: Unlicensed export

- **WHEN** a user with zero credits attempts to export
- **THEN** the app surfaces a prompt to add a license / pay and does NOT export

### Requirement: Credits are visible but not pushy

The system SHALL show remaining credits (when licensed) in a discrete indicator.
It MUST NOT show distance, time, or pace — billing status is not navigation
chrome.

#### Scenario: Credit indicator

- **WHEN** a user is licensed
- **THEN** a discrete indicator shows remaining credits; nothing else about the
  route is shown

### Requirement: No client-held secrets

The app SHALL NOT store, transmit, or possess the Stripe secret key at any point.
All charging, credit creation, and decrement happen server-side; the client holds
only an opaque, user-facing license identifier.

#### Scenario: Secret stays on the server

- **WHEN** the app bundle is inspected
- **THEN** no Stripe secret key is present in source, config, or the JS runtime
