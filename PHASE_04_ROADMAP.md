# PHASE 04 ROADMAP

## Phase Goal
Select the practical technology direction for the new clean-room tactical/RPG engine and autonomous blockchain world protocol.

This phase compares game/client stacks and blockchain candidates, then records a recommended MVP stack and long-term stack strategy. It does **not** create engine code, smart-contract code, chain deployments, or production infrastructure.

## Required Inputs
- `CLEAN_ROOM_POLICY.md`
- `SOURCE_INVENTORY.md`
- `REVERSE_ENGINEERING_REPORT.md`
- `MECHANICS_SPEC.md`
- `ENGINE_DESIGN_SPEC.md`
- `WORLD_DESIGN_SPEC.md`
- `COMBAT_SYSTEM_SPEC.md`
- `RPG_SYSTEM_SPEC.md`
- `BLOCKCHAIN_WORLD_PROTOCOL.md`
- `BUILD_ROADMAP.md`
- `ROADMAP_STATUS.md`
- `DECISIONS.md`
- `GAPS_FOR_CODEX.md`
- Current public documentation for candidate engines/chains.

## Required Outputs
- `PHASE_04_ROADMAP.md`
- `TECH_STACK_DECISION.md`
- `BLOCKCHAIN_DECISION_REPORT.md`
- `SMART_CONTRACT_SPEC.md`
- updated `DECISIONS.md`
- updated `GAPS_FOR_CODEX.md`
- updated `ROADMAP_STATUS.md`
- updated `CHANGELOG.md`
- updated `README.md`
- updated `BUILD_ROADMAP.md`

## Task Checklist
- [x] Reconcile Phase 04 against prior architecture and clean-room constraints.
- [x] Compare viable game/client stacks for mobile, desktop, web, deterministic tactical simulation, and non-programmer maintainability.
- [x] Compare existing blockchain candidates before considering custom-chain options.
- [x] Produce a practical scoring table for top blockchain candidates.
- [x] Select recommended MVP engine/client stack.
- [x] Select recommended MVP blockchain stack.
- [x] Define long-term blockchain strategy.
- [x] Define on-chain vs off-chain/content-addressed boundaries.
- [x] Define indexer/read API architecture.
- [x] Define governance architecture recommendation.
- [x] Update decision/gap/status/changelog files.

## Coding Tasks
No production coding in Phase 04.

Permitted technical outputs:
- Stack decisions.
- Contract/module specifications.
- Future scaffold instructions for Phase 05+.
- Validation commands to be run later by Codex.

## Documentation Tasks
- Create `TECH_STACK_DECISION.md`.
- Create `BLOCKCHAIN_DECISION_REPORT.md`.
- Create `SMART_CONTRACT_SPEC.md`.
- Update project-control documents.

## Testing Tasks
No executable tests are run in Phase 04.

Testing recommendations captured for later:
- Godot export smoke tests for Android, iOS, desktop, and web.
- Deterministic simulation replay tests.
- Solidity unit tests on local chain.
- Base Sepolia deployment dry run.
- Indexer event-ingestion tests.
- Manifest hash/signature verification tests.

## Security/Abuse Checks
- Avoid putting private crash logs, seed phrases, keys, or sensitive user diagnostics on-chain.
- Do not require every gameplay click/frame to be on-chain.
- Prefer battle-tested contract libraries where possible.
- Require governance timelocks, emergency pause, proposal validation, and upgrade controls.
- Treat indexers as rebuildable mirrors, not canonical authority.
- Treat client-reported PvP outcomes as untrusted until validated.

## Clean-Room Checks
- No source code, binary logic, file formats, maps, assets, text, names, or lore from DOS archives are reused.
- Stack selection is based on modern production requirements, not legacy implementation details.
- Legacy archives remain reference-only for broad genre/architecture lessons.

## Blockchain/World-State Checks
- Canonical world records must live in smart contracts/protocol state where practical.
- Heavy content remains off-chain/content-addressed with on-chain authoritative hashes/manifests.
- Local engine cache remains a verified performance mirror only.
- Indexer/API state remains derived and rebuildable.

## GUI/Client Checks
- GUI/client stack must support mobile-first 2D tactical play.
- GUI updates must be manifest/config/data updates, not unsafe executable self-updates.
- Executable client updates must follow app-store/platform distribution rules.

## Crash/Bug Reporting Checks
- Phase 04 only selects stack implications.
- Future telemetry must include engine version, protocol version, manifest version, client platform, and safe logs.
- Never collect private keys, seed phrases, auth headers, or wallet secrets.

## Risks
- Blockchain ecosystems, fee markets, and tooling can change quickly.
- Godot C# still has web export limitations; the MVP should use GDScript/client scripts and isolate deterministic rules.
- Any Solidity governance/registry contracts will require audits before mainnet.
- Base is practical for MVP, but sequencer/rollup centralization and Ethereum L1 finality assumptions must be understood.
- A dedicated appchain may become useful later but is too complex for MVP.

## Done Criteria
- `TECH_STACK_DECISION.md` completed.
- `BLOCKCHAIN_DECISION_REPORT.md` completed.
- `SMART_CONTRACT_SPEC.md` completed.
- Recommended MVP stack selected.
- Recommended long-term strategy recorded.
- Status, decisions, gaps, and changelog updated.
- No coding or deployment performed.

## Updates Required After Completion
- `ROADMAP_STATUS.md`
- `CHANGELOG.md`
- `DECISIONS.md`
- `GAPS_FOR_CODEX.md`
