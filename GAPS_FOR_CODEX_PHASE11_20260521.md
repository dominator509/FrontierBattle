# GAPS FOR CODEX — PHASE 11 VERSION 20260521

## Phase 21 Reconciliation - 2026-06-06

- Reconciliation status: partially filled locally by later Phase 21 work.
- Filled locally since this file was written: mounted progression view, deterministic progression-result hashing, XP/inventory/skill/quest/reputation preview boundaries, validator/indexer handoffs, and integrated combat-to-settlement flow.
- Still internally fillable: broader legality and balance fixtures for species/class/equipment/skill interactions and first-origin quest progression previews.
- External evidence required: official reward/reputation/world-state settlement, live validator/indexer confirmation, and production balance approval.
- Authoritative active backlog: `GAPS_FOR_CODEX_PHASE21_20260521.md`.

## Version Identity
- Versioned filename: `GAPS_FOR_CODEX_PHASE11_20260521.md`
- Current phase status: Phase 11 complete
- Next phase: Phase 12 — Large World + Map System

## Current Verified State
- Phase 06 engine scaffold static validation passed.
- Phase 07 blockchain protocol scaffold static validation passed.
- Phase 08 world sync scaffold static validation passed.
- Phase 09 GUI update scaffold static validation passed.
- Phase 10 tactical combat scaffold static validation passed.
- Phase 11 RPG progression scaffold static validation passed.
- Stack selected: Godot 4.x/GDScript-first + Base/EVM/Solidity/Foundry + TypeScript indexer/API.

## Phase 11 Gaps
- Status update 2026-05-27: Godot headless runtime validation now includes `apps/godot-client/project/src/rpg/phase11_progression_view_20260527.gd`.
- The mounted Phase 11 progression view binds a Phase 10-style source event hash into a deterministic progression preview, XP/level candidate, skill unlock candidate, quest/reputation/stat deltas, inventory risk summary, and `progression_result_phase11_20260521` result package while preserving `CLIENT_PREVIEW_NOT_CANONICAL` authority.
- Status update 2026-05-27 reconciliation pass: `engine/rpg-runtime/phase11_progression_result_formatter_20260521.gd` and the mounted progression view now derive deterministic SHA-256 fallback result hashes instead of placeholder hash strings, and Phase 11 validation requires content-addressed hashes in RPG fixtures.
- Status update 2026-05-31: `engine/rpg-runtime/phase11_progression_review_handoff_20260521.gd` and the mounted progression view now build a local non-canonical validator/indexer review handoff for session-verified progression results, including source/before/after/result hash checks, review targets, validator/indexer review requirements, and client settlement rejection.
- Remaining work: editor visual polish, production balance data, deployed validator/indexer review services, anti-cheat replay enforcement, on-chain settlement, and economy integrations.
- XP/level formulas are provisional scaffold values only.
- Skill tree, class, and species balance are not final.
- Inventory/equipment hooks are not final NFT item implementation.
- Quest/reputation hooks are not full quest/event scripting.
- No production anti-cheat, deployed validator replay service, or live session verification exists yet.
- No on-chain progression settlement exists yet.
- No marketplace, shop, land/base, vehicle, locker, or crafting economy implementation exists yet.
- No PvP anti-farm XP validation exists yet.

## Recommended Codex Tasks Later
- Broaden Godot runtime tests and fixtures for RPG progression scenes.
- Continue hardening deterministic hashing for progression state across production fixtures.
- Build JSON schema validation in CI.
- Extend the local validator/indexer review handoff into deployed validator/indexer services when live service infrastructure exists.
- Add property-based tests for XP/level edge cases.
- Add build legality tests for class/species/equipment/skill interactions.
