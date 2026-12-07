# Ekur-Nibiru — Starting Area Design

Authority: `preview_only`. Canon status: `draft_local`. Not canonical, not settlement authority.
World: `nibiru` · Area: `nibiru_ekur_nibiru` · Profile: `imperial_archive_capital` · Safety: `origin_safe`
Species route: Anunnaki (`anunnaki`), `sidegrade_ancient_lineage`

Reusable template for the other 16 starting areas is at the end of this document.

---

## 1. Concept

Ekur-Nibiru is a **stepped archive-capital**: a mountain-city built as seven concentric
tiers rising to a summit temple. It is an empire's memory made architecture — every tier
stores a different *kind* of record, and access to a tier is a statement about your rank
in the bloodline order.

The central design tension: **the city's archive is its power and its vulnerability.**
The Home Order controls the tiers because it controls the records. The Pressure Front
exists because there are houses whose lineages are recorded in the lower tiers — and
lower tiers flood first.

Mesopotamian divine-mountain and temple language grounds the naming; the city, factions,
and politics are original.

### Design pillars

1. **Vertical rank = social rank.** You physically climb the hierarchy. Height is the
   primary visual and mechanical read of status.
2. **Records are weapons.** The archive is not scenery; its contents drive the conflict.
3. **The celestial engine is infrastructure, not decoration.** It powers the city and is
   why the city is where it is.
4. **Safe start, visible danger.** `origin_safe` for arrival; the frontier is reachable
   and legible, never accidental.

### Tone

Monumental, dry, legalistic, and quietly frightened. Ceremony over the record-keeping
that everyone knows is failing.

---

## 2. Topography

The city occupies a **basin-and-plateau** site, not flat ground. This gives the tile
layer real meaning (elevation, line-of-sight, cover) rather than decorative variety.

| Feature | Description | Tile expression |
| --- | --- | --- |
| **Ekur Mound** | Central stepped massif, ~7 tiers | High `elevation`, `blocks_los` on tier walls, stairs as the only low-cost ascent paths |
| **The Lapis Canal** | Processional water channel spiralling the mound | High `movement_cost` to cross, `blocks_los: false`, `cover: partial`, bridges as pinch points |
| **Archive Terraces** | Shelf districts cut into the mound's south face | Broad walkable `elevation` bands, dense cover from shelving, chokepoints at terrace gates |
| **The Dry Quays** | North flats where the canal once reached open sky | Lowest elevation, open sightlines, sparse cover, fastest travel |
| **Cedar Spine** | Ridgeline east, the city's timber and boundary | `movement_cost` high, `cover: heavy`, natural frontier edge |
| **The Sink** | Subsided western quarter over flooded lower archive | Broken ground, `blocked` cells from collapse, unstable footing |

**Terrain vocabulary** (maps to `tiles[].terrain`): `plaza`, `stair`, `terrace`,
`archive_floor`, `canal_bed`, `canal_bridge`, `dry_quay`, `cedar_grove`, `rubble`,
`flooded_vault`, `scribal_hall`, `processional_way`, `engine_gantry`.

Every tile carries the required Phase 12 fields:
`terrain`, `movement_cost`, `blocked`, `blocks_los`, `cover`, `elevation`.

### Topography rules

- **Altitude is earned.** Low-cost ascent exists only at sanctioned stairs; climbing
  terrace walls directly costs heavily or is `blocked`. This makes the social hierarchy
  mechanically real.
- **Line of sight favours height.** Holding a high terrace should let you see and be
  seen — which is a liability as often as an advantage.
- **Water divides.** The canal separates tiers and forces bridge crossings. These are the
  natural ambush and checkpoint locations.
- **Blocked cells tell a story.** Collapsed archive and flooded vaults are `blocked` or
  high-cost, and their distribution should read as neglect, not randomness.

---

## 3. Zones

