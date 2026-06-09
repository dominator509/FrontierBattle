# GAPS FOR CODEX â€” PHASE 08 VERSION 20260521

## Canonical Reconciliation - 2026-06-09

- Reconciliation status: this phase file is retained for historical context and is no longer the active executable backlog.
- Active authoritative backlog: GAPS_FOR_CODEX_PHASE21_20260521.md.
- Filled locally: many older phase items are now implemented (or their direct dependencies were removed) by later Phase 21 work where executable commands/tests/fixtures and evidence paths exist.
- Remaining internal work: see phase-specific sections in this file and prioritize items with executable local gates in the active Phase 21 backlog.
- External evidence still required when cited: hosted services, production credentials, legal/privacy/security approvals, and store/platform-signature approvals.

## 2026-06-09 Evidence Sweep

- Reconciled this phase against current repository evidence; the same active backlog remains `GAPS_FOR_CODEX_PHASE21_20260521.md`.
- Executable local blockers previously marked in this file are now represented as completed or deferred in the active backlog.
- Only external evidence dependencies remain (deployed services/credentials/signatures/audits/approvals).


## Phase 21 Reconciliation - 2026-06-06

- Reconciliation status: partially filled locally by later Phase 21 work.
- Filled locally since this file was written: Foundry build/tests, local JSON-RPC ingestion, verified canon sync endpoint, Postgres writers/migrations/dry-runs/restore drills, runtime startup, container/compose smoke, settlement/title rebuild-from-chain, Phase 21 settlement/economy/title HTTP reads, Phase 09 GUI manifest status route mounting, expected title-record compose-smoke rehearsal checks, and Ajv-backed schema fixture validation for the Phase 08 world-sync schema.
- Still internally fillable: additional local deployment rehearsal coverage only when new service surfaces or fixture-backed mirrors are added by the roadmap; the prior local title expected-data smoke gap is now reduced below.
- External evidence required: production RPC credentials, deployed indexer/API service, production database dry run, deployed monitoring, production DR approval, and managed secret provisioning.
- Authoritative active backlog: `GAPS_FOR_CODEX_PHASE21_20260521.md`.

## Status Update 2026-06-08 - Schema Fixture Matrix Coverage

- Added `content/sync-fixtures/dev_world_sync_event_phase08_20260521.json` and bound `content/schemas/world_sync_event_phase08_20260521.schema.json` into `tools/schema/phase21_schema_fixture_matrix_20260608.ts`.
- Extended Phase 08 and Phase 21 validation so Phase 08 sync-schema drift, missing fixture coverage, and orphan schema additions fail locally and in CI.
- Remaining evidence gap after this pass: deployed indexer/API service, production RPC finality, production database deployment, monitoring, DR approval, and managed secret provisioning remain external evidence.

## Status Update 2026-06-06 - Title Expected-Data Compose Smoke

- Extended `tools/indexer/phase21_indexer_compose_smoke_cli_20260604.ts` with `--expect-title-id` and `--expect-title-owner` so local Docker Compose rehearsals can assert `/phase21/title/get` and `/phase21/title/by-owner` mirror visibility, not just endpoint reachability.
- Expanded Vitest plus Phase 08 and Phase 21 validation markers so expected settlement, economy, and title mirrors can all be checked in one local rehearsal without production RPC credentials.
- Remaining evidence gap after this pass: production RPC credentials, deployed indexer/API service, production database dry run, deployed monitoring, production DR approval, and managed secret provisioning remain external evidence.

## Status Update 2026-06-07 - GUI Manifest Status Route

- Added `/phase09/gui-manifest/status` to the TypeScript indexer service runtime and HTTP server as non-canonical GUI manifest metadata/package-hash status.
- The HTTP provider reads the Phase 21 local manifest-trust bundle for GUI manifest trusted-record status without granting production trust-root, canon, settlement, or platform approval authority.
- Remaining evidence gap after this pass: deployed indexer/API service, chain/indexer trust-root records, production key custody, platform approval, audit evidence, and managed secret provisioning remain external evidence.

