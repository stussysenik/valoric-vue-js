# CLAUDE.md — Valoric for Vue.js

## The Kernel is the Product

Valoric is a Vue-specialized generative component OS. The kernel is tiny (~100 word lexicon). Richness comes from composition, never from widening primitives.

**Chargeable from day one.** Revenue seams (billing, seats, usage) are designed in, never retrofitted.

## Compiler Law

Valoric transforms intent into running Vue components through a typed IR. The grammar chooses widgets. Generation proposes, the grammar disposes. A failed generation cannot exist and cannot be billed.

## Parametric Law

Every property is a named parameter: one row of `(name, type, domain, value)` on a node. The visual state of a component is exactly the vector of those values. Nothing else is state.

## Principles

- **Vue.js is the specialist.** Vue 3 SFC output is first-class. No JSX, no render functions.
- **Hybrid AI.** BYOK for individuals, managed provider for teams.
- **Seat + usage billing.** Monthly seats ($40-200/mo) + metered tokens.
- **Falsifiers, not reviewers.** Every change names its gate.
- **Closed algebra.** Invalid states are unrepresentable by construction.
- **Event sourcing.** `state = fold(ledger)`. Append-only, canonical serialization.

## Code Style

- Minimalist, essentialist. Every line earns its keep.
- No comments that argue or sell. Comments state mechanism and constraint.
- Short names: `txt`, `btn`, `lst`, `inc`, `cnt`. The kind tells you the type.
- PascalCase for types, lowercase for values/ids, UPPER for constants.
- Token scale for all values, never raw px/hex.

## Testing

- Every requirement has a GIVEN/WHEN/THEN scenario.
- Gates run against recorded fixtures, never the live network.
- Determinism: same input → byte-identical output.

## Boundaries

- **Always:** Run tests before commits, follow naming conventions, validate inputs.
- **Ask first:** Adding dependencies, changing CI config, widening the lexicon.
- **Never:** Commit secrets, edit vendor directories, remove failing tests, bypass the spec.
