# page-assembly Specification

## Purpose
Generate, compose, and deploy full multi-page sites from sections. The B2B revenue engine: teams pay $200/mo for "give me a full marketing site" → deployed, hosted, production-ready.

## Dependency Boundary

`@valoric/page-assembly` imports from:
- `@valoric/kernel`: `App`, `Node`, `NodeKind`, `Refusal`, `validate`, `serialize`, `applyOp`
- `@valoric/section-composition`: section types, compose, refine
- `@valoric/workspace`: workspace, members, roles
- `@valoric/deploy`: preview, export, hosted deploy
- `@valoric/billing`: tier checks, feature gates

Does NOT import: `marketplace`, `onboarding`. Page assembly is Team tier only.

## Requirements

### Requirement: Site generation produces multi-page structure

`generate(prompt)` SHALL produce a complete site with multiple pages. The prompt describes the site purpose. The result SHALL include: page list, section assignments per page, navigation structure.

#### Scenario: Site has multiple pages
- **GIVEN** the prompt "A SaaS marketing site for a project management tool"
- **WHEN** `generate` is called
- **THEN** the result includes at least: home, features, pricing, contact pages

#### Scenario: Each page has sections
- **GIVEN** a generated site
- **WHEN** inspecting any page
- **THEN** it has at least 2 assigned sections (e.g., hero + features)

#### Scenario: Navigation reflects page structure
- **GIVEN** a site with 4 pages
- **WHEN** inspecting the navigation
- **THEN** all 4 pages appear in the nav with correct labels

### Requirement: Page is a container for sections

A page SHALL have: id, slug, title, sections[], meta (SEO), layout. Pages SHALL be valid IR documents. The page slug SHALL be URL-safe.

#### Scenario: Page slug is URL-safe
- **GIVEN** a page titled "About Us"
- **WHEN** generating the slug
- **THEN** the slug is `about-us` (lowercase, hyphenated, no special chars)

#### Scenario: Page validates
- **GIVEN** a page with assigned sections
- **WHEN** validating the page IR
- **THEN** `kernel.validate` returns null (valid)

#### Scenario: Page title appears in meta
- **GIVEN** a page with title "Pricing"
- **WHEN** rendering the page `<head>`
- **THEN** the `<title>` element contains "Pricing"

### Requirement: Hosted deployment produces live URL

`deploy(siteId)` SHALL produce a hosted URL accessible from any browser. The deployed site SHALL render correctly. The URL SHALL be unique per deployment. Deployment SHALL be gated on Team tier.

#### Scenario: Deployment returns URL
- **GIVEN** a valid site and Team tier workspace
- **WHEN** `deploy` is called
- **THEN** a unique URL is returned (e.g., `https://site-{id}.valoric.dev`)

#### Scenario: Deployed site renders
- **GIVEN** a deployed site URL
- **WHEN** opened in a headless browser
- **THEN** the page renders without console errors and content is visible

#### Scenario: Free tier blocked
- **GIVEN** a Free tier workspace with a valid site
- **WHEN** attempting `deploy`
- **THEN** a `Refusal` names required tier (Team) and provides upgrade URL

#### Scenario: Redeployment updates content
- **GIVEN** a deployed site at v1
- **WHEN** modifying the site and redeploying
- **THEN** the URL shows the updated content

### Requirement: Site export produces downloadable project

`export(siteId)` SHALL produce a downloadable Nuxt 3 project containing all pages. The export SHALL include: `package.json`, `nuxt.config.ts`, page components, assets, and a README.

#### Scenario: Export contains Nuxt config
- **GIVEN** a site with 3 pages
- **WHEN** calling `export`
- **THEN** the archive contains `nuxt.config.ts` and a `pages/` directory with 3+ files

#### Scenario: Exported project installs
- **GIVEN** the exported site archive
- **WHEN** running `npm install` in the extracted directory
- **THEN** installation completes without errors

#### Scenario: Exported project runs
- **GIVEN** an exported and installed site
- **WHEN** running `npm run dev`
- **THEN** the site serves on localhost without errors and pages render

### Requirement: Site settings are configurable

Team tier users SHALL configure: custom domain (future: validated), site title, favicon, SEO description, analytics ID. Settings SHALL apply to all pages.

#### Scenario: Site title applies globally
- **GIVEN** a site with title "Acme Corp"
- **WHEN** deploying the site
- **THEN** all pages show "Acme Corp" in the `<title>` suffix

#### Scenario: SEO meta appears in head
- **GIVEN** a site with description "Project management for teams"
- **WHEN** rendering any page
- **THEN** the `<meta name="description">` contains "Project management for teams"

### Requirement: Multi-page navigation works

Navigation between pages SHALL use client-side routing (Vue Router / Nuxt pages). Links SHALL work without full page reload. Active page SHALL be highlighted in nav.

#### Scenario: Link navigates without reload
- **GIVEN** a deployed site on the home page
- **WHEN** clicking a link to the pricing page
- **THEN** the page content changes without a browser reload (SPA navigation)

#### Scenario: Active nav item is highlighted
- **GIVEN** a site on the features page
- **WHEN** inspecting the navigation
- **THEN** the features nav link has an active class/state

#### Scenario: Direct URL access works
- **GIVEN** a deployed site
- **WHEN** navigating directly to `/pricing` URL
- **THEN** the pricing page renders (not a 404)

### Requirement: Site generation respects workspace

Sites SHALL belong to a workspace. Workspace members SHALL collaborate on sites. Site-level permissions inherit from workspace role. Activity feed SHALL show site events.

#### Scenario: Site belongs to workspace
- **GIVEN** a site created in workspace "Acme"
- **WHEN** querying the site's workspace
- **THEN** it returns "Acme" workspace ID

#### Scenario: All members can view site
- **GIVEN** a workspace with 3 members and 1 site
- **WHEN** any member lists workspace sites
- **THEN** the site is visible to all 3 members

#### Scenario: Site edits appear in activity
- **GIVEN** an editor modifies a site section
- **WHEN** viewing the workspace activity feed
- **THEN** the edit appears with actor, action, target, timestamp

## Falsifier

Page assembly is falsified if: (1) a user cannot go from prompt → deployed site in under 5 minutes, (2) the deployed site doesn't render correctly in a standard browser, or (3) exporting the site doesn't produce a project that runs with standard `npm install && npm run dev`.
