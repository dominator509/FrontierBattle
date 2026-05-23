# PHASE 05 ROADMAP

## Phase Goal
Create the project architecture and repository structure for the canon-driven tactical/RPG universe protocol. This phase converts the Phase 00–04 research/specifications and all pre-Phase-05 amendments into a coherent `ARCHITECTURE.md`, proposed repo tree, and updated project-control documents.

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
- `SMART_CONTRACT_SPEC.md`
- `TECH_STACK_DECISION.md`
- `BLOCKCHAIN_DECISION_REPORT.md`
- `DESIGN_AMENDMENTS_INDEX.md`
- `PHASE_05_INPUT_BRIEF.md`
- `PRE_PHASE_05_DESIGN_INTEGRATION_STATUS.md`
- `DESIGN_AMENDMENT_01_COMPOSABLE_ON_CHAIN_GAME_OBJECTS.md`
- `DESIGN_AMENDMENT_02_MERITOCRATIC_FULL_LOOT_WORLD.md`
- `DESIGN_AMENDMENT_03_ARENA_HARDCORE_AND_ANTI_BOT.md`
- `DESIGN_AMENDMENT_04_LAND_BASES_VEHICLES_AND_PLAYER_BUSINESSES.md`
- `DESIGN_AMENDMENT_05_UNIVERSE_MULTI_TECH_AND_MULTI_SPECIES.md`
- `DESIGN_AMENDMENT_06_AUTONOMY_LAW_BOUNTIES_AND_CONSEQUENCES.md`
- `DESIGN_AMENDMENT_07_CREATOR_TOOLKIT_AND_UNIVERSE_DEFINITION_LANGUAGE.md`
- `DESIGN_AMENDMENT_08_CANON_DRIVEN_ENGINE_AND_UNIVERSE_RUNTIME.md`
- `DESIGN_AMENDMENT_09_SPECIES_CLASSES_AVATARS_AND_CHARACTER_IDENTITY.md`

## Required Outputs
- `PHASE_05_ROADMAP.md`
- `PHASE_05_SOURCE_REVIEW_LOG.md`
- `ARCHITECTURE.md`
- `REPO_STRUCTURE.md`
- updated `README.md`
- updated `BUILD_ROADMAP.md`
- updated `ROADMAP_STATUS.md`
- updated `CHANGELOG.md`
- updated `DECISIONS.md`
- updated `GAPS_FOR_CODEX.md`
- proposed top-level repo folders and `.gitkeep` placeholders where useful

## Task Checklist
- [x] Confirm entry into Phase 05.
- [x] Create this roadmap before architecture execution.
- [x] Read/reconcile the uploaded source documents and pre-Phase-05 amendments.
- [x] Create a source review log.
- [x] Create `ARCHITECTURE.md` around the canon-driven universe runtime.
- [x] Create `REPO_STRUCTURE.md` with a handoff-ready repo tree.
- [x] Create proposed repo directories without writing production code.
- [x] Update source-of-truth project-control documents.
- [x] Record unverified items in `GAPS_FOR_CODEX.md`.

## Coding Tasks
- [x] No production code in this phase.
- [x] Create repo structure directories and `.gitkeep` placeholders only.
- [x] Defer actual Godot, Solidity, TypeScript, indexer, toolkit, and test scaffolding to later phases.

## Documentation Tasks
- [x] Define architecture layers.
- [x] Define canonical universe registry modules.
- [x] Define engine/runtime modules.
- [x] Define contract/indexer/content/tooling boundaries.
- [x] Define repo tree.
- [x] Define phase-to-folder ownership.
- [x] Define “what exists” vs “what appears” architecture.

## Testing Tasks
- [x] No tests executed in this phase.
- [x] Document expected future validation commands and test categories.
- [x] Add untested assumptions to `GAPS_FOR_CODEX.md`.

## Security/Abuse Checks
- [x] Preserve “never trust the client.”
- [x] Treat anti-bot, anti-cheat, reward validation, replay validation, and delayed settlement as first-class architecture modules.
- [x] Keep high-value rewards and transfers validator/indexer/contract-aware.
- [x] Avoid arbitrary executable creator code in MVP.

## Clean-Room Checks
- [x] Architecture does not copy source code, data formats, names, maps, assets, text, dialogue, proprietary tables, or binary resources from the DOS reference archives.
- [x] Legacy DOS files remain conceptual reference only.
- [x] New repo structure, naming, schemas, modules, and architecture are original.

## Blockchain/World-State Checks
- [x] Architecture treats the blockchain as canonical universe/canon registry.
- [x] Local cache and indexer are explicitly non-canonical mirrors.
- [x] Canon changes are append-only, auditable, versioned, and governance-approved.
- [x] Heavy assets remain content-addressed with on-chain hashes/manifests.

## GUI/Client Checks
- [x] Godot client is architecture target.
- [x] GUI warning systems are required for lootable, hostile, hardcore, contraband, law, bounty, and high-consequence actions.
- [x] Mobile/web/desktop platform compliance remains a later packaging concern.

## Crash/Bug Reporting Checks
- [x] Architecture reserves `/telemetry` and engine telemetry modules.
- [x] Crash/bug reporting implementation is deferred to Phase 18.

## Risks
- The universe vision is large; strict phased delivery is required to avoid architecture sprawl.
- Blockchain-backed loot and transferable assets create legal, platform, fairness, and botting risks.
- Full-loot/hardcore systems require strong disclosure and recovery mechanics.
- Creator-generated canonical expansions require validation and consensus or the economy can be corrupted.
- Godot/Base selections remain untested in this environment.

## Done Criteria
- `PHASE_05_ROADMAP.md` exists.
- Source review log exists.
- `ARCHITECTURE.md` exists.
- `REPO_STRUCTURE.md` exists.
- Proposed repo directories exist.
- Project-control docs are updated.
- No coding phase work has been started.

## Updates Required After Completion
- `ROADMAP_STATUS.md`
- `CHANGELOG.md`
- `DECISIONS.md`
- `GAPS_FOR_CODEX.md`
