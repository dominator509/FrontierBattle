# LARGE WORLD + MAP SYSTEM — VERSIONED PHASE12_20260521

## Version Identity
- Versioned filename: `LARGE_WORLD_MAP_SYSTEM_PHASE12_20260521.md`
- Current phase status: Phase 12 complete
- Prior phase: Phase 11 — RPG Progression Engine complete
- Next phase: Phase 13 — Governance + User-Created Expansion System

## Current Objective
Define and scaffold the large world/map system for a clean-room, canon-driven, blockchain-governed tactical/RPG universe protocol.

## Core Rule
```text
The blockchain records which universe/region/zone/chunk manifests are canon.
The indexer mirrors verified canon for fast reads.
The engine loads, verifies, streams, and renders approved map data.
The client cache is never canonical authority.
```

## Universe Map Hierarchy
Phase 12 uses the universe-scale hierarchy already established by architecture:

```text
Universe
  Sector / Galaxy / Dimension
    World / Planet / Realm / Station / Dungeon Cluster
      Region / Continent / Megastructure / Wilderness
        Zone / City / Arena / Dungeon / Base / Port
          Chunk
            Tile / Object / Spawn / Encounter / Event / POI
```

## Region Manifest Responsibilities
A region manifest describes what a verified client may load and display for a region. It must include:
- region identity and parent world/sector references
- coordinate bounds
- status and activation references
- zone list
- chunk manifest references
- safety rules: safe, frontier, hostile, war, hardcore, arena, event
- local law and tech-policy references
- travel route references
- POI/town/dungeon references
- land-claim metadata hooks
- vehicle/mount/ship route capability tags
- minimap/visibility metadata
- content-addressed package hashes
- required schema/client capability version

## Zone Responsibilities
Zones define local behavior:
- PvP enabled/disabled/conditional
- lootable/full-loot flags
- hardcore/permadeath flags
- warning-template IDs
- bounty PvP exceptions
- contraband/tech policy references
- encounter tables
- local events
- allowed movement/travel modes
- combat-map handoff rules

## Chunk Loading Model
Chunks are the streaming unit. Chunk keys are deterministic:

```text
chunk_key = universe_id / world_id / region_id / zone_id / chunk_x / chunk_y / layer
```

Chunk records include:
- chunk coordinate
- tile grid dimensions
- tile metadata hash/reference
- collision data
- encounter anchors
- event anchors
- object/POI anchors
- minimap summary
- neighbor chunk keys
- content package hash

## Tile Metadata Model
Tiles are data-driven, not hardcoded legacy map cells. Minimum tile fields:
- coordinate
- terrain type
- biome tag
- movement cost
- blocked/passable flag
- line-of-sight blocker flag
- cover value
- elevation band
- hazard tag
- interaction tag
- safety-zone override, if any
- law/tech-policy override, if any
- combat handoff tags

## Collision and Movement
Phase 12 creates static collision and movement metadata scaffolds only. Production movement physics, navmesh optimization, multiplayer reconciliation, and dynamic physics remain future work.

## Encounter and Combat Handoff
World maps do not settle rewards. Encounter anchors may request or initiate tactical combat by referencing:
- encounter ID
- allowed factions/species/level ranges
- zone safety rules
- combat board manifest
- spawn anchors
- reward authority class
- replay/result schema version

Combat remains governed by Phase 10 deterministic result formatting and later validator/indexer settlement.

## Travel System
Travel routes support:
- foot travel
- town gates
- dungeon entrances
- vehicle/mount paths
- ship routes
- space/portal routes as future capabilities
- access requirements
- warning requirements before hostile/hardcore/lootable transitions

Travel resolution may be previewed by the client, but canonical world location changes that matter for rewards, PvP, land, or ownership must be validated according to future networking/settlement rules.

## Procedural Generation Hooks
Procedural content is allowed only through approved generator records:

```text
generator_id + generator_version + seed + input_manifest_hash + output_manifest_hash
```

Local procedural previews may exist in creator tools, but canonical procedural regions require validation and governance approval before activation.

## Handcrafted Map Loading
Handcrafted maps are represented as content-addressed chunk packages. The engine must verify package hashes against approved manifests before loading them as canon.

## Minimap Hooks
Minimap data is derived from verified chunk/region metadata. It may hide undiscovered/secret content locally, but cannot invent canon.

## Region Expansion Proposal Flow
Phase 12 creates proposal scaffolds only. A future Phase 13 governance system will decide approval. A region expansion proposal must include:
- proposed region/world/zone identifiers
- manifest hashes
- chunk bounds
- safety rules
- law/tech policies
- land claim metadata
- POI/town/dungeon metadata
- encounter and event references
- balance/anti-bot validation report references
- creator wallet/provenance reference
- governance status placeholder

## Safety / Warning Integration
The map layer must surface explicit warning hooks before:
- entering lootable PvP zones
- entering hostile zones
- entering hardcore/permadeath zones
- violating local tech/contraband rules
- crossing law boundaries that can trigger bounties
- entering areas where carried/equipped items become at-risk

Warnings are displayed through the Phase 09 GUI warning model but originate from canon-driven zone metadata.

## Authority Boundaries
- Region/chunk manifests describe canon-loaded map data.
- Local map cache is a performance mirror only.
- Map events are not reward settlement.
- Minimap state is not canonical ownership or discovery authority.
- Encounter anchors do not mint loot or XP.
- Region expansion proposals do not become canon until future governance approval.

## Clean-Room Rule
No legacy maps, named locations, art, scripts, binary layouts, proprietary tables, dialogue, or unique expression from the old games may be used.
