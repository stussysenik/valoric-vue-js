# section-composition Specification

## Purpose
Compose generated components into full page sections. The B2B bridge: individuals make components, teams assemble pages. Sections are the shared unit of work that justifies team seats.

## Dependency Boundary

`@valoric/section-composition` imports from:
- `@valoric/kernel`: `App`, `Node`, `NodeKind`, `Refusal`, `applyOp`, `validate`
- `@valoric/component-generation`: `generate`, `refine`, `variants`
- `@valoric/workspace`: workspace types, member roles
- `@valoric/design-system`: tokens for section-level styling

Does NOT import: `billing`, `marketplace`. Section composition is available on Pro and Team tiers.

## Requirements

### Requirement: Section is a composable unit

A section SHALL be an ordered list of component references. A section SHALL have: id, name, componentIds[], layout (vertical grid), metadata. Sections SHALL be valid IR documents with a `section` node as root.

#### Scenario: Section is valid IR
- **GIVEN** a section composed of 3 generated components
- **WHEN** validating the section IR
- **THEN** `kernel.validate` returns null (valid)

#### Scenario: Section preserves component order
- **GIVEN** components [hero, features, cta] composed in that order
- **WHEN** reading the section's component list
- **THEN** the order is hero → features → cta

#### Scenario: Empty section is refused
- **GIVEN** a composition call with zero components
- **WHEN** creating the section
- **THEN** a `Refusal` with rule `empty-section` is returned

### Requirement: Section templates provide structure

Pre-defined section templates SHALL provide structural scaffolding. Each template defines: slot count, slot names, default layout. Templates SHALL be a closed set.

#### Scenario: Template list is closed
- **GIVEN** the template registry
- **WHEN** querying available templates
- **THEN** exactly the following are returned: `landing-hero`, `feature-grid`, `pricing-table`, `cta-banner`, `footer-nav`, `content-section`

#### Scenario: Template defines slots
- **GIVEN** the `feature-grid` template
- **WHEN** inspecting its structure
- **THEN** it has a `headline` slot and a `features` slot accepting 2-6 items

#### Scenario: Filling a template produces valid section
- **GIVEN** the `pricing-table` template with 3 pricing tiers assigned
- **WHEN** composing the section
- **THEN** the result is a valid IR document with the pricing layout

### Requirement: Workspace sections are shared

Sections saved to a workspace SHALL be visible to all workspace members. Section-level permissions SHALL inherit from workspace role (owner/editor can edit, viewer can read).

#### Scenario: Section visible to all members
- **GIVEN** a workspace with 3 members and 1 saved section
- **WHEN** any member queries workspace sections
- **THEN** the section appears in all 3 member views

#### Scenario: Viewer cannot edit section
- **GIVEN** a user with viewer role and a workspace section
- **WHEN** attempting to modify the section
- **THEN** a `Refusal` names the required role (editor) and current role (viewer)

#### Scenario: Editor can modify section
- **GIVEN** a user with editor role and a workspace section
- **WHEN** modifying a section property
- **THEN** the change succeeds and appears in the activity feed

### Requirement: Section refinement applies holistically

`refine(sectionId, instruction)` SHALL apply natural language changes across all child components. The change SHALL respect the instruction's scope (styling vs content vs layout).

#### Scenario: Style refinement propagates
- **GIVEN** a section with 4 components and instruction "make everything dark mode"
- **WHEN** `refine` is called
- **THEN** all 4 components receive dark mode styling changes

#### Scenario: Layout refinement adjusts spacing
- **GIVEN** a feature grid section and instruction "add more spacing between items"
- **WHEN** `refine` is called
- **THEN** the spacing fields in the layout component increase

#### Scenario: Content refinement updates text
- **GIVEN** a hero section and instruction "change headline to 'Ship faster'"
- **WHEN** `refine` is called
- **THEN** the headline text node's `text` field becomes "Ship faster"

### Requirement: Section version history is maintained

Every modification to a section SHALL create a ledger event. Users SHALL be able to view section history and revert to previous versions. History SHALL show: timestamp, actor, change summary.

#### Scenario: Edit creates history entry
- **GIVEN** a section with no history
- **WHEN** an editor modifies the section
- **THEN** the section history shows one entry with timestamp and actor

#### Scenario: Revert restores previous state
- **GIVEN** a section with 3 history entries (v1, v2, v3)
- **WHEN** reverting to v1
- **THEN** the section IR matches the v1 serialized state exactly

#### Scenario: History is chronological
- **GIVEN** a section with multiple modifications
- **WHEN** viewing history
- **THEN** entries are sorted reverse-chronological (newest first)

### Requirement: Section composition respects tier limits

Free tier SHALL be limited to 3 sections. Pro tier SHALL allow 20 sections. Team tier SHALL have unlimited sections. Attempting to exceed the limit SHALL be refused.

#### Scenario: Free tier limit enforced
- **GIVEN** a Free tier workspace with 3 sections
- **WHEN** attempting to create a 4th section
- **THEN** a `Refusal` names `section-limit` and links to upgrade

#### Scenario: Pro tier allows 20 sections
- **GIVEN** a Pro tier workspace with 19 sections
- **WHEN** creating the 20th section
- **THEN** it succeeds

#### Scenario: Team tier has no limit
- **GIVEN** a Team tier workspace with 100 sections
- **WHEN** creating the 101st section
- **THEN** it succeeds

## Falsifier

Section composition is falsified if: (1) a team cannot collaboratively build a page section in real-time, (2) a refinement instruction doesn't apply predictably to child components, or (3) a saved section isn't accessible to all workspace members within 5 seconds of save.
