# Proposal: editorial-pages — the marketing & conversion surface

> First revenue surface. Depends on: kernel, design-system. No AI needed — pure editorial.

## Why

The product needs to sell before it needs to generate. Editorial pages are the conversion engine: landing page, pricing, docs, and the first-run experience that turns visitors into paying B2B customers. Levelsio builds these first — they're static, fast, and prove willingness to pay before the AI complexity exists.

This is the "show the work" layer. It's also where onboarding (the 3-free-then-paywall) lives.

## What Changes

- **Landing page** — One-shot value proposition, hero section, social proof, CTA to start generating. Editorial content only — no dynamic data.
- **Pricing page** — Three tiers (Free/Pro/Team) with feature matrix. Stripe integration points defined but billing owns the actual checkout.
- **First-run surface** — The single-input "describe your component" prompt. This IS the product for Act Zero.
- **Preview/embed** — A way to see generated output immediately (iframe preview of emitted SFC).

## Capabilities

- `editorial.render(page)` — page slug → rendered editorial page
- `editorial.pricing()` → tier comparison with feature matrix
- `editorial.landing()` → hero + social proof + CTA
- `firstRun.prompt()` → the single input that starts generation

## Non-goals

- Multi-step onboarding wizard — one prompt, done.
- Dashboard analytics — that's the builder surface (Act One).
- Dynamic CMS — editorial pages are static Nuxt content, no headless CMS.
- Internationalization — English only for Act Zero.

## Decision dependencies

- Depends on `kernel` for IR types used in preview.
- Depends on `design-system` for tokens/spacing on editorial pages.
- `onboarding` change consumes the first-run surface defined here.
- `billing` change consumes the pricing page's Stripe checkout trigger.

## Falsifier

The editorial pages cannot prove conversion. The falsifier is: a visitor lands, sees the value prop, and does not click "Start generating." The gate is a smoke test — the page renders, the CTA is visible, and the first-run prompt accepts input. No A/B testing infrastructure in Act Zero.
