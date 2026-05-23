# MECHANICS_SPEC.md

## Phase
PHASE 02 — Clean-Room Mechanics Abstraction

## Purpose
This document defines original mechanics for a new tactical/RPG engine and future autonomous blockchain world protocol. It converts broad lessons from the Phase 01 forensic report into fresh design rules without copying old code, assets, text, names, maps, formulas, item lists, enemy lists, balance tables, or proprietary data.

## Plain-English Summary
The new game should feel like a modern retro tactical RPG: the player controls a small crew across exploration zones and tactical battles, makes meaningful build/equipment choices, completes missions, encounters enemies, earns progression, and interacts with a persistent world whose canonical state is governed by a blockchain protocol.

The important split remains:

```text
Blockchain World Protocol
  The official source of truth for approved world regions, item definitions, entity archetypes,
  rule versions, content manifests, ownership/permissions, expansion approvals, and canonical state.

Game Engine + Clients
  The software that reads verified world data, renders it, runs deterministic simulations,
  collects player input, caches data locally, and submits valid state changes back to the protocol.
```

This mechanics spec is chain-agnostic. It prepares the design for the blockchain decision in Phase 04 but does not select a chain.

---

# 1. Clean-Room Design Boundaries

## Allowed Inputs
The project may use the DOS archives only to understand broad categories that were common to retro tactical/RPGs:
- party-based play
- exploration
- tactical encounters
- inventory and equipment
- enemies and AI
- shops/training/rest-style flows
- save/load concepts
- segmented world/content resources

## Prohibited Reuse
The new project must not reuse or reproduce:
- original source code or binary logic
- original file formats as production formats
- original art, sprites, music, sounds, maps, layouts, or UI frames
- original names, dialogue, story, setting, factions, items, enemies, classes, skills, or lore
- original combat formulas, stat tables, encounter tables, level curves, item values, or economy values
- original interface text, combat messages, or quest text

## Resulting Design Rule
Every mechanic below is written as a new system rule. Later implementation should be based on this spec and new schemas, not on original DOS resources.

---

# 2. Core Gameplay Pillars

## Pillar 1 — Tactical Clarity
Every combat decision should be readable: where units can move, what they can target, why an action succeeds or fails, and what changed after the action.

## Pillar 2 — Deterministic Simulation
Tactical combat and important world events should be reproducible from:
- starting state
- rule-set version
- content manifest version
- random seed
- ordered player/AI commands

This supports replays, debugging, PvP validation, desync detection, and possible on-chain/off-chain settlement.

## Pillar 3 — Data-Driven Content
Stats, abilities, items, enemies, maps, quests, and encounters should be defined by original schemas. The engine should consume data; it should not hard-code most content.

## Pillar 4 — Canonical World Separation
The engine can display, simulate, and cache. It does not invent canonical world truth. Canonical world data comes from blockchain-approved records, approved manifests, and future governance rules.

## Pillar 5 — Mobile-First, Cross-Platform Later
Mechanics should work with touch, controller, keyboard/mouse, and web/desktop clients. Combat commands should be simple enough for mobile but deep enough for tactical planning.

---

# 3. Game Modes

## 3.1 Solo PvE Campaign
A player or party explores approved regions, completes missions, fights AI-controlled enemies, earns rewards, and advances progression. Solo progress may be local-only, on-chain, or hybrid depending on Phase 04/07 decisions.

Recommended default for production:
- deterministic local simulation for moment-to-moment play
- signed/verified content manifests
- optional server/indexer validation for major rewards
- on-chain settlement only for canonical rewards, ownership, rare items, governance-relevant achievements, and persistent world-state changes

## 3.2 PvE Skirmish / Challenge Missions
Repeatable battles generated from approved encounter templates. Useful for testing, onboarding, events, and seasonal content.

## 3.3 PvP Tactical Matches
Players fight using approved units/loadouts/rules. PvP should not trust client-reported outcomes by default.

Recommended default:
- fast off-chain match execution
- deterministic command log
- authoritative validator/server or peer-verifiable replay
- on-chain recordkeeping/settlement for ranked outcomes, wagers, rewards, or tournament state only when practical

## 3.4 Local Sandbox / Editor Preview
Unofficial or draft content may run locally for testing, but it is not canonical until approved through governance/protocol rules.