Seven zones, each a `zone_id` with a `safety` enum from the Phase 12 schema. Zone
safety drives the existing warning system (`warning_required`, `enters_hostile_zone`,
`makes_inventory_at_risk`) — no new mechanism needed.

| # | Zone id | Name | Safety | Role |
| --- | --- | --- | --- | --- |
| 0 | `ekur_arrival_court` | Arrival Court | `safe` | Arrival spawn, mentor, first law briefing |
| 1 | `ekur_dry_quays` | The Dry Quays | `safe` | Commerce, outfitting, portal nexus |
| 2 | `ekur_lower_archive` | Lower Archive Terraces | `frontier` | Public records, the Sink's edge, first real risk |
| 3 | `ekur_scribal_quarter` | Scribal Quarter | `frontier` | Crafting, inscription, faction recruitment |
| 4 | `ekur_canal_rings` | Canal Rings | `frontier` | Processional route, bridges, checkpoints |
| 5 | `ekur_upper_archive` | Upper Archive | `hostile` | Restricted records, wardens, real mobs |
| 6 | `ekur_summit_engine` | Summit & Celestial Engine | `hostile` | Climax district, engine gantry, act boss space |
| 7 | `ekur_cedar_spine` | Cedar Spine Frontier | `war` | Wilderness edge, procedural filler, travel onward |

`safe` zones carry no loot risk. Entry into `hostile`/`war` sets
`warning_required: true` — the client already renders this.

---

## 4. Chunk plan

Region `bounds`: 16×16 chunks per zone maximum, `layer` 0 primary. Chunk size
**16×16 tiles** (`tileSpan` 16/16), matching the existing coordinate-registry fixture.

| Zone | Chunk grid | Count | Notes |
| --- | --- | ---: | --- |
| Arrival Court | 2×2 | 4 | Fully walkable, single gate out |
| Dry Quays | 3×3 | 9 | Portal nexus at centre chunk |
| Lower Archive | 4×3 | 12 | Terraces; the Sink occupies 3 chunks |
| Scribal Quarter | 3×3 | 9 | Dense cover, faction halls |
| Canal Rings | 2×6 | 12 | Ring segment; bridges at chunk seams |
| Upper Archive | 3×3 | 9 | Gated; stairs-only ascent |
| Summit & Engine | 2×2 | 4 | Vertical, gantry traversal |
| Cedar Spine | 6×6 | 36 | **Procedurally filled** (see §7) |

Total authored chunks: **59**. Procedural: **36**.

`neighbor_chunks` should be populated so the minimap and `select_chunk()` adjacency work;
`travel_routes` connect zones, and `poi_refs` mark portals.

---

## 5. Encounter design

Encounters are **chunk anchors**, per the existing mechanism:
`encounter_anchors[].encounter_id` → `combat_board_ref` → tactical board via
`build_combat_session_handoff()`.

### NPCs (canon, already defined — do not rename)

| NPC id | Role | Protected | Function |
| --- | --- | --- | --- |
| `nibiru_ekur_nibiru_mentor` | `mentor_contact` | yes | Onboarding, law briefing, first tutorial |
| `nibiru_ekur_nibiru_authority` | `local_authority` | yes | The Warden — gates, permits, tier access |
| `nibiru_ekur_nibiru_first_conflict_actor` | `first_conflict_actor` | **no** | Pressure Agent — the first fightable actor |

### Mob families

Named to the city's logic rather than generic fantasy. Each family occupies a zone band.

| Family | Zone band | Concept | Respawn class |
| --- | --- | --- | --- |
| **Cinder Scribes** | Lower Archive, Scribal | Archive workers burned by a record-fire; still filing | `common` |
| **Ledger Wardens** | Canal Rings | Enforcement constructs that audit anyone crossing | `elite` |
| **Tier Censors** | Upper Archive | Rank-checking sentinels; hostile if your standing is wrong | `elite` |
| **Ash-Bound Houses** | The Sink | Bloodline remnants of a flooded lower house | `common` |
| **Gantry Custodians** | Summit | Engine maintenance constructs | `rare` |
| **Pressure Agents** | Cedar Spine, Quays | Pressure Front operatives, humanoid, faction-linked | `faction` |
| **Cedar Marauders** | Cedar Spine | Wilderness raiders, procedural-friendly | `common` |

