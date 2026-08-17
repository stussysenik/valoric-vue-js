# onboarding Specification

## Purpose
First-run experience: prove value in 60 seconds, then monetize.

## Requirements

### Requirement: First generation requires no auth

The user SHALL be able to describe and generate a component without signing up, connecting a key, or providing any credential. The landing view SHALL contain exactly one input: the prompt.

#### Scenario: Anonymous generation works
- **GIVEN** a new user with no account, no key
- **WHEN** they enter a prompt and generate
- **THEN** a component is produced (within the 3-free limit)

### Requirement: Generation counter is local

The generation count SHALL be tracked in localStorage, not server state. It SHALL persist across browser sessions. The counter SHALL increment on each successful generation.

#### Scenario: Counter persists across sessions
- **GIVEN** a user who has generated 2 components
- **WHEN** they close and reopen the app
- **THEN** the counter reads 2 (not reset to 0)

### Requirement: Paywall triggers at 3 generations

After 3 free generations, `canGenerate()` SHALL return false. The UI SHALL present exactly two options: "Connect API key" (BYOK) or "Upgrade" (managed).

#### Scenario: 4th generation blocked
- **GIVEN** a user who has generated 3 components
- **WHEN** attempting a 4th generation
- **THEN** canGenerate() returns false and the paywall is shown

### Requirement: BYOK validates and stores key

`onboarding.byok(key)` SHALL validate the key format (non-empty, correct prefix for provider) and store it in session state. The key SHALL NOT be stored in localStorage or any serialized document.

#### Scenario: Valid key enables generation
- **GIVEN** the paywall is shown
- **WHEN** the user enters a valid API key
- **THEN** generations resume and canGenerate() returns true

#### Scenario: Key never in localStorage
- **GIVEN** a user has connected their key
- **WHEN** inspecting localStorage
- **THEN** no key material is found

### Requirement: Onboarding is one-time

Once complete, onboarding SHALL never be shown again. A `onboarding_done` flag in localStorage gates the flow.

#### Scenario: Returning user skips onboarding
- **GIVEN** a user who completed onboarding
- **WHEN** they revisit the app
- **THEN** they land directly on the builder surface