---

# 4. Tactical Map Model

## 4.1 Board Types
The engine should support both square grids and hex grids at the rules layer, but MVP should choose one primary board type later.

Recommended MVP default: square grid with optional diagonal movement rules.

Reason:
- easier mobile interaction
- easier pathfinding implementation
- easier map editing
- simpler first prototype
- can later extend to hex maps if needed

## 4.2 Tile Data
Each tile should have original metadata such as:
- coordinate
- terrain type
- movement cost
- elevation or height band
- cover value
- visibility blocker flag
- occupancy rules
- hazard flag
- interactable reference
- region/zone/chunk ID
- content manifest version

## 4.3 Terrain Categories
Use generic original categories, not legacy map assets:
- open
- rough
- blocked
- hazardous
- elevated
- low cover
- high cover
- water/void/special traversal
- objective/interactable
- spawn/deployment

## 4.4 Movement Cost
Movement should be budget-based:

```text
remaining_movement = unit.move_points - sum(tile_costs_along_path)
```

Rules:
- blocked tiles cannot be entered unless the unit has a valid traversal ability
- rough terrain costs more movement
- hazards may apply status effects or damage after entry/end-turn
- occupied tiles cannot be entered unless rules allow passing-through or swapping
- elevation may add movement cost or require special access

This formula is original and provisional.

## 4.5 Zone/Chunk Boundaries
Large maps should be split into zones and chunks. The tactical map uses only the relevant local chunk data during an encounter, while the broader world map remains a separate system.

Blockchain implication:
- canonical region/zone/chunk records should be approved by protocol/governance
- clients cache verified chunks for performance
- local chunk cache is not canonical

---

# 5. Units, Actors, and Party Model

## 5.1 Actor Definition
An actor is any controllable or simulated entity that can exist on a map or in progression state.

Actor categories:
- player character
- companion/party member
- enemy combatant
- neutral NPC
- summon/deployable
- vehicle/drone/construct, if future design needs it
- environmental hazard or objective actor

## 5.2 Actor Archetype vs Actor Instance
Separate definitions from live instances:

```text
Actor Archetype
  Reusable template: base stats, tags, allowed skills, equipment slots, AI profile, visual references.

Actor Instance
  Live unit: current HP, position, level, equipment, statuses, command history, ownership/progression data.
```

Blockchain implication:
- archetypes may be canonical registry entries
- important player-owned instances may be canonical or hybrid
- temporary combat instances can be local/off-chain unless they produce canonical outcomes

## 5.3 Party Structure
The player party should be a small squad for tactical readability.

Recommended initial range:
- active combat squad: 3–6 units
- reserve roster: larger, unlocked over time
- deployment rules: mission-specific capacity, role limits, or power budget

## 5.4 Roles
Use generic gameplay roles rather than copied classes:
- frontline defender
- mobile striker
- ranged specialist
- support/medic
- controller/debuffer
- engineer/utility
- scout/infiltrator
- commander/buffer

Role names are placeholders. Final role names should be original and setting-specific in later world design.

---

# 6. Original Stat Model

## 6.1 Primary Stats
Use a compact stat set that is easy to explain and test.

Recommended draft stats:

| Stat | Meaning | Used For |
|---|---|---|
| Vitality | toughness/body condition | max health, resist injury |
| Focus | discipline/mental control | accuracy, ability reliability, resist panic/confusion |
| Agility | movement/reflex | initiative, evasion, movement interactions |
| Precision | aim/technical control | ranged accuracy, critical chance, technical tasks |
| Power | physical/energy output | weapon damage, forceful actions |
| Insight | tactics/sensing/problem-solving | detection, skill checks, support abilities |
| Resolve | morale/willpower | resist fear, status recovery, leadership effects |

These are new provisional stats and not copied from the DOS reference.

## 6.2 Derived Stats
Derived stats are calculated from primary stats, level, equipment, statuses, and rule-set version.

Recommended derived stats:
- max_health
- action_points
- move_points
- initiative
- accuracy_bonus
- defense
- evasion
- critical_chance
- critical_resistance
- status_resistance
- tech_rating
- carry_capacity

## 6.3 Health and Defeat
A simple model should be used first:

