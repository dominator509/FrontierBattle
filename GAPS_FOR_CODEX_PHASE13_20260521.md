# GAPS FOR CODEX â€” PHASE 13 VERSION 20260521

## Canonical Reconciliation - 2026-06-09

- Reconciliation status: this phase file is retained for historical context and is no longer the active executable backlog.
- Active authoritative backlog: GAPS_FOR_CODEX_PHASE21_20260521.md.
- Filled locally: many older phase items are now implemented (or their direct dependencies were removed) by later Phase 21 work where executable commands/tests/fixtures and evidence paths exist.
- Remaining internal work: see phase-specific sections in this file and prioritize items with executable local gates in the active Phase 21 backlog.
- External evidence still required when cited: hosted services, production credentials, legal/privacy/security approvals, and store/platform-signature approvals.

## 2026-06-09 Evidence Sweep

- Revalidated governance proposal/custody/policy/moderation and mirror persistence status versus current repository artifacts.
- Remaining local governance work in this phase is now represented only through active Phase 21 lanes; no new internal blockers found.
- External blockers remain legal/moderation review, key custody, activation deployment, and live governance/on-chain authority evidence.


## Phase 21 Reconciliation - 2026-06-06

- Reconciliation status: partially filled locally by later Phase 21 work.
- Filled locally since this file was written: governance lifecycle tests, invalid-window and zero-weight vote guards, targeted invariants, schema-backed proposal validation, deterministic proposal packaging, executable proposal-review CLI output, local Ed25519 proposal custody rehearsal, local content-addressed proposal package upload/fetch, local duplicate proposal/package detection, proposal-preview packaging, non-canonical creator proposal boundaries, a full schema-declared governance proposal breadth matrix, a local governance policy matrix for quorum/threshold/voting/timelock preview coverage, a local proposal moderation rehearsal matrix for duplicate/content-safety/IP/executable-payload/authority rejection reasons, a non-canonical governance event mirror indexer/log decoder, and a Godot governance status runtime interpreter.
- Still internally fillable: future creator content-pack schema cases only when new proposal module types are added by the roadmap; the previously listed broader local governance proposal fixture breadth, signature-rehearsal, local CAS, local duplicate-detection, local moderation-rehearsal, governance-indexer-placeholder, and engine-governance-runtime-placeholder gaps are now filled locally by the Phase 13 tools below.
- External evidence required: audited Governor/Timelock design, quorum/threshold/legal review, production signatures/key custody, production content-addressed storage, production duplicate/moderation engine, multisig/key custody, on-chain governance activation, and production proposal moderation/legal review.
- Authoritative active backlog: `GAPS_FOR_CODEX_PHASE21_20260521.md`.

## Status Update 2026-06-08 - Governance Mirror Read API And Runtime Wiring

- Added `indexer/api/phase13_governance_sync_endpoint_20260608.ts` with non-canonical proposal diff sync, proposal lookup, and proposal-vote listing endpoints.
- Mounted governance read endpoints into `Phase08IndexerServiceRuntime` and the real Phase 08 HTTP server, backed by a Postgres read model over `phase13_governance_proposals` and `phase13_governance_votes`.
- Wired live HTTP runtime polling for Phase 13 governance registry topics through `Phase13GovernanceEventStore` and `Phase13PostgresGovernanceWriter`; local validation covers the mounted API while preserving `canonicalAuthority: false` and `activationAuthority: false`.
- Remaining evidence gap after this pass: hosted governance indexer deployment, live governance proposal submission, on-chain activation, production database proof, audited Governor/Timelock design, moderation/legal approval, and release approval remain external evidence.

## Status Update 2026-06-06 - Governance Proposal Custody And Breadth

