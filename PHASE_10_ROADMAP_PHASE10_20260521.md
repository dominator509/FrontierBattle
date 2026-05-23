# PHASE 10 ROADMAP — VERSION PHASE10_20260521

## Version Identity
- Versioned filename: `PHASE_10_ROADMAP_PHASE10_20260521.md`
- Phase: 10 — Tactical Combat Engine
- Prior phase: Phase 09 — Automatic GUI Update System, complete
- Next phase: Phase 11 — RPG Progression Engine
- File policy: versioned artifact only; does not overwrite `PHASE_10_ROADMAP.md`.

## Current Source Truth
- Current completed phase before this work: Phase 09 — Automatic GUI Update System.
- This work completes: Phase 10 — Tactical Combat Engine.
- Next phase after this work: Phase 11 — RPG Progression Engine.
- Stack truth: Godot 4.x / GDScript-first client; Base/EVM + Solidity + Foundry; TypeScript indexer/API.
- Canon truth: blockchain registry + approved manifest hashes are canonical; indexer/local caches are rebuildable mirrors.
- File policy: versioned filenames only for Phase 10 artifacts; no unversioned control docs are overwritten.
- Clean-room rule: no legacy code, maps, names, lore, assets, tables, or binary resources are reused.


## Phase 10 Objective
Create a deterministic tactical combat engine scaffold that can be driven by approved manifests, replayed from command logs, validated off-chain, and summarized for future on-chain settlement without putting every combat frame on-chain.

## Allowed Scope
Phase 10 may create/scaffold:
- deterministic square-grid board model
- unit placement model
- movement range and pathfinding
- line-of-sight and targeting helpers
- initiative / turn order model
- basic attack resolution model
- ability/status hook points
- downed/dead state model
- win/loss condition helpers
- deterministic command log / replay hash hooks
- blockchain-compatible combat result summary format
- JSON schemas and fixtures
- static validation tests
- versioned combat documentation

## Explicitly Out of Scope
Phase 10 does not implement:
- full RPG progression
- final item/equipment/NFT inventory mechanics
- full PvP networking
- production anti-cheat
- real on-chain settlement
- loot transfer/corpse/ghost production logic
- Godot editor/runtime validation
- production animations, VFX, audio, or GUI screens

## Execution Tasks
1. Read all uploaded Markdown source files and record a source review log.
2. Create this versioned roadmap first.
3. Create versioned combat engine design documentation.
4. Create versioned GDScript scaffolds for deterministic combat modules.
5. Create versioned schema/fixture files for combat command/result data.
6. Create versioned control docs for Phase 10 status, changelog, decisions, gaps, and build roadmap.
7. Create and run a validation script that checks versioned filenames, stale phase language, required combat modules, and result format boundaries.

## Acceptance Criteria
- Every new Phase 10 artifact has a versioned filename.
- No unversioned control doc is overwritten.
- Phase 10 status docs say Phase 10 complete and Phase 11 next.
- Combat modules explicitly separate prediction/simulation/validation/settlement.
- Combat result format contains hashes rather than raw trusted client outcomes.
- Validation passes.
