# CHANGELOG.md

## 2026-06-20 - Settlement Evidence URI Contract Guard

- Hardened `SettlementRegistry.recordSettlement` so empty `evidenceUri` values are rejected on-chain.
- Extended settlement invalid-input fuzz coverage to prove empty evidence URI attempts do not persist settlement/session/participant/balance state.
- Updated Phase 07/21 validation and refreshed the Foundry gas snapshot for the added guard.

## 2026-06-20 - Production Evidence CLI

- Added `npm run evidence:production` for generating Phase 21 production-evidence readiness reports from explicit JSON, env booleans, or direct CLI flags.
- Persisted deterministic self-hashed reports while rejecting ambiguous mixed input sources.
- Updated the external evidence operator checklist and tests to include the executable production-evidence report path.
- Preserved the external boundary: real credentials, deployments, audits, approvals, signed exports, and release approval remain external evidence.

## 2026-06-20 - Production Evidence Platform Chain Granularity

- Extended the Phase 21 production evidence readiness model with separate checks for Godot Web evidence, browser matrix smoke, desktop installer smoke, mobile store readiness, manifest trust, platform export evidence, platform promotion evidence, and promotion pipeline evidence.
- Updated the external evidence operator checklist to use the current `release:godot-promotion-pipeline` command and current `release:godot-platform-promotion` flags.
- Added Vitest and Phase 20/21 static validation for the new production evidence blockers/checks and operator-command syntax.
- Preserved the external boundary: real signed artifacts, device/browser/OS smoke, deployed services, audits, platform/legal/security/privacy approvals, and production release approval remain outside local evidence.

## 2026-06-20 - Manifest Trust Platform Evidence Binding

- Required passed Phase 21 manifest-trust bundle reports inside Godot platform export evidence.
- Bound manifest-trust report hashes, local non-canonical authority, GUI/visual/canon/content coverage, and bundle hashes through platform export evidence and promotion evidence.
- Extended the one-shot Godot promotion pipeline with supplied/generated `--manifest-trust-*` inputs before platform export evidence is built.
- Added Vitest and Phase 21 static validation for manifest-trust platform binding, CLI persistence, pipeline generation, and promotion hash preservation.
- Preserved the external boundary: production trust roots, chain/deployed trust registration, audits, signing/notarization, store/platform review, and production release approval remain outside local evidence.

## 2026-06-20 - Mobile Store Readiness Evidence Binding

- Added a Phase 21 mobile store-readiness CLI for Android/iOS Godot export artifact integrity and platform policy review boundaries.
- Bound mobile artifact hashes, smoke flags, iOS credential-boundary evidence, and wallet/NFT/account/store-listing restriction metadata into deterministic readiness/report hashes.
- Required mobile readiness evidence inside platform export evidence and platform promotion for Android/iOS targets, with one-shot pipeline generation via `--mobile-store-readiness-*`.
- Added Vitest and Phase 21 static validation for passed mobile readiness, unsafe artifact blocking, CLI persistence, platform binding, pipeline generation, and promotion hash preservation.
- Preserved the external boundary: real mobile device smoke, Android/iOS signing credentials, app-store/platform wallet/NFT approval, store listing approval, and production release approval remain outside local evidence.

## 2026-06-20 - Desktop Installer Smoke Promotion Binding

- Required passing desktop installer-smoke evidence for Windows, macOS, and Linux targets inside the Phase 21 Godot platform export evidence bundle.
- Bound desktop smoke report hashes, covered desktop targets, and package counts through platform export evidence and platform promotion evidence.
- Extended the one-shot Godot promotion pipeline with generated/supplied `--desktop-installer-smoke-*` inputs so desktop smoke evidence is produced before platform export evidence when requested.
- Added Vitest and Phase 21 static validation for desktop smoke binding, missing desktop smoke blockers, pipeline generation, and promotion hash preservation.
- Preserved the external boundary: signed installers, notarization, real OS install/launch/uninstall smoke, distribution review, and production release approval remain outside local evidence.

## 2026-06-20 - Desktop Installer Smoke Evidence

- Added a Phase 21 desktop installer-smoke CLI for Windows, macOS, and Linux Godot export package metadata.
- Bound desktop artifact paths, hashes, byte sizes, executed-export flags, export-smoke flags, package kind, and metadata-only local install simulation into deterministic smoke/report hashes.
- Added Vitest and Phase 21 static validation for passed desktop smoke, unsafe artifact blocking, CLI persistence, and external signing/notarization/real-OS-install approval boundaries.
- Preserved the external boundary: signed installers, macOS notarization, real OS install/launch/uninstall smoke, distribution review, and production release approval remain outside local evidence.

## 2026-06-20 - Promotion Pipeline Web Smoke Generation

- Extended the one-shot Godot promotion pipeline with Web HTTP smoke output flags/env fallbacks.
- The pipeline can now generate local Web smoke evidence, persist the report, bind it into the release manifest, and carry it through Web export evidence, platform export evidence, and promotion.
- Added Vitest and Phase 21 static validation for generated Web smoke stage wiring, supplied-report behavior, runtime blockers, and ambiguous smoke input rejection.
- Preserved the external boundary: real device/browser lab execution, signing/notarization, store/platform review, legal/privacy/security approval, and production release approval remain outside local evidence.

## 2026-06-20 - Promotion Pipeline Browser Matrix Generation

- Extended the one-shot Godot promotion pipeline with browser-matrix config and output flags/env fallbacks.
- The pipeline can now generate local browser-matrix smoke evidence, persist the matrix report, bind it into Web export evidence, and carry it through platform export evidence and promotion.
- Added Vitest and Phase 21 static validation for the generated matrix stage and missing matrix config/output blockers.
- Preserved the external boundary: real device/browser lab execution, signing/notarization, store/platform review, legal/privacy/security approval, and production release approval remain outside local evidence.

## 2026-06-20 - Platform Promotion Export Evidence Binding

- Extended the Phase 21 Godot platform-promotion evidence CLI to require a platform export evidence bundle before platform-review handoff.
- Verified the platform export evidence report hash, bundle hash, artifact path/hash/size binding, release-manifest binding, and browser-matrix smoke hash in the promotion report.
- Extended the one-shot Godot promotion pipeline to consume browser-matrix evidence, generate Web export evidence, generate platform export evidence, and pass that platform evidence into promotion.
- Added Vitest and Phase 21 static validation so missing, blocked, stale, or mismatched platform export evidence blocks promotion.
- Preserved the external boundary: signing/notarization, real device/browser lab execution, store/platform review, legal/privacy/security approval, and production release approval remain outside local evidence.

## 2026-06-20 - Platform Export Browser Matrix Binding

- Extended the Phase 21 Godot platform export evidence bundle so Web targets require verified Web browser-matrix evidence.
- Bound `webBrowserMatrixSmokeHash`, matrix profile counts, browser-family coverage, and profile report hashes into deterministic platform export evidence.
- Added Vitest and Phase 20/21 static validation for successful matrix binding plus missing hash, missing summary, and unverified matrix blockers.
- Preserved the external boundary: real device-lab browser smoke, mobile execution, signing/notarization, store/platform review, and release approval remain outside local evidence.

## 2026-06-20 - Settlement Title Transfer Invariant Model Fix

- Tightened the SettlementRegistry/TitleRegistry integration invariant model to track the last settlement-backed recipient separately from the current title owner.
- Fixed a failing invariant path where a later direct title transfer after settlement could make historical settlement participant checks compare against the wrong owner.
- Verified the reproduced failing invariant seed and the full Foundry contract suite.
- Preserved the external boundary: external audit, deployed contract proof, live settlement execution, source verification, and mainnet approval remain outside local evidence.

## 2026-06-20 - Web Export Evidence Browser Matrix Binding

- Extended the Phase 21 Godot Web export evidence bundle to accept and validate browser-matrix smoke reports.
- Bound matrix profile counts, browser-family coverage, profile report hashes, and `browserMatrixSmokeHash` into deterministic Web export evidence.
- Added Vitest and Phase 20/21 static validation for matrix binding plus stale hash, wrong export path, and insufficient family coverage blockers.
- Preserved the external boundary: real device-lab browser smoke, mobile execution, signing/notarization, store/platform review, and release approval remain outside local evidence.

## 2026-06-20 - Web Browser Matrix Smoke Evidence

- Added a Phase 21 Godot Web browser matrix smoke CLI for running configured local desktop browser profiles against a passed Web export.
- Reused the existing single-browser smoke path for each profile, then bound profile report hashes, page hashes, browser-family coverage, and deterministic matrix/report hashes into a non-canonical evidence report.
- Extended Vitest and Phase 20/21 static validation for two-family matrix coverage, required-profile failure blocking, and real-device/platform approval boundary markers.
- Preserved the external boundary: real device-lab browser smoke, mobile execution, signing/notarization, store/platform review, and release approval remain outside local evidence.

## 2026-06-20 - Release Artifact Symbol Evidence Binding

- Added a Phase 18 release-artifact symbol evidence CLI that derives local crash-symbol/source-map evidence from a passed Godot export execution report.
- Bound generated telemetry symbol evidence to actual export artifact path, SHA-256, size, execution, and smoke metadata while verifying the export report hash.
- Extended Vitest and Phase 18/21 static validation for successful binding, stale export report rejection, target mismatch rejection, generated evidence output, and production-upload boundary warnings.
- Preserved the external boundary: real symbol/source-map upload, provider symbolication, signed/platform-approved artifacts, hosted telemetry services, and legal/privacy/security approvals remain outside local evidence.

## 2026-06-20 - Packaged Canon Mirror Bootstrap Evidence

- Added a packaged Godot dev canon manifest/package mirror under `apps/godot-client/project/assets/canon/`.
- Extended the Phase 21 canon mirror loader, bootstrap smoke, export evidence, and scaffold/static validation to verify packaged-resource hashes and repo package parity.
- Preserved the external boundary: durable production content storage/CDN mirrors, live chain registration, signed canon-package approval, platform review, and release approval remain outside local evidence.

## 2026-06-20 - Exported WebSocket Transport Runtime Evidence

- Mirrored the Phase 15 Godot WebSocket transport adapter into the exported runtime package.
- Added the adapter to Phase 21 Godot export dependency evidence so reports hash it and verify exported source-logic parity.
- Extended Vitest and Phase 21 static validation for the exported-runtime artifact and drift coverage.
- Preserved the external boundary: deployed relay/matchmaking, production auth, live validator replay, real high-risk session evidence, signed/platform-approved exports, and approvals remain outside local evidence.

## 2026-06-20 - Cross-Contract Participant Invariant Coverage

- Expanded the title/settlement integration invariant harness with empty, duplicate, and zero-address participant settlement attempts.
- Added zero-success invariant coverage for malformed cross-contract participant sets so they cannot mutate title-linked settlement records, participant flags, session flags, validator mirrors, or balances.
- Added Phase 07/21 static validation requiring the cross-contract invalid-participant selector markers.
- Preserved the external boundary: formal audit, production validator custody, live title/settlement execution, deployed contract proof, source verification, and mainnet approval remain outside local evidence.

## 2026-06-20 - Cross-Contract Replay Invariant Coverage

- Expanded the title/settlement integration invariant harness with exact duplicate settlement replay attempts after valid local cross-contract settlement records.
- Refactored integration settlement tracking into a shared helper so replay setup uses the same expected-state mirror as normal settlement records.
- Added Phase 07/21 static validation requiring the cross-contract replay selector marker.
- Preserved the external boundary: formal audit, production validator custody, live title/settlement execution, deployed contract proof, source verification, and mainnet approval remain outside local evidence.

## 2026-06-20 - Duplicate Settlement Replay Invariant Coverage

- Expanded the standalone Foundry settlement invariant harness with exact duplicate settlement replay attempts after valid local settlement records.
- Added Phase 07/21 static validation markers requiring the duplicate-settlement replay selector and zero-success assertion.
- Preserved the external boundary: formal audit, production validator custody, live settlement execution, deployed contract proof, source verification, and mainnet approval remain outside local evidence.

## 2026-06-20 - Settlement Participant Invariant Coverage

- Expanded the standalone Foundry settlement invariant harness with authorized settlement attempts using empty, duplicate, and zero-address participant sets.
- Added Phase 07/21 static validation markers requiring those invalid-participant selectors and the zero-success assertion.
- Preserved the external boundary: hosted validator services, live anti-fraud feeds, deployed settlement execution, production validator custody, external audit, and mainnet approval remain outside local evidence.

## 2026-06-20 - Missing Proposal Invariant Coverage

- Expanded the Foundry governance proposal invariant harness with missing-proposal vote and status-change attempts.
- Added Phase 07/21 static validation markers requiring the missing-proposal selectors and zero-success assertion.
- Preserved the external boundary: formal Governor/Timelock design review, production voter/proposer identity policy, production key custody, deployed governance proof, external audit, and mainnet approval remain outside local evidence.

## 2026-06-20 - Malformed Settlement Evidence Invariant Coverage

- Expanded the standalone Foundry title invariant harness so legitimate settlement-operator calls are fuzzed with wrong-kind settlement records and missing-participant title-transfer records.
- Added Phase 07/21 static validation markers requiring those malformed-evidence selectors and the zero-success assertion.
- Preserved the external boundary: hosted validator services, production title records, live settlement execution, deployed contract proof, external audit, production key custody, and mainnet approval remain outside local evidence.

## 2026-06-20 - Cross-Contract Settlement Provenance Invariant Coverage

- Tightened the composed Foundry settlement/title invariant so settlement-backed title transfers preserve exact settlement model provenance.
- Added Phase 07/21 static validation markers for settlement kind, session, validator, recorded-at, final-balance root, session-settled, and participant-model checks.
- Preserved the external boundary: formal external audit, governance/timelock review, production title records, live settlement execution, production key custody, deployed contract proof, and mainnet approval remain outside local evidence.

## 2026-06-20 - Title Timestamp Invariant Coverage

- Expanded the Foundry `TitleRegistryInvariantTest` harness with timestamp monotonicity and handler-model checks for generated title records.
- Added Phase 07/21 static validation markers so the local release checks require the title timestamp invariant alongside existing settlement/title invariants.
- Preserved the external boundary: formal external audit, governance/timelock review, production title records, live settlement execution, production key custody, deployed contract proof, and mainnet approval remain outside local evidence.

## 2026-06-20 - Unsafe Authority Primitive Access-Review Completeness

- Hardened the Phase 21 contract access-control review to block `tx.origin` and inline `assembly` markers inside mutating Solidity surfaces.
- Added Vitest drift coverage proving a guarded `setGuardian` mutation cannot introduce authority-bypass primitives through the reviewed access-control surface.
- Preserved the external boundary: formal external audit, audited Governor/Timelock design review, production key custody, deployed contract proof, and mainnet approval remain outside local evidence.

## 2026-06-20 - Low-Level Call Mutation Access-Review Completeness

- Hardened the Phase 21 contract access-control review to block low-level `call`, `delegatecall`, `staticcall`, or `selfdestruct` markers inside mutating Solidity surfaces.
- Added Vitest drift coverage proving a guarded `setGuardian` mutation cannot smuggle a low-level value call through the reviewed access-control surface.
- Preserved the external boundary: formal external audit, audited Governor/Timelock design review, production key custody, deployed contract proof, and mainnet approval remain outside local evidence.

## 2026-06-20 - Overloaded Mutation Surface Access-Review Completeness

- Hardened the Phase 21 contract access-control review to block duplicate mutating function names in the same Solidity source.
- Added Vitest drift coverage proving a privileged same-name `setGuardian` overload cannot inherit an already reviewed access-control surface.
- Preserved the external boundary: formal external audit, audited Governor/Timelock design review, production key custody, deployed contract proof, and mainnet approval remain outside local evidence.

## 2026-06-20 - Fallback/Receive Entrypoint Access-Review Completeness

- Hardened the Phase 21 contract access-control review to scan Solidity `receive()` and `fallback()` entrypoints alongside named functions.
- Added Vitest drift coverage proving injected payable entrypoints that mutate state block as both unreviewed and unguarded.
- Preserved the external boundary: formal external audit, audited Governor/Timelock design review, production key custody, deployed contract proof, and mainnet approval remain outside local evidence.

## 2026-06-20 - Constructor Authority Access-Review Coverage

- Expanded the Phase 21 contract access-control review to inspect constructor authority initialization as first-class review cases.
- Added constructor case counts, constructor guard checks, and Vitest drift coverage proving a missing bootstrap governance zero-address guard blocks readiness.
- Preserved the external boundary: formal external audit, audited Governor/Timelock design review, production key custody, deployed contract proof, and mainnet approval remain outside local evidence.

## 2026-06-20 - Internal Scalar State-Write Access-Review Completeness

- Hardened the Phase 21 contract access-control review to derive top-level Solidity state variables from each reviewed source file.
- Added Vitest drift coverage proving an unreviewed internal scalar write helper, `_unsafeSetPause`, blocks as both unreviewed and unguarded.
- Preserved the external boundary: formal external audit, audited Governor/Timelock design review, production key custody, deployed contract proof, and mainnet approval remain outside local evidence.

## 2026-06-20 - Internal Mutation Helper Access-Review Completeness

- Hardened the Phase 21 contract access-control review so internal/private helpers are skipped only when their bodies do not match state-write patterns.
- Added Vitest drift coverage proving an unreviewed `_unsafeAdjustBalance` internal balance write blocks as both unreviewed and unguarded.
- Preserved the external boundary: formal external audit, audited Governor/Timelock design review, production key custody, deployed contract proof, and mainnet approval remain outside local evidence.

## 2026-06-20 - Source-Scoped Unprivileged Write Review

- Hardened the Phase 21 contract access-control review so public/evidence write exceptions are keyed by `source.sol:functionName`.
- Added Vitest drift coverage proving an allowed-name mutation in the wrong contract blocks as unreviewed and unguarded instead of inheriting the exception.
- Preserved the external boundary: formal external audit, audited Governor/Timelock design review, production key custody, deployed contract proof, and mainnet approval remain outside local evidence.

## 2026-06-20 - Modifier Surface Completeness Review

- Hardened the Phase 21 contract access-control review to scan all modifier declarations in the reviewed Solidity source inventory.
- Added `unreviewedModifierWarnings` and blockers for modifier declarations missing from the required modifier-body review matrix, with Vitest drift coverage.
- Preserved the external boundary: formal external audit, audited Governor/Timelock design review, production key custody, deployed contract proof, and mainnet approval remain outside local evidence.

## 2026-06-20 - Phase 13 Existence Modifier Access-Review Coverage

- Expanded the Phase 21 contract access-control review to inspect the Phase 13 `onlyExisting` modifier body.
- Required the `exists[proposalId]` guard and modifier continuation, with Vitest drift coverage proving weakened proposal-existence modifier bodies block local access-control readiness.
- Preserved the external boundary: formal external audit, audited Governor/Timelock design review, production governance key custody, deployed governance proof, and mainnet approval remain outside local evidence.

## 2026-06-20 - Contract Source Inventory Access-Review Coverage

- Expanded the Phase 21 contract access-control review with an explicit expected Solidity source inventory.
- Required all expected contract sources, including type-only files, to be hashed and blocked missing or unexpected `.sol` sources when inventory listing is available.
- Preserved the external boundary: formal external audit, deployed source verification, production key custody, live contract execution, and mainnet approval remain outside local evidence.

## 2026-06-20 - Modifier Body Access-Review Coverage

- Expanded the Phase 21 contract access-control review to inspect modifier bodies for governance, guardian/pause, settlement validator, and title settlement-operator guards.
- Required modifier continuation plus source-reviewed body guards, with Vitest drift coverage proving weakened modifier bodies block even when functions still name the modifiers.
- Preserved the external boundary: formal external audit, governance/timelock review, production key custody, deployed contract proof, live settlement execution, and mainnet approval remain outside local evidence.

## 2026-06-20 - Settlement Participant Storage Access-Review Coverage

- Expanded the Phase 21 contract access-control review to treat `_storeParticipants` as a reviewed settlement participant mutation helper.
- Required source-reviewed body guards for zero participants, duplicate participant flags, and participant-flag writes, with Vitest drift coverage.
- Preserved the external boundary: formal external audit, governance/timelock review, production validator custody, deployed contract proof, live settlement execution, and mainnet approval remain outside local evidence.

## 2026-06-20 - Settlement Delta Access-Review Coverage

- Expanded the Phase 21 contract access-control review to treat `_applyBalanceDeltas` as a reviewed settlement economy mutation helper.
- Required source-reviewed body guards for invalid delta fields, non-participant delta accounts, debit underflow, balance writes, and final-balance-root updates, with Vitest drift coverage.
- Preserved the external boundary: formal external audit, governance/timelock review, production validator custody, live settlement execution, deployed contract proof, and mainnet approval remain outside local evidence.

## 2026-06-20 - Settlement Balance-Delta Participant Guard

- Hardened `SettlementRegistry.recordSettlement` so balance deltas can only mutate accounts declared as settlement participants.
- Extended Foundry invalid-delta atomicity fuzz coverage for non-participant delta accounts and required the guard through Phase 07/21 static validators.
- Preserved the external boundary: hosted validators, live anti-fraud feeds, external audit, production key custody, live settlement execution, and mainnet approval remain outside local evidence.

## 2026-06-20 - Settlement-Backed Title Transfer Contract Guard

- Hardened `TitleRegistry.settleTitleTransfer` so settlement-backed ownership moves must validate a real `TitleTransfer` settlement record and participant link before title owner mutation.
- Converted title-settlement Foundry tests and invariants to use recorded settlement records for valid paths, while invalid kind and missing-participant references now prove atomic non-mutation.
- Extended the contract access-control review and Phase 07/21 static validators for the new settlement-backed title-transfer guards.
- Refreshed the local Foundry gas snapshot and scaffold gas budget for the verified title-settlement path.
- Preserved the external boundary: formal access-control review, external audit, production key custody, deployed title records, live settlement execution, and mainnet approval remain outside local evidence.

## 2026-06-20 - Title-Transfer Participant Link Invariant Coverage

- Tightened the cross-contract settlement/title invariant handler so settlement-backed title transfers only use recorded `TitleTransfer` settlements that include both previous and next title owners as settlement participants.
- Added invariant assertions that the latest settlement-backed ownership handoff is participant-linked on the rebuildable settlement mirror.
- Extended Phase 07/21 static validation for the title-transfer participant-link invariant markers.
- Preserved the external boundary: hosted validators, live settlement execution, deployed title records, external audit, production key custody, and mainnet approval remain outside local evidence.

## 2026-06-20 - Title-Transfer Settlement Kind Invariant Coverage

- Tightened the cross-contract settlement/title invariant handler so settlement-backed title transfers only use recorded `TitleTransfer` settlements.
- Added invariant assertions that settlement-backed title ownership changes reference existing `CanonicalTypes.SettlementKind.TitleTransfer` records.
- Extended Phase 07/21 static validation for the title-transfer settlement-kind invariant markers.
- Preserved the external boundary: hosted validators, live settlement execution, deployed title records, external audit, production key custody, and mainnet approval remain outside local evidence.

## 2026-06-20 - Title And Proposal ID Input-Scoping Property Coverage

- Added Foundry fuzz coverage for `createTitle` returned-ID determinism across title kind, definition ID, location ID, owner, manifest hash, and salt.
- Added Foundry fuzz coverage for `createProposal` returned-ID determinism across target record ID, manifest hash, proposer, and salt.
- Extended Phase 07/21 static validation for the new title/proposal ID input-scoping property markers.
- Preserved the external boundary: formal namespace review, production title records, governance/timelock review, audit, and mainnet approval remain outside local evidence.

## 2026-06-20 - Settlement Helper Hash Input-Scoping Property Coverage

- Added Foundry fuzz coverage for `computeSettlementId` determinism across settlement kind, session, command/replay/result/reward/final-balance/validator-evidence hashes, and salt.
- Added Foundry fuzz coverage for `computeNextBalanceRoot` determinism across previous root, account, asset ID, and final balance.
- Extended Phase 07/21 static validation for the new settlement ID and balance-root input-scoping property markers.
- Preserved the external boundary: formal settlement namespace review, live validator replay, deployed settlement execution, audit, and mainnet approval remain outside local evidence.

## 2026-06-20 - Canon Record ID Input-Scoping Property Coverage

- Expanded Foundry fuzz coverage for `computeRecordId` determinism across content kind, parent/scope ID, manifest hash, creator, and salt input dimensions.
- Extended Phase 07/21 static validation for the full input-scoping property markers.
- Preserved the external boundary: formal namespace review, production canon records, governance/timelock review, audit, and mainnet approval remain outside local evidence.

## 2026-06-20 - Typed Definition Wrapper Event/Metadata Property Coverage

- Added Foundry coverage for typed species/class/item/law definition helper event emission, deterministic definition IDs, and metadata persistence.
- Extended Phase 07/21 static validation for the new typed definition wrapper event/metadata property markers.
- Preserved the external boundary: production canon definitions, content review, governance/timelock review, audit, and mainnet approval remain outside local evidence.

## 2026-06-20 - Universe Hierarchy Registration Event/Metadata Property Coverage

- Added Foundry fuzz coverage for typed universe hierarchy registration event emission, deterministic root/sector/world/region/zone IDs, parent-link preservation, and manifest/content/schema/ruleset metadata persistence.
- Extended Phase 07/21 static validation for the new positive universe hierarchy event/metadata property markers.
- Preserved the external boundary: production canon records, formal governance/timelock review, production content approval, audit, and mainnet approval remain outside local evidence.

## 2026-06-20 - Governance Proposal Status Event/State Property Coverage

- Added Foundry fuzz coverage for bootstrap governance status-change event emission, requested status persistence, vote-total preservation, voter-marker preservation, and proposal identity/window field preservation.
- Extended Phase 07/21 static validation for the new positive governance status-change event/state property markers.
- Preserved the external boundary: formal Governor/Timelock review, production lifecycle policy, governance key custody, audit, and mainnet approval remain outside local evidence.

## 2026-06-20 - Governance Proposal Creation Event/State Property Coverage

- Added Foundry fuzz coverage for bootstrap governance proposal creation event emission, deterministic proposal ID return, persisted target/manifest/proposer/voting-window fields, zeroed votes, unset voter marker, and initial `Proposed` status.
- Extended Phase 07/21 static validation for the new positive governance proposal-creation event/state property markers.
- Preserved the external boundary: formal Governor/Timelock review, proposer identity/reputation policy, governance key custody, audit, and mainnet approval remain outside local evidence.

## 2026-06-20 - Governance Signal Vote Event/State Property Coverage

- Added Foundry fuzz coverage for bootstrap governance signal-vote event emission, yes/no vote accumulation, voter markers, and proposal identity/window/status preservation.
- Extended Phase 07/21 static validation for the new positive governance signal-vote event/state property markers.
- Preserved the external boundary: formal Governor/Timelock review, voter identity/eligible-weight policy, anti-Sybil controls, production governance key custody, audit, and mainnet approval remain outside local evidence.

## 2026-06-20 - Settlement Operator Rotation Event/State Property Coverage

- Added Foundry fuzz coverage for `TitleRegistry.setSettlementOperator` event emission, settlement-title authority rotation, previous-operator rejection, new-operator title transfer authority, and settlement/economy mirror preservation.
- Extended Phase 07/21 static validation for the new positive settlement-operator event/state property markers.
- Preserved the external boundary: hosted validator services, production title records, deployed settlement/title proof, production key custody, audit, and mainnet approval remain outside local evidence.

## 2026-06-20 - Settlement Validator Status Event/State Property Coverage

- Added Foundry fuzz coverage for `SettlementRegistry.setValidator` approval/revocation event emission, preserved settlement/economy mirror state, revoked-validator rejection, and newly approved validator settlement authority.
- Extended Phase 07/21 static validation for the new positive settlement-validator status property markers.
- Preserved the external boundary: hosted validator services, production validator custody, live anti-fraud feeds, deployed contract proof, audit, and mainnet approval remain outside local evidence.

## 2026-06-20 - Access-Control Authority Event/State Property Coverage

- Added Foundry fuzz coverage for `UniverseAccess` governance transfer, guardian rotation, and pause/unpause event emission plus authority-state preservation.
- Extended Phase 07/21 static validation for the new positive access-control event/state property markers.
- Preserved the external boundary: formal Governor/Timelock design review, production key custody, deployed contract proof, audit, and mainnet approval remain outside local evidence.

## 2026-06-20 - Canon Lifecycle Event/State Property Coverage

- Added Foundry fuzz coverage for canon record registration, activation, and supersession event emission plus previous/replacement record field preservation.
- Extended Phase 07/21 static validation for the new positive canon lifecycle property markers.
- Preserved the external boundary: production canon records, formal governance/timelock review, external gas review, audit, production key custody, and release approval remain outside local evidence.

## 2026-06-20 - Definition Registration Event/Persistence Property Coverage

- Added Foundry fuzz coverage for `DefinitionRegistry.registerDefinition` event emission, deterministic definition ID return, persisted canon-record fields, approved status initialization, and timestamp/supersession initialization.
- Extended Phase 07/21 static validation for the new positive definition-registration property markers.
- Preserved the external boundary: production canon records, formal governance/timelock review, external gas review, audit, production key custody, and release approval remain outside local evidence.

## 2026-06-20 - Title Creation Event/Persistence Property Coverage

- Added Foundry fuzz coverage for governance title creation event emission, deterministic title ID return, persisted record fields, initial risk/active flags, and timestamp initialization.
- Extended Phase 07/21 static validation for the new positive title-creation property markers.
- Preserved the external boundary: production title records, formal governance/timelock review, external gas review, audit, production key custody, and release approval remain outside local evidence.

## 2026-06-20 - Title Metadata Event/State Property Coverage

- Added Foundry fuzz coverage for governance title risk/location metadata event emission, intended field mutation, identity/owner/manifest preservation, and timestamp advancement.
- Extended Phase 07/21 static validation for the new positive title-metadata property markers.
- Preserved the external boundary: production title records, formal governance/timelock review, external gas review, audit, production key custody, and release approval remain outside local evidence.

## 2026-06-20 - Direct Title Transfer Event/State Property Coverage

- Added Foundry fuzz coverage for direct owner title transfer event emission, ownership movement, identity/metadata preservation, risk/active flag preservation, and timestamp update behavior.
- Extended Phase 07/21 static validation for the new positive direct title-transfer property markers.
- Preserved the external boundary: production title records, formal governance/timelock review, external gas review, audit, production key custody, and release approval remain outside local evidence.

## 2026-06-20 - Title Settlement Transfer Event/State Property Coverage

- Added Foundry fuzz coverage for settlement-operator title transfer event emission, title identity preservation, referenced settlement record preservation, ownership movement, and timestamp update behavior.
- Extended Phase 07/21 static validation for the new positive title-settlement property markers.
- Preserved the external boundary: hosted validator services, live anti-fraud feeds, deployed title records, audit, production key custody, and release approval remain outside local evidence.

## 2026-06-20 - Phase 13 Activation Event/State Property Coverage

- Added Foundry fuzz coverage for Phase 13 activation event emission, activation-readiness preservation, consensus tally preservation, timelock/content binding, zero appeal state, no-supersession linkage, and lifecycle record-hash mutation.
- Extended Phase 13/21 static validation for the new activation event/state property markers.
- Preserved the external boundary: formal governance clock/timelock review, production activation policy, production key custody, audit, and mainnet approval remain outside local evidence.

## 2026-06-20 - Reviewed Dev Fixture Identity/Asset Cleanup

- Replaced active dev fixture placeholder identity/asset refs with deterministic local reviewed IDs across Phase 06, 09, 12, 13, 16, and 17 content fixtures.
- Updated the Phase 06 canon package hash and Phase 09 GUI manifest self-hash, and extended phase validators plus Phase 21 validation to reject placeholder refs returning in those active fixture surfaces.
- Preserved the external boundary: real creator identities, host public keys, privacy/moderation contacts, proposer reputation services, production asset review, legal/privacy approval, and platform approval remain outside local evidence.

## 2026-06-20 - Phase 13 Validated Review Event/State Property Coverage

- Added Foundry fuzz coverage for Phase 13 validated-to-review event emission, validation evidence preservation, zero review-attestation/voting/timelock/consensus/activation/appeal side effects, appeal-window preservation, and lifecycle record-hash mutation.
- Extended Phase 13/21 static validation for the new validated-review event/state property markers.
- Preserved the external boundary: production validator/reviewer identity proofing, moderation/legal review policy, anti-Sybil reviewer governance, mature Governor/Timelock design, key custody, audit, and mainnet approval remain outside local evidence.

## 2026-06-20 - Phase 13 Validated Rejection Event/State Property Coverage

- Added Foundry fuzz coverage for Phase 13 validated-proposal rejection event emission, validation evidence preservation, zero review/voting/timelock/consensus/activation/appeal-evidence side effects, deterministic appeal-window opening, and lifecycle record-hash mutation.
- Extended Phase 13/21 static validation for the new validated-rejection event/state property markers.
- Preserved the external boundary: production validator identity proofing, moderation/legal rejection policy, appeal-board policy, mature Governor/Timelock design, key custody, audit, and mainnet approval remain outside local evidence.

## 2026-06-20 - Phase 13 Submitted Rejection Event/State Property Coverage