- Added `Phase13GovernanceEventStore` and `decodePhase13GovernanceRegistryLog` in `indexer/governance-indexer/phase13_governance_event_indexer_20260521.ts`.
- The local mirror decodes current `ProposalCreated`, `ProposalVoteCast`, and `ProposalStatusChanged` logs plus Phase 13 scaffold `ProposalSubmitted`, `ProposalTimelockScheduled`, `ProposalActivated`, and `ProposalSuperseded` logs, then emits `phase13.governance_indexer_diff.v1` with vote/status/proposal mirrors only.
- The indexer explicitly reports `canonicalAuthority: false` and `activationAuthority: false`; live deployed governance ingestion, on-chain activation authority, production storage, audit, and moderation/legal review remain external evidence.
- Added `interpret_proposal_mirror`, `interpret_indexer_diff`, and `runtime_policy_snapshot` to `engine/governance-runtime/phase13_governance_status_model_20260521.gd`.
- The Godot runtime now normalizes proposal statuses, interprets governance indexer diffs for display, blocks unsafe canonical/activation authority claims, and emits `CLIENT_GOVERNANCE_STATUS_DISPLAY_NOT_CANONICAL` metadata. Godot headless scaffold coverage now validates this behavior.

- Added `tools/proposal-builder/phase13_governance_proposal_custody_cli_20260606.ts`, `npm run governance:proposal-custody`, and `npm run test:governance-proposal-custody`.
- The custody CLI signs deterministic proposal packages with local non-production Ed25519 keys, verifies signatures before review readiness, writes/fetches packages through a local content-addressed store, and blocks duplicate proposal IDs or package hashes through a local index.
- The report redacts key paths and declares no canon, settlement, or activation authority. Production key custody, production content-addressed storage, production duplicate detection, moderation/legal review, live governance submission, on-chain activation, and audit remain external evidence.

- Added `content/governance-fixtures/phase13_governance_proposal_breadth_matrix_20260606.json`, covering all 16 Phase 13 schema-declared proposal types: region, dungeon, item, questline, faction lore, law, combat, RPG, species/class, vehicle/mount/ship, land claim, shop/vendor/economy, GUI content, balance patch, emergency pause, and deprecation/supersession.
- Added `tools/proposal-builder/phase13_governance_proposal_breadth_matrix_20260606.ts`, `npm run governance:proposal-breadth`, and `npm run test:governance-proposal-breadth` so every proposal type must package through JSON Schema validation, governance thresholds, rollout/rollback plans, no-active-canon disclosure, deterministic hashes, and no canon/settlement/activation authority.
- Remaining evidence gap after this pass: audited Governor/Timelock design, production signatures/key custody, production content-addressed storage, production duplicate detection, moderation/legal review, live governance submission, on-chain activation, and governance audit remain external or later production evidence.

## Status Update 2026-06-07 - Governance Policy Matrix

- Added `content/governance-fixtures/phase13_governance_policy_matrix_20260607.json`, covering standard pass, quorum-fail, threshold-fail, and emergency-pause fast-timelock cases.
- Added `tools/proposal-builder/phase13_governance_policy_matrix_20260607.ts`, `npm run governance:policy-matrix`, and `npm run test:governance-policy`; the validator recomputes consensus previews through `previewConsensus`, enforces local bounds for quorum/threshold/voting/timelock values, and blocks client activation/governance-policy mutation/settlement authority claims.

## Status Update 2026-06-08 - Proposal Moderation Rehearsal Matrix

- Added `content/governance-fixtures/phase13_proposal_moderation_matrix_20260608.json`, covering clean governance-review handoff, duplicate content rejection, protected visual/IP provenance rejection, executable creator script rejection, canonical/activation authority-claim rejection, and unsafe-content moderation failure.
- Added `tools/proposal-builder/phase13_proposal_moderation_matrix_20260608.ts`, `npm run governance:proposal-moderation`, and `npm run test:governance-proposal-moderation`; the validator recomputes moderation decisions from fixture signals, enforces required review categories, appeal/revision paths, and non-authority boundaries, and blocks client production-moderation/canon/activation claims.
- Remaining evidence gap after this pass: production moderation engine, production duplicate detection, legal/IP review staffing and approval, live governance submission, on-chain activation, and governance audit remain external evidence.
- Remaining evidence gap after this pass: audited Governor/Timelock design, production key custody, legal review, on-chain governance activation, and governance audit remain external evidence.

## Status Update 2026-06-08 - Governance Mirror Persistence

