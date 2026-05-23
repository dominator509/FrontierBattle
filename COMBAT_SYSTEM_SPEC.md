# COMBAT_SYSTEM_SPEC.md

## Phase
PHASE 03 — New Engine + Blockchain World Vision

## Purpose
Define the original tactical combat vision for the new engine. This is a clean-room combat design. It does not copy legacy source code, formulas, enemy lists, names, messages, maps, art, or balance data.

## Plain-English Summary
Combat should be turn-based, tactical, readable, and deterministic. The player should understand where units can move, what actions are available, what the likely result is, and why something happened. The engine should be able to replay battles exactly from commands, seed, starting state, and rule versions.

---

# 1. Combat Goals

## 1.1 Player Goals
Combat should provide:
- clear movement and targeting
- meaningful positioning
- readable terrain/cover/elevation effects
- distinct unit roles
- tactical skill choices
- useful combat forecast
- fast mobile-friendly turns
- dramatic but not confusing feedback

## 1.2 System Goals
Combat must support:
- deterministic simulation
- command logs
- replay verification
- PvE and PvP modes
- data-driven abilities and actors
- balance iteration
- future on-chain/off-chain result validation
- desync detection
- AI command generation

---

# 2. Board Model

## 2.1 MVP Board Type
MVP combat uses a square grid.

Reasons:
- easy to understand
- easier mobile touch selection
- easier pathfinding
- easier editor support
- easier first implementation

Future support:
- rules layer should not block a later hex-grid adapter.

## 2.2 Tile Properties
Each combat tile can define:
- coordinate
- movement cost
- passability
- occupancy rules
- line-of-sight blocking
- cover value
- elevation band
- hazard effect
- objective/interactable reference
- spawn/deployment marker

## 2.3 Movement
Movement should be budget-based and deterministic.

Movement rules:
- unit has movement points
- path cost is sum of tile costs
- blocked tiles cannot be entered unless special rules allow it
- occupied tiles cannot be entered unless pass-through/swap is legal
- hazard effects trigger at defined timing windows
- previews must show reachable tiles before commit

## 2.4 Line of Sight and Targeting
Targeting should be explicit and testable.

Target rules may include:
- range
- line of sight
- line of effect
- elevation modifier
- cover modifier
- ally/enemy/empty-tile restrictions
- area-of-effect shape

---

# 3. Unit Model

## 3.1 Actor Archetype
Reusable definition:
- base stats
- allowed equipment slots
- skill list
- role tags
- AI profile
- visual reference
- size/footprint

## 3.2 Combat Instance
Live battle unit:
- actor instance ID
- archetype ID
- owner/controller
- position
- facing, if used
- current HP/resource values
- statuses
- cooldowns
- temporary modifiers
- command history

## 3.3 Roles
Generic role categories:
- defender
- striker
- ranged specialist
- support/medic
- controller/debuffer
- scout/mobile unit
- summon/deployable
- boss/elite enemy

These are design tags, not copied classes.

---

# 4. Turn Structure

## 4.1 Recommended MVP Turn Model
Use initiative-based alternating turns or round-based initiative.

MVP recommendation:
- combat begins by building an initiative order from unit stats and deterministic tie breakers
- each active unit gets a turn
- on turn, unit may move and perform one primary action, plus optional bonus/reaction rules later
- end-of-turn effects resolve at deterministic timing points

## 4.2 Turn Phases
A unit turn should have clear phases:
1. Start-turn effects
2. Command selection
3. Movement preview
4. Movement commit
5. Action preview
6. Action commit
7. Reaction/trigger resolution, if any
8. End-turn effects
9. Initiative advances

## 4.3 Deterministic Tie Breakers
Ties should be resolved by stable values such as:
- initiative stat
- team priority rule
- actor instance ID
- seed-derived but recorded deterministic roll

Never rely on unordered map iteration or device-dependent behavior.

---

# 5. Actions and Skills

## 5.1 Basic Action Types
- move
- basic attack
- skill/ability
- defend/guard
- use item
- interact/objective
- wait/end turn

