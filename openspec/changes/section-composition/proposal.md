# Proposal: section-composition — components → page sections

> B2B upsell surface. Depends on: component-generation, kernel, workspace.

## Why

Individuals generate components. Teams build pages. Section composition is the bridge: it lets users assemble multiple generated components into full page sections (hero + features + pricing + CTA + footer) and save them as reusable templates. This is where the product shifts from "fun toy" to "team workflow tool" — the B2B wedge.

Levelsio pattern: give away the atomic unit (component), charge for composition (team workspace that saves, shares, and iterates on sections together).

## What Changes

- **Section builder** — Drag-and-drop or prompt-driven arrangement of components into a vertical section stack.
- **Section templates** — Pre-built structural patterns (landing page, docs page, dashboard shell) that users fill with their generated components.
- **Workspace sections** — Sections saved to a team workspace, visible to all members with appropriate roles.
- **Section iteration** — "Make the hero wider" / "Swap the feature grid for a 4-column layout" applied to the whole section at once.

## Capabilities

- `section.compose(components[])` — ordered components → section IR
- `section.fromTemplate(templateId, slotMap)` — template + component assignments → section IR
- `section.save(workspaceId, section)` — persist section to workspace
- `section.refine(sectionId, instruction)` — natural language change to entire section

## Non-goals

- Full page layout with routing — that's page-assembly.
- Visual drag-and-drop editor — prompt-driven composition first, visual editor in Act Two.
- Responsive breakpoint editing — the emitter handles responsive from spatial fields.
- Animation between sections — future row.

## Decision dependencies

- Depends on `component-generation` for the atomic units.
- Depends on `workspace` for team saving/sharing.
- Consumes `kernel` IR for section representation (section is a node kind with component children).
- `page-assembly` change consumes sections as its building blocks.

## Falsifier

Falsified if: (1) composing 3+ components doesn't produce a coherent section, (2) saving a section to a workspace doesn't make it visible to another member, or (3) refinement instructions don't propagate to child components predictably.
