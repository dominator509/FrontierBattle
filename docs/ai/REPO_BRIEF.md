# Repo Brief

Status: generated for the Baseline v1 Trinity Retrofit pass.

## Purpose

FrontierBattle is a clean-room, canon-driven tactical RPG/universe protocol scaffold. The repo is moving Phase 21 production-readiness software forward while preserving strict authority boundaries: client/UI/runtime previews are not canonical, indexer/database mirrors are rebuildable, validator decisions are prebroadcast evidence, and settlement becomes canonical only after confirmed chain execution.

## Stack

- Godot 4.6.3 GDScript client under `apps/godot-client/project`.
- TypeScript operator tooling, validators, indexer APIs, telemetry, release evidence, and gameplay matrices.
- Solidity/Foundry contracts under `chain/contracts`.
- Python phase validators under `tests/run_phase*_tests*.py`.
- Vitest for TypeScript coverage and Godot headless scripts for client scaffold checks.

## Main Apps / Packages

- `content/canon-packages/dev/dev_seed_universe_package.json`: dev canon package and origin/species data.
- `indexer/runtime` and `indexer/api`: non-canonical read APIs for canon, settlement, economy, title, and governance mirrors.
- `tools/settlement`, `tools/indexer`, `tools/contracts`, `tools/release`: operator CLIs and evidence plumbing.
- `networking`, `telemetry`, `tools/gameplay`, `tools/rpg`, `tools/world`, `tools/visual`: local non-canonical readiness matrices.

## Main Commands

Build: `rtk npm run build:contracts`, `rtk npm run build:godot:headless`

Test: `rtk npm test`, `rtk npm run test:contracts`, `rtk npm run test:godot:phase`

Typecheck: `rtk npm run typecheck`

Full local gate: `rtk npm run release:local`

Retrofit overlay validation: `rtk npm run retrofit:validate`

## Important Constraints

- Use `rtk` for every shell command.
- Treat `SOURCE_OF_TRUTH_INDEX_PHASE21_20260521.md` and `GAPS_FOR_CODEX_PHASE21_20260521.md` as active control sources.
- Do not invent non-canonical readiness gates or production evidence.
- Build executable plumbing up to external boundaries; do not claim external proof exists without real artifacts.

## Do Not Touch Without Approval

- secrets, `.env` files, deployer keys, signing keys, RPC credentials
- production databases/services or external approvals
- unrelated UI/branding/assets
- destructive git operations such as `git reset --hard` or `git checkout --`

