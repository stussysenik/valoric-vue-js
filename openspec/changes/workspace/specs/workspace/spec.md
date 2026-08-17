# workspace Specification

## Purpose
Team collaboration surface: members, projects, activity, settings.

## Requirements

### Requirement: Workspace is the billing unit

Each workspace SHALL map to exactly one billing subscription. The workspace's tier SHALL determine available features and seat count. Downgrading below current seat count SHALL be refused until members are removed.

#### Scenario: Downgrade blocked by seats
- [GIVEN] a Team workspace with 5 members
- [WHEN] attempting to downgrade to Pro (1 seat)
- [THEN] a Refusal names the seat conflict and required member count

### Requirement: Role-based access control

Actions SHALL be gated by role: owner (full), editor (edit + generate), viewer (read-only). A viewer attempting to edit SHALL be refused.

#### Scenario: Viewer cannot edit
- [GIVEN] a user with viewer role
- [WHEN] attempting to modify a project
- [THEN] a Refusal names the required role and current role

#### Scenario: Editor can generate
- [GIVEN] a user with editor role
- [WHEN] attempting to generate a component
- [THEN] the action succeeds

### Requirement: Activity feed shows ledger events

The activity feed SHALL display recent ledger events across the workspace. Each event shows: actor, action type, target, timestamp. Events SHALL be sorted reverse-chronologically.

#### Scenario: Edit appears in activity
- [GIVEN] a user edits a component
- [WHEN] viewing the activity feed
- [THEN] the edit appears with actor, action, target, timestamp

### Requirement: Projects are workspace-scoped

Projects SHALL belong to exactly one workspace. A project SHALL be visible to all workspace members. Deleting a project SHALL require owner role.

#### Scenario: Project visible to all members
- [GIVEN] a workspace with 3 members and 1 project
- [WHEN] any member views the project list
- [THEN] the project is visible to all 3 members
