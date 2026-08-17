# Tasks: marketplace

## 1. Listing model

- [ ] 1.1 Define `Listing` type: id, name, description, authorId, version, ir (App), tags, downloads, createdAt
- [ ] 1.2 Implement `publish(ir, meta): Listing | Refusal` — validates IR, creates listing
- [ ] 1.3 Implement `unpublish(listingId): void`

## 2. Search

- [ ] 2.1 Implement `search(query, opts): { results: Listing[], cursor }`
- [ ] 2.2 Match against name, description, tags
- [ ] 2.3 Paginate: default 20, cursor-based

## 3. Import

- [ ] 3.1 Implement `import(listingId, version): App | Refusal` — merges IR into current project
- [ ] 3.2 Imported nodes carry provenance metadata
- [ ] 3.3 Import is idempotent: importing the same version twice is a no-op

## 4. Provenance

- [ ] 4.1 Define `Provenance` type: listingId, version, authorId, importedAt
- [ ] 4.2 Implement `provenance(nodeId): Provenance | null`
- [ ] 4.3 Provenance is preserved through serialization round-trip

## 5. Versioning

- [ ] 5.1 Semantic version type: major, minor, patch
- [ ] 5.2 `publishNewVersion(listingId, ir): Listing` — bumps version per spec
- [ ] 5.3 Import pins to specific version

## 6. Verification

- [ ] 6.1 Invalid IR refused at publish
- [ ] 6.2 Search returns relevant results, paginated
- [ ] 6.3 Import merges IR and adds provenance
- [ ] 6.4 Provenance survives serialization round-trip
- [ ] 6.5 Import is idempotent (same version twice = no-op)
- [ ] 6.6 Version pinning: later versions don't affect existing imports
