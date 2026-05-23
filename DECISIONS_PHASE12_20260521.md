# DECISIONS — PHASE 12 VERSION 20260521

## Version Identity
- Versioned filename: `DECISIONS_PHASE12_20260521.md`
- Current phase status: Phase 12 complete
- Next phase: Phase 13 — Governance + User-Created Expansion System

## Phase 12 Decisions

### Decision: Large maps are manifest-driven
World, region, zone, chunk, tile, encounter, POI, route, and event data must be loaded from verified manifests/packages rather than hardcoded into the client.

### Decision: Chunks are the streaming unit
Chunks are the practical load/cache unit for large worlds. Chunk keys are deterministic and include universe, sector, world, region, zone, chunk coordinate, and layer.

### Decision: Tile metadata is gameplay-readable but not canonical authority
Tiles may define movement, collision, line-of-sight, cover, hazards, interaction, biome, and terrain metadata. Tile data supports gameplay but does not settle ownership, XP, loot, law status, or canon by itself.

### Decision: Zone safety is map-level metadata
Safe, frontier, hostile, war, hardcore, arena, event, and creator-preview safety tags are explicit zone metadata. High-consequence zones require warning hooks.

### Decision: Encounter anchors do not settle rewards
Encounter anchors may request combat or events, but reward, XP, loot, ownership, bounty, or progression outcomes remain validator/indexer/chain-bound depending on authority class.

### Decision: Procedural generation requires approved generator records for canon
Local procedural previews are allowed. Canonical procedural regions require approved generator ID, generator version, seed, input hash, output manifest hash, validation, and future governance approval.

### Decision: Region expansion proposals are drafts until governance
A creator-submitted environment proposal cannot become canon by upload alone. Phase 12 creates proposal scaffolds; Phase 13 defines governance approval.
