# GAPS FOR CODEX — PHASE 12 VERSION 20260521

## Version Identity
- Versioned filename: `GAPS_FOR_CODEX_PHASE12_20260521.md`
- Current phase status: Phase 12 complete
- Next phase: Phase 13 — Governance + User-Created Expansion System

## Current Known Gaps

### Runtime / Godot
- GDScript scaffolds have not been compiled inside the Godot editor.
- No production scene assembly/rendering from region manifests yet.
- No performance-tested chunk streaming.
- No production minimap rendering.
- No mobile/web memory budget testing.

### Data / Content
- Region/chunk/proposal schemas are first-pass scaffolds.
- No final terrain taxonomy, biome catalog, POI taxonomy, dungeon format, or city/base/ship layout format.
- No production content-addressed asset fetcher.
- No final procedural generator implementation.

### Blockchain / Indexer
- World-coordinate registry hooks are conceptual/scaffolded only.
- No live Base/Base Sepolia coordinate registry deployment.
- No event-indexer ingestion for map/region proposals.
- No final land-claim, deed, shop, vehicle, ship, mount, base, or locker settlement.

### Governance
- Region expansion proposals are draft structures only.
- Consensus/voting/timelock/curation rules are deferred to Phase 13.

### Gameplay
- World encounters do not yet trigger production combat sessions.
- Travel does not yet perform networked/canonical location settlement.
- Map events are runtime hints unless future validation requires settlement.

## Stale Gaps Removed
This version does not claim that the blockchain stack is unselected or that earlier phases are current. The selected stack remains Godot 4.x/GDScript-first plus Base/EVM/Solidity/Foundry plus TypeScript indexer/API.
