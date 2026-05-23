# PHASE 07 ROADMAP

## Phase Goal
Create the first blockchain universe protocol scaffold for the canon-driven tactical/RPG universe. This phase turns the Phase 05 architecture and Phase 06 canon-runtime assumptions into an initial Base/EVM/Solidity/Foundry contract workspace, on-chain data schema, and validation tests.

This phase does **not** deploy contracts, mint production NFTs, implement full governance, implement indexer sync, or settle real gameplay outcomes.

## Required Inputs
- `clean_room_blockchain_tactical_rpg_master_prompt.md`
- `ARCHITECTURE.md`
- `REPO_STRUCTURE.md`
- `TECH_STACK_DECISION.md`
- `BLOCKCHAIN_DECISION_REPORT.md`
- `BLOCKCHAIN_WORLD_PROTOCOL.md`
- `SMART_CONTRACT_SPEC.md`
- `ENGINE_DESIGN_SPEC.md`
- `WORLD_DESIGN_SPEC.md`
- `RPG_SYSTEM_SPEC.md`
- `COMBAT_SYSTEM_SPEC.md`
- `MECHANICS_SPEC.md`
- `PHASE_06_ROADMAP.md`
- `PHASE_06_SOURCE_REVIEW_LOG.md`
- `PHASE_06_VALIDATION_REPORT.md`
- `DECISIONS.md`
- `ROADMAP_STATUS.md`
- `BUILD_ROADMAP.md`
- `GAPS_FOR_CODEX.md`
- `CLEAN_ROOM_POLICY.md`

## Required Outputs
- `PHASE_07_ROADMAP.md`
- `PHASE_07_SOURCE_REVIEW_LOG.md`
- `PHASE_07_VALIDATION_REPORT.md`
- `ON_CHAIN_DATA_SCHEMA.md`
- Updated `BLOCKCHAIN_WORLD_PROTOCOL.md`
- Updated `SMART_CONTRACT_SPEC.md`
- Initial Solidity/Foundry scaffold under `/chain/contracts`
- Initial governance notes under `/chain/governance`
- Initial migration/deployment notes under `/chain/migrations`
- Initial Python validation tests for the contract scaffold
- Updated `DECISIONS.md`
- Updated `ROADMAP_STATUS.md`
- Updated `BUILD_ROADMAP.md`
- Updated `CHANGELOG.md`
- Updated `GAPS_FOR_CODEX.md`

## Task Checklist
- [x] Review newly uploaded source files and Phase 06 completion state.
- [x] Reconcile the active workspace from the latest Phase 06 bundle if needed.
- [x] Create this roadmap before implementation.
- [x] Define the first on-chain data schema.
- [x] Scaffold Foundry contract workspace.
- [x] Scaffold canonical manifest/universe registries.
- [x] Scaffold definition registry for species, classes, items, entities, skills, quests, vehicles, shops, law rulesets, and loot tables.
- [x] Scaffold bootstrap governance proposal registry.
- [x] Add ownership/title model notes without implementing final ERC-721/ERC-1155 assets yet.
- [x] Add deployment/migration notes.
- [x] Add static validation tests runnable in this environment.
- [x] Update source-of-truth docs and gap log.

## Coding Tasks
- Create `chain/contracts/foundry.toml`.
- Create `chain/contracts/remappings.txt`.
- Create Solidity files under `chain/contracts/src`:
  - `UniverseAccess.sol`
  - `CanonicalTypes.sol`
  - `CanonManifestRegistry.sol`
  - `UniverseRegistry.sol`
  - `DefinitionRegistry.sol`
  - `GovernanceProposalRegistry.sol`
  - `TitleRegistry.sol`
- Create Foundry-style test placeholders under `chain/contracts/test`.
- Create a script placeholder under `chain/contracts/script`.
- Create Python tests under `tests/chain` and `tests/run_phase07_tests.py`.

## Documentation Tasks
- Create `ON_CHAIN_DATA_SCHEMA.md`.
- Update `BLOCKCHAIN_WORLD_PROTOCOL.md` with Phase 07 scaffold details.
- Update `SMART_CONTRACT_SPEC.md` with concrete scaffold files.
- Update project control files.

## Testing Tasks
- Run Python standard-library tests that verify contract scaffold presence and key invariants.
- Record that Foundry/Solidity compilation was not executed in this environment.
- Do not claim deployed or audited contracts.

## Security/Abuse Checks
- No private keys or wallet secrets are added.
- No mainnet deployment is attempted.
- Contracts are scaffold only and must be audited before any production use.
- Canon status transitions are explicit and event-emitting.
- Content packages remain hash-addressed and manifest-verified.
- Emergency pause is scaffolded as a governance/guardian control, not a hidden admin rewrite power.

## Clean-Room Checks
- No DOS code, assets, data files, maps, text, names, or proprietary formats are used.
- All smart-contract scaffolding is original and based on the project’s own architecture.

## Blockchain/World-State Checks
- The blockchain protocol remains the canonical registry of approved universe records and ownership/title records.
- Large content stays off-chain/content-addressed; chain stores IDs, hashes, URIs/CIDs, status, versions, approvals, and events.
- Indexer/read API remains a later non-canonical mirror.

## GUI/Client Checks
- No wallet UI or GUI integration is implemented in this phase.
- Phase 06 client remains disconnected from real chain reads until Phase 08.

## Crash/Bug Reporting Checks
- No telemetry is implemented in this phase.
- Do not put crash reports, private logs, private keys, seed phrases, or user diagnostics on-chain.

## Risks
- Foundry is not installed in this environment, so Solidity compile/tests were not run here.
- The scaffold avoids OpenZeppelin imports for local portability; production contracts should use audited OpenZeppelin-style primitives after dependency setup.
- Governance is bootstrap/scaffold only, not production token-weighted governance.
- NFT title/item/character contracts are not final; this phase records registry/title scaffolding and defers full ERC implementations.
- Gas costs, storage layout, upgrade strategy, and audit posture require Codex/human review.

## Done Criteria
- Phase 07 roadmap exists before implementation.
- Solidity scaffold files exist.
- On-chain data schema exists.
- Python validation tests pass.
- Updated protocol/spec/status docs exist.
- All untested or deferred work is recorded in `GAPS_FOR_CODEX.md`.

## Updates Required After Completion
- `ROADMAP_STATUS.md`
- `CHANGELOG.md`
- `DECISIONS.md`
- `GAPS_FOR_CODEX.md`
- `BLOCKCHAIN_WORLD_PROTOCOL.md`
- `SMART_CONTRACT_SPEC.md`
