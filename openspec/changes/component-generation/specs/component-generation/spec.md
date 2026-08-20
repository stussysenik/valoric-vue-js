# component-generation Specification

## Purpose
The core product loop: natural language prompt → valid Vue 3 SFC. This is the "wow" moment that justifies the entire system. Tight feedback loop: type words, see component, iterate.

## Dependency Boundary

`@valoric/component-generation` imports from:
- `@valoric/kernel`: `App`, `Node`, `NodeKind`, `Refusal`, `FieldValue`, `validate`, `serialize`, `parse`
- `@valoric/generative-loop`: `create`, `repair`, `ProviderKind`
- `@valoric/emitter-vue`: `emitVue`
- `@valoric/design-system`: token resolution
- `@valoric/editorial-pages`: first-run surface entry point

Does NOT import: `workspace`, `billing`, `marketplace`. Component generation is available to all tiers.

## Requirements

### Requirement: Prompt produces valid IR bytes

`generate(prompt)` SHALL accept a natural language string and return IR bytes via `generative-loop.create`. The prompt SHALL be the sole required input. Optional `options` MAY include: `style`, `provider`, `variant`.

#### Scenario: Prompt returns IR bytes
- **GIVEN** the prompt "A centered hero with headline, subheadline, and a primary CTA button"
- **WHEN** `generate` is called against a recorded provider fixture
- **THEN** the result is a string of parseable IR bytes that passes `kernel.validate`

#### Scenario: Prompt is non-empty
- **GIVEN** an empty or whitespace-only prompt
- **WHEN** `generate` is called
- **THEN** a `Refusal` with rule `invalid-input` is returned before any provider call

#### Scenario: Generation has a timeout
- **GIVEN** a prompt that would exceed the loop bound
- **WHEN** `generate` runs against a slow fixture
- **THEN** it returns a `Refusal` naming `generation-timeout` within 30 seconds

### Requirement: Generated IR compiles to valid SFC

IR bytes from `generate` SHALL compile through `emitVue` to produce a valid Vue 3 SFC. The SFC SHALL pass `@vue/compiler-sfc` parse without structural errors.

#### Scenario: SFC has all three sections
- **GIVEN** IR bytes for a hero component
- **WHEN** `emitVue` is called
- **THEN** the output contains `<template>`, `<script setup lang="ts">`, `<style scoped>` sections in order

#### Scenario: SFC compiles without errors
- **GIVEN** the output of `emitVue` for any generated component
- **WHEN** parsed with `@vue/compiler-sfc`
- **THEN** `descriptor.errors` is empty

#### Scenario: SFC uses design tokens
- **GIVEN** any generated component with color/styling
- **WHEN** inspecting the `<style scoped>` output
- **THEN** all values are `var(--token-name)` references, no raw hex

### Requirement: Live preview renders generated component

The component generation surface SHALL show a live preview that updates after each successful generation. The preview SHALL render the actual SFC output, not a mock.

#### Scenario: Preview shows generated component
- **GIVEN** a successful generation of a hero component
- **WHEN** the preview pane loads
- **THEN** the rendered output matches the emitted SFC structure

#### Scenario: Preview updates on new generation
- **GIVEN** an existing preview showing component A
- **WHEN** generating component B
- **THEN** the preview transitions to show component B within 500ms

#### Scenario: Error state on invalid generation
- **GIVEN** a generation that returns a `Refusal`
- **WHEN** the result arrives
- **THEN** the preview shows the refusal message and retains the previous valid component

### Requirement: Refinement modifies existing components

`refine(componentId, instruction)` SHALL take an existing component and apply a natural language change. The refinement SHALL produce new IR bytes, not mutate the original. The new IR SHALL validate.

#### Scenario: Refinement produces valid IR
- **GIVEN** a generated button component and instruction "make it larger with a ghost variant"
- **WHEN** `refine` is called
- **THEN** the result is valid IR bytes reflecting the size increase and variant change

#### Scenario: Original is unchanged
- **GIVEN** a component with known IR
- **WHEN** calling `refine` on it
- **THEN** the original component's IR is byte-identical before and after refinement

#### Scenario: Refinement preserves structure
- **GIVEN** a hero component with 3 child nodes
- **WHEN** refining with "change the headline text"
- **THEN** the result has the same node count and kinds, only the text field differs

### Requirement: Variant generation produces alternatives

`variants(componentId)` SHALL produce stylistic alternatives of an existing component. At least 2 variants SHALL be returned. Each SHALL be valid IR.

#### Scenario: Multiple variants returned
- **GIVEN** a generated card component
- **WHEN** `variants` is called
- **THEN** at least 2 distinct IR documents are returned

#### Scenario: Variants are distinct
- **GIVEN** a component and its variants
- **WHEN** comparing serialized IR of each variant
- **THEN** no two variants are byte-identical

#### Scenario: All variants validate
- **GIVEN** all variants from `variants(componentId)`
- **WHEN** each is validated with `kernel.validate`
- **THEN** all pass with no `Refusal`

### Requirement: Generated component is accessible

Every generated component SHALL meet baseline accessibility: semantic HTML elements, ARIA labels where needed, sufficient color contrast via design tokens.

#### Scenario: Button has accessible text
- **GIVEN** a generated button component
- **WHEN** inspecting the template
- **THEN** the button has visible text or an `aria-label` attribute

#### Scenario: Images have alt text
- **GIVEN** a generated component containing an image node
- **WHEN** inspecting the template
- **THEN** the `<img>` has an `alt` attribute (may be empty for decorative)

#### Scenario: Color contrast meets WCAG AA
- **GIVEN** any generated component using foreground/background token pairs
- **WHEN** checking contrast ratios
- **THEN** all text/background pairs meet 4.5:1 (design-system guarantees this)

## Falsifier

The component generation is falsified if a user cannot go from "I need a Vue component" to "I have a working .vue file" in under 60 seconds. Gate: prompt → valid SFC → browser renders it. Any break in this chain falsifies the entire feature.
