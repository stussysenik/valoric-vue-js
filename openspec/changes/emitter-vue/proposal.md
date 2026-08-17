# Proposal: emitter-vue — the Vue 3 SFC compilation target

> Depends on: **kernel** (built, gate-green).

## Why

The kernel models components as a typed IR. To produce runnable Vue.js code, we need a compilation target that emits Vue 3 Single File Components. This is the "render" organ of the compiler — IR → `.vue` files.

Vue is the specialist target, not an afterthought. The emitter produces idiomatic Vue 3: `<script setup>`, Composition API, typed props, scoped styles. No JSX, no render functions — template-first, like a Vue developer would write.

## What Changes

- **SFC emitter** — `emitVue(app)` produces a complete `.vue` file: `<template>`, `<script setup lang="ts">`, `<style scoped>`.
- **Node-to-Vue mapping** — Each `NodeKind` maps to its Vue template equivalent (text → `<p>`, button → `<button>`, input → `<input>`, etc.). Spatial fields (x, y, w, h) map to scoped style with CSS grid/flexbox.
- **Props derivation** — Text content, href, src become typed props in `<script setup>`. The emitter generates the `defineProps<{}>` interface from the IR.
- **Style generation** — Scoped CSS from parametric fields. Token-aware: colors, spacing, typography reference the design system scale, never raw values.
- **Composable output** — Complex nodes (list, form, grid) emit with `v-for`, `@submit`, proper Vue patterns.

## Capabilities

- `emitterVue(app)` — IR → `.vue` SFC string
- `emitComponent(node)` — single node → Vue template fragment
- `emitProps(app)` — IR → TypeScript props interface
- `emitStyles(app)` — IR → scoped CSS string

## Non-goals

- React/Svelte emission — future targets, separate changes.
- Runtime component registry — component-registry owns that.
- SSR output — deploy owns server-side concerns.
- Source maps — v1 concern.
