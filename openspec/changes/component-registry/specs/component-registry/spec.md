# component-registry Specification

## Purpose
Project component library: local registry of reusable components.

## Requirements

### Requirement: Components auto-register on creation

When a component is created in a project, it SHALL be automatically added to the registry. No manual action required. The registry entry SHALL include: id, name, type, createdAt.

#### Scenario: New component appears in registry
- [GIVEN] a project with 2 components
- [WHEN] creating a 3rd component
- [THEN] the registry shows 3 entries, including the new one

### Requirement: Search filters by name, type, tag

`search(query)` SHALL filter entries by name (substring), type (exact), or tag (exact). Results SHALL be ranked: name match first, then type, then tag.

#### Scenario: Search by name
- [GIVEN] entries "Hero Section", "Hero Banner", "Footer"
- [WHEN] searching "hero"
- [THEN] "Hero Section" and "Hero Banner" are returned, "Footer" is not

### Requirement: Insert creates a reference

`insert(entryId)` SHALL add the registered component to the current composition as a reference (not a copy). Updating the original SHALL propagate to all usages.

#### Scenario: Reference propagates updates
- [GIVEN] a registered component used in 2 compositions
- [WHEN] editing the original component
- [THEN] both compositions reflect the change

### Requirement: Usage count tracks references

`usage(entryId)` SHALL return the number of times a component is referenced across the project. A component used in 3 compositions SHALL return 3.

#### Scenario: Usage count accurate
- [GIVEN] a component inserted into 3 compositions
- [WHEN] querying usage
- [THEN] the count is 3
