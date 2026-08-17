# Tasks: component-registry

## 1. Registry entries

- [ ] 1.1 Define `RegistryEntry` type: id, name, type, tags, createdAt, usageCount
- [ ] 1.2 Auto-register on component creation
- [ ] 1.3 Remove from registry on component deletion

## 2. Search and filter

- [ ] 2.1 Implement `search(query): RegistryEntry[]`
- [ ] 2.2 Filter by name (substring), type (exact), tag (exact)
- [ ] 2.3 Rank results: name > type > tag

## 3. Insert and reuse

- [ ] 3.1 Implement `insert(entryId): void` — adds reference to current composition
- [ ] 3.2 Insert creates reference, not copy
- [ ] 3.3 Updates to original propagate to all references

## 4. Usage tracking

- [ ] 4.1 Implement `usage(entryId): number`
- [ ] 4.2 Increment on insert, decrement on remove
- [ ] 4.3 Count is accurate across project

## 5. Verification

- [ ] 5.1 New component auto-registers
- [ ] 5.2 Search filters correctly
- [ ] 5.3 Insert creates reference (not copy)
- [ ] 5.4 Updates propagate to references
- [ ] 5.5 Usage count accurate