```text
health > 0      = active
health <= 0     = downed or defeated, depending on mode
mission rules   = determine injury, recovery, permadeath, or retreat outcome
```

Do not decide permanent injury or permadeath globally yet. That belongs in RPG progression and campaign design.

## 6.4 Action Economy
Recommended MVP:
- each unit gets one turn when its initiative slot arrives
- each turn provides an action budget
- common choices: move, attack, use ability, interact, guard/overwatch, reload/prepare, item use

Potential action-point model:

```text
turn_budget = 2 major action points + movement budget
```

Examples:
- move + attack
- attack + move
- ability + move
- double move
- interact + move
- guard + reposition

The exact action economy should be tested in Phase 10.

---

# 7. Turn Order and Initiative

## 7.1 Recommended MVP Turn Model
Use round-based initiative:

1. At encounter start, each unit receives initiative score.
2. Units act from highest to lowest initiative.
3. Ties are resolved deterministically using actor ID and seed.
4. At the end of the round, temporary effects tick down.
5. Repeat until win/loss/escape condition is met.

## 7.2 Initiative Formula
Provisional original formula:

```text
initiative_score = base_speed + agility_modifier + equipment_modifier + status_modifier + seeded_tiebreaker
```

The seeded tiebreaker must be deterministic and replayable.

## 7.3 Alternative Future Turn Models
Future phases may evaluate:
- alternating team turns
- timeline/charge-time system
- simultaneous planning with deterministic resolution
- action-speed cost system

Recommendation: start simple with round-based initiative to reduce bugs and make PvP validation easier.

---

# 8. Movement and Pathfinding

## 8.1 Movement Range
Movement range is based on move points and tile costs. The engine should display reachable tiles clearly.

## 8.2 Path Rules
A valid path must:
- start from the actor's current tile
- only pass through tiles the actor can traverse
- not exceed movement budget
- respect occupancy, elevation, hazards, and zone boundaries
- produce the same result on every client for the same state/rules

## 8.3 Pathfinding Algorithm Expectation
Future implementation should likely use A* or Dijkstra depending on use case:
- Dijkstra for reachable-area highlighting
- A* for path-to-target planning

No legacy pathfinding should be copied.

---

# 9. Line of Sight, Cover, and Targeting

## 9.1 Visibility
A unit can target another unit only if the target is within range and line-of-sight rules allow it, unless the ability ignores or modifies those rules.

## 9.2 Cover
Cover should reduce chance to hit or reduce damage, not make targeting impossible by default.

Recommended cover model:
- no cover: no penalty
- low cover: moderate accuracy penalty
- high cover: strong accuracy penalty or damage reduction
- full blocker: blocks line of sight

## 9.3 Targeting Types
Abilities can target:
- single actor
- tile
- line
- cone
- radius/area
- self
- ally
- enemy
- object/interactable

## 9.4 Friendly Fire
Friendly fire should be rules-configurable by mission mode:
- off for early onboarding
- partial for advanced PvE
- strict for PvP/hardcore modes

---

# 10. Combat Resolution

## 10.1 Attack Flow
Original generic attack flow:

```text
validate command
  -> validate actor can act
  -> validate target/range/line of sight/resource cost
  -> compute hit chance
  -> roll deterministic RNG
  -> apply hit/miss/graze/critical result
  -> compute damage or effect
  -> apply armor/resistance/cover/status modifiers
  -> update actor states
  -> append result to command log
```

## 10.2 Hit Chance
Provisional original formula:

```text
hit_chance = base_accuracy
           + attacker_accuracy_bonus
           - defender_evasion
           - cover_penalty
           + range_modifier
           + status_modifier
```

Clamp to a minimum and maximum to avoid impossible or guaranteed outcomes unless an ability explicitly allows it.

Recommended draft clamp:
- minimum ordinary hit chance: 5%
- maximum ordinary hit chance: 95%

These values are placeholders for testing, not copied balance data.

## 10.3 Result Bands
Recommended result types:
- miss: no primary effect
- graze: reduced effect
- hit: normal effect
- critical: amplified effect or bonus rider

## 10.4 Damage Formula
Provisional original formula:

```text
raw_damage = ability_power + attacker_power_bonus + weapon_power
mitigated_damage = max(1, raw_damage - defense_or_armor - cover_reduction)
final_damage = apply_resistance_and_status_modifiers(mitigated_damage)
```

