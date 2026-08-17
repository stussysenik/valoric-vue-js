# AGENTS.md — Valoric for Vue.js

## Boot Sequence

1. This file — `AGENTS.md`
2. `CLAUDE.md` — working law
3. `openspec/config.yaml` — spec context
4. `openspec/changes/<name>/` — the change being implemented

## Repository Structure

Turborepo with pnpm workspaces.

```
valoric-vue-js/
├── packages/
│   ├── kernel/          # IR, ledger, grammar, ops
│   ├── emitter-vue/     # Vue 3 SFC compilation target
│   ├── generative-loop/ # AI proposal engine
│   ├── design-system/   # Closed token set + Vue primitives
│   ├── agent-sdk/       # Agent seam (BYOK + managed)
│   └── shared/          # Types, utils
├── apps/
│   ├── web/             # Generative builder surface
│   └── docs/            # Specs, docs, marketing
├── openspec/
│   ├── config.yaml      # Spec registry config
│   ├── changes/         # Live changes (proposal + spec + tasks)
│   └── specs/           # Living specs
├── turbo.json           # Turborepo pipeline
├── pnpm-workspace.yaml  # Workspace definition
└── package.json         # Root package
```

## Package Dependencies

```
shared ← kernel ← emitter-vue ← generative-loop ← agent-sdk
                              ← b2b-foundation ← billing
```

No circular dependencies. `shared` and `kernel` are leaf packages.

## Git Discipline

- Conventional commits enforced by commitlint + commitizen.
- Semantic release on `main`: version bumps from commit messages.
- One closed slice, one commit. In-flight churn never committed.
- Commit message format: `type(scope): description` (feat, fix, spec, docs, refactor, test).

## Spec-Driven Workflow

Every non-trivial change opens an OpenSpec change before code. Three roles:
- **Teacher**: brainstorm → converge → write ONE change (proposal + spec + tasks). Zero code.
- **Student**: implement exactly one approved change, task by task.
- **Scholar**: study literature → write READINGS entries. No opinions without a source.

## Gates

Every change names its falsifier. No prose as proof. Gates run against recorded fixtures, never the live network.
