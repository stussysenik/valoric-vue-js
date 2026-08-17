# Tasks: kernel

## 1. IR types

- [ ] 1.1 Define `NodeKind` enum: root, section, text, button, input, image, list, card, link, icon, form, container, grid, stack
- [ ] 1.2 Define `Node` type: `{ id: string, kind: NodeKind, fields: Record<string, FieldValue> }`
- [ ] 1.3 Define `App` type: `{ version: { major, minor, patch }, children: Node[] }`
- [ ] 1.4 Define field domains: `FieldValue = number | string | boolean | null`
- [ ] 1.5 Define required fields per node kind (tag, x, y, w, h for spatial; text for text; href for link; src for image)

## 2. Ledger & ops

- [ ] 2.1 Define `OpKind` enum: mark_open, set, mark_close
- [ ] 2.2 Define `Op` type: `{ kind: OpKind, path: string, fields?: Record<string, FieldValue> }`
- [ ] 2.3 Implement `fold(ops: Op[]): App` — pure, deterministic
- [ ] 2.4 Implement `applyOp(app: App, op: Op): App | Refusal` — total, immutable

## 3. Grammar

- [ ] 3.1 Implement `validate(app: App): Refusal | null` — structure + domain + connectivity
- [ ] 3.2 Define `Refusal` type: `{ rule: string, path: string, message: string }`
- [ ] 3.3 Implement `parse(bytes: string): App | Refusal` — deserialize + validate
- [ ] 3.4 Every refusal names rule + path, never free text

## 4. Serialization

- [ ] 4.1 Implement `serialize(app: App): string` — canonical JSON (sorted keys, no whitespace variance)
- [ ] 4.2 Round-trip test: `parse(serialize(app))` equals `app` for all fixtures
- [ ] 4.3 Determinism test: `serialize(app)` is byte-identical across runs

## 5. Corpus

- [ ] 5.1 Define `corpus` fixture set: hero, feature-grid, pricing, cta, footer
- [ ] 5.2 Each corpus entry is a valid App with provenance comment
- [ ] 5.3 Corpus entries use only the closed lexicon

## 6. Verification

- [ ] 6.1 `fold([])` yields empty valid app
- [ ] 6.2 `applyOp` is immutable (original unchanged)
- [ ] 6.3 Invalid op returns Refusal, no throw
- [ ] 6.4 Round-trip lossless for all corpus fixtures
- [ ] 6.5 Orphaned node refused with `connected-graph` rule
- [ ] 6.6 Exhaustive match: adding a NodeKind breaks compilation at all match sites