## Version Identity
- Versioned filename: `GAPS_FOR_CODEX_PHASE08_20260521.md`
- Created: 2026-05-21
- Current project status: Phase 08 complete
- Next phase: Phase 09
- Selected stack is already chosen: Godot 4.x/GDScript-first + Base/EVM/Solidity/Foundry + TypeScript indexer/API.

## Gap: Foundry/Solidity compilation not verified
- Why it cannot be completed here: Foundry toolchain availability and production dependency setup were not guaranteed in this environment.
- Files affected: Phase 07 Solidity scaffold and Phase 08 sync assumptions.
- Recommended Codex action: install Foundry, compile contracts, generate ABI artifacts, and update indexer bindings.
- Validation command/test: `cd chain/contracts && forge build && forge test`
- Priority: High before any deployment.

## Gap: Real chain RPC/indexer integration not implemented
- Why it cannot be completed here: Phase 08 intentionally created scaffolds only; no provider keys, RPC endpoints, deployed addresses, or production DB exist yet.
- Files affected: `phase08_chain_event_listener_20260521.ts`, `phase08_client_sync_api_20260521.ts`.
- Recommended Codex action: add RPC config, ABI loaders, finality/reorg handling, and database persistence.
- Validation command/test: run local Anvil/Base Sepolia event ingestion tests.
- Priority: High for Phase 08 implementation follow-through.

## Gap: Production database/cache layer not selected or implemented
- Why it cannot be completed here: Phase 08 uses in-memory scaffolds.
- Files affected: `phase08_verified_universe_cache_20260521.ts`, indexer cache/db directories.
- Recommended Codex action: choose Postgres or equivalent, write migrations, add deterministic rebuild tooling.
- Validation command/test: database migration tests and full rebuild-from-chain test.
- Priority: High.

## Gap: Godot runtime not loaded or compiled
- Why it cannot be completed here: Godot editor/runtime was not launched here.
- Files affected: Phase 06 Godot scaffold, `phase08_world_sync_client_20260521.gd`, `phase08_cache_repair_service_20260521.gd`.
- Recommended Codex action: open Godot 4.x project, run headless script tests, fix syntax/import issues.
- Validation command/test: `godot --headless --path apps/godot-client/project --quit` and future GUT/unit tests.
- Priority: Medium-high.

## Gap: Content-addressed storage integration missing
- Why it cannot be completed here: storage provider choice and package hosting are not implemented.
- Files affected: manifest verification and sync documents.
- Recommended Codex action: add IPFS/Arweave/S3-compatible content-addressed fetch abstraction with hash verification.
- Validation command/test: fetch fixture package, hash it, reject tampered package.
- Priority: High before real canon package distribution.

## Gap: Reorg, partial-write, and replay-safe indexer behavior not hardened
- Why it cannot be completed here: needs live-chain or simulated-chain integration.
- Files affected: chain event listener, event cursor store, verified cache.
- Recommended Codex action: implement finalized block depth, idempotent writes, rollback windows, and cursor repair.
- Validation command/test: simulated reorg tests.
- Priority: High.

## Gap: GUI warnings for stale/desynced clients deferred
- Why it cannot be completed here: Phase 09 owns GUI update and warning presentation.
- Files affected: future `GUI_UPDATE_SYSTEM` and Godot UI scenes.
- Recommended Codex action: implement stale-client/desync/repair-required UI states in Phase 09.
- Validation command/test: UI tests for entering stale, offline, repair-required, and safe states.
- Priority: Phase 09.

## Gap: Security audit not performed
- Why it cannot be completed here: scaffold phase only.
- Files affected: all chain/indexer/sync scaffolds.
- Recommended Codex action: run static analysis, dependency scans, threat modeling, fuzz/property tests, and external review.
- Validation command/test: Slither/Mythril where applicable, TypeScript lint/security tests, fuzz tests.
- Priority: High before production.
