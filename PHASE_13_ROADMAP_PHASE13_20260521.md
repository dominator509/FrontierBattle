# PHASE 13 ROADMAP — GOVERNANCE + USER-CREATED EXPANSION SYSTEM — VERSIONED 20260521

## Version Identity
- Versioned filename: `PHASE_13_ROADMAP_PHASE13_20260521.md`
- Current phase entering this roadmap: Phase 13
- Prior completed phase: Phase 12 — Large World + Map System
- Next phase after this work: Phase 14 — Graphics, UI, and Retro Visual Identity
- Version rule: all Phase 13 outputs must use versioned filenames and must not overwrite unversioned control docs.

## Current Objective
Define and scaffold the governance system that allows user-created expansions to become canonical only after validation, moderation/curation, consensus approval, timelock, activation, and later deprecation/supersession if needed.

## Source-of-Truth Inputs Reviewed
Phase 13 is based on the uploaded source set reviewed in `PHASE_13_SOURCE_REVIEW_LOG_PHASE13_20260521.md`, especially:

- `clean_room_blockchain_tactical_rpg_master_prompt.md`
- `ARCHITECTURE.md`
- `BLOCKCHAIN_WORLD_PROTOCOL.md`
- `SMART_CONTRACT_SPEC.md`
- `ON_CHAIN_DATA_SCHEMA.md`
- `WORLD_SYNC_AND_UPDATE_SYSTEM_PHASE08_20260521.md`
- `GUI_UPDATE_SYSTEM_PHASE09_20260521.md`
- `TACTICAL_COMBAT_ENGINE_PHASE10_20260521.md`
- `RPG_PROGRESSION_ENGINE_PHASE11_20260521.md`
- `LARGE_WORLD_MAP_SYSTEM_PHASE12_20260521.md`
- `WORLD_REGION_FORMAT_PHASE12_20260521.md`
- `BUILD_ROADMAP_PHASE12_20260521.md`
- `ROADMAP_STATUS_PHASE12_20260521.md`

## Required Deliverables
1. Versioned Phase 13 roadmap.
2. Versioned source review log.
3. Versioned governance specification.
4. Versioned expansion proposal format.
5. Governance contract scaffolds where practical.
6. Proposal-builder scaffolds where practical.
7. Governance proposal schema and fixture.
8. Governance validation test.
9. Versioned control docs: roadmap status, changelog, decisions, gaps, build roadmap.
10. Versioned validation report.

## Authorized Scope
Phase 13 may define/scaffold:

- proposal creation
- proposed region/environment submission
- item, quest, faction/lore, ruleset, species/class, shop/vendor, vehicle/mount/ship, law/bounty, UI/content, and balance-patch proposal types
- validation pipeline
- duplicate detection
- moderation checks
- economic/spam controls
- staking or reputation gates as optional future controls
- curator/validator review
- community voting and quorum models
- approval thresholds
- rejection and appeal flow
- versioned activation
- phased rollout
- rollback/deprecation/supersession for malicious or buggy content
- emergency pause/guardrails
- governance abuse prevention
- sybil-resistance model
- treasury/reward placeholders where useful
- proposal-builder scaffolding
- contract scaffolding where practical

## Explicit Non-Scope
Phase 13 must not claim completion of:

- production DAO deployment
- final voting token economics
- mainnet governance
- legal review
- full anti-sybil identity solution
- audited contracts
- executable arbitrary creator code
- automatic canon activation without governance
- final treasury/reward economics
- production moderation operations

## Execution Order
1. Read all uploaded Markdown source files.
2. Create this roadmap first.
3. Create `GOVERNANCE_SPEC_PHASE13_20260521.md`.
4. Create `EXPANSION_PROPOSAL_FORMAT_PHASE13_20260521.md`.
5. Scaffold governance contracts and proposal-builder files.
6. Create schema/fixture/test files.
7. Create versioned control docs.
8. Run validation.
9. Package all Phase 13 outputs.

## Phase 13 Completion Criteria
Phase 13 is complete when:

- governance canonization lifecycle is specified
- proposal types and lifecycle states are defined
- validation, review, consensus, timelock, activation, rejection, appeal, pause, deprecation, and supersession are specified
- proposal schema and fixture exist
- scaffolds are clearly marked as non-production
- stale phase/status phrases are absent from versioned control docs
- tests pass