- Added Foundry fuzz coverage for Phase 13 submitted-proposal rejection event emission, submitted evidence preservation, zero review/voting/timelock/consensus/activation/appeal-evidence side effects, deterministic appeal-window opening, and lifecycle record-hash mutation.
- Extended Phase 13/21 static validation for the new submitted-rejection event/state property markers.
- Preserved the external boundary: production proposer/reviewer identity proofing, moderation/legal rejection policy, appeal-board policy, mature Governor/Timelock design, key custody, audit, and mainnet approval remain outside local evidence.

## 2026-06-20 - Phase 13 Review Voting Event/State Property Coverage

- Added Foundry fuzz coverage for Phase 13 review-to-voting event emission, voting timestamp persistence, review-attestation preservation, unset timelock/consensus/activation/appeal state, and lifecycle record-hash mutation.
- Extended Phase 13/21 static validation for the new review-voting event/state property markers.
- Preserved the external boundary: production reviewer identity proofing, eligible-voter policy, anti-Sybil voting policy, mature Governor/Timelock design, key custody, audit, and mainnet approval remain outside local evidence.

## 2026-06-20 - Phase 13 Review Rejection Event/State Property Coverage

- Added Foundry fuzz coverage for Phase 13 review-stage rejection event emission, review-attestation preservation, deterministic appeal-window opening, unset voting/timelock/consensus/activation/appeal-evidence state, and lifecycle record-hash mutation.
- Extended Phase 13/21 static validation for the new review-rejection event/state property markers.
- Preserved the external boundary: production reviewer identity proofing, moderation/legal rejection policy, appeal-board policy, mature Governor/Timelock design, key custody, audit, and mainnet approval remain outside local evidence.

## 2026-06-20 - Phase 13 Review Attestation Event/State Property Coverage

- Added Foundry fuzz coverage for Phase 13 review-attestation event emission, reviewer/hash/kind persistence, submitted evidence preservation, stable `Review` lifecycle state, and unset consensus/activation/appeal side effects.
- Extended Phase 13/21 static validation for the new review-attestation event/state property markers.
- Preserved the external boundary: production reviewer identity proofing, moderation/legal policy, anti-Sybil reviewer governance, key custody, audit, and mainnet approval remain outside local evidence.

## 2026-06-20 - Phase 13 Validation Event/State Property Coverage

- Added Foundry fuzz coverage for Phase 13 validation event emission, submitted evidence preservation, unset voting/timelock/review/consensus/activation/appeal state, and lifecycle record-hash transition.
- Extended Phase 13/21 static validation for the new validation event/state property markers.
- Preserved the external boundary: production validator identity, validation policy, legal/moderation approval, mature Governor/Timelock design, key custody, audit, and mainnet approval remain outside local evidence.

## 2026-06-20 - Phase 13 Appeal Event/State Property Coverage

- Added Foundry fuzz coverage for Phase 13 appeal event emission, preserved failed consensus and appeal evidence, appeal-open timestamp preservation, no timelock/activation side effects, and lifecycle record-hash transition.
- Extended Phase 13/21 static validation for the new appeal event/state property markers.

## 2026-06-20 - Phase 13 Voting Rejection Event/State Property Coverage

- Added Foundry fuzz coverage for Phase 13 voting rejection event emission, persisted failed consensus/voter evidence, voting-window preservation, deterministic appeal-window opening, no timelock/activation side effects, and lifecycle record-hash transition.
- Extended Phase 13/21 static validation for the new voting rejection event/state property markers.

## 2026-06-20 - Phase 13 Approval Event/State Property Coverage

- Added Foundry fuzz coverage for Phase 13 approval event emission, persisted consensus/voter evidence, voting-window preservation, no timelock/activation/appeal side effects, and lifecycle record-hash transition.
- Extended Phase 13/21 static validation for the new approval event/state property markers.

## 2026-06-20 - Phase 13 Failed Consensus Tally Event/State Property Coverage

- Added Foundry fuzz coverage for Phase 13 failed consensus tally event emission, failed tally weight persistence, lifecycle record preservation, voter-evidence preservation, unset activation/appeal state, and replacement-tally rejection.
- Extended Phase 13/21 static validation for the new failed consensus tally property markers.

## 2026-06-20 - Phase 13 Passing Consensus Tally Event/State Property Coverage

- Added Foundry fuzz coverage for Phase 13 passing consensus tally event emission, tally weight persistence, lifecycle record preservation, voter-evidence preservation, and unset activation/appeal state.
- Extended Phase 13/21 static validation for the new passing consensus tally property markers.

## 2026-06-20 - Phase 13 Consensus Voter Evidence Event/State Property Coverage

- Added Foundry fuzz coverage for Phase 13 consensus voter/delegation evidence event emission, root-hash persistence, lifecycle record preservation, unset consensus tally state, and unset appeal state.
- Extended Phase 13/21 static validation for the new consensus voter evidence property markers.

## 2026-06-20 - Phase 13 Activation Readiness Event/State Property Coverage

- Added Foundry fuzz coverage for Phase 13 activation-readiness event emission, readiness hash persistence, lifecycle/timelock preservation, content-package index binding, and unset appeal state.
- Extended Phase 13/21 static validation for the new activation-readiness property markers.

## 2026-06-20 - Phase 13 Timelock Scheduling Event/State Property Coverage

- Added Foundry fuzz coverage for Phase 13 timelock scheduling event emission, persisted `Timelocked` state, content-package/voting-window preservation, record-hash transition, and unset activation-readiness/appeal state.
- Extended Phase 13/21 static validation for the new timelock scheduling property markers.

## 2026-06-20 - Phase 13 Supersession Submission Link Property Coverage

- Added Foundry fuzz coverage for Phase 13 supersession proposal submission event emission, replacement linkage, and original-record preservation.
- Extended Phase 13/21 static validation for the new supersession submission/link property markers.

## 2026-06-20 - Phase 13 Submission Event/State Property Coverage

- Added Foundry fuzz coverage for Phase 13 proposal submission event emission and persisted submitted-record state.
- Extended Phase 13/21 static validation for the new submission event/state property markers.

## 2026-06-20 - Phase 13 Review Attester Revocation Property Coverage

- Added Foundry coverage for Phase 13 review-attester approval/revocation event emission and revoked-reviewer evidence blocking.
- Extended Phase 13/21 static validation for the new review-attester revocation property markers.

## 2026-06-20 - Phase 13 Canonical Retirement Event/State Property Coverage

- Added Foundry fuzz coverage for Phase 13 canonical retirement event emission and activated-evidence preservation.
- Extended Phase 13/21 static validation for the new canonical retirement evidence-preservation markers.

## 2026-06-20 - Phase 13 Supersession Activation Event/State Property Coverage

- Added Foundry fuzz coverage for Phase 13 supersession activation event emission and persisted replacement/original proposal state.
- Extended Phase 13/21 static validation for the new supersession activation evidence and linkage markers.

## 2026-06-20 - Phase 13 Failed Consensus Appeal Event/State Property Coverage

- Added Foundry fuzz coverage for failed Phase 13 consensus appeal lifecycle event emission and persisted rejection/appeal evidence.
- Extended Phase 13/21 static validation for the new failed-consensus appeal event/state property markers.

## 2026-06-20 - Phase 13 Successful Lifecycle Event/State Property Coverage

- Added Foundry fuzz coverage for successful Phase 13 proposal lifecycle event emission and persisted evidence from review through activation.
- Extended Phase 13/21 static validation for the new lifecycle event/state property markers.

## 2026-06-20 - Phase 21 Settlement Multi-Asset Root/Event Property Coverage

- Added Foundry fuzz coverage for ordered multi-asset settlement delta application, final-balance root preservation, and economy/settlement event emission.
- Extended Phase 21 static validation for the new settlement property markers.

## 2026-06-20 - Phase 13 Lifecycle Atomicity Fuzz Coverage

- Added Foundry fuzz coverage for invalid Phase 13 timelock scheduling and activation atomicity.
- Extended Phase 13/21 static validation for the new lifecycle before/after state assertions.

## 2026-06-20 - Phase 13 Status Side-Effect Atomicity Coverage

- Added Foundry fuzz coverage for invalid Phase 13 status-transition side-effect atomicity.
- Extended Phase 13/21 static validation for voting-window and appeal-window preservation assertions.

## 2026-06-20 - Phase 13 Submission Atomicity Coverage

- Added Foundry fuzz coverage for invalid Phase 13 proposal submission atomicity.
- Extended Phase 13/21 static validation for unset proposal-record and content-package reservation assertions.

## 2026-06-20 - Phase 13 Duplicate Proposal ID Atomicity Coverage

- Added Foundry coverage for duplicate Phase 13 proposal ID atomicity with new attempted content.
- Extended Phase 13/21 static validation for proposal-record hash preservation and attempted content non-reservation.

## 2026-06-20 - Phase 13 Consensus Tally Atomicity Fuzz Coverage

- Added Foundry fuzz coverage for invalid Phase 13 pass/fail consensus tally atomicity.
- Extended Phase 13/21 static validation for consensus tally zero-state assertions.

## 2026-06-20 - Phase 13 Evidence Atomicity Fuzz Coverage

- Added Foundry fuzz coverage for invalid Phase 13 appeal evidence, review attestation, and activation-readiness atomicity.
- Extended Phase 13/21 static validation for the new governance evidence zero-state assertions.

## 2026-06-20 - Contract Access-Control Matrix Completeness Guard

- Hardened the contract access-control review to block new external mutation surfaces that are not represented in the required review matrix.
- Added Vitest and Phase 21 static validation for unreviewed privileged mutation drift.

## 2026-06-20 - Phase 13 Governance Evidence Access-Control Guard Review

- Expanded the contract access-control source review from 31 to 38 required cases by adding Phase 13 governance evidence mutation surfaces.
- Added Vitest and Phase 21 static validation for tampered review, appeal, consensus, and activation-readiness guard drift.

## 2026-06-20 - Phase 13 Lifecycle Access-Control Guard Review

- Expanded the contract access-control source review to require Phase 13 proposal submission, status, timelock, and activation lifecycle body guards.
- Added Vitest and Phase 21 static validation for tampered Phase 13 lifecycle guard drift.

## 2026-06-20 - Phase 21 Operator Metadata Access-Control Guard Review

- Expanded the contract access-control source review to require proposal-status, validator/operator, and title-metadata body guards.
- Added Vitest and Phase 21 static validation for tampered operator/status/metadata guard drift.

## 2026-06-20 - Phase 21 Canon Access-Control Guard Review

- Expanded the contract access-control source review to require UniverseAccess and CanonManifestRegistry body/delegated guards.
- Added Vitest and Phase 21 static validation for tampered universe/canon guard drift.

## 2026-06-20 - Phase 21 Title Access-Control Guard Review

- Expanded the contract access-control source review to require TitleRegistry mint and settlement-transfer body guards.
- Added Vitest and Phase 21 static validation for tampered title guard drift.

## 2026-06-20 - Phase 21 Settlement Access-Control Guard Review

- Expanded the contract access-control source review to require SettlementRegistry replay/finality body guards.
- Added Vitest and Phase 21 static validation for tampered settlement guard drift.

## 2026-06-20 - Phase 21 Governance Proposal Access-Control Guard Review

- Expanded the contract access-control source review to require GovernanceProposalRegistry proposal/vote body guards.
- Added Vitest and Phase 21 static validation for tampered proposal guard drift.

## 2026-06-20 - Phase 21 Governance Proposal Pause Invariant Coverage

- Expanded the GovernanceProposalRegistry invariant harness with legitimate guardian pause/unpause modeling.
- Added invariant coverage proving proposal creation and signal voting cannot succeed while paused.

## 2026-06-20 - Phase 21 Settlement Pause Invariant Coverage

- Expanded the standalone SettlementRegistry invariant harness with legitimate guardian pause/unpause modeling.
- Added invariant coverage proving settlement/economy writes cannot succeed while paused.

## 2026-06-20 - Phase 21 Canon Definition Pause Invariant Coverage

- Expanded UniverseRegistry and DefinitionRegistry invariant handlers with legitimate guardian pause models.
- Added invariant coverage proving paused canon and definition registrations cannot succeed.

## 2026-06-20 - Phase 21 Cross-Contract Pause Invariant Coverage

- Expanded the settlement/title integration invariant harness with independent guardian pause models.
- Added cross-contract invariant coverage proving paused settlement recording and paused title metadata writes cannot succeed.

## 2026-06-20 - Phase 21 Title Pause Invariant Coverage

- Expanded the TitleRegistry invariant harness with legitimate guardian pause/unpause modeling.
- Added invariant coverage proving governance title metadata writes cannot succeed while paused.

## 2026-06-20 - Phase 21 Title Metadata Pause Enforcement

- Added `whenNotPaused` enforcement to `TitleRegistry.setTitleRisk` and `setTitleLocation`.
- Expanded Foundry, access-control review, gas snapshot, and Phase 21 static validation coverage for paused title metadata writes.

## 2026-06-20 - Phase 21 Base Sepolia Post-Deploy Failure Reports

- Made the Base Sepolia post-deploy checker convert failed `cast` observations into redacted, deterministic failed reports instead of raw thrown operator errors.
- Added Vitest and Phase 21 static validation for post-deploy RPC/cast failure reporting.

## 2026-06-20 - Phase 21 Base Sepolia Source Verification Redaction

- Redacted successful and failed `forge verify-contract` output before source-verification report persistence.
- Added Vitest and Phase 21 static validation proving failed verification reports preserve hashes without leaking API keys or raw verification URLs.

## 2026-06-20 - Phase 21 Contract Deployment Evidence Report Hash Audit

- Made the contract deployment evidence audit recompute post-deploy and source-verification report hashes before passing local Base Sepolia evidence.
- Added Vitest and Phase 21 static validation for tampered downstream report rejection.

## 2026-06-20 - Phase 21 Title Transfer Access-Control Review Coverage

- Added `TitleRegistry.transferTitle` as an explicit Phase 21 contract access-control review case.
- Added guard checks for pause, owner-only transfer, nonzero recipient, and transferable-title enforcement.

## 2026-06-20 - Phase 21 Settlement Broadcast Receipt Hash Guard

- Added deterministic `reportHash` output to settlement broadcast receipts and made `settlement:confirm --broadcast-receipt` reject tampered, blocked, non-submitted, or non-executed receipt artifacts before RPC polling.
- Added Vitest and Phase 21 static validation for broadcast receipt integrity at confirmation handoff.

## 2026-06-20 - Phase 21 Settlement Broadcast Decision Hash Guard

- Exported the Phase 21 settlement validator decision hash helper and made `npm run settlement:broadcast` block tampered validator decision artifacts before `cast` execution.
- Added Vitest and Phase 21 static validation for the direct broadcast tamper guard.

## 2026-06-20 - Phase 21 Settlement Execute Replay Review Binding

- Added `--replay-operator-review` to `npm run settlement:execute` so the one-command settlement orchestration path passes Phase 15 replay operator review evidence into prebroadcast validation.
- Added Vitest and Phase 21 static validation proving clean review continues through confirmation polling and reject review blocks before broadcast.

## 2026-06-20 - Phase 21 Settlement Validator Replay Operator Review Binding

- Added `--replay-operator-review` to `npm run settlement:validate` and wired Phase 15 replay operator review queues into Phase 21 prebroadcast settlement validation.
- Added Vitest and Phase 21 static validation for clean, quarantine, and reject replay-review decisions while preserving non-canonical validator evidence boundaries.

## 2026-06-20 - Phase 15 Relay Replay Operator Review Ingestion

- Extended `npm run network:replay-review` to accept relay replay enforcement reports directly after verifying report hash, readiness status, and non-canonical authority fields.
- Added Vitest and Phase 15/21 static validation for relay report ingestion and tampered report rejection.

## 2026-06-20 - Phase 15 Relay Replay Enforcement Handoff CLI

- Added `npm run network:relay-replay-enforce` to bind passed relay transcripts to runtime command logs and existing anti-cheat replay enforcement decisions.
- Added Vitest and Phase 15/21 static validation for relay transcript hash binding, relay/runtime command hash matching, missing input blockers, and non-canonical validator-service boundaries.

## 2026-06-20 - Phase 15 Relay Transcript Handoff CLI

- Added `npm run network:relay-transcript` to bind matched matchmaking admission reports to relay command transcripts with deterministic command-log/report hashes.
- Added Vitest and Phase 15/21 static validation for matched, blocked-admission, and out-of-sequence relay command paths while preserving non-canonical relay authority.

## 2026-06-20 - Phase 15 Matchmaking Admission Hardening

- Replaced the scaffold matchmaking helper with non-canonical admission reporting over wallet auth, risk confirmations, relay readiness, replay storage, validator replay, latency, region, and capability checks.
- Added `npm run network:matchmaking-admission` plus Vitest and Phase 15/21 static validation for matched, blocked, and missing-input admission paths.

## 2026-06-20 - Phase 13 Governance Evidence API Smoke Verification

- Tightened indexer compose-smoke and monitor expected-governance probes so visible proposal evidence fields are required, not just proposal identity.
- Added a distinct governance evidence mirror check/blocker and Phase 21 static validation marker.

## 2026-06-20 - Phase 13 Governance Evidence Event Mirror

- Extended Phase 13 governance event decoding, live/rebuild topic filters, Postgres persistence, and runtime read models for review, appeal, consensus tally, voter/delegation, and activation-readiness evidence events.
- Added Vitest and Phase 13/21 static validation coverage for the non-canonical governance evidence mirror path.

## 2026-06-20 - Phase 13 Consensus Voter Evidence Atomicity Coverage

- Added Foundry fuzz coverage proving invalid consensus voter-evidence attempts do not mutate voter-root hashes, aggregate tally fields, pass flags, or proposal lifecycle state.
- Extended Phase 13/21 static validation markers for the new atomicity coverage path.

## 2026-06-20 - Phase 13 Consensus Voter Evidence Guard

- Required Phase 13 consensus voter/delegation evidence roots before recording passing or failing aggregate consensus tallies.
- Added Foundry coverage plus Phase 13/21 static validation markers for wrong-status, early, empty-root, duplicate-evidence, missing-evidence, and successful voter-evidence paths.

## 2026-06-20 - Phase 13 Appeal Evidence Guard

- Required rejected Phase 13 proposals to record appeal content-package and appeal evidence hashes before entering `Appealed`.
- Added Foundry coverage plus Phase 13/21 static validation markers for wrong-status, empty-hash, duplicate-evidence, missing-evidence, and successful appeal-evidence paths.

## 2026-06-20 - Phase 13 Duplicate Content Proposal Guard

- Rejected duplicate Phase 13 proposal submissions that reuse an already-submitted `contentPackageHash`.
- Added Foundry coverage plus Phase 13/21 static validation markers proving duplicate package hashes do not create proposal records or replace the first proposal mapping.

## 2026-06-20 - Phase 13 Activation Readiness Guard

- Required timelocked Phase 13 proposals to record local schema-support and indexer/client-sync readiness hashes before activation.
- Added Foundry coverage plus Phase 13/21 static validation markers for missing readiness, wrong lifecycle status, content-hash mismatch, empty evidence hashes, and duplicate readiness rejection.

## 2026-06-20 - Phase 13 Review Content Hash Binding

- Required Phase 13 review attestations to include the proposal's exact `contentPackageHash`.
- Added Foundry coverage plus Phase 13/21 static validation markers proving mismatched review-content hashes revert without counting the attestation, reviewer, or review domain.

## 2026-06-19 - Phase 13 Review Domain Diversity

- Added local bootstrap review-domain IDs for validator, security, balance, lore, and moderation attestations.
- Required review attestations to use valid, per-proposal unique review domains so two attestations from the same domain cannot satisfy the bootstrap review minimum.

## 2026-06-19 - Phase 13 Review Attester Allowlist

- Added a local bootstrap allowlist for Phase 13 review attesters controlled by governance.
- Required review attestations to use approved reviewer addresses, with Foundry coverage and Phase 13/21 validators for unapproved-reviewer rejection and allowlist mutation guards.

## 2026-06-19 - Phase 13 Review Attester Uniqueness

- Required Phase 13 review attestations to include a nonzero reviewer address and reject duplicate reviewer addresses per proposal.
- Added Foundry coverage plus Phase 13/21 static validation markers proving distinct local reviewers are required for the bootstrap review minimum.

## 2026-06-19 - Phase 13 Supersession Kind Guard

- Required proposals with `supersedesProposalId` to use the `DeprecationOrSupersession` proposal kind.
- Added Foundry coverage plus Phase 13/21 static validation markers proving invalid supersession-kind submissions do not create replacement records or mutate originals.

## 2026-06-19 - Phase 13 Failed Tally Rejection Evidence

- Added failed consensus-tally recording for Phase 13 voting rejections, including quorum/approval-threshold failure evidence.
- Required voting-state rejection to have failed tally evidence, while preventing passing tallies from using the rejection-tally path.

## 2026-06-19 - Phase 13 Passed Tally Rejection Guard

- Blocked Phase 13 voting-proposal rejection after a passed consensus tally has been recorded, preserving local tally evidence consistency.
- Added Foundry coverage plus Phase 13/21 static validation markers proving rejection cannot contradict a passed tally and approval remains available.

## 2026-06-19 - Phase 13 Consensus Tally Single Assignment

- Rejected second Phase 13 consensus-tally writes once a passing tally has been recorded for a proposal.
- Added Foundry coverage plus Phase 13/21 static validation markers proving replacement tally hashes/weights cannot overwrite the first passed tally.

## 2026-06-19 - Phase 13 Review Attestation Deduplication

- Rejected duplicate Phase 13 review-attestation hashes per proposal so duplicate evidence cannot satisfy the bootstrap minimum review count.
- Added Foundry coverage plus Phase 13/21 static validation markers for hash-use tracking, duplicate rejection, unchanged count, and separate-proposal reuse.

## 2026-06-19 - Phase 13 Consensus Tally Gate

- Required Phase 13 proposal approval to have a recorded local consensus tally that meets the placeholder 10% quorum and 60% yes threshold.
- Added Foundry fuzz coverage plus Phase 13/21 static validation markers for invalid tally evidence, early/wrong-status tally recording, quorum/threshold failures, and approval blocking before a passed tally exists.

## 2026-06-19 - Phase 13 Timelock Delay Floor

- Required Phase 13 approved proposals to schedule timelocks at least 48 hours in the future using `BOOTSTRAP_MIN_TIMELOCK_DELAY`.
- Added Foundry fuzz coverage plus Phase 13/21 static validation markers for current-timestamp rejection, short-delay rejection, and minimum-delay lifecycle paths.

## 2026-06-19 - Phase 13 Review Attestation Threshold

- Added local Phase 13 review-attestation recording and required two nonzero review attestations before a proposal can move from `Review` to `Voting`.
- Added Foundry fuzz coverage plus Phase 13/21 static validation markers for unauthorized, paused, wrong-status, empty-evidence, insufficient-count, and sufficient-count review-attestation paths.

## 2026-06-19 - Phase 13 Appeal Delay Enforcement

- Recorded a bootstrap appeal-open timestamp when Phase 13 proposals are rejected and enforced the placeholder 72-hour delay before appeal can be applied.
- Added Foundry fuzz coverage plus Phase 13/21 static validation markers for early appeal rejection, delayed appeal success, and appeal-open timestamp binding.

## 2026-06-19 - Phase 13 Voting Window Enforcement

- Recorded bootstrap voting start/end timestamps when Phase 13 proposals enter `Voting` and enforced the placeholder 7-day window before approval or voting-stage rejection decisions can be applied.
- Added Foundry fuzz coverage plus Phase 13/21 static validation markers for early voting-decision rejection, closed-window success, and voting-window timestamp binding.

## 2026-06-19 - Phase 13 Rejection Source Guards

- Restricted Phase 13 governance proposal rejection to pre-canonical review states: `Submitted`, `Validated`, `Review`, and `Voting`.
- Added Foundry fuzz coverage and Phase 13/21 validation markers proving post-consensus/canonical rejection attempts do not mutate proposal state while reasoned review-state rejection succeeds.

## 2026-06-19 - Phase 13 Pre-Approval Lifecycle Guards

- Required Phase 13 governance proposal pre-approval state changes to progress `Submitted -> Validated -> Review -> Voting` with nonzero evidence hashes.
- Added Foundry fuzz coverage and Phase 13/21 validation markers proving out-of-order pre-approval transitions and empty evidence hashes do not mutate proposal state.

## 2026-06-19 - Phase 13 Approval Voting Source Guards

- Required Phase 13 governance proposal approval to start from `Voting` and carry a nonzero approval evidence hash.
- Added Foundry fuzz coverage and Phase 13/21 validation markers proving invalid approval sources and empty approval evidence do not mutate proposal state.

## 2026-06-19 - Phase 13 Canon Retirement Guards

- Required `Paused`, `Deprecated`, and `Migrated` Phase 13 governance proposal status changes to start from an `Active` proposal and carry nonzero reason/evidence hashes.
- Added Foundry fuzz coverage and Phase 13/21 validation markers proving invalid canon-retirement sources and empty evidence hashes do not mutate proposal state.

## 2026-06-19 - Phase 13 Appeal Reason And Source Guards

- Required `Rejected` and `Appealed` Phase 13 governance proposal status changes to carry nonzero reason/evidence hashes.
- Required appeal status transitions to start from `Rejected`, with Foundry fuzz coverage and Phase 13/21 validation markers proving invalid appeal attempts do not mutate proposal state.

## 2026-06-19 - Phase 13 Initial Status Regression Guards

- Protected `Draft` and `Submitted` from direct Phase 13 governance proposal status writes so local/off-chain draft state and the initial submit state cannot be reapplied through `markStatus`.
- Extended Foundry fuzz coverage and Phase 13/21 validation markers so protected-status bypass attempts cover `Draft`, `Submitted`, `Timelocked`, `Active`, and `Superseded`.

## 2026-06-19 - Phase 13 Superseded Status Bypass Guard

- Protected `Superseded` from direct Phase 13 governance proposal status writes, matching the dedicated lifecycle treatment already required for `Timelocked` and `Active`.
- Extended Foundry fuzz coverage and Phase 13/21 validation markers so direct protected-status bypass attempts cover `Timelocked`, `Active`, and `Superseded`.

## 2026-06-19 - Phase 13 Supersession Activation Lifecycle Guards

- Required supersession replacements to activate only over active proposals, then mark the replaced proposal `Superseded` and emit `ProposalSuperseded` at activation time.
- Added Foundry fuzz coverage and Phase 13/21 validation markers for inactive-target activation rejection and active-target replacement lifecycle state transitions.

## 2026-06-19 - Phase 13 Proposal Supersession Integrity Guards

- Required Phase 13 governance proposal supersession links to target an existing, different proposal and preserved the existing `ProposalSuperseded` audit surface for follow-on lifecycle handling.
- Added Foundry fuzz coverage and Phase 13/21 validation markers proving missing/self supersession attempts do not persist records while valid replacement metadata preserves the original proposal record unchanged.

## 2026-06-19 - Phase 13 Proposal Submission Evidence Guards

- Rejected zero proposal IDs and missing proposal evidence hashes at Phase 13 governance proposal submission time, covering content package, validation report, risk report, rollout plan, and rollback plan evidence.
- Added Foundry fuzz coverage and Phase 13/21 validation markers for incomplete proposal admission while keeping real content review, audited governance/timelock design, production custody, on-chain activation, signed exports, and release approval external.

## 2026-06-19 - Phase 13 Governance Timelock State-Machine Hardening

- Blocked direct `Timelocked`/`Active` status writes in the Phase 13 governance proposal registry so activation must flow through the dedicated timelock and activation functions.
- Required approved proposals and future timelock timestamps before scheduling timelock, with Foundry fuzz and Phase 13/21 validation coverage while keeping audited Governor/Timelock design, external audit, production custody, on-chain activation, signed exports, and release approval external.

## 2026-06-19 - Phase 13 Governance Executor And Timelock Hardening

- Hardened the Phase 13 governance proposal registry scaffold with shared bootstrap governance/guardian access control, pause guards, and timelock-expiry enforcement before activation.
- Added Foundry fuzz coverage, Phase 13/21 validation markers, and Phase 21 access-control review coverage while keeping audited Governor/Timelock design, external audit, production key custody, on-chain activation, signed exports, and release approval external.

## 2026-06-19 - Proposal Paused-Create Invariant Coverage

- Extended the governance proposal invariant handler with a paused-create adversary path so successful proposal creation while paused is treated as unauthorized mutation.
- Extended Phase 07/21 validation markers for the paused-create invariant selector while keeping formal governance/timelock review, external gas review, independent audit, production key custody, signed exports, and release approval external.

## 2026-06-19 - Proposal Window And Pause Atomicity Fuzz Coverage

- Extended Foundry fuzz coverage proving after-window proposal votes and paused proposal creation revert without mutating proposal/vote state or creating proposal records.
- Extended Phase 07/21 validation markers for after-window `VotingClosed`, paused proposal creation, unchanged proposal assertions, and non-creation proof while keeping formal governance/timelock review, external gas review, independent audit, production key custody, signed exports, and release approval external.

## 2026-06-19 - Unknown Registry Kind Guard Coverage

- Hardened canonical manifest and title creation contracts so `ContentKind.Unknown` and `TitleKind.Unknown` sentinels cannot be persisted as official records.
- Extended Foundry fuzz coverage plus Phase 07/21 validation markers for rejected unknown-kind definition/title creation while keeping formal governance/timelock review, external gas review, independent audit, production key custody, signed exports, and release approval external.

## 2026-06-19 - Settlement Authority Setter Atomicity Fuzz Coverage

- Added Foundry fuzz coverage proving unauthorized or zero-address `SettlementRegistry.setValidator` and `TitleRegistry.setSettlementOperator` attempts revert without mutating validator approval state or the title settlement-operator binding.
- Extended Phase 07/21 validation markers for the new settlement-authority setter atomicity test while keeping formal governance/timelock review, external gas review, independent audit, production key custody, signed exports, and release approval external.

## 2026-06-19 - Access-Control Atomicity Fuzz Coverage

- Added Foundry fuzz coverage proving unauthorized or zero-address `UniverseAccess.transferGovernance`, `setGuardian`, and `setPaused` attempts revert without mutating governance, guardian, or paused authority state.
- Extended Phase 07/21 validation markers for the new access-control atomicity test while keeping formal governance/timelock review, external gas review, independent audit, production key custody, signed exports, and release approval external.

## 2026-06-19 - Title Metadata Atomicity Fuzz Coverage

- Added Foundry fuzz coverage proving failed `TitleRegistry.setTitleRisk` and `TitleRegistry.setTitleLocation` attempts for non-governance callers and missing title IDs revert without mutating title owner, location, risk/active flags, metadata, or timestamps.
- Extended Phase 07/21 validation markers for the new title metadata atomicity test while keeping formal governance/timelock review, external gas review, independent audit, production key custody, signed exports, and release approval external.

## 2026-06-19 - Paused Title Settlement Atomicity Fuzz Coverage

- Added Foundry fuzz coverage proving paused `TitleRegistry.settleTitleTransfer` attempts from the settlement operator revert without mutating title owner, metadata, risk/active flags, or timestamps.
- Extended Phase 07/21 validation markers for the new paused title-settlement atomicity test while keeping formal governance/timelock review, external gas review, independent audit, production key custody, signed exports, and release approval external.

## 2026-06-19 - Settlement Pause Atomicity Fuzz Coverage

- Added Foundry fuzz coverage proving guardian-paused settlement recording attempts revert without mutating the original settlement record, marking the failed settlement/session, leaving participant flags, or changing economy balances.
- Extended Phase 07/21 validation markers for the new pause atomicity test while keeping formal governance/timelock review, external gas review, independent audit, production key custody, signed exports, and release approval external.

## 2026-06-19 - Settlement Underflow Atomicity Fuzz Coverage

- Added Foundry fuzz coverage proving debit attempts above the current balance revert without mutating the original settlement record, marking the failed settlement/session, leaving participant flags, or changing economy balances.
- Extended Phase 07/21 validation markers for the new balance-underflow atomicity test while keeping formal governance/timelock review, external gas review, independent audit, production key custody, signed exports, and release approval external.

## 2026-06-19 - Settlement Replay Atomicity Fuzz Coverage

- Added Foundry fuzz coverage proving duplicate settlement IDs and duplicate session replay attempts revert without mutating the original settlement record, leaving alternate settlement participant flags, marking extra settlement records, or changing economy balances.
- Extended Phase 07/21 validation markers for the new duplicate settlement/session replay atomicity test while keeping formal governance/timelock review, external gas review, independent audit, production key custody, signed exports, and release approval external.

## 2026-06-19 - Settlement Authorization Atomicity Fuzz Coverage

- Added Foundry fuzz coverage proving unauthorized callers, validator spoofing, unapproved validator attribution, and unapproved validator callers revert without persisting settlement records, marking sessions settled, leaving participant flags, or mutating economy balances.
- Extended Phase 07/21 validation markers for the new invalid-settlement-authorization atomicity test while keeping formal governance/timelock review, external gas review, independent audit, production key custody, signed exports, and release approval external.

## 2026-06-19 - Settlement Input Atomicity Fuzz Coverage

