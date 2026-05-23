# PHASE 02 ROADMAP

## Phase Goal
Convert the Phase 01 archive-level forensic observations into an original, clean-room mechanics specification for a new tactical/RPG engine and future autonomous blockchain world protocol.

This phase does not implement code. It defines new gameplay system rules at a conceptual and design-spec level so later phases can build from original mechanics rather than from proprietary DOS data, files, formulas, maps, text, art, or implementation details.

## Required Inputs
- `README.md`
- `BUILD_ROADMAP.md`
- `ROADMAP_STATUS.md`
- `CLEAN_ROOM_POLICY.md`
- `SOURCE_INVENTORY.md`
- `REVERSE_ENGINEERING_REPORT.md`
- `DECISIONS.md`
- `GAPS_FOR_CODEX.md`
- Attached DOS archives as historical reference only

## Required Outputs
- `PHASE_02_ROADMAP.md`
- `MECHANICS_SPEC.md`
- Updated `DECISIONS.md`
- Updated `GAPS_FOR_CODEX.md`
- Updated `ROADMAP_STATUS.md`
- Updated `CHANGELOG.md`
- Updated `README.md`
- Updated `BUILD_ROADMAP.md`

## Task Checklist
- [x] Confirm Phase 01 is complete before beginning.
- [x] Create this `PHASE_02_ROADMAP.md` before creating the mechanics spec.
- [x] Reconcile the phase against existing roadmap, status, decisions, and gaps docs.
- [x] Note that `ARCHITECTURE.md` does not exist yet and is deferred until the architecture phase.
- [x] Convert broad tactical/RPG observations into original mechanics.
- [x] Define tactical movement, combat, stats, abilities, items, inventory, party, AI, map traversal, economy, factions, quests/events, and save/state boundaries.
- [x] Keep blockchain-world canonical-state assumptions explicit but chain-agnostic.
- [x] Avoid exact names, formulas, tables, maps, text, or proprietary expressions from the DOS games.
- [x] Update project-control documents after completion.

## Coding Tasks
No coding is allowed in this phase.

Future coding tasks are intentionally deferred to later phases:
- Phase 06: core engine scaffolding
- Phase 07: blockchain world protocol scaffolding
- Phase 10: tactical combat implementation/scaffolding
- Phase 11: RPG progression implementation/scaffolding
- Phase 12: large world/map implementation/scaffolding

## Documentation Tasks
- [x] Create `MECHANICS_SPEC.md` as a reusable design source.
- [x] Add Phase 02 decisions to `DECISIONS.md`.
- [x] Add Phase 02 limitations to `GAPS_FOR_CODEX.md`.
- [x] Mark Phase 02 complete in `ROADMAP_STATUS.md`.
- [x] Mark Phase 02 complete in `BUILD_ROADMAP.md`.
- [x] Add Phase 02 entry to `CHANGELOG.md`.
- [x] Update `README.md` current stage.

## Testing Tasks
No executable tests are created in this phase because no code is created.

Testing expectations recorded for later phases:
- deterministic simulation tests
- movement/pathfinding tests
- line-of-sight tests
- attack-resolution tests
- status-effect lifecycle tests
- inventory/equipment validation tests
- quest/event state transition tests
- save/load and cache consistency tests
- content-schema validation tests
- blockchain-state sync tests

## Security/Abuse Checks
- Avoid mechanics that require trusting the client for canonical PvP results.
- Require future deterministic replay/command validation for combat.
- Treat economy, item minting, ownership, progression, and expansion approval as security-sensitive systems.
- Keep anti-cheat, abuse resistance, and governance-spam controls visible for later phases.

## Clean-Room Checks
- Do not copy original code, data structures, resource formats, maps, names, text, lore, item lists, enemy lists, class names, stat tables, formulas, or UI messages.
- Use only broad design categories observed in Phase 01.
- Invent new stat models, combat math, skill taxonomy, item system, party model, factions, world progression, economy, and quest/event logic.
- Mark all formulas as provisional and original.

## Blockchain/World-State Checks
- Define canonical world data as chain-governed records or approved manifests.
- Keep client/local runtime data separate from canonical state.
- Do not select a chain in Phase 02.
- Do not design chain-specific smart contracts in Phase 02.
- Prepare mechanics so Phase 03/04 can decide which data belongs on-chain, content-addressed, indexed, or local-only.

## GUI/Client Checks
- Define mechanics in a renderer-neutral way.
- Ensure mechanics can support mobile touch, desktop keyboard/mouse, controller input, and future GUI adapters.
- Avoid UI layouts that depend on the DOS games.
- Preserve room for safe manifest-driven GUI/content presentation later.

## Crash/Bug Reporting Checks
- Identify future diagnostic fields needed by mechanics: current map/zone, encounter ID, seed, command log, actor state, content manifest version, protocol version, and sync status.
- Do not build telemetry in this phase.

## Risks
- Mechanics are intentionally unbalanced until playtested.
- Chain selection is not complete, so on-chain/off-chain boundaries are provisional.
- No executable prototype exists yet.
- Original DOS mechanics remain unknown at exact formula level and should stay unknown for clean-room safety.
- PvP, economy, governance, and UGC require later security design.

## Done Criteria
Phase 02 is complete when:
- `PHASE_02_ROADMAP.md` exists.
- `MECHANICS_SPEC.md` exists and defines original mechanics across required RPG/tactical systems.
- The spec explicitly separates canonical blockchain-world data from engine runtime state.
- The spec avoids copying protected expression from the DOS games.
- `ROADMAP_STATUS.md`, `CHANGELOG.md`, `DECISIONS.md`, and `GAPS_FOR_CODEX.md` are updated.
- No engine, blockchain, GUI, or gameplay code has been created.

## Updates Required After Completion
Files updated after completion:
- `ROADMAP_STATUS.md`
- `CHANGELOG.md`
- `DECISIONS.md`
- `GAPS_FOR_CODEX.md`
- `README.md`
- `BUILD_ROADMAP.md`
