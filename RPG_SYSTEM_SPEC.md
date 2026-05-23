# RPG_SYSTEM_SPEC.md

## Phase
PHASE 03 — New Engine + Blockchain World Vision

## Purpose
Define the original RPG progression vision for the new tactical/RPG engine and autonomous blockchain world protocol. This spec does not copy old progression formulas, item names, classes, factions, economy values, quest text, character names, or lore.

## Plain-English Summary
The RPG layer gives players long-term reasons to care: characters improve, equipment matters, quests unlock, factions react, and rewards persist. The key design challenge is deciding which progression is local convenience, which is validated, and which belongs in canonical blockchain state.

---

# 1. RPG Goals

## 1.1 Player Goals
The RPG layer should provide:
- meaningful character growth
- clear stat improvements
- equipment choices
- skill/build choices
- quest progress
- party identity
- exploration rewards
- faction consequences
- collectible/craftable items where appropriate

## 1.2 System Goals
The RPG layer must be:
- data-driven
- balanceable
- deterministic where it affects validation
- separated from rendering
- compatible with on-chain registries
- safe against client-side reward fraud
- friendly to mobile UI
- usable in solo PvE and validated modes

---

# 2. Character Model

## 2.1 Character Archetype
A reusable definition for a type of character or unit.

Fields later may include:
- archetype ID
- role tags
- base stats
- growth profile reference
- allowed equipment slots
- allowed skill trees
- AI profile, if NPC/enemy
- visual/audio references
- rarity/tier, if needed

## 2.2 Character Instance
A specific character owned/controlled/encountered in play.

Fields later may include:
- instance ID
- archetype ID
- owner/controller reference, if canonical
- level
- experience
- current stats
- learned skills
- equipped items
- inventory references
- quest/faction flags
- injury/downed state
- cosmetic references

## 2.3 Party/Roster
Recommended structure:
- active squad: 3–6 units
- reserve roster: larger collection
- deployment limits: mission capacity, power budget, role limits, or required tags

---

# 3. Stats

## 3.1 Core Stat Categories
Use original generic stat categories, such as:
- health
- action/movement capacity
- physical attack
- technical/magical/special attack equivalent, depending on final setting
- defense/armor
- resistance
- accuracy
- evasion
- initiative
- focus/morale/resource

Final naming should wait until original creative direction is defined.

## 3.2 Derived Stats
Derived stats may include:
- max HP
- movement points
- hit chance
- critical chance
- damage reduction
- status resistance
- turn priority

Formulas remain provisional until Phase 10/11.

---

# 4. Progression

## 4.1 Experience and Leveling
Recommended approach:
- XP comes from completed encounters, missions, objectives, and approved milestones.
- Level increases unlock stat growth, skill points, equipment access, or role upgrades.
- Economy-sensitive or tradable reward progression must be validated before becoming canonical.

## 4.2 Growth Curves
Growth curves must be original and simple at first.

Avoid:
- copied level tables
- opaque formulas
- extreme power creep
- pay-to-win stat scaling

## 4.3 Skill Trees
Skill trees should be data-driven.

MVP can use:
- small role-based skill lists
- level-gated unlocks
- skill point costs
- prerequisite links

Future options:
- branching trees
- equipment-granted skills
- faction-gated abilities
- seasonal/governance-approved skills

---

# 5. Items, Equipment, and Inventory

## 5.1 Item Definition
Item definitions are reusable templates.

Fields later may include:
- item ID
- type/category
- tags
- slot restrictions
- stat modifiers
- ability grants
- use effect
- rarity/tier
- stack limit
- tradeability flag
- canonical ownership policy
- content manifest reference

## 5.2 Item Instance
An item instance is a specific copy. Not all items need on-chain instances.

Recommended classification:

| Item Type | Authority Recommendation |
|---|---|
| common consumables | local/validated off-chain unless economy-sensitive |
| normal equipment | hybrid or local depending on mode |
| rare/tradable equipment | canonical or validated settlement |
| governance/reward tokens | on-chain |
| quest-only local items | local or quest-state validated |
| cosmetic assets | manifest + ownership if scarce/tradable |

## 5.3 Inventory
Inventory should support:
- stackable items
- equipment slots
- party stash
- mission-limited loadouts
- sorting/filtering
- clear mobile UI
- content validity checks

---

# 6. Quests and Events

## 6.1 Quest Definition
Quest definitions should be approved content records or manifest entries.

Fields later may include:
- quest ID
- required region/zone
- prerequisites
- objectives
- event triggers
- rewards
- failure conditions
- dialogue/localization references
- canonical state impact

## 6.2 Quest State
Quest state may be:
- local-only for private solo content
- validated off-chain for progression rewards
- canonical on-chain for world-changing milestones, scarce rewards, ownership, reputation, or governance-relevant achievements

## 6.3 Event Triggers
Event triggers should be data-driven and safe:
- enter tile/zone
- interact with object/NPC
- complete combat objective
- acquire item
- reach faction threshold
- governance-approved event activation

No arbitrary executable scripting should be loaded from untrusted content.

---

# 7. Economy and Shops

## 7.1 Economy Scope
The project should avoid complex real-money or fully on-chain economy in MVP.

MVP recommendation:
- simple local/validated currency
- non-tradable starter rewards
- limited shops
- no speculative economy

Production v1:
- validated reward flows
- controlled item sinks/sources
- anti-fraud checks
- rare/tradable items only if security model is strong

## 7.2 Shop Model
Shops should be data-driven:
- shop ID
- region/zone availability
- item list or inventory rules
- prices
- faction/quest unlocks
- restock rules
- purchase validation policy

## 7.3 Anti-Fraud Rule
A client should never be able to self-award canonical rare items, currency, ranked rewards, or ownership records.

---

# 8. Factions and Reputation

Faction systems should be original and generic in Phase 03.

Potential fields:
- faction ID
- reputation score
- rank thresholds
- unlock rules
- shop modifiers
- quest availability
- hostility/alliance flags

Canonical faction effects should require verified records if they affect shared world access, rewards, or governance privileges.

---

# 9. Save and Progression Authority

## 9.1 State Classes

| Progression State | Recommended Authority |
|---|---|
| local settings | client only |
| solo checkpoint | local save + optional cloud backup later |
| draft/editor progress | local until proposed |
| common PvE progress | local or validated off-chain |
| rare/tradable rewards | validated and/or on-chain |
| PvP ranked status | validator + on-chain/indexed settlement if needed |
| ownership records | on-chain/protocol canonical |
| governance rights | on-chain/protocol canonical |
| world-changing quests | protocol-approved/canonical |

## 9.2 Offline Mode
Offline mode may allow:
- viewing cached world data
- playing local/sandbox content
- solo local encounters
- drafting proposals

Offline mode must not allow:
- canonical reward minting
- ranked PvP result submission without later validation
- governance voting without chain access
- bypassing content approval

---

# 10. RPG Testing Requirements for Later Phases
Future tests should cover:
- level-up stat changes
- XP thresholds
- skill unlock rules
- equipment requirements
- inventory stack limits
- item use legality
- quest objective transitions
- reward validation classifications
- faction threshold behavior
- save/load progression consistency
- anti-fraud rejection of client-awarded canonical rewards

---

# 11. Phase 03 RPG Decision
The RPG system will be data-driven, original, mobile-readable, and authority-classified. Local solo convenience is allowed, but ownership, rare/tradable rewards, ranked PvP outcomes, governance rights, and world-changing milestones must be validated and/or canonical through the blockchain world protocol.
