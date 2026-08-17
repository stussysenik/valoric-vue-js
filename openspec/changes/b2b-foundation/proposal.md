# Proposal: b2b-foundation — teams, seats, workspaces

> Depends on: **kernel** (built).

## Why

Valoric is chargeable from day one. The B2B foundation is what makes it a business: teams, seats, and workspaces. Individuals use it free (BYOK, limited). Teams pay for shared workspaces, audit, and managed AI.

This change defines the data model and access control for multi-tenant usage. No UI — just the model, the rules, and the gates.

## What Changes

- **Tier model** — Free (individual, BYOK, 3 projects), Pro ($40/mo, unlimited + sync), Team ($200/mo, 5 seats + workspaces + audit).
- **Workspace** — A named container with members, projects, and settings. A workspace is owned by one billing account.
- **Seat** — A user's membership in a workspace with a role (owner, editor, viewer). Seat count enforces the tier limit.
- **Feature gating** — Features are gated on tier. Free users hit paywalls at the 4th project. Team features (workspaces, audit) require Team tier.
- **Local tier state** — The shell reads a local `tier` record cached from the server. No network call on every action. Synced on webhook.

## Capabilities

- `b2b.createWorkspace(name)` — create a workspace (gated on tier)
- `b2b.inviteMember(email, role)` — add a seat (gated on seat count)
- `b2b.can(feature)` — feature gate check against current tier
- `b2b.tier` — read current local tier state

## Non-goals

- Billing/payment flow — billing change owns Stripe integration.
- Team UI — workspace change owns the surface.
- SSO/SCIM — enterprise feature, wave 3.
- Audit log detail — model only, audit detail is wave 2.