Future phases should test whether flat mitigation, percentage mitigation, or hybrid mitigation feels best.

## 10.5 Healing and Recovery
Healing should be treated as an effect type with constraints:
- cannot exceed max health unless overheal is explicitly allowed
- can remove or reduce status effects if the ability permits it
- may be limited by charges, cooldowns, or mission supplies

## 10.6 Death / Downed / Retreat
Mode-specific defeat states:
- downed: cannot act, can be revived during mission
- defeated: removed from encounter
- injured: survives but receives post-mission penalty
- lost: removed from roster only in modes that explicitly allow high stakes

Recommendation: avoid harsh permanent loss in MVP unless optional.

---

# 11. Status Effects

## 11.1 Status Effect Structure
Each status effect should have:
- ID
- display name key
- tags
- source actor/action
- duration model
- stack rules
- stat modifiers
- start-of-turn effect
- end-of-turn effect
- removal conditions
- immunities/resistances
- deterministic ordering rules

## 11.2 Duration Models
Recommended duration types:
- immediate
- until start of source actor's next turn
- until end of affected actor's next turn
- fixed number of rounds
- until cleansed
- encounter-long
- mission-long

## 11.3 Stack Rules
Stacking must be explicit:
- no stack, refresh duration
- no stack, ignore duplicate
- stack magnitude only
- stack duration only
- stack separate instances

## 11.4 Example Generic Status Categories
Use generic categories now; final names later:
- weakened
- shielded
- marked
- slowed
- rooted
- disrupted
- burning/bleeding/poisoned-style damage-over-time
- stunned or action-limited
- hidden/stealthed
- revealed
- empowered
- guarded

These are broad RPG concepts, not legacy-specific content.

---

# 12. Skills and Abilities

## 12.1 Ability Definition
An ability is a data-defined action that a unit can perform if conditions are met.

Ability fields should include:
- ability ID
- version
- tags
- allowed users/archetypes
- target type
- range
- area shape
- action cost
- resource cost
- cooldown
- hit rules
- effect list
- animation/VFX references
- audio references
- AI usage hints
- PvP legality flag
- content manifest hash

## 12.2 Ability Categories
Recommended categories:
- basic attack
- aimed attack
- area attack
- movement skill
- defensive stance
- overwatch/reaction
- healing/support
- buff/debuff
- summon/deployable
- interact/hack/repair
- terrain manipulation
- escape/extract

## 12.3 Cooldowns and Resources
Use cooldowns and limited resources to create tactical choices:
- cooldown in turns/rounds
- charge count per encounter
- mission supply cost
- personal energy/focus resource
- item/ammo cost

## 12.4 Reaction System
Future-ready reaction hooks:
- overwatch triggers when enemy moves through visible area
- counterattack triggers when attacked in melee/range category
- guard intercept triggers when ally nearby is targeted
- hazard trigger occurs on tile entry/end turn

Reaction ordering must be deterministic.

---

# 13. Items, Equipment, and Inventory

## 13.1 Item Definition vs Item Instance
Separate item templates from owned instances:

```text
Item Definition
  Canonical template: type, tags, allowed slots, stat modifiers, ability grants, rarity, manifest refs.

Item Instance
  Specific owned object: owner, durability, upgrades, binding rules, provenance, current state.
```

Blockchain implication:
- common item definitions may be canonical registry data
- rare/unique/player-owned instances may be on-chain or hybrid
- mundane consumables may be local/session-managed depending on economy design

## 13.2 Equipment Slots
Recommended generic slot model:
- primary tool/weapon
- secondary tool/weapon
- armor/body gear
- utility 1
- utility 2
- accessory/module
- mission consumables

Final naming should depend on the original new setting in later phases.

## 13.3 Inventory Rules
Inventory should support:
- party inventory
- individual loadout
- carry limits by weight, slots, or mission budget
- stackable consumables
- durability/charges if desired
- safe trade/equip validation
- clear distinction between canonical and local inventory

## 13.4 Loot and Rewards
Loot should be generated from approved reward tables and deterministic seeds.

