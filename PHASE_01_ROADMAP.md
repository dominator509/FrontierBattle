# PHASE 01 ROADMAP

## Phase Goal
Perform a clean-room, high-level forensic analysis of the attached DOS archives. The goal is to understand broad architecture, file families, platform assumptions, and gameplay-system categories without decompiling, translating, or copying original code/assets/text/data.

## Required Inputs
- `PHASE_00_ROADMAP.md`
- `SOURCE_INVENTORY.md`
- `CLEAN_ROOM_POLICY.md`
- `README.md`
- `BUILD_ROADMAP.md`
- `ROADMAP_STATUS.md`
- `GAPS_FOR_CODEX.md`
- Attached DOS archives:
  - `Buck-Rogers-Countdown-to-Doomsday_DOS_EN.zip`
  - `Buck-Rogers-Matrix-Cubed_DOS_EN.zip`

## Required Outputs
- `PHASE_01_ROADMAP.md`
- `REVERSE_ENGINEERING_REPORT.md`
- Updated `DECISIONS.md`
- Updated `GAPS_FOR_CODEX.md`
- Updated `ROADMAP_STATUS.md`
- Updated `CHANGELOG.md`
- Updated `README.md`
- Updated `BUILD_ROADMAP.md`

## Task Checklist
- [x] Reconfirm clean-room constraints before analysis.
- [x] Reconcile Phase 01 against Phase 00 docs.
- [x] Inspect archive contents using metadata/static classification only.
- [x] Identify likely program binaries, overlays, data bundles, graphics resources, audio resources, save/runtime data, and unknown file families.
- [x] Infer broad engine architecture without decompiling or translating code.
- [x] Infer broad gameplay systems from safe metadata and generic UI/system strings only.
- [x] Identify modernization opportunities.
- [x] Identify what should be preserved conceptually, modernized, or discarded.
- [x] Record uncertainties and unverified items in `GAPS_FOR_CODEX.md`.
- [x] Update project status/control documents.

## Coding Tasks
No new engine, blockchain, GUI, or tooling code will be created in this phase.

Allowed technical actions:
- Open ZIP manifests.
- Extract temporary working copies for metadata inspection only.
- Use safe file-type checks, filename grouping, byte-signature checks, and limited generic string searches.

Forbidden technical actions:
- Decompile executables or overlays.
- Translate old code behavior line-by-line.
- Decode, extract, reproduce, or export original maps/assets for reuse.
- Generate drop-in-compatible replacement files for the original games.

## Documentation Tasks
- Create `REVERSE_ENGINEERING_REPORT.md`.
- Update `DECISIONS.md` with Phase 01 clean-room analysis decisions.
- Update `GAPS_FOR_CODEX.md` with remaining forensic uncertainties.
- Update `ROADMAP_STATUS.md`, `CHANGELOG.md`, `README.md`, and `BUILD_ROADMAP.md`.

## Testing Tasks
No runtime tests are required in this phase.

Validation is limited to:
- Confirming archives can be opened.
- Confirming file categories at a metadata level.
- Confirming no new code/assets/content were copied into the new project.

## Security/Abuse Checks
- Do not execute DOS binaries.
- Do not run unknown binary payloads.
- Treat all binary resources as untrusted historical material.
- Do not expose private keys, credentials, or wallet assumptions because no blockchain implementation exists yet.

## Clean-Room Checks
- Analysis remains conceptual.
- Original names, lore, dialogue, maps, sprites, audio, and stat tables are not reused.
- Original formats are not adopted as the new production format.
- Any useful idea must be re-expressed later as an original Phase 02 mechanics abstraction.

## Blockchain/World-State Checks
- No blockchain stack is selected in Phase 01.
- The future blockchain world remains the intended canonical source of truth.
- DOS local save/data files are treated only as historical examples of non-canonical local storage.

## GUI/Client Checks
- DOS display/input limitations are noted only to inform future modernization.
- No original UI layout, art, text, or assets are copied.
- Future GUI updates must remain manifest/config driven, not unsafe executable self-updates.

## Crash/Bug Reporting Checks
- Note that the DOS archives show no modern telemetry/crash reporting system.
- Future crash/bug reporting is deferred to Phase 18.

## Risks
- No readable source code is present in the archives.
- Binary file roles are inferred, not proven.
- Some strings visible in binaries may reveal generic systems, but they cannot be copied as product text.
- Compiler/language identification is probable, not definitive.
- Running or deeper reverse engineering could create legal/safety risks and is not required for the clean-room product.

## Done Criteria
Phase 01 is complete when:
- `PHASE_01_ROADMAP.md` exists.
- `REVERSE_ENGINEERING_REPORT.md` exists.
- The report summarizes high-level architecture, systems, limitations, and modernization opportunities.
- No source code or proprietary content has been copied.
- `DECISIONS.md`, `GAPS_FOR_CODEX.md`, `ROADMAP_STATUS.md`, `CHANGELOG.md`, `README.md`, and `BUILD_ROADMAP.md` are updated.
- Phase 02 is identified as the next required phase.

## Updates Required After Completion
- `ROADMAP_STATUS.md`
- `CHANGELOG.md`
- `DECISIONS.md`
- `GAPS_FOR_CODEX.md`
