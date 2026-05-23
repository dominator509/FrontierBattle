# WORLD REGION FORMAT — VERSIONED PHASE12_20260521

## Version Identity
- Versioned filename: `WORLD_REGION_FORMAT_PHASE12_20260521.md`
- Current phase status: Phase 12 complete
- Next phase: Phase 13 — Governance + User-Created Expansion System

## Purpose
Define the first project-specific region/chunk/tile data format for canon-driven map loading.

## Canonical Identity Fields
Every region manifest should include:

```json
{
  "schema_version": "phase12.20260521",
  "manifest_type": "world_region",
  "universe_id": "dev_universe",
  "sector_id": "dev_sector",
  "world_id": "dev_world",
  "region_id": "dev_frontier_region",
  "manifest_hash": "content-addressed-hash-placeholder",
  "authority_class": "canon_manifest_required"
}
```

## Coordinate Model
Coordinates are hierarchical and deterministic:

```text
universe_id
sector_id
world_id
region_id
zone_id
chunk_x
chunk_y
layer
local_tile_x
local_tile_y
```

## Zone Safety Types
Allowed Phase 12 safety tags:
- `safe`
- `frontier`
- `hostile`
- `war`
- `hardcore`
- `arena`
- `event`
- `creator_preview`

## Chunk Record Required Fields
A chunk record must define:
- chunk key
- zone ID
- coordinate
- grid width/height
- tile list or tile data reference
- collision model
- event anchors
- encounter anchors
- POI anchors
- neighbor chunks
- content hash

## Tile Record Required Fields
A tile record must define:
- x/y coordinate
- terrain type
- movement cost
- blocked flag
- line-of-sight blocker flag
- cover value
- elevation band
- hazard tag
- interaction tag

## Proposal Metadata
A region expansion proposal should include validation and governance placeholders but must not claim active canon until Phase 13+ approval.
