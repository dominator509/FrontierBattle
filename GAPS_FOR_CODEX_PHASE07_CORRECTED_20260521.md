# GAPS FOR CODEX - PHASE 07 CORRECTED 20260521

## Canonical Reconciliation - 2026-06-09

- Reconciliation status: this phase file is retained for historical context and is no longer the active executable backlog.
- Active authoritative backlog: GAPS_FOR_CODEX_PHASE21_20260521.md.
- Filled locally: many older phase items are now implemented (or their direct dependencies were removed) by later Phase 21 work where executable commands/tests/fixtures and evidence paths exist.
- Remaining internal work: see phase-specific sections in this file and prioritize items with executable local gates in the active Phase 21 backlog.
- External evidence still required when cited: hosted services, production credentials, legal/privacy/security approvals, and store/platform-signature approvals.

## 2026-06-09 Evidence Sweep

- Reconciled this phase document against current Phase 21 evidence in the repo.
- All remaining executable work from this phase is tracked in the active backlog; no new internal blockers were introduced.
- External evidence blockers remain the same (deployed services, credentials, signatures, audits, and production approvals).


## Phase 21 Reconciliation - 2026-06-06

- Reconciliation status: partially filled locally by later Phase 21 work.
- Filled locally since this file was written: Solidity/Foundry compilation, unit tests, gas snapshot drift gate, deployment scripts, SettlementRegistry, TitleRegistry settlement-operator transfer path, Base Sepolia deployment/source-verification/post-deploy evidence plumbing, local deployment/source-verification evidence audit hardening, settlement registry invariant coverage, TitleRegistry settlement-operator invariant coverage, local dry-run validation, and Ajv-backed schema fixture validation for the Phase 07 on-chain record schema.
- Still internally fillable: deeper invariants/property tests only when new contract state surfaces or settlement/governance invariants are added by the roadmap.
- Status update 2026-06-08 access-control review package: `tools/contracts/phase21_contract_access_control_review_cli_20260608.ts` and `npm run contracts:access-control-review` now build a deterministic local source-analysis package over Universe/Definition/Canon/Governance/Settlement/Title registry mutation surfaces, expected privileged modifiers, delegated guarded helper calls, source hashes, and unexpected unguarded mutation detection.
- Remaining evidence gap after this pass: formal governance/timelock review, independent contract audit, production key custody, mainnet/release approval, and external access-control signoff remain external.
- External evidence required: formal governance clock/timelock review, completed external gas/audit review, production-key custody, production release approval, and mainnet deployment approval.
- Authoritative active backlog: `GAPS_FOR_CODEX_PHASE21_20260521.md`.

## Latest Local Implementation Delta - 2026-06-08 Governance Proposal Vote Invariants
- Extended `GovernanceProposalRegistryInvariantHandler` in `chain/contracts/test/RegistryInvariant.t.sol` with adversarial duplicate-vote, before-window vote, and after-window vote attempts.
- The invariant selector set now fuzzes those paths alongside proposal creation, valid signal voting, governance status changes, invalid-window creation, zero-weight votes, unauthorized status changes, and unauthorized pause attempts.
- Extended Phase 07 and Phase 21 validation markers so deeper governance proposal vote-window and duplicate-vote invariant coverage remains part of the local release-controlled contract surface.
- Remaining evidence gap after this pass: formal governance clock/timelock review, completed external gas/audit review, production-key custody, release approval, and mainnet deployment approval remain external.

## Latest Local Implementation Delta - 2026-06-08 Title Settlement Operator Invariants
- Extended `TitleRegistryInvariantHandler` in `chain/contracts/test/RegistryInvariant.t.sol` with governance-approved settlement-operator rotation and settlement-backed title transfers through the real `TitleRegistry` interface.
- Added adversarial settlement-operator rotation and settlement-transfer attempts plus `invariant_titleSettlementOperatorMatchesHandlerModel`.
- This reduces the local title/settlement invariant gap without claiming formal governance review, audit, production-key custody, mainnet approval, or release approval.

## Latest Local Implementation Delta - 2026-06-08 Schema Fixture Matrix Coverage
- Added `content/blockchain-fixtures/dev_on_chain_record_phase07.json` and bound `content/schemas/on_chain_record_phase07.schema.json` into `tools/schema/phase21_schema_fixture_matrix_20260608.ts`.
- Extended Phase 07 and Phase 21 validation so Phase 07 schema drift, missing fixture coverage, and orphan schema additions fail locally and in CI.
- Remaining evidence gap after this pass: chain finality, deployed trust roots, external audit approval, production governance approval, and mainnet deployment approval remain external evidence.

## Latest Local Implementation Delta - 2026-06-07 Settlement Registry Invariants
- Added `SettlementRegistryInvariantHandler` and `SettlementRegistryInvariantTest` to `chain/contracts/test/RegistryInvariant.t.sol`.
- The invariant suite fuzzes governance/approved-validator settlement recording, validator status updates, duplicate-session attempts, unauthorized settlement writes, unauthorized validator changes, participant flag persistence, record field consistency, and account/asset balance mirrors.
- Extended Phase 07 and Phase 21 validation markers so this settlement invariant coverage remains part of the local release-controlled contract surface.
- Remaining evidence gap after this pass: formal governance/timelock review, completed external gas/audit review, production-key custody, release approval, and mainnet deployment approval remain external.

## Latest Local Implementation Delta - 2026-06-07 Contract Deployment Evidence Audit
- Added `tools/contracts/phase21_contract_deployment_evidence_audit_cli_20260607.ts`, `npm run contracts:deployment-evidence-audit`, and `npm run test:contracts-deployment-evidence`.
- The audit binds Base Sepolia deployment artifacts, post-deploy reports, and source-verification reports by deployment artifact hash, deployment block, transaction hash, required contract addresses, constructor args, verified contract count, bytecode observations, and redaction checks.
- Remaining evidence gap after this pass: formal governance/timelock review, completed external gas/audit review, production-key custody, release approval, and mainnet deployment approval remain external.

## Corrected Phase 07 Gaps
- Foundry/Solidity compilation was not verified during Phase 07.
- Foundry unit tests were not run during Phase 07.
- Base Sepolia deployment was not performed.
- Governance, pause, ownership/title, manifest lifecycle, gas, storage layout, and audit work remained incomplete.
- Godot client chain connectivity and indexer event ingestion remained incomplete.

## Phase 08 Entry Guard
Phase 08 may proceed from this corrected state, but it must preserve that blockchain canon remains the source of truth and that clients, indexers, local caches, and hosts are not canon authorities.
