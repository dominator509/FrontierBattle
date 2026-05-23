# DECISIONS — PHASE 10 VERSION 20260521

## Version Identity
- Versioned filename: `DECISIONS_PHASE10_20260521.md`
- Current phase status: Phase 10 complete
- Next phase: Phase 11 — RPG Progression Engine

## Phase 10 Decisions

### Decision: MVP tactical combat uses a square grid
Phase 10 implements square-grid scaffolding first. Hex grids, elevation, cover, vehicles, multi-tile entities, and advanced terrain are deferred.

### Decision: combat is deterministic and command-log driven
Combat state must be replayable from starting state plus ordered commands. Validator replay must be possible for high-value/PvP outcomes.

### Decision: client prediction is not final authority
The client may preview and submit commands, but XP, loot, ownership transfers, ranked outcomes, and settlement-sensitive rewards require validation.

### Decision: combat results are hash-based summaries
The first combat result format records IDs/hashes/outcome summaries rather than trusting full client-side state.

### Decision: GUI manifests cannot control combat authority
GUI updates may display combat information and warnings, but they may not change combat rules, XP, loot, ownership, settlement, or result authority.

### Decision: Phase 10 does not implement final full-loot or hardcore death systems
Phase 10 emits placeholder outcome fields for later corpse, ghost, lootability, XP, and Tombstone systems. Final implementation is deferred.
