# billing Specification

## Purpose
Stripe seat + usage billing. The revenue seam.

## Requirements

### Requirement: Checkout creates a Stripe session

`billing.checkout(tier)` SHALL create a Stripe Checkout Session for the tier's price. The session SHALL use `mode: 'subscription'` and SHALL NOT pass `payment_method_types` (dynamic methods). On success, the session URL SHALL be returned.

#### Scenario: Checkout session created
- **GIVEN** a valid tier (Pro or Team)
- **WHEN** checkout is called
- **THEN** a Stripe Checkout Session is created and its URL returned

#### Scenario: No payment_method_types
- **GIVEN** any checkout creation
- **WHEN** inspecting the Stripe API call params
- **THEN** no `payment_method_types` field is present

### Requirement: Usage reporting is metered

`billing.usage(tokens SHALL report metered usage to Stripe. Usage SHALL be throttled to at most once per 60 seconds. Token count SHALL be the sum of input + output tokens from the generative loop.

#### Scenario: Usage reports tokens
- **GIVEN** 1000 tokens consumed by generation
- **WHEN** billing.usage(1000) is called
- **THEN** Stripe receives a usage record for 1000 tokens (or per the tier's billing unit)

#### Scenario: Throttle prevents excessive reporting
- **GIVEN** billing.usage was called 30 seconds ago
- **WHEN** billing.usage is called again
- **THEN** the second call is suppressed and no Stripe API call is made

### Requirement: Webhook verifies signature

Every webhook handler SHALL verify the Stripe signature before processing. An invalid signature SHALL be rejected with no state change. All webhook attempts SHALL be logged.

#### Scenario: Invalid signature rejected
- **GIVEN** a webhook payload with an invalid Stripe signature
- **WHEN** the handler processes it
- **THEN** the event is rejected and no tier state changes

#### Scenario: checkout.session.completed upgrades tier
- **GIVEN** a valid webhook with `checkout.session.completed` for a Pro subscription
- **WHEN** the handler processes it
- **THEN** the local tier cache updates to Pro

### Requirement: API key is restricted

The Stripe integration SHALL use a Restricted API key (`rk_` prefix), never a secret key (`sk_`). The key SHALL be stored in environment, never in code or document state.

#### Scenario: Key prefix is rk_
- **GIVEN** the configured Stripe key
- **WHEN** checking the prefix
- **THEN** it starts with `rk_`

### Requirement: Tier syncs on webhook

On `customer.subscription.updated` or `invoice.paid`, the local tier cache SHALL update to reflect the current subscription state. A `customer.subscription.deleted` SHALL downgrade to Free.

#### Scenario: Subscription deletion downgrades
- **GIVEN** an active Pro subscription
- **WHEN** a `customer.subscription.deleted` webhook arrives
- **THEN** the local tier updates to Free
