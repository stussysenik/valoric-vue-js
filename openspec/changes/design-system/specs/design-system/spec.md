# design-system Specification

## Purpose
Closed token set + Vue primitives. The contract between kernel and emitter.

## Requirements

### Requirement: Token registry is closed and exhaustive

The token set SHALL be closed. Adding a token SHALL be a spec decision. Each token has: name (kebab-case), value (number or hex), category (color, space, type, radius, shadow). The IR references tokens by name, never by raw value.

#### Scenario: Token reference by name
- **GIVEN** a node with a color property
- **WHEN** inspecting the IR
- **THEN** the value is a token name like `accent-500`, never a hex like `#3b82f6`

#### Scenario: Unknown token is refused
- **GIVEN** a token name not in the registry
- **WHEN** resolving it
- **THEN** a Refusal names the unknown token and lists valid names in that category

### Requirement: Scales are fixed

The spacing scale SHALL be: xs(4), sm(8), md(16), lg(24), xl(40), 2xl(64). The type scale SHALL be: xs(12), sm(14), base(16), lg(18), xl(20), 2xl(24), 3xl(30). Radius SHALL be: none(0), sm(4), md(8), lg(12), full(9999). Shadow SHALL be: none, sm, md, lg.

#### Scenario: Spacing value correct
- [GIVEN] token `space-md`
- [WHEN] resolving it
- [THEN] the value is 16

### Requirement: Vue primitives map to kernel nodes

Each Vue primitive SHALL map to exactly one kernel node kind. `Box` → container node, `Text` → text node, `Button` → button node. The emitter uses the token values to style them.

#### Scenario: Primitive-to-node mapping exists
- [GIVEN] the primitive set
- [WHEN] the emitter renders a node
- [THEN] it selects the matching primitive component

### Requirement: Theme resolves via CSS custom properties

Light and dark themes SHALL be implemented as CSS custom properties. Token values resolve to `var(--token-name)` at emit time. The theme is switched by changing a `data-theme` attribute on the root element.

#### Scenario: Token resolves to CSS variable
- [GIVEN] token `bg` in light theme
- [WHEN] the emitter produces CSS
- [THEN] the value is `var(--bg)`, not a hardcoded hex
