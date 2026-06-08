# DESIGN AMENDMENT 09 — Species, Classes, Avatars, and Character Identity

## Purpose
Define base character identity architecture, regular humans as the baseline species, theoretical being-type inspirations, class systems, appearance/avatar customization, and future consensus-approved species expansion.

## Framing
The uploaded theoretical being-type list is used as fictional design inspiration and taxonomy material, not as a claim that any species is verified. The game should convert these inspirations into original universe species and factions.

## Active Canon Species Families

```text
0. Humans / Terrans / Baseline Humanity
1. Grey Aliens
2. Pleiadians
3. White Aliens
4. Mantids
5. Starseeds
6. Arcturians
7. Sirians
8. Anunnaki
9. Elohim
10. Nephilim
11. Angels
12. Djinn
13. Nagas
14. Elves
15. Dwarves
16. Reptilians
17. Androids
```

The dev seed canon package defines these as playable sidegrade species families. The names are game canon. Local sidegrade readiness metadata for traits, drawbacks, avatar rig categories, equipment compatibility, environment rules, and balance budgets is covered by `content/rpg-fixtures/phase11_species_readiness_manifest_20260608.json`; final art rigs, production balance approval, official rewards/progression, platform review, and release approval remain external.

## Canon Origin Resolver

Every new campaign begins in the Halls of The Creator. The first created character is the main character, and the main character's species resolves the party's first playable world or realm. Mixed-species party members may be created during the prologue, but they initially travel with the main character to that resolved origin.

Current draft mappings:
- Human / Terran -> Earth - Ancient Greece by default
- Grey Alien -> Zeta Reticuli
- Pleiadian -> Pleiades - Erra or Pleiades - Temmer
- White Alien -> Earth - Antarctic White Base
- Mantid -> Antares System - Khepra
- Starseed -> soul-origin overlay; physical/incarnated species resolves the starting world
- Arcturian -> Arcturus
- Sirian -> Sirius
- Anunnaki -> Nibiru
- Elohim -> Alpha Primus
- Nephilim -> Alpha Primus for original/source-aligned lineages or Omega Ultimus for fallen lineages
- Angel -> Astral Plane
- Djinn -> Astral Plane
- Naga -> Earth - Patala / Naga-loka
- Elf -> Orbus Media
- Dwarf -> Orbus Media
- Reptilian -> Alpha Draconis / Thuban
- Android -> Machine Forge / Synthetic Network

The Parallax Collider is the later travel system that opens approved space, time, timeline, planet, star-system, and dimensional routes after the first origin-world arc. It does not replace the starting-origin resolver.

## Humans / Terrans
Humans are the baseline reference species.

Design role:
- broadest class compatibility
- balanced stat profile
- strong adaptability
- diverse factions and technology access
- no extreme innate powers
- useful reference point for balancing every other species

## Character Identity Stack

```text
Character
├── species / being-type
├── origin world / home realm
├── faction
├── class / profession
├── background
├── avatar / appearance
├── stat allocation
├── skill loadout
├── equipment
├── reputation and law status
└── ownership / character token state
```

## Class System
Initial class/profession families may include:
- Warrior
- Engineer
- Medic
- Scout
- Pilot
- Psionic
- Rogue
- Trader
- Bounty Hunter
- Technician
- Diplomat
- Ranger
- Heavy Gunner
- Mystic / Interdimensionalist
- Commander
- Craftsman / Smith

Classes represent training and profession, not biology. Species and class should mix where balance and lore rules allow.

## Avatar Customization
Supported customization should include:
- species-appropriate body variations
- face/head shapes
- skin/scales/texture tones
- eyes
- markings
- hair/crest/horns/antennae where appropriate
- clothing and armor visuals
- cybernetics/prosthetics
- scars
- faction insignias
- titles and badges

Restrictions:
- no hitbox-breaking silhouettes
- no deceptive PvP visuals
- no offensive symbols
- no copyrighted designs
- no fake rare-item appearances
- no hiding combat readability

## Future Species Expansion
Future races/species enter through Species Expansion Manifests and consensus approval.

A manifest should include:
- species ID/name
- body rig/skeleton
- playable status
- avatar rules
- trait budget
- strengths/drawbacks
- equipment slot compatibility
- class compatibility
- faction/law implications
- balance report
- content hashes
- governance proposal ID
- activation ruleset version

## Active Decisions
- Regular humans are the foundational playable species family.
- Grey Aliens, Pleiadians, White Aliens, Mantids, Starseeds, Arcturians, Sirians, Anunnaki, Elohim, Nephilim, Angels, Djinn, Nagas, Elves, Dwarves, Reptilians, and Androids are added to the dev canon package as playable sidegrade species families.
- The Halls of The Creator are the official prologue hub, and the main character's species determines the first playable world or realm.
- Starseed is a soul-origin overlay by default, not a single fixed species homeworld.
- The Parallax Collider is the approved midgame-to-lategame interworld, dimensional, and timeline travel system.
- Species are loaded from canon-approved manifests, not permanently hardcoded.
- Future species require validation and consensus approval.
- Species must be balanced as sidegrades, not auto-win choices.
- Classes are separate from species.
- Avatar customization is supported but must preserve readability, fairness, and safety.
