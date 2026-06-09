# GAPS FOR CODEX â€” PHASE 11 VERSION 20260521

## Canonical Reconciliation - 2026-06-09

- Reconciliation status: this phase file is retained for historical context and is no longer the active executable backlog.
- Active authoritative backlog: GAPS_FOR_CODEX_PHASE21_20260521.md.
- Filled locally: many older phase items are now implemented (or their direct dependencies were removed) by later Phase 21 work where executable commands/tests/fixtures and evidence paths exist.
- Remaining internal work: see phase-specific sections in this file and prioritize items with executable local gates in the active Phase 21 backlog.
- External evidence still required when cited: hosted services, production credentials, legal/privacy/security approvals, and store/platform-signature approvals.

## 2026-06-09 Evidence Sweep

- Re-validated RPG progression legality/proof status against current Phase 21 fixtures and CLIs; no new local gaps were found in this phase.
- Official reward/reputation/world-state finality remains external and unchanged.
- Track remaining implementation directly in `GAPS_FOR_CODEX_PHASE21_20260521.md`.


## Phase 21 Reconciliation - 2026-06-06

- Reconciliation status: partially filled locally by later Phase 21 work.
- Filled locally since this file was written: mounted progression view, deterministic progression-result hashing, XP/inventory/skill/quest/reputation preview boundaries, validator/indexer handoffs, integrated combat-to-settlement flow, Phase 21 gameplay breadth RPG legality cases, Phase 21 playtest balance scenarios, the Phase 11 progression edge matrix for XP clamps/caps/thresholds plus species/class/equipment/skill legality drift, a Phase 11 RPG balance matrix for local XP reward caps, level-band multipliers, species/class modifiers, skill-point cadence, and reputation caps, a Phase 11 PvP anti-farm XP matrix for repeated pair/device/session/restricted-trust review coverage, a Phase 11 economy/title settlement review matrix for marketplace, shop/vendor, land, home base, vehicle, mount, ship, locker, and crafting categories, deterministic Phase 11 economy operation handoff packaging for passed matrix reports, and repo-level Ajv 2020 JSON Schema fixture validation wired into local release and CI gates.
- Still internally fillable: deeper production balance data only when new authored tuning targets or economy formulas are added by the roadmap; richer first-origin quest progression previews are now filled locally by the Phase 21 origin Act I progression preview path.
- External evidence required: official reward/reputation/world-state settlement, production marketplace/shop/crafting service execution, official ownership/title transfers, live validator/indexer confirmation, on-chain settlement execution, and production balance approval.
- Authoritative active backlog: `GAPS_FOR_CODEX_PHASE21_20260521.md`.

