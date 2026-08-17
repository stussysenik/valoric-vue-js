# Proposal: kernel — the Vue-specialized core

> Foundation change. No dependencies. Every other change depends on this.

## Why

Valoric needs a tiny kernel specialized for Vue.js. Not a generic multi-target compiler — a Vue-first core that models components as a typed IR, tracks every mutation as a ledger event, and folds events into state.

The kernel is the product. Everything else is a capability loaded on top of it. The kernel must be small enough to fit in one mind (~100 word lexicon), so richness comes from composition, not from widening primitives.

## What Changes

- **IR (Intermediate Representation)** — A typed document model for Vue components. Nodes: `root`, `section`, `text`, `button`, `input`, `image`, `list`, `card`, `link`, `icon`, `form`, `container`, `grid`, `stack`. Every node carries a closed set of parametric fields (tag, x, y, w, h, text, href, src, variant, size).
- **Ledger** — Event sourcing. Every mutation is an `Op` (mark_open, set, mark_close). `state = fold(ledger)`. Append-only, canonical byte-stable serialization.
- **Grammar** — Closed algebraic validation. A document is valid iff every node kind is known, every field is in domain, and the graph is connected. Invalid documents are unrepresentable.
- **Ops** — The single write path. `applyOp(state, op)` is the only way to mutate. No node writes directly.
- **Corpus** — Structural archetypes for common Vue component patterns (hero, feature grid, pricing, cta, footer). Distilled from observable convention, never from competitor templates.

## Capabilities

- `kernel.parse(bytes)` — bytes → `App | Refusal`
- `kernel.validate(app)` — app → `null | Refusal`
- `kernel.fold(ops)` — ops → `App` (pure, deterministic)
- `kernel.applyOp(app, op)` — app × op → `App` (pure, total)
- `kernel.serialize(app)` — app → canonical bytes
- `kernel.render(app)` — app → IR tree for projection

## Non-goals

- Multi-target emission (React, Svelte) — future rows, not this kernel.
- Server-side rendering — deploy owns that.
- Rich text editing — the IR models text nodes, not a text editor.
- Animation system — morph/clock own that.
- Persistence layer — the ledger is in-memory; ship owns storage.

## Open questions

1. **Vue version target.** Vue 3.5+ with Composition API. Reactive `ref`/`reactive` at the kernel boundary only — the IR itself is plain data. (confidence: 0.9)
2. **Binary vs JSON serialization.** JSON for v0 (human-diffable, debuggable), canonical v1 when ledger format becomes a revenue contract. (confidence: 0.85)
