# deploy Specification

## Purpose
One-click deployment: preview, export, and host generated components.

## Requirements

### Requirement: Preview renders current IR

`deploy.preview()` SHALL render the current IR document in a preview frame. It SHALL update on every ledger event (live-reload). The preview SHALL use the emitter to produce Vue output.

#### Scenario: Preview updates on edit
- [GIVEN] a rendered preview
- [WHEN] the user edits a property
- [THEN] the preview updates to reflect the change

### Requirement: Static HTML export is self-contained

`deploy.exportHTML()` SHALL produce a self-contained HTML file with all assets inlined (CSS, fonts, images). No external dependencies. The file SHALL open in any browser without a server.

#### Scenario: HTML works offline
- [GIVEN] an exported HTML file
- [WHEN] opened in a browser with no network
- [THEN] the component renders correctly

### Requirement: SFC export produces valid Vue files

`deploy.exportSFC()` SHALL produce a valid `.vue` single-file component. The file SHALL compile with the Vue compiler without errors.

#### Scenario: SFC compiles
- [GIVEN] an exported .vue file
- [WHEN] compiled with @vue/compiler-sfc
- [THEN] no errors are produced

### Requirement: Hosted deploy is tier-gated

`deploy.hosted()` SHALL be gated on Team tier. Free and Pro users attempting hosted deploy SHALL be refused with an upgrade prompt. On success, a unique URL SHALL be returned.

#### Scenario: Free user blocked
- [GIVEN] a Free tier user
- [WHEN] attempting hosted deploy
- [THEN] a Refusal names the required tier (Team) and links to upgrade

#### Scenario: Team user gets URL
- [GIVEN] a Team tier user with a valid document
- [WHEN] deploying
- [THEN] a unique URL is returned and the component is accessible at it
