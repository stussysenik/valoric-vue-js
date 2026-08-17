# Tasks: emitter-vue

## 1. SFC scaffold

- [ ] 1.1 Implement `emitVue(app): string | Refusal` — main entry, returns complete SFC or Refusal
- [ ] 1.2 Implement template section generator from IR tree
- [ ] 1.3 Implement script setup section with typed props
- [ ] 1.4 Implement style scoped section from parametric fields

## 2. Node mapping

- [ ] 2.1 Define `nodeToTemplate(node): string` — exhaustive NodeKind → template mapping
- [ ] 2.2 text → `<p>`, button → `<button>`, input → `<input>`, image → `<img>`, link → `<a>`
- [ ] 2.3 container → `<div>` with slot, grid → `<div>` with grid class, stack → `<div>` with flex class
- [ ] 2.4 form → `<form>` with `@submit`, list → `<ul>`/`<li>` with `v-for`
- [ ] 2.5 card → `<article>`, section → `<section>`, icon → `<svg>` or `<span>`

## 3. Props generation

- [ ] 3.1 Implement `emitProps(app): string` — derive variable fields into `defineProps<{...}>()`
- [ ] 3.2 Map FieldValue types to TS types: number → number, string → string, boolean → boolean
- [ ] 3.3 Static fields (x, y, w, h, tag) excluded from props

## 4. Style generation

- [ ] 4.1 Implement `emitStyles(app): string` — scoped CSS from spatial fields
- [ ] 4.2 Use CSS custom properties for all values (var(--token-name))
- [ ] 4.3 Grid container layout for spatial nodes
- [ ] 4.4 No raw hex/px literals in output — gate greps for `#` and `px` in style output

## 5. Verification

- [ ] 5.1 emitVue output parses with @vue/compiler-sfc (no errors)
- [ ] 5.2 Determinism: same IR → byte-identical SFC
- [ ] 5.3 Invalid IR returns Refusal, no partial output
- [ ] 5.4 All NodeKind values have a template mapping (exhaustive match)
- [ ] 5.5 Props interface is complete and correctly typed
