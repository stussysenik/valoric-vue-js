# Proposal: workspace — team collaboration surface

> Depends on: **b2b-foundation** (built), **billing** (built).

## Why

The workspace is where teams collaborate. It's the Act One product surface: shared projects, member management, activity feed, and settings. This is the B2B upsell surface — individuals use the builder free, teams pay for workspaces.

The workspace is the billing unit: one workspace = one subscription. Seats are members of a workspace. Projects live inside workspaces. All access control flows from workspace membership.

## What Changes

- **Workspace dashboard** — Members, projects, activity, settings. The team's home.
- **Member management** — Invite, remove, change roles. Seat count enforced by tier.
- **Project sharing** — Projects are visible to all workspace members. Permissions by role: owner (full), editor (edit), viewer (read).
- **Activity feed** — Recent ledger events across the workspace. Who changed what, when.
- **Settings** — Workspace name, billing plan, danger zone (delete).

## Capabilities

- `workspace.current` — current workspace state
- `workspace.members` — list of members with roles
- `workspace.projects` — list of projects in workspace
- `workspace.activity` — recent ledger events
- `workspace.invite(email, role)` — add member (gated on seats)

## Non-goals

- Real-time collaboration (cursors, presence) — wave 2.
- Commenting/annotations — wave 2.
- Advanced permissions (per-project roles) — v0 is workspace-level roles only.
- Workspace templates — wave 2.
