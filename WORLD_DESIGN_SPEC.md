# WORLD_DESIGN_SPEC.md

## Phase
PHASE 03 — New Engine + Blockchain World Vision

## Purpose
Define the first clean-room design for the new game world. The world is original and must not use the old DOS games' names, maps, factions, lore, dialogue, item lists, enemy lists, balance tables, art, or binary data.

## Plain-English Summary
The world should feel large, explorable, tactical, and persistent. Players move through regions, zones, towns, dungeons, missions, and tactical maps. The official version of the world is not whatever one client says it is. The official version comes from the blockchain world protocol and governance-approved content manifests.

---

# 1. World Design Goals

## 1.1 Player-Facing Goals
The world should support:
- large explorable overworlds
- tactical battlefields
- handcrafted story areas
- procedural or semi-procedural challenge areas
- towns/hubs/markets
- dungeons/strongholds/mission sites
- PvE campaigns
- PvP arenas or ranked zones
- seasonal or governance-approved expansions
- user-created proposals reviewed before activation

## 1.2 System Goals
The world model must be:
- data-driven
- versioned
- chunked for performance
- compatible with signed manifests
- compatible with content-addressed assets
- readable by multiple client GUIs
- verifiable against blockchain records
- expandable through governance
- safe to cache locally

---

# 2. World Hierarchy

Recommended hierarchy:

```text
World
  Region
    Zone
      Chunk
        Map
          Tile / Object / Spawn / Encounter / Event
```

## 2.0 Prologue and Origin-World Rule

All new campaigns begin in the Halls of The Creator. The Halls are not a normal world, planet, faction capital, or free-travel hub; they are the prologue creation space where the player meets The Creator, creates the main character, and confirms the starting party.

The main character's species determines the first playable world or realm. Party members may be mixed species, but they initially follow the main character to that resolved origin. Starseed is a soul-origin overlay and does not override the physical/incarnated species origin by default.

The current draft origin registry includes Alpha Primus, Omega Ultimus, Earth - Ancient Greece, Earth - Antarctic White Base, Earth - Patala / Naga-loka, Nibiru, Pleiades - Erra, Pleiades - Temmer, Zeta Reticuli, Alpha Draconis / Thuban, Orbus Media, Antares System - Khepra, Astral Plane, Arcturus, Sirius, and Machine Forge / Synthetic Network.

Each distinctive starting world or realm must also define a first playable starting area. Current canon draft starts are Aurelion Gate, Varrak Crucible, Asterion Polis, Station Borealis-7, Manidhara Court, Ekur-Nibiru, Seren-Erra, Temmer Vale, Zeta Node Nine, Thuban Dominion Spire, Stonebriar Freehold, Khepra Brood-Citadel, The Veilcourt, Calitha Light Station, Namaru Tide Temple, and Foundry Zero. These areas may use public-domain mythology, broad folklore, occult lore, New Age/contactee claim-lore, and UFO claim-lore as inspiration, but their playable content must remain FrontierBattle-original.

The Parallax Collider later unlocks approved travel across planets, star systems, dimensions, timelines, historical eras, and alternate realities. It should unlock at Act III / party level 20+ / after the first origin-world main arc through The Convergence Equation. Before that point, the first origin world remains the party's primary campaign space, with only scripted rifts, visions, dreams, or one-off story gates.

## 2.1 World
The full canonical game universe for the protocol. There should be one canonical world per protocol deployment unless governance later approves a multi-world architecture.

World record fields should eventually include:
- world ID
- protocol version
- active rule-set version
- active content manifest root
- active GUI manifest root
- governance authority/config
- supported client minimum version
- current canonical checkpoint

## 2.2 Region
A major approved area of the world.

Example generic region purposes:
- starter region
- wilderness region
- urban/hub region
- hostile frontier region
- dungeon cluster
- PvP arena region
- event/seasonal region

Do not define final lore names in Phase 03.

Region records should include:
- region ID
- parent world ID
- coordinate bounds
- required rule-set version
- region manifest hash
- activation status
- governance proposal ID that approved it
- content-addressed asset manifest reference

## 2.3 Zone
A playable sub-area inside a region.

Zone types:
- overworld zone
- town/hub zone
- dungeon zone
- mission zone
- combat arena
- shop/training/rest zone
- event zone
- editor/proposal preview zone

## 2.4 Chunk
A chunk is a small loadable piece of a zone. Chunks make large worlds practical for mobile and web.

Chunk data should include:
- chunk coordinate
- tile data reference
- collision data reference
- encounter table reference
- event trigger reference
- asset bundle references
- hash/signature/version fields

## 2.5 Map
A map is the playable layout used by exploration or combat.

Map data should include:
- map ID
- grid type
- dimensions
- tile layer references
- object references
- spawn points
- objectives
- scripted event references
- encounter references
- lighting/visual tags
- accessibility metadata

---

# 3. Map and Tile Model

## 3.1 Tactical Grid
MVP should use square-grid tactical maps while preserving future support for hex grids.

Tile properties:
- coordinate
- terrain type
- movement cost
- blocked/passable flag
- line-of-sight blocker flag
- cover value
- elevation band
- hazard type
- interaction type
- zone/chunk reference

