# Proposal: emitter-vue — the Vue 3 SFC compilation target

> Depends on: **kernel** (built, gate-green — commit d244e72).

## Why

The kernel models components as a typed IR. To produce runnable Vue.js code, we need a compilation target that emits Vue 3 Single File Components. This is the "render" organ of the compiler — IR → `.vue` files.

Vue is the specialist target, not an afterthought. The emitter produces idiomatic Vue 3: `<script setup>`, Composition API, typed props, scoped styles. No JSX, no render functions — template-first, like a Vue developer would write.

## What Changes

- **SFC emitter** — `emitVue(app)` produces a complete `.vue` file: `<template>`, `<script setup lang="ts">`, `<style scoped>`.
- **Tag-driven element mapping** — The `tag` field on each node determines the HTML element (`h1`, `button`, `a`, `section`, etc.). NodeKind is the semantic role; `tag` is the literal element. This lets one NodeKind (`text`) render as different elements (`h1`, `h2`, `h3`, `p`) based on its `tag`.
- **Props derivation** — Fields that vary per-instance (text, href, src) become typed props in `<script setup>`. Structural fields (`tag`, `x`, `y`, `w`, `h`) do NOT become props.
- **Scoped style generation** — Spatial fields (`x`, `y`, `w`, `h`) map to CSS custom properties. No raw hex/px literals — the emitter is design-system-agnostic and outputs `var(--*)` references.
- **Grammar-gated** — `emitVue` calls `validate` from kernel first. Invalid IR returns a `Refusal`, never a partial SFC.

## Capabilities

- `emitVue(app: App): string | Refusal` — IR → complete `.vue` SFC string, or Refusal on invalid input
- `emitTemplate(nodeById: Map<string, Node>, rootId: string): string` — IR tree → Vue template markup
- `emitScript(app: App): string` — IR → `<script setup lang="ts">` with typed props
- `emitStyle(app: App): string` — IR → `<style scoped>` with CSS custom properties

## Dependency Contract

`@valoric/emitter-vue` imports from `@valoric/kernel`:
- Types: `App`, `Node`, `NodeKind`, `FieldValue`, `Refusal`
- Constants: `REQUIRED_FIELDS`, `SPATIAL_FIELDS`
- Functions: `validate`

No kernel internals are duplicated. The emitter is a pure projection of kernel types.

## Non-goals

- React/Svelte emission — future targets, separate changes.
- Runtime component registry — component-registry owns that.
- SSR output — deploy owns server-side concerns.
- Source maps — v1 concern.
- Design token values — the emitter outputs `var(--*)` references, never resolved tokens. Design-system owns token resolution.

## Decision: tag vs NodeKind

The `tag` field is the source of truth for the HTML element. NodeKind is the semantic role used for:
1. Exhaustiveness checking (every kind must have handling)
2. Behavioral annotations (button → `@click` handler stub, link → `:href` binding, form → `@submit`)
3. Accessibility defaults (landmark roles, aria attributes)

This decision is reversible if we later want NodeKind to fully determine the element, but the corpus fixtures (text→h1/h2/h3) make `tag` the correct primary driver today.