- Added Foundry fuzz coverage proving unknown settlement kind, missing required settlement hashes, missing validator evidence, and empty balance deltas revert without persisting settlement records, marking sessions settled, leaving participant flags, or mutating economy balances.
- Extended Phase 07/21 validation markers for the new invalid-settlement-input atomicity test while keeping formal governance/timelock review, external gas review, independent audit, production key custody, signed exports, and release approval external.

## 2026-06-19 - Settlement Participant Atomicity Fuzz Coverage

- Added Foundry fuzz coverage proving missing participants, duplicate participants, and zero-address participants revert without persisting settlement records, marking sessions settled, leaving partial participant flags, or mutating economy balances.
- Extended Phase 07/21 validation markers for the new participant-set atomicity test while keeping formal governance/timelock review, external gas review, independent audit, production key custody, signed exports, and release approval external.

## 2026-06-19 - Proposal Mutation Atomicity Fuzz Coverage

- Added Foundry fuzz coverage proving invalid proposal creation, duplicate creation, missing-proposal votes/status updates, zero-weight votes, duplicate votes, closed-window votes, unauthorized status updates, and paused-registry votes revert without creating unintended proposal records, mutating existing proposal records, or marking failed voters as voted.
- Extended Phase 07/21 validation markers for the new proposal-mutation atomicity test while keeping formal governance/timelock review, external gas review, independent audit, production key custody, signed exports, and release approval external.

## 2026-06-19 - Definition Registration Atomicity Fuzz Coverage

- Added Foundry fuzz coverage proving invalid definition registrations for unauthorized caller, empty manifest, paused registry, and duplicate record ID revert without creating unintended definition records or mutating an existing duplicate definition record.
- Extended Phase 07/21 validation markers for the new definition-registration atomicity test while keeping formal governance/timelock review, external gas review, independent audit, production key custody, signed exports, and release approval external.

## 2026-06-19 - Canon Mutation Atomicity Fuzz Coverage

- Added Foundry fuzz coverage proving invalid canon status/supersession attempts for unauthorized caller, missing records, missing replacements, and self-supersession revert without mutating existing canon records or creating missing records.
- Extended Phase 07/21 validation markers for the new canon mutation atomicity test while keeping formal governance/timelock review, external gas review, independent audit, production key custody, signed exports, and release approval external.

## 2026-06-19 - Title Creation Atomicity Fuzz Coverage

- Added Foundry fuzz coverage proving invalid title creation attempts for zero owner, empty manifest, duplicate title ID, and paused registry state revert without creating unintended title records or mutating an existing duplicate title record.
- Extended Phase 07/21 validation markers for the new title-creation atomicity test while keeping formal governance/timelock review, external gas review, independent audit, production key custody, signed exports, and release approval external.

## 2026-06-19 - Direct Title Transfer Atomicity Fuzz Coverage

- Added Foundry fuzz coverage proving invalid direct title transfers for non-owner callers, non-transferable titles, zero new owners, and paused registry state revert without partially mutating title ownership, metadata, risk/active flags, or timestamps.
- Extended Phase 07/21 validation markers for the new direct title-transfer atomicity test while keeping formal governance/timelock review, external gas review, independent audit, production key custody, signed exports, and release approval external.

## 2026-06-19 - Title Settlement Transfer Atomicity Fuzz Coverage

- Added Foundry fuzz coverage proving invalid title-settlement transfer attempts for unauthorized callers, non-transferable/non-risk titles, zero new owners, and empty settlement IDs revert without partially mutating title ownership, metadata, risk/active flags, or timestamps.
- Extended Phase 07/21 validation markers for the new title-transfer atomicity test while keeping formal governance/timelock review, external gas review, independent audit, production key custody, signed exports, and release approval external.

## 2026-06-19 - Settlement Invalid-Delta Atomicity Fuzz Coverage

- Added Foundry fuzz coverage proving invalid settlement balance deltas for zero account, missing asset, missing reason, and zero amount revert without persisting settlement records, session flags, participant flags, or tentative balance changes.
- Extended Phase 07/21 validation markers for the new invalid-delta atomicity test while keeping formal governance/timelock review, external gas review, independent audit, production key custody, signed exports, and release approval external.

## 2026-06-19 - Phase 18 Telemetry Store Restore Drill

- Added a non-canonical local telemetry store restore drill CLI that restores a verified JSONL backup into an isolated path, revalidates record hashes/privacy/context hashes, and verifies backup/restored store hash parity.
- Wired `telemetry:store-restore-drill`, focused Vitest coverage, and Phase 18/21 validation markers while preserving deployed telemetry storage, production backup/restore artifacts, live restore logs, DR approval, and legal/privacy/security approval as external evidence gaps.

## 2026-06-19 - Phase 18 Telemetry Store Admin Dashboard

- Added a non-canonical local telemetry store admin dashboard CLI that reads verified ingest JSONL, groups persisted reports, feeds the existing role-scoped admin dashboard model, and binds deterministic `reportHash` / `dashboardHash` evidence.
- Wired `telemetry:store-admin-dashboard`, focused Vitest coverage, and Phase 18/21 validation markers while preserving deployed telemetry storage, hosted production admin UI, production identity/role provider integration, real symbolication, live privacy logs, retention execution, and legal/privacy/security approval as external evidence gaps.

## 2026-06-19 - Phase 18 Telemetry Store Retention Operation

- Added a non-canonical local telemetry store retention operation CLI that reads verified ingest JSONL, applies the Phase 18 raw-report retention cutoff, removes expired local records, emits retention actions/tombstones, and binds deterministic `reportHash` / `retentionOperationHash` evidence.
- Wired `telemetry:store-retention-operation`, focused Vitest coverage, and Phase 18/21 validation markers while preserving deployed telemetry storage, production scheduler identity, backup-before-delete proof, legal/privacy/security approval, live retention logs, and hosted admin UI as external evidence gaps.

## 2026-06-19 - Phase 18 Telemetry Store Privacy Operation

- Added a non-canonical local telemetry store privacy operation CLI that reads verified ingest JSONL, exports redacted subject records, applies local deletion requests with tombstones, and emits deterministic `reportHash` / `operationHash` evidence.
- Wired `telemetry:store-privacy-operation`, focused Vitest coverage, and Phase 18/21 validation markers while preserving deployed telemetry storage, production identity/authentication, legal/privacy approval, live deletion/export transaction logs, retention jobs, and hosted admin UI as external evidence gaps.

## 2026-06-19 - Phase 18 Telemetry Ingest Store

- Added a non-canonical local telemetry ingest-store CLI with JSONL persistence, existing-record hash verification, all-or-nothing privacy/hash rejection, bounded storage pruning, and deterministic `reportHash` / `ingestRecordHash` evidence.
- Wired `telemetry:ingest-store`, focused Vitest coverage, and Phase 18/21 validation markers while preserving deployed telemetry, privacy approval, hosted admin UI, live retention, and symbolication as external evidence gaps.

## 2026-06-19 - Runtime, Telemetry, And Meta Validator Report Self-Hash Binding
- Added deterministic `reportHash` binding and exported recomputation helpers for Phase 08 indexer runtime config, Phase 08 indexer service startup, Phase 18 telemetry payload hash verification, Phase 18 privacy triage, Phase 21 gap reconciliation validation, and Phase 21 trinity retrofit validation reports.
- Extended Vitest plus Phase 08/18/21 static validation so blocked/ready runtime paths, sanitized/blocked telemetry triage, optional telemetry payload hashes, meta-validator outputs, and tampered evidence paths prove their self-hashes; no exported TypeScript `*Report` interfaces remain without `reportHash`.
- Preserved external boundaries for hosted indexer/runtime deployment, deployed telemetry services, production telemetry privacy approval, production databases/RPC, monitoring, signed/platform-approved exports, and approvals.

## 2026-06-19 - Schema, Origin Tutorial, And Restore Report Self-Hash Binding
- Added deterministic required `reportHash` binding and exported recomputation helpers for Phase 21 schema fixture matrix, Phase 21 origin start tutorial validation, and Phase 21 indexer Postgres restore drill reports.
- Extended Vitest plus Phase 08/21 static validation so passed, blocked, CLI-output, persisted-output, and tampered schema/origin/restore evidence paths prove their self-hashes while preserving non-canonical content-validation, tutorial-preview, and disaster-recovery rehearsal boundaries.
- Preserved external boundaries for deployed validator schema enforcement, final content/platform approval, production restore execution and approval, production databases, hosted services, signed/platform-approved exports, and approvals.

## 2026-06-19 - Indexer Operations Report Self-Hash Binding
- Added deterministic required `reportHash` binding and exported recomputation helpers for Phase 08 database readiness, Postgres dry-run, backup/restore, health, query latency, Phase 21 settlement database dry-run, combined indexer database dry-run, indexer monitor, and rebuild-script reports.
- Extended Vitest plus Phase 08/21 static validation so ready/passed, blocked, failed, degraded, persisted-output, nested-readiness, hosted-monitor, and tampered indexer operations evidence paths prove their self-hashes while preserving URL/database/RPC redaction and non-canonical rebuildable-indexer authority.
- Preserved external boundaries for hosted indexer deployment, production database/RPC targets, production backup/restore approval, deployed monitoring, live chain/indexer proof, source verification, signed/platform-approved exports, and approvals.

## 2026-06-19 - Phase 13 Governance Proposal Report Self-Hash Binding
- Added deterministic required `reportHash` binding and exported recomputation helpers for Phase 13 governance proposal CLI, proposal custody, governance policy matrix, and proposal moderation matrix reports.
- Extended Vitest plus Phase 13/21 static validation so ready/passed, blocked, failed, persisted-output, duplicate-detected, and tampered governance proposal/policy/moderation evidence paths prove their self-hashes while preserving non-canonical, non-settlement, non-activation, non-production-moderation authority boundaries.
- Preserved external boundaries for live governance submission, production signer custody, production CAS/storage, Governor/Timelock review, audit, moderation/legal/IP approval, on-chain activation/indexer confirmation, signed/platform-approved exports, and release approvals.

## 2026-06-19 - Manifest Trust And Native Icon Report Self-Hash Binding
- Added deterministic required `reportHash` binding and exported recomputation helpers for Phase 21 local manifest-trust bundle reports and Phase 14 native icon atlas validator reports.
- Extended Vitest plus Phase 14/21 static validation so passed/ready, blocked, failed, CLI-output, and tampered manifest-trust/native-icon report paths prove their self-hashes while preserving local test-root, non-canonical, non-settlement, non-final-art authority boundaries.
- Preserved external boundaries for production GUI/visual trust roots, chain/indexer trust-root registration, final art/content approval, platform accessibility/certification review, signed/platform-approved exports, store approval, and legal/security/privacy approvals.

## 2026-06-19 - Phase 17 Creator Submission Pipeline Report Self-Hash Binding
- Added deterministic required `reportHash` binding and exported recomputation helpers for Phase 17 creator submission bundle reports and creator operator pipeline reports.
- Extended Vitest plus Phase 17/21 static validation so ready, blocked, failed, signed, persisted-output, and tampered creator submission/operator evidence paths prove their self-hashes while preserving non-canonical, non-settlement, non-activation, non-marketplace local operator boundaries.
- Preserved external boundaries for live creator portal, production identity/wallet custody, moderation/legal/IP review, unsafe-content scan approval, durable CAS/storage, managed signing keys, governance submission/on-chain activation/indexer confirmation, marketplace activation, platform review, signed exports, and approvals.

## 2026-06-19 - Phase 17 Creator Governance Evidence Report Self-Hash Binding
- Added deterministic required `reportHash` binding and exported recomputation helpers for Phase 17 creator governance handoff reports and creator manifest signing reports.
- Extended Vitest plus Phase 17/21 static validation so ready, blocked, failed, signed, persisted-output, and tampered creator governance/signing evidence paths prove their self-hashes while preserving non-canonical, non-settlement, non-activation local-rehearsal authority boundaries.
- Preserved external boundaries for production creator identity, moderation/legal/IP review, production CAS/content hosting, managed signing-key custody, governance submission, on-chain activation/indexer confirmation, marketplace activation, platform review, signed exports, and approvals.

## 2026-06-19 - Phase 15 Auth/Replay Evidence Report Self-Hash Binding
- Added deterministic required `reportHash` binding and exported recomputation helpers for Phase 15 wallet-auth challenge reports and Phase 15 Phase 10 validator replay harness reports.
- Extended Vitest plus Phase 15/21 static validation so passed, blocked, failed, persisted-output, and tampered auth/replay evidence paths prove their self-hashes while preserving local-rehearsal, non-canonical, non-settlement, and non-production authority boundaries.
- Preserved external boundaries for deployed relay auth middleware, production identity/nonce storage, hosted validator replay service, durable replay storage, live risk feeds, settlement execution, platform review, signed exports, and approvals.

## 2026-06-19 - Phase 16 Hosting Evidence Report Self-Hash Binding
- Added deterministic required `reportHash` binding and exported recomputation helpers for Phase 16 host abuse/reputation matrix reports and host discovery handoff reports.
- Extended Vitest plus Phase 16/21 static validation so passed, blocked, failed, persisted-output, and tampered hosting evidence paths prove their self-hashes while preserving local-rehearsal, non-canonical, non-settlement, and non-production authority boundaries.
- Preserved external boundaries for deployed relay/matchmaking, live host reputation networks, production moderation, validator operation, platform review, signed exports, and approvals.

## 2026-06-19 - Security And Gas Evidence Report Self-Hash Binding
- Added deterministic required `reportHash` binding and exported recomputation helpers for Phase 21 contract gas review package reports, Phase 21 secret-scan classification reports, and Phase 19 local security evidence package reports.
- Extended Vitest plus Phase 19/21 static validation so passed, blocked, failed, persisted-output, and tampered gas/security evidence report paths prove their self-hashes while preserving gas budget, formal-review readiness, secret classification, evidence-ref hash, redaction, and non-audit/non-release authority boundaries.
- Preserved external boundaries for formal gas review, independent audit, penetration testing, live load/desync testing, managed-secret provisioning, external scan/audit artifacts, legal/security/privacy approval, signed/platform-approved exports, and release approval.

## 2026-06-19 - Indexer Operator Report Self-Hash Binding
- Added deterministic required `reportHash` binding and exported recomputation helpers for Phase 21 indexer runtime-env, container-package, compose/hosted smoke, startup-smoke, and supervised-start operator reports.
- Extended Vitest plus Phase 21 static validation so ready, blocked, passed, failed, persisted-output, hosted-probe, startup, and tampered indexer operator report paths prove their self-hashes while preserving URL/database/RPC redaction and non-canonical rebuildable-indexer authority.
- Preserved external boundaries for hosted indexer deployment, production database/RPC targets, live chain/indexer proof, deployed monitoring, backup/restore approval, production container hosting, signed/platform-approved exports, and approvals.

## 2026-06-19 - Settlement Operator Orchestration Report Self-Hash Binding
- Added deterministic required `reportHash` binding and exported recomputation helpers for Phase 21 settlement package CLI and settlement execute/orchestration operator reports.
- Extended Vitest plus Phase 21 static validation so ready, blocked, persisted-output, confirmed, and tampered settlement package/orchestration report paths prove their self-hashes while preserving private-key redaction and non-canonical prebroadcast/indexer-mirror authority.
- Preserved external boundaries for funded Base Sepolia settlement broadcast, delayed chain-log confirmation, production Postgres persistence, hosted validator/indexer operation, monitoring, source verification, signed/platform-approved exports, and approvals.

## 2026-06-19 - Settlement/Title Rebuild Report Self-Hash Binding
- Added deterministic required `reportHash` binding and exported recomputation helpers for Phase 21 settlement/economy rebuild-from-chain and title rebuild-from-chain operator reports.
- Extended Vitest plus Phase 21 static validation so rebuilt, empty-diff blocked, config-blocked, persisted-output, and tampered settlement/title rebuild report paths prove their self-hashes while preserving RPC/database redaction and non-canonical rebuildable-mirror authority.
- Preserved external boundaries for live RPC execution against deployed registries, production Postgres deployment, hosted indexer/API proof, funded Base Sepolia transactions, source verification, monitoring, signed/platform-approved exports, and approvals.

## 2026-06-19 - Governance Operator Report Self-Hash Binding
- Added deterministic required `reportHash` binding and exported recomputation helpers for Phase 13 governance persistence and governance rebuild-from-chain operator reports.
- Extended Vitest plus Phase 21 static validation so persisted, rebuilt, empty-diff blocked, config-blocked, persisted-output, and tampered governance operator report paths prove their self-hashes while preserving database/RPC redaction and non-canonical/no-activation authority.
- Preserved external boundaries for live governance registry ingestion, production Postgres deployment, hosted indexer/API proof, governance activation transactions, source verification, formal governance/timelock review, signed/platform-approved exports, and approvals.

## 2026-06-19 - Persistence Operator Report Self-Hash Binding
- Added deterministic required `reportHash` binding and exported recomputation helpers for Phase 21 settlement persistence and title persistence operator reports.
- Extended Vitest plus Phase 21 static validation so successful, blocked, persisted-output, and tampered persistence report paths prove their self-hashes while preserving database URL redaction and non-canonical rebuildable-mirror authority.
- Preserved external boundaries for production Postgres migration/deployment, live chain/indexer data persistence, hosted indexer services, monitoring, funded transaction execution, source verification, signed/platform-approved exports, and approvals.

## 2026-06-19 - Base Sepolia Wrapper Report Self-Hash Binding
- Added deterministic required `reportHash` binding and exported recomputation helpers for Phase 21 Base Sepolia deploy, post-deploy observation, source-verification, and indexer-handoff reports.
- Extended Vitest plus Phase 21 static validation so blocked, planned, failed, passed/verified/ready, persisted, and tampered Base Sepolia wrapper report paths prove their self-hashes.
- Preserved external boundaries for real funded Base Sepolia deployment/broadcast, real source verification, production RPC/database targets, hosted indexer deployment, formal governance/timelock/gas/audit review, production key custody, signed/platform-approved exports, and release approvals.

## 2026-06-19 - Godot Runtime Snapshot Report Self-Hash Binding
- Added deterministic required `reportHash` binding and exported `computePhase21GodotRuntimeSnapshotCliReportHash` for Phase 21 Godot runtime snapshot CLI reports.
- Extended Vitest plus Phase 21 static validation so passed, failed, persisted, and tampered runtime snapshot report paths prove their self-hash.
- Preserved external boundaries for signed/notarized exports, device/browser/platform execution matrices, platform/store approval, public verification hosting/proof, audits, legal/security/privacy approval, and final release approval.

## 2026-06-19 - Godot Export Execution Report Self-Hash Binding
- Added deterministic required `reportHash` binding and exported recomputation helpers for Phase 21 Godot export execution reports and exported-runtime drift reports.
- Extended Vitest plus Phase 21 static validation so passed, blocked, failed, persisted CLI, and runtime-drift paths prove their self-hash and tampered checks produce different hashes.
- Preserved external boundaries for signed/notarized exports, device/browser/platform execution matrices, platform/store approval, public verification hosting/proof, audits, legal/security/privacy approval, and final release approval.

## 2026-06-19 - Godot Web Smoke And Promotion Pipeline Report Self-Hash Binding
- Added deterministic required `reportHash` binding and exported recomputation helpers for Phase 21 Godot Web HTTP smoke reports, Godot Web browser smoke reports, and Godot promotion pipeline reports while preserving the existing `pipelineHash` compatibility field.
- Extended Vitest plus Phase 21 static validation so passed, blocked, failed, and persisted Web smoke/promotion pipeline evidence proves top-level report self-hashes and tampered checks/page data produce different hashes.
- Preserved external boundaries for real device/browser matrix execution, signed/notarized exports, platform/store approval, public verification hosting/proof, audits, legal/security/privacy approval, and final release approval.

## 2026-06-19 - Godot Export Manifest Bridge Report Self-Hash Binding
- Added deterministic required `reportHash` binding and exported `computePhase21ReleaseManifestFromGodotExportReportHash` for the Phase 21 Godot-export-to-release-manifest bridge report.
- Extended Vitest plus Phase 21 static validation so ready, unsigned/blocked, dependency-blocked, security-evidence-blocked, and Web-smoke-blocked bridge reports prove their self-hash, persisted reports include the hash, and tampered checks produce different hashes.
- Preserved external boundaries for signed Godot exports, approved signing workflow execution, notarized/platform artifacts, public verification hosting/proof, platform/store approval, audits, legal/security/privacy approval, and final release approval.

## 2026-06-19 - Signing CLI Report Self-Hash Binding
- Added deterministic required `reportHash` binding and exported recomputation helpers for Phase 21 release-manifest signing reports and canon-package signing reports.
- Extended Vitest plus Phase 21 static validation so signed, failed, and missing-input signing paths prove their self-hash, persisted reports include the hash, tampered checks produce different hashes, and external key paths remain redacted.
- Preserved external boundaries for production signing-key custody, approved signing workflow execution, signed/notarized platform artifacts, public verification hosting/proof, platform/store approval, audits, legal/security/privacy approval, and final release approval.

## 2026-06-19 - Signed Artifact Evidence CLI Report Self-Hash Binding
- Added deterministic required `reportHash` binding and exported `computePhase21SignedArtifactEvidenceCliReportHash` for the Phase 21 signed-artifact evidence validation CLI report.
- Extended Vitest plus Phase 21 static validation so missing-input, ready, artifact-hash drift, and release-evidence drift paths prove their self-hash, persisted reports include the hash, and tampered checks produce different hashes while preserving release-manifest binding and Phase 19 release-evidence mismatch detection.
- Preserved external boundaries for signing-key custody, generated signatures, signed/notarized artifacts, public verification hosting/proof, platform/store approval, audits, legal/security/privacy approval, and final release approval.

## 2026-06-19 - Signed Artifact Generator Report Self-Hash Binding
- Added deterministic required `reportHash` binding and exported `computePhase21SignedArtifactEvidenceFromManifestReportHash` for the Phase 21 signed-artifact evidence generator report.
- Extended Vitest plus Phase 21 static validation so missing-input, ready, stale-manifest, and signature-metadata drift paths prove their self-hash, persisted reports include the hash, and tampered checks produce different hashes while preserving release-manifest and Phase 19 release-evidence bindings.
- Preserved external boundaries for signing-key custody, generated signatures, signed/notarized artifacts, public verification hosting/proof, platform/store approval, audits, legal/security/privacy approval, and final release approval.

## 2026-06-19 - Public Verification Bundle Report Self-Hash Binding
- Added deterministic required `reportHash` binding and exported `computePhase21PublicVerificationBundleReportHash` for Phase 21 public verification bundle reports.
- Extended Vitest plus Phase 21 static validation so ready and blocked public-verification bundle reports prove their self-hash, persisted reports include the hash, and tampered checks produce different hashes while preserving signed-artifact and Phase 19 release-evidence bindings.
- Preserved external boundaries for public verification hosting/proof, signed/notarized artifacts, production signing-key custody, platform/store approval, audits, legal/security/privacy approval, and final release approval.

## 2026-06-19 - Godot Platform Promotion Report Self-Hash Binding
- Added deterministic required `reportHash` binding and exported `computePhase21GodotPlatformPromotionEvidenceReportHash` for Phase 21 Godot platform promotion evidence reports.
- Extended Vitest plus Phase 21 static validation so ready and blocked platform-promotion reports prove their self-hash and tampered checks/blockers produce different hashes while preserving export, release-manifest, signed-artifact, public-verification, Phase 19 release-evidence, Web smoke, and browser-smoke bindings.
- Preserved external boundaries for signed/platform-approved exports, production signing-key custody, notarization/store approval, public verification publication proof, real device/store promotion evidence, audits, legal/security/privacy approval, and final release approval.

## 2026-06-19 - Godot Export Evidence Bundle Report Self-Hash Binding
- Added deterministic required `reportHash` binding and exported recomputation helpers to Phase 21 Godot Web export evidence bundle and platform export evidence bundle reports.
- Extended platform export evidence validation so nested Web evidence must prove both `evidenceBundleHash` and finalized `reportHash`, blocking stale or forged Web evidence payloads before platform export review.
- Extended Vitest plus Phase 20/21 static validation so Web and platform export evidence reports prove their self-hash and tampered checks/report payloads produce different hashes while preserving no-canon/no-settlement/no-release-approval authority.
- Preserved external boundaries for signed/notarized platform exports, production signing-key custody, real browser/device matrix smoke, platform/store review, iOS Apple credentials, release approval, and legal/security/privacy approvals.

## 2026-06-19 - Asset Fetch Evidence Report Self-Hash Binding
- Added deterministic required `reportHash` binding and exported recomputation helpers to Phase 12 world asset fetch and Phase 14 visual asset pack fetch reports.
- Extended Vitest plus Phase 12/14/21 static validation so ready and blocked asset-fetch reports prove their self-hash and tampered blockers produce different hashes while preserving content-addressed SHA-256 verification, mirror/local-CAS fallback, redacted local paths, no-canon/no-settlement authority, byte-budget, and review-boundary checks.
- Preserved external boundaries for production content-addressed storage/CDN deployment, final art approval, platform/device visual QA, live streaming performance evidence, world activation/location settlement, platform review, signed exports, and approvals.

## 2026-06-19 - Phase 15 Transport Evidence Report Self-Hash Binding
- Added deterministic always-present `reportHash` binding to Phase 15 transport simulation and transport replay-storage handoff reports.
- Extended Vitest plus Phase 15/21 static validation so passed/ready and blocked transport reports prove their self-hash and tampered blockers produce different hashes while preserving existing matrix, handoff, source-report, command-log, transcript, replay-evidence, archive-item, signature, reconnect, packet-loss, desync-repair, and non-canonical authority checks.
- Preserved external boundaries for deployed relay/matchmaking, replay archive storage, hosted validator replay service, live PvP transport telemetry, production anti-fraud/risk feeds, settlement execution, monitoring, platform review, signed exports, and approvals.

## 2026-06-19 - Phase 18 Retention/Screenshot/Restore Report Self-Hash Binding
- Added deterministic always-present `reportHash` binding to Phase 18 retention job, screenshot permission, and telemetry restore drill reports.
- Extended Vitest plus Phase 18/21 static validation so ready/passed and blocked reports prove their self-hash and tampered blockers produce different hashes while preserving success-only retention, screenshot permission, restore drill, attachment metadata, no-live-capture, no-live-delete, restore, and privacy queue hashes/checks.
- Preserved external boundaries for deployed telemetry store, real retention scheduler execution, platform screenshot permission APIs, production attachment redaction review, live restore logs, production backup/restore approval, legal/security/privacy approval, hosted admin UI, platform review, signed exports, and approvals.

## 2026-06-19 - Phase 18 Privacy Request Report Self-Hash Binding
- Added deterministic always-present `reportHash` binding to Phase 18 privacy request readiness and privacy request operation reports.
- Extended Vitest plus Phase 18/21 static validation so ready and blocked privacy request reports prove their self-hash and tampered blockers produce different hashes while preserving existing success-only request/operation hashes, context-hash, redaction, no-live-operation, export, and deletion tombstone checks.
- Preserved external boundaries for deployed telemetry store, production privacy approval, production authentication/request identity verification, live deletion/export transaction logs, retention execution, legal/security/privacy approval, hosted admin UI, platform review, signed exports, and approvals.

## 2026-06-19 - Phase 18 Admin Dashboard Report Self-Hash Binding
- Added deterministic always-present `reportHash` binding to Phase 18 local telemetry admin dashboard reports.
- Extended Vitest plus Phase 18/21 static validation so ready and blocked admin dashboard reports prove their self-hash and tampered blockers produce different hashes while preserving existing dashboard, symbol, privacy queue, raw-message suppression, and non-production authority checks.
- Preserved external boundaries for hosted production admin UI, deployed telemetry ingest/storage, production identity/role provider, real symbol upload and symbolication, live privacy request transaction log, retention execution, legal/privacy/security approval, platform review, signed exports, and approvals.

## 2026-06-19 - Phase 18 Telemetry Report Self-Hash Binding
- Added deterministic always-present `reportHash` binding to Phase 18 crash symbol evidence and crash family matrix validator reports.
- Extended Vitest and Phase 21 static validation so passed and blocked telemetry reports prove their self-hash and tampered blockers produce different hashes while preserving existing telemetry context, symbol/source-map, bundle, case, and matrix hashes.
- Preserved external boundaries for deployed telemetry ingest/storage, real symbol upload/symbolication service, hosted admin UI, production retention/deletion jobs, privacy/legal approval, production restore evidence, platform review, signed exports, and approvals.

## 2026-06-19 - Phase 17 Editor Fixture Report Self-Hash Binding
- Added deterministic always-present `reportHash` binding to Phase 17 editor fixture library validator reports.
- Extended Vitest and Phase 21 static validation so passed and blocked editor fixture reports prove their self-hash and tampered blockers produce different hashes while preserving existing fixture/content/library hashes.
- Preserved external boundaries for production creator portal deployment, moderation/legal review, arbitrary content sandboxing beyond data-only packs, governance execution, production storage/CDN operations, marketplace flows, platform review, signed exports, and approvals.

## 2026-06-19 - Phase 10 Combat Report Self-Hash Binding
- Added deterministic always-present `reportHash` binding to Phase 10 encounter archetype, combat balance, and death workflow matrix validator reports.
- Extended Vitest and Phase 21 static validation so passed and blocked Phase 10 combat reports prove their self-hash and tampered blockers produce different hashes while preserving existing case/matrix hashes.
- Preserved external boundaries for final production combat balance approval, live playtest telemetry, deployed anti-cheat/validator review, official loot/reward/death finality settlement, platform/device QA, signed exports, and approvals.

## 2026-06-19 - Localization Report Self-Hash Binding
- Added deterministic always-present `reportHash` binding to Phase 21 repo localization catalog and locale bundle validator reports.
- Extended Vitest and Phase 21 static validation so passed and blocked localization reports prove their self-hash and tampered blockers produce different hashes while preserving existing catalog/bundle hashes.
- Preserved external boundaries for professional localization review, locale QA on real platform builds, screen-reader/certification review, platform/store approval, signed exports, and legal/privacy/security approvals.

## 2026-06-19 - Phase 11 RPG Report Self-Hash Binding
- Added deterministic always-present `reportHash` binding to Phase 11 progression edge, RPG balance, species readiness, PvP anti-farm XP, and economy/title settlement validator reports.
- Extended Vitest and Phase 21 static validation so passed and blocked Phase 11 RPG/economy reports prove their self-hash and tampered blockers produce different hashes while preserving existing matrix/profile/case/handoff hashes.
- Preserved external boundaries for production RPG/species balance approval, official XP/reward/reputation application, live validator/indexer progression review, real PvP telemetry/risk feeds, on-chain economy/title settlement, platform QA, signed exports, and approvals.

## 2026-06-19 - Phase 12 World Report Self-Hash Binding
- Added deterministic always-present `reportHash` binding to Phase 12 region content breadth, procedural preview, coordinate registry hook, and title-location handoff package reports.
- Extended Vitest and Phase 21 static validation so passed/ready and blocked reports prove their self-hash and tampered blockers produce different hashes while preserving existing matrix/output/package hashes.
- Preserved external boundaries for protocol-approved procedural generation, live region activation, on-chain title-location execution, chain confirmation, deployed indexer persistence, production storage/CDN operations, platform QA, signed exports, and approvals.

## 2026-06-19 - Gameplay/World Matrix Report Self-Hash Binding
- Added deterministic always-present `reportHash` binding to Phase 21 gameplay breadth, playtest balance, and world streaming stress validator reports.
- Extended Vitest and Phase 21 static validation so passed/blocked reports prove their self-hash and tampered blockers produce different hashes.
- Preserved external boundaries for production balance approval, playtest telemetry, platform/device stress proof, hosted validators/indexers, canonical settlement, signed exports, and approvals.

## 2026-06-19 - Device Accessibility Report Self-Hash Binding
- Added deterministic always-present `reportHash` binding to Phase 21 device accessibility matrix validator reports.
- Extended Vitest and Phase 21 static validation so passed/blocked accessibility reports prove their self-hash and tampered blockers produce different hashes.
- Preserved external boundaries for real-device accessibility QA, assistive-technology/controller certification, platform/store review, signed export approval, and final compliance evidence.

## 2026-06-19 - Contract Evidence Review Report Self-Hash Binding
- Added deterministic always-present `reportHash` binding to Phase 21 contract deployment evidence audit and contract access-control review reports.
- Preserved success-only `auditHash` / `reviewHash` compatibility while adding Vitest and Phase 21 static validation for passed/blocked report self-hashes and tamper drift.
- Preserved external boundaries for formal audit, governance/timelock/access-control signoff, gas review, Base Sepolia execution/source verification/post-deploy proof, production key custody, and release approvals.

## 2026-06-19 - Settlement Atomicity Fuzz and Invariant Coverage
- Added fuzz coverage proving final-balance-root mismatches do not persist settlement records, session flags, participant flags, or tentative balance deltas.
- Added a SettlementRegistry invariant adversary selector for authorized malformed-root settlement attempts and required it in Phase 21 static validation.
- Preserved external boundaries for formal audit, governance/timelock/access-control review, gas review, Base Sepolia execution/source verification/post-deploy proof, production key custody, and release approvals.

