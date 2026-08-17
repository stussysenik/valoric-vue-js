# emitter-vue Specification

## Purpose
Compiles the Valoric IR to idiomatic Vue 3 Single File Components. The emitter is a pure projection: it reads kernel types and produces strings. It holds no state, makes no network calls, and performs no IO.

## Dependency Boundary

`@valoric/emitter-vue` imports from `@valoric/kernel`:
- Types: `App`, `Node`, `NodeKind`, `FieldValue`, `Refusal`
- Constants: `REQUIRED_FIELDS`, `SPATIAL_FIELDS`
- Functions: `validate`

No kernel types are duplicated or re-defined in emitter-vue.

## Requirements

### Requirement: emitVue produces a valid SFC structure

`emitVue(app)` SHALL produce a string containing exactly three sections in order: `<template>`, `<script setup lang="ts">`, `<style scoped>`. The output SHALL be parseable by `@vue/compiler-sfc` without structural errors.

#### Scenario: All three sections present for minimal app
- **GIVEN** the `hero` corpus fixture
- **WHEN** `emitVue` is called
- **THEN** the output contains `<template>`, `</template>`, `<script setup lang="ts">`, `</script>`, `<style scoped>`, `</style>` in that order

#### Scenario: SFC parses without structural errors
- **GIVEN** the output of `emitVue` for the `feature-grid` corpus fixture
- **WHEN** parsed with `@vue/compiler-sfc`'s `parse` function
- **THEN** no `descriptor.errors` are returned

### Requirement: tag field determines the HTML element

The `tag` field on each node SHALL determine the rendered HTML element. A `text` node with `tag: "h1"` renders as `<h1>`, not `<p>`. The `tag` field is the single source of truth for element selection.

#### Scenario: text node with tag h1 renders as h1
- **GIVEN** a node `{ id: 't1', kind: 'text', fields: { tag: 'h1', text: 'Hello' }, children: [] }`
- **WHEN** the template is emitted
- **THEN** the template contains `<h1>{{ t1_text }}</h1>` or equivalent prop-bound interpolation

#### Scenario: section node with tag footer renders as footer
- **GIVEN** the `footer` corpus fixture where the section node has `tag: 'footer'`
- **WHEN** the template is emitted
- **THEN** the template contains `<footer` and not `<section`

#### Scenario: link node with tag a renders as anchor
- **GIVEN** a node `{ id: 'l1', kind: 'link', fields: { tag: 'a', href: '/path', text: 'Click' }, children: [] }`
- **WHEN** the template is emitted
- **THEN** the template contains `<a` with `:href` binding

### Requirement: NodeKind drives behavioral annotations

NodeKind SHALL determine Vue-specific behavioral markup:
- `button` → emits `<button>` with `@click` handler stub
- `link` → emits `<a>` with `:href` binding
- `form` → emits `<form>` with `@submit.prevent` handler stub
- `list` → emits `<ul>`/`<li>` with `v-for` over items
- `input` → emits `<input>` with `v-model` binding
- `grid` → emits container with CSS grid layout
- `stack` → emits container with flexbox layout

#### Scenario: button emits click handler stub
- **GIVEN** a node of kind `button`
- **WHEN** the template is emitted
- **THEN** the output contains `@click` 

#### Scenario: form emits submit handler stub
- **GIVEN** a node of kind `form`
- **WHEN** the template is emitted
- **THEN** the output contains `@submit.prevent`

#### Scenario: list emits v-for
- **GIVEN** a node of kind `list` with children
- **WHEN** the template is emitted
- **THEN** the output contains `v-for`

### Requirement: Variable fields become typed props

Fields that are not structural (`tag`, `x`, `y`, `w`, `h`) SHALL become typed props in `<script setup>`. The emitter SHALL generate a `defineProps<{ ... }>()` declaration. `FieldValue` types map to TypeScript types: `string` → `string`, `number` → `number`, `boolean` → `boolean`, `null` → `null`.

#### Scenario: text field becomes string prop
- **GIVEN** the `hero` corpus fixture where a text node has `text: 'Build faster with AI'`
- **WHEN** `emitScript` is called
- **THEN** the `<script setup>` contains `defineProps<{ heroText: string }>()` or equivalent typed prop

#### Scenario: href field becomes string prop
- **GIVEN** the `footer` corpus fixture where link nodes have `href` fields
- **WHEN** `emitScript` is called
- **THEN** the `<script setup>` contains typed props for each href-bearing field

#### Scenario: tag and spatial fields excluded from props
- **GIVEN** any app with nodes containing `tag`, `x`, `y`, `w`, `h` fields
- **WHEN** `emitScript` is called
- **THEN** the generated `defineProps` interface does NOT include `tag`, `x`, `y`, `w`, or `h`

### Requirement: Spatial fields map to CSS custom properties

Fields named `x`, `y`, `w`, `h` SHALL map to CSS custom properties in `<style scoped>`. The `<style scoped>` section SHALL contain NO raw `#` hex color literals or `px` units. All values use `var(--*)` references.

#### Scenario: No raw hex in output
- **GIVEN** any valid app
- **WHEN** `emitVue` is called
- **THEN** the `<style scoped>` section contains no `#` characters

#### Scenario: No raw px units in output
- **GIVEN** any valid app with spatial fields
- **WHEN** `emitVue` is called
- **THEN** the `<style scoped>` section contains no `px` units

#### Scenario: Spatial fields become custom properties
- **GIVEN** a node with fields `{ x: 10, y: 20, w: 100, h: 50 }`
- **WHEN** `emitStyle` is called
- **THEN** the style output contains `--x`, `--y`, `--w`, `--h` custom property references

### Requirement: emitVue is deterministic

`emitVue(app)` SHALL be deterministic: the same IR SHALL always produce byte-identical output. No timestamps, no random seeds, no object-key-order variance.

#### Scenario: Same input produces byte-identical output
- **GIVEN** the `pricing` corpus fixture
- **WHEN** `emitVue` is called twice
- **THEN** the two outputs are byte-identical (`===`)

#### Scenario: Children order is preserved
- **GIVEN** an app with children in a specific order
- **WHEN** `emitVue` is called
- **THEN** template nodes appear in the same order as `app.children`

### Requirement: Invalid IR returns Refusal

If `validate(app)` from kernel returns a `Refusal`, `emitVue` SHALL return that `Refusal` directly. No partial SFC string SHALL be produced for invalid input.

#### Scenario: Invalid app returns Refusal
- **GIVEN** an app missing required fields (e.g., a `text` node without `text` field)
- **WHEN** `emitVue` is called
- **THEN** the return value is a `Refusal` object with `rule`, `path`, `message` properties

#### Scenario: Cyclic graph returns Refusal
- **GIVEN** an app where all nodes are referenced (no root)
- **WHEN** `emitVue` is called
- **THEN** the return value is a `Refusal` with rule `connected-graph`

#### Scenario: Unknown node kind returns Refusal
- **GIVEN** an app with a node whose kind is not in the closed `NodeKind` set
- **WHEN** `emitVue` is called
- **THEN** the return value is a `Refusal` with rule `unknown-kind`

### Requirement: All NodeKind values are handled exhaustively

The emitter SHALL handle every member of the `NodeKind` closed set. Adding a new `NodeKind` to the kernel SHALL cause the emitter to fail compilation until the new kind has a mapping.

#### Scenario: Compiler exhaustiveness check
- **GIVEN** the current 14 NodeKind members
- **WHEN** the emitter is compiled
- **THEN** all 14 kinds are handled in the template emission logic and no default/fallback branch exists
