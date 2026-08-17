# valoric-vue-js

Valoric — the Vue.js specialist kernel. A generative component OS for B2B teams.

**The kernel is the product.** Every package is a loadable capability. Nothing ships that doesn't earn its keep.

## Turborepo

| Package | Role |
|---|---|
| `@valoric/kernel` | IR, ledger, grammar, ops — the tiny Vue-specialized core |
| `@valoric/emitter-vue` | Vue 3 compilation target (SFC output) |
| `@valoric/generative-loop` | AI proposal loop (create → gate → repair) |
| `@valoric/design-system` | Closed token set + Vue primitives |
| `@valoric/agent-sdk` | Agent seam (BYOK + managed provider) |
| `@valoric/shared` | Types, utils shared across packages |

| App | Role |
|---|---|
| `web` | The generative builder surface (Vue 3 + Vite) |
| `docs` | Specs, docs, marketing |

## Verify

```bash
pnpm install
pnpm build
pnpm test
```

## Specs

Every change is an OpenSpec change under `openspec/changes/`. Implementation without a spec is rework.