## 2026-06-19 - Phase 08/21 Indexer Operations Evidence Report Self-Hash Binding
- Added deterministic `reportHash` binding to indexer operations readiness, deployment evidence, and live-wiring reports.
- Exported indexer operations/deployment/live-wiring report hash helpers and added Vitest plus Phase 08/21 static coverage proving blocked and ready reports self-hash correctly and tampered blockers change the hash.
- Preserved external boundaries for production RPC credentials, deployed PostgreSQL dry runs, hosted indexer/API deployment, deployed monitoring/alerting, restore approval, service hosting proof, and release approvals.

## 2026-06-19 - Phase 20/21 Release Evidence Report Self-Hash Binding
- Added deterministic `reportHash` binding to Phase 20 CI/CD evidence and Phase 21 production evidence readiness reports.
- Exported CI/CD and production evidence report hash helpers and added Vitest plus Phase 20/21 static coverage proving blocked and ready reports self-hash correctly and tampered blockers change the hash.
- Preserved external boundaries for managed-secret provisioning, live external scans/audits, signed/platform-approved exports, deployed infrastructure proof, release approvals, and legal/security/privacy/platform approvals.

## 2026-06-19 - Phase 21 Platform Export Execution Report Self-Hash Binding
- Added deterministic `reportHash` binding to platform export execution readiness reports.
- Exported a platform export execution report hash helper and added Vitest plus Phase 21 static coverage proving blocked and ready reports self-hash correctly and tampered blockers change the hash.
- Preserved external boundaries for actual signed/platform exports, production signing credentials, notarization/store review, real device/browser smoke, release approval, and legal/security/privacy/platform approvals.

## 2026-06-19 - Phase 21 Godot Export Readiness Report Self-Hash Binding
- Added deterministic `reportHash` binding to Godot export readiness reports.
- Exported a Godot export readiness report hash helper and added Vitest plus Phase 21 static coverage proving passed and failed reports self-hash correctly and tampered checks change the hash.
- Preserved external boundaries for actual signed/platform exports, production signing credentials, notarization/store review, real device/browser smoke, final release approval, and legal/security/privacy/platform approvals.

## 2026-06-19 - Phase 21 Signed Artifact Evidence Gate Report Self-Hash Binding
- Added deterministic `reportHash` binding to signed-artifact evidence readiness reports.
- Exported a signed-artifact evidence report hash helper and added Vitest plus Phase 21 static coverage proving blocked and ready reports self-hash correctly and tampered checks change the hash.
- Preserved external boundaries for real signed/notarized artifacts, production signing-key custody, protected signing environments, public verification publication, platform/store approval, release approval, and legal/security/privacy approvals.

## 2026-06-19 - Phase 21 Formal Gas Review Readiness Report Self-Hash Binding
- Added deterministic `reportHash` binding to formal gas review readiness reports.
- Exported a formal gas review readiness hash helper and added Vitest plus Phase 21 static coverage proving blocked and ready reports self-hash correctly and tampered checks change the hash.
- Preserved external boundaries for real external gas review, independent audit completion, deployment/core-write gas reports, governance/timelock/storage reapproval, release approval, and legal/security/privacy/platform approvals.

## 2026-06-19 - Phase 21 External Scan Audit Gate Report Self-Hash Binding
- Added deterministic `reportHash` binding to external scan/audit rehearsal readiness reports.
- Exported an external scan/audit report hash helper and added Vitest plus Phase 21 static coverage proving blocked and ready reports self-hash correctly and tampered checks change the hash.
- Preserved external boundaries for real external scan execution, independent audits, clean external findings, SARIF publication, hosted branch protection enforcement, release approval, and legal/security/privacy/platform approvals.

## 2026-06-19 - Phase 21 Managed Secret Gate Report Self-Hash Binding
- Added deterministic `reportHash` binding to managed-secret storage readiness reports.
- Exported a managed-secret report hash helper and added Vitest plus Phase 21 static coverage proving blocked and ready reports self-hash correctly and tampered checks change the hash.
- Preserved external boundaries for real managed-secret provisioning, protected production environments, live rotation execution, production signing custody, external scans/audits, and legal/security/privacy/platform approvals.

## 2026-06-19 - Phase 21 External Evidence Checklist Report Self-Hash Binding
- Added a deterministic `reportHash` to external-evidence checklist validator reports covering passed, blocked, and failed operator handoffs.
- Exported an external-evidence checklist report hash helper and added Vitest plus Phase 21 static coverage proving valid and blocked reports self-hash correctly and tampered checks change the hash.
- Preserved external boundaries for managed-secret provisioning, production RPC/database targets, hosted services, funded settlement execution, signed exports, audits, and legal/security/privacy/platform approvals.

## 2026-06-19 - Phase 21 Promotion Pipeline Self-Hash Binding
- Added a deterministic `pipelineHash` to Godot promotion pipeline reports covering the combined manifest, signed-artifact, public-verification, browser-smoke, and platform-promotion handoff.
- Exported a promotion pipeline hash helper and added Vitest plus Phase 21 static coverage proving blocked and ready pipeline reports self-hash correctly and tampered checks change the hash.
- Preserved external boundaries for real signed/notarized exports, production signing-key custody, public verification publication, real-device/browser matrix smoke, platform/store approval, release approval, and legal/security/privacy approval.

## 2026-06-19 - Phase 21 Web Export Evidence Self-Hash Binding
- Hardened platform export evidence so supplied Web evidence bundle hashes are recomputed before the Web evidence report is accepted.
- Exported a Web evidence bundle hash helper and added Vitest plus Phase 21 static coverage proving stale or forged Web evidence bundle hashes block platform export evidence.
- Preserved external boundaries for signed/notarized platform exports, iOS signing/provisioning, real-device browser matrix smoke, platform/store approval, release approval, and legal/security/privacy approval.

## 2026-06-19 - Phase 21 Release Evidence Reference Binding
- Hardened direct signed-artifact evidence review so release-evidence artifact refs must match the release manifest by id, kind, path, hash, and authority before evidence is reported as locally bound.
- Hardened Godot platform promotion evidence so signed release-evidence refs bind to the manifest and public-verification bundle release-evidence refs bind back to the signed evidence.
- Added Vitest and Phase 21 static coverage proving forged Phase 19 release-evidence hashes block signed-artifact and platform-promotion review even when the rest of the evidence is internally consistent.
- Preserved external boundaries for real signed/platform-approved exports, production signing-key custody, public verification hosting, store/notarization approval, audits, legal/security/privacy approval, and release approval.

## 2026-06-18 - Phase 21 Deployment Artifact Self-Hash Binding
- Hardened contract deployment evidence audits so the Base Sepolia deployment artifact self-hash is recomputed before post-deploy and source-verification report hash bindings are trusted.
- Exported the deployment artifact hash helper and added Vitest plus Phase 21 static coverage proving forged artifact hashes block audits even when downstream reports are updated to match the forged value.
- Preserved external boundaries for formal audit, production key custody, mainnet/release approval, governance/timelock review, formal gas review, and production deployment promotion.

## 2026-06-18 - Phase 21 Platform Promotion Manifest Hash Binding
- Hardened Godot platform promotion evidence so release manifest payload hashes are recomputed before manifest, export, signature, and public-verification evidence is reported as locally bound.
- Added Vitest and Phase 21 static coverage proving otherwise valid promotion evidence blocks when the embedded release `manifestHash` is stale or forged.
- Preserved external boundaries for signed/platform-approved exports, production signing-key custody, notarization/store approval, public verification publication proof, real device/store promotion evidence, audits, legal/security/privacy approval, and release approval.

## 2026-06-18 - Phase 21 Direct Signed Artifact Evidence Manifest Hash Binding
- Hardened the direct signed-artifact evidence CLI so release-manifest binding recomputes the internal manifest payload hash before reporting evidence as bound.
- Added Vitest and Phase 21 static coverage proving evidence that matches every platform artifact and the release manifest file digest still blocks when `manifestHash` is stale or forged.
- Preserved external boundaries for production signing-key custody, externally managed signature metadata, signed/platform-approved exports, notarization/store approval, public publication proof, audits, legal/security/privacy approval, and release approval.

## 2026-06-18 - Phase 21 Signed Artifact Evidence Manifest Hash Binding
- Hardened signed-artifact evidence generation from release manifests so the manifest payload hash is recomputed before review evidence is emitted.
- Added Vitest and Phase 21 static coverage proving stale or forged internal release manifest hashes block signed-artifact evidence output even when signature metadata matches the manifest file bytes.
- Preserved external boundaries for production signing-key custody, externally managed signature metadata, signed/platform-approved exports, notarization/store approval, public publication proof, audits, legal/security/privacy approval, and release approval.

## 2026-06-18 - Phase 21 Release Manifest Hash Binding
- Hardened release manifest signing and verification so `manifestHash` is recomputed from the manifest payload instead of trusted from operator-supplied JSON.
- Added Vitest and Phase 21 static coverage proving stale release manifest hashes block local signing before signed artifacts are emitted.
- Preserved external boundaries for production signing-key custody, signed/platform-approved exports, notarization/store approval, public publication proof, audits, legal/security/privacy approval, and release approval.

## 2026-06-18 - Phase 06 Local Canon Package Flow Hash Case Enforcement
- Hardened the Phase 06 local canon package sync flow so manifest `package_sha256` evidence must already be raw lowercase 64-hex SHA-256 before local CAS staging or mirror ingestion.
- Added Vitest plus Phase 06/21 static coverage proving uppercase Phase 06 package hashes block local sync readiness.
- Preserved external boundaries for production CAS, mirror/CDN integrity, live chain package registration, deployed client loading, promotion approvals, signed exports, and platform/legal/security/privacy approvals.

## 2026-06-18 - Phase 21 Canon Package Signing Hash Case Enforcement
- Hardened the Phase 21 canon package signer so Phase 06 manifest `package_sha256` evidence must already be raw lowercase 64-hex SHA-256 before local signature readiness.
- Added Vitest plus Phase 06/21 static coverage proving uppercase canon package hashes block signing instead of being normalized into signed artifacts.
- Preserved external boundaries for production signing-key custody, public verification hosting, live chain registration/promotion, signed exports, audits, legal/security/privacy approval, and platform approvals.

## 2026-06-18 - Phase 13 Proposal Hash Case Enforcement
- Hardened the Phase 13 governance proposal validator so content-package, manifest, and validation-report hashes must be lowercase `sha256:<64 hex>` evidence.
- Added Vitest plus Phase 13/21 static coverage proving uppercase deterministic proposal hashes block local proposal-review readiness.
- Preserved external boundaries for live governance submission, production signer custody, formal Governor/Timelock review, audits, legal/security/privacy approval, and on-chain activation.

## 2026-06-18 - Phase 21 Settlement Package Hash Case Enforcement
- Hardened the Phase 21 on-chain settlement package builder so review-bound `sha256:<64 hex>` hashes reject uppercase characters before conversion to `SettlementRegistry` call arguments.
- Added Vitest and Phase 21 static coverage proving uppercase result, post-state, ruleset, command-log, replay, and validator-evidence hashes block broadcast readiness.
- Preserved external boundaries for hosted validator/operator services, live replay/risk feeds, funded broadcast, confirmation, production persistence, monitoring, and settlement finality.

## 2026-06-18 - Phase 21 Release Export Hash Case Enforcement
- Hardened the Phase 21 release export manifest builder so settlement, final-balance, export artifact, and release-evidence hashes must use lowercase `sha256:<64 hex>` evidence before local signature readiness.
- Added Vitest and Phase 21 static coverage proving uppercase release/export evidence hashes now block manifest readiness.
- Preserved external boundaries for real signed/platform-approved exports, production signing-key custody, notarization/store approval, audits, legal/security/privacy approval, and release approval.

## 2026-06-18 - Phase 06 Canon Manifest Package Hash Enforcement
- Hardened the Godot canon manifest verifier so `package_sha256` must be raw lowercase 64-hex SHA-256 evidence and uppercase manifest package hashes are rejected.
- Removed an unused lowercase-normalizing SHA helper from the Phase 21 gameplay runtime and added Godot plus Phase 06/21 static coverage.
- Preserved external boundaries for production CAS, mirror/CDN integrity, live chain registration, deployed client loading, signed exports, and approvals.

## 2026-06-18 - Phase 18 Telemetry Admin Symbol Hash Enforcement
- Hardened the integrated Godot telemetry admin dashboard so uploaded symbol artifacts only satisfy symbol coverage with lowercase `sha256:<64 hex>` artifact hashes.
- Added Godot scaffold and Phase 21 static coverage for strict symbol artifact hash accounting.
- Preserved external boundaries for production symbol upload, source maps, live symbolication, telemetry hosting, privacy/legal approval, and restore evidence.

## 2026-06-18 - Phase 06 Canon Client Cache Hash Enforcement
- Hardened Godot canon client manifest verification and local verified-cache writes so they require lowercase `sha256:<64 hex>` hashes and reject short or uppercase manifest-hash evidence.
- Added headless Godot and Phase 06/21 static coverage for empty, short, uppercase, and mismatched canon/cache manifest hashes.
- Preserved external boundaries for production content-addressed storage, mirror/CDN integrity, live chain package registration, deployed client loading, signed exports, and approvals.

## 2026-06-18 - Phase 09/14 Manifest Trust Hash Case Enforcement
- Hardened Phase 09 GUI manifest verification, Phase 14 visual manifest verification, and local manifest trusted-record checks so hash evidence must use lowercase `sha256:<64 hex>` and uppercase input is rejected instead of normalized.
- Added headless Godot and Phase 09/14/21 static coverage for uppercase GUI expected hashes, visual asset-pack hashes, and trusted-record signed payload hashes.
- Preserved external boundaries for production trust roots, signed visual manifests, final approved art/content, platform certification, signed exports, and approvals.

## 2026-06-18 - Phase 10/12 Godot Runtime Hash Case Enforcement
- Hardened Phase 10 encounter fixture loading and Phase 12 world/chunk runtime validation so combat/world evidence hashes require lowercase `sha256:<64 hex>` and reject uppercase or prefix-only values.
- Added headless Godot and Phase 10/12/21 static coverage for uppercase encounter canon hashes, world asset package hashes, combat return hashes, and chunk content hashes.
- Preserved external boundaries for production combat balance, exported-build world streaming/device performance, durable world asset storage/CDN integrity, canonical location settlement, signed exports, and approvals.

## 2026-06-18 - Phase 11 Progression Review Handoff Hash Case Enforcement
- Hardened Phase 11 Godot progression review handoff helpers so review-bound progression hashes require lowercase `sha256:<64 hex>` and reject uppercase hash characters.
- Added headless Godot and Phase 11/21 static coverage for uppercase progression source-hash rejection and exported-runtime helper parity.
- Preserved external boundaries for live validator/indexer reward review, production progression settlement, signed exports, and approval evidence.

## 2026-06-18 - Godot Runtime Strict SHA-256 Input Validation
- Hardened Phase 16/17 Godot runtime validator inputs so creator/mod-loader/hosting paths require lowercase `sha256:<64 hex>` hashes instead of prefix-only or length-only checks.
- Added headless Godot and Phase 16/17/21 static coverage for uppercase/malformed manifest, asset manifest, module content, and hosting request hashes.
- Preserved external boundaries for deployed host/content services, production moderation, signed exports, and platform/security/privacy approvals.

## 2026-06-18 - Phase 15 Replay Previous Hash Case Enforcement
- Hardened the Phase 15 anti-cheat replay enforcer to reject uppercase command previous hashes using a strict lowercase replay hash pattern.
- Added regression/static coverage proving replay enforcement blocks uppercase previous hashes even when command-log and replay hashes are internally consistent.
- Preserved the replay authority boundary: deployed validator services, production command signatures, durable replay storage, live anti-cheat/risk feeds, canonical settlement, and approvals remain external.

## 2026-06-18 - Phase 11 Species Readiness Profile Hash Verification
- Added deterministic species readiness profile hash recomputation and strict hash-shape helpers to the Phase 11 species readiness validator.
- Hardened readiness checks so profile hashes are marked verified only when they match the source profile and use lowercase `sha256:<64 hex>` shape.
- Extended Vitest and Phase 11/21 static validation while keeping production species balance, final art/avatar rigs, official reward settlement, deployed validators/indexers, and approvals external.

## 2026-06-18 - Phase 11 Economy Title Handoff Hash Verification
- Added deterministic Phase 21 world-settlement handoff hash recomputation for Phase 11 economy/title review cases.
- Hardened the economy/title matrix so review readiness requires verified handoff hashes instead of prefix-only checks.
- Extended Vitest and Phase 11/21 static validation while keeping live validator/indexer feeds, on-chain settlement/title execution, deployed persistence, monitoring, and approvals external.

## 2026-06-18 - Phase 12 Title Location Call Package Hash Verification
- Added deterministic call-package hash recomputation to the Phase 12 title-location governance handoff packager.
- Hardened package validation so shape-valid forged or malformed call-package hashes are rejected instead of accepted by prefix.
- Extended Vitest and Phase 12/21 static validation while keeping governance signer custody, chain execution, deployed indexer/database persistence, and external approvals external.

## 2026-06-18 - Phase 17 Asset Reference Hash Shape Enforcement
- Hardened Phase 17 creator asset reference proposal-safety checks so arbitrary nonempty content hashes no longer pass as safe assets.
- Added regression/static coverage requiring full `sha256:<64 lowercase hex>` content hashes for original/licensed asset references.
- Preserved the creator/content authority boundary: local checks still do not claim production storage, moderation/legal/IP approval, governance activation, marketplace publishing, or platform approval.

## 2026-06-18 - Phase 08 Manifest Hash Shape Enforcement
- Hardened Phase 08 verified-record cache, memory/file stores, Postgres writer, and Postgres database dry-run probe validation from prefix-only manifest hash checks to full `sha256:<64 lowercase hex>` checks.
- Added regression coverage for malformed-but-prefixed manifest hash rejection before cache writes, mirror persistence, Postgres transactions, and database dry-run transactions.
- Preserved the indexer authority boundary: these checks strengthen rebuildable local mirrors and do not claim canonical chain finality, deployed services, production database execution, monitoring, or external approvals.

## 2026-06-18 - Phase 21 Settlement Package Hash Verification
- Added deterministic settlement package hash recomputation for Phase 21 on-chain settlement packages.
- Hardened the settlement validator service to reject shape-valid forged package hashes before broadcast approval.
- Extended Vitest and Phase 21 static validation while keeping hosted validator services, live risk feeds, funded broadcasts, production persistence, monitoring, and canonical finality external.

## 2026-06-18 - Phase 15 Runtime Previous Hash Shape Enforcement
- Hardened Phase 15 session runtime and command relay previous-hash validation from prefix-only checks to full `sha256:<64 lowercase hex>` checks.
- Added malformed-but-prefixed previous-hash regression coverage for both local runtime and relay paths.
- Extended Phase 15/21 static validation while keeping deployed relay, live transport storage, validator replay, anti-cheat feeds, and canonical settlement external.

## 2026-06-18 - Phase 17 Creator Module Content Hash Enforcement
- Added deterministic per-module content hash verification to the Phase 17 creator content readiness path.
- Refreshed the dev creator content pack, validation report, and Godot proposal-view defaults so module hashes bind into the pack/report hash chain.
- Extended Vitest and Phase 17/21 static validation while keeping live marketplace deployment, production storage/CDN, moderation/legal review, governance execution, and platform approvals external.

## 2026-06-18 - Phase 15 Replay Operator Audit Hash Enforcement
- Added deterministic unsigned-decision audit hash computation to Phase 15 anti-cheat replay enforcement decisions.
- Hardened the replay operator review queue to reject missing, malformed, or tampered audit hashes before operator handoff.
- Extended Vitest and Phase 15/21 static validation while keeping deployed validator services, live replay storage, canonical settlement, and production approvals external.

## 2026-06-18 - Phase 21 World Streaming Stress Generator Hash Enforcement
- Added deterministic procedural-generator input hash verification to the Phase 21 world streaming stress matrix validator.
- Refreshed world streaming stress fixture generator hashes and dependent stress hashes so each stress case binds its own generator/workload metadata.
- Extended Vitest and Phase 12/21 static validation while keeping device stress execution, deployed world services, canonical activation, storage operations, and approvals external.

## 2026-06-18 - Phase 12 Procedural Preview Generator Input Hash Enforcement
- Added deterministic generator-input hash verification to the Phase 12 procedural preview generator.
- Refreshed `content/world-fixtures/phase12_procedural_preview_plan_20260608.json` away from the constructed `1200...20260608` hash.
- Extended Vitest and Phase 12/21 static validation while keeping protocol-approved generation, canonical activation, deployed services, platform QA, and approvals external.

## 2026-06-18 - Phase 15 Network Session Evidence Hash Enforcement
- Added deterministic canon-manifest, ruleset, pre-state, command-log, post-state, and replay hash checks to the Phase 15 session validator.
- Refreshed the dev network session and match-result fixtures away from repeated-character placeholder hashes.
- Extended Vitest and Phase 15/21 static validation while keeping deployed relay, validator replay service, live risk feeds, canonical settlement, and production approvals external.

## 2026-06-18 - Phase 13 Governance Proposal Evidence Hash Enforcement
- Added deterministic content-package, manifest, and validation-report hash checks to the Phase 13 governance proposal validator.
- Refreshed the dev governance proposal fixture away from repeated-character placeholder hashes.
- Extended Vitest and Phase 13/21 static validation while keeping live governance submission, production custody/CAS, on-chain activation, moderation/legal approval, and release approval external.

## 2026-06-18 - Phase 17 Creator Content Validation Hash Enforcement
- Added deterministic content-pack, asset-package, and validation-report hash checks to the Phase 17 creator content readiness path.
- Refreshed the dev creator content pack/report fixtures and Godot creator proposal defaults away from repeated-character placeholder hashes.
- Extended Vitest and Phase 17/21 static validation while keeping live moderation, production storage, governance activation, marketplace publishing, and platform approval external.

## 2026-06-08 - Phase 21 Godot Canon Package Mirror Loader
- Added `Phase21CanonPackageMirrorLoader.gd` so Godot can verify the Phase 06 canon package through manifest-declared raw SHA-256 before local mirror use.
- Bound `Phase21CanonPackageMirrorLoader.gd` into Godot production-scene export evidence so export reports hash the canon mirror loader before release handoff.
- Hardened release-manifest and platform-promotion handoffs to require the hashed Godot runtime dependency set, including the canon mirror loader.
- Added headless scaffold coverage for verified local package mirrors, planned external mirror metadata, deterministic mirror-loading hashes, and canon/settlement authority blockers.
- Kept deployed canon mirrors, CDN integrity, production client endpoint loading, signing custody, release approval, and platform approval external.

## 2026-06-08 - Phase 13 Governance Rebuild From Chain
- Added `indexer:governance-rebuild` for replaying governance registry logs into the rebuildable Phase 13 Postgres governance mirror.
- Extended the Phase 21 indexer rebuild script generator so operator recovery scripts include governance, settlement, and title rebuild commands.
- Added targeted Vitest and Phase 21 validation markers while keeping deployed governance indexing, production database execution, live proposal/vote records, activation approval, monitoring proof, and release approval external.

## 2026-06-08 - Phase 21 Godot Governance Indexer Reads
- Extended the Godot Phase 21 indexer adapter and HTTP client planning path with Phase 13 governance sync/proposal/votes mirror reads.
- Added Godot scaffold and Phase 21 validation markers for governance read preparation, non-canonical governance authority, and activation-authority rejection.
- Kept deployed governance indexer proof, live proposal/vote records, on-chain activation, production database proof, moderation/legal approval, and release approval external.

## 2026-06-08 - Phase 21 Compose Smoke Governance Probes
- Extended `indexer:compose-smoke` with Phase 13 governance sync/proposal/votes route probes and optional expected proposal/voter mirror checks.
- Added `test:indexer-compose-smoke` and Phase 21 validation markers for governance compose-smoke coverage.
- Kept hosted indexer deployment, production Docker/hosting evidence, live governance records, production database proof, on-chain activation, moderation/legal approval, and release approval external.

## 2026-06-08 - Phase 21 Indexer Monitor Governance Probes
- Extended `indexer:monitor` with Phase 13 governance sync/proposal/votes latency probes and optional expected proposal/voter mirror checks.
- Added `test:indexer-monitor` and Phase 21 validation markers for governance monitor coverage.
- Kept hosted indexer deployment, live governance proposal evidence, production database proof, on-chain activation, moderation/legal approval, and release approval external.

## 2026-06-08 - Phase 13 Governance Read API And Runtime
- Added non-canonical Phase 13 governance sync/proposal/votes indexer API endpoints.
- Mounted the endpoints into the Phase 08 service runtime and real HTTP server, backed by Postgres governance proposal/vote mirrors and live registry-topic polling.
- Kept governance approval, activation, hosted deployment, production database evidence, Governor/Timelock audit, moderation/legal approval, and release approval external.

## 2026-06-08 - Phase 13 Governance Persistence CLI
- Added `governance:persist` for direct operator persistence of decoded Phase 13 governance proposal/vote indexer diffs into a rebuildable Postgres mirror.
- Extended the Phase 21 database migration and dry-run probe with `phase13_governance_proposals` and `phase13_governance_votes`.
- Kept live governance submission, on-chain activation, deployed governance indexing, production database evidence, audited Governor/Timelock design, moderation/legal review, and release approval external.

## 2026-06-08 - Phase 21 Title Persistence CLI
- Added `title:persist` for direct operator persistence of decoded Phase 21 title indexer diffs into the rebuildable Postgres mirror.
- The report redacts database URLs, emits title IDs, owner summaries, statement labels, and blocks unsafe authority claims or empty diffs before opening a database pool.
- Kept production title records, deployed database evidence, live chain/indexer records, hosted monitoring, and release approval external.

## 2026-06-08 - Phase 17 Creator Asset CAS
- Added `creator:asset-cas` for local content-addressed storage upload/fetch rehearsal of imported Phase 17 creator assets.
- The report writes normalized assets into a local CAS, fetches them back by hash, emits local CAS URIs, redacts local paths, and binds a deterministic CAS manifest hash.
- Kept production storage gateway/upload, durable storage, CDN/mirror integrity, moderation/legal/IP review, governance activation, on-chain manifest approval, marketplace publishing, and canon authority external.

## 2026-06-08 - Phase 17 Creator Submission Bundle
- Added `creator:submission-bundle` for one-shot local operator packaging of Phase 17 creator content validation, asset import rehearsal, and governance handoff.
- The report binds content, asset-import, governance-handoff, and bundle hashes while preserving no-canon, no-settlement, no-activation, and no-marketplace authority.
- Kept live creator identity/proposer wallet custody, moderation/legal/IP review, unsafe-content scanning approval, durable content-addressed storage upload, governance transaction submission, on-chain activation, marketplace/revenue, and live publishing external.

## 2026-06-08 - Phase 17 Creator Asset Import
- Added `creator:asset-import` for deterministic local creator asset import/transcoding rehearsal across safe SVG, JSON, and UTF-8 text assets.
- The report validates clean-room/license metadata, blocks executable SVG payloads and production-upload authority claims, writes optional staged normalized outputs, and binds content-addressed hashes.
- Kept production moderation/legal/IP review, durable content-addressed storage upload, governance activation, on-chain manifest approval, marketplace publishing, and canon authority external.

## 2026-06-08 - Title Settlement Operator Invariants
- Deepened Foundry `TitleRegistry` invariants with settlement-operator rotation, settlement-backed title transfers, and adversarial operator mutation/transfer attempts.
- Added a handler-model invariant proving the on-chain settlement operator stays synchronized with allowed governance rotations.
- Kept formal governance/timelock review, completed gas review, independent audit, production key custody, and release approval external.

## 2026-06-08 - Phase 17 Creator Manifest Signing
- Added `creator:sign-manifest` for local Ed25519 signing and verification of Phase 17 creator governance handoff hashes.
- The report signs a deterministic creator handoff payload, writes optional detached signature output, redacts key paths, and blocks unsafe creator reports before producing signature artifacts.
- Kept production creator signing-key custody, moderation/legal approval, governance transaction submission, on-chain activation, indexer confirmation, marketplace/revenue, and live publishing external.

## 2026-06-08 - Phase 17 Creator Governance Handoff
- Added `creator:governance-handoff` for deterministic local handoff packaging from ready Phase 17 creator content reports.
- The report binds creator readiness and proposal-preview hashes to Phase 13 packaging/custody command templates, identity-wallet review, moderation/legal/IP review, and external governance submission actions without activation authority.
- Kept live creator identity custody, production moderation/legal review, production content hosting, governance transaction submission, on-chain activation, marketplace/revenue, and live publishing external.

## 2026-06-08 - Phase 11 Economy Operation Handoff
- Added `rpg:economy-operation-handoff` for deterministic operator handoff packaging from passed Phase 11 economy/title settlement matrix reports.
- The report classifies marketplace/shop, crafting, title/storage, and mixed economy-title operations, emits required validator/indexer/TitleRegistry/SettlementRegistry review actions, hashes every operation, and rejects unsafe source reports before handoff.
- Kept production marketplace/shop/crafting services, official ownership outcomes, deployed validators/indexers, live anti-fraud feeds, and on-chain settlement external.

## 2026-06-08 - Phase 15 Wallet Auth Challenge Rehearsal
- Added `network:wallet-auth` for local Ethereum signed-message wallet challenge verification through Foundry `cast wallet verify`.
- The report enforces session, nonce, and expiration bindings, rejects tampered signatures and client authority claims, and emits deterministic non-canonical auth handoff evidence.
- Kept production nonce storage, account custody, relay auth middleware, deployed transport binding, identity-provider deployment, live risk feeds, and real session tests external.

## 2026-06-08 - Phase 16 Host Discovery Handoff
- Added `hosting:discovery-handoff` for deterministic local discovery handoff packaging from passed host abuse/reputation reports.
- The report emits non-canonical discoverable host entries, blocked-host removals, relay-advertisement requirements, source/report hashes, and handoff hashes.
- Kept deployed relay/matchmaking/host discovery, live host reputation, production moderation, audited validators, privacy/legal review, and live high-risk multiplayer evidence external.

## 2026-06-08 - Godot WebSocket Transport Adapter
- Added local Phase 15 Godot `WebSocketPeer` transport adapter plumbing for websocket endpoint setup, connect capability packets, signed command-frame preparation, and relay acknowledgement evidence.
- Added Godot scaffold coverage for endpoint redaction, signature/session rejection, prepared-frame serialization, and production blocker snapshots.
- Kept deployed relay/matchmaking, production wallet/account authentication, live validator replay, anti-cheat service enforcement, settlement execution, and real session evidence external.

## 2026-06-08 - Contract Access-Control Review Package
- Added `contracts:access-control-review` for local Solidity registry access-control source analysis.
- The report covers expected privileged modifiers, delegated guarded helper calls, source hashes, unguarded mutation detection, and deterministic review hashes.
- Kept formal governance/timelock review, independent audit, production key custody, release approval, and mainnet approval external.

## 2026-06-08 - Phase 15 Transport Replay Storage Handoff
- Added `network:transport-replay-handoff` for local replay archive handoff packaging from passed transport simulation reports.
- The report binds command-log, transport-transcript, replay-evidence, archive-item, source-report, and handoff hashes without canon or settlement authority.
- Kept deployed relay storage, live validator replay, production anti-cheat, real session transcripts, settlement execution, and approvals external.

## 2026-06-08 - Governance Proposal Vote Invariants
- Added adversarial duplicate-vote, before-window vote, and after-window vote paths to the Foundry governance proposal invariant harness.
- Extended Phase 07/21 validation markers so the deeper vote-window coverage stays release-controlled.
- Kept formal governance/timelock review, external audit/gas review, production key custody, and release approval external.

## 2026-06-08 - Phase 18 Origin Renderer Telemetry Hook
- Added local Phase 18 telemetry diagnostics for Phase 21 origin start renderer/tutorial snapshots.
- The hook records renderer hash, pending tutorial steps, warning actions, reusable-scene evidence, and validator-review requirements with sensitive context redaction.
- Kept origin completion, rewards, reputation, production telemetry upload, canon state, and settlement authority unavailable to the client.

## 2026-06-08 - Phase 21 Origin Start Tutorial Validation
- Added `origin:tutorials` and `test:origin-tutorials` for standalone validation of all 16 origin-start tutorial scripts in the canon package.
- The validator checks tutorial steps/actions, first-conflict encounter actions, law warnings, high-risk confirmation, area/quest/law/presentation bindings, deterministic hashes, and no local reward/reputation/world-state authority.
- Kept final art/audio/content approval, platform approval, official rewards, canon state, and settlement external.

## 2026-06-08 - Phase 19 Schema Matrix Security Evidence
- Added `repo_schema_fixture_matrix` as a required Phase 19 local security evidence category.
- Bound the Phase 21 Ajv 2020 schema fixture matrix into the local security evidence package with all-schema coverage, required phase coverage, and non-canonical/non-settlement authority markers.
- Kept audit, release approval, canonical authority, and settlement authority external.

## 2026-06-08 - Repo Schema Fixture Matrix
- Added `schema:validate` and `test:schema-validation` backed by Ajv 2020 for all committed content schemas from Phase 06 through Phase 18.
- Added Phase 07 on-chain record and Phase 08 world-sync dev fixtures, wired schema inventory coverage into `release:local` and GitHub CI, and aligned the Phase 09 GUI manifest schema with deterministic `dev_manifest_sha256` metadata.
- Kept production content review, deployed validator enforcement, platform approval, and live service policy enforcement external.

