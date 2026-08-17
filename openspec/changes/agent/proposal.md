# Proposal: agent — the AI agent surface

> Depends on: **kernel** (built), **generative-loop** (built), **emitter-vue** (built).

## Why

Act two: the agent IDE surface. Beyond one-shot generation, users need an agent that can iterate on components, answer Vue-specific questions, and manage the full component lifecycle. This is the "Vue.js specialist" kernel made conversational.

The agent is not a chatbot — it's a tool-using system grounded in the Valoric IR. Every agent action maps to a named command in the registry. The agent reads and writes through the same ledger as a human. No second write path.

## What Changes

- **Agent loop** — Receives intent, plans a sequence of kernel commands, executes through the same `applyOp` path, observes results.
- **Tool registry** — Closed set of tools the agent can invoke: `generate`, `edit`, `emit`, `validate`, `search-corpus`, `deploy`. Each tool maps to a kernel capability.
- **Context window** — The agent sees the current IR state, the ledger history, and the closed lexicon. It does NOT see raw source code — it reasons over the IR.
- **Hybrid provider** — BYOK for individuals (their key, their cost), managed provider for teams (Valoric-hosted, billed per-token). Provider selection is session config.
- **Streaming responses** — Agent responses stream token-by-token. Each completed tool call emits a ledger event.

## Capabilities

- `agent.send(message)` — send a message to the agent, returns a stream of events
- `agent.tools` — closed registry of available tools
- `agent.history` — conversation history (session state, not document state)

## Non-goals

- Multi-agent orchestration — v0 is single-agent.
- Code editing in a text editor — the agent edits the IR, not source files.
- Browser automation — agent never drives Chrome DevTools.
- Plugin system — closed tool registry, no user-defined tools in v0.
