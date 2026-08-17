# Proposal: onboarding — first-run experience

> Depends on: **kernel** (built), **generative-loop** (built), **b2b-foundation** (built).

## Why

First-run experience determines conversion. The onboarding flow must prove value in under 60 seconds: user lands, describes a component, sees a real Vue component generated. Then the paywall: 3 free generations, then BYOK or upgrade.

Onboarding is not a tutorial — it's a value demonstration. Every step earns the next. No signup wall before first generation.

## What Changes

- **Landing** — Empty state with a prompt input. One field, no auth required.
- **First generation** — User describes a component → generate → see result. The "wow" moment.
- **Generation counter** — 3 free generations tracked locally. Counter persists across sessions (localStorage).
- **Paywall** — After 3 generations: "Connect your API key" (BYOK) or "Upgrade to Pro" (managed). Two paths, same outcome.
- **BYOK setup** — User pastes API key → stored in session state → generations resume. No server storage of keys.
- **Post-onboarding** — Redirect to the builder surface. Onboarding never shown again (localStorage flag).

## Capabilities

- `onboarding.canGenerate(): boolean` — checks counter and tier
- `onboarding.recordGeneration(): void` — increments counter
- `onboarding.byok(key): Result` — validates and stores key
- `onboarding.complete(): void` — marks onboarding done

## Non-goals

- Auth/signup flow — wave 1 is local-first, auth comes with workspaces.
- Onboarding analytics — no tracking in v0.
- Interactive tutorial/tooltips — v0 is prompt-first, no guided tours.
- SSO — enterprise, wave 3.
