# Tasks: b2b-foundation

## 1. Tier model

- [ ] 1.1 Define `Tier` enum: Free, Pro, Team
- [ ] 1.2 Define `TierLimits` record: maxProjects, maxSeats, features (closed set)
- [ ] 1.3 Define tier-to-limits mapping (pure function)
- [ ] 1.4 Implement `can(tier, feature): boolean`

## 2. Workspace model

- [ ] 2.1 Define `Workspace` type: id, name, owner, members, createdAt
- [ ] 2.2 Define `Member` type: userId, email, role, joinedAt
- [ ] 2.3 Define `Role` enum: owner, editor, viewer
- [ ] 2.4 Implement `createWorkspace(name): Workspace | Refusal` (gated on tier)

## 3. Seat management

- [ ] 3.1 Implement `inviteMember(ws, email, role): Workspace | Refusal` (gated on seat count)
- [ ] 3.2 Implement `removeMember(ws, userId): Workspace`
- [ ] 3.3 Implement `changeRole(ws, userId, role): Workspace | Refusal`

## 4. Feature gating

- [ ] 4.1 Define closed feature set: project, workspace, sync, audit, managed-ai, export
- [ ] 4.2 Map each tier to its feature set
- [ ] 4.3 Implement `assertTier(current, required): null | Refusal`

## 5. Local tier cache

- [ ] 5.1 Define `TierState` type: tier, seats, usageTokens, periodStart
- [ ] 5.2 Implement `readTier(): TierState` (local cache, no network)
- [ ] 5.3 Implement `syncTier(serverState): void` (update cache from webhook)

## 6. Verification

- [ ] 6.1 Free user blocked at 4th project with upgrade prompt
- [ ] 6.2 Seat limit enforced (Team max 5)
- [ ] 6.3 Feature gates deterministic (same tier → same result)
- [ ] 6.4 Owner role is unique per workspace
- [ ] 6.5 Tier read makes no network call
