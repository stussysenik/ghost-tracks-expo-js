# GPX Export

## ADDED Requirements

### Requirement: Export a route as GPX 1.1

The system SHALL serialize a generated route to a valid GPX 1.1 document
containing a single track with the route's ordered coordinates.

#### Scenario: Exporting a displayed route

- **WHEN** a user exports the current route
- **THEN** the system produces a GPX 1.1 document with one `<trk>` and one
  `<trkseg>` whose `<trkpt>` elements match the route coordinates in order
- **AND** the track `<name>` is the shape name
- **AND** the document validates against the GPX 1.1 schema namespace

#### Scenario: GPX is shared via the native sheet

- **WHEN** the GPX document is generated
- **THEN** it is written to a temporary file and offered through the native share
  sheet so it can be imported into Strava or another app

### Requirement: Distance metadata is internal-only

GPX export MAY embed total distance as track metadata, but the app SHALL NOT
display distance in the UI.

#### Scenario: Distance present in file, absent in UI

- **WHEN** a GPX file is generated with embedded distance metadata
- **THEN** the file contains the distance value
- **AND** no distance value is shown anywhere in the app UI

### Requirement: Export is gated on a billing credit

The system SHALL consume one export credit per GPX export (see `billing`). An
unlicensed export surfaces the credit prompt instead of exporting.

#### Scenario: Blocked export

- **WHEN** a user with zero credits attempts to export
- **THEN** the app surfaces the credit prompt and does NOT export
