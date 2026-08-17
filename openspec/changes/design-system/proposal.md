# Proposal: design-system — closed token set + Vue primitives

> Depends on: **kernel** (built), **emitter-vue** (built).

## Why

The design system is the contract between the kernel and the emitter. It defines the closed set of tokens (color, space, type, radius, shadow) that every component uses. No raw values — everything is parametric, everything is token-referenced.

This is what makes generated components look intentional. The grammar constrains structure; the design system constrains style. Together, they make the output design-consistent by construction.

## What Changes

- **Token registry** — Closed set of design tokens organized by category. Each token has a name, value, and category. Tokens are referenced by name in the IR, never by raw value.
- **Color scale** — Semantic tokens: `bg`, `fg`, `border`, `accent`, `muted`. Each maps to a scale (50-900).
- **Spacing scale** — 4px base: `xs` (4), `sm` (8), `md` (16), `lg` (24), `xl` (40), `2xl` (64).
- **Type scale** — `xs`, `sm`, `base`, `lg`, `xl`, `2xl`, `3xl` with line-height and weight.
- **Radius** — `none`, `sm`, `md`, `lg`, `full`.
- **Shadow** — `none`, `sm`, `md`, `lg`.
- **Vue primitives** — Reusable Vue 3 components: `Box`, `Stack`, `Text`, `Button`, `Input`, `Card`. Each maps to a kernel node kind.
- **Theme** — Light/dark via CSS custom properties. Tokens resolve to custom properties at emit time.

## Capabilities

- `design.tokens` — full token registry (read-only)
- `design.resolve(tokenName)` — resolve a token to its value
- `design.primitives` — Vue primitive components
- `design.theme` — current theme (light/dark)

## Non-goals

- Custom tokens per project — v0 is global token set.
- Figma sync — wave 2.
- Animation tokens — wave 2.
- Token Studio integration — wave 2.