### Encounter structure

Each `encounter_id` resolves to one tactical board. Boards are seeded from the chunk
coordinate so the same anchor yields the same board — consistent with the determinism
spine.

- **Fixed encounters** — hand-authored, at authored anchors. Act-critical: the mentor
  tutorial, the Warden checkpoint test, the engine district climax.
- **Wilderness encounters** — procedural, Cedar Spine only, seeded from chunk
  coordinate.

---

## 6. Loot and settlement

**Loot does not drop into the world.** This is a hard constraint from
`phase10_death_workflow_matrix`:

- `requiresSettlementBeforeOfficialLoot: true`
- `clientCanApplyOfficialLoot: false`

So the model is **escrow, not drop**:

```
mob defeated
  → combat_result: loot_eligibility_pending: true, settlement_required: true
  → lootable_corpse_escrow_handoff
  → settlement pipeline grants the entitlement
  → client reflects the result; it never grants it
```

### Loot table design (new — no schema exists yet)

Because no loot schema exists in the repo, this layer needs a new schema before it can be
authored as content. Proposed shape, deliberately minimal:

| Field | Purpose |
| --- | --- |
| `loot_table_id` | Stable id |
| `mob_family` | Which family drops it |
| `entries[]` | `item_id`, `weight`, `quantity_min/max` |
| `guaranteed[]` | Always-dropped entries |
| `authority_class` | Always `settlement_required` |
| `eligibility` | Participation rules (e.g. party contribution) |

**Drops are flagged, not instant.** Signature items should be tied to the city's fiction —
inscribed tablets, engine fragments, house seals — and each should be a *claim* the
settlement layer validates.

---

## 7. Respawn: deterministic and seed-driven

Matches `DeterministicRandom` and the hash spine, so respawn never breaks replay or
`DeterministicStateHasher`.

```
respawn_key = hash(chunk_key, anchor_id, world_tick_bucket)
```

- On entering a chunk, each anchor is evaluated against the current **world tick bucket**.
- If `respawn_key` satisfies the family's respawn class threshold, the encounter is live.
- No wall-clock state is introduced — the simulation stays a pure function of tick, seed,
  and content.

| Class | Live again |
| --- | --- |
| `common` | next tick bucket |
| `elite` | +2 buckets |
| `rare` | +6 buckets |
| `faction` | +1 bucket, faction-standing gated |
| `boss` | once per bucket, never twice |

This means a player who clears a chunk and lingers will not see instant repops, and a
player who returns later sees a freshly-seeded population. Deterministic, predictable,
replay-safe.

---

## 8. Portals and fast travel

`travel_routes` already exist in the region manifest, and `evaluate_travel_to_zone()`
already gates them. Build on both.

| Route type | From → To | Gate |
| --- | --- | --- |
| **Nexus** | Dry Quays ↔ other capitals | Unlocked after Act I origin quest |
| **Tier stair** | Arrival → Lower Archive → Canal Rings | Warden permit (tier access) |
| **Engine lift** | Canal Rings → Summit | Act progress |
| **Cedar gate** | Dry Quays → Cedar Spine | Warning acknowledgement |
| **In-city portal** | Scribal Quarter ↔ Upper Archive | Faction standing |

Crossing into `hostile`/`war` must raise the existing warning and set inventory-at-risk
flags where the zone demands it. Fast travel between capitals becomes the spine of the
large-world feel without changing the movement model.

---

## 9. Schema mapping

Two interoperating layers. Both must be satisfied.

