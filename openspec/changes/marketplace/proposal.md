# Proposal: marketplace — component marketplace

> Depends on: **kernel** (built), **emitter-vue** (built), **b2b-foundation** (built).

## Why

The component marketplace is the B2B network effect layer. Teams publish components, other teams discover and use them. Think npm meets Figma community, but for Vue components generated and validated by Valoric.

The marketplace is NOT a template store — it's a component OS. Every listing is a validated IR document, not a zip file. Components are composable: import a listing into your project, customize via parameters, and the provenance chain tracks lineage.

## What Changes

- **Listing** — A published component: IR document + metadata (name, description, author, version, downloads). Every listing passes grammar validation.
- **Search** — Query listings by name, tag, or structural similarity to a reference IR.
- **Import** — Import a listing into a workspace project. The IR merges into the project's document. Provenance records the source listing.
- **Versioning** — Listings are versioned. Importing pins a version; updates are opt-in.
- **Provenance** — Every imported component carries its lineage: which listing, which version, which author. Visible in the ledger.

## Capabilities

- `marketplace.publish(ir, meta)` — publish a component listing
- `marketplace.search(query)` — search listings
- `marketplace.import(listingId, version)` — import into current project
- `marketplace.provenance(nodeId)` — trace component lineage

## Non-goals

- Payment/commission on listings — v0 is free listings, wave 2 monetizes.
- Code review/approval workflow — v0 is trust-the-author.
- Private listings — v0 is public only.
- Rating/reviews — wave 2.
