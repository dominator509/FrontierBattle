# PHASE 11 ROADMAP — VERSION PHASE11_20260521

## Version Identity
- Versioned filename: `PHASE_11_ROADMAP_PHASE11_20260521.md`
- Phase: 11 — RPG Progression Engine
- Prior phase: Phase 10 — Tactical Combat Engine, complete
- Next phase: Phase 12 — Large World + Map System
- File policy: versioned artifact only; no unversioned control docs are overwritten.

## Current Source Truth
- Current completed phase before this work: Phase 10 — Tactical Combat Engine.
- This work completes: Phase 11 — RPG Progression Engine.
- Next phase after this work: Phase 12 — Large World + Map System.
- Stack truth: Godot 4.x / GDScript-first client; Base/EVM + Solidity + Foundry; TypeScript indexer/API.
- Canon truth: blockchain registry + approved manifest hashes are canonical; indexer/local caches are rebuildable mirrors.
- GUI truth: GUI manifests are presentation-only and cannot control XP, loot, ownership, combat results, transfers, or settlement.
- Combat truth: Phase 10 emits deterministic combat/result hashes and placeholder outcome candidates; progression settlement remains separate.
- File policy: every Phase 11 artifact uses a versioned filename.
- Clean-room rule: no legacy names, maps, lore, code, assets, stat tables, formulas, encounter tables, or economy values are reused.

## Phase 11 Objective
Create a deterministic, data-driven RPG progression scaffold that supports character stats, leveling, XP, classes/archetypes, species traits, skill trees, equipment/inventory hooks, quests, reputation, save/load progression state, and authority classification for local, validated, hybrid, and canonical progression.

## Allowed Scope
Phase 11 may create/scaffold:
- base stat block model
- experience and level curve model
- class/archetype definitions
- canon species family entries, species trait definitions, and compatibility hooks
- skill tree definitions and unlock checks
- equipment slot and inventory reference models
- quest progress and faction/reputation hook models
- progression result format for validators/indexers
- build legality validator scaffold
- save/load progression-state model
- local/session/canonical authority classification
- JSON schemas and development fixtures
- static validation tests
- versioned Phase 11 control docs

## Explicitly Out of Scope
Phase 11 does not implement:
- final NFT item contracts or ERC-721/ERC-1155 production code
- live marketplace, vendor shop, or player business systems
- final loot table economics or rare-item emission
- final land/base/locker storage contracts
- final corpse/ghost/hardcore death settlement
- full quest scripting/dialogue system
- production anti-cheat or validator service
- real Godot runtime/editor validation
- real on-chain progression settlement
- copied legacy RPG formulas, names, tables, classes, or values

## Execution Tasks
1. Read all uploaded top-level Markdown source files and record a source review log.
2. Create this versioned roadmap first.
3. Create versioned RPG progression engine documentation.
4. Create versioned progression result format documentation.
5. Create versioned GDScript scaffolds for RPG progression modules.
6. Create versioned JSON schemas and development fixtures.
7. Create versioned control docs for Phase 11 status, changelog, decisions, gaps, and build roadmap.
8. Create and run validation that checks versioned filenames, Phase 11 status, Phase 12 next status, stale phrase absence, and progression authority boundaries.

## Acceptance Criteria
- Every new Phase 11 artifact has a versioned filename.
- No unversioned control doc is overwritten.
- Phase 11 control docs say Phase 11 complete and Phase 12 next.
- RPG progression files distinguish local-only, session-verified, hybrid, and canonical progression.
- XP, level, skill, build, inventory, quest, and reputation outputs are structured but not trusted solely from the client.
- Validation passes.
