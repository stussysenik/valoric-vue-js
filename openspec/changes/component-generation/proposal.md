# Proposal: component-generation — prompt → Vue component

> The core "wow" moment. Depends on: kernel, generative-loop, emitter-vue, editorial-pages.

## Why

This is the product. The user describes a Vue component in plain language, and the system emits a valid, styled, accessible Vue 3 SFC. This is what individuals pay for (BYOK) and what teams buy seats to access (managed). Every other feature is secondary to "type words, get a Vue component."

The generative-loop proposes IR bytes; the emitter compiles to SFC; the user sees a live preview. This is the tightest possible feedback loop.

## What Changes

- **Prompt → IR** — Natural language goes through generative-loop to produce IR bytes.
- **IR → SFC** — emitter-vue compiles IR to a valid `.vue` file.
- **Live preview** — The emitted SFC renders in real-time as the user iterates.
- **Variant system** — User can request "make it more minimal" / "add dark mode" / "bigger typography" as refinement prompts.
- **Component gallery** — Previously generated components are accessible for re-use and iteration.

## Capabilities

- `generate(prompt, options?)` — prompt string → `{ sfc: string, ir: App, preview: Url }`
- `refine(componentId, instruction)` — existing component + natural language refinement → new SFC
- `variants(componentId)` — produces stylistic alternatives of an existing component

## Non-goals

- Multi-file generation — one component per prompt.
- Composing sections from components — that's section-composition.
- Backend/API generation — Vue only.
- Figma import — future row.

## Decision dependencies

- Consumes `generative-loop.create` for IR generation.
- Consumes `emitter-vue.emitVue` for SFC compilation.
- Consumes `editorial-pages` first-run surface as the entry point.
- `component-registry` change stores generated components for reuse.

## Falsifier

The generation is falsified if: (1) the emitted SFC fails `@vue/compiler-sfc` parse, (2) the IR fails kernel grammar validation, or (3) the user's prompt produces a component that doesn't match the described intent (human judgment gate, not automated).
