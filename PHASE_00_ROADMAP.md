# PHASE 00 ROADMAP

## Phase Goal
Establish a clean, legally safer project foundation by inventorying all attached source material before any design, reverse engineering, or coding begins.

## Required Inputs
- `clean_room_blockchain_tactical_rpg_master_prompt.md`
- `Buck-Rogers-Countdown-to-Doomsday_DOS_EN.zip`
- `Buck-Rogers-Matrix-Cubed_DOS_EN.zip`

## Required Outputs
- `PHASE_00_ROADMAP.md`
- `SOURCE_INVENTORY.md`
- `CLEAN_ROOM_POLICY.md`
- `README.md`
- `BUILD_ROADMAP.md`
- `ROADMAP_STATUS.md`
- `GAPS_FOR_CODEX.md`
- `DECISIONS.md`
- `CHANGELOG.md`
- `ARCHIVE_MANIFEST.csv`

## Task Checklist
- [x] Confirm clean-room rules for all future analysis.
- [x] Confirm the engine and blockchain world protocol are separate layers.
- [x] Confirm blockchain world state is the canonical source of truth.
- [x] Confirm that existing popular/fast chains must be evaluated before selecting one.
- [x] Detect attached files.
- [x] Inventory archive names, sizes, hashes, file counts, and extension counts.
- [x] Classify likely file roles at a high level.
- [x] Identify likely source files, assets, maps, data files, binaries, save files, and unknown formats.
- [x] Record gaps and Codex follow-up needs.
- [x] Avoid coding or building the new engine.

## Coding Tasks
- [x] No engine/game/protocol code created in this phase.
- [x] Created a machine-readable `ARCHIVE_MANIFEST.csv` for future inspection.

## Documentation Tasks
- [x] Create initial project docs listed above.
- [x] Record clean-room limits.
- [x] Record archive-level source inventory.
- [x] Record project roadmap and current status.

## Testing Tasks
- [x] Confirm archives can be opened as ZIP files.
- [x] Confirm file counts and extension summaries can be read.
- [ ] No binary format decoding performed yet.
- [ ] No executable execution performed.

## Security/Abuse Checks
- Treat all attached binaries and archive contents as untrusted.
- Do not execute DOS binaries in this environment.
- Do not publish or reuse proprietary assets, text, names, lore, or binaries.
- Do not put private data, wallet secrets, crash logs, or proprietary content on-chain.

## Clean-Room Checks
- Inventory uses filenames, sizes, extensions, and coarse roles only.
- No code was copied, translated, or reimplemented.
- No assets were extracted for reuse.
- Original names/lore are treated as source material only, not as new-project IP.

## Blockchain/World-State Checks
- The new project will model canonical world data as blockchain-approved state.
- Local game clients will verify, cache, and render world state but will not become the canonical source.
- Chain selection is deferred until Phase 04 after a decision report.

## GUI/Client Checks
- No GUI client is designed yet.
- Future GUI updates must be manifest/config driven, not unsafe executable self-updates.

## Crash/Bug Reporting Checks
- No telemetry implementation yet.
- Future bug/crash reports must redact secrets and remain off-chain by default.

## Risks
- The archives appear to contain compiled binaries and binary data, not readable source code.
- File roles are inferred from names/extensions and require later validation.
- Original license status is unknown; assume restrictive copyright.
- Reverse engineering must remain conceptual and clean-room.
- Blockchain requirements are ambitious and require practical MVP/production/future separation.

## Done Criteria
- Phase 00 docs are created.
- Attached material is inventoried at a high level.
- No engine coding has begun.
- Known gaps are recorded.

## Updates Required After Completion
- `ROADMAP_STATUS.md`
- `CHANGELOG.md`
- `DECISIONS.md`
- `GAPS_FOR_CODEX.md`