**A. Phase 12 content layer** (snake_case, topography — `world_region_manifest` +
`world_chunk`)

- region: `schema_version` `phase12.20260521`, `manifest_type` `world_region`,
  `universe_id`, `sector_id`, `world_id` `nibiru`, `region_id`, `authority_class`,
  `coordinate_bounds`, `zones`, `chunks`, `travel_routes`, `poi_refs`, `manifest_hash`
- chunk: `chunk_key`, `zone_id`, `coordinate`, `grid`, `tiles[]` (with the six required
  tile fields), `collision`, `encounter_anchors`, `event_anchors`, `poi_anchors`,
  `neighbor_chunks`, `content_hash`

**B. Coordinate registry layer** (camelCase, authority — records with hashes)

- region record: `regionId`, `recordId`, `parentWorldRecordId`, `bounds`,
  `manifestHash`, `assetManifestRef`, `status`, `approvalProposalId`
- zone record: `zoneId`, `…`, `manifestHash`
- chunk record: `chunkKey`, `zoneRecordId`, `coordinate`, `tileSpan`, `contentHash`,
  `collisionHash`, `status`

**Hash authority:** `tools/world/phase12_coordinate_registry_hook_validator_20260608.ts`
is the source of truth — `computePhase12CoordinateChunkContentHash`,
`…CollisionHash`, `…RegionManifestHash`, `…ZoneManifestHash`. Do not hand-write hashes;
generate them with that tool's own functions so they validate.

**Also required:** the `worlds[]` entry in `dev_seed_universe_package.json` for
`nibiru` currently dangles — `starting_area_maps` reference `world_id: nibiru` but the
`worlds` array holds only `dev_world_01`. That reference must be repaired.

---

## 10. Open gaps to resolve

1. **No loot schema exists.** Must be authored before loot table content.
2. **No mob/NPC combat-stat schema exists** beyond the tactical board encounter shape.
3. **`respawn` is undefined repo-wide** — §7 is a proposal, not an existing contract.
4. **`recordId` / `parentWorldRecordId` semantics** need confirmation: the registry
   fixture uses deterministic `0xaaa…`-style ids, and it is unclear whether these must be
   derived, registered, or are placeholders.
5. **Act I quest linkage** — `act_i_origin_quests` has 16 entries; Ekur-Nibiru's must be
   read and the district plan made to serve it.

---

## 11. Template for the other 16 starting areas

Each follows the same eight steps. Only §1 concept and §2 topography are genuinely bespoke.

1. **Read canon** — `starting_areas[id]`, `starting_area_maps[area_id]`,
   `origin_npcs`/`factions`/`laws` for that area, and its `act_i_origin_quests` entry.
   Never invent names that already exist.
2. **State the concept and 3–4 design pillars** in one paragraph each.
3. **Derive topography from the profile.** The `tech_magic_profile` implies the site:
   `subterranean_jewel_court` → cavern tiers; `living_hive_citadel` → organic growth;
   `healing_light_station` → orbital ring; `synthetic_awakening_foundry` → assembly
   vaults. Topography must create *mechanical* consequences, not decoration.
4. **Lay out zones** with schema `safety` values, 5–8 per area.
5. **Plan chunks** per zone at 16×16 tiles, marking which are procedural.
6. **Place encounters** — reuse the three canon NPCs, then define 4–7 mob families in the
   city's own idiom, each with a respawn class.
7. **Route loot through settlement.** Always. Mark eligibility, never grant.
8. **Draw the travel graph** — tier gates, one onward frontier gate, one cross-capital
   nexus.

### Anti-patterns to avoid

- Copying Ekur-Nibiru's tiered-archive structure onto other cities. Each profile implies a
  different geometry; a hive, a tide temple, and an archive must not share a skeleton.
- Naming mobs after real-world peoples, faiths, or living traditions.
- Treating `safe` as boring. Home zones carry faction, law, and voice.
- Inventing hashes or ids by hand.
