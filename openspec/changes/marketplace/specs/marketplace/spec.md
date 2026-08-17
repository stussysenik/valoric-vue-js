# marketplace Specification

## Purpose
Component marketplace: publish, search, and import validated Vue components.

## Requirements

### Requirement: Listing is validated IR

Every listing SHALL be a valid IR document that passes grammar validation. Publishing invalid IR SHALL be refused. A listing carries metadata: id, name, description, authorId, version, createdAt, downloads.

#### Scenario: Invalid IR refused
- **GIVEN** an app that fails grammar validation
- **WHEN** attempting to publish
- **THEN** a Refusal names the validation failure and the listing is not created

#### Scenario: Listing has required metadata
- **GIVEN** a valid IR document
- **WHEN** publishing with name, description, authorId
- **THEN** a listing is created with those fields plus auto-generated id and version `1.0.0`

### Requirement: Search returns ranked results

`search(query)` SHALL return listings ranked by relevance. Query matches against name, description, and tags. Results SHALL be paginated (default 20 per page).

#### Scenario: Search by name
- **GIVEN** a listing named "Hero Section"
- **WHEN** searching for "hero"
- **THEN** the listing appears in results

#### Scenario: Pagination bounded
- **GIVEN** 100 listings
- **WHEN** searching with default params
- **THEN** at most 20 results are returned with a pagination cursor

### Requirement: Import merges IR with provenance

`import(listingId, version)` SHALL merge the listing's IR into the current project's document. The imported nodes SHALL carry provenance metadata: source listing, version, author, import timestamp.

#### Scenario: Import adds nodes
- **GIVEN** a project with 3 nodes and a listing with 2 nodes
- **WHEN** importing the listing
- **THEN** the project has 5 nodes and the 2 new nodes carry provenance

#### Scenario: Provenance is traceable
- **GIVEN** an imported node
- **WHEN** querying its provenance
- **THEN** the source listing id, version, and author are returned

### Requirement: Versioning is semantic

Listings SHALL use semantic versioning (major.minor.patch). Importing pins a specific version. The author can publish a new version without affecting existing imports.

#### Scenario: Import pins version
- **GIVEN** listing "Hero" at version 1.2.0
- **WHEN** importing version 1.2.0
- **THEN** the import is pinned to 1.2.0 and a later 1.3.0 does not affect it
