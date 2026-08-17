# Tasks: emitter-vue

## 1. Package setup

- [ ] 1.1 Confirm `@valoric/kernel` workspace dependency resolves (already in package.json)
- [ ] 1.2 Create `src/index.ts` barrel re-exporting `emitVue`, `emitTemplate`, `emitScript`, `emitStyle`
- [ ] 1.3 Import kernel types: `App`, `Node`, `NodeKind`, `FieldValue`, `Refusal`, `REQUIRED_FIELDS`, `SPATIAL_FIELDS`, `validate`

## 2. SFC scaffold

- [ ] 2.1 Implement `emitVue(app: App): string | Refusal` — calls `validate(app)` first, returns Refusal on failure, otherwise concatenates template + script + style
- [ ] 2.2 Implement section delimiters: `<template>\n...\n</template>`, `<script setup lang="ts">\n...\n</script>`, `<style scoped>\n...\n</style>`

## 3. Template generation

- [ ] 3.1 Build a `Map<string, Node>` lookup from `app.children` for O(1) node access by id
- [ ] 3.2 Find the root node (the one not referenced by any other node's `children`)
- [ ] 3.3 Implement recursive `emitNode(node, nodeById): string` that renders the node and its children
- [ ] 3.4 Implement element selection from `tag` field — the literal HTML element is `node.fields.tag`
- [ ] 3.5 Implement NodeKind-driven behavioral annotations:
  - `button` → `@click="onClick_${id}"`
  - `link` → `:href` binding
  - `form` → `@submit.prevent="onSubmit_${id}"`
  - `list` → `v-for` over children
  - `input` → `v-model`
  - `grid` → `display: grid` class/inline style on container
  - `stack` → `display: flex` class/inline style on container
- [ ] 3.6 Ensure exhaustive NodeKind handling — no default branch, every kind has explicit mapping

## 4. Script generation

- [ ] 4.1 Collect all non-structural fields across all nodes (exclude `tag` and SPATIAL_FIELDS)
- [ ] 4.2 Generate prop names as `${nodeId}_${fieldName}` (e.g., `hero_text` for node `hero-text` field `text`)
- [ ] 4.3 Map `FieldValue` types to TypeScript: `string` → `string`, `number` → `number`, `boolean` → `boolean`, `null` → `null`
- [ ] 4.4 Emit `defineProps<{ [propName]: TsType }>()` declaration
- [ ] 4.5 Emit handler stubs for interactive nodes (button, form, link) as `const onXxx = () => {}`

## 5. Style generation

- [ ] 5.1 Emit scoped styles for spatial fields using CSS custom properties: `--x`, `--y`, `--w`, `--h`
- [ ] 5.2 Grid container styles for nodes of kind `grid`
- [ ] 5.3 Flex container styles for nodes of kind `stack`
- [ ] 5.4 Gate: grep test output for `#` and `px` — assert zero matches in style section

## 6. Verification

- [ ] 6.1 Round-trip test: all 5 corpus fixtures → `emitVue` → assert all three sections present
- [ ] 6.2 Determinism test: `emitVue(fixture) === emitVue(fixture)` for all corpus fixtures
- [ ] 6.3 Refusal test: malformed app (missing field, cyclic graph, unknown kind) → returns Refusal
- [ ] 6.4 Props test: assert `defineProps` contains expected prop names and excludes structural fields
- [ ] 6.5 Element test: `text` node with `tag: 'h1'` renders as `<h1>` not `<p>`
- [ ] 6.6 Exhaustiveness test: count NodeKind members (14) matches handled cases in emitNode
- [ ] 6.7 Typecheck clean: `tsc --noEmit` passes
- [ ] 6.8 Tests pass: `vitest run` passes
