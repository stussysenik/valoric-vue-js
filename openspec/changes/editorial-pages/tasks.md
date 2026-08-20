# Tasks: editorial-pages

## 1. Landing page

- [ ] 1.1 Create landing page route/component with hero section (headline, subheadline, CTA)
- [ ] 1.2 Add social proof section (logos, testimonials, usage stats)
- [ ] 1.3 Implement responsive layout (mobile-first, no horizontal overflow)
- [ ] 1.4 Ensure hero is visible without JavaScript (SSR/static)
- [ ] 1.5 CTA links to first-run generation surface

## 2. Pricing page

- [ ] 2.1 Create pricing page with three tier cards (Free, Pro, Team)
- [ ] 2.2 Build feature matrix (6-8 features with tier availability)
- [ ] 2.3 Display pricing: Free ($0), Pro ($40/mo), Team ($200/mo)
- [ ] 2.4 Add monthly/annual toggle (annual shows discount)
- [ ] 2.5 Each tier card has CTA (Free → "Start free", Pro → "Start Pro", Team → "Contact sales")
- [ ] 2.6 Team tier visually highlighted (border, badge, or background)

## 3. First-run surface

- [ ] 3.1 Create single-textarea input component with placeholder
- [ ] 3.2 Implement empty/whitespace validation (no generation dispatch)
- [ ] 3.3 Wire submit to component-generation entry point
- [ ] 3.4 Show loading state during generation
- [ ] 3.5 Show result (preview) or error (refusal message)

## 4. Preview pane

- [ ] 4.1 Create sandboxed iframe preview component
- [ ] 4.2 Render emitted SFC via srcdoc
- [ ] 4.3 Implement responsive width toggle (desktop 1280, tablet 768, mobile 375)
- [ ] 4.4 Update preview on ledger event (reactive subscription)
- [ ] 4.5 Error state overlay when generation fails

## 5. Design system integration

- [ ] 5.1 Audit all editorial CSS for raw hex → replace with `var(--token-name)`
- [ ] 5.2 Audit spacing → ensure all values from spacing scale
- [ ] 5.3 Implement dark mode toggle with `data-theme` attribute
- [ ] 5.4 Persist theme preference to localStorage
- [ ] 5.5 Light mode is default

## 6. Performance & verification

- [ ] 6.1 Landing page loads in <1s on simulated 3G
- [ ] 6.2 No layout shift on initial render (CLS = 0)
- [ ] 6.3 All pages pass Lighthouse accessibility audit (90+)
- [ ] 6.4 Falsifier gate: page renders, CTA visible, prompt accepts input within 5s
