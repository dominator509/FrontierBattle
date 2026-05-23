# WORLD DESIGN SPEC — PHASE 12 VERSION 20260521

## Version Identity
- Versioned filename: `WORLD_DESIGN_SPEC_PHASE12_20260521.md`
- Current phase status: Phase 12 complete
- Next phase: Phase 13 — Governance + User-Created Expansion System

## Relationship to Prior `WORLD_DESIGN_SPEC.md`
This versioned file preserves the original world/universe design direction while updating it with Phase 12 implementation scaffolding. It should be treated as the current Phase 12 world/map source-of-truth version.

## Current World/Map Rule
The project is a universe protocol, not a single static world. Large maps are built from verified manifests and streamed as regions, zones, chunks, and tiles. The engine displays verified canon but does not create canon by itself.

## Phase 12 Additions
- Canon-driven region manifests.
- Chunked streaming boundaries.
- Tile metadata format.
- Collision metadata scaffold.
- Encounter anchors for Phase 10 combat handoff.
- Character/progression-aware region hooks for Phase 11 integration.
- Warning metadata for safe/hostile/hardcore/lootable zone transitions.
- Travel route scaffolding for foot, gate, vehicle, mount, ship, and future space/portal routes.
- Procedural generation hooks requiring approved generator version, seed, and output hash before canon activation.
- Region expansion proposal format for future Phase 13 governance.

## Universe Hierarchy
```text
Universe
  Sector / Dimension / Galaxy
    World / Planet / Realm / Station / Dungeon Cluster
      Region / Continent / Megastructure
        Zone / City / Arena / Dungeon / Base / Port
          Chunk
            Tile / Object / Spawn / Encounter / Event / POI
```

## Canon Authority Boundary
Map manifests, region proposals, and chunks are not self-authorizing. The chain/canon registry and approved manifest hashes decide what is canonical. Indexers and clients may mirror and render only verified records.

## Player Trust Boundary
Players must receive explicit warnings before crossing into zones where PvP, loot loss, hardcore death, illegal tech consequences, bounty status, or at-risk inventory rules apply.

## Creator Expansion Boundary
Creators may draft maps and regions locally. Those drafts may be previewed as unofficial content, but official economy, XP, loot, land, law, or ownership effects require validation and governance approval in future phases.