## 3.2 Exploration Maps
Exploration maps may use tile movement, node movement, or free movement depending on final engine stack. Canonical world location still uses protocol-approved region/zone/chunk IDs.

## 3.3 Procedural Content
Procedural generation may be used only when the generator, seed rules, output validation, and activation rules are approved.

Recommended rule:
- local procedural previews are allowed for testing
- canonical procedural regions require protocol-approved generator version + seed + manifest/result hash

---

# 4. Content Domains

Canonical or governance-approved content domains:
- regions
- zones
- chunks
- map layouts
- tile definitions
- terrain definitions
- actors/archetypes
- items/equipment
- skills/abilities
- quests/missions
- encounter templates
- loot tables
- shops/markets
- factions/reputation definitions
- GUI/content display manifests
- localization manifests

Non-canonical/local-only domains:
- local graphics settings
- local keybinds
- temporary animation state
- draft editor files
- unapproved mod previews
- personal notes or client-side markers

---

# 5. World Expansion Model

## 5.1 Approved Expansion Path
Canonical expansions should follow a future flow like:

```text
creator drafts content
  ↓
local validator checks schema, balance, references, hashes
  ↓
proposal package is created
  ↓
governance proposal submitted
  ↓
review/vote/moderation/validation
  ↓
proposal accepted or rejected
  ↓
approved manifest activated by protocol rules
  ↓
indexer emits updated world view
  ↓
clients sync and display new content
```

## 5.2 Expansion Types
Potential expansion proposal categories:
- new region
- new zone inside an existing region
- new dungeon/mission pack
- new item set
- new skill set
- new enemy archetypes
- new quest/event chain
- balance patch
- GUI/manifest update
- localization pack

## 5.3 Rejection Cases
Proposals should be rejected if they:
- fail schema validation
- copy protected third-party content
- use old DOS names/assets/text/maps/data
- include malware or executable content
- break economy limits
- create unfair PvP advantage
- reference missing assets
- exceed performance budgets
- violate moderation rules
- create governance or sybil abuse risk

---

# 6. World State Authority

## 6.1 Canonical On-Chain or Protocol Records
Likely canonical records:
- approved world/region/zone/chunk IDs
- content manifest hashes
- active rule-set versions
- item definition registry
- actor/entity archetype registry
- skill registry
- quest/event registry
- ownership/permission records
- governance proposals/votes/results
- expansion activation records
- protocol/schema version records
- settlement records for important outcomes

## 6.2 Off-Chain / Content-Addressed Records
Likely off-chain but hash-verified records:
- large map bundles
- art assets
- music/audio
- localization files
- cinematic files
- large quest text bundles
- large GUI layout/icon bundles
- editor project files

The chain should store authoritative references/hashes/manifests, not necessarily every byte.

## 6.3 Runtime Client Records
Runtime records include:
- animation state
- selected unit
- current camera
- UI window state
- preview path
- hover/tap selection
- combat forecast preview
- local log buffer

Runtime records are never canonical.

---

# 7. World Interaction Loops

## 7.1 Exploration Loop
1. Client syncs verified world state.
2. Player selects/enters a region or zone.
3. Engine loads verified chunk/map data.
4. Player moves, interacts, accepts quests, shops, or enters encounters.
5. Important outcomes are recorded locally and/or submitted for validation depending on authority rules.

## 7.2 Combat Entry Loop
1. Encounter template is loaded from an approved manifest.
2. Starting state is built from canonical/local allowed state.
3. A deterministic seed is assigned.
4. Combat simulation runs through command logs.
5. Result is validated according to PvE/PvP/economy rules.
6. Rewards/progression settle locally, server-side, or on-chain depending on classification.

## 7.3 Governance Expansion Loop
1. Creator drafts content using tools.
2. Validator produces a manifest package.
3. Proposal is submitted to governance.
4. Accepted proposal becomes part of canonical world state.
5. Clients auto-sync after verifying manifest references.

---

# 8. Original Creative Direction Placeholder

Phase 03 intentionally does not name the final setting, factions, characters, items, or lore. Those must be invented later as original content.

Working identity constraints:
- retro tactical/RPG feeling
- modern readable graphics
- mobile-first clarity
- expandable persistent world
- modular content packs
- no reuse of old DOS setting/lore/names

---

# 9. Risks and Tradeoffs

## Risk: Fully On-Chain World Data Can Be Expensive
Mitigation: keep registries, hashes, approvals, ownership, and settlement on-chain; store large content in content-addressed storage with on-chain verification.

## Risk: Expansion Governance Can Be Abused
Mitigation: proposal deposits, validation gates, review queues, anti-spam controls, quorum rules, emergency pause, moderation and copyright checks.

## Risk: Mobile Clients Cannot Load Huge Worlds
Mitigation: chunked world, selective downloads, verified cache, streaming/load screens, compact manifests.

## Risk: Auto-Updating Content Can Violate Platform Rules
Mitigation: update data, layout, text, and assets through signed manifests only; executable updates go through approved app-distribution channels.

---

# 10. Phase 03 World Decision
The world will be designed as a protocol-approved, chunked, data-driven, governance-expandable world. The engine reads verified state and manifests. Canonical world changes require protocol/governance approval.