Recommended reward validation:
- local preview can show expected rewards
- authoritative reward grant must be validated by game server/indexer/protocol rules before becoming canonical
- rare or tradable items should require stronger validation than common local supplies

---

# 14. Character Progression

## 14.1 Progression Units
Progression can apply to:
- player account/profile
- party/crew
- individual characters
- equipment/items
- faction reputation
- region standing
- skill trees/archetype paths

## 14.2 Experience and Levels
Recommended MVP:
- characters earn XP from mission completion, not from farming every minor action
- levels unlock stat choices, skill choices, or equipment capacity
- hard caps or season caps reduce runaway imbalance

## 14.3 Skill Trees
Use shallow, readable trees at first:
- role-specific branches
- cross-role utility perks
- mutually exclusive choices where meaningful
- respec rules for accessibility and experimentation

## 14.4 Anti-Grind Recommendation
Reward strategic success, objectives, and challenge completion more than repetitive low-risk combat.

---

# 15. Enemies and AI Behavior

## 15.1 Enemy Archetypes
Enemy design should use original archetype roles:
- bruiser/frontline
- skirmisher
- ranged attacker
- controller
- support
- sniper/artillery
- swarm/minion
- elite/boss
- objective defender
- environmental hazard controller

## 15.2 AI Profiles
AI should be data-driven and readable.

Recommended profiles:
- aggressive: closes distance, focuses damage
- cautious: uses cover, avoids risk
- defender: protects objective or leader
- flanker: seeks side/rear angles
- support: heals/buffs/debuffs
- sniper: keeps range and sightlines
- opportunist: targets weak/downed/exposed units

## 15.3 AI Decision Scoring
Original generic AI score:

```text
action_score = objective_weight
             + expected_damage_value
             + survival_value
             + position_value
             + support_value
             + randomness_with_seed
```

This supports deterministic but less robotic behavior.

## 15.4 AI Fairness
The AI should only use information allowed by its perception profile, unless a mission explicitly defines special knowledge.

---

# 16. Map Traversal and World Progression

## 16.1 World Structure
Recommended hierarchy:

```text
World
  Region
    Zone
      Chunk
        Tactical Map / Encounter Area
```

## 16.2 Region
A large approved area with theme, rules, available activities, governance status, and content manifests.

## 16.3 Zone
A playable area inside a region. It may contain exploration nodes, encounters, shops, NPCs, events, dungeons, or mission entrances.

## 16.4 Chunk
A smaller streamed/cacheable piece of map data.

## 16.5 Points of Interest
Generic POI types:
- mission site
- settlement/hub
- resource node
- dungeon/ruin/lab/ship/fortification-style area
- faction outpost
- vendor/trainer/service
- event anomaly
- PvP arena/queue point

Final themes and names must be original.

## 16.6 Travel
Travel should be node-based or zone-based first, not fully open-world simulation at MVP.

Recommended MVP:
- overworld map with selectable discovered locations
- travel cost/time rules
- random or scripted encounters only from approved tables
- unlock regions through mission/faction/protocol conditions

---

# 17. Quests, Missions, and Events

## 17.1 Mission Definition
Mission records should include:
- mission ID
- version
- region/zone
- required content manifest
- deployment rules
- objective list
- encounter templates
- reward rules
- failure rules
- dialogue/text references, all original
- PvE/PvP/co-op flags
- replay/validation settings

## 17.2 Objective Types
Recommended generic objectives:
- defeat enemies
- survive rounds
- reach location
- escort/defend actor
- extract item/data/person
- interact with object
- disable hazard
- capture/hold zone
- escape/exfiltrate
- solve tactical puzzle

## 17.3 Event System
Events should be data-defined state transitions:

```text
condition -> effect
```

Conditions may include:
- mission started/completed/failed
- actor enters tile/zone
- item acquired/used
- faction reputation threshold
- world-state flag
- governance-approved content activation
- time/season/epoch

Effects may include:
- spawn encounter
- unlock node
- grant reward
- change faction state
- update quest step
- show dialogue/content
- submit canonical state request

## 17.4 Quest State
Quest state should be deterministic and versioned.

For canonical quests, state changes should be submitted through validated APIs/protocol transactions rather than trusted purely local saves.

---

# 18. Economy and Shops

## 18.1 Currency Model
Currency design is deferred until blockchain stack and economy goals are chosen.