- Added `indexer/persistence/phase13_postgres_governance_writer_20260608.ts`, `tools/indexer/phase13_governance_persist_cli_20260608.ts`, `npm run governance:persist`, and `npm run test:governance-persist`.
- The writer and CLI persist decoded `phase13.governance_indexer_diff.v1` proposal/vote mirrors into rebuildable Postgres tables with redacted database reports, statement labels, proposal IDs, voter keys, and blockers for canonical or activation authority claims before opening a pool.
- Extended the Phase 21 migration/readiness/dry-run path with `phase13_governance_proposals` and `phase13_governance_votes` probe writes. Live governance submission, on-chain activation, deployed governance indexing, production database proof, audited Governor/Timelock design, moderation/legal review, and release approval remain external evidence.

## Version Identity
- Versioned filename: `GAPS_FOR_CODEX_PHASE13_20260521.md`
- Current phase status: Phase 13 complete
- Next phase: Phase 14 â€” Graphics, UI, and Retro Visual Identity

## Current Known Gaps

### Governance / Contracts
- Phase 13 governance contracts are scaffolds only.
- Foundry/Solidity compilation, lifecycle tests, fuzz/property tests, and targeted registry invariants are validated locally for the current scaffold contracts.
- The bootstrap governance proposal registry rejects empty manifests, inverted voting windows, zero-weight signal votes, duplicate proposals, duplicate voters, and out-of-window votes locally.
- No audited Governor/Timelock deployment exists.
- Proposal thresholds, quorum, voting period, timelock, and eligible voting weight now have local preview matrix coverage, but final production governance parameters and Governor/Timelock correctness remain unaudited external evidence.
- Final treasury/reward mechanics are not designed.

### Proposal Tooling
- TypeScript proposal-builder files compile locally and now validate proposals through the Phase 13 JSON Schema using Ajv, apply non-canonical/canon-boundary checks, emit deterministic review packages, and expose `npm run governance:proposal`.
- Local non-production Ed25519 signature verification is implemented by `npm run governance:proposal-custody`; production key custody and production signatures remain external evidence.
- Local content-addressed storage upload/fetch rehearsal is implemented by `npm run governance:proposal-custody`; production content-addressed storage remains external evidence.
- Local duplicate proposal ID/package hash detection is implemented through a non-production CAS index, and local proposal moderation rejection rehearsal is implemented by `npm run governance:proposal-moderation`; the production duplicate-detection/moderation engine remains external evidence.
- No production moderation pipeline exists; local moderation rehearsal does not approve proposals or replace legal/IP review.

### Indexer / Runtime
- Governance indexer placeholder gap is filled locally by `Phase13GovernanceEventStore` and `decodePhase13GovernanceRegistryLog`, which provide a rebuildable non-canonical mirror for proposal/vote/status/timelock/activation/supersession events.
- Governance mirror read API and HTTP runtime wiring are filled locally by `Phase13GovernanceSyncEndpoint`, mounted Phase 08 service/runtime routes, and the Postgres-backed governance read model over proposal/vote mirror tables.
- Engine governance runtime placeholder gap is filled locally by `Phase13GovernanceStatusModel20260521`, which interprets proposal mirror snapshots and indexer diffs for client display while blocking canon/activation/settlement authority claims.
- Local live HTTP runtime polling for governance registry topics is wired, but no hosted deployed chain event ingestion for governance proposals has been validated.

### Security / Abuse Prevention
- Full sybil-resistance model remains unresolved.
- Legal/moderation processes remain unresolved externally; local proposal moderation rehearsal now validates duplicate, content-safety, IP/provenance, executable-payload, and authority-boundary rejection reasons.
- Emergency pause authority requires careful design and audit.
- Proposal deposit/slashing economics are not finalized.

### Validation
- Phase 13 Python validation checks file presence, required content, schema/fixture shape, stale-status language, executable proposal CLI/schema-validation markers, proposal breadth, local custody, governance policy, proposal moderation rehearsal, governance indexer mirror markers, and governance runtime display-policy markers.
- Foundry now validates scaffold proposal lifecycle/access/clock boundaries and targeted invariants, but it does not validate production governance correctness.
