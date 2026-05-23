# UI LAYOUT SYSTEM — PHASE 14 VERSION 20260521

## Version Identity
- Versioned filename: `UI_LAYOUT_SYSTEM_PHASE14_20260521.md`
- Phase status: Phase 14 deliverable
- Current phase: Phase 14
- Next phase: Phase 15 — PvE/PvP/multiplayer networking

## Current Objective
Define the interface hierarchy and screen layout rules for the Godot client while preserving the canon-driven, non-authoritative UI boundary.

## UI Authority Boundary
The UI can display, explain, confirm, and submit player intent. It cannot decide canonical outcomes.

```text
UI intent
→ deterministic engine request
→ command/result package
→ validation/indexer/chain as needed
→ canon event or rejected action
```

## Global UI Regions

### Tactical Screen
- top: phase/round/initiative summary
- left: selected unit panel
- center: tactical board
- right: action palette and risk/status details
- bottom: combat log, command preview, confirmation row
- overlays: targeting, line-of-sight, corpse/ghost timer, lootability state

### Universe Map Screen
- top: current world/region/zone path
- left: filters/layers
- center: map/chunk projection
- right: selected zone/land/route detail
- bottom: travel warnings and route cost/risk
- overlays: safe/hostile/hardcore/claim/bounty/jurisdiction status

### Character Screen
- tabs: identity, stats, skills, equipment, inventory, reputation, law/bounty, ownership details
- primary requirement: always distinguish safe storage from at-risk carried/equipped inventory

### Inventory / Storage Screen
- sections: equipped, carried, secure locker, guild vault, vendor inventory, escrow, corpse escrow, pending settlement
- each item card must show risk state and transfer state

### Governance Screen
- proposal state timeline
- validation status
- review results
- quorum/threshold/timelock summary
- canon activation status
- explicit label for non-canon previews

## Warning UX Requirements
Warnings are not optional decoration. They are player-trust controls.

### Required Warning Flows

| Warning | Trigger |
|---|---|
| Hostile zone entry | crossing into lootable PvP zone |
| Hardcore zone entry | crossing into permadeath-capable ruleset |
| Lootable arena match | consenting to gear-risk PvP match |
| Illegal tech / contraband | entering jurisdiction with prohibited equipped/carry item |
| Bounty status | character becomes valid target or can target a bounty |
| At-risk inventory | character carries/equips lootable items |
| Corpse/ghost | death creates corpse escrow and guardian/timer |
| Proposal/non-canon | viewing creator preview content |
| Canon activation | content becomes chain-recognized after governance |

### Warning Layout Rule
Every high-risk warning must include:

1. Plain-language headline.
2. What can happen.
3. What is currently at risk.
4. How long timers last, if applicable.
5. Whether the player can cancel/leave/unequip/store.
6. Ruleset version or manifest reference.
7. Confirmation step for high-consequence choices.

## Accessibility Rules
- Risk state must never be color-only.
- Provide icon + label + text summary.
- Provide reduced motion mode.
- Support scalable UI text.
- Support high-contrast mode.
- Use consistent placement for critical warnings.
- Keep tactical grid readable at low zoom.

## Platform Rules
- Desktop/web may expose advanced wallet/canon/governance panels.
- Mobile UI must prioritize readable gameplay and avoid dark patterns around value/ownership.
- Any platform-specific limitation must be displayed as limitation, not silently hidden when it affects player trust.

## Phase 14 Non-Scope
- No production Godot scene tree implementation.
- No final art assets.
- No final wallet UI.
- No app-store compliance claim.
- No localization completion.