Recommended design caution:
- do not make every shop action an on-chain transaction
- avoid speculative token mechanics in MVP
- keep gameplay economy fun and stable before adding market complexity

## 18.2 Shop Model
Shops/services can be represented as approved vendor definitions with inventory rules:
- static approved inventory
- reputation-gated inventory
- region-gated inventory
- rotating inventory generated from approved tables
- crafting/upgrade services
- healing/rest/resupply services

## 18.3 Reward Sources
Rewards may come from:
- mission completion
- exploration discovery
- faction milestones
- crafting
- events
- PvP rankings/tournaments
- governance-approved seasonal content

## 18.4 Anti-Abuse Rules
Economy-sensitive rewards need validation:
- anti-farming caps
- replay validation
- duplicate reward prevention
- bot detection hooks
- server/indexer/protocol reconciliation
- rare-item mint limits

---

# 19. Factions and Reputation

## 19.1 Faction Model
Factions should be original entities in the new world. They should not reuse legacy names or lore.

Faction fields:
- faction ID
- display text references
- region affiliations
- reputation scale
- vendor/service unlocks
- mission unlocks
- hostility/alliance rules
- governance/content ownership relationships, if applicable

## 19.2 Reputation
Reputation can affect:
- mission availability
- shop access
- prices or service fees
- companion availability
- regional security/hazard levels
- dialogue/event branches
- governance proposal trust signals, if later desired

## 19.3 Canonicality
High-impact reputation may be canonical/hybrid. Temporary local reputation for solo/private modes may remain local.

---

# 20. Save, Load, Cache, and Canonical State

## 20.1 State Categories

```text
Canonical Blockchain State
  Approved world records, manifests, region definitions, item definitions,
  governance records, ownership/permissions, protocol versions, important persistent outcomes.

Verified Local Cache
  Downloaded/indexed copy of blockchain-approved state and content manifests.
  Used for speed. Rebuildable. Not authoritative.

Engine Runtime State
  Current scene, UI state, animation, camera, temporary encounter state,
  local inputs, local settings, transient combat data.

Private Local Save
  Local-only solo progress, accessibility settings, graphics settings,
  draft editor content, offline test scenarios.
```

## 20.2 Save/Load Rule
The engine must always know whether a piece of state is:
- canonical
- validated pending submission
- local-only
- cache-only
- draft/unapproved

## 20.3 Offline Play
Offline play can be supported for:
- local solo mode
- draft content preview
- already cached approved content

Offline play cannot claim canonical rewards or world changes until reconnected and validated.

---

# 21. Procedural and Handcrafted Content

## 21.1 Handcrafted Content
Approved handcrafted content should be stored in original schemas and referenced by content manifests.

## 21.2 Procedural Content
Procedural content should be generated from approved algorithms, seeds, constraints, and manifests.

Canonical procedural content requires:
- approved generator version
- seed
- input parameters
- output validation
- deterministic generation across clients

## 21.3 User-Created Content
User-created content can exist in three states:

```text
Draft
  Creator-local or private-test content.

Unofficial Mod
  Optional local/private content, not canonical.

Canonical Proposal
  Submitted for validation, moderation, governance review, and possible activation.
```

---

# 22. Deterministic Replay and Command Logs

## 22.1 Command Object
Every tactical action should be representable as a command:

```text
Command
  command_id
  actor_id
  command_type
  target_data
  declared_path
  selected_ability_or_item
  client_timestamp_optional
  previous_state_hash
  player_signature_optional
```

## 22.2 Replay Record
A replay should include:
- rule-set version
- content manifest version
- initial state hash
- seed
- ordered commands
- resulting state hash
- validation metadata

## 22.3 Why This Matters
Replay support helps:
- bug reports
- desync detection
- PvP validation
- anti-cheat review
- deterministic tests
- player-facing match replays
- blockchain settlement proofs if later practical

---

# 23. Multiplayer and PvP Boundaries

## 23.1 Client Prediction
Clients may preview movement, target ranges, and likely outcomes. They must not be trusted as final authority for PvP or valuable rewards.

## 23.2 Authoritative Validation
PvP and economy-sensitive actions should be validated by one or more of:
- authoritative match server
- deterministic peer verification
- replay verifier
- indexer validation service
- on-chain settlement contract/program for final records

