# GAPS FOR CODEX — PHASE 21 — 20260521

## Current Status
Phase 21 is complete. The project is ready for coding-agent implementation, not production release.

## Top Remaining Implementation Gaps
1. Real Git repository hygiene now has a Patch 01 baseline, but the initial repository commit is still pending.
2. Godot headless bootstrap now passes with Godot 4.6.3, but full editor/runtime integration and Godot test harness work remain incomplete.
3. GDScript scaffolds have a bootstrap/autoload baseline, but deterministic Godot tests and production scene integration remain incomplete.
4. TypeScript scaffolds now typecheck and have initial unit tests, but real service wiring and broader coverage remain incomplete.
5. Solidity/Foundry contracts now compile and have initial registry tests, but broader access-control, lifecycle, gas, fuzz, audit, and deployment tests remain incomplete.
6. Canon package verification is scaffolded but not end-to-end production-ready.
7. Indexer/API services are conceptual/scaffold-level and not deployed.
8. Combat/RPG deterministic simulation needs real runtime validation and fixture expansion.
9. Multiplayer sessions, replay validation, reconnect/desync handling, relay fallback, and host migration are scaffold-level only.
10. Lootable PvP, corpse/ghost, bounty, hardcore, land/base/storage, shop, vehicle, and NFT settlement systems are not production implemented.
11. Creator/editor tooling and UDL/content manifests are scaffold-level only.
12. Telemetry backend, privacy controls, crash symbol handling, and admin triage are not production implemented.
13. CI/CD and release gates are planned but not connected to a real repository.
14. Mobile/desktop/web exports have not been executed.
15. App-store/legal/security/privacy reviews remain incomplete.

## Expected First Fix
Create a real implementation repository from the Phase 21 bundle and run the Phase 21 handoff prompt through Codex using Patch 01.

## Patch 01 Update - 2026-05-22
Repository hygiene and dependency baseline work completed locally:

- Initialized a Git repository in `C:\dev\FrontierBattle`.
- Added `.gitignore`, `package.json`, `package-lock.json`, `tsconfig.json`, `pyproject.toml`, `requirements-dev.txt`, Godot setup notes, and Foundry setup notes.
- Replaced the stale root README with current Phase 21/Patch 01 status and validation pointers.
- Restored missing scaffold files required by validation/typecheck:
  - `engine/rpg-runtime/phase11_equipment_slot_model_20260521.gd`
  - `engine/rpg-runtime/phase11_progression_resolver_20260521.gd`
  - `engine/rpg-runtime/phase11_reputation_model_20260521.gd`
  - `engine/rpg-runtime/phase11_quest_progress_model_20260521.gd`
  - `engine/rpg-runtime/phase11_progression_save_model_20260521.gd`
  - `networking/hosting/phase16_host_node_manifest_20260521.ts`

Local validation results:

- `python tests/run_phase09_tests_20260521.py` passes.
- `python tests/run_phase10_tests_20260521.py` passes.
- `python tests/run_phase11_tests_20260521.py` passes after restoring missing Phase 11 scaffold files.
- `python tests/run_phase12_tests_20260521.py` passes.
- `python tests/run_phase13_tests_20260521.py` passes.
- `python tests/run_phase19_tests_20260521.py` passes.
- `python tests/run_phase20_tests_20260521.py` passes.
- `python tests/run_phase21_tests_20260521.py` passes.
- `npm install` completed with 0 reported vulnerabilities.
- `npm run validate:phase19-21` passes.
- `npm run typecheck` passes after restoring the Phase 16 host manifest type.
- `npm test` is runnable but currently reports no test files.

Remaining setup failures discovered:

- Foundry 1.7.1 and Godot 4.6.3 were installed to PATH after Patch 01.
- `tests/run_phase14_tests_20260521.py` through `tests/run_phase18_tests_20260521.py` were recreated from validation reports and now pass.
- `forge-std` was installed locally; `forge build` and `forge test -vvv` now pass.
- Godot headless validation now passes the bootstrap scene after adding the missing non-authoritative bootstrap/autoload scripts.
- A secret-pattern scan found documentation/redaction marker references and vendored `forge-std` cheatcode/test mnemonic references, not project private keys or deployed secrets.

## Build Catch-Up Update - 2026-05-22
The local build is now caught up to the Phase 20 scaffold validation surface:

- `npm run release:local` passes.
- Phase 06-21 Python validations pass.
- Phase 14-18 validation now checks the restored schema/fixture surface for visual identity, networking, hosting, mod/content packs, and telemetry privacy, including local fixture-to-schema validation.
- Phase 19 validation now checks restored testing runtime scaffolds plus security/test registry helpers.
- TypeScript typecheck passes.
- Vitest runs 7 scaffold tests covering proposal, session validation, relay ordering, telemetry redaction, Phase 19 security/test registry boundaries, and Phase 20 release-gate blockers.
- Foundry compiles all scaffold contracts and runs 3 registry/governance tests.
- Godot headless loads the bootstrap scene successfully.

Remaining production-readiness gaps:

- Phase 20 packaging remains a scaffold gate, not signed/exported production artifacts.
- Godot still needs real gameplay scenes, deterministic Godot tests, export presets, platform export validation, and mobile/desktop/web smoke tests.
- Contracts need full unit/fuzz/property coverage, gas review, deployment scripts for local/Base Sepolia, access-control review, and audit before any mainnet use.
- Indexer/API, relay/session services, telemetry backend, creator tooling, and release infrastructure are compile-level scaffolds, not deployed services.
- Foundry reports a timestamp-lint warning in `GovernanceProposalRegistry.sol`; this is acceptable for bootstrap scaffolding but must be reviewed before production governance.
- Secret scanning should exclude or classify vendored `forge-std` test fixtures separately from project-owned code before CI starts treating these matches as release blockers.
