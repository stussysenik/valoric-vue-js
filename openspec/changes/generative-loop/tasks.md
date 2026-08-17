# Tasks: generative-loop

## 1. Provider seam

- [ ] 1.1 Define `ProviderKind` enum: Anthropic, OpenAI, BYOK, Managed
- [ ] 1.2 Define `ProviderConfig` record: endpoint, modelId, maxTokens, timeoutMs
- [ ] 1.3 Implement provider registry with exhaustive dispatch

## 2. Create call shape

- [ ] 2.1 Implement `create(prompt: string): string | Refusal` — prompt → IR bytes
- [ ] 2.2 Implement prompt template: inject lexicon, corpus examples, target format
- [ ] 2.3 create returns bytes string, never parsed App

## 3. Repair call shape

- [ ] 3.1 Implement `repair(bytes: string, refusal: Refusal): string | Refusal`
- [ ] 3.2 Repair includes refusal context in the prompt so the provider can fix
- [ ] 3.3 Repair signature: `(bytes, refusal) → bytes`

## 4. Loop policy

- [ ] 4.1 Extract pure step function: `step(state, proposal) → state` — attempt count, identical-bytes stop, trail accumulation
- [ ] 4.2 Sync driver runs the step function
- [ ] 4.3 Async driver runs the same step function
- [ ] 4.4 Max 2 attempts per parse, hard bound in exactly one place

## 5. Refusal handling

- [ ] 5.1 Network error → Refusal with rule `provider-network`
- [ ] 5.2 Timeout → Refusal with rule `provider-timeout`
- [ ] 5.3 Malformed response → Refusal with rule `provider-malformed`
- [ ] 5.4 Quota exhaustion → Refusal with rule `provider-quota`
- [ ] 5.5 No thrown exceptions from provider layer

## 6. Key safety

- [ ] 6.1 Provider key stored in session state only (in-memory, not serialized)
- [ ] 6.2 Gate: grep serialized IR, ledger, and logs for key value → zero matches
- [ ] 6.3 Key never appears in refusal messages or error logs

## 7. Verification

- [ ] 7.1 create returns bytes against recorded fixture
- [ ] 7.2 repair fixes a known-invalid input
- [ ] 7.3 Loop stops after 2 attempts on persistent failure
- [ ] 7.4 Identical proposal stops early (no second call)
- [ ] 7.5 All failure modes produce Refusal, not throw
- [ ] 7.6 Gate passes with no network
- [ ] 7.7 Key leak gate rejects injected key in output
