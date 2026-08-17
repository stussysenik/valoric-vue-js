# kernel Specification

## Purpose
The Vue-specialized kernel: IR, ledger, grammar, and ops. The foundation every other package builds on.

## Requirements

### Requirement: IR is a closed algebraic type

The IR SHALL be a closed set of node kinds encoded as a discriminated union. Adding a node kind SHALL require adding one enum branch plus updating the exhaustive match in every projection. No node kind SHALL be representable as a string.

#### Scenario: Unknown node kind is unrepresentable
- **GIVEN** a node kind not in the closed set
- **WHEN** constructing a node
- **THEN** the type system refuses compilation and no string-based fallback exists

#### Scenario: Exhaustive match gates new kinds
- **GIVEN** a new node kind added to the enum
- **WHEN** the kernel is compiled
- **THEN** compilation fails at every match site that must handle it, and no default branch exists

### Requirement: State is a pure fold of the ledger

`state = fold(ledger)` SHALL be the single definition of state. No state SHALL exist outside the fold of ops. The fold SHALL be deterministic: the same ops in the same order SHALL always produce the same state.

#### Scenario: Fold is deterministic
- **GIVEN** a fixed array of ops
- **WHEN** fold is called twice
- **THEN** the results are byte-identical

#### Scenario: Empty ledger yields empty app
- **GIVEN** an empty ops array
- **WHEN** fold is called
- **THEN** the result is a valid empty App with version and empty children

### Requirement: applyOp is total over valid ops

`applyOp(state, op)` SHALL never throw for a valid op. A valid op against an invalid state SHALL be impossible by construction (the grammar gates before apply). applyOp SHALL return a new state, never mutate in place.

#### Scenario: applyOp is immutable
- **GIVEN** a valid app and a valid op
- **WHEN** applyOp is called
- **THEN** the original app is unchanged and a new app is returned

#### Scenario: Out-of-domain value is refused
- **GIVEN** an op setting a field outside its declared domain
- **WHEN** applyOp is called
- **THEN** a Refusal is returned naming the field and the violation, and no state changes

### Requirement: Serialization is canonical and round-trippable

`serialize(app)` SHALL produce deterministic, canonical bytes. `parse(bytes)` SHALL be its inverse. Round-tripping SHALL be lossless: `parse(serialize(app))` SHALL equal `app`.

#### Scenario: Round-trip is lossless
- **GIVEN** any valid app
- **WHEN** serialized then parsed
- **THEN** the result is structurally equal to the original

#### Scenario: Serialization is canonical
- **GIVEN** the same app serialized twice
- **WHEN** comparing the outputs
- **THEN** the bytes are identical (no key-order variance, no whitespace variance)

### Requirement: Grammar validates structure and domain

The grammar SHALL enforce: (1) every node kind is known, (2) required fields present, (3) field values within domain, (4) graph is connected (no orphaned nodes), (5) version field present. A document failing any check produces a `Refusal` naming the rule and path.

#### Scenario: Missing required field
- **GIVEN** a node missing its `tag` field
- **WHEN** the grammar validates
- **THEN** a Refusal names the path, the field, and the rule `required-field`

#### Scenario: Orphaned node refused
- **GIVEN** a node whose parent id does not exist
- **WHEN** the grammar validates
- **THEN** a Refusal names the orphaned path and rule `connected-graph`

### Requirement: Lexicon is closed

The kernel SHALL expose a closed set of ~100 words covering node kinds, field names, actions, and refusal rules. A new word SHALL enter the lexicon by spec decision, never per feature. The acceptance test is the sgrep: a bare-word query returns exactly the concept and all uses.

#### Scenario: New word requires spec decision
- **GIVEN** a proposed new field name not in the lexicon
- **WHEN** a developer attempts to use it in code
- **THEN** the spec gate greps for existing usage and fails if the word collides or is novel without a spec entry
