# Proposal: component-registry — project component library

> Depends on: **kernel** (built), **emitter-vue** (built).

## Why

A project accumulates components. The component registry is the local library: every component in the current project, organized by type, searchable, reusable. It's the project's palette — drag a registered component into a new composition, and it imports with provenance.

The registry is not the marketplace (that's global). The registry is local: your project's components, your project's patterns.

## What Changes

- **Registry entries** — Each entry: component ref, name, type, thumbnail, usage count, last used.
- **Auto-registration** — Components are registered when created. No manual "add to library" step.
- **Search/filter** — By name, type, or tag.
- **Reuse** — Insert a registered component into the current composition. Creates a reference (not a copy) so updates propagate.
- **Usage tracking** — Count how many times each component is used across the project.

## Capabilities

- `registry.entries` — list all registered components
- `registry.search(query)` — filter by name/type/tag
- `registry.insert(entryId)` — insert into current composition
- `registry.usage(entryId)` — count usages across project

## Non-goals

- Cross-project components — v0 is project-local.
- Component versioning — wave 2.
- Thumbnail generation — v0 uses type icons, not rendered thumbnails.
- Drag-and-drop — v0 is click-to-insert.
