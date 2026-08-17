# agent Specification

## Purpose
The AI agent surface: a Vue-specialist agent that reads and writes the IR through the same ledger as a human.

## Requirements

### Requirement: Agent actions map to named commands

Every agent action SHALL map to exactly one named command in the kernel registry. The agent SHALL NOT have a second write path. All mutations SHALL go through `applyOp`.

#### Scenario: Agent edit uses applyOp
- **GIVEN** an agent decides to change a text field
- **WHEN** the edit is executed
- **THEN** it produces an Op that passes through applyOp, identical to a human edit

#### Scenario: No direct state mutation
- **GIVEN** the agent codebase
- **WHEN** grepping for state mutation outside applyOp
- **THEN** zero occurrences exist (compile-time test proves no other write path)

### Requirement: Tool registry is closed

The agent SHALL expose a closed set of tools: `generate`, `edit`, `emit`, `validate`, `search-corpus`, `deploy`. Adding a tool SHALL be a spec decision requiring one enum branch and one handler.

#### Scenario: Unknown tool is refused
- **GIVEN** a tool name not in the registry
- **WHEN** the agent attempts to invoke it
- **THEN** a Refusal names the unknown tool and lists valid tools

#### Scenario: Tool dispatch is exhaustive
- **GIVEN** the tool enum
- **WHEN** the dispatch match is compiled
- **THEN** every tool has a handler and no default branch exists

### Requirement: Agent reasons over IR, not source

The agent's context SHALL include the current IR state and ledger history. It SHALL NOT include raw `.vue` source code. The agent proposes changes to the IR; the emitter produces source.

#### Scenario: Agent context contains IR
- **GIVEN** a running session with a valid app
- **WHEN** the agent receives a message
- **THEN** its context includes the IR tree, not SFC source

### Requirement: Provider is session config

The agent's AI provider SHALL be configured per-session. BYOK for individuals, managed for teams. The provider key SHALL follow the same safety rules as generative-loop (never in document state, never in logs).

#### Scenario: BYOK session uses user's key
- **GIVEN** a session configured with BYOK
- **WHEN** the agent sends a message
- **THEN** the request uses the user's API key

#### Scenario: Managed session uses Valoric's key
- **GIVEN** a Team session with managed AI
- **WHEN** the agent sends a message
- **THEN** the request uses the managed provider and reports usage for billing

### Requirement: Streaming emits ledger events

As the agent completes tool calls, each SHALL emit a ledger event visible in the history. The user sees the agent's work as a sequence of committed ops, not a black box.

#### Scenario: Tool call creates ledger event
- **GIVEN** an agent executes the `edit` tool
- **WHEN** the edit completes
- **THEN** a ledger event exists in the history with the agent as writer
