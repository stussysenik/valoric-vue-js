# emitter-vue Specification

## Purpose
Compiles the Valoric IR to idiomatic Vue 3 Single File Components.

## Requirements

### Requirement: emitVue produces valid SFC

`emitVue(app)` SHALL produce a string that is a valid Vue 3 SFC with three sections: `<template>`, `<script setup lang="ts">`, `<style scoped>`. Each section SHALL be syntactically valid and the output SHALL be parseable by `@vue/compiler-sfc`.

#### Scenario: SFC has all three sections
- **GIVEN** a valid app with a root containing two text nodes
- **WHEN** emitVue is called
- **THEN** the output contains `<template>`, `<script setup lang="ts">`, and `<style scoped>` markers

#### Scenario: SFC parses with compiler-sfc
- **GIVEN** the output of emitVue
- **WHEN** parsed with `@vue/compiler-sfc`
- **THEN** no compile errors are returned

### Requirement: NodeKind maps to template element

Each NodeKind SHALL map to exactly one semantic HTML element in the template. The mapping SHALL be exhaustive (every kind has an output) and deterministic (same IR → same template).

#### Scenario: text node becomes p
- **GIVEN** a node of kind `text` with field `text: "Hello"`
- **WHEN** emitVue is called
- **THEN** the template contains `<p>{{ text }}</p>` or a slot binding

#### Scenario: button node emits button with event
- **GIVEN** a node of kind `button` with field `text: "Submit"`
- **WHEN** emitVue is called
- **THEN** the template contains `<button>` with proper content and accessibility attributes

### Requirement: Props are typed from IR fields

Fields that vary per-instance (text, href, src) SHALL become typed props in `<script setup>`. The emitter SHALL generate a complete `defineProps<{}>` interface. Static values (structural fields like x, y) SHALL NOT become props.

#### Scenario: Variable fields become props
- **GIVEN** an app where text content varies across instances
- **WHEN** emitVue is called
- **THEN** the `<script setup>` section contains a `defineProps` declaration with those fields typed

#### Scenario: Props interface is complete
- **GIVEN** an app with fields: `text: string`, `href: string`, `variant: string`
- **WHEN** emitVue is called
- **THEN** defineProps includes all three with correct TypeScript types

### Requirement: Styles reference the design token system

The `<style scoped>` section SHALL reference CSS custom properties from the design system, never raw hex/px values. Spatial fields SHALL map to CSS custom properties (`--w`, `--h`, `--x`, `--y`) on the grid container.

#### Scenario: No raw hex in output
- **GIVEN** any valid app
- **WHEN** emitVue is called
- **THEN** the style section contains no `#` hex color literals

#### Scenario: Spatial layout uses CSS grid
- **GIVEN** a container with child nodes having x, y, w, h fields
- **WHEN** emitVue is called
- **THEN** the template wraps children in a grid container and each child uses `grid-area` or positioned via custom properties

### Requirement: Output is deterministic

`emitVue(app)` SHALL be deterministic: the same IR SHALL always produce byte-identical output. No timestamp, no random seed, no ordering variance.

#### Scenario: Same input, same output
- **GIVEN** a valid app
- **WHEN** emitVue is called twice
- **THEN** the outputs are byte-identical

### Requirement: Refusal on invalid IR

If the input app fails grammar validation, `emitVue` SHALL return a Refusal naming the violation, not throw. Invalid IR SHALL never produce partial output.

#### Scenario: Invalid app returns Refusal
- **GIVEN** an app that fails grammar validation
- **WHEN** emitVue is called
- **THEN** a Refusal is returned and no SFC string is produced
