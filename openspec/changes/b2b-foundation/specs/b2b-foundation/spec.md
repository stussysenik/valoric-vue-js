# b2b-foundation Specification

## Purpose
Teams, seats, and workspaces — the data model for multi-tenant B2B usage.

## Requirements

### Requirement: Tier is a closed enum

The tier SHALL be a closed enum: `Free`, `Pro`, `Team`. Adding a tier SHALL be a spec decision. Each tier carries hard limits: maxProjects, maxSeats, features (a closed set).

#### Scenario: Tier enum is exhaustive
- **GIVEN** the Tier enum
- **WHEN** a match expression handles it
- **THEN** the compiler requires all three branches and no default exists

#### Scenario: Free tier enforces project limit
- **GIVEN** a Free tier user with 3 projects
- **WHEN** attempting to create a 4th project
- **THEN** a Refusal names the limit and required upgrade tier

### Requirement: Workspace has members and a seat limit

A workspace SHALL have an owner, a list of members, and a seat count that SHALL NOT exceed the tier's maxSeats. Inviting a member when seats are full SHALL be refused.

#### Scenario: Seat limit enforced
- **GIVEN** a Team workspace with 5 seats (the tier max)
- **WHEN** attempting to invite a 6th member
- **THEN** a Refusal names `seat-limit` and the current/max counts

#### Scenario: Owner role is unique
- **GIVEN** a workspace
- **WHEN** querying the owner
- **THEN** exactly one member has the owner role

### Requirement: Feature gates are deterministic

`can(feature)` SHALL be a pure function of tier. The same tier SHALL always return the same result for the same feature. No network call, no cache lookup.

#### Scenario: Free cannot access workspaces
- **GIVEN** a Free tier
- **WHEN** `can('workspace')` is called
- **THEN** it returns false

#### Scenario: Team can access audit
- **GIVEN** a Team tier
- **WHEN** `can('audit')` is called
- **THEN** it returns true

### Requirement: Local tier state is a cache

The local `tier` record SHALL be a cache of server state, never the source of truth. On webhook sync, the cache updates. On read, only the cache is read (no blocking network call).

#### Scenario: Tier read is local only
- **GIVEN** a cached tier record
- **WHEN** the application reads the current tier
- **THEN** no network call is made and the cached value is returned
