# generative-loop Specification

## Purpose
The AI proposal engine: generates Vue components from natural language, bounded by the grammar.

## Requirements

### Requirement: Two call shapes, one byte interface

The loop SHALL expose exactly two entry points. `create` takes a prompt and returns IR bytes. `repair` takes bytes plus a refusal and returns bytes. Neither SHALL return a parsed App or kernel type. The judge stays the parser.

#### Scenario: create returns bytes
- **GIVEN** a prompt string
- **WHEN** create is invoked against a recorded provider fixture
- **THEN** the return type is a string of IR bytes and the caller must submit it to the parser

#### Scenario: repair signature unchanged
- **GIVEN** the existing repair typedef
- **WHEN** a provider is invoked with bytes and a refusal
- **THEN** it compiles against the unmodified signature

### Requirement: Provider is a closed registry entry

A provider SHALL be named by a closed `ProviderKind` enum plus a record carrying endpoint, model id, and request limits. Adding a provider SHALL be one enum branch; the compiler SHALL enumerate every call site that must handle it.

#### Scenario: New provider is one branch
- **GIVEN** a dummy ProviderKind branch added
- **WHEN** the package is compiled
- **THEN** compilation fails only at switch sites that must handle it, and no call site names a provider by string

### Requirement: Loop policy is a pure step function

The attempt count, identical-bytes stop, and trail accumulation SHALL be extracted into a pure step function holding no I/O. A sync driver and an async driver SHALL both run that same step function. The bound SHALL exist in exactly one place.

#### Scenario: Refactor is behavior-preserving
- **GIVEN** the extracted step function and the sync driver
- **WHEN** the loop runs
- **THEN** refusal trails match byte-for-byte with the original implementation

#### Scenario: Async driver honors same bound
- **GIVEN** the async driver against a fixture returning invalid bytes
- **WHEN** driven to exhaustion
- **THEN** exactly two provider invocations occur and the trail matches byte-for-byte

### Requirement: Failure is a refusal, never an exception

Network error, timeout, malformed response, and quota exhaustion SHALL each become a Refusal. No provider condition SHALL propagate as a thrown exception. At most two provider calls SHALL occur per parse, and an identical proposal spends nothing further.

#### Scenario: Timeout becomes a refusal
- **GIVEN** a fixture simulating a timeout
- **WHEN** the loop runs
- **THEN** the caller receives a Refusal naming gate and path, no exception escapes

#### Scenario: Identical proposal stops the loop
- **GIVEN** a fixture returning bytes identical to input
- **WHEN** the loop runs
- **THEN** it stops after that proposal and makes no further provider call

### Requirement: Provider key never leaves session state

The API key SHALL be session state, never document state. It SHALL NOT appear in a serialized document, a ledger event, a refusal message, or a log line. The gate SHALL mechanically grep those artifacts for the key's value and fail if found.

#### Scenario: Key leak fails the gate
- **GIVEN** a session configured with a provider key
- **WHEN** the gate greps a serialized document and log for the key's value
- **THEN** zero occurrences are found, and an injected occurrence fails the gate

### Requirement: Gates never touch the network

Every gate leg SHALL run against a recorded-transcript provider fixture. A single opt-in script MAY exercise the live provider; it SHALL require the key in the environment and SHALL NOT be part of the standard test suite.

#### Scenario: Gate passes with no network
- **GIVEN** no network interface and no provider key
- **WHEN** the test suite runs
- **THEN** every leg passes against recorded fixtures

### Requirement: A generated proposal is indistinguishable from a human one

Bytes accepted from a provider SHALL reach the ledger only as Op values through applyOp. The loop SHALL NOT emit raw AST or code strings, and SHALL NOT hold a second write path.

#### Scenario: Same write path
- **GIVEN** an accepted AI proposal
- **WHEN** it is committed
- **THEN** it travels through applyOp and no other ledger-writing symbol is referenced
