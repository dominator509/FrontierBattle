# PHASE 12 ROADMAP — LARGE WORLD + MAP SYSTEM — VERSIONED 20260521

## Version Identity
- Versioned filename: `PHASE_12_ROADMAP_PHASE12_20260521.md`
- Current work: Phase 12 — Large World + Map System
- Prior phase: Phase 11 — RPG Progression Engine complete
- Next phase after this work: Phase 13 — Governance + User-Created Expansion System
- Artifact rule: versioned filenames only; no unversioned control-doc overwrites.

## Current Objective
Build the first canon-driven large world/map scaffold that can load approved universe/region/zone/chunk definitions, classify safe/hostile/hardcore spaces, expose chunk/tile metadata to runtime systems, and provide proposal-ready region expansion structures for future governance.

## Source-of-Truth Inputs Reviewed
- Current completed phase before this work: Phase 11 — RPG Progression Engine.
- Required next phase from uploaded roadmap/status docs: Phase 12 — Large World + Map System.
- Phase 12 must create/scaffold overworld/large-map systems, zones, chunks, tile metadata, collision, encounters, POIs, procedural-generation hooks, handcrafted loading, travel, events, minimap hooks, scalable data, blockchain coordinate registry hooks, governance-approved expansion proposal flow, and world/map tests.
- All Phase 12 artifacts must use versioned filenames only.
- Canon authority remains the blockchain registry and approved manifest hashes; indexer/client/local cache remain rebuildable non-canonical mirrors.
- GUI manifests may update presentation/warnings but may not execute arbitrary code or control XP, loot, ownership, combat results, settlement, or transfers.
- Combat/progression results remain evidence packages, not automatic truth.
- The species/being-type source remains theoretical/comparative worldbuilding material, not verified biology.

## Authorized Phase 12 Work
1. Create this versioned Phase 12 roadmap.
2. Create a source review log for uploaded Markdown source files.
3. Define a large world/map system spec.
4. Define region/chunk/world coordinate data formats.
5. Create versioned world runtime GDScript scaffolds for:
   - universe coordinates
   - region manifests
   - zones and chunks
   - tile metadata
   - collision grid
   - encounter anchors
   - POI/town/dungeon references
   - travel routes
   - map events
   - minimap projection
   - procedural generation hooks
   - region expansion proposal models
6. Create JSON schemas and dev fixtures for region manifests, chunks, and expansion proposals.
7. Create versioned control docs: roadmap status, changelog, decisions, gaps, and build roadmap.
8. Create and run validation that checks versioned filenames, stale-status phrase absence, source review completeness, Phase 12 completion language, and authority boundaries.

## Explicitly Out of Scope
- Final production world art/assets.
- Legacy/DOS map extraction or reuse.
- Live blockchain coordinate registry deployment.
- Final governance voting contracts.
- Final procedural generation algorithms.
- Production streaming/performance optimization.
- Production minimap rendering.
- Live multiplayer zone sharding.
- NFT land claim settlement.
- Real shops, homes, lockers, vehicles, ships, or marketplace behavior.

## Completion Criteria
- All new files are versioned with `PHASE12_20260521` or `phase12_*_20260521` naming.
- Phase 12 docs state Phase 12 complete and Phase 13 next after execution.
- Map runtime scaffolds expose safe interfaces but do not claim canonical authority.
- Schemas/fixtures represent universe/region/zone/chunk/tile/travel/event/expansion concepts.
- Validation passes locally.
