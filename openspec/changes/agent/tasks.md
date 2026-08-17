# Tasks: agent

## 1. Agent loop

- [ ] 1.1 Implement `agent.send(message): Stream<Event>` — main entry
- [ ] 1.2 Agent receives intent, plans tool calls, executes through kernel
- [ ] 1.3 Each tool call produces ledger events
- [ ] 1.4 Streaming response: tokens + tool call results interleaved

## 2. Tool registry

- [ ] 2.1 Define `ToolName` enum: generate, edit, emit, validate, search-corpus, deploy
- [ ] 2.2 Implement exhaustive dispatch (no default branch)
- [ ] 2.3 Each tool maps to a kernel capability
- [ ] 2.4 Unknown tool → Refusal with valid tool list

## 3. Context assembly

- [ ] 3.1 Build agent context: current IR + ledger history + lexicon
- [ ] 3.2 Context NEVER includes raw .vue source
- [ ] 3.3 Context window bounded (token limit, trim oldest first)

## 4. Provider config

- [ ] 4.1 Session config: provider kind (BYOK | Managed), key reference, model
- [ ] 4.2 BYOK: use user's key, no usage billing
- [ ] 4.3 Managed: use Valoric key, report usage to billing
- [ ] 4.4 Key safety: never in document state, never in logs (gate greps)

## 5. Verification

- [ ] 5.1 Agent edit produces ledger event through applyOp
- [ ] 5.2 No direct state mutation outside applyOp (grep gate)
- [ ] 5.3 Unknown tool returns Refusal
- [ ] 5.4 Agent context contains IR, not source
- [ ] 5.5 BYOK session uses user key; managed session reports usage
- [ ] 5.6 Tool dispatch is exhaustive (compile-time)
