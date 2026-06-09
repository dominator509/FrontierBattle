# GAPS FOR CODEX â€” PHASE 10 VERSION 20260521

## Canonical Reconciliation - 2026-06-09

- Reconciliation status: this phase file is retained for historical context and is no longer the active executable backlog.
- Active authoritative backlog: GAPS_FOR_CODEX_PHASE21_20260521.md.
- Filled locally: many older phase items are now implemented (or their direct dependencies were removed) by later Phase 21 work where executable commands/tests/fixtures and evidence paths exist.
- Remaining internal work: see phase-specific sections in this file and prioritize items with executable local gates in the active Phase 21 backlog.
- External evidence still required when cited: hosted services, production credentials, legal/privacy/security approvals, and store/platform-signature approvals.

## 2026-06-09 Evidence Sweep

- Reconciliation re-run confirms combat/RPG/manifest/localization scaffolds from this phase are now represented in active Phase 21 gates.
- No new local blockers found; unresolved items remain dependent on production infrastructure and review/approval evidence.
- Continue via the active Top Remaining Implementation Gaps list in `GAPS_FOR_CODEX_PHASE21_20260521.md`.


## Phase 21 Reconciliation - 2026-06-06

- Reconciliation status: partially filled locally by later Phase 21 work.
- Filled locally since this file was written: mounted tactical combat view, deterministic command-log hashing, multi-unit encounter fixtures, blocked line-of-sight forecasts, death/status checks, integrated Phase 21 combat flow, anti-cheat replay enforcement, a Phase 10 encounter archetype matrix covering ranged, melee, blocked terrain, status effects, multi-objective, retreat/failure, and nonlethal resolution, a Phase 10 combat balance matrix that recomputes RPG stat/equipment/species/class formula outputs against power budgets, and a Phase 10 death workflow matrix covering downed revival, lootable corpse escrow, ghost guardian, hardcore review-hold, and nonlethal incapacitation handoffs.
- Still internally fillable: additional production encounter fixture variants only when new authored combat mechanics or tuning targets are added by the roadmap.
- External evidence required: live multiplayer combat validation, production anti-cheat service enforcement, hosted validator deployment, and final gameplay/balance approval.
- Authoritative active backlog: `GAPS_FOR_CODEX_PHASE21_20260521.md`.

## Version Identity
- Versioned filename: `GAPS_FOR_CODEX_PHASE10_20260521.md`
- Current phase status: Phase 10 complete
- Next phase: Phase 11 â€” RPG Progression Engine

## Verified Here
- Phase 10 files use versioned filenames.
- Phase 10 status docs say Phase 10 complete and Phase 11 next.
- Tactical combat scaffolds exist for board, placement, pathfinding, targeting, initiative, resolution, status hooks, death state, command log, and result formatting.
- Static Phase 10 validation passed.

## Remaining Gaps

### Gap: Godot runtime/editor validation not performed
- Status update 2026-05-27: Godot headless runtime validation is now running through `npm run test:godot:phase` and `npm run build:godot:headless`.
- `apps/godot-client/project/src/combat/phase10_tactical_combat_view_20260527.gd` now implements a mounted tactical combat `Control` with grid rendering, unit selection, legal movement, deterministic attack forecast/application, command recording, and unvalidated combat-result summary output.
- Status update 2026-05-27 reconciliation pass: `engine/combat-runtime/phase10_combat_command_log_20260521.gd` now emits deterministic SHA-256 command-log hashes instead of placeholder hash strings, and Phase 10 validation requires content-addressed hashes in the combat result fixture.
- Status update 2026-05-27 expanded encounter pass: `engine/combat-runtime/phase10_encounter_fixture_loader_20260527.gd` and `content/combat-fixtures/dev_encounter_fixture_phase10_20260527.json` now validate a multi-unit, multi-objective encounter fixture with blockers, opposing teams, non-canonical authority, and reward-validation flags. The mounted combat view now rejects blocked orthogonal line-of-sight forecasts.
- Status update 2026-06-06 encounter archetype pass: `content/combat-fixtures/phase10_encounter_archetype_matrix_20260606.json` and `tools/combat/phase10_encounter_archetype_matrix_20260606.ts` now enforce local coverage for ranged, melee, blocked terrain, status effects, multi-objective, retreat/failure, and nonlethal resolution cases with anti-cheat replay and validator reward-review boundaries.
- Status update 2026-06-07 combat balance pass: `content/combat-fixtures/phase10_combat_balance_matrix_20260607.json` and `tools/combat/phase10_combat_balance_matrix_20260607.ts` now enforce local RPG stat, equipment power, species trait, class trait, deterministic formula, and power-budget checks while preserving non-canonical reward/settlement boundaries.
- Status update 2026-06-08 death workflow pass: `content/combat-fixtures/phase10_death_workflow_matrix_20260608.json` and `tools/combat/phase10_death_workflow_matrix_20260608.ts` now enforce local downed, corpse escrow, ghost guardian, hardcore review-hold, and nonlethal incapacitation handoff coverage with explicit risk confirmations, timers, anti-cheat replay, validator review, and settlement-before-loot/finality boundaries.
- Remaining work: editor visual polish, final externally approved combat balance/playtest signoff, validator service integration, multiplayer authority, and platform/device QA.
- Priority: Continue before production gameplay.

### Gap: Combat balance is placeholder only
- Why: Phase 10 establishes deterministic plumbing, not final balance.
- Recommended action: Integrate RPG stats, equipment, species/class traits, power budgets, and manifest-driven formulas in Phase 11+.
- Status update 2026-06-07: Filled locally for executable validation. The Phase 10 combat balance matrix now recomputes deterministic damage, mitigation, and power-score previews from RPG stats, equipment power, species/class traits, and power budgets, and blocks formula drift, budget overruns, missing manifest inputs, or client reward authority. Remaining production work is final balance tuning approval, live validator enforcement, production playtest evidence, and platform/device QA.
- Priority: High.

### Gap: PvP validation/session authority not implemented
- Why: Phase 10 is local deterministic scaffold only.
- Recommended action: Define validator/session model, replay service, signature requirements, dispute windows, and anti-cheat review.
- Priority: Before ranked/lootable PvP.

### Gap: On-chain settlement not implemented
- Why: Phase 10 only defines result summary format.
- Recommended action: Connect result hashes to protocol/indexer/settlement flows after contracts and validation services mature.
- Priority: Later chain integration.

### Gap: Full-loot corpse/ghost/hardcore death not implemented
- Why: Phase 10 only produces hooks/outcome placeholders.
- Recommended action: Implement in dedicated PvP/death/economy phases after progression and inventory exist.
- Status update 2026-06-08: Filled locally for executable workflow evidence. The Phase 10 death workflow matrix validates downed revival, lootable corpse escrow, ghost guardian, hardcore review-hold, and nonlethal incapacitation handoffs while refusing client official-loot, hardcore-finality, ownership-transfer, or death-settlement authority. Remaining production work is live validator approval, on-chain settlement, real ownership/loot transfer finality, hardcore finality policy approval, multiplayer authority, and platform/device QA.
- Priority: Later.

### Gap: No production networking
- Why: Networking is not part of Phase 10.
- Recommended action: Defer to multiplayer/decentralized hosting phases.
- Priority: Later.