## 2026-06-08 - Phase 15 Phase 10 Validator Replay Harness
- Added `network:phase10-validator-replay` for local Phase 10 combat-command replay into Phase 15 anti-cheat enforcement.
- The report validates deterministic command/replay hashes, Phase 10 command-family coverage, validator-review/quarantine gates, and no client combat-settlement or reward authority.
- Kept deployed validator replay, real transport transcripts, production anti-cheat service, live risk feeds, settlement execution, and approvals external.

## 2026-06-08 - Phase 18 Screenshot Permission Rehearsal
- Added `telemetry:screenshot-permission` for local screenshot attachment consent and permission evidence.
- The command validates explicit consent, platform permission, redaction-before-export, metadata-only reporting, type/size bounds, omission paths, and raw-image-byte rejection without live screenshot capture.
- Kept real platform permission APIs, real-device prompt evidence, production attachment redaction review, deployed telemetry storage, and legal/privacy/security approval external.

## 2026-06-08 - Phase 18 Retention Job Rehearsal
- Added `telemetry:retention-job` for local non-canonical retention evidence.
- The command builds raw-report purge candidates, raw deletion tombstones, grouped-summary expiration candidates, expected-action drift blockers, and deterministic retention hashes without mutating a live telemetry store.
- Kept deployed telemetry storage, production scheduler/worker identity, live retention execution logs, backup approval, and legal/privacy/security approval external.

## 2026-06-08 - Phase 18 Admin Dashboard Report
- Added `telemetry:admin-dashboard` for executable local admin dashboard review evidence.
- The report emits deterministic dashboard/report hashes, keeps raw messages suppressed, summarizes symbol/privacy queues, and blocks unsafe admin access states.
- Kept hosted production admin UI, deployed telemetry storage, production identity/role provider, real symbolication, live privacy transaction logs, retention jobs, and approvals external.

## 2026-06-08 - Phase 18 Privacy Request Operation
- Added `telemetry:privacy-operation` for local fixture-only privacy request operation evidence.
- The tool generates sanitized export entries for export requests and deletion tombstones for deletion requests, while blocking live deletion/export claims from fixture policy.
- Kept deployed telemetry storage, production identity verification, live deletion/export transaction logs, retention jobs, and legal/privacy/security approval external.

## 2026-06-08 - Phase 21 Platform Export Evidence Bundle
- Added `release:godot-platform-evidence` for deterministic review bundles from executed local Godot export reports.
- The bundle validates selected-target artifact coverage, artifact hashes/sizes, pre-export smoke, production-scene evidence, no secret bundling, and optional Web evidence binding while preserving platform-review blockers as external.
- Kept iOS credentials, production signing, notarization, real device/browser matrix smoke, platform review, audits, and release approval external.

## 2026-06-08 - Phase 21 Web Browser Smoke Evidence Binding
- Extended `release:godot-web-evidence` to consume optional local Godot Web browser-smoke reports.
- The bundle now validates browser-smoke status, export binding, COOP/COEP headers, page readiness, visible/canvas content, and console/page error absence, then emits browser-smoke hashes with redacted local execution details.
- Kept real device-matrix smoke, signed/notarized artifacts, platform review, audits, and release approval external.

## 2026-06-08 - Phase 21 Godot Web Export Evidence Bundle
- Added `release:godot-web-evidence` for deterministic review bundles from an executed local Godot Web export report and local Web HTTP smoke report.
- The bundler binds Web index/sidecar artifact hashes to served smoke-probe hashes and sizes, redacts local server ports, and emits an evidence bundle hash while preserving no release/canon/settlement authority.
- Verified the current environment can execute the committed unsigned Web dev export and local Web smoke; signed/notarized artifacts, real browser/device matrix smoke, platform policy review, store approval, audits, and legal/privacy/security approvals remain external.

## 2026-06-08 - Phase 12 Title Location Handoff Package
- Added `world:title-location-package` for deterministic local `TitleRegistry.setTitleLocation(bytes32,bytes32)` governance call packages from validated coordinate-registry title-location handoffs.
- The packager emits title/location args, cast calldata/send command templates, required validator/indexer/on-chain review checks, and hashes while blocking unsafe coordinate fixtures, missing TitleRegistry addresses, unknown target locations, or client location-settlement authority.
- Kept governance signing, broadcast, on-chain confirmation, deployed indexer verification, canonical location finality, and platform/device approval external.

## 2026-06-08 - Phase 11 Species Readiness Manifest
- Added `phase11_species_readiness_manifest_20260608.json` plus `npm run rpg:species-readiness` for local canon-species sidegrade readiness validation.
- The validator compares all playable species profiles against the Phase 06 canon package and covers traits, drawbacks, avatar-rig metadata, equipment compatibility, environment rules, balance budgets, Starseed overlay handling, deterministic hashes, and no client official-trait/reward/environment authority.
- Kept final balance approval, final avatar/art rigs, accessibility certification, platform review, official progression/reward settlement, and release approval external.

## 2026-06-08 - Phase 15 Replay Operator Review Queue
- Added `network:replay-review` for replay-enforcement operator review queue generation.
- The queue classifies replay decisions into validator review, reward quarantine, replay rejection/escalation, or advisory archive actions and emits privacy-safe local telemetry summaries.
- Kept live anti-cheat deployment, real operator staffing/workflow, settlement execution, and legal/security approval external.

## 2026-06-08 - Phase 21 Indexer Monitor Title Probes
- Extended `indexer:monitor` with Phase 21 title get/by-owner latency probes.
- Added optional `--expect-title-id` / `--expect-title-owner` expected-data checks so local or hosted indexer monitoring can prove a known title mirror record and owner listing are visible.
- Kept the report non-canonical with URL redaction; deployed monitoring evidence and production title records remain external.

## 2026-06-08 - Phase 20 Public Verification Release Evidence Binding
- Carried release evidence artifacts from release manifests into signed-artifact evidence as evidence-only refs.
- Public verification bundles now include release evidence counts, hashes, paths, authority boundaries, and a Required Release Evidence section for Phase 19 security evidence.
- Platform-promotion evidence checks release-evidence count consistency before platform-review handoff.

## 2026-06-08 - Phase 20 Promotion Security Evidence Binding
- Added Phase 19 security evidence input to the one-shot Godot promotion pipeline.
- Platform-promotion evidence now blocks release manifests that omit the Phase 19 security evidence artifact/check before platform-review handoff.
- Kept real signing keys, notarization, platform approvals, executed signed exports, production release approval, audits, and legal/privacy/security approvals external.

## 2026-06-08 - Phase 19 Host Abuse Security Evidence
- Added `host_abuse_reputation_rehearsal` as a required Phase 19 local security evidence category.
- Bound the Phase 16 host abuse/reputation rehearsal into the Phase 19 package and Phase 21 Godot-export release-manifest security bridge so missing or drifted hosting abuse evidence blocks local release handoff.
- Kept deployed hosting/anti-cheat services, production moderation, live load/desync tests, audits, mobile profiling, final art/platform certification, and legal/security/privacy signoff external.

## 2026-06-08 - Phase 16 Host Abuse And Reputation Rehearsal
- Added `phase16_host_abuse_reputation_matrix_20260608.json` plus `npm run hosting:abuse-reputation` for local host discoverability/reputation decisions.
- The validator recomputes reputation scores through the existing Phase 16 helper and covers clean high-risk eligibility, probation high-risk lockout, abuse-report suspension, and governance-moderation ban while blocking client host-discovery approval, session settlement, and abuse-report clearance authority.
- Kept deployed relay/matchmaking/host discovery, live reputation, production moderation, audited validators, privacy/legal review, and live high-risk multiplayer tests external.

## 2026-06-08 - Phase 13 Proposal Moderation Rehearsal
- Added `phase13_proposal_moderation_matrix_20260608.json` plus `npm run governance:proposal-moderation` for local proposal moderation rejection rehearsal.
- The validator recomputes clean/blocked moderation decisions for duplicate content, protected visual/IP provenance, executable creator payloads, authority claims, and unsafe-content failure while enforcing appeal/revision paths and no client production-moderation/canon/activation authority.
- Kept production moderation engines, duplicate detection, legal/IP approval, live governance submission, on-chain activation, and governance audit external.

## 2026-06-08 - Phase 12 Content-Addressed World Asset Fetch
- Added `phase12_content_addressed_asset_package_manifest_20260608.json` plus `npm run world:asset-fetch` for local CAS/mirror rehearsal of world asset packages.
- The fetcher verifies SHA-256 content hashes for region manifest, chunk catalog, collision layer, and minimap tile packages, enforces byte budgets and world-manifest review, redacts local CAS paths, and blocks client canon/location-settlement authority.
- Kept deployed durable CDN/storage fetch, exported-build/device streaming performance, networked/canonical location settlement, and platform memory/performance approval external.

## 2026-06-08 - Phase 11 PvP Anti-Farm XP Matrix
- Added `phase11_pvp_anti_farm_xp_matrix_20260608.json` plus `npm run rpg:pvp-anti-farm-xp` for local PvP XP anti-farm validation.
- The validator binds Phase 11 XP reward attempts to the Phase 15 account/device/session risk policy, covers clean ranked review, repeated-pair lootable-arena quarantine, restricted-trust hostile-zone hold, preview XP caps, and no client official-XP/reward-settlement authority.
- Kept deployed validator/indexer enforcement, live risk feeds, official XP settlement, real PvP session testing, and production anti-cheat deployment external.

## 2026-06-08 - Phase 11 Economy Title Settlement Matrix
- Added `phase11_economy_title_settlement_matrix_20260608.json` plus `npm run rpg:economy-title-settlement` for local marketplace/shop, land/base, vehicle/mount/ship, locker, and crafting settlement-review validation.
- The validator recomputes Phase 21 world-settlement handoffs and blocks missing validator/indexer/TitleRegistry/SettlementRegistry review requirements, category drift, unsafe client authority, or client-requested canonical settlement.
- Kept production marketplace/shop/crafting execution, official ownership transfers, deployed validator/indexer review, live anti-fraud feeds, and real on-chain settlement external.

## 2026-06-08 - Phase 12 Coordinate Registry Hook
- Added `phase12_coordinate_registry_hook_fixture_20260608.json` plus `npm run world:coordinate-registry-hook` for local World/Region/Zone/Chunk coordinate-bound validation.
- The validator checks nested bounds, chunk placement, content-addressed manifest hashes, governance approval references, and TitleRegistry location handoff review requirements while blocking client canon, activation, and location-settlement authority.
- Kept live deployed coordinate registry hooks, on-chain title-location execution, production database persistence, platform QA, and external approvals external.

## 2026-06-08 - Phase 12 Region Proposal Event Indexer
- Added `phase12_region_proposal_indexer_fixture_20260608.json` plus `npm run world:region-proposal-index` for local rebuildable Region/Zone canon event and `REGION_EXPANSION` proposal ingestion.
- The indexer emits deterministic non-canonical mirror diffs, decodes fixture/RPC-style logs, and blocks fixture authority claims before mirror output.
- Kept live deployed coordinate-registry ingestion, on-chain activation/finality, production database persistence, platform QA, and external approvals external.

## 2026-06-08 - Phase 12 Procedural Preview Generator
- Added `phase12_procedural_preview_plan_20260608.json` plus `npm run world:procedural-preview` for deterministic local procedural region preview generation.
- The validator derives preview chunks, anchors, memory estimates, and replay-stable hashes while blocking canon, settlement, reward, unsafe generator authority, missing output validation, missing result hashes, and over-budget output.
- Extended the Godot procedural generation hook with local preview/snapshot APIs while keeping protocol-approved canonical generator activation, deployed hosting, device performance proof, location settlement, and platform approval external.

## 2026-06-08 - Phase 14 Native Icon Atlas
- Added `phase14_native_icon_atlas_20260608.json` plus `npm run visual:native-icon-atlas` for local non-final-art icon coverage across Phase 14 warning/status concepts.
- The validator blocks missing required concepts, final-art/canon/settlement authority claims, color-only display drift, registry key mismatch, missing display rules, and non-local review statuses.
- Extended the Godot icon registry with a deterministic atlas snapshot while keeping final icon art approval, production asset hosting, real-device accessibility review, platform UX review, and signed exports external.

## 2026-06-08 - Phase 11 RPG Balance Matrix
- Added `phase11_rpg_balance_matrix_20260608.json` plus `npm run rpg:balance-matrix` for local XP reward caps, level-band multipliers, species/class modifiers, skill-point cadence, and reputation cap validation.
- The validator recomputes progression-balance previews and blocks formula drift, missing required tuning cases, cap drift, missing validator/indexer/settlement review requirements, or client official-reward/progression/economy authority.
- Kept final production balance approval, official rewards, deployed validator/indexer review, anti-farm policy, on-chain settlement, and platform/device QA external.

## 2026-06-08 - Phase 10 Death Workflow Matrix
- Added `phase10_death_workflow_matrix_20260608.json` plus `npm run combat:death-workflow` for local downed, corpse escrow, ghost guardian, hardcore review-hold, and nonlethal incapacitation handoff validation.
- The validator recomputes Phase 10 death-state previews and blocks missing confirmations, timers, replay/validator review, or client loot/hardcore-finality/death-settlement authority.
- Kept official loot transfer, hardcore finality, ownership transfer, validator approval, on-chain settlement, and production playtest/device approval external.

## 2026-06-07 - Phase 13 Governance Policy Matrix
- Added `phase13_governance_policy_matrix_20260607.json` plus `npm run governance:policy-matrix` for local quorum, approval-threshold, voting-period, timelock, and consensus-preview validation.
- The validator recomputes pass/fail previews through the existing `previewConsensus` helper and blocks unsafe client activation/governance-policy mutation/settlement authority.
- Kept audited Governor/Timelock design, legal review, production key custody, on-chain activation, and governance audits external.

## 2026-06-07 - Phase 12 Combat Session Lifecycle
- Added local `phase12.combat_session_launch.v1`, `phase12.combat_session_return.v1`, and `phase12.combat_session_lifecycle.v1` evidence to the Godot world map view.
- The world map can now launch an encounter handoff into a preview combat session, bind a return anchor, accept unvalidated Phase 10 result evidence, and emit deterministic launch/return/lifecycle hashes while blocking client reward, progression, location-settlement, canon, and settlement authority.
- Extended Godot plus Phase 12/21 validation markers; real networked combat sessions, canonical location settlement, validator/indexer approval, device QA, and platform approval remain external.

## 2026-06-07 - Phase 10 Combat Balance Matrix
- Added `phase10_combat_balance_matrix_20260607.json` plus `npm run combat:balance-matrix` to validate RPG stats, equipment power, species/class traits, deterministic combat formulas, and per-case power budgets.
- Extended Phase 10/21 validators and Vitest coverage so formula drift, power-budget overruns, missing manifest inputs, or client reward/settlement authority claims block local gates.
- Kept final combat balance approval, live validator enforcement, production playtest signoff, and platform/device QA external.

## 2026-06-07 - Phase 09 GUI Manifest Status API
- Added a read-only `/phase09/gui-manifest/status` TypeScript indexer endpoint that returns GUI manifest metadata, package hash, local trusted-record status, deterministic status hash, and non-canonical authority warnings.
- Mounted the endpoint in the Phase 08 service runtime and HTTP server using the existing manifest-trust bundle as the local provider.
- Extended Vitest plus Phase 09/21 validation markers so GUI manifest metadata is wired through the backend without serving executable code or claiming production trust-root/platform approval.

## 2026-06-07 - Phase 14 Production Surface Accessibility Snapshot
- Added `phase14.production_surface_accessibility.v1` to the Phase 14 production UI surface controller with deterministic screen-reader labels, semantic roles, controller focus order, scaled-text policy, high-contrast policy, and accessibility hashes.
- Extended Godot and Phase 14/21 validation so the six production-style surfaces, including the minimap legend panel, must expose local accessibility metadata without color-only indicators.
- Kept real-device accessibility review, platform certification, final UI/art approval, and signed/platform-approved exports external.

## 2026-06-07 - Phase 14 Production Surface Localization
- Added Phase 14 minimap legend production-surface keys to the repo localization contract and en_US/es_ES/fr_FR catalogs.
- Wired the Phase 14 production UI surface controller through `Phase21RepoLocalization` for the minimap legend title, symbol, selected-cell, tooltip, and preview-authority labels.
- Extended Godot and Phase 21 validation so missing localized minimap production-surface copy blocks local checks without claiming translation certification or platform accessibility approval.

## 2026-06-07 - Phase 18 Visual Surface Telemetry Evidence
- Added `phase18.visual_surface_telemetry.v1` local diagnostics for Phase 14 visual surface payloads, binding the minimap legend surface hash plus source minimap render and legend hashes.
- Added `visual_surface_telemetry` to the Phase 19 local security evidence package and release-manifest security evidence bridge so drift or missing visual surface telemetry blocks local release handoff.
- Kept production telemetry upload, final art approval, security audit, platform UX certification, and legal/privacy/security approval external.

## 2026-06-07 - Phase 14 Minimap Legend Visual Surface
- Added `minimap_legend_panel` to the Phase 14 production UI surface controller so Phase 12 minimap legend/readability polish is represented in the production-style visual surface set.
- Added `phase14.minimap_legend_payload.v1` evidence that binds Phase 12 minimap render and legend hashes while requiring symbol-plus-label-plus-tooltip display and omitting hidden content.
- Kept final art approval, real-device accessibility review, platform UX certification, and signed/platform-approved exports external.

## 2026-06-07 - Phase 18 Minimap Render Telemetry
- Added `phase18.minimap_render_telemetry.v1` local diagnostics that bind Phase 12 minimap render hashes, legend hashes, semantic cell labels, bounds, safety counts, and selected-cell state without revealing hidden content.
- Bound the minimap telemetry surface into the Phase 19 local security evidence package and release-manifest security evidence validation.
- Kept deployed telemetry ingest/storage, production symbolication, external audits, live penetration testing, and legal/security/privacy approval external.

## 2026-06-07 - Phase 12 Minimap Semantic Polish
- Extended the Godot Phase 12 world-map minimap with a deterministic legend, selected-cell label, grid bounds, semantic cell labels, and `legend_hash` in `phase12.minimap_render.v1` snapshots.
- Added a `MinimapLegendLabel` control and Godot/Phase 12/Phase 21 validation markers so minimap semantics remain symbol-plus-text, tooltip-backed, and non-canonical.
- Kept exported-build/device performance evidence, CDN-backed chunk delivery, canonical location settlement, and platform/device QA external.

## 2026-06-07 - Phase 21 Release Manifest Security Evidence Binding
- Added `releaseEvidenceArtifacts` to Phase 21 release export manifests and bound Phase 19 local security evidence packages as non-approval release evidence.
- `npm run release:manifest-from-godot-export` can now consume `--security-evidence-package` or `PHASE19_SECURITY_EVIDENCE_PACKAGE_JSON`, validates the package status/authority markers, requires the chunk-streaming telemetry stress category, and blocks drift before release-manifest handoff.
- Kept completed audits, production release approval, real signed/platform-approved exports, and external security/legal/privacy signoff external.

## 2026-06-07 - Phase 19 Chunk Telemetry Stress Evidence
- Added `chunk_streaming_telemetry_stress` as a required Phase 19 local security evidence category.
- Extended the Phase 19 evidence package validator to require Phase 18 chunk-streaming telemetry markers for the Phase 12 stress snapshot bridge and to block marker drift.
- Kept production penetration testing, live multiplayer load/desync tests, mobile device profiling, audits, and legal/security/privacy signoff external.

## 2026-06-07 - Phase 18 Chunk Streaming Stress Telemetry
- Added a Godot `phase18.chunk_streaming_stress_telemetry.v1` payload builder that converts Phase 12 chunk-streaming stress snapshots into privacy-safe local diagnostics.
- Extended Godot scaffold plus Phase 18/21 validation markers so over-budget chunk, memory, and minimap blockers are telemetry-visible without canon, settlement, reward, location-settlement, or production-upload authority.
- Kept deployed telemetry ingest/storage, production symbolication, legal/privacy approval, and real device performance evidence external.

## 2026-06-07 - Phase 12 Chunk Streaming Stress Snapshot
- Added a Godot `phase12.chunk_stream_stress_snapshot.v1` report for local chunk-streaming stress evidence over origin/neighbor-ring loading, memory budgets, minimap cells, deterministic hashes, and over-budget blockers.
- Extended Godot scaffold plus Phase 12/21 validation markers for the stress snapshot.
- Kept exported-build/device profiling, CDN-backed content loading, canonical location settlement, and platform performance approval external.

## 2026-06-07 - Phase 07 Settlement Registry Invariants
- Added Foundry invariant coverage for SettlementRegistry records, participant flags, duplicate-session rejection, validator authorization, unauthorized mutation attempts, and economy balance mirrors.
- Extended Phase 07 and Phase 21 validation markers so the settlement invariant harness is required by local gates.
- Kept formal governance/timelock review, external gas/audit review, production key custody, mainnet deployment, and release approval external.

## 2026-06-07 - Phase 21 Origin Encounter Chain Preview
- Added deterministic multi-stage origin encounter chain previews for every world-backed start, covering arrival, mentor, exploration, first conflict, and safe-return aftermath stages.
- Exposed encounter chain hashes through the full origin pipeline and Godot runtime snapshot gate.
- Preserved preview-only client authority: official rewards, reputation, world-state, travel, validator/indexer approval, and settlement remain external/review-bound.

## 2026-06-07 - Phase 21 Contract Deployment Evidence Audit
- Added `npm run contracts:deployment-evidence-audit` to bind Base Sepolia deployment artifacts, post-deploy reports, and source-verification reports into one deterministic local audit.
- The audit verifies artifact hashes, deployment block/transaction consistency, required contract addresses, constructor args, verified source count, post-deploy bytecode observations, redaction, and no canon/settlement/release-approval authority.
- Kept mainnet deployment, formal audit, governance/timelock review, production key custody, and release approval external.

## 2026-06-07 - Phase 18 Telemetry Restore Drill
- Added a sanitized local telemetry restore fixture plus `npm run telemetry:restore-drill`.
- The drill replays restored reports through Phase 18 privacy triage, rebuilds developer export and privacy request queue evidence, blocks unsafe restored backups, and emits a deterministic restore hash.
- Kept deployed telemetry restore, live deletion/export operations, legal/privacy approval, and external security approval external.

## 2026-06-07 - Phase 21 Godot Runtime Snapshot Gate
- Added a dedicated headless Godot runtime snapshot runner for the integrated Phase 21 default flow, origin production pipeline, and production scene handoff matrix.
- Added `npm run release:godot-runtime-snapshot`, which runs the snapshot twice and blocks deterministic hash drift or canon/settlement authority drift.
- Wired the snapshot gate into `release:local`, Vitest, and Phase 21 validation while keeping real-device QA, signed exports, store certification, and external approvals external.

## 2026-06-06 - Phase 21 Parallax Collider Destination Preview
- Added `phase21.parallax_collider_destination_preview.v1` to the Godot origin runtime for selected destination validation, return-anchor confirmation, danger-warning acknowledgement, destination start resolution, and deterministic handoff hashes.
- Added Parallax destination preview hashes to the full origin pipeline for every world start.
- Extended Godot scaffold and Phase 21 validation markers while keeping official travel unlock, world-state mutation, validator/indexer approval, on-chain confirmation, and platform approval external.

## 2026-06-06 - Phase 21 Origin Act I Progression Preview
- Added a non-canonical Act I origin progression preview API for first-origin objective completion, completion-flag candidates, Convergence-gate candidates, reputation preview, and deterministic `act_i_progression_hash` output.
- Folded Act I progression preview hashes into the full origin pipeline for every world start.
- Extended Godot scaffold and Phase 21 validation markers while keeping XP, rewards, reputation, world-state changes, Convergence unlocks, validator/indexer approval, and settlement external.

## 2026-06-06 - Phase 21 Production Scene Handoff Matrix
- Added `phase21.production_scene_handoff_matrix.v1` to the integrated Godot gameplay flow, binding world-to-combat, combat-to-progression, progression-to-settlement, and editor-to-governance-review handoffs with deterministic hashes.
- Embedded Phase 17 local authoring workflow evidence in the editor handoff while preserving no canon, settlement, reward, creator-code-execution, or governance-submission authority.
- Extended Godot scaffold and Phase 21 validation markers so handoff coverage and authority boundaries are release-gated locally.

## 2026-06-06 - Phase 17 Editor Authoring Workflow
- Extended the Godot creator proposal view with a local authoring workflow for project start, module draft additions, submitted-review staging, and proposal-preview packaging.
- Added deterministic authoring workflow/event hashes plus blockers for executable script keys, settlement/canon/activation authority claims, official rewards, and live governance submission.
- Extended Godot headless plus Phase 17/21 validation while keeping live creator identity, moderation/legal/IP review, real asset import/transcoding, marketplace/revenue, governance transactions, and executable creator scripting external.

## 2026-06-06 - Phase 16 Godot Hosting Session Adapter
- Added a composed Phase 16 Godot hosting session adapter that selects eligible non-canonical hosts, rejects authority-claiming hosts, and packages relay fallback, migration, and replay-review evidence.
- Added deterministic hosting plan and relay evidence hashes plus blockers for client settlement claims, invalid hashes, unsafe checkpoints, and missing eligible hosts.
- Extended Phase 16/Godot validation while keeping deployed relay/matchmaking/host discovery, live host reputation, audited validator networks, production moderation, and live high-risk multiplayer tests external.

## 2026-06-06 - Phase 15 Runtime Signature Metadata Cleanup
- Removed the legacy `signature_placeholder` field from Phase 15 runtime command typing and transport simulation command construction.
- Updated the standalone Phase 15 command schema/fixture to require local Ed25519 fixture signature metadata and added runtime rejection coverage for legacy placeholder signature markers.
- Kept production wallet authentication, deployed transport, live validator replay, and real anti-cheat service deployment external.

## 2026-06-06 - Phase 14 Production UI Surfaces
- Added a mounted Phase 14 Godot surface controller for warning modal, tactical HUD, map overlay, character sheet, and inventory risk panel UI surfaces.
- Added deterministic scene and warning payload hashes, named controls, accessible icon-label-text risk semantics, and no canon/settlement/final-art authority.
- Extended Godot headless plus Phase 14/21 validation while keeping final art, visual regression screenshots, real-device QA, app-store UI review, and signed exports external.

## 2026-06-06 - Phase 14 Godot Theme Resource Evidence
- Added Phase 14 Godot theme-resource reporting from visual manifest tokens, including semantic color, rarity, typography, accessibility, and reviewable asset-pack status checks.
- Replaced Phase 14 fixture asset-pack `placeholder` statuses with `local_native_review_asset` and added blockers for placeholder asset readiness.
- Extended Godot headless plus Phase 14/21 validation while keeping final art approval, production asset hosting, platform UX review, and signed/platform-approved exports external.

## 2026-06-06 - Phase 17 Creator Identity And Wallet UI
- Upgraded the Godot creator proposal view so creator identity and proposer wallet are explicit runtime inputs instead of hardcoded proposal-preview placeholders.
- Submitted creator packs now block packaging until identity is concrete and wallet syntax is valid; local packs stay preview-only with wallet-connection warnings.
- Extended Godot headless coverage while keeping live identity provider/account custody, governance transaction submission, moderation/legal/IP review, marketplace/revenue, and live activation external.

## 2026-06-06 - Phase 09 Platform Capability Reports
- Upgraded the Phase 09 platform capability detector from flat platform hints to deterministic desktop/web/mobile capability snapshots and manifest support reports.
- Added platform allow-list checks, required-capability checks, unsafe authority-claim blockers, and explicit no-certification/no-canon/no-settlement metadata.
- Extended Godot headless coverage plus Phase 09/21 static validation while keeping real-device QA, platform certification, store review, approved content, and signed exports external.

## 2026-06-06 - Phase 12 Local Chunk Streamer
- Upgraded the Phase 12 chunk streamer from manual cache registration to local JSON file fetch, in-memory catalog fetch, neighbor-ring streaming, and cache snapshots.
- Added chunk schema/key/content-hash validation plus blockers for canonical or settlement authority claims.
- Extended Godot headless scaffold coverage and Phase 12/21 static validation while keeping durable CDN hosting, exported-build/device streaming performance evidence, canonical location settlement, and platform QA external.

## 2026-06-06 - Phase 13 Governance Runtime Display Interpreter
- Upgraded the Godot Phase 13 governance status model from status-list helper to proposal mirror and indexer-diff display interpretation.
- Added runtime policy snapshots, status normalization, unsafe authority-claim blockers, and explicit `CLIENT_GOVERNANCE_STATUS_DISPLAY_NOT_CANONICAL` metadata.
- Extended Godot headless scaffold coverage plus Phase 13/21 static validation while keeping live governance ingestion, on-chain activation, audit, moderation/legal review, and production governance operations external.

## 2026-06-06 - Phase 13 Governance Event Indexer
- Added a Phase 13 governance event mirror with log decoding for proposal creation, voting, status changes, timelocks, activation, and supersession events.
- The mirror emits deterministic non-canonical diffs, tracks vote totals/status changes, rejects out-of-order updates, and exposes explicit no-canon/no-activation authority.
- Extended Vitest plus Phase 13/21 static validation while keeping live deployed governance ingestion, Governor/Timelock activation, audit, moderation/legal review, and production governance operations external.

## 2026-06-06 - Phase 14 Visual Asset Pack Fetch
- Added `tools/visual/phase14_visual_asset_pack_fetch_cli_20260606.ts`, `npm run visual:asset-pack-fetch`, and `npm run test:visual-asset-fetch`.
- Fetches Phase 14 visual asset packs from local content-addressed storage or mirrors, verifies bytes against manifest `sha256:` hashes, redacts local CAS paths, and blocks hash drift or authority claims.
- Extended Vitest plus Phase 14/21 static validation while keeping final production art, production asset hosting/storage, platform UX review, real-device QA, signed/platform-approved exports, and external approvals external.

## 2026-06-06 - Phase 13 Governance Proposal Custody CLI
- Added `tools/proposal-builder/phase13_governance_proposal_custody_cli_20260606.ts`, `npm run governance:proposal-custody`, and `npm run test:governance-proposal-custody`.
- The CLI signs deterministic proposal packages with local non-production Ed25519 keys, verifies signatures, writes/fetches packages through local CAS, and blocks duplicate proposal IDs/package hashes.
- Extended Vitest plus Phase 13/21 static validation while keeping production key custody, production CAS, production duplicate detection/moderation, live governance submission, on-chain activation, legal review, and audits external.

## 2026-06-06 - Phase 15 Command Signature Verification
- Extended the Phase 15 transport simulation matrix with non-production participant SPKI public keys and per-command Ed25519 fixture signatures.
- Updated `networking/transport/phase15_transport_simulation_harness_20260606.ts` to verify delivered command signatures before commands reach `Phase15SessionRuntime`.
- Added tampered-signature Vitest coverage plus Phase 15/21 validation markers while keeping production wallet authentication, deployed transport, live validator replay, and anti-cheat service deployment external.

## 2026-06-06 - Manifest Trust Signature Verification
- Upgraded `tools/manifest-trust/phase21_manifest_trust_bundle_20260606.ts` from signature-metadata presence checks to real local Ed25519 fixture signature verification.
- Replaced placeholder local manifest signatures with SPKI public keys and detached signatures for GUI, visual, canon, and content manifest trusted records.
- Extended Vitest and Phase 21 static validation to reject tampered trusted-record signatures while keeping production trust roots, key custody, chain/indexer registration, platform approval, and audit evidence external.

## 2026-06-06 - Phase 08 Title Expected-Data Compose Smoke
- Extended `tools/indexer/phase21_indexer_compose_smoke_cli_20260604.ts` with `--expect-title-id` and `--expect-title-owner`.
- Local compose smoke now asserts expected `/phase21/title/get` and `/phase21/title/by-owner` mirror records alongside settlement and economy expected-data checks.
- Extended Vitest plus Phase 08/21 static validation while keeping production RPC credentials, deployed indexer/API service, production database dry run, deployed monitoring, DR approval, and managed secret provisioning external.

## 2026-06-06 - Phase 13 Governance Proposal Breadth Matrix
- Added `content/governance-fixtures/phase13_governance_proposal_breadth_matrix_20260606.json` covering all Phase 13 schema-declared governance proposal types.
- Added `tools/proposal-builder/phase13_governance_proposal_breadth_matrix_20260606.ts`, `npm run governance:proposal-breadth`, and `npm run test:governance-proposal-breadth`.
- Validates JSON Schema packaging, deterministic proposal/package hashes, rollout/rollback/risk disclosure policy, and no client canon/settlement/activation authority for every proposal type.
- Extended Vitest plus Phase 13/21 static validation while keeping signatures, production content-addressed storage, duplicate detection, moderation/legal review, on-chain activation, Governor/Timelock review, and audits external.

