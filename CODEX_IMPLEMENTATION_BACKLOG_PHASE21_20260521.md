# CODEX IMPLEMENTATION BACKLOG — PHASE 21 — 20260521

## Implementation Principle
Work in small patches. Each patch must preserve the selected architecture and update documentation after code changes.

## Recommended Patch Order

### Patch 01 — Repository Hygiene and Dependency Baseline
- Create a real Git repository from the latest Phase 21 bundle.
- Normalize folder layout without deleting historical docs.
- Add root README/current status pointers.
- Add package manifests where missing.
- Ensure Python validation scripts run from repo root.

### Patch 02 — Godot Project Load Validation
- Open `apps/godot-client/project/project.godot` in Godot 4.x.
- Fix script parse/load issues.
- Create autoload registration for core runtime modules.
- Add headless Godot smoke test.

### Patch 03 — Deterministic Core Test Harness
- Convert scaffold tests into deterministic Godot tests.
- Validate state hashing, command logs, seeded RNG, combat board, RPG progression, and manifest verification.

### Patch 04 — TypeScript Workspace and Indexer/API Compilation
- Add package manager config.
- Add TypeScript config and lint rules.
- Compile Phase 08, 13, 16, 17, 18, and 20 scaffold modules.
- Add unit tests for event cursor, sync API, proposal tooling, telemetry API, and release tooling.

### Patch 05 — Solidity/Foundry Compilation and Tests
- Install/configure Foundry.
- Compile Phase 07 and Phase 13 contracts.
- Add access-control, event, registration, status-change, supersession, and governance lifecycle tests.
- Do not deploy to mainnet.

### Patch 06 — Canon Package End-to-End Local Flow
- Build local manifest package.
- Verify content hash.
- Serve through local API/indexer.
- Load in Godot client.
- Confirm client treats cache/indexer as non-authoritative.

### Patch 07 — Combat/RPG Evidence Pipeline
- Run deterministic combat fixture.
- Produce combat result hash.
- Apply progression candidate.
- Verify result package format.
- Do not settle ownership automatically.

### Patch 08 — Multiplayer/Session Replay Prototype
- Implement local session relay mock.
- Submit command logs.
- Detect desync.
- Produce replay evidence package.
- Simulate validator handoff.

### Patch 09 — Creator Content Validation Prototype
- Build sample content pack with Phase 17 tooling.
- Validate schemas/assets/balance warnings.
- Package proposal manifest.
- Simulate governance status lifecycle.

### Patch 10 — Release Gate Prototype
- Wire Python validation, Godot smoke tests, TypeScript tests, Foundry tests, and docs checks into a single release-gate script.

## Non-Negotiable Do-Not-Do List
- Do not rewrite the architecture wholesale.
- Do not change Base/EVM/Solidity/Godot/GDScript-first decisions without formal docs updates.
- Do not copy old proprietary game code/assets/maps/names/dialogue/data.
- Do not make clients authoritative for ownership, loot, XP, bounties, hardcore death, or settlement.
- Do not add purchasable credits or pay-for-advantage mechanics.
- Do not frame lootable combat as gambling/wagering.
