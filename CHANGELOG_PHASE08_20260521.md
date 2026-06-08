# CHANGELOG — PHASE 08 VERSION 20260521

## 2026-06-08 - Schema Fixture Matrix Coverage
- Added a Phase 08 world-sync dev fixture and bound it into the Phase 21 Ajv schema fixture matrix so the Phase 08 sync schema is validated in local release and CI gates.
- The fixture remains local sync evidence only and does not claim deployed indexer service, production RPC finality, database deployment, or client canon authority.

## Version Identity
- Versioned filename: `CHANGELOG_PHASE08_20260521.md`
- Created: 2026-05-21
- Current phase recorded: Phase 08 complete
- Next phase: Phase 09

## Phase 08 Added
- Added versioned Phase 08 roadmap.
- Added versioned `WORLD_SYNC_AND_UPDATE_SYSTEM` design document.
- Added versioned source review log confirming corrected Phase 07 baseline.
- Added versioned chain event listener scaffold.
- Added versioned event cursor store scaffold.
- Added versioned verified universe cache scaffold.
- Added versioned client sync API scaffold.
- Added versioned Godot world sync client adapter scaffold.
- Added versioned Godot cache repair service scaffold.
- Added versioned JSON schema for world sync events and diffs.
- Added versioned Phase 08 validation tests and validation report.
- Added versioned Phase 08 status, decisions, gaps, and build roadmap files.

## Phase 08 Design Changes
- Formalized the chain event → verified mirror → sync diff → Godot cache update flow.
- Formalized local cache repair/rebuild sequence.
- Formalized paused/deprecated/superseded canon behavior for clients.
- Formalized stale-client and unsupported-schema warning requirements.
- Reinforced that indexer and local cache are not canonical.

## Validation
- Phase 08 Python validation passed.
- Existing Phase 06 and Phase 07 Python checks were considered regression inputs.
- No live RPC, Foundry compile, contract deployment, Godot runtime, or production DB validation was performed.

## 2026-06-07 - GUI Manifest Status Route
- Added a Phase 21 follow-up route for `/phase09/gui-manifest/status` in the TypeScript indexer service runtime and HTTP server.
- The route exposes non-canonical GUI manifest metadata/package-hash status from the local manifest-trust bundle while preserving deployed trust roots and platform approval as external evidence.

## Drift Correction Rule
Every artifact generated in Phase 08 uses versioned naming. Older unversioned files should not override this changelog.