## Version Identity
- Versioned filename: `GAPS_FOR_CODEX_PHASE11_20260521.md`
- Current phase status: Phase 11 complete
- Next phase: Phase 12 â€” Large World + Map System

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
- Status update 2026-06-06: `apps/godot-client/project/src/runtime/phase21_origin_production_view_20260606.gd` now exposes `phase21.act_i_origin_progression_preview.v1` for first-origin Act I objective completion previews, completion-flag candidates, Convergence-gate candidates, reputation preview, deterministic `act_i_progression_hash` output, and validator/indexer review requirements without local XP/reward/reputation/world-state authority.
- Status update 2026-05-31: `engine/rpg-runtime/phase11_progression_review_handoff_20260521.gd` and the mounted progression view now build a local non-canonical validator/indexer review handoff for session-verified progression results, including source/before/after/result hash checks, review targets, validator/indexer review requirements, and client settlement rejection.
- Status update 2026-06-06: `content/rpg-fixtures/phase11_progression_edge_matrix_20260606.json` and `tools/rpg/phase11_progression_edge_matrix_20260606.ts` now provide executable local checks for XP/level edge cases, negative XP clamp, max-level cap, required build-legality cases, official-progression policy rejection, and validator/indexer reward-review boundaries.
- Status update 2026-06-08: `content/rpg-fixtures/phase11_rpg_balance_matrix_20260608.json` and `tools/rpg/phase11_rpg_balance_matrix_20260608.ts` now provide executable local checks for XP reward caps, level-band multipliers, species/class modifiers, skill-point cadence, reputation caps, required tuning cases, and validator/indexer/settlement review boundaries.
- Status update 2026-06-08: `content/rpg-fixtures/phase11_pvp_anti_farm_xp_matrix_20260608.json` and `tools/rpg/phase11_pvp_anti_farm_xp_matrix_20260608.ts` now provide executable local PvP XP anti-farm checks for clean ranked review, repeated-pair lootable arena quarantine, restricted-trust hostile-zone hold, required Phase 15 risk-policy binding, validator/indexer/settlement review requirements, and no client official-XP authority.
- Status update 2026-06-08: `content/rpg-fixtures/phase11_economy_title_settlement_matrix_20260608.json` and `tools/rpg/phase11_economy_title_settlement_matrix_20260608.ts` now provide executable local checks for marketplace/shop, land/base, vehicle/mount/ship, locker, and crafting economy/title review paths, including required validator, indexer, TitleRegistry, SettlementRegistry, and no-client-authority boundaries.
- Status update 2026-06-08: `tools/rpg/phase11_economy_operation_handoff_cli_20260608.ts` and `npm run rpg:economy-operation-handoff` now turn passed economy/title matrix reports into deterministic non-canonical operator handoff packages with marketplace/shop, crafting, title/storage, and mixed economy-title operation classifications, required validator/indexer/TitleRegistry/SettlementRegistry action lists, and source-report authority checks.
- Status update 2026-06-08: `content/rpg-fixtures/phase11_species_readiness_manifest_20260608.json` and `tools/rpg/phase11_species_readiness_manifest_20260608.ts` now provide executable local checks for every playable canon species against the Phase 06 canon package, covering sidegrade trait/drawback profiles, avatar-rig metadata, equipment compatibility, environment rules, balance-budget caps, Starseed overlay physical-species resolution, deterministic hashes, and no client official-trait/reward/environment authority.
- Status update 2026-06-08 schema validation: `tools/schema/phase21_schema_fixture_matrix_20260608.ts`, `npm run schema:validate`, and `npm run test:schema-validation` now validate the Phase 11 RPG character/progression schema-fixture pairs with Ajv 2020 as part of `release:local` and GitHub CI. This fills the local â€œBuild JSON schema validation in CIâ€ gap; production content approval and deployed validator enforcement remain external evidence.
- Remaining work: editor visual polish, externally approved final production balance, deployed validator/indexer review services, anti-cheat replay enforcement, on-chain settlement, and economy integrations.
- XP/level formulas now have local cap/cadence fixtures but remain provisional scaffold values until production balance approval.
- Skill tree, class, and species balance now have local legality and modifier fixtures but are not final.
- Inventory/equipment hooks are not final NFT item implementation.
- Quest/reputation hooks are not full quest/event scripting.
- No production anti-cheat, deployed validator replay service, or live session verification exists yet.
- No on-chain progression settlement exists yet.
- No production marketplace, shop, land/base, vehicle, locker, or crafting economy execution exists yet; local non-canonical review matrix coverage and operator handoff packaging now exist for those economy/title categories, but official ownership, balance, marketplace, and crafting outcomes still require deployed validator/indexer review and on-chain settlement.
- PvP anti-farm XP validation now exists locally through the Phase 11 matrix and Phase 15 risk-policy binding; production anti-farm XP enforcement still requires deployed validator/indexer review, live risk feeds, and official settlement.

## Recommended Codex Tasks Later
- Broaden Godot runtime tests and fixtures for RPG progression scenes.
- Continue hardening deterministic hashing for progression state across production fixtures.
- Filled locally 2026-06-08: JSON schema validation in CI now runs through `npm run schema:validate` using Ajv 2020 and covers the Phase 11 schema-fixture pairs.
- Extend the local validator/indexer review handoff into deployed validator/indexer services when live service infrastructure exists.
- Status update 2026-06-06: XP/level edge-case and build-legality fixture coverage is now filled locally by the Phase 11 progression edge matrix and enforced by Vitest plus Phase 11/21 static validation.
- Status update 2026-06-08: Local production-tuning fixture coverage is now filled by the Phase 11 RPG balance matrix; continue only when final authored balance targets or economy formulas change.
- Status update 2026-06-08: Local PvP anti-farm XP fixture coverage is now filled by the Phase 11 PvP anti-farm XP matrix; continue only when production anti-farm policy inputs, live risk feeds, or deployed validator enforcement are available.
- Status update 2026-06-08: Local economy/title settlement category coverage and operator handoff packaging are now filled by the Phase 11 economy title settlement matrix and economy operation handoff CLI; continue only when production marketplace/shop/crafting formulas, official ownership transfer flows, or deployed settlement/indexer wiring are available.
