# GAPS FOR CODEX — PHASE 12 VERSION 20260521

## Phase 21 Reconciliation - 2026-06-06

- Reconciliation status: partially filled locally by later Phase 21 work.
- Filled locally since this file was written: mounted world map view, minimap summaries, travel warnings, encounter anchors, content-addressed asset package checks, combat handoff previews, loaded-chunk estimates, origin starting-area maps, and presentation profiles.
- Still internally fillable: production minimap/chunk-streaming/procedural-generation stress fixtures with memory-budget assertions and broader region content fixture breadth.
- External evidence required: durable content-addressed asset hosting, deployed client loading, device memory profiling, networked/canonical location settlement, and platform performance approval.
- Authoritative active backlog: `GAPS_FOR_CODEX_PHASE21_20260521.md`.

## Version Identity
- Versioned filename: `GAPS_FOR_CODEX_PHASE12_20260521.md`
- Current phase status: Phase 12 complete
- Next phase: Phase 13 — Governance + User-Created Expansion System

## Current Known Gaps

### Runtime / Godot
- Status update 2026-05-27: Godot headless runtime validation now includes `apps/godot-client/project/src/world/phase12_world_map_view_20260527.gd`.
- The mounted Phase 12 world map view loads region manifests, renders chunk/tile grids, projects minimap summaries, previews travel warnings for dangerous zone transitions, exposes validation-bound encounter anchors as non-canonical client cache state, verifies content-addressed asset package references for local client loading, builds non-canonical Phase 10 combat-session handoff previews, and estimates loaded-chunk memory budgets.
- Remaining work: editor visual polish, production region content breadth, real asset fetching from durable content-addressed storage, performance-tested chunk streaming, production minimap rendering, production combat-session launch/return flow, networked/canonical location settlement, and platform/device memory-budget testing.
- No performance-tested chunk streaming.
- No production minimap rendering.
- No mobile/web memory budget testing beyond local loaded-chunk estimate coverage.

### Data / Content
- Region/chunk/proposal schemas remain first-pass scaffolds, but the reconciliation pass now requires content-addressed `sha256:<64 hex>` hashes for chunk, region, and proposal hash fields covered by the Phase 12 schemas and validation.
- No final terrain taxonomy, biome catalog, POI taxonomy, dungeon format, or city/base/ship layout format.
- No production content-addressed asset fetcher; the Godot scene currently validates asset package hash/path/reference shape only.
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
- World encounters are now surfaced by the mounted Phase 12 world map scene as validation-bound encounter anchors with non-canonical Phase 10 combat-session handoff previews, but they do not yet trigger production combat sessions.
- Travel previews now surface warning requirements, but travel does not yet perform networked/canonical location settlement.
- Map events are runtime hints unless future validation requires settlement.

## Stale Gaps Removed
This version does not claim that the blockchain stack is unselected or that earlier phases are current. The selected stack remains Godot 4.x/GDScript-first plus Base/EVM/Solidity/Foundry plus TypeScript indexer/API.
