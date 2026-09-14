# Repo Brief

Compact context anchor for Codex, Serena, Obsidian, and delegated backend workers. Keep this brief linked from notes rather than copying large repo content into Obsidian.

## Purpose

FrontierBattle is a clean-room, canon-driven tactical RPG / universe protocol scaffold. Current work advances Phase 21 production-readiness software while preserving authority boundaries: client/runtime previews are not canonical, indexer/database mirrors are rebuildable, validator decisions are prebroadcast evidence, and settlement becomes canonical only after confirmed chain execution.

## Stack

- Godot 4.x client scaffold under `apps/godot-client/project`.
- TypeScript + Node tooling for operator CLIs, validators, indexer APIs, telemetry, release evidence, and gameplay matrices.
- Solidity + Foundry contracts under `chain/contracts`.
- Python 3.11 validation harnesses under `tests/run_phase*_tests*.py`.
- Vitest for TypeScript tests; Godot headless scripts for client scaffold checks.
- Postgres-oriented indexer persistence and rebuild tooling; real production DBs remain external.

## Important Entrypoints

- Control docs: `SOURCE_OF_TRUTH_INDEX_PHASE21_20260521.md`, `ROADMAP_STATUS_PHASE21_20260521.md`, `GAPS_FOR_CODEX_PHASE21_20260521.md`, `CODEX_IMPLEMENTATION_BACKLOG_PHASE21_20260521.md`.
- Canon/content: `content/canon-packages/dev/dev_seed_universe_package.json`, `content/schemas`, `content/*-fixtures`.
- Client: `apps/godot-client/project/project.godot`, `apps/godot-client/project/src`, `apps/godot-client/project/tests`.
- Contracts: `chain/contracts/src`, `chain/contracts/test`, `chain/contracts/script`, `chain/contracts/foundry.toml`.
- Indexer/API: `indexer/runtime`, `indexer/api`, `indexer/persistence`.
- Operator tools: `tools/settlement`, `tools/indexer`, `tools/contracts`, `tools/release`, `tools/production-evidence`.
- Repo AI anchors: `docs/ai/ARCHITECTURE_MAP.md`, `docs/ai/API_CONTRACTS.md`, `docs/ai/HANDOFF_LOG.md`.

## Commands

- Use RTK for noisy commands: `rtk npm run ...`, `rtk git status`, `rtk git diff --stat`.
- Install: `npm install` only when dependencies are absent or intentionally refreshed.
- Typecheck: `rtk npm run typecheck`.
- TypeScript tests: `rtk npm test` or targeted `rtk npm run test:<name>`.
- Phase validators: `rtk npm run validate:phase19-21`, `rtk npm run validate:phase06-21`.
- Contracts: `rtk npm run build:contracts`, `rtk npm run test:contracts`, `rtk npm run test:contracts:gas`.
- Godot: `rtk npm run build:godot:headless`, `rtk npm run test:godot:phase`.
- Retrofit/gap checks: `rtk npm run retrofit:validate`, `rtk npm run gap:validate`.
- Full local gate: `rtk npm run release:local`.

## Data / Auth / External Services

- Local `.env.local` may contain placeholders only; real secrets must stay uncommitted.
- Common env keys: `BASE_SEPOLIA_RPC_URL`, `DEPLOYER_PRIVATE_KEY`, `BASESCAN_API_KEY`, `DATABASE_URL`, `PHASE08_INDEXER_DATABASE_URL`, release/signing PEM path variables.
- Base Sepolia/Base mainnet RPCs, deployer keys, managed secrets, production DBs, storage/CDN, audits, app-store approvals, and legal/privacy/security approvals are external evidence, not local proof.
- Indexer and telemetry reports must redact URLs/secrets and keep mirror/readiness outputs non-canonical unless backed by deployed evidence.

## Do Not Touch Without Approval

- Secrets, `.env` files, deployer keys, signing keys, RPC credentials, production databases/services, deployment credentials, and external approval artifacts.
- Unrelated UI/branding/assets or broad design changes delegated to backend workers.
- Generated/vendor/local state: `node_modules`, `.serena/cache`, `.obsidian`, Godot `.godot/.import`, Foundry `out/cache/broadcast`, `chain/contracts/lib`, release artifacts, dated `production-evidence/phase21/20*/` output.
- Destructive git operations such as `git reset --hard`, `git checkout --`, or deleting files without explicit approval.

## Current Unknowns / TODOs

- Confirm exact production hosting provider(s), vault, database, CDN/storage, and telemetry/symbolication services before wiring deployment docs.
- Keep Base Sepolia/mainnet claims separated from local mock/dry-run evidence.
- Refresh this brief when Phase 21 control docs are superseded or when a real production environment is provisioned.