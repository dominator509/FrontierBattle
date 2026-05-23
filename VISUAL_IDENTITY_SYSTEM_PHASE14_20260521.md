# VISUAL IDENTITY SYSTEM — PHASE 14 VERSION 20260521

## Version Identity
- Versioned filename: `VISUAL_IDENTITY_SYSTEM_PHASE14_20260521.md`
- Phase status: Phase 14 deliverable
- Prior completed phase: Phase 13 — Governance + user-created expansion system
- Next phase: Phase 15 — PvE/PvP/multiplayer networking

## Current Objective
Define an original visual identity for a canon-driven, blockchain-governed tactical/RPG universe where many technology levels, species, zones, land systems, and risk modes coexist.

## Core Visual Thesis
The project should look like a modern tactical/RPG universe built on retro DNA:

```text
Readable tactical board
+ dark science-fantasy universe map
+ high-contrast warning language
+ tactile inventory/deed/card presentation
+ optional CRT/pixel-era atmosphere
+ clean modern usability
```

The visual system is **retro-inspired, not clone-inspired**. It must not imitate a protected game, UI, icon set, sprite set, logo, faction style, or asset pipeline.

## Visual Pillars

### 1. Tactical Readability First
- Grid cells, cover, line-of-sight, range, initiative, selection, faction, and risk markers must be readable at a glance.
- Combat clarity wins over decorative noise.
- Rare gear and visual effects must not obscure enemy state, item risk, corpse timers, bounty states, or hardcore death warnings.

### 2. Universe Scale
- UI should support medieval worlds, industrial wastelands, cyberpunk settlements, spacefaring zones, alien ruins, caves, cities, ships, and interworld routes without changing the core visual language.
- Each region can have a local style pack, but the shared UI grammar remains consistent.

### 3. Consequence Visibility
The visual system must make these states obvious:

- Safe zone
- Frontier zone
- Hostile/lootable PvP zone
- Hardcore zone
- Lootable arena ruleset
- Bounty-marked character
- Illegal/contraband item warning
- At-risk equipped/carried inventory
- Corpse timer
- Ghost guardian status
- Unlooted decay timer
- Governance proposal status
- Canon vs preview/non-canon content

### 4. Ownership Without Complexity
The UI should say:

```text
Owned
Equipped
At Risk
Stored Safely
In Corpse Escrow
Pending Settlement
Canonical
Proposal Only
```

It should not expose raw smart-contract jargon unless the user asks for advanced details.

### 5. Clean-Room Asset Discipline
- Do not reuse extracted sprites, UI panels, fonts, icons, names, logos, faction marks, or layouts from any existing commercial game.
- Do not imitate a source game so closely that the result is visually confusable.
- Use original proportions, palettes, icon metaphors, symbols, layout spacing, and animation timing.

## Visual Modes

| Mode | Purpose | Notes |
|---|---|---|
| Tactical Combat | Grid combat, targeting, status, corpse/ghost overlays | Must be readable and deterministic-friendly |
| Universe Map | Sector/world/region/zone navigation | Supports safe/hostile/hardcore/claim status |
| Character Sheet | Species, class, stats, build legality, equipment risk | Must separate safe storage from carried/equipped gear |
| Inventory/Deeds | Items, lockers, land, bases, vehicles, shops | Ownership clarity and risk state clarity |
| Governance | Proposal review, validation, voting, timelock, canon activation | Must show non-canon vs canonical clearly |
| Warning Flow | Entry warnings, illegal tech, full-loot, hardcore | Must require user acknowledgement where appropriate |

## Palette Direction
Use semantic color tokens rather than hardcoded colors in code.

Recommended token families:

```text
safe
frontier
hostile
hardcore
bounty
contraband
canonical
proposal
warning
danger
success
neutral
rarity_common
rarity_uncommon
rarity_rare
rarity_epic
rarity_legendary
rarity_relic
```

## Typography Direction
- Use readable UI fonts that are legally distributable and open-source or system-safe.
- Use a separate display style only for headers/logos if licensed correctly.
- Never bundle proprietary fonts without license.
- Low-resolution/retro effects should not reduce warning readability.

## Iconography Direction
Icons should be geometric and original, with simple silhouette language:

| Concept | Icon Direction |
|---|---|
| Safe zone | shield / sanctuary marker |
| Hostile zone | crossed blades / red boundary marker |
| Hardcore | skull/tombstone/hourglass hybrid |
| Bounty | target marker / wanted seal |
| Contraband | broken-law stamp / restricted tag |
| Canon | chain-linked seal / verified hash mark |
| Proposal | scroll/package under review |
| At-risk item | warning corner notch |
| Safe storage | locked vault marker |
| Corpse escrow | body marker + lock/timer |
| Ghost guardian | spectral shield marker |

## Animation Direction
- Short, readable tactical transitions.
- No animation should delay input or hide battle state.
- Warning animations should be attention-getting but not deceptive.
- Settlement/pending states should feel official and logged, not flashy like a casino reward.

## Visual Manifest Boundary
Visual manifests may define:

- token names
- layout descriptors
- icon keys
- warning template keys
- visual state labels
- accessibility settings
- region style references
- asset package hashes

Visual manifests may not define:

- XP rewards
- loot transfers
- ownership changes
- combat results
- governance outcomes
- canon activation
- item minting
- random drop odds

## Phase 14 Acceptance Criteria
- Versioned visual identity docs exist.
- A style manifest schema and fixture exist.
- GDScript visual runtime scaffolds exist.
- Warning states include hostile, lootable, hardcore, bounty, contraband, at-risk, corpse, ghost, and canon/proposal states.
- Validation confirms no stale phase/status language in Phase 14 control docs.
