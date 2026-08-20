# Tasks: page-assembly

## 1. Site generation

- [ ] 1.1 Implement `generate(prompt, options)` — produces multi-page site IR
- [ ] 1.2 Default page structure: home, features, pricing, contact
- [ ] 1.3 Each page gets auto-assigned sections from section-composition
- [ ] 1.4 Navigation structure derived from page list
- [ ] 1.5 Site IR validates via `kernel.validate`

## 2. Page model

- [ ] 2.1 Define `Page` type: `{ id, slug, title, sections[], meta, layout }`
- [ ] 2.2 Slug generation: lowercase, hyphenated, URL-safe
- [ ] 2.3 Page title feeds into `<title>` and SEO meta
- [ ] 2.4 Each page is valid IR (section children)
- [ ] 2.5 Direct URL access resolves to correct page (no 404)

## 3. Hosted deployment

- [ ] 3.1 Implement `deploy(siteId)` — calls `deploy.hosted`
- [ ] 3.2 Returns unique URL on success
- [ ] 3.3 Team tier gate: Free/Pro refused with upgrade URL
- [ ] 3.4 Redeployment updates existing URL
- [ ] 3.5 Deployed site renders without console errors

## 4. Site export

- [ ] 4.1 Implement `export(siteId)` — produces downloadable archive
- [ ] 4.2 Export includes: package.json, nuxt.config.ts, pages/, assets/, README
- [ ] 4.3 Each page is a valid Nuxt page component
- [ ] 4.4 Exported project installs with `npm install`
- [ ] 4.5 Exported project runs with `npm run dev`

## 5. Site settings

- [ ] 5.1 Site title configuration (appears in all page titles)
- [ ] 5.2 SEO description (meta tag on all pages)
- [ ] 5.3 Favicon support
- [ ] 5.4 Analytics ID (optional, injected into page head)
- [ ] 5.5 Settings apply globally across all pages

## 6. Multi-page navigation

- [ ] 6.1 Client-side routing between pages (Vue Router / Nuxt pages)
- [ ] 6.2 Navigation links work without full page reload
- [ ] 6.3 Active page highlighted in nav
- [ ] 6.4 Browser back/forward buttons work correctly
- [ ] 6.5 Deep links resolve (direct URL access)

## 7. Workspace collaboration

- [ ] 7.1 Sites belong to workspace
- [ ] 7.2 All workspace members can view sites
- [ ] 7.3 Role-based permissions inherited from workspace
- [ ] 7.4 Site edits appear in workspace activity feed
- [ ] 7.5 Concurrent editing shows live updates

## 8. Tier gating

- [ ] 8.1 Page assembly is Team tier only
- [ ] 8.2 Free/Pro users see upgrade prompt on assembly surface
- [ ] 8.3 Feature gate uses `billing.can('page-assembly')`
- [ ] 8.4 Upgrade flow redirects to Stripe checkout

## 9. Verification

- [ ] 9.1 Gate: prompt → deployed site in <5 minutes
- [ ] 9.2 Gate: deployed site renders in standard browser
- [ ] 9.3 Gate: export produces project that runs with npm install && npm run dev
- [ ] 9.4 Gate: multi-page navigation works (links, deep links, back/forward)
- [ ] 9.5 Falsifier: user generates, deploys, and shares a full site in one session
