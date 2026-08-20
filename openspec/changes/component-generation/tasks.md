# Tasks: component-generation

## 1. Generate function

- [ ] 1.1 Implement `generate(prompt, options?)` — calls `generative-loop.create`
- [ ] 1.2 Validate prompt non-empty before provider call
- [ ] 1.3 Wire provider from options or session config (BYOK/managed)
- [ ] 1.4 Set 30-second timeout on generation
- [ ] 1.5 Return type: `{ sfc: string, ir: App, preview: string }` or `Refusal`

## 2. SFC compilation

- [ ] 2.1 Call `emitVue` on generated IR bytes
- [ ] 2.2 Verify output has all three SFC sections
- [ ] 2.3 Validate output with `@vue/compiler-sfc` parse
- [ ] 2.4 Ensure no raw hex colors in style output
- [ ] 2.5 Map refusal from emit path to user-facing error

## 3. Live preview

- [ ] 3.1 Build preview component that subscribes to generation results
- [ ] 3.2 Render SFC in sandboxed iframe via srcdoc
- [ ] 3.3 Update preview within 500ms of new result
- [ ] 3.4 Retain previous valid component on error
- [ ] 3.5 Show refusal message in error state overlay

## 4. Refinement

- [ ] 4.1 Implement `refine(componentId, instruction)` 
- [ ] 4.2 Fetch existing component IR from registry/ledger
- [ ] 4.3 Build refinement prompt from (current IR, instruction)
- [ ] 4.4 Generate new IR via generative-loop
- [ ] 4.5 Preserve original component unchanged (new IR document)
- [ ] 4.6 Validate refined IR before returning

## 5. Variants

- [ ] 5.1 Implement `variants(componentId)` — produces stylistic alternatives
- [ ] 5.2 Generate at least 2 distinct variants
- [ ] 5.3 Each variant is valid IR (passes `kernel.validate`)
- [ ] 5.4 Variants are non-identical (byte-different serialized IR)
- [ ] 5.5 User can select a variant to replace or add to gallery

## 6. Accessibility baseline

- [ ] 6.1 All generated buttons have visible text or aria-label
- [ ] 6.2 All generated images have alt attribute
- [ ] 6.3 Color tokens meet WCAG AA contrast (guaranteed by design-system)
- [ ] 6.4 Semantic HTML elements used (button, a, nav, header, footer)

## 7. Verification

- [ ] 7.1 Gate: prompt → valid SFC in <60 seconds
- [ ] 7.2 Gate: SFC renders in browser without errors
- [ ] 7.3 Gate: refinement produces valid modified component
- [ ] 7.4 Gate: variants are distinct and valid
- [ ] 7.5 Falsifier: user goes from "need component" to "have .vue file" in <60s