## 2026-06-06 - Phase 19 Local Security Evidence Package
- Added `content/security-fixtures/phase19_local_security_evidence_package_20260606.json` for deterministic local security evidence packaging.
- Added `tools/security/phase19_local_security_evidence_package_20260606.ts`, `npm run security:evidence-package`, and `npm run test:security-evidence-package`.
- Aggregates Phase 19 abuse controls, redacted secret-scan evidence, managed-secret readiness, external scan/audit rehearsal readiness, and local stress/security evidence refs without audit/release/canonical/settlement authority.
- Extended Vitest plus Phase 19/21 static validation while keeping completed audits, penetration tests, live load/desync tests, mobile profiling, deployed anti-cheat service, and legal/security/privacy signoff external.

## 2026-06-06 - Phase 12 Region Content Breadth Matrix
- Added `content/world-fixtures/phase12_region_content_breadth_matrix_20260606.json` for local Phase 12 region content breadth coverage.
- Added `tools/world/phase12_region_content_breadth_matrix_20260606.ts`, `npm run world:content-breadth`, and `npm run test:world-content-breadth`.
- Validates terrain, biome, POI, dungeon, city, base, ship, travel route, encounter anchor, and map-event coverage with content hashes, warnings, memory estimates, and no client canon/location-settlement authority.
- Extended Vitest plus Phase 12/21 static validation while keeping durable content-addressed hosting, deployed loading, device profiling, canonical location settlement, and platform approval external.

## 2026-06-06 - Phase 10 Encounter Archetype Matrix
- Added `content/combat-fixtures/phase10_encounter_archetype_matrix_20260606.json` for local Phase 10 encounter breadth coverage.
- Added `tools/combat/phase10_encounter_archetype_matrix_20260606.ts`, `npm run combat:encounter-archetypes`, and `npm run test:combat-archetypes`.
- Validates ranged, melee, blocked terrain, status effects, multi-objective, retreat/failure, and nonlethal resolution cases with anti-cheat replay and validator reward-review boundaries.
- Extended Vitest plus Phase 10/21 static validation while keeping production balance, hosted validator/anti-cheat services, live multiplayer validation, official settlement, platform QA, and final gameplay approval external.

## 2026-06-06 - Phase 13 Governance Proposal CLI
- Upgraded Phase 13 proposal validation to use the real JSON Schema via Ajv plus canon-boundary, hash, rollout, rollback, governance-threshold, and self-canonization checks.
- Added deterministic non-canonical proposal packaging with payload/package hashes and explicit no-canon/no-settlement/no-activation authority fields.
- Added `tools/proposal-builder/phase13_governance_proposal_cli_20260606.ts`, `npm run governance:proposal`, and `npm run test:governance-proposal`.
- Extended Vitest and Phase 13 validation while keeping signatures, production content-addressed storage, duplicate detection, moderation/legal review, on-chain activation, and audits external.

## 2026-06-06 - Phase 18 Crash Family Matrix
- Added `content/telemetry-fixtures/phase18_crash_family_matrix_20260606.json` for broader local crash fixture coverage.
- Added `telemetry/backend/phase18_crash_family_matrix_cli_20260606.ts`, `npm run telemetry:crash-family`, and `npm run test:telemetry-crash-family`.
- Validates runtime, rendering, networking, content/mod, privacy-redaction, unsafe telemetry rejection, runtime hook markers, symbol/source-map targets, deterministic hashes, and no client production-upload/raw-symbolication/privacy-approval authority.
- Extended Vitest plus Phase 18/21 static validation while keeping deployed telemetry, real symbol upload/symbolication, hosted admin UI, legal/privacy approval, live retention, real deletion/export, restore proof, and external security approval external.

## 2026-06-06 - Phase 17 Editor Fixture Library
- Added `content/mod-fixtures/phase17_editor_fixture_library_20260606.json` for broader local creator/editor fixture coverage.
- Added `tools/editor/phase17_editor_fixture_library_20260606.ts`, `npm run creator:editor-fixtures`, and `npm run test:editor-fixtures`.
- Validates map risk warnings, quest reward-boundary behavior, item balance shape, required editor surface controls/checks, executable script rejection, authority-claim rejection, deterministic hashes, and no client canon/reward/ownership/settlement authority.
- Extended Vitest plus Phase 17/21 static validation while keeping creator portal UX, asset import/transcoding, moderation/legal/IP review, live governance submission, marketplace/revenue, and executable script sandboxing external or explicitly rejected.

## 2026-06-06 - Phase 11 Progression Edge Matrix
- Added `content/rpg-fixtures/phase11_progression_edge_matrix_20260606.json` for local non-canonical XP/level and build-legality edge coverage.
- Added `tools/rpg/phase11_progression_edge_matrix_20260606.ts`, `npm run rpg:progression-edges`, and `npm run test:rpg-progression-edges`.
- Validates negative XP clamp, exact threshold leveling, bounded multi-level gains, max-level cap, species/class/equipment/skill legality, deterministic hashes, and no client reward/progression/settlement authority.
- Extended Vitest plus Phase 11/21 static validation while keeping production balance approval, hosted validator/indexer review, live risk feeds, official rewards/progression, and economy settlement external.

## 2026-06-06 - Phase 12 Minimap Render Polish
- Expanded the Godot Phase 12 world map from minimap count text into a native `MinimapGrid` with per-chunk cells.
- Added safety color tokens, text symbols, tooltips, selected-chunk tracking, deterministic `phase12.minimap_render.v1` snapshots, and render hashes.
- Extended Godot scaffold plus Phase 12/21 validation for the minimap controls and no-canonical/no-settlement authority.
- Kept exported-build/device performance evidence, CDN-backed chunk fetching, canonical location settlement, final art/content approval, and platform/device QA external.

## 2026-06-06 - Privacy Request Operator CLI
- Added `telemetry/backend/phase18_privacy_request_cli_20260606.ts` for local Phase 18 deletion/export request fixture processing.
- Added `content/telemetry-fixtures/phase18_privacy_request_fixture_20260606.json`, `npm run telemetry:privacy-request`, and `npm run test:telemetry-privacy-request`.
- Validates sanitized telemetry through the existing privacy triage gate, matches subject hashes to reports, emits deterministic request hashes, and blocks unsafe telemetry or unmatched subjects.
- Kept deployed telemetry storage, real deletion/export execution, legal/privacy approval, production auth/rate limiting, hosted admin UI, retention jobs, and real symbolication external.

## 2026-06-06 - Godot Transport Status Panel
- Added a Phase 21 integrated Godot transport status panel backed by the Phase 15 transport simulation matrix.
- Added `TransportStatusLabel` and `TransportReviewButton` plus control-state, action-binding, accessibility, rendered-layout, localization, and trusted manifest coverage.
- Summarizes local latency, packet loss, reconnect, desync repair, replay-enforcement, and quarantine evidence without network calls or settlement authority.
- Kept deployed relay/matchmaking, production transport/auth, hosted validator replay, anti-cheat service deployment, and canonical settlement external.

## 2026-06-06 - Runtime Localization Lookup Migration
- Added `apps/godot-client/project/src/runtime/Phase21RepoLocalization.gd` for non-canonical Godot runtime lookup of the repo localization catalog.
- Migrated bounded visible UI strings in Phase 10 combat, Phase 11 RPG, Phase 12 world, Phase 14 visual, Phase 17 creator, and Phase 21 origin views onto catalog lookup with deterministic fallback.
- Extended Phase 21 validation to require the loader and migrated surface hooks.
- Kept localization review, platform copy approval, certification, production release approval, and all canonical/reward/settlement authority external.

## 2026-06-06 - Playtest Balance Matrix
- Added `content/gameplay-fixtures/phase21_playtest_balance_matrix_20260606.json` with 12 local non-canonical playtest scenarios across all canon origin families.
- Added `tools/gameplay/phase21_playtest_balance_matrix_20260606.ts`, `npm run gameplay:playtest-balance`, and `npm run test:playtest-balance`.
- Validates scenario-kind coverage, all-origin coverage, preview reward/downed-unit/turn-count budgets, nonlethal/world traversal minimums, deterministic hashes, and no client reward/progression/settlement authority.
- Kept real playtest telemetry, final balance signoff, hosted validators, canonical rewards/progression, and deployed settlement external.

## 2026-06-06 - External Evidence Operator Checklist
- Added `production-evidence/phase21/phase21_external_evidence_operator_checklist_20260606.json` with exact external-evidence credentials, commands, artifacts, and blocker behavior.
- Added `tools/production-evidence/phase21_external_evidence_operator_checklist_20260606.ts`, `npm run evidence:external-checklist`, and `npm run test:external-evidence-checklist`.
- Validates all required external sections, `rtk` command prefixes, report/test commands, blocker behavior, deterministic hashes, and no canon/settlement/release-approval authority.
- Kept actual external execution, hosted services, signing, audits, legal/privacy/security approvals, and platform approvals external.

## 2026-06-06 - Device Accessibility Matrix
- Added `content/accessibility-fixtures/phase21_device_accessibility_matrix_20260606.json` for local mobile/desktop/Web accessibility profile coverage.
- Added `tools/accessibility/phase21_device_accessibility_matrix_20260606.ts`, `npm run accessibility:device-matrix`, and `npm run test:accessibility-device`.
- Validates required device families, assistive features, UI surface coverage, local smoke evidence, deterministic hashes, and no client certification/canon/settlement authority.
- Kept real-device assistive-technology QA, platform accessibility certification, store review, and final UX/copy approval external.

## 2026-06-06 - Repo Locale Bundle Expansion
- Added non-canonical `es_ES` and `fr_FR` repo localization catalogs with full required-key parity against the Phase 21 `en_US` catalog.
- Added `content/localization/phase21_repo_locale_bundle_20260606.json`, `tools/localization/phase21_repo_locale_bundle_20260606.ts`, `npm run localization:bundle`, and `npm run test:locale-bundle`.
- Validates required locales, key coverage, non-empty values, deterministic hashes, fallback policy, and no client canonical/settlement authority.
- Kept external localization review, platform copy approval, store certification, and production release approval external.

## 2026-06-06 - Manifest Trust Bundle Reuse
- Added `content/manifest-trust/phase21_manifest_trust_bundle_20260606.json` covering local trusted records for GUI, visual, canon, and content manifests.
- Added `tools/manifest-trust/phase21_manifest_trust_bundle_20260606.ts`, `npm run manifest-trust:validate`, and `npm run test:manifest-trust`.
- Validates local test trust roots, payload-hash matching, signature metadata, manifest-kind coverage, and no client canon/settlement/trust-root promotion authority.
- Kept production trust roots, chain/indexer registration, real signature verification/key custody, platform approval, and external audit as external evidence.

## 2026-06-06 - Networking Transport Simulation
- Added `content/network-fixtures/phase15_transport_simulation_matrix_20260606.json` for local Phase 15 latency, packet-loss, reconnect, desync-repair, and replay-enforcement simulation.
- Added `networking/transport/phase15_transport_simulation_harness_20260606.ts`, `npm run network:transport-sim`, and `npm run test:network-transport`.
- Runs scripted transport delivery through `Phase15SessionRuntime`, emits deterministic transcript/replay hashes, and gates replay evidence through the Phase 15 anti-cheat enforcer.
- Kept real relay/matchmaking/session hosting, production auth/transport, live PvP/co-op tests, validator replay services, anti-cheat service enforcement, and settlement execution external.

## 2026-06-06 - Crash Symbol Evidence Plumbing
- Added `engine/telemetry-runtime/phase18_crash_hook_smoke_20260606.gd` for sanitized Godot crash-hook smoke payloads with deterministic hashes and source-map/symbol requirements.
- Added `telemetry/backend/phase18_crash_symbol_evidence_cli_20260606.ts`, a fixture, `npm run telemetry:crash-symbols`, and `npm run test:telemetry-symbols`.
- Validates accepted telemetry, grouped crash summaries, uploaded symbol artifacts, source-map hashes, and non-canonical admin-dashboard review.
- Kept deployed telemetry storage, real symbol upload/symbolication, hosted admin UI, retention jobs, privacy/legal approval, and signed/platform-approved exports external.

## 2026-06-06 - Creator Content CLI Hardening
- Added `tools/content-validator/phase17_creator_content_cli_20260606.ts`, an Ajv draft-2020 JSON Schema backed operator CLI for Phase 17 creator content.
- Added `npm run creator:content` and expanded `npm run test:creator-content` for packaging hashes, asset-safety checks, readiness evaluation, and proposal-preview output.
- Preserved non-canonical boundaries for proposal previews with no client canon, settlement, activation, reward, ownership, or world-state authority.
- Extended Phase 17 and Phase 21 static validation so the CLI remains in the release control set.

## 2026-06-06 - World Streaming Stress Matrix
- Added `content/world-fixtures/phase21_world_streaming_stress_matrix_20260606.json` for non-canonical Phase 12/21 chunk, minimap, procedural, and memory-budget stress coverage.
- Added `tools/world/phase21_world_streaming_stress_matrix_20260606.ts`, `npm run world:stress-validate`, and `npm run test:world-stress`.
- Covered a nine-chunk neighbor ring, twenty-five-chunk desktop sweep, Web export streaming cap, and procedural seed replay stability with mobile/desktop/Web memory budgets.
- Extended Vitest plus Phase 12/21 static validation while keeping canonical region registration and location settlement outside client authority.

## 2026-06-06 - Gameplay Breadth Matrix
- Added `content/gameplay-fixtures/phase21_gameplay_breadth_matrix_20260606.json` for non-canonical Phase 10/11/21 gameplay breadth coverage.
- Added `tools/gameplay/phase21_gameplay_breadth_matrix_20260606.ts`, `npm run gameplay:validate`, and `npm run test:gameplay-breadth`.
- Covered ranged blocked line-of-sight, melee, status effects, multi-objective extraction, retreat/failure, nonlethal resolution, and RPG legality/balance preview cases.
- Extended Vitest and Phase 10/11/21 static validation while preserving validator/indexer review and settlement authority boundaries.

## 2026-06-06 - Accessibility Surface Matrix
- Added a Phase 21 Godot accessibility surface matrix covering Phase 09 GUI, Phase 10 combat, Phase 11 RPG, Phase 12 world, Phase 14 visual, Phase 17 creator, Phase 21 gameplay, and Phase 21 origin surfaces.
- Captured screen-reader label metadata, semantic roles, controller/keyboard navigation expectations, touch-target minimums, deterministic surface hashes, and non-authority boundaries.
- Extended Godot scaffold and Phase 21 static validation to require the accessibility matrix evidence.
- Kept real device assistive-technology QA, platform accessibility certification, and final UX/copy approval external.

## 2026-06-06 - Repo Localization Catalog
- Added `content/localization/phase21_repo_en_US_catalog_20260606.json` with non-canonical `en_US` UI copy coverage for Phase 09/10/11/12/14/17/21 Godot-facing surfaces.
- Added `tools/localization/phase21_repo_localization_catalog_20260606.ts`, `npm run localization:validate`, and `npm run test:localization`.
- Added validation and Vitest coverage for required surface coverage, missing keys, empty entries, fallback policy, authority boundaries, and deterministic catalog hash output.
- Preserved external boundaries for localization review, platform copy approval, store certification, and production release approval.

## 2026-06-06 - Gap Reconciliation And Manifest Trust
- Added Phase 21 reconciliation sections to all Codex gap files and made `validate:phase21` enforce the reconciliation marker, required status terms, and active-backlog pointer.
- Added a non-production local trusted-record fixture to the Phase 21 production scene content manifest.
- Extended the Phase 09 GUI manifest verifier and Phase 21 production content manifest snapshot to validate trusted-record schema, local test trust root, signed-payload hash, signature metadata, and non-canonical/non-settlement boundaries.
- Extended Godot scaffold coverage for valid and tampered trusted-record metadata without claiming external chain trust, production signing, platform approval, or audit completion.

## 2026-06-06 - Origin Presentation Profile Pass
- Added `origin_start_presentation_profiles` canon records for every world-backed origin start, covering native tile styles, motif tokens, layout zones, focus order, encounter variants, procedural/native audio cues, and preview-only authority.
- Added `origin_start_presentation_snapshot(area_id)` to the Godot origin production runtime and exposed it through the integrated Phase 21 flow.
- Bound presentation hashes into the full origin pipeline, boot-route export smoke, Phase 06 validation, Godot scaffold coverage, and Godot export evidence.
- Preserved the native/stylized asset policy and avoided claiming external art/audio/platform approval.

## 2026-06-06 - Origin-Start Renderer Tutorial Pass
- Added `origin_start_tutorial_scripts` canon records for every world-backed origin start, including tutorial actions, first-conflict encounter scripts, local-law preview bindings, and preview-only outcome authority.
- Extended the Godot origin production runtime with `origin_start_renderer_snapshot(area_id, tutorial_actions)` and reusable renderer controls for map grid, arrival, mentor, exploration, conflict, and safe-return actions.
- Added deterministic renderer hashes to the full origin pipeline and boot-route export smoke; extended Godot export evidence to hash tutorial-script records.
- Tightened Phase 06 and Godot scaffold coverage so tutorial scripts, partial/complete tutorial progression, local-law warning previews, first-conflict encounter resolution, and non-canonical reward/reputation/world-state boundaries are verified.

## 2026-06-06 - Origin-To-Export Production Pass
- Added canon-driven Halls of The Creator origin creation/resolver runtime in Godot with preview-only snapshots for species selection, branch/overlay rules, party preview, resolved start, and deterministic origin hashes.
- Expanded the dev seed canon package with `origin_character_creation`, `starting_area_maps`, `act_i_origin_quests`, `origin_npcs`, `origin_factions`, `origin_local_laws`, and `convergence_equation` records for all canon starts.
- Mounted the origin pipeline from the Phase 21 integrated scene and exposed Godot summary APIs for origin creation, species resolution, starting areas, Act I content, local-law warnings, Convergence Equation readiness, and full origin-pipeline export evidence.
- Extended Phase 06 validation, Godot scaffold coverage to 32 checks, and Godot export evidence hashing for resolver, starting-area, quest, NPC/faction/law, Convergence Equation, and native-origin asset records.
- Preserved the client authority boundary: all rewards, XP, travel finality, reputation, ownership, and world-state changes remain preview/evidence only until validator/indexer/on-chain confirmation. Signed/platform-approved exports remain external.

## 2026-06-05 - Canon Starting Areas
- Added canon draft starting-area records for every distinctive origin world/realm in the dev seed canon package, including source-inspiration, external-claim-status, and copyright-boundary metadata.
- Canonized The First Hall, Aurelion Gate, Varrak Crucible, Asterion Polis, Station Borealis-7, Manidhara Court, Ekur-Nibiru, Seren-Erra, Temmer Vale, Zeta Node Nine, Thuban Dominion Spire, Stonebriar Freehold, Khepra Brood-Citadel, The Veilcourt, Calitha Light Station, Namaru Tide Temple, and Foundry Zero as first playable starting areas.
- Tightened Phase 06 validation so every origin world has a starting area and every starting area declares a copyright-safe original/public-domain boundary.
- Updated species-origin, prologue/travel, world-design, gaps, and Phase 21 changelog docs to keep the canon package and roadmap handoff aligned.

## 2026-06-05 - Canon Origin Matrix and Parallax Collider
- Ingested `canonupdates.zip` into repo-native canon docs for the One Reality Doctrine, Halls of The Creator prologue, species-based starting-origin resolver, Creator dialogue, and Parallax Collider travel rules.
- Added machine-readable `prologue`, `species_origin_resolver`, origin-world, and `parallax_collider` records to the dev seed canon package.
- Tightened Phase 06 validation to require the Halls of The Creator, Creator record, origin resolver, Starseed overlay rule, Parallax Collider unlock quest, level-20 unlock target, and approved-destination authority.
- Updated architecture, world design, species identity, source-of-truth, gaps, and Phase 21 changelog docs to keep the canon data and roadmap handoff aligned.

## 2026-06-05 - Canon Species Expansion
- Expanded the dev seed canon package from Human/Terran-only to 18 playable sidegrade species families: Human/Terran, Grey Alien, Pleiadian, White Alien, Mantid, Starseed, Arcturian, Sirian, Anunnaki, Elohim, Nephilim, Angel, Djinn, Naga, Elf, Dwarf, Reptilian, and Android.
- Updated the Phase 06 manifest/package hash binding and Phase 10 combat fixture canon-package hash so local validation stays content-addressed to the expanded species package.
- Tightened Phase 06 validation to require the full active canon species set and updated architecture/RPG/decision/roadmap docs to reflect that species remain manifest-driven sidegrades.

## 2026-06-05 - Phase 21 Godot Export Smoke Binding
- Extended Godot production-scene export evidence to hash the Phase 21 indexer adapter and HTTP client runtime dependencies used by the integrated scene, binding `Phase21IndexerApiAdapter.gd` and `Phase21IndexerHttpClient.gd` into `production-evidence/phase21/20260605/godot-export-current-scene.json`.
- Added `npm run release:godot-exported-runtime-drift` so operators can verify the exported Godot Web helper scripts match their engine source logic and persist a standalone report without re-running platform exports; captured passing evidence in `production-evidence/phase21/20260605/godot-exported-runtime-drift-current-scene.json`.
- Added source-drift evidence for exported Godot Web helper scripts: the export report now records canonical engine source paths/raw hashes plus normalized script-logic hashes and blocks if exported helper logic diverges from the source runtime.
- Extended Godot production-scene export evidence so the export report now lists and hashes the Phase 11/15 `res://src/exported_runtime` helper dependencies used by the Web production scene.
- Fixed the exported Godot Web production scene so Phase 11 review handoff and Phase 15 settlement/risk helpers are packaged under `res://src/exported_runtime`, eliminating missing-script console errors in browser execution.
- Captured passed local Chrome Web browser smoke evidence in `production-evidence/phase21/20260605/godot-web-browser-smoke-current-scene.json`, proving the exported Web page loads with one canvas, no browser console errors, and no page errors; device, store, signing, and platform approval remain external.
- Extended `release:godot-export` so export execution runs the Godot phase scaffold smoke and headless bootstrap before producing artifacts, then records that pre-export smoke evidence in the export report.
- Captured current non-iOS dev/unsigned export evidence for Android, Windows, macOS, Linux, and Web in `production-evidence/phase21/20260605/godot-export-current-scene.json`, including primary artifact hashes/byte sizes, production-scene boot/content-manifest/asset hash binding, and complete generated Web bundle hashes for runtime, pack, audio worklets, icons, and splash image; iOS, signing, notarization, platform policy review, and release approval remain external blockers.
- Added Web bundle static smoke to `release:godot-export`, proving exported `index.html` references the generated runtime JS, WASM, resource pack, icons, and splash image and fails on obvious local/dev endpoint or secret markers without claiming browser/device/platform approval.
- Added `npm run release:godot-web-smoke` to serve the exported Web bundle locally with COOP/COEP headers, probe the required Godot Web files over HTTP, and persist non-canonical local Web smoke evidence in `production-evidence/phase21/20260605/godot-web-smoke-current-scene.json`.
- Added `npm run release:godot-web-browser-smoke` to serve the exported Web bundle with COOP/COEP headers and drive a local Chromium-family browser through `playwright-core` plus an operator-supplied browser executable path.
- Added `npm run release:manifest-from-godot-export` to convert Godot export evidence plus a settlement package into a release export manifest draft, while requiring passed Godot Web smoke evidence for Web artifacts, blocking current unsigned/non-iOS evidence, and becoming ready only when all six targets are marked signed.
- Added `npm run release:signed-artifacts-from-manifest` to generate signed-artifact evidence from a release manifest plus explicit operator signature metadata, deriving platform artifact hashes from the manifest and refusing hash drift instead of relying on hand-written evidence JSON.
- Added `npm run release:signed-artifact-evidence` so post-signing platform artifact evidence can be validated and optionally bound back to release-manifest artifact hashes before public verification instructions are generated.
- Added `npm run release:godot-platform-promotion` to prove Godot export, Web smoke, optional Web browser-smoke, release manifest, signed-artifact evidence, and public verification bundle reports are mutually consistent before external platform-review handoff.
- Added `npm run release:godot-promotion-pipeline` to run the manifest, signed-artifact evidence generation, signed-artifact validation/binding, public verification bundle, optional browser-smoke generation or binding, and platform-promotion evidence stages as one operator command once external signature metadata exists.
- Expanded Vitest coverage to 208 tests for successful production-scene export binding, standalone exported-runtime drift reporting, exported-helper source-drift blocking, primary artifact byte-size validation, release-manifest bridging from Godot export evidence, Web smoke binding into the release manifest bridge, signed-artifact evidence generation and CLI binding, Godot platform promotion evidence and pipeline orchestration with generated or supplied browser-smoke evidence, local browser-smoke execution plumbing, pre-export smoke binding, failed-smoke export blocking, complete Web bundle hashing, missing-bundle-file export failure, failed Web loader static smoke, local Web HTTP smoke, incomplete export-report blocking, and missing COOP/COEP header failure.

## 2026-06-05 - Phase 21 Integrated Godot Gameplay Flow
- Hardened Phase 21 Godot indexer HTTP response validation so failed `HTTPRequest` transport results block client read completion even when the HTTP body shape is otherwise parseable.
- Added `apps/godot-client/project/src/adapters/Phase21IndexerHttpClient.gd`, a Godot `HTTPRequest` runtime wrapper for safe Phase 21 indexer read plans that executes only prevalidated non-credentialed request specs, validates completed responses through the existing non-canonical adapter, and blocks before network or canonical effects when the plan is unsafe.
- Extended the Phase 21 Godot indexer adapter from request/response evidence into executable-safe HTTP POST request planning for Phase 08 canon sync plus Phase 21 settlement, economy, and title reads; local endpoints produce request specs for Godot `HTTPRequest`, while credentialed URLs and non-local plaintext deployed endpoints are blocked without exposing executable secrets.
- Added `apps/godot-client/project/src/adapters/Phase21IndexerApiAdapter.gd` so the integrated Godot client flow prepares Phase 08 canon sync plus Phase 21 settlement, economy, and title read requests through a non-canonical indexer adapter, validates HTTP-style mirror response status/JSON/authority, redacts credentialed endpoint URLs, and keeps deployed indexer proof external.
- Added executable production-scene contrast validation to the Phase 21 Godot content manifest path: the scene now computes deterministic WCAG-style contrast evidence for text, accent, danger, and success theme pairs, fails local manifest validation when declared colors fall below the required ratio, and uses an adjusted production success color that passes the stricter check.
- Added deterministic production-scene focus-link validation so the Godot manifest application now proves `focus_next`, `focus_previous`, and vertical neighbor paths resolve to the intended interactive controls instead of only counting focusable nodes.
- Wired integrated-scene production buttons to real Godot `pressed` signals for navigation, section actions, and high-risk confirm/cancel flows, with deterministic action-binding evidence and runner coverage that emits button signals.
- Added production control-state synchronization for the integrated Godot scene, including active navigation toggle state, review-bound section action tooltips, high-risk control tooltips, and deterministic state evidence.
- Added scaled-text rendered layout coverage for the integrated Godot scene so the manifest's scalable-text claim is exercised at 1.3x text scale across mobile, desktop, and web profiles.
- Added high-contrast theme validation for the integrated Godot scene so the manifest's high-contrast support claim is exercised through deterministic contrast evidence and a derived high-contrast token set.
- Added `CLIENT_GODOT_ENGINE_POLISH_SUBROADMAP_PHASE21_20260605.md` with a numbered coding ladder for the requested client/Godot polishing lane.
- Added `apps/godot-client/project/src/runtime/phase21_gameplay_flow_view_20260605.gd`, an integrated local controller that composes the Phase 10 combat view, Phase 11 progression view, Phase 12 world map view, and Phase 15 settlement pipeline client.
- Expanded the Godot scaffold runner from 28 to 31 checks to prove a deterministic combat -> RPG progression -> world handoff -> settlement candidate flow, including stable flow hashes, client non-canonical authority boundaries, non-canonical indexer-readiness request/response evidence, UI/accessibility smoke metadata, mobile/desktop/web viewport smoke profiles, and bootstrap/export-route smoke.
- Added deterministic negative-flow validation for reordered combat commands, tampered progression payloads, unsafe settlement-authority requests, and mismatched world handoffs; each case is rejected locally without granting canonical or settlement authority.
- Added high-risk confirmation UX evidence in the integrated scene for lootable arena, hostile-zone PvP, bounty pursuit, and hardcore sessions, including named confirm/cancel controls, localization keys, warning payloads, blocking-before-confirmation behavior, and non-settlement authority boundaries.
- Added production-navigation evidence in the integrated scene for world, combat, progression, settlement, and variant sections, including named navigation controls, localization keys, deterministic navigation hashes, focus order, and non-canonical authority boundaries.
- Added stateful production workflow evidence for navigating to and triggering world/combat/progression/settlement/variant section actions, including invalid-route rejection, deterministic workflow hashes, review-bound action semantics, and non-canonical authority boundaries.
- Added a deterministic `en_US` localization catalog for the integrated gameplay scene so visible title/navigation/action/high-risk text resolves from a tested display catalog instead of key-only labels, with missing/empty required keys failing the Godot runner.
- Added a four-case integrated runtime fixture matrix covering lootable level gain, hostile-zone progression hold, bounty review, and hardcore death review-hold flows through combat, progression preview, world handoff, settlement recommendation, high-risk confirmation, and settlement-variant review boundaries.
- Added scrollable production scene-state evidence with named world/combat/progression/settlement/variant section labels and action buttons, deterministic section hashes, section/action localization keys, and client non-application boundaries.
- Added local settlement-variant handoff evidence for corpse/ghost, land/storage, shop/title, and vehicle/title categories, including deterministic handoff hashes, validator/indexer review requirements, on-chain confirmation requirements, and client non-application boundaries.
- Added rendered layout smoke evidence for mobile, desktop, and web profiles covering key integrated scene controls, scrollable production section controls, text fit, overlap prevention, touch targets, viewport bounds, deterministic layout hashes, and non-canonical authority boundaries.
- Expanded platform/layout smoke to cover portrait mobile, landscape mobile, desktop, and web profiles with safe-area padding, input-mode expectations, compact landscape scrolling, deterministic per-profile hashes, and boot/export route platform-matrix evidence.
- Added a Phase 21 integrated gameplay scene content manifest and local production panel asset, with runtime and boot/export smoke validation for manifest schema, non-canonical authority, required sections/controls, accessibility tokens, asset existence, and deterministic manifest hashes.
- Applied the Phase 21 scene content manifest to the live integrated Godot controls, including production theme colors, manifest-derived minimum touch targets, explicit keyboard/controller focus chain wiring, and deterministic application-hash evidence in the Godot runner.
- Mounted the integrated Phase 21 gameplay flow into the bootstrap main scene and added boot-route/export-smoke evidence that detects the bootstrap route, all-resources export packaging, flow hash, production-navigation hash, production-scene hash, settlement-variant matrix hash, scrollable mobile/desktop/web layout readiness, and authority boundaries.
- This reduces the broader gameplay-scene integration, deterministic runtime-flow, production-navigation, production-section scene state, high-risk confirmation, settlement-variant handoff, client/indexer read-adapter handoff, rendered layout, boot-route, and platform-smoke gaps locally. Signed/platform-approved exports, final art/content assets, deployed validator/indexer proof, and production approvals remain incomplete.

## 2026-06-04 - Phase 21 Mock RPC Fixture Logs
- Extended `tools/indexer/phase21_mock_base_sepolia_rpc_server_20260604.ts` so the local Base Sepolia mock RPC can load `MOCK_BASE_SEPOLIA_LOGS_PATH` fixture logs and answer `eth_getLogs` with address, block-range, and topic filtering.
- Extended `npm run indexer:container-package` with `--compose-mock-rpc-logs <logs.json>` so generated Docker Compose rehearsals can mount deterministic mock-RPC logs into the sidecar.
- Extended `npm run indexer:compose-smoke` with optional expected settlement/economy mirror assertions so fixture-fed rehearsals can prove the API returns ingested settlement/economy rows, not only route reachability.
- Expanded Vitest coverage to keep the fixture path non-canonical and prove real-shaped `SettlementRecorded`/`EconomyBalanceChanged` logs filter through the JSON-RPC boundary; also verified the generated compose package locally with non-empty fixture logs, expected settlement/economy API mirror checks, health/API probes, and teardown. This remains local fixture rehearsal, not live-chain log, hosted deployment, production database, or deployed monitoring evidence.

## 2026-06-04 - Phase 21 Indexer Compose Smoke CLI
- Added `npm run indexer:compose-smoke` to execute a generated Docker Compose indexer rehearsal end to end: `config --quiet`, `up --build -d`, container state polling, startup-smoke log verification, optional `--health-url` HTTP health endpoint proof, optional `--api-base-url` route proof, and automatic `down -v` teardown.
- The command writes a redacted non-canonical report, supports `--keep-running` for operator diagnostics, accepts structured health endpoint 503/not-ready responses as local API reachability evidence, and can prove Phase 08 canon sync plus Phase 21 settlement/economy/title and Phase 13 governance read routes return expected non-canonical bodies.
- Expanded Vitest coverage to 184 tests and verified the command against the local mock-RPC/Postgres compose stack with health endpoint and API route proof; this is local rehearsal evidence, not hosted deployment, live Base Sepolia log, production database, or deployed monitoring evidence.

