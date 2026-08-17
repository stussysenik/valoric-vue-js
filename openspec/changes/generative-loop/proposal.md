# Proposal: generative-loop — the AI proposal engine

> Depends on: **kernel** (built), **emitter-vue** (built).

## Why

The product needs to generate Vue components from natural language. This is the "act zero" revenue surface: user describes what they want, the system produces a Vue component. The generative loop is where AI touches the product.

The fence is already designed: a provider returns **bytes** (IR), never an App. Those bytes face the same gates as bytes typed by a human. Generation proposes, the grammar disposes. A provider cannot widen the algebra, suppress a refusal, or make an invalid document valid.

## What Changes

- **Two call shapes** — `create(prompt) → bytes` (text → component) and `repair(bytes, refusal) → bytes` (existing proposal, fixed).
- **Provider seam** — Closed `ProviderKind` enum (Anthropic, OpenAI, BYOK, Managed). Adding a provider is one enum branch.
- **Loop policy** — Extracted pure step function: max 2 attempts, stop on identical bytes, accumulate refusal trail. Sync and async drivers share it.
- **Refusal handling** — Network error, timeout, malformed response, quota exhaustion all become Refusals. No thrown exceptions.
- **BYOK first** — User provides their own API key. Session state, never document state. The key never enters a serialized document, ledger event, or log line.

## Capabilities

- `generative.create(prompt)` — prompt → IR bytes (or Refusal)
- `generative.repair(bytes, refusal)` — bytes × refusal → IR bytes (or Refusal)
- `generative.providers` — closed registry of available providers

## Non-goals

- Streaming token-by-token UI — v0 is one-shot in, one component out.
- Multi-turn conversation — the agent change owns that.
- Provider routing/fallback — one pinned provider per session in v0.
- Chrome/GUI evidence — gates run against recorded fixtures, never the live network.
