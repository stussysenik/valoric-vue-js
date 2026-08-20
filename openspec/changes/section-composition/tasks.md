# Tasks: section-composition

## 1. Section data model

- [ ] 1.1 Define `Section` type: `{ id, name, componentIds[], layout, metadata }`
- [ ] 1.2 Section IR has `section` node root with component children
- [ ] 1.3 Validate section IR via `kernel.validate`
- [ ] 1.4 Empty section refused with `empty-section` rule

## 2. Composition

- [ ] 2.1 Implement `compose(components[])` — ordered list → section IR
- [ ] 2.2 Preserve component order in section IR
- [ ] 2.3 Validate composed section before returning
- [ ] 2.4 Support layout selection (vertical, grid, stacked)

## 3. Templates

- [ ] 3.1 Define closed template set: landing-hero, feature-grid, pricing-table, cta-banner, footer-nav, content-section
- [ ] 3.2 Each template defines slot structure (names, min/max items)
- [ ] 3.3 Implement `fromTemplate(templateId, slotMap)` → section IR
- [ ] 3.4 Template slot validation (correct count, valid component kinds)

## 4. Workspace integration

- [ ] 4.1 Implement `save(workspaceId, section)` — persist to workspace
- [ ] 4.2 Sections visible to all workspace members
- [ ] 4.3 Role-based edit permissions (owner/editor: write, viewer: read-only)
- [ ] 4.4 Section modifications appear in workspace activity feed

## 5. Refinement

- [ ] 5.1 Implement `refine(sectionId, instruction)` — holistic change
- [ ] 5.2 Parse instruction scope (style, content, layout)
- [ ] 5.3 Apply changes to all child components via generative-loop
- [ ] 5.4 Validate refined section before persisting
- [ ] 5.5 Create ledger event for each refinement

## 6. Version history

- [ ] 6.1 Every modification creates a ledger event
- [ ] 6.2 Implement `history(sectionId)` — reverse-chronological entries
- [ ] 6.3 Each entry shows: timestamp, actor, change summary
- [ ] 6.4 Implement `revert(sectionId, versionId)` — restore prior state
- [ ] 6.5 Revert creates new ledger event (not deletion)

## 7. Tier limits

- [ ] 7.1 Free tier: max 3 sections
- [ ] 7.2 Pro tier: max 20 sections
- [ ] 7.3 Team tier: unlimited sections
- [ ] 7.4 Exceeding limit returns `Refusal` with upgrade link

## 8. Verification

- [ ] 8.1 Gate: compose 3+ components → valid section
- [ ] 8.2 Gate: section visible to all workspace members within 5s of save
- [ ] 8.3 Gate: refinement applies predictably to all children
- [ ] 8.4 Gate: revert produces byte-identical state to target version
- [ ] 8.5 Falsifier: team collaboratively builds page section in real-time
