# Proposal: page-assembly — sections → full sites & pages

> The ultimate B2B deliverable. Depends on: section-composition, workspace, deploy, billing.

## Why

This is what teams pay $200/mo for: "Give me a full marketing site" and get a deployed, multi-page Vue/Nuxt site composed from their generated sections. One prompt → full site. This is the Act One revenue engine.

The individual buys components. The team buys the ability to generate, compose, and deploy full sites together. Page-assembly is the top of the funnel — the feature that justifies the Team tier.

## What Changes

- **Site generator** — One prompt produces a multi-page site structure (home, about, pricing, contact) with sections auto-assigned.
- **Navigation builder** — Auto-generated nav from page structure, editable.
- **Site deployment** — One-click deploy to hosted URL (consumes `deploy.hosted`).
- **Site export** — Full Nuxt 3 project export for self-hosting (consumes `deploy.exportSFC` per page).
- **Site settings** — Domain, favicon, SEO meta, analytics — the B2B features that justify Team tier.

## Capabilities

- `page.generate(prompt, options)` — description → multi-page site IR
- `page.deploy(siteId)` — hosted URL (Team tier only)
- `page.export(siteId)` — downloadable Nuxt 3 project
- `page.pages(siteId)` — list of pages in a site
- `page.setPage(siteId, pageId, sections[])` — assign sections to a page

## Non-goals

- E-commerce/cart — out of scope for Act One.
- Authentication/user accounts in generated sites — the builder has auth, generated sites are static/marketing.
- Visual site editor with freeform positioning — composition is structured, not freeform.
- CMS integration for generated sites — static HTML or Nuxt Content, no headless CMS.

## Decision dependencies

- Depends on `section-composition` for page building blocks.
- Depends on `workspace` for team collaboration on sites.
- Depends on `deploy` for hosting and export.
- Depends on `billing` for Team tier gate on hosted deployment.

## Falsifier

Falsified if: (1) a generated site doesn't produce valid HTML/JS when opened in a browser, (2) deploying a site doesn't return an accessible URL, or (3) a multi-page site doesn't have working navigation between pages.