## 5.2 Skill Definition Fields
A future skill schema should include:
- skill ID
- display metadata reference
- tags
- allowed actor/equipment requirements
- target type
- range
- area shape
- cost
- cooldown
- accuracy/resistance model
- damage/healing/status payload
- timing window
- animation/VFX reference
- balance version

## 5.3 Status Effects
Status effects should be data-driven.

Possible status categories:
- damage over time
- healing over time
- movement change
- accuracy/evasion change
- armor/resistance change
- action restriction
- turn-order change
- visibility/stealth change
- morale/focus change

Status fields:
- status ID
- duration
- stack rule
- tick timing
- removal condition
- source actor
- resistance/cleanse tags

---

# 6. Combat Resolution

## 6.1 Formula Policy
Phase 03 does not finalize numeric formulas. Formulas must be original, simple, documented, and testable in later phases.

## 6.2 Resolution Pipeline
Recommended pipeline:
1. Validate command legality.
2. Resolve movement/path if applicable.
3. Validate target legality.
4. Build deterministic random context if needed.
5. Apply hit/evade/block/resist rules.
6. Apply damage/healing/status effects.
7. Resolve deaths/downed states.
8. Resolve triggers/reactions.
9. Record event log.
10. Update command log hash/state hash.

## 6.3 Combat Forecast
Before committing an action, UI should show:
- target validity
- expected damage/healing range or exact deterministic preview when legal
- hit/resist chance if randomness is used
- status effect chance
- resource cost
- cooldown impact
- danger warnings

For PvP, forecast should avoid leaking hidden information.

---

# 7. Determinism and Replay

## 7.1 Required Replay Inputs
A battle should replay from:
- combat rules version
- manifest version
- map hash
- starting state hash
- deterministic seed
- ordered command log

## 7.2 Command Log Format Concept
A command log entry should include:
- sequence number
- actor instance ID
- command type
- target coordinates/IDs
- selected skill/item ID
- client timestamp for diagnostics only
- deterministic validation data
- signature, if needed

## 7.3 Event Log vs Command Log
- Command log: player/AI decisions submitted to simulation.
- Event log: what happened after deterministic resolution.

Both matter for debugging and PvP validation.

---

# 8. PvE and PvP Authority

## 8.1 Solo PvE
Solo PvE can run locally for responsiveness. Canonical rewards should still be classified:
- local-only rewards: safe for solo/offline progression
- verified rewards: need server/indexer/protocol validation
- on-chain rewards: ownership/economy/governance-sensitive

## 8.2 PvP
PvP cannot trust client-only reports.

Recommended architecture:
- off-chain fast match execution
- deterministic command logs
- authoritative validator/server or peer-verifiable replay
- anti-cheat checks
- on-chain settlement only for ranked state, tournament state, wagers, or rewards where practical

Do not put every combat frame on-chain.

## 8.3 Desync Handling
When clients disagree:
- stop ranked settlement
- compare state hashes
- request replay validation
- identify first divergent command/event
- mark match invalid if unrecoverable
- report diagnostic bundle without private secrets

---

# 9. AI Combat Model

AI should generate legal commands through the same command interface as players.

MVP AI priorities:
- attack reachable vulnerable target
- move into range
- avoid obvious hazards
- use simple support ability when ally is low
- capture/defend objective if objective mode is active

Advanced AI later:
- behavior trees
- utility scoring
- squad tactics
- difficulty profiles
- deterministic AI seed/replay support

---

# 10. Win/Loss Conditions

Possible objective types:
- defeat all enemies
- survive rounds
- reach extraction
- protect unit/object
- capture points
- disable objective
- boss defeat
- escape with item

Win/loss definitions must be data-driven and manifest-approved for canonical encounters.

---

# 11. Testing Requirements for Later Phases

Future tests must cover:
- movement range
- pathfinding
- blocked terrain
- hazards
- line of sight
- targeting legality
- turn order
- status duration/stacking
- damage/healing resolution
- death/downed behavior
- command replay determinism
- same seed/same commands/same result
- invalid command rejection
- PvP desync detection

---

# 12. Phase 03 Combat Decision
The combat system will be deterministic, command-log driven, square-grid first, data-driven, and separated from rendering. PvP uses off-chain fast execution with validation and selective on-chain settlement rather than fully on-chain moment-to-moment combat.
