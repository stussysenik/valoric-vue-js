# editorial-pages Specification

## Purpose
Marketing & conversion surface. Editorial pages that sell the product, onboard users, and present pricing. Static, fast, mobile-first. No AI — pure conversion engineering.

## Dependency Boundary

`@valoric/editorial-pages` imports from:
- `@valoric/kernel`: `App`, `Node`, `Refusal` (for preview types)
- `@valoric/design-system`: token values, spacing scale, type scale

No generative AI calls. No network at runtime (static generation only).

## Requirements

### Requirement: Landing page renders core value proposition

The landing page SHALL render without JavaScript for the content fold. The hero section SHALL contain: headline, subheadline, single CTA button. Above-the-fold content SHALL be visible with CSS alone.

#### Scenario: Hero visible without JS
- **GIVEN** a browser with JavaScript disabled
- **WHEN** the landing page loads
- **THEN** the headline, subheadline, and CTA button are visible

#### Scenario: Single CTA above fold
- **GIVEN** the landing page at 1280×800 viewport
- **WHEN** measuring element positions
- **THEN** exactly one primary CTA button is within the initial viewport

#### Scenario: Mobile renders correctly
- **GIVEN** a 375px wide viewport
- **WHEN** the landing page loads
- **THEN** no horizontal overflow occurs and all content is readable

### Requirement: Pricing page shows three tiers with feature matrix

The pricing page SHALL display exactly three tiers: Free, Pro, Team. Each tier SHALL show: name, price, seat count, key features, CTA button. The Team tier SHALL be visually highlighted.

#### Scenario: Three tiers visible
- **GIVEN** the pricing page
- **WHEN** rendered
- **THEN** exactly three tier cards are displayed: Free, Pro, Team

#### Scenario: Feature differences are clear
- **GIVEN** the pricing page
- **WHEN** comparing Free and Team tiers
- **THEN** Team shows at least 3 features not available on Free

#### Scenario: Price matches tier
- **GIVEN** the pricing page
- **WHEN** inspecting the Pro tier
- **THEN** the displayed price is $40/mo (monthly) with annual option visible

### Requirement: First-run surface is a single prompt input

The first-run experience SHALL present exactly one input field: a textarea for describing the component. No signup, no key entry, no options. The input SHALL have a placeholder describing the action.

#### Scenario: Single input visible
- **GIVEN** a new user on their first visit
- **WHEN** the first-run surface loads
- **THEN** exactly one textarea is visible and focused

#### Scenario: Prompt submission triggers generation
- **GIVEN** the first-run surface with text "A centered hero section with headline and CTA"
- **WHEN** the user submits
- **THEN** a generation request is dispatched and loading state is shown

#### Scenario: Empty prompt is refused
- **GIVEN** the first-run surface with empty or whitespace-only input
- **WHEN** the user submits
- **THEN** no generation request is made and the input shows validation state

### Requirement: Preview renders emitted SFC

The preview pane SHALL render the output of `emitVue` in a sandboxed iframe. It SHALL update on every ledger event. The preview SHALL be responsive (toggle between desktop/tablet/mobile widths).

#### Scenario: Preview updates on generation
- **GIVEN** a generated component
- **WHEN** the IR changes via a new generation
- **THEN** the preview iframe content updates without manual refresh

#### Scenario: Preview is sandboxed
- **GIVEN** the preview iframe
- **WHEN** inspecting iframe attributes
- **THEN** it has `sandbox` attribute restricting scripts (or uses srcdoc with CSP)

#### Scenario: Responsive toggle works
- **GIVEN** a rendered preview
- **WHEN** switching from desktop to mobile width
- **THEN** the iframe viewport resizes to 375px width

### Requirement: Editorial pages use design-system tokens

All editorial pages SHALL use design-system tokens exclusively. No hardcoded hex colors, no hardcoded spacing values, no inline `style` attributes with raw values.

#### Scenario: No raw hex in editorial CSS
- **GIVEN** the compiled editorial page CSS
- **WHEN** grepping for `#` characters
- **THEN** zero hex color literals are found (only `var(--token-name)` references)

#### Scenario: Spacing uses token scale
- **GIVEN** the editorial page styles
- **WHEN** inspecting margin/padding values
- **THEN** all values map to the spacing scale (4, 8, 16, 24, 40, 64)

### Requirement: Dark mode support

Editorial pages SHALL support light and dark themes via the design-system `data-theme` attribute. The default SHALL be light. The toggle SHALL persist preference to localStorage.

#### Scenario: Dark mode applies
- **GIVEN** the editorial page in light mode
- **WHEN** toggling to dark mode
- **THEN** background and text colors invert via CSS custom properties

#### Scenario: Preference persists
- **GIVEN** a user who selected dark mode
- **WHEN** they revisit the page
- **THEN** dark mode is active without user interaction

## Falsifier

A visitor lands on the editorial page, reads the value proposition, and does not click "Start generating." The gate is: page renders in <1s, CTA is visible without scroll, and the first-run prompt accepts input within 5 seconds of click. Fail any of these and the editorial pages are falsified.