## 2026-06-04 - Phase 21 Indexer Container Package
- Added `deploy/indexer/Dockerfile`, `.dockerignore`, and `npm run indexer:container-package` for packaging the supervised Phase 08/21 indexer/API runtime as a container.
- The command consumes the Base Sepolia indexer handoff, validates the Dockerfile and runtime env, writes a deployable env-file only with unredacted operator RPC/database inputs, and can emit a Docker Compose rehearsal file with local Postgres plus a local empty-log Base Sepolia mock RPC when `--compose-postgres --compose-mock-rpc` are set.
- Added `tools/indexer/phase21_mock_base_sepolia_rpc_server_20260604.ts` and `npm run start:mock-base-sepolia-rpc` so container startup smoke can be rehearsed locally without external RPC credentials; this is local rehearsal plumbing, not live chain evidence.
- Expanded Vitest coverage to 181 tests for ready container package generation, mock RPC behavior, and blocked non-deployable inputs while keeping hosted deployment, production database, and monitoring evidence external.

## 2026-06-04 - Phase 21 Indexer Rebuild Script CLI
- Added `npm run indexer:rebuild-script` to turn the Base Sepolia indexer handoff into a runnable PowerShell recovery script for settlement/economy and title mirror rebuilds.
- The command derives registry addresses and deployment start blocks from handoff evidence, accepts an explicit `--to-block` or derives a finalized target block from RPC head minus confirmation depth, blocks redacted RPC/database inputs, and emits a secret-redacted report.
- Expanded Vitest coverage to 178 tests for successful script generation, RPC-derived delayed-log-safe target blocks, and blocked non-executable handoff inputs.

## 2026-06-04 - Phase 21 Settlement Rebuild From Chain CLI
- Added `npm run indexer:settlement-rebuild` to replay SettlementRegistry logs over JSON-RPC for a requested block range and persist settlement/economy mirror rows through the existing Postgres writer.
- The command blocks on incomplete RPC/database/settlement-registry/range configuration before opening Postgres, redacts RPC/database endpoints, and preserves the rebuildable non-canonical indexer authority boundary.
- Expanded Vitest coverage to 175 tests for successful settlement/economy replay persistence and early blocking before RPC/database work.

## 2026-06-04 - Phase 21 Title Rebuild From Chain CLI
- Added `npm run indexer:title-rebuild` to replay TitleRegistry logs over JSON-RPC for a requested block range and persist refreshed title mirror rows through the existing Postgres writer.
- The command blocks on incomplete RPC/database/title-registry/range configuration before opening Postgres, redacts RPC/database endpoints, and preserves the rebuildable non-canonical indexer authority boundary.
- Expanded Vitest coverage to 173 tests for successful title replay/persistence and early blocking before RPC/database work.

## 2026-06-04 - Phase 21 Title-Aware Database Dry Run Evidence
- Extended the Phase 21 indexer database dry-run to execute a title mirror probe write after the settlement/economy probe.
- Captured current-schema Docker Postgres evidence with `phase21_title_records` included in migration validation, dry-run statement labels, backup SQL, and restore row counts.
- Kept the evidence non-canonical and local-only; it does not claim deployed production Postgres execution or external disaster-recovery approval.

## 2026-06-04 - Phase 21 Title Mirror Read Endpoints
- Added Phase 21 non-canonical title mirror read endpoints for title lookup by `titleId` and title listing by owner.
- Wired the HTTP indexer runtime and service-runtime dispatcher to serve title reads from `phase21_title_records` alongside Phase 08 canon/health and Phase 21 settlement/economy routes.
- Expanded Vitest coverage to 171 tests for title endpoint validation and runtime dispatch.

## 2026-06-04 - Phase 21 Title Registry Mirror Persistence
- Added a Phase 21 TitleRegistry event indexer that decodes title lifecycle/transfer/risk/location logs and refreshes full title state through `getTitle(titleId)` at the event block before persistence.
- Extended the Phase 21 Postgres migration and runtime with a rebuildable `phase21_title_records` mirror plus live title worker wiring alongside settlement/economy indexing.
- Expanded Vitest coverage to 170 tests for non-canonical TitleRegistry state persistence and migration-table coverage.

## 2026-06-04 - Phase 21 Supervised Indexer Start
- Replaced `start:indexer` with a Phase 21 start supervisor that runs startup smoke probes before launching the Phase 08/21 HTTP runtime.
- Kept the raw HTTP runtime available as `start:indexer:http` for diagnostics while the normal start path now blocks before server launch on RPC/database/runtime failures.
- Expanded Vitest coverage to 169 tests for supervised start success and smoke-failure blocking before server startup.

## 2026-06-04 - Phase 21 Indexer Startup Smoke CLI
- Added `npm run indexer:startup-smoke` to validate the exact indexer runtime environment before launching `start:indexer`.
- The command probes JSON-RPC `eth_chainId`/`eth_blockNumber`, runs a Postgres `SELECT 1`, redacts RPC/database endpoints, and blocks or fails on runtime config, chain ID, RPC, or database problems.
- Expanded Vitest coverage to 167 tests for passing startup probes and RPC chain-ID mismatch failure.

## 2026-06-04 - Phase 21 Indexer Runtime Env CLI
- Added `npm run indexer:runtime-env` to turn a ready Base Sepolia indexer handoff plus real operator RPC/database inputs into a PowerShell environment script for `start:indexer`.
- The command validates the resulting Phase 08/21 runtime env, blocks redacted connection strings before writing a startup script, and keeps reports redacted/non-canonical.
- Expanded Vitest coverage to 165 tests for runtime-env script generation and blocked redacted database input.

## 2026-06-04 - Phase 21 Settlement Service Runtime Wiring
- Wired `Phase08IndexerServiceRuntime` to mount and dispatch the Phase 21 settlement sync and economy balance endpoints in addition to Phase 08 canon sync and health.
- Added service-runtime coverage proving settlement/economy requests flow through the deployable runtime dispatcher while preserving non-canonical indexer/API authority.
- This reduces the local live indexer/API wiring gap without claiming hosted service, production database, or live monitor evidence.

## 2026-06-04 - Phase 21 Settlement Package CLI
- Added `npm run settlement:package` to generate deterministic Phase 21 on-chain settlement packages from JSON input artifacts.
- The command writes package JSON plus an optional redacted report, blocks malformed package inputs before validation/broadcast, and preserves the non-canonical/not-broadcast authority boundary.
- Expanded Vitest coverage to 163 tests for package generation and blocked package input reporting.

## 2026-06-04 - Phase 21 Settlement Execute CLI
- Added `npm run settlement:execute` to orchestrate settlement validation, `cast` broadcast, delayed confirmation polling, and optional Postgres persistence from one operator command.
- The command retries settlement confirmation for delayed Base Sepolia receipt/log availability, redacts private-key arguments, and preserves the boundary that validator decisions and indexer persistence are non-canonical while on-chain `recordSettlement` confirmation is the settlement finality source.
- Expanded Vitest coverage to 161 tests for delayed confirmation polling and pre-broadcast validation blocking.

## 2026-06-04 - Phase 21 Docker Postgres Dry Run And Restore Evidence
- Hardened Phase 08 and Phase 21 Postgres migration checksum guards so fresh databases skip drift checks until the migration journal table exists, while existing journals still reject checksum drift before migration execution.
- Hardened `indexer:restore-drill` for real `pg_dump --inserts` artifacts by stripping psql-only meta-command lines, schema-qualifying verification row-count queries after dump replay, and requiring Phase 21 settlement/economy tables in restore verification.
- Captured Docker Postgres evidence under `production-evidence/phase21/20260604/`: combined Phase 08/21 database dry-run passed, insert-form backup SQL was generated, and isolated restore drill passed with all Phase 08/21 tables present and counted.
- Expanded Vitest coverage to 159 tests for migration ordering, restore dump sanitation, and Phase 21 restore-table requirements while keeping deployed production database/DR approval external.

## 2026-06-04 - Phase 21 Base Sepolia Deployment Evidence
- Executed the guarded Base Sepolia registry deployment at block `42410070` and captured deployment/source/post-deploy evidence under `production-evidence/phase21/20260604/`.
- Verified all five deployed contracts on Base Sepolia and passed JSON-RPC post-deploy bytecode/authority checks for the registry set.
- Hardened `contracts:deploy-base-sepolia` to recover deployment block/transaction evidence from Foundry `run-latest.json` broadcast artifacts when Forge stdout omits explicit block/tx fields, expanding Vitest coverage to 158 tests.
- Hardened `contracts:indexer-handoff` with configurable log-lookback derivation and captured Base Sepolia indexer runtime handoff evidence using deployment start block `42410046`.

## 2026-06-03 - Phase 21 Base Sepolia Deploy CLI
- Added `npm run contracts:deploy-base-sepolia` to execute the guarded Base Sepolia Foundry deployment script when RPC/deployer credentials are supplied.
- The command blocks before Forge when RPC or deployer key inputs are missing, redacts RPC/key material, parses deployment addresses plus block/transaction evidence, and writes the existing deployment artifact shape for source verification and post-deploy checks.
- Expanded Vitest coverage to 157 tests for pre-broadcast blocking and deployment-artifact persistence from broadcast output.

## 2026-06-01 - Phase 21 Contract Gas Review Package CLI
- Added `npm run contracts:gas-review-package` to package the current Foundry gas snapshot, Phase 21 gas budget manifest, and optional formal gas-review evidence into a deterministic operator report.
- The report includes scaffold budget measurements, headroom summaries, formal-review readiness blockers, and non-canonical warnings without claiming audit, reviewer, or mainnet approval.
- Expanded Vitest coverage to 155 tests for packaging incomplete evidence, complete evidence persistence, and gas measurement summaries.

## 2026-06-01 - Phase 21 iOS Export Credential Boundary
- Extended `npm run release:godot-export` with `--ios-team-id`, `--ios-provisioning-profile-uuid`, and `--ios-codesign-identity` plus environment fallbacks for Apple/Godot iOS signing metadata.
- iOS export execution now blocks before invoking Godot when the Apple Team ID is absent, and temporarily patches/restores the local export preset when credentials are supplied without committing signing metadata.
- Expanded Vitest coverage to 153 tests for missing-Team-ID blocking, temporary iOS preset patching/restoration, and secret-safe export reports.

## 2026-06-01 - Phase 21 Settlement Validator Monitor Probe
- Extended `npm run indexer:monitor` with optional `--settlement-validator-base-url` / `SETTLEMENT_VALIDATOR_BASE_URL` support so one operator report can probe indexer health/sync plus hosted settlement-validator health.
- Monitor reports now redact the validator URL, preserve the prebroadcast non-canonical validator boundary, and fail when a configured hosted validator is not ready or lacks policy.
- Expanded Vitest coverage to 151 tests for validator health monitoring, unhealthy-validator failure, and secret-safe persisted monitor reports.

## 2026-06-01 - Phase 21 Validator Risk Policy Wiring
- Wired Phase 15 account/device/session risk-policy decisions into the Phase 21 settlement validator service, CLI, and hosted HTTP boundary.
- Settlement validation now binds risk decisions to the settlement session, rejects authority violations, propagates risk-policy blockers, and quarantines high-risk or missing-risk-decision packages when policy requires that evidence.
- Expanded Vitest coverage to 150 tests for CLI risk-decision input and hosted quarantine responses without granting client or validator canonical authority.

## 2026-05-31 - Phase 21 Public Verification Bundle CLI
- Added `npm run release:verification-bundle` to turn complete signed-artifact evidence into deterministic public verification instructions plus a hashable operator report.
- The command validates required signed artifacts through the existing Phase 21 evidence model, writes verification instructions, and keeps actual publication, hosting, and release approval external.
- Expanded Vitest coverage to 145 tests for verification-bundle generation, instruction hashing, CLI persistence, and pre-read blocking.

## 2026-05-31 - Phase 21 Canon Package Signing CLI
- Added `npm run release:sign-canon-package` to verify the Phase 06 canon package hash declared by its manifest, sign the verified package/manifest binding with external Ed25519 key files, and verify the signature before reporting success.
- The command refuses missing paths, hash mismatches, invalid signature paths, and unsafe output before producing signature evidence; reports redact key paths and keep canon approval external.
- Expanded Vitest coverage to 143 tests for CLI signing, detached signature persistence, pre-read blocking, and key-material-safe output.

## 2026-05-31 - Phase 21 Release Manifest Signing CLI
- Added `npm run release:sign-manifest` to sign a ready Phase 21 release export manifest with external Ed25519 key files and verify the signature before reporting success.
- The command refuses incomplete manifests or missing key/output paths, writes optional detached signature output, redacts key paths, and keeps signing evidence separate from release approval.
- Expanded Vitest coverage to 141 tests for CLI signing, verification, signature-file persistence, pre-read blocking, and key-material-safe output.

## 2026-05-31 - Phase 21 Godot Export Execution CLI
- Added `npm run release:godot-export` to execute committed Godot dev/unsigned export presets, hash produced artifacts, and persist an export execution report.
- The command blocks on unsafe export readiness, records Godot command plans, separates executed artifact evidence from signing/notarization/platform-review blockers, and keeps the report non-canonical.
- Expanded Vitest coverage to 139 tests for export command execution, artifact hashing, readiness blocking, CLI persistence, and unsigned production-boundary reporting.

## 2026-05-31 - Phase 21 Postgres Restore Drill CLI
- Added `npm run indexer:restore-drill` to execute an indexer PostgreSQL backup SQL file against a configured restore database target and verify required Phase 08 tables plus row counts.
- The command blocks before database execution when restore URL or backup SQL is missing, redacts restore database URLs, and warns that the target must be an isolated restore database.
- Expanded Vitest coverage to 136 tests for restore execution reporting, pre-connection blocking, CLI persistence, and secret-safe output.

## 2026-05-31 - Phase 21 Indexer Monitor CLI
- Added `npm run indexer:monitor` to probe deployed/local indexer health, Phase 08 canon sync, and Phase 21 settlement sync endpoints from one operator command.
- The command measures latency, routes existing health/query telemetry through the alert router, redacts target URLs, and keeps the monitor non-canonical.
- Expanded Vitest coverage to 133 tests for successful endpoint monitoring, missing target blocking, CLI report persistence, alert routing, and secret-safe output.

## 2026-05-31 - Phase 21 Indexer Database Dry Run CLI
- Added `npm run indexer:database-dry-run` to run the Phase 08 canon-record and Phase 21 settlement/economy PostgreSQL migration plus probe-write dry runs through one operator command.
- The command uses the real Postgres transaction runner when `DATABASE_URL` or `PHASE08_INDEXER_DATABASE_URL` is configured, requires backup evidence via flag/env, redacts database URLs in reports, and preserves the non-canonical indexer mirror boundary.
- Expanded Vitest coverage to 130 tests for combined dry-run success, pre-transaction operational blocking, CLI output persistence, runner cleanup, and secret-safe reporting.

## 2026-05-31 - Phase 21 Base Sepolia Indexer Handoff
- Added `npm run contracts:indexer-handoff` to derive Phase 08/21 indexer runtime environment from a ready Base Sepolia deployment artifact.
- The handoff uses deployment block evidence as the runtime start block, wires deployed registry addresses plus `PHASE21_SETTLEMENT_REGISTRY_ADDRESSES`, validates through the existing runtime config evaluator, and redacts RPC/database URLs.
- Expanded Vitest coverage to 127 tests for ready handoff generation, blocker reporting, environment fallbacks, and secret-safe persisted output.

## 2026-05-31 - Phase 21 Base Sepolia Source Verification CLI
- Added `npm run contracts:verify-source` to execute the deployment artifact's `forge verify-contract` plan from `chain/contracts`.
- The CLI ABI-encodes constructor addresses, redacts explorer API keys, supports plan-only output, and blocks before `forge` when deployment artifacts or verifier credentials are missing.
- Expanded Vitest coverage to 124 tests for verification command execution, constructor encoding, missing-evidence blocking, plan-only output, CLI persistence, and API-key redaction.

## 2026-05-31 - Phase 21 Base Sepolia Post-Deploy Check
- Added `npm run contracts:post-deploy-check` to probe a Base Sepolia deployment artifact over JSON-RPC with redacted `cast` command plans.
- The check verifies observed chain ID, deployed bytecode, governance/guardian wiring, unpaused bootstrap state, and `TitleRegistry` settlement-operator wiring without claiming source verification or audit evidence.
- Expanded Vitest coverage to 120 tests for successful post-deploy observation, pre-RPC blocking, mismatch reporting, CLI output, and RPC secret redaction.

## 2026-05-31 - Phase 21 Base Sepolia Deployment Artifact
- Added `npm run contracts:deployment-artifact` to convert guarded Base Sepolia registry deployment outputs into a redacted deployment artifact.
- The artifact captures registry addresses, chain evidence, release-manifest settlement/title addresses, and forge source-verification command plans without storing API keys.
- Expanded Vitest coverage to 116 tests for address capture, blocker handling, release-manifest address handoff, and redacted verification output.

## 2026-05-31 - Phase 21 Settlement Database Dry Run
- Added Phase 21 settlement PostgreSQL migration validation, checksum-journaled execution, and a database dry-run harness over migration plus probe settlement/economy writes.
- Added `phase21_settlement_schema_migrations` to the Phase 21 settlement migration and switched the HTTP runtime to execute that migration through the Phase 21-specific executor.
- Expanded Vitest coverage to 113 tests for Phase 21 settlement migration validation, journaling, dry-run writes, and pre-transaction blocking.

## 2026-05-31 - Phase 21 Settlement Live Indexer Wiring
- Wired the indexer HTTP runtime with a Phase 21 live SettlementRegistry log worker using the existing JSON-RPC event source, finalized-block polling, and Postgres retry transaction path.
- Settlement live ingestion filters `SettlementRecorded` and `EconomyBalanceChanged` topics, decodes them through the Phase 21 settlement indexer bridge, and writes rebuildable settlement/economy mirror records through `Phase21PostgresSettlementWriter`.
- Expanded Vitest coverage to 110 tests for SettlementRegistry JSON-RPC ingestion through the live event-source boundary.

## 2026-05-31 - Phase 21 Settlement Read Endpoints
- Added non-canonical Phase 21 settlement/economy read endpoints for settlement diffs and account/asset balance lookup.
- Mounted the endpoints in the existing indexer HTTP runtime, backed by the Phase 21 PostgreSQL settlement/economy tables and startup migration path.
- Expanded Vitest settlement coverage to 109 tests for read endpoint authority boundaries, diff output, balance lookup, and method validation.

## 2026-05-31 - Phase 21 Settlement Persistence CLI
- Added `npm run settlement:persist` to persist successful `settlement:confirm` artifacts into the Phase 21 PostgreSQL settlement/economy mirror with redacted database reporting.
- The CLI blocks failed confirmations, missing database URLs, and empty decoded diffs before opening Postgres, then uses the live transaction runner, retry wrapper, and `Phase21PostgresSettlementWriter` for idempotent writes.
- Expanded Vitest settlement coverage to 108 tests for persistence success, rollback on statement failure, pre-connection blocking, and database URL redaction.

## 2026-05-31 - Phase 21 Settlement, Economy, Exports, And Signing
- Added `SettlementRegistry` for validator/governance-recorded settlements, duplicate session blocking, economy balance deltas, final-balance root verification, and compact replay/result/evidence hashes.
- Wired `TitleRegistry` settlement-operator transfers for validated at-risk title movement and deployed the settlement registry in the local/Base Sepolia deployment bundle.
- Added deterministic TypeScript settlement packages, final-balance exports, release export manifests, and Ed25519 manifest signing/verification helpers; expanded Vitest to 94 tests and Foundry to 33 tests.

## 2026-05-31 - Phase 21 Settlement Indexer Bridge
- Added a non-canonical SettlementRegistry event indexer for `SettlementRecorded` and `EconomyBalanceChanged` logs.
- The local indexer mirror now decodes settlement records, final-balance roots, validator addresses, and economy balance updates into rebuildable client sync records without granting canonical authority.
- Expanded Vitest coverage to 96 tests for settlement/economy event decoding, idempotent store updates, client diffs, and orphan balance-event rejection.

## 2026-05-31 - Phase 15 Anti-Cheat Replay Enforcement
- Added a local non-canonical Phase 15 anti-cheat replay enforcer that recomputes command-log/replay hashes, checks session/ruleset/pre-state binding, command sequence, previous-hash chain, risk confirmations, allowed command types, character authorization, movement limits, and cooldowns.
- Enforcement decisions now gate replay outcomes into advisory/no-settlement, validator review, reward quarantine, or replay rejection while preserving `settlementAuthority: false`, `canonicalAuthority: false`, and `clientSettlementAllowed: false`.
- Added Vitest coverage for clean lootable-arena replay enforcement, hostile-zone impossible-movement quarantine, forged ranked replay rejection, and risk-confirmation bypass rejection; expanded Phase 15/19 validation markers for replay enforcement.

## 2026-05-28 - Phase 15 Anti-Cheat Integrity Review
- Expanded the Phase 15 network integrity monitor from a simple risk score into a non-canonical anti-cheat review package for command timing, impossible movement/action, cooldown, invalid hash, desync, disconnect, repeated kill/loot, duplicate device/session, and reward-quarantine signals.
- Added Vitest coverage for clean high-risk review and quarantined anomaly review while preserving `settlementAuthority: false`.
- Extended Phase 15 and Phase 19 validation to require the anti-cheat handoff markers from the roadmap.

## 2026-05-27 - Phase 18 Telemetry Admin Dashboard Model
- Expanded the Phase 18 telemetry admin dashboard model from impact sorting into a non-canonical local admin view with role scoping, access logging, raw-message suppression, symbol artifact coverage, and privacy request queue summaries.
- Added Vitest coverage for safe dashboard review and blocked public/raw-message/missing-symbol access paths.
- Extended Phase 18 validation to require the local admin dashboard and privacy-triage readiness markers.

## 2026-05-27 - Phase 10 Expanded Encounter Fixture
- Added a Phase 10 encounter fixture loader and multi-unit fixture covering blockers, opposing teams, objective variants, and non-canonical reward-validation flags.
- Updated the mounted tactical combat view so basic attack forecasts reject blocked orthogonal line of sight.
- Expanded Phase 10 validation and the Godot headless phase runner from 26 to 27 checks for encounter fixture loading and line-of-sight behavior.

## 2026-05-27 - Godot Local Mod Loader Runtime
- Expanded the Phase 17 Godot local mod loader from a boolean boundary check into a data-only pack loading summary with non-canonical authority, warning, module, and proposal-export evidence.
- Added module safety checks that reject unsupported module types, invalid hashes, creator script keys, and canonical/settlement/governance authority claims.
- Expanded the Godot headless phase runner from 25 to 26 checks with local mod pack loading and unsafe creator-code rejection coverage.

## 2026-05-27 - World Settlement Handoff Evidence
- Added a Phase 21 non-canonical world/title settlement handoff helper for land deeds, home bases, locker vaults, shop purchases, vehicle/mount/ship titles, and title/NFT registry review.
- Added validation that blocks client-requested canonical settlement and requires validator evidence for economy- or ownership-sensitive handoffs.
- Expanded TypeScript coverage from 81 to 83 tests while preserving protocol-only canonical authority.

## 2026-05-27 - Phase 15 Settlement Handoff Targets
- Expanded the Phase 15 session runtime replay evidence with explicit non-canonical settlement targets for PvE, PvP, lootable arena, hostile corpse/ghost, bounty, and hardcore death/resurrection handoffs.
- Added risk workflow markers for lootable arena inventory review, corpse/ghost handoff, bounty claim review, and hardcore resurrection-window handoff.
- Expanded TypeScript coverage from 80 to 81 tests while preserving validator-review/quarantine recommendations and `settlementAuthority: false`.

## 2026-05-27 - Governance Proposal Guard Hardening
- Hardened the bootstrap governance proposal registry so inverted voting windows and zero-weight signal votes are rejected on-chain.
- Expanded Foundry lifecycle coverage for invalid proposal windows, empty manifests, and zero-weight votes.
- Deepened governance proposal invariants with adversarial invalid-window and zero-weight vote attempts while preserving randomized valid voting-window checks.
- Refreshed the deterministic scaffold gas snapshot for the updated contract guard surface.

## 2026-05-27 - Godot Visual Runtime Overlay
- Replaced the Phase 14 no-op visual debug overlay with a mounted `Control` that validates the visual manifest presentation-only boundary, required warning states, accessibility flags, and asset-pack hash shape.
- Mounted the Phase 14 visual overlay during Godot bootstrap.
- Expanded the Godot headless phase runner from 24 to 25 checks for visual manifest/runtime warning behavior while preserving non-canonical presentation authority.

## 2026-05-27 - Repository Reconciliation Hash Hardening
- Replaced executable placeholder hash output in Phase 10 command-log and Phase 11 progression-result runtime paths with deterministic SHA-256 hashes.
- Implemented deterministic Phase 09 GUI manifest hash verification and fixed the verifier so required `allows_executable_code: false` / `allows_eval: false` policy keys are not rejected by name.
- Replaced malformed dev fixture hash placeholders across combat, RPG, visual, and world fixtures with `sha256:<64 hex>` values, and tightened Phase 10/11/12/14 validation around content-addressed hashes.
- Corrected active source-of-truth/gap-log references for missing archive and stale Godot runner paths.

## 2026-05-27 - Godot Creator Proposal View
- Added a mounted Phase 17 creator proposal `Control` for local content-pack readiness, non-canonical boundary checks, validation-report review, and Phase 13 proposal preview packaging.
- Mounted the creator proposal view during Godot bootstrap.
- Expanded the Godot headless phase runner from 23 to 24 checks for local/non-canonical editor boundaries and proposal-preview behavior.

## 2026-05-27 - Phase 15 Session Runtime
- Added a Phase 15 session runtime for reconnect grace handling, command resume cursors, risk-confirmation enforcement, replay evidence assembly, desync quarantine, and validator-review settlement recommendations.
- Added TypeScript coverage for lootable-arena reconnect/resume behavior and hardcore-zone expired reconnect/desync quarantine.
- Expanded Vitest scaffold coverage from 78 to 80 tests while preserving non-canonical session authority.

## 2026-05-27 - Starter Class Tree
- Expanded the local dev canon seed package from the initial Engineer/Warrior placeholder to the starter class tree: Warrior, Engineer, Medic/Healer, Scout, Commander, Trader/Craftsman, Medium/Psychic, and Witch/Warlock.
- Updated the Phase 06 manifest package hash and validation coverage so the starter roster is checked by local validation.
- Updated the Phase 11 progression spec to distinguish current starter classes from future expansion examples.

## 2026-05-27 - Godot RPG Progression View
- Added a mounted Phase 11 progression `Control` that binds a Phase 10-style source result hash into XP, level, skill, quest, reputation, stat, inventory-risk, and result-package previews.
- Mounted the progression view during Godot bootstrap.
- Expanded the Godot headless phase runner from 22 to 23 checks for validation-bound RPG progression scene behavior.

## 2026-05-27 - Godot World Map View
- Added a mounted Phase 12 world map `Control` that loads region manifests, renders chunk/tile grids, projects minimap summaries, previews travel warnings, and exposes validation-bound encounter anchors.
- Mounted the world map view during Godot bootstrap.
- Expanded the Godot headless phase runner from 21 to 22 checks for region/chunk/world scene behavior.

## 2026-05-27 - Godot Tactical Combat View
- Added a mounted Phase 10 tactical combat `Control` with square-grid board rendering, unit selection, legal movement, attack forecast/application, command recording, and unvalidated result-summary output.
- Mounted the combat view during Godot bootstrap.
- Expanded the Godot headless phase runner from 20 to 21 checks for gameplay scene behavior.

## 2026-05-26 - Godot GUI Warning Overlay
- Replaced the Phase 09 print-only GUI update placeholder with a mounted Godot `Control` that renders warning/update/offline/repair state labels and action buttons.
- Added runtime state handling for stale client, update required, repair required, unavailable package, high-consequence warnings, and offline limited mode.
- Expanded the Godot headless phase runner from 19 to 20 checks for GUI overlay state behavior.

## 2026-05-26 - Content-Addressed Package Fetching
- Added a Phase 08 content-addressed package fetcher for local CAS, file, HTTP(S), IPFS gateway, Arweave gateway, and S3-compatible HTTP package sources.
- Enforced SHA-256 verification before package bytes or JSON are returned, with mirror fallback and tampered package rejection.
- Expanded TypeScript scaffold coverage from 76 to 78 tests for package fetch/hash behavior.

## 2026-05-26 - Runnable Indexer API Service
- Added a real Phase 08 Indexer/API HTTP startup process that applies the PostgreSQL migration, loads the verified-record read model, and serves health plus verified-canon sync routes from runtime environment.
- Added a live indexer worker that polls finalized RPC block ranges, ingests canon registry logs, writes verified records/cursors to PostgreSQL, and resumes from the stored cursor or deployment start block.
- Added `npm run start:indexer` and the `pg` runtime dependency so deployment hosts can start the service directly.
- Updated the operations runbook and Phase 21 gaps tracker to mark Indexer/API service startup and live ingestion as directly implemented while keeping live credentials, hosted deployment, monitoring, DR restore, and approvals open.

## 2026-05-26 - Signed Artifact Evidence Gate
- Added a non-canonical Phase 21 signed-artifact evidence readiness gate for Android, iOS, Windows, macOS, Linux, Web, release-manifest, and canon-package signatures.
- Added `npm run test:signed-artifacts` and wired it into the Phase 20 CI production-signing stage, Phase 20 validation script, and CI/CD evidence checker.
- Expanded TypeScript scaffold coverage from 72 to 74 tests while keeping actual generated signatures, signing credentials, notarization, public verification publication, and release approvals blocked.
- Pushed and verified remote GitHub Actions run `26443695739` passed on commit `487abc86e6b5237fc72f33fb50f552a21d9c903d` with the signed-artifact evidence gate.

## 2026-05-22 - Implementation Patch 01 Baseline
- Initialized the Phase 21 bundle as a Git repository.
- Added root dependency baseline files for Python validation and TypeScript tooling.
- Added Godot and Foundry setup notes.
- Updated the root README to point at current Phase 21 implementation status.
- Restored missing Phase 11 RPG scaffold files required by validation.
- Restored the Phase 16 host node manifest type required by TypeScript compilation.
- Verified Phase 09-13 and Phase 19-21 Python validations pass locally.
- Verified `npm install`, `npm run typecheck`, and `npm test` are runnable locally.
- Confirmed deployment remains blocked pending Godot, Foundry, real tests, audits, and release gates.

## 2026-05-22 - Local Tooling Install
- Installed Foundry 1.7.1 and exposed `forge`, `cast`, `anvil`, and `chisel` on PATH.
- Installed Godot 4.6.3 via Winget and exposed `godot` and `godot_console` on PATH.
- Reran `forge build`; it now reaches project compile failures instead of failing on missing tooling.
- Reran Godot headless project load; it now reaches project scaffold load/parse errors instead of failing on missing tooling.

## 2026-05-22 - Phase 20 Local Build Catch-Up
- Added missing Godot bootstrap/autoload scaffold scripts and verified Godot headless boot.
- Installed `forge-std`, fixed Solidity compile blockers, enabled Foundry `via_ir`, and verified `forge build`.
- Added initial Foundry registry/governance scaffold tests.
- Restored Phase 15 networking schemas, fixtures, runtime scaffolds, and TypeScript service scaffolds.
- Recreated Phase 14-18 validation scripts from their validation reports and source docs.
- Added a Phase 18 telemetry fixture.
- Added Vitest scaffold tests for governance proposal validation, session evidence, relay ordering, and telemetry redaction.
- Added `npm run release:local` to run phase validations, typecheck, TypeScript tests, Foundry build/tests, and Godot headless bootstrap.

## 2026-05-22 - Phase 14-18 Validation Restoration
- Restored missing Phase 16 host manifest/checkpoint schemas and dev fixtures.
- Restored missing Phase 17 editor content-pack and content-validation-report schemas and dev fixtures.
- Restored the missing Phase 18 telemetry report schema.
- Tightened Phase 14-18 validation scripts to assert presentation-only visuals, evidence-only networking/hosting, non-canonical mod content, and privacy-safe telemetry boundaries.
- Added a standard-library JSON Schema validation helper and wired Phase 14-18 dev fixtures through it.
- Updated Phase 14-18 validation reports to reflect the restored validation coverage.

## 2026-05-22 - Phase 19 Testing Gate Restoration
- Restored missing `tools/testing` Phase 19 security-gate and test-registry helpers referenced by the Phase 20 source review.
- Restored missing `engine/testing-runtime` Phase 19 determinism, performance, and security-event scaffolds referenced by the Phase 20 source review.
- Tightened Phase 19 validation to check abuse-case controls, untrusted actors, high-risk outcomes, and testing authority boundaries.
- Expanded Vitest scaffold coverage to include Phase 19 security/test registry helpers.

## 2026-05-22 - Phase 20 Release Gate Tightening
- Updated Phase 20 CI scaffold to run local Phase 06-21 Python validation plus TypeScript typecheck/tests.
- Tightened Phase 20 validation to check CI commands, release-gate blocker mapping, release manifest fields, and evidence-only release authority.
- Expanded Vitest scaffold coverage to include Phase 20 release-gate blocker behavior.

