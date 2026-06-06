# GAPS FOR CODEX — PHASE 13 VERSION 20260521

## Phase 21 Reconciliation - 2026-06-06

- Reconciliation status: partially filled locally by later Phase 21 work.
- Filled locally since this file was written: governance lifecycle tests, invalid-window and zero-weight vote guards, targeted invariants, schema-backed proposal validation, deterministic proposal packaging, executable proposal-review CLI output, proposal-preview packaging, non-canonical creator proposal boundaries, and a full schema-declared governance proposal breadth matrix.
- Still internally fillable: future creator content-pack schema cases only when new proposal module types are added by the roadmap; the previously listed broader local governance proposal fixture breadth gap is now filled locally by the Phase 13 matrix below.
- External evidence required: audited Governor/Timelock design, quorum/threshold/legal review, multisig/key custody, on-chain governance activation, and production proposal moderation.
- Authoritative active backlog: `GAPS_FOR_CODEX_PHASE21_20260521.md`.

## Status Update 2026-06-06 - Governance Proposal Breadth Matrix

- Added `content/governance-fixtures/phase13_governance_proposal_breadth_matrix_20260606.json`, covering all 16 Phase 13 schema-declared proposal types: region, dungeon, item, questline, faction lore, law, combat, RPG, species/class, vehicle/mount/ship, land claim, shop/vendor/economy, GUI content, balance patch, emergency pause, and deprecation/supersession.
- Added `tools/proposal-builder/phase13_governance_proposal_breadth_matrix_20260606.ts`, `npm run governance:proposal-breadth`, and `npm run test:governance-proposal-breadth` so every proposal type must package through JSON Schema validation, governance thresholds, rollout/rollback plans, no-active-canon disclosure, deterministic hashes, and no canon/settlement/activation authority.
- Remaining evidence gap after this pass: audited Governor/Timelock design, real signatures/key custody, production content-addressed storage, production duplicate detection, moderation/legal review, live governance submission, on-chain activation, and governance audit remain external or later production evidence.

## Version Identity
- Versioned filename: `GAPS_FOR_CODEX_PHASE13_20260521.md`
- Current phase status: Phase 13 complete
- Next phase: Phase 14 — Graphics, UI, and Retro Visual Identity

## Current Known Gaps

### Governance / Contracts
- Phase 13 governance contracts are scaffolds only.
- Foundry/Solidity compilation, lifecycle tests, fuzz/property tests, and targeted registry invariants are validated locally for the current scaffold contracts.
- The bootstrap governance proposal registry rejects empty manifests, inverted voting windows, zero-weight signal votes, duplicate proposals, duplicate voters, and out-of-window votes locally.
- No audited Governor/Timelock deployment exists.
- Proposal thresholds, quorum, voting period, timelock, and eligible voting weight are placeholders.
- Final treasury/reward mechanics are not designed.

### Proposal Tooling
- TypeScript proposal-builder files compile locally and now validate proposals through the Phase 13 JSON Schema using Ajv, apply non-canonical/canon-boundary checks, emit deterministic review packages, and expose `npm run governance:proposal`.
- No real signature verification is implemented.
- No real content-addressed storage upload/fetch is implemented.
- No production duplicate-detection engine exists.
- No production moderation pipeline exists.

### Indexer / Runtime
- Governance indexer is a placeholder.
- Engine governance runtime is a placeholder for UI/status interpretation only.
- No live chain event ingestion for proposals has been validated.

### Security / Abuse Prevention
- Full sybil-resistance model remains unresolved.
- Legal/moderation processes remain unresolved.
- Emergency pause authority requires careful design and audit.
- Proposal deposit/slashing economics are not finalized.

### Validation
- Phase 13 Python validation checks file presence, required content, schema/fixture shape, stale-status language, and the executable proposal CLI/schema-validation markers.
- Foundry now validates scaffold proposal lifecycle/access/clock boundaries and targeted invariants, but it does not validate production governance correctness.