## 23.3 On-Chain Practicality
Do not put every animation frame, cursor move, hover, or combat click on-chain.

Potentially on-chain:
- match registration
- stake/entry fee, if any
- final validated result
- ranked record
- rare reward mint
- tournament state
- dispute proof reference

Likely off-chain:
- animation
- UI
- path preview
- moment-to-moment action selection
- full combat simulation unless chain fees/speed make it practical

---

# 24. Content Validation Rules

Future content validators should check:
- schema validity
- ID uniqueness
- version compatibility
- missing asset references
- forbidden proprietary content
- offensive/malicious content flags
- balance budgets
- map connectivity
- encounter solvability
- reward limits
- deterministic generation
- accessibility requirements
- platform performance budgets

---

# 25. Minimum Viable Mechanics Set

The first playable prototype should include:
- square tactical grid
- 3–4 player units
- 3–5 enemy units
- round-based initiative
- move + attack + guard/interact
- simple cover
- deterministic RNG
- health/downed state
- 3–5 generic abilities
- 3–5 item/equipment definitions
- one mission with objectives
- one simple zone/encounter map using placeholder assets
- command log and replay skeleton
- local-only state with clear future hooks for blockchain validation

This MVP should prove the engine loop before building complex blockchain, economy, or UGC systems.

---

# 26. Production v1 Mechanics Target

Production v1 should support:
- larger roster and party deployment
- multiple regions/zones/chunks
- data-driven missions
- item/equipment progression
- skill trees
- status effects
- AI profiles
- shops/services
- faction reputation
- deterministic replay validation
- PvE campaign loop
- basic PvP validation model
- blockchain-approved content manifests
- verified local cache
- bug/crash reports with replay/state context

---

# 27. Future / Advanced Mechanics

Advanced features after v1:
- hex maps
- co-op PvE
- asynchronous PvP
- tournaments
- user-created content governance
- procedural region proposals
- player-run services/settlements
- advanced faction wars
- seasonal events
- chain-governed world expansions
- decentralized hosting nodes
- cryptographic replay/dispute proofs

---

# 28. Open Questions for Later Phases

These are intentionally not finalized in Phase 02:
- Which engine stack should be used?
- Which blockchain/L2 should be selected?
- Which mechanics are fully on-chain, hybrid, or local-only?
- How much player progression should be tradable or owned?
- Will the primary combat board be square only or square + hex?
- What is the original setting/theme/lore?
- What is the final art style?
- What is the anti-cheat model for competitive PvP?
- What is the token/currency model, if any?
- How strict should permadeath/injury be?
- What is the governance voting/staking model?

---

# 29. Phase 02 Decisions Embedded in This Spec

1. The new mechanics are original abstractions, not clones.
2. MVP should favor a square tactical grid for speed and simplicity.
3. Combat should be deterministic and command-log driven.
4. Content should be data-driven and schema-defined.
5. The engine must distinguish canonical, cache, runtime, local, and draft state.
6. PvP/economy-sensitive outcomes must not trust the client alone.
7. Blockchain data boundaries stay provisional until Phase 04/07.
8. Original formulas in this file are placeholder design formulas and require testing.

---

# 30. Handoff Notes for Future Phases

## Phase 03 Should Use This Spec To Create
- `ENGINE_DESIGN_SPEC.md`
- `WORLD_DESIGN_SPEC.md`
- `COMBAT_SYSTEM_SPEC.md`
- `RPG_SYSTEM_SPEC.md`
- `BLOCKCHAIN_WORLD_PROTOCOL.md`

## Phase 04 Should Use This Spec To Evaluate
- deterministic simulation needs
- mobile client needs
- content manifest verification
- indexer/read-layer requirements
- smart-contract/program requirements
- governance and proposal workflow needs

## Phase 10 Should Use This Spec To Implement/Scaffold
- board representation
- movement/pathfinding
- initiative
- targeting
- combat resolution
- status effects
- command logs
- deterministic tests

## Phase 11 Should Use This Spec To Implement/Scaffold
- stats
- progression
- items
- equipment
- inventory
- rewards
- quests/factions/economy boundaries

## Verification Status
Not implemented or tested. This is a clean-room mechanics design document only.
