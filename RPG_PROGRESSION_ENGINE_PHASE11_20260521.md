# RPG PROGRESSION ENGINE — VERSION PHASE11_20260521

## Version Identity
- Versioned filename: `RPG_PROGRESSION_ENGINE_PHASE11_20260521.md`
- Phase: 11 — RPG Progression Engine
- Current phase status after this bundle: Phase 11 complete
- Next phase: Phase 12 — Large World + Map System

## Objective
Phase 11 creates the RPG progression scaffold for the canon-driven tactical/RPG universe engine.

The progression engine must be:
- original and clean-room
- data-driven through approved manifests
- deterministic where validation matters
- readable for mobile UX
- separated from GUI presentation
- separated from direct client authority
- compatible with Phase 10 combat result hashes
- compatible with future validator/indexer review
- compatible with future on-chain settlement summaries

## Authority Model
```text
Local preview / solo convenience
→ deterministic progression calculation
→ progression command/result log
→ validation where rewards matter
→ indexer/session review where needed
→ on-chain settlement only for canonical, scarce, tradable, ranked, or world-impacting outcomes
```

The client may preview levels, skills, stat changes, and build legality. The client is not trusted as final authority for canonical XP, credits, NFT items, rare rewards, ranked status, governance achievements, bounties, land, shops, or ownership transfer.

## Progression Authority Classes
| Class | Meaning | Examples |
|---|---|---|
| `local_only` | Private/solo/non-canonical progression useful for previews or offline play. | Tutorial practice, local build preview, UI planning. |
| `session_verified` | Result must be validated by replay/session/indexer before it counts. | PvE mission XP, quest step completion, standard unlocks. |
| `hybrid` | Local calculation plus later validation or delayed settlement. | Skill unlocks tied to validated XP, faction changes, equipment eligibility. |
| `canonical_on_chain` | Chain records the final authoritative state or hash/settlement event. | rare item ownership, character NFT progression checkpoints, ranked achievements, Tombstone states, governance-relevant milestones. |

## Character Progression Model
A character instance should be composed from manifest-driven components:

```text
Character Progression State
├── character_id
├── owner_or_controller_ref
├── species_id
├── class_id
├── archetype_tags
├── level
├── experience
├── stat_block
├── learned_skills
├── skill_points
├── equipped_item_refs
├── inventory_refs
├── quest_flags
├── reputation_tracks
├── build_hash
├── ruleset_version
└── authority_classification
```

## Core Stats
Phase 11 uses generic clean-room stat categories only:
- health
- action capacity
- movement capacity
- physical power
- technical/special power
- defense
- resistance
- accuracy
- evasion
- initiative
- focus/morale/resource

The active species family names are fixed by the dev canon package. The scaffold still uses generic progression hooks so future classes, worlds, traits, and tech eras can map their own flavor onto the same validated progression model.

## Experience and Leveling
Recommended MVP rules:
- XP comes from completed encounters, missions, objectives, and approved milestones.
- Low-risk repetitive farming should not be the dominant path.
- Leveling grants controlled stat points, skill points, equipment capacity, or unlock eligibility.
- Hard caps, season caps, or ruleset caps can prevent runaway imbalance.
- PvP XP uses anti-farm validation and contribution checks in later phases.

## Classes / Archetypes
Classes are training/profession paths, not species identity.

Current starter class tree:
- warrior/frontliner
- engineer/technician
- medic/healer
- scout/ranger
- commander
- trader/craftsman
- medium/psychic
- witch/warlock

Future expansion examples remain generic:
- pilot/vehicle operator
- rogue/infiltrator
- bounty hunter

The scaffold supports class definitions with:
- stat tendencies
- allowed skill trees
- equipment slot permissions
- level gates
- prerequisites
- legality tags
- balance budget references

## Species Traits
Species are manifest-driven and consensus-expandable. Humans/Terrans are the baseline reference family. Nonhuman species definitions must remain sidegrades with strengths, drawbacks, equipment compatibility, environment rules, and balance budgets.

The active dev canon species families are Human/Terran, Grey Alien, Pleiadian, White Alien, Mantid, Starseed, Arcturian, Sirian, Anunnaki, Elohim, Nephilim, Angel, Djinn, Naga, Elf, Dwarf, Reptilian, and Android. These names are canon package entries; local sidegrade trait, drawback, equipment, environment, avatar-rig category, and balance-budget readiness is validated by `content/rpg-fixtures/phase11_species_readiness_manifest_20260608.json`. Official production balance approval, final avatar rigs/art, rewards, progression, and settlement remain validator/indexer/on-chain/external-review concerns.

The Phase 11 scaffold does not finalize species balance. It provides deterministic compatibility hooks only.

## Skill Trees
Skill trees are data-driven and shallow at first:
- level gates
- skill point costs
- prerequisite skills
- role/class compatibility
- species or faction compatibility when approved
- equipment-granted hooks
- ruleset legality checks

## Equipment and Inventory Hooks
Phase 11 creates references, not final NFT economy implementation.

Inventory/equipment hooks track:
- equipment slot requirements
- at-risk vs safe-storage classification
- item definition reference
- item instance reference, if canonical
- equip legality
- derived stat modifiers
- build hash effects

Final wallet-transferable NFT item implementation remains deferred to later item/economy/contract phases.

## Quests and Reputation Hooks
Progression state can include:
- quest state references
- objective completion flags
- faction/reputation values
- bounty/legal-status hooks
- regional standing hooks
- milestone hashes

World-changing, faction-changing, economy-sensitive, or governance-relevant milestones require validation or canonical settlement.

## Save/Load Progression State
Save/load state is classified:
- local draft build: client-owned and non-canonical
- local solo save: private and non-transferable unless validated
- session-verified checkpoint: replay/hash validated
- canonical checkpoint: chain-recorded hash or settlement record

## Phase 11 Boundary
Phase 11 is a scaffold. It does not finalize balance, NFT contracts, live quest scripting, shops, vendor economy, crafting, land/base storage, or full anti-cheat. It prepares the deterministic progression core needed by later phases.
