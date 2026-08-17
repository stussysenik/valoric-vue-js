# Proposal: deploy — one-click deployment

> Depends on: **kernel** (built), **emitter-vue** (built), **b2b-foundation** (built).

## Why

A generated component is only valuable if it can be deployed. The deploy seam takes a validated IR document and produces a deployable artifact: a static site, a Vue SFC ready for import, or a link to a hosted preview.

Deployment is the "it works" moment. The user generates a component, sees it rendered, clicks deploy, and has a URL to share. This is the viral loop: share a component, others discover Valoric.

## What Changes

- **Export formats** — Static HTML (self-contained), Vue SFC (`.vue` file), hosted preview (URL).
- **Deploy pipeline** — IR → emitter → bundler → output. Each format is a pipeline stage.
- **Preview** — Instant preview of the current IR document. Live-reload on changes.
- **Hosted deploy** — Push to Valoric-hosted URL. Gated on tier (Team only in v0).
- **Static export** — Download a self-contained HTML file with all assets inlined.

## Capabilities

- `deploy.preview()` — render current IR in a preview frame
- `deploy.exportHTML()` — download self-contained HTML
- `deploy.exportSFC()` — download .vue file(s)
- `deploy.hosted()` — deploy to Valoric-hosted URL (Team only)

## Non-goals

- Custom domains — wave 2.
- CI/CD integration — wave 2.
- Multi-page sites — v0 is single-component deploy.
- Server-side rendering — v0 is static only.
