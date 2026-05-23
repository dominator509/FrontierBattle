# DECISIONS — PHASE 14 VERSION 20260521

## Version Identity
- Versioned filename: `DECISIONS_PHASE14_20260521.md`
- Current phase status: Phase 14 complete
- Next phase: Phase 15 — PvE/PvP/multiplayer networking

## Phase 14 Decisions

### Decision: Visual identity is original and clean-room
The project may use retro-inspired tactical/RPG language, CRT atmosphere, pixel/low-poly/painted influences, and tactical UI clarity, but it must not copy or visually clone protected assets, fonts, icons, names, layouts, or faction designs from existing games.

### Decision: Tactical readability outranks visual flourish
Combat boards, unit states, range, line-of-sight, cover, hazard, corpse/ghost state, and initiative must remain readable before effects, filters, or decoration are added.

### Decision: Risk warnings are core UI, not optional styling
Hostile zone, hardcore zone, lootable arena, bounty, contraband, at-risk inventory, corpse escrow, ghost guardian, proposal/non-canon, and canon activation warnings must have clear icon + label + text treatment.

### Decision: Visual manifests are presentation-only
Visual manifests may define tokens, layout descriptors, icon keys, warning template keys, accessibility settings, region style references, and asset package hashes. They cannot control XP, loot, ownership, combat results, governance outcomes, canon activation, item minting, randomness, or settlement.

### Decision: UI must distinguish canon from preview content
Governance proposals, creator previews, and local/private content must be visually distinct from chain-recognized canonical content.

### Decision: Accessibility starts at the design-token layer
Risk state cannot be color-only. The UI must support icon labels, high-contrast mode, scalable text, reduced motion, and consistent warning placement.

### Decision: Player trust matters more than mystery
If a player can lose gear, character permanence, bounty safety, legal status, or ownership control, the UI must state it clearly before the action where practical.
