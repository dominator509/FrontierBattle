# PHASE 14 ROADMAP — GRAPHICS, UI, AND RETRO VISUAL IDENTITY — VERSIONED 20260521

## Version Identity
- Versioned filename: `PHASE_14_ROADMAP_PHASE14_20260521.md`
- Current phase entering this roadmap: Phase 14
- Prior completed phase: Phase 13 — Governance + user-created expansion system
- Next phase after this work: Phase 15 — PvE/PvP/multiplayer networking
- Version rule: all Phase 14 outputs must use versioned filenames and must not overwrite unversioned control docs.

## Current Objective
Define and scaffold the clean-room graphics, UI, and retro visual identity system for the canon-driven tactical/RPG universe. This phase establishes visual direction, UI hierarchy, readable risk warnings, tactical board presentation, universe-map presentation, accessibility rules, avatar/character presentation hooks, and asset style guidance without creating final production art or copying any protected source material.

## Source-of-Truth Inputs Reviewed
Phase 14 is based on the uploaded source set reviewed in `PHASE_14_SOURCE_REVIEW_LOG_PHASE14_20260521.md`, especially:

- `clean_room_blockchain_tactical_rpg_master_prompt.md`
- `ARCHITECTURE.md`
- `MECHANICS_SPEC.md`
- `ENGINE_DESIGN_SPEC.md`
- `COMBAT_SYSTEM_SPEC.md`
- `RPG_SYSTEM_SPEC.md`
- `WORLD_DESIGN_SPEC_PHASE12_20260521.md`
- `WORLD_SYNC_AND_UPDATE_SYSTEM_PHASE08_20260521.md`
- `GUI_UPDATE_SYSTEM_PHASE09_20260521.md`
- `TACTICAL_COMBAT_ENGINE_PHASE10_20260521.md`
- `RPG_PROGRESSION_ENGINE_PHASE11_20260521.md`
- `LARGE_WORLD_MAP_SYSTEM_PHASE12_20260521.md`
- `GOVERNANCE_SPEC_PHASE13_20260521.md`
- `EXPANSION_PROPOSAL_FORMAT_PHASE13_20260521.md`
- `BUILD_ROADMAP_PHASE13_20260521.md`
- `ROADMAP_STATUS_PHASE13_20260521.md`
- `DECISIONS_PHASE13_20260521.md`

## Required Deliverables
1. Versioned Phase 14 roadmap.
2. Versioned source review log.
3. Versioned visual identity system specification.
4. Versioned UI layout and screen hierarchy specification.
5. Versioned art/asset style guide.
6. Visual style manifest schema and dev fixture.
7. GDScript scaffolds for visual tokens, theme application, warning visuals, tactical board presentation, map presentation, accessibility settings, icon registry, and avatar preview.
8. Phase 14 validation tests.
9. Versioned control docs: roadmap status, changelog, decisions, gaps, build roadmap.
10. Versioned validation report.

## Authorized Scope
Phase 14 may define/scaffold:

- original retro-inspired visual direction
- pixel/low-poly/painted/CRT-inspired guidance as style language, not copied IP
- color-token and typography-token model
- UI hierarchy and screen flow rules
- tactical board visual presentation
- world/universe map visual presentation
- warning and risk-disclosure visual treatment
- bounty/hostile/hardcore/lootable-zone readability
- species/class/avatar preview presentation hooks
- item rarity/readability iconography
- accessibility settings and contrast/readability requirements
- content-addressed visual manifest model
- GUI manifest integration boundaries from Phase 09
- map/combat/RPG/governance integration points from Phases 10–13

## Explicit Non-Scope
Phase 14 must not claim completion of:

- final production art
- final logo/brand package
- final animation set
- final sprite sheets
- final 3D models
- final UI implementation in Godot scenes
- app-store-ready UI
- full accessibility certification
- final localization
- copied or derivative source-game art style
- final monetization/shop visuals
- gameplay authority, XP/loot/ownership settlement, or chain authority through UI files

## Required Design Rules
- Visual style must be original and clean-room.
- UI must make risk states impossible to miss: hostile zone, lootable arena, hardcore death, bounty status, illegal technology/contraband, unsafe carried inventory, and canon/proposal status.
- Visual manifests are presentation-only and non-authoritative.
- Every visual update must be compatible with the canon-driven architecture: blockchain registry and approved manifest hashes remain authoritative.
- Risk warnings must preserve the Phase 09 rule that GUI updates cannot control XP, loot, combat results, settlement, or ownership.
- Tactical readability matters more than visual flourish.
- Player trust matters more than aesthetic mystery: if gear, character permanence, or PvP safety is at risk, the UI must say so clearly.