## 2026-05-22 - Early Phase Validation Restoration
- Restored Phase 06, Phase 07, and Phase 08 Python validation scripts from their validation reports.
- Restored Phase 07 corrected roadmap/gaps/changelog inputs referenced by the Phase 08 roadmap.
- Added a compatibility `PHASE_10_ROADMAP.md` pointer to the authoritative versioned Phase 10 roadmap.
- Expanded `npm run release:local` to validate Phase 06-21 before typecheck/tests/builds.

## 2026-05-22 - Godot Scaffold Test Harness
- Added a headless Godot scaffold test runner covering deterministic clock behavior, cache/canon authority boundaries, input command sequencing, and runtime authority limits.
- Added `npm run test:godot:phase` and wired it into `npm run release:local`.
- Updated Godot client setup notes to remove stale missing-script warnings.

## 2026-05-23 - Phase 08 Indexer Sync Harness
- Added a fixture-backed Phase 08 chain event source, in-memory verified record store, and indexer sync harness.
- Added Vitest coverage for event ingestion through persistence into client sync while preserving non-canonical indexer authority.
- Updated the Phase 21 gaps tracker to mark TypeScript service wiring as partially reduced, with live RPC, durable persistence, and deployment still open.

## 2026-05-23 - Foundry Lifecycle Coverage
- Added expanded registry lifecycle tests for governance transfer, guardian pause authority, paused-write boundaries, canon status/supersession, duplicate/empty-manifest reverts, typed definitions, title transfer/risk/location rules, proposal vote guards, and deterministic record-id fuzzing.
- Increased local Foundry coverage from 3 to 13 scaffold tests.
- Updated the Phase 21 gaps tracker to mark contract validation as partially reduced while keeping gas review, deployment scripts, deeper invariants, access-control review, and audit as production blockers.

## 2026-05-23 - Contract Deployment Dry Run
- Replaced the placeholder-only Phase 07 deployment script path with guarded shared deployment helpers plus local and Base Sepolia script entrypoints.
- Added Foundry deployment-script tests for registry authority wiring and zero-address rejection.
- Added `npm run deploy:contracts:dry-run` and wired the non-broadcast local deployment dry run into `npm run release:local`.
- Increased local Foundry coverage from 13 to 16 scaffold tests.

## 2026-05-23 - Contract Gas Snapshot Gate
- Added a deterministic `.gas-snapshot` baseline for non-fuzz Foundry scaffold tests.
- Added `npm run test:contracts:gas` and wired it into `npm run release:local`.
- Documented the gas baseline scope and remaining formal gas-review blockers.

## 2026-05-23 - Phase 08 Durable Recovery Harness
- Added a filesystem-backed Phase 08 verified record store for local durable recovery checks.
- Added a file-backed indexer sync harness that can reload persisted cursor and record state after restart.
- Expanded Vitest coverage from 8 to 9 scaffold tests with durable indexer recovery assertions.
- Updated the Phase 21 gaps tracker to mark durable TypeScript/indexer recovery as partially reduced while keeping live RPC, production database migrations, reorg handling, deployment, and observability open.

## 2026-05-23 - Phase 08 Reorg Repair Harness
- Added explicit finalized-block rewind support to the Phase 08 filesystem-backed verified record store.
- Persisted repair metadata and repaired cursor state so recovery after restart keeps forked records out of client sync.
- Expanded Vitest coverage from 9 to 10 scaffold tests with fixture reorg repair assertions.
- Updated the Phase 21 gaps tracker to mark local reorg repair as partially reduced while keeping live RPC fork detection, production database transactions, deployment, and observability open.

## 2026-05-23 - Phase 08 JSON-RPC Ingestion Boundary
- Added a Phase 08 JSON-RPC `eth_getLogs` chain event source with injectable transport and `CanonRecordRegistered` log decoding.
- Added Vitest coverage proving fake JSON-RPC logs ingest through the chain listener into the verified record store without making the indexer canonical.
- Expanded Vitest coverage from 10 to 11 scaffold tests.
- Updated the Phase 21 gaps tracker to mark live RPC adapter work as partially reduced while keeping production RPC credentials, deployed addresses, live reorg detection, production database persistence, deployment, and observability open.

## 2026-05-23 - Phase 08 JSON-RPC Reorg Detection
- Added a JSON-RPC block-anchor detector using `eth_getBlockByNumber`.
- Added Vitest coverage for detecting provider block-hash changes and returning a safe rewind target for the Phase 08 repair flow.
- Expanded Vitest coverage from 11 to 12 scaffold tests.
- Updated the Phase 21 gaps tracker to mark local live-reorg detection as partially reduced while keeping production RPC credentials, deployed monitoring, production database transactions, deployment, and observability open.

## 2026-05-23 - Phase 08 Indexer Health Observability
- Added a non-canonical Phase 08 indexer health evaluator for cursor, record, production-readiness, and JSON-RPC reorg detector signals.
- Emitted Phase 18-compatible telemetry for healthy, degraded, blocked, and repair-required indexer states.
- Expanded Vitest coverage from 12 to 14 scaffold tests.
- Updated the Phase 21 gaps tracker to mark local observability as partially reduced while keeping deployed monitoring, alert routing, production database transactions, and service deployment open.

## 2026-05-23 - Phase 08 PostgreSQL Migration Contract
- Added a Phase 08 PostgreSQL migration artifact for cursor, block-anchor, verified-record, reorg-repair, metadata, and migration-journal tables.
- Added a database readiness gate that validates the SQL contract and blocks production readiness until database URL, migration runner, and backups are configured.
- Expanded Vitest coverage from 14 to 16 scaffold tests.
- Updated the Phase 21 gaps tracker to mark production database schema readiness as partially reduced while keeping live PostgreSQL connectivity, transactional writes, secrets, and operations runbooks open.

## 2026-05-24 - Phase 08 Transactional Postgres Writer
- Added a dependency-injected Postgres transaction writer boundary for Phase 08 verified records, cursor advancement, and non-canonical metadata.
- Added parameterized upsert builders for the Phase 08 PostgreSQL migration tables.
- Expanded Vitest coverage from 16 to 18 scaffold tests with transaction success and failure assertions.
- Updated the Phase 21 gaps tracker to mark transaction-scoped persistence as partially reduced while keeping live database connectivity, migration execution, retries, secrets, backups, and operations runbooks open.

## 2026-05-24 - Phase 08 Postgres Migration Executor
- Added a Phase 08 migration executor that validates the SQL contract, executes the migration body through the transaction runner, and journals a deterministic checksum.
- Added coverage proving invalid migration SQL is rejected before any transaction opens.
- Expanded Vitest coverage from 18 to 20 scaffold tests.
- Updated the Phase 21 gaps tracker to mark migration execution as partially reduced while keeping live database client wiring, database dry runs, retries, secrets, backups, and operations runbooks open.

## 2026-05-24 - Phase 08 Live Postgres Runner
- Added a Postgres-compatible transaction runner that opens, commits, rolls back, and releases live database clients through the Phase 08 transaction interface.
- Added coverage proving verified-record writes forward parameterized SQL through the runner and rollback on statement failure.
- Expanded Vitest coverage from 20 to 22 scaffold tests.
- Updated the Phase 21 gaps tracker to mark live database client wiring as partially reduced while keeping real database dry runs, deployment packaging, retries, secrets, backups, and operations runbooks open.

## 2026-05-24 - Phase 08 Postgres Retry Policy
- Added a retrying transaction-runner wrapper for transient Postgres failures around idempotent Phase 08 upsert flows.
- Added coverage proving transient `40001` failures retry and non-transient `23505` failures do not retry.
- Expanded Vitest coverage from 22 to 24 scaffold tests.
- Updated the Phase 21 gaps tracker to mark retry/idempotency policy as partially reduced while keeping real database dry runs, deployment packaging, secrets, backups, and operations runbooks open.

## 2026-05-24 - Phase 08 Runtime Config Gate
- Added a secret-redacted runtime config gate for Phase 08 indexer RPC, database, contract address, deployment block, confirmation depth, and health-port settings.
- Added coverage proving missing service configuration blocks startup and complete dry-run config redacts URL secrets.
- Expanded Vitest coverage from 24 to 26 scaffold tests.
- Updated the Phase 21 gaps tracker to mark runtime service configuration as partially reduced while keeping real database dry runs, production RPC credentials, deployed monitoring, service hosting, secrets, backups, and operations runbooks open.

## 2026-05-24 - Phase 08 Rebuild From Chain Command
- Added a non-canonical rebuild-from-chain command over the existing Phase 08 event source, listener, and sink contracts.
- Added coverage proving fixture chain events rebuild the local indexer mirror in deterministic batches and invalid ranges fail before ingestion.
- Expanded Vitest coverage from 26 to 28 scaffold tests.
- Updated the Phase 21 gaps tracker to mark the documented rebuild command/cache rebuilding gap as partially reduced while keeping real database dry runs, production RPC credentials, deployed monitoring, service hosting, secrets, backups, and operations runbooks open.

## 2026-05-24 - Phase 08 Verified Canon Sync Endpoint
- Added a local HTTP-style verified canon sync endpoint adapter over the existing Phase 08 client sync API.
- Added coverage proving clients can read verified sync data through the non-canonical indexer endpoint and invalid endpoint requests fail before cache reads.
- Expanded Vitest coverage from 28 to 30 scaffold tests.
- Updated the Phase 21 gaps tracker to mark verified canon sync API endpoint wiring as partially reduced while keeping production service hosting, real database dry runs, production RPC credentials, deployed monitoring, secrets, backups, and operations runbooks open.

## 2026-05-24 - Phase 08 Indexer Health Endpoint
- Added a local HTTP-style indexer health endpoint adapter over the existing Phase 08 health report.
- Added coverage proving healthy reports are service-ready, blocked readiness reports map to service unavailable, and invalid methods fail before provider reads.
- Expanded Vitest coverage from 30 to 32 scaffold tests.
- Updated the Phase 21 gaps tracker to mark local deployed health-check wiring as partially reduced while keeping production service hosting, real database dry runs, production RPC credentials, alert routing, deployed dashboards, secrets, backups, and operations runbooks open.

## 2026-05-24 - Phase 08 Postgres Database Dry Run
- Added a non-canonical database dry-run harness over the Phase 08 readiness gate, migration executor, and transaction-scoped verified-record writer.
- Added coverage proving ready fixtures execute migration plus probe writes through the transaction runner and incomplete database operations block before transactions open.
- Expanded Vitest coverage from 32 to 34 scaffold tests.
- Updated the Phase 21 gaps tracker to mark local database dry-run wiring as partially reduced while keeping real production database targets, secrets, backup verification, operations runbooks, service hosting, production RPC credentials, and deployed monitoring open.

## 2026-05-24 - Phase 08 Indexer Query Latency Probe
- Added a non-canonical query-latency probe over the Phase 08 verified canon sync endpoint.
- Added coverage proving healthy sync queries emit accepted info telemetry, slow queries emit warning telemetry, and endpoint failures emit error telemetry.
- Expanded Vitest coverage from 34 to 36 scaffold tests.
- Updated the Phase 21 gaps tracker to mark indexer query-latency profiling as partially reduced while keeping deployed dashboards, alert routing, production RPC credentials, real production database targets, service hosting, secrets, backups, and operations runbooks open.

## 2026-05-24 - Phase 08 Indexer Alert Routing
- Added a non-canonical alert router for Phase 08 health and query-latency telemetry.
- Added coverage proving alerts route by severity threshold, unsafe telemetry is rejected by the privacy gate, unsupported telemetry is dropped, and missing alert configuration blocks routing.
- Expanded Vitest coverage from 36 to 38 scaffold tests.
- Updated the Phase 21 gaps tracker to mark local alert-routing wiring as partially reduced while keeping real notification integrations, deployed dashboards, production RPC credentials, real production database targets, service hosting, secrets, backups, and operations runbooks open.

## 2026-05-24 - Phase 08 Indexer Service Runtime
- Added a non-canonical service runtime boundary over the Phase 08 runtime config gate, verified canon sync endpoint, and health endpoint.
- Added coverage proving missing startup configuration blocks dispatch and ready fixture configuration routes sync/health requests without leaking URL secrets.
- Expanded Vitest coverage from 38 to 40 scaffold tests.
- Updated the Phase 21 gaps tracker to mark fixture-backed service runtime wiring as partially reduced while keeping real service hosting, production RPC credentials, real production database targets, deployed monitoring, secrets, backups, and operations runbooks open.

## 2026-05-24 - Phase 08 Indexer Operations Readiness
- Added a Phase 08 indexer operations runbook scaffold for non-canonical authority, runtime configuration, database dry runs, backup restore verification, rebuild/reorg repair, health checks, latency, alerting, and promotion blockers.
- Added a non-canonical operations-readiness gate that validates required runbook sections, rejects secret-marker text, and blocks production rehearsal until production RPC, database dry run, backup restore, monitoring, and hosting evidence exist.
- Expanded Vitest coverage from 40 to 42 scaffold tests.
- Updated the Phase 21 gaps tracker to mark operations-runbook wiring as partially reduced while keeping real backup restore verification, production RPC credentials, real production database targets, deployed monitoring, service hosting, secrets, and deployment open.

## 2026-05-24 - Foundry Fuzz Property Coverage
- Added Foundry fuzz/property coverage for hierarchy registration parent/kind/status preservation and governance signal-vote accumulation.
- Expanded Foundry scaffold coverage from 16 to 18 tests.
- Updated the deterministic non-fuzz gas snapshot baseline after the test-contract change.
- Updated the Phase 21 gaps tracker to mark targeted Foundry fuzz/property coverage as partially reduced while keeping invariant coverage, gas review, Base Sepolia execution, source verification, access-control review, and audit open.

## 2026-05-24 - Godot Deterministic Runtime Primitives
- Added seeded RNG, state-hasher, and deterministic command-log GDScript primitives to the Godot simulation runtime.
- Wired the primitives into the bootstrap runtime context without granting canonical or settlement authority.
- Expanded the Godot headless scaffold runner from 5 to 8 checks for RNG repeatability, stable state hashing, command-order-sensitive replay hashing, diagnostic timestamp exclusion, and invalid command rejection.
- Updated the Phase 21 gaps tracker to mark deterministic Godot runtime coverage as partially reduced while keeping gameplay scenes, combat/RPG/world/network runtime tests, platform exports, and device smoke tests open.

## 2026-05-24 - Godot Combat/RPG Evidence Harness
- Added a Godot manifest verifier for local package hash checks without granting canonical authority.
- Expanded the Godot headless scaffold runner from 8 to 11 checks for Phase 10 tactical board/result evidence, Phase 11 progression candidate formatting, and package manifest hash verification.
- Fixed Phase 10/11 GDScript parse warnings that surfaced when the Godot runner loaded the scaffold runtime modules.
- Updated the Phase 21 gaps tracker to mark targeted combat/RPG evidence and manifest-verification coverage as partially reduced while keeping gameplay scenes, world/network runtime tests, platform exports, production validators, and settlement integration open.

## 2026-05-24 - Godot World/Network Evidence Harness
- Expanded the Godot headless scaffold runner from 11 to 13 checks for Phase 12 region/chunk warning boundaries and Phase 15 relay/replay/desync evidence.
- Added local Godot coverage for non-canonical world map events, encounter-anchor reward authority rejection, lootable-session warnings, duplicate command cursor rejection, replay evidence packages, desync settlement blocking, and non-canonical settlement recommendations.
- Updated the Phase 21 gaps tracker to mark targeted world/network runtime evidence coverage as partially reduced while keeping gameplay scenes, reconnect recovery, relay fallback, host migration, live networking services, production validators, exports, and device smoke tests open.

## 2026-05-24 - Foundry Registry Invariant Harness
- Added a bounded Foundry invariant handler for UniverseRoot -> Sector -> World -> Region -> Zone registration, status mutation, and supersession through the real `UniverseRegistry` interface.
- Added invariant assertions for tracked record self-consistency, record-id recomputation, typed parents, nonzero manifests, creator binding, supersession bookkeeping, and bootstrap access stability.
- Expanded Foundry scaffold coverage from 18 to 20 tests and kept the gas snapshot scoped to deterministic non-fuzz/non-invariant tests.
- Updated the Phase 21 gaps tracker to mark targeted registry invariant coverage as partially reduced while keeping broader invariants, gas review, Base Sepolia execution, source verification, access-control review, and audit open.

## 2026-05-24 - Foundry Broader Registry Invariants
- Expanded the Foundry invariant harness to cover Definition, Title, and Governance proposal registries in addition to the Universe registry.
- Added tracked-state invariants for definition record IDs/scopes/manifests, title ownership/risk/location/title IDs, and proposal targets/votes/status/`hasVoted` state.
- Expanded Foundry scaffold coverage from 20 to 26 tests while keeping the gas snapshot scoped to deterministic non-fuzz/non-invariant tests.
- Updated the Phase 21 gaps tracker to mark broader scaffold registry invariants as locally reduced while keeping deeper adversarial invariants, gas review, Base Sepolia execution, source verification, access-control review, and audit open.

## 2026-05-24 - Contract Gas Budget Gate
- Added a scaffold gas budget manifest for core contract write/deploy paths and a TypeScript checker over the Foundry `.gas-snapshot`.
- Added Vitest coverage for passing real budgets and failing missing or over-budget snapshot entries.
- Expanded TypeScript scaffold coverage from 42 to 44 tests.
- Updated the Phase 21 gaps tracker to mark local scaffold gas budgets as reduced while keeping formal gas review, Base Sepolia fee analysis, mainnet budgeting, deployment approval, and audit open.

## 2026-05-24 - Secret Scan Classification Gate
- Added a non-canonical repository secret-marker classifier for Phase 21 production-readiness evidence.
- Added `npm run test:secrets` and wired the Phase 20 CI scaffold secret-scan step to run it.
- Added Vitest coverage for classifying docs, scanner/redaction rules, env-var references, test fixtures, and vendored `forge-std` fixtures while blocking unapproved committed secret-like assignments.
- Expanded TypeScript scaffold coverage from 44 to 46 tests.
- Updated the Phase 21 gaps tracker to mark local secret-scan classification as reduced while keeping production CI runner setup, managed secret storage, external scanning/audit, signing, and deployment approvals open.

## 2026-05-24 - CI Runner Scaffold Wiring
- Replaced the Phase 20 GitHub Actions Godot and Foundry placeholders with explicit Node, Python, Foundry, and Godot setup.
- Wired the workflow to run Foundry build/test/gas/dry-run deployment gates and Godot headless scaffold/bootstrap gates.
- Tightened Phase 20 validation to require those workflow setup and gate commands while rejecting the removed Godot/Foundry placeholders.
- Updated the Phase 21 gaps tracker to mark CI runner setup as reduced in the scaffold while keeping remote CI evidence, runner hardening, managed secrets, exports, signing, and deployment approvals open.

## 2026-05-24 - Governance Voting Clock Boundary
- Updated the bootstrap governance proposal registry to sample its signal-vote clock once through an explicit helper instead of comparing `block.timestamp` directly.
- Added Foundry coverage for before-open, inclusive-open, and after-close voting-window behavior.
- Updated the deterministic gas snapshot and TypeScript gas-budget expectation after the small deployment gas drift.
- Expanded Foundry scaffold coverage from 26 to 27 tests while keeping production governance clock/timelock review and audit open.

## 2026-05-25 - Godot Export Profile Readiness
- Added dev/unsigned Godot export profile scaffolds for Android, iOS, Windows, macOS, Linux, and Web.
- Added a non-canonical export-readiness gate that validates profile families, scaffold paths, absent signing material, and GDScript-first web compatibility.
- Added `npm run test:exports`, wired it into the Phase 20 CI scaffold, and tightened Phase 20 validation around export profiles.
- Expanded TypeScript scaffold coverage from 46 to 48 tests while keeping actual exports, templates, signing, notarization, store/device smoke tests, and production approval open.

## 2026-05-25 - Indexer Backup Restore Drill
- Added a non-canonical local backup/restore drill for Phase 08 file-backed verified-record snapshots.
- Added coverage proving a populated fixture store can be copied to backup, restored into an isolated path, and matched by cursor/version/record IDs.
- Cross-checked the PostgreSQL migration restore-table contract during the local drill.
- Added `npm run test:backup` and expanded TypeScript scaffold coverage from 48 to 50 tests while keeping production database disaster recovery, telemetry restore, content mirror restore, release rollback, and client cache rebuild open.

## 2026-05-25 - Telemetry Privacy Admin Triage Gate
- Added a non-canonical Phase 18 telemetry privacy/admin triage gate for local report validation, duplicate grouping, dashboard filtering, sanitized developer export, retention checks, and privacy-request tickets.
- Tightened the ingest validator to detect the forbidden data classes listed in the telemetry/privacy and crash/logging plans while allowing approved redaction labels.
- Added `npm run test:telemetry` and expanded TypeScript scaffold coverage from 50 to 52 tests.
- Updated the Phase 21 gaps tracker while keeping deployed telemetry storage, symbolication, admin UI, legal/privacy approval, telemetry restore, live retention jobs, and real deletion/export workflows open.

## 2026-05-25 - Phase 06 Canon Package Local Sync Flow
- Added a non-canonical local Phase 06 canon package flow that verifies the dev manifest/package hash, stages the package in temporary content-addressed storage, serves it through the existing Phase 08 verified canon sync endpoint, and mirrors client hash verification.
- Added coverage proving the dev package can flow through the local content-addressed sync path and that a tampered package hash blocks before sync.
- Added `npm run test:canon-package` and expanded TypeScript scaffold coverage from 52 to 54 tests while keeping durable production content-addressed storage, live chain registration, deployed API/client loading, mirror integrity, and promotion approvals open.

## 2026-05-25 - Godot Combat RPG Runtime Coverage
- Expanded the Godot headless scaffold runner from 13 to 15 checks with broader Phase 10 initiative/targeting/status/death coverage and Phase 11 XP/inventory/skill/quest/reputation/stat/save authority coverage.
- Fixed warning-as-error parse blockers in newly loaded Phase 10/11 GDScript scaffold modules.
- Kept the Phase 21 gap tracker clear that real gameplay scenes, broader encounter fixtures, production validators, settlement systems, exports, and device/platform validation remain open.

## 2026-05-25 - Creator Content Readiness Gate
- Added a non-canonical Phase 17 creator content readiness gate for content-pack capabilities, validation requirements, non-canonical warnings, manifest hash drift, asset hash drift, duplicate modules, unsafe assets, report consistency, and self-activation attempts.
- Strengthened nested stable JSON hashing for Phase 17 package manifests.
- Added `npm run test:creator-content` and expanded TypeScript scaffold coverage from 54 to 56 tests while keeping production editor UI, creator portal, moderation/legal review, sandboxing, governance execution, and live activation open.

## 2026-05-25 - Contract Gas Review Readiness Gate
- Added a non-canonical formal gas-review readiness gate layered on the scaffold contract gas-budget report.
- The gate blocks readiness until Base Sepolia/Base mainnet fee assumptions, deployment/core write gas reports, reviewed budgets, reapproval evidence, and independent audit evidence are present.
- Added `npm run test:contracts:gas-review` and expanded TypeScript scaffold coverage from 56 to 58 tests while keeping completed gas review, Base Sepolia execution, governance/timelock review, source verification, and audit open.

## 2026-05-25 - CI/CD Evidence Readiness Gate
- Added a non-canonical Phase 20 CI/CD evidence readiness gate for workflow scaffold coverage, remote run evidence, runner hardening, managed secrets, external scan/audit integration, executed exports, signed artifact evidence, and deployment approvals.
- Added `npm run test:cicd-evidence` and expanded TypeScript scaffold coverage from 58 to 60 tests while keeping actual remote CI execution, runner hardening implementation, secret-manager provisioning, signed artifacts, executed exports, and deployment approvals open.

## 2026-05-26 - Indexer Deployment Evidence Gate
- Added a non-canonical Phase 08 indexer deployment-evidence gate for the Phase 20 deployment checklist.
- The gate blocks deployment rehearsal until RPC configuration, deployment block, ABI/schema pinning, rebuild/reorg evidence, backup/restore, cache rebuild, health/rate-limit/monitoring, reindex/diff/client-hash, and client-secret checks are present.
- Added `npm run test:indexer-deployment` and expanded TypeScript scaffold coverage from 60 to 62 tests while keeping production RPC credentials, deployed database dry runs, service hosting, monitoring, disaster recovery, and deployment approval open.

## 2026-06-01 - Hosted Settlement Validator HTTP Service
- Added `tools/settlement/phase21_settlement_validator_http_server_20260531.ts` and `npm run start:settlement-validator`.
- The hosted service boundary exposes health and validation endpoints over the existing Phase 21 settlement validator/economy anti-fraud decision service.
- Covered ready policy loading, clean package approval, invalid method rejection, and missing external policy blocking in Vitest, expanding scaffold coverage from 145 to 147 tests.
- Kept real hosted deployment, live anti-fraud/risk feeds, funded Base Sepolia execution, audits, and approvals external.

## 2026-05-26 - Godot Runtime Evidence Expansion
- Expanded the Godot headless scaffold runner from 15 to 19 checks with Phase 16 hosting fallback/migration, Phase 08 world-sync/cache-repair, Phase 18 telemetry privacy runtime, and Phase 19 determinism replay-order coverage.
- Fixed the Phase 19 Godot determinism harness so replay fingerprints preserve ordered command evidence.
- Kept the Phase 21 gap tracker clear that real scenes, production validators, live services, exports, signing, device validation, and platform approval remain open.

## 2026-05-26 - Foundry Adversarial Registry Invariants
- Expanded the Foundry registry invariant handlers with adversarial non-governance/non-owner mutation attempts across Universe, Definition, Title, and Governance proposal registries.
- Added invariant checks proving unauthorized register/status/supersede/pause/title-risk/title-location/title-transfer attempts do not mutate tracked registry state.
- Tightened canon record invariant tracking for expected status and activation timestamps through status changes and supersession.
- Kept the Phase 21 gap tracker clear that this remains scaffold-level evidence and does not replace formal governance/timelock review, completed gas review, Base Sepolia execution, source verification, chain post-deploy checks, access-control review, or audit.

## 2026-05-26 - Indexer Live Wiring Evidence Gate
- Added a non-canonical Phase 08 live-wiring gate that composes service runtime readiness, database dry-run results, health endpoint readiness, query latency, alert routing, operations readiness, deployment evidence, RPC probe evidence, and service wiring evidence.
- Added `npm run test:indexer-live-wiring` with fixture-backed blocking and ready-for-live-rehearsal coverage.
- Expanded TypeScript scaffold coverage from 62 to 64 tests while keeping production RPC credentials, deployed database dry runs, service hosting, deployed monitoring, disaster recovery, and deployment approval open.

## 2026-05-26 - Production Evidence Blocker
- Added a non-canonical Phase 21 production evidence gate for the remaining external release blockers: Git remote/remote CI, live RPC, Base Sepolia execution/source verification, deployed database/service/monitoring/DR, formal gas/governance review, audit, signing, executed exports, and approvals.
- Added `PRODUCTION_EVIDENCE_STATUS_PHASE21_20260526.md` with the current local observation that no Git remote is configured and required deployment/signing/runtime environment variables are absent by name.
- Added `npm run test:production-evidence` and expanded TypeScript scaffold coverage from 64 to 66 tests while keeping all external production evidence blockers open.

## 2026-05-26 - GitHub Repository Connection
- Connected the local project to `dominator509/FrontierBattle` at `https://github.com/dominator509/FrontierBattle.git`.
- Merged the remote initial `main` commit into the local project history without force-pushing, renamed the local branch to `main`, and pushed the project to GitHub.
- Captured passing remote CI proof for `phase20-ci-plan-scaffold` run `26439877057` on commit `83eae6df59c5105e83da27abaf35c9ba95ad4490`.

## 2026-05-26 - CI Runner Runtime Hardening
- Updated the Phase 20 GitHub Actions scaffold to current official action majors for checkout, Node setup, and Python setup.
- Opted JavaScript actions into Node 24 and moved project Node checks to Node 24.
- Tightened Phase 20 validation and CI/CD evidence checks so the current-action-major and Node 24 runner-runtime hardening terms are required.
- Captured passing remote CI proof for `phase20-ci-plan-scaffold` run `26440529382` on commit `3ff466bf028ed9003a72326f14de4e623fef703a`, with no Node.js 20 deprecation annotation in the `gh run watch` output.

## 2026-05-26 - Managed Secret Storage Readiness Gate
- Added a non-canonical Phase 21 managed-secret storage readiness gate for RPC, database, deployer, verification, hosting, signing, and external scan/audit secret references.
- Added `npm run test:managed-secrets`, wired it into the Phase 20 GitHub Actions secret gate, and tightened Phase 20 validation/CI evidence checks around it.
- Expanded TypeScript scaffold coverage from 66 to 68 tests while keeping actual secret provisioning, external scan/audit credentials, signing credentials, and approvals as production blockers.
- Captured passing remote CI proof for `phase20-ci-plan-scaffold` run `26441059534` on commit `bfdd9b0e5bb974a44b72b0fc3bbc5cdbbf0aa771`.

## 2026-05-26 - External Scan Audit Readiness Gate
- Added a non-canonical Phase 21 external scan/audit readiness gate for CodeQL, secret scanning, dependency review, Solidity static analysis, independent audit, SARIF/report artifacts, branch protection, audit scope, and clean-finding release policy.
- Added `npm run test:external-audit`, wired it into the Phase 20 GitHub Actions secret/security gate, and tightened Phase 20 validation/CI evidence checks around it.
- Expanded TypeScript scaffold coverage from 68 to 70 tests while keeping live external scanner runs, completed independent audit evidence, and approvals as production blockers.
- Captured passing remote CI proof for `phase20-ci-plan-scaffold` run `26441710531` on commit `690d4faf3710d5835d233b3b2f2cd39d9ba583d2`.

## 2026-05-26 - Platform Export Execution Evidence Gate
- Added a non-canonical Phase 21 platform export execution evidence gate for Android, iOS, Windows, macOS, Linux, and Web artifacts, hashes, smoke tests, signing/notarization, policy review, and release-manifest update evidence.
- Added `npm run test:export-execution`, wired it into the Phase 20 GitHub Actions Godot/export gate, and tightened Phase 20 validation/CI evidence checks around it.
- Expanded TypeScript scaffold coverage from 70 to 72 tests while keeping actual executed exports, signing/notarization, platform smoke tests, and approvals as production blockers.
- Captured passing remote CI proof for `phase20-ci-plan-scaffold` run `26442510152` on commit `dbbee307548eacf16cab9dfb554ee92cee1f5b9b`.

## 2026-05-31 - Phase 12 World Runtime Handoffs
- Expanded the mounted Phase 12 Godot world-map view with local content-addressed asset package verification, unsafe asset rejection, non-canonical Phase 10 combat-session handoff previews, and loaded-chunk memory-budget estimates.
- Tightened Phase 12 validation markers and Godot scaffold coverage for asset hash/path/reference checks, validator-review handoff boundaries, zone warning preservation, and non-canonical authority.
- Kept durable production asset fetching, performance-tested streaming, production combat launch/return flow, canonical location settlement, and platform/device memory QA open.

## 2026-05-31 - Phase 11 Progression Review Handoff
- Added a local non-canonical Phase 11 progression review handoff runtime for validator/indexer review of session-verified progression result packages.
- Wired the mounted Phase 11 progression scene to produce review handoffs that preserve result hashes, require validator/indexer review, reject local-only progression and client settlement, and block client-applied official progression.
- Kept deployed validator/indexer services, anti-cheat replay enforcement, on-chain settlement, production economy integration, final balance, and platform QA open.

## 2026-05-31 - Settlement Validator Anti-Fraud Service
- Added a local non-canonical Phase 21 settlement validator/economy anti-fraud service for prebroadcast approve/quarantine/reject decisions.
- Added `npm run settlement:validate` for operator execution against settlement package, policy, and indexer-diff JSON artifacts.
- Added `npm run settlement:broadcast` for approved decision plus settlement package execution through `cast call` dry-run or `cast send` Base Sepolia modes with redacted receipts.
- Added `npm run settlement:confirm` to fetch transaction receipts, decode SettlementRegistry logs, and produce settlement/economy indexer reconciliation diffs.
- Added Phase 21 settlement/economy PostgreSQL migration and writer for transactional reconciliation persistence.
- Covered clean package approval, duplicate indexed-session rejection, blocked-account rejection, high-value economy quarantine, CLI decision artifact writing, dry-run execution plumbing, blocked Base Sepolia submission, receipt confirmation, Postgres persistence, and settlement persist CLI execution in Vitest.
- Kept hosted validator services, real funded Base Sepolia credentials, deployed database execution, audit, and approvals open.

## 2026-05-20 - Phase 00 Initialization
- Adopted the clean-room tactical/RPG engine + autonomous blockchain world protocol starter prompt.
- Confirmed engine/client and blockchain world protocol separation.
- Confirmed blockchain world state as canonical source of truth.
- Confirmed that existing popular/fast blockchains must be evaluated before selection.
- Detected and inventoried two attached DOS ZIP archives.
- Created Phase 00 control docs.
- Created `ARCHIVE_MANIFEST.csv`.
- No new engine or protocol code was created.
