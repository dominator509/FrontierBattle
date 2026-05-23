# PHASE 08 ROADMAP — VERSIONED PHASE08_20260521

## Version Identity
- Versioned filename: `PHASE_08_ROADMAP_PHASE08_20260521.md`
- Created: 2026-05-21
- Current phase: PHASE 08 — World Sync + Automatic Blockchain Update System
- Prior verified phase: PHASE 07 complete after control-doc correction
- Next phase after completion: PHASE 09 — Automatic GUI Update System
- Versioning rule: every Phase 08 generated artifact must use a versioned filename or phase-specific versioned path.

## Phase Goal
Design and scaffold a simple, robust blockchain universe sync/update system that lets clients display only verified canon while preserving the rule that the blockchain universe registry is canonical and local cache is only a rebuildable performance mirror.

Plain English: when governance approves a new planet, zone, item definition, law ruleset, land claim event, title record, or manifest, the indexer detects the chain event, validates it, writes a verified mirror, exposes a client sync API, and the Godot client updates its display from verified data. The local engine never becomes the source of truth.

## Required Inputs
- `clean_room_blockchain_tactical_rpg_master_prompt.md`
- `ARCHITECTURE.md`
- `REPO_STRUCTURE.md`
- `BLOCKCHAIN_WORLD_PROTOCOL.md`
- `SMART_CONTRACT_SPEC.md`
- `ON_CHAIN_DATA_SCHEMA.md`
- `ENGINE_DESIGN_SPEC.md`
- `TECH_STACK_DECISION.md`
- `ROADMAP_STATUS_PHASE07_CORRECTED_20260521.md`
- `GAPS_FOR_CODEX_PHASE07_CORRECTED_20260521.md`
- `CHANGELOG_PHASE07_CORRECTED_20260521.md`
- Phase 06 Godot scaffold
- Phase 07 Solidity registry scaffold

## Required Outputs
All outputs must be versioned. Required outputs for this phase:
- `PHASE_08_ROADMAP_PHASE08_20260521.md`
- `WORLD_SYNC_AND_UPDATE_SYSTEM_PHASE08_20260521.md`
- `PHASE_08_SOURCE_REVIEW_LOG_PHASE08_20260521.md`
- `PHASE_08_VALIDATION_REPORT_PHASE08_20260521.md`
- `ROADMAP_STATUS_PHASE08_20260521.md`
- `CHANGELOG_PHASE08_20260521.md`
- `DECISIONS_PHASE08_20260521.md`
- `GAPS_FOR_CODEX_PHASE08_20260521.md`
- `BUILD_ROADMAP_PHASE08_20260521.md`
- Versioned sync/indexer/client/cache scaffolds
- Versioned Phase 08 tests

## Task Checklist
- [x] Review current uploaded source files before generation.
- [x] Confirm Phase 07 corrected status is the baseline, not stale unversioned status docs.
- [x] Create this versioned Phase 08 roadmap before execution.
- [x] Design world/universe sync architecture.
- [x] Scaffold chain event listener interface.
- [x] Scaffold event cursor storage.
- [x] Scaffold verified cache mirror model.
- [x] Scaffold client sync API model.
- [x] Scaffold Godot world sync client adapter.
- [x] Scaffold local cache repair/rebuild service.
- [x] Add schema for sync events/diffs.
- [x] Add validation tests.
- [x] Run Phase 06 and Phase 07 regression tests where available.
- [x] Run Phase 08 validation tests.
- [x] Produce versioned control/status files that reflect Phase 08 completion and Phase 09 as next.

## Coding Tasks
- Create a versioned TypeScript chain event listener scaffold.
- Create a versioned TypeScript event cursor store scaffold.
- Create a versioned TypeScript verified cache mirror scaffold.
- Create a versioned TypeScript client sync API scaffold.
- Create a versioned Godot client sync adapter scaffold.
- Create a versioned Godot cache repair service scaffold.
- Create a versioned JSON schema for world sync events and client diffs.

## Documentation Tasks
- Document sync responsibilities and non-authority boundaries.
- Document chain event ingestion model.
- Document manifest verification and content-addressed package checks.
- Document client stale-version warnings.
- Document offline mode limitations.
- Document rollback, pause, deprecation, supersession, and cache rebuild behavior.
- Document gaps that still require Codex, Foundry, Godot, real RPC, and security validation.

## Testing Tasks
- Validate required versioned files exist.
- Validate sync schema includes status/version fields.
- Validate scaffolds contain explicit non-canonical local cache warning.
- Validate stale phrases are absent from Phase 08 control docs.
- Run Phase 06 and Phase 07 Python validation regressions if available.

## Security/Abuse Checks
- The client cannot invent canonical universe state.
- The indexer is a rebuildable mirror, not canonical truth.
- Manifest hashes must match approved on-chain records before client display.
- Stale, paused, deprecated, or superseded canon must trigger warnings or safe fallback.
- High-risk settlement remains outside Phase 08 and requires later security review.

## Clean-Room Checks
- No DOS game code, assets, names, maps, dialogue, proprietary data, or unique implementation is used.
- This phase only creates original sync architecture and scaffolding.

## Blockchain/World-State Checks
- The chain remains canonical.
- Local cache is a performance mirror only.
- Canon updates are append-only/auditable through registry events and manifest hashes.
- The engine updates displays from verified chain/indexer state only.

## GUI/Client Checks
- GUI implementation is deferred to Phase 09.
- Phase 08 only exposes sync state, stale warning state, and cache repair hooks for future GUI use.

## Crash/Bug Reporting Checks
- Full telemetry is deferred to Phase 18.
- Phase 08 emits structured sync error categories suitable for future crash/bug reports.

## Risks
- Real RPC provider behavior is not tested here.
- Foundry event ABIs were not compiled here.
- TypeScript scaffolds are architecture scaffolds, not production services.
- Godot scripts were not loaded in the editor here.
- The indexer design must be hardened against reorgs, RPC failure, partial writes, malicious manifests, and inconsistent content storage.

## Done Criteria
- Versioned Phase 08 roadmap exists.
- `WORLD_SYNC_AND_UPDATE_SYSTEM_PHASE08_20260521.md` exists.
- Versioned code scaffolds exist.
- Versioned tests pass locally through Python validation.
- Versioned control docs say Phase 08 complete and Phase 09 next.
- Stale Phase 04/Phase 07-next claims are absent from generated Phase 08 control docs.

## Updates Required After Completion
Versioned outputs required after completion:
- `ROADMAP_STATUS_PHASE08_20260521.md`
- `CHANGELOG_PHASE08_20260521.md`
- `DECISIONS_PHASE08_20260521.md`
- `GAPS_FOR_CODEX_PHASE08_20260521.md`
- `BUILD_ROADMAP_PHASE08_20260521.md`
