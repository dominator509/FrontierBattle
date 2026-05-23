# PHASE 06 ROADMAP

## Phase Goal
Create the first clean-room Godot/GDScript core-engine scaffold for the canon-driven tactical/RPG universe client. This phase establishes application bootstrap, deterministic simulation primitives, canon package verification interfaces, local cache boundaries, config/logging/error plumbing, save/load interfaces, and a minimal test harness.

Phase 06 does **not** implement production combat, blockchain contracts, indexers, creator tooling, marketplace, multiplayer, art, or full gameplay loops.

## Required Inputs
- `clean_room_blockchain_tactical_rpg_master_prompt.md`
- `ARCHITECTURE.md`
- `REPO_STRUCTURE.md`
- `PHASE_05_INPUT_BRIEF.md`
- `ENGINE_DESIGN_SPEC.md`
- `MECHANICS_SPEC.md`
- `COMBAT_SYSTEM_SPEC.md`
- `RPG_SYSTEM_SPEC.md`
- `WORLD_DESIGN_SPEC.md`
- `BLOCKCHAIN_WORLD_PROTOCOL.md`
- `SMART_CONTRACT_SPEC.md`
- `TECH_STACK_DECISION.md`
- `BLOCKCHAIN_DECISION_REPORT.md`
- `DECISIONS.md`
- `ROADMAP_STATUS.md`
- `BUILD_ROADMAP.md`
- `GAPS_FOR_CODEX.md`
- `CLEAN_ROOM_POLICY.md`

## Required Outputs
- `PHASE_06_ROADMAP.md`
- `PHASE_06_SOURCE_REVIEW_LOG.md`
- Godot project scaffold under `/apps/godot-client/project`
- Initial GDScript core-engine files
- Initial placeholder canon manifest/package fixtures
- Initial Python validation tests for scaffold/package integrity
- Updated `ENGINE_DESIGN_SPEC.md`
- Updated `ROADMAP_STATUS.md`
- Updated `BUILD_ROADMAP.md`
- Updated `DECISIONS.md`
- Updated `CHANGELOG.md`
- Updated `GAPS_FOR_CODEX.md`

## Task Checklist
- [x] Review Phase 05 architecture and active source-of-truth files.
- [x] Create this roadmap before implementation.
- [x] Create Godot project shell.
- [x] Create application bootstrap scene/script.
- [x] Create game state manager.
- [x] Create deterministic clock, seeded RNG, command log, and state hasher interfaces.
- [x] Create canon client, package loader, and manifest verifier interfaces.
- [x] Create local verified cache interface.
- [x] Create input abstraction, logging, config, error, and save/load service stubs.
- [x] Create placeholder content manifest and package fixtures.
- [x] Create tests that can run inside this environment without Godot.
- [x] Update source-of-truth docs and gap log.

## Coding Tasks
- Create `apps/godot-client/project/project.godot`.
- Create `apps/godot-client/project/scenes/bootstrap.tscn`.
- Create GDScript files under `apps/godot-client/project/src` for bootstrap, config, logging, deterministic simulation, canon loading, cache, input, runtime, and save/load.
- Create placeholder JSON fixtures under `content/canon-packages/dev` and `content/manifests`.
- Create standard-library Python tests under `tests/unit` and `tests/simulation` to validate the scaffold and package hash.

## Documentation Tasks
- Document what was created and what is intentionally deferred.
- Update `ENGINE_DESIGN_SPEC.md` with Phase 06 implementation notes.
- Update project status files.

## Testing Tasks
- Run Python unittest validation for the scaffold and manifest hash.
- Record that Godot runtime execution was not validated in this environment.
- Do not claim Godot export/build success.

## Security/Abuse Checks
- Manifest verification is required before canon package loading.
- Local cache is explicitly non-canonical.
- No client-side reward authority is added.
- No wallet/private-key handling is added.
- No arbitrary creator-code execution is added.

## Clean-Room Checks
- No legacy code, assets, maps, names, binaries, dialogue, or proprietary data are reused.
- All files are original scaffolding.
- Placeholder canon content uses new generic IDs only.

## Blockchain/World-State Checks
- The scaffold models the blockchain/indexer as an adapter boundary.
- Canon state is represented as manifest/package records, not locally invented truth.
- Final on-chain settlement is deferred to later phases.

## GUI/Client Checks
- Minimal bootstrap scene only.
- No production GUI/UX is implemented.
- Warning runtime and GUI manifest systems are deferred to later phases.

## Crash/Bug Reporting Checks
- Logger and error result primitives are created.
- Integrated crash/bug telemetry implementation is deferred to Phase 18.

## Risks
- Godot is not installed in this environment, so the project cannot be opened or run here.
- GDScript syntax and project settings require Codex/Godot validation.
- Python tests validate scaffolding and fixture integrity only, not actual Godot runtime behavior.
- Blockchain reads are stubbed and must be replaced with a real adapter after Phase 07/08.

## Done Criteria
- Roadmap exists before implementation.
- Core scaffold files exist.
- Placeholder manifest/package hash validation passes in Python.
- Source-of-truth docs are updated.
- Unverified runtime/build items are recorded in `GAPS_FOR_CODEX.md`.

## Updates Required After Completion
- `ROADMAP_STATUS.md`
- `CHANGELOG.md`
- `DECISIONS.md`
- `GAPS_FOR_CODEX.md`
- `ENGINE_DESIGN_SPEC.md`
