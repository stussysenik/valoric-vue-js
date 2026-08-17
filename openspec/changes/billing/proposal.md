# Proposal: billing — Stripe seat + usage billing

> Depends on: **b2b-foundation** (built), **generative-loop** (built).

## Why

Valoric charges from day one. The revenue model is seat + usage: monthly subscriptions for access, metered billing for AI generation tokens. Stripe is the payment rail.

This is the highest-leverage change — without it, the product is a demo. The buyer is B2B: design teams, marketing teams, creative studios. That means seat-based subscriptions, invoicing, and usage-based billing for generation (every LLM token costs us, so every token the user generates costs them).

## What Changes

- **Stripe SDK** — Restricted API key (`rk_` prefix), latest API version, Checkout Sessions for subscriptions.
- **Subscription tiers** — Free (no Stripe), Pro ($40/mo), Team ($200/mo). Prices validated with buyers before lock.
- **Checkout flow** — `stripe.checkout(tier)` creates a Checkout Session, opens Stripe-hosted page, webhook enables the tier.
- **Usage-based billing** — Metered billing tracks LLM tokens consumed by the generative loop. Billed per-1k-tokens on top of base subscription.
- **Webhook endpoint** — Verifies Stripe signature, handles `checkout.session.completed`, `invoice.paid`, `customer.subscription.updated`.
- **Billing settings** — Read-only model: current plan, usage this period, invoice list.

## Capabilities

- `billing.checkout(tier)` — create Checkout Session, return URL
- `billing.subscribe(tier)` — create Subscription (agentic flows)
- `billing.usage(tokens)` — report metered usage
- `billing.invoices` — list invoices
- `billing.tier` — current tier from local cache

## Non-goals

- Tax/VAT automation (Stripe Tax is wave 2).
- Multi-currency (USD-only until international).
- Connect marketplace (Valoric is not a marketplace).
- Billing UI — workspace owns the surface; this change provides the model and seam.
