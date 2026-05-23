# PHASE 03 ROADMAP

## Phase Goal
Define the new product vision as two connected but separate systems:

```text
Layer 1 — Autonomous Blockchain World Protocol
The canonical source of truth for world data, rules, registries, ownership, governance-approved content, and persistent state.

Layer 2 — Tactical/RPG Engine + Platform GUIs
The software clients that read verified world/protocol data, simulate deterministic gameplay, render the world, and let players interact with it.
```

This phase converts the Phase 02 clean-room mechanics into first-pass product architecture documents. It does **not** choose the final tech stack, select a blockchain, write smart contracts, or scaffold engine code.

## Required Inputs
- `CLEAN_ROOM_POLICY.md`
- `SOURCE_INVENTORY.md`
- `REVERSE_ENGINEERING_REPORT.md`
- `MECHANICS_SPEC.md`
- `BUILD_ROADMAP.md`
- `ROADMAP_STATUS.md`
- `DECISIONS.md`
- `GAPS_FOR_CODEX.md`
- User requirement that the engine and blockchain world remain separate layers
- User requirement that blockchain world state is canonical

## Required Outputs
- `PHASE_03_ROADMAP.md`
- `ENGINE_DESIGN_SPEC.md`
- `WORLD_DESIGN_SPEC.md`
- `COMBAT_SYSTEM_SPEC.md`
- `RPG_SYSTEM_SPEC.md`
- `BLOCKCHAIN_WORLD_PROTOCOL.md`
- Updated `ROADMAP_STATUS.md`
- Updated `CHANGELOG.md`
- Updated `DECISIONS.md`
- Updated `GAPS_FOR_CODEX.md`

## Task Checklist
- [x] Reconcile Phase 03 against prior clean-room decisions.
- [x] Confirm that no old code, assets, text, maps, names, formulas, or proprietary data will be reused.
- [x] Define the engine as a separate client/runtime layer.
- [x] Define the blockchain world protocol as the canonical state layer.
- [x] Define the world vision: regions, zones, chunks, maps, content manifests, expansion rules, and governance boundaries.
- [x] Define tactical combat vision: square-grid MVP, deterministic simulation, replay/command logs, PvE/PvP authority boundaries.
- [x] Define RPG vision: stats, progression, inventory, quests, factions, rewards, and on-chain/off-chain boundaries.
- [x] Define blockchain protocol vision without choosing a chain.
- [x] Add Phase 03 decisions.
- [x] Add Phase 03 gaps for future Codex/implementation work.
- [x] Update roadmap status and changelog.

## Coding Tasks
No coding tasks are allowed in Phase 03.

Deferred coding/scaffolding:
- Engine scaffolding begins in Phase 06 after stack and repo architecture decisions.
- Blockchain protocol scaffolding begins in Phase 07 after Phase 04 chain decision and Phase 05 repo architecture.
- Indexer/sync scaffolding begins in Phase 08.
- GUI update scaffolding begins in Phase 09.

## Documentation Tasks
- [x] Create `ENGINE_DESIGN_SPEC.md`.
- [x] Create `WORLD_DESIGN_SPEC.md`.
- [x] Create `COMBAT_SYSTEM_SPEC.md`.
- [x] Create `RPG_SYSTEM_SPEC.md`.
- [x] Create `BLOCKCHAIN_WORLD_PROTOCOL.md`.
- [x] Update project-control documents.

## Testing Tasks
No executable tests can be run in Phase 03. Testing strategy is described at the design level only.

Future required tests:
- deterministic simulation tests
- combat command replay tests
- world manifest verification tests
- content validation tests
- protocol/indexer consistency tests
- PvP desync and replay validation tests
- local cache repair tests

## Security/Abuse Checks
Phase 03 must define security posture for:
- clients not being trusted as canonical state authorities
- PvP outcomes requiring validation
- signed manifests
- governance-approved content activation
- content-addressed assets
- anti-spam and anti-sybil planning for later governance design
- no private keys, seed phrases, or secrets collected by telemetry

## Clean-Room Checks
- Use only Phase 01/02 conceptual findings.
- Do not copy legacy implementation details.
- Do not recreate proprietary maps, names, factions, lore, text, assets, balance tables, enemy lists, or item lists.
- Use original schemas and original terminology.
- Treat legacy file formats as historical clues only, not production formats.

## Blockchain/World-State Checks
- Canonical world data must come from blockchain protocol records and approved manifests.
- The engine may cache and display verified state but cannot invent canonical world truth.
- Chain selection is deferred until Phase 04.
- The protocol must support governance-approved expansion and versioned schemas.
- Heavy assets may be off-chain/content-addressed, but authoritative hashes/manifests belong on-chain.

## GUI/Client Checks
- GUI must be modular over the shared world protocol.
- Clients must support mobile-first interaction and later desktop/web/controller support.
- GUI updates must be data/layout/asset manifest driven, not unsafe executable self-updates.
- Full GUI update design is deferred to Phase 09.

## Crash/Bug Reporting Checks
- Phase 03 should preserve the requirement for app/protocol/manifest/world-state version reporting.
- Full crash/bug-reporting design is deferred to Phase 18.
- Telemetry must never collect private keys, seed phrases, wallet secrets, or unnecessary personal data.

## Risks
- The product is ambitious and can sprawl if not kept phase-gated.
- Blockchain design may become too expensive if too much moment-to-moment state is placed on-chain.
- PvP anti-cheat cannot be solved by decentralization alone.
- Mobile app-store rules constrain automatic executable updates.
- Non-programmer maintainability requires simple architecture, clear docs, and small patches.
- Chain selection is unresolved until Phase 04.
- Final production viability cannot be claimed until implementation, tests, security review, profiling, and deployment validation happen outside this design phase.

## Done Criteria
Phase 03 is complete when:
- `PHASE_03_ROADMAP.md` exists.
- `ENGINE_DESIGN_SPEC.md` exists.
- `WORLD_DESIGN_SPEC.md` exists.
- `COMBAT_SYSTEM_SPEC.md` exists.
- `RPG_SYSTEM_SPEC.md` exists.
- `BLOCKCHAIN_WORLD_PROTOCOL.md` exists.
- `ROADMAP_STATUS.md` identifies Phase 03 as complete and Phase 04 as next.
- `CHANGELOG.md`, `DECISIONS.md`, and `GAPS_FOR_CODEX.md` are updated.
- No implementation code has been created.

## Updates Required After Completion
Files updated after completion:
- `ROADMAP_STATUS.md`
- `CHANGELOG.md`
- `DECISIONS.md`
- `GAPS_FOR_CODEX.md`
