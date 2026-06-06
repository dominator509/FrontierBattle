# Codex Handoff Prompt - FrontierBattle Production Readiness - 2026-05-31

Copy this whole prompt into a fresh Codex chat to continue the project.

You are Codex continuing `C:\dev\FrontierBattle`. Your objective is to move FrontierBattle toward production readiness according to the committed roadmap, architecture, status, changelog, and gaps markdown files. Do not invent non-canonical work. Do not add passive readiness gates unless a roadmap/architecture file explicitly calls for that gate and it directly unblocks executable production software.

## First Principles

- Read `AGENTS.md` first. It references `C:\Users\domin\.codex\RTK.md`; every shell command in this repo must be prefixed with `rtk`.
- Work from `C:\dev\FrontierBattle`.
- Shell is PowerShell on Windows.
- Use `rg` or `rg --files` for search.
- Use `apply_patch` for manual file edits.
- Do not use destructive git commands such as `git reset --hard` or `git checkout --` unless the user explicitly requests them.
- The user wants aggressive roadmap-backed coding, not cautious loops around invented readiness gates.
- If a task requires live credentials, deployment access, audits, app-store approvals, or legal/security signoff, say so plainly and build the executable plumbing up to that boundary.
- Never fabricate external evidence. Do not claim production complete unless the evidence actually exists.

## Canonical Control Files

Use these files to choose work. If they disagree, prefer the latest phase-specific file and record the discrepancy if it matters.

- `SOURCE_OF_TRUTH_INDEX_PHASE21_20260521.md`
- `ARCHITECTURE.md`
- `ENGINE_DESIGN_SPEC.md`
- `MECHANICS_SPEC.md`
- `RPG_SYSTEM_SPEC.md`
- `COMBAT_SYSTEM_SPEC.md`
- `WORLD_DESIGN_SPEC.md`
- `BLOCKCHAIN_WORLD_PROTOCOL.md`
- `SMART_CONTRACT_SPEC.md`
- `ON_CHAIN_DATA_SCHEMA.md`
- `NETWORKING_MODEL_PHASE15_20260521.md`
- `SESSION_VALIDATION_MODEL_PHASE15_20260521.md`
- `DECENTRALIZED_HOSTING_SPEC_PHASE16_20260521.md`
- `HOSTING_SECURITY_MODEL_PHASE16_20260521.md`
- `GOVERNANCE_SPEC_PHASE13_20260521.md`
- `EDITOR_AND_MODDING_SPEC_PHASE17_20260521.md`
- `BUG_REPORTING_AND_CRASH_TELEMETRY_PHASE18_20260521.md`
- `TEST_PLAN_PHASE19_20260521.md`
- `SECURITY_PHASE19_20260521.md`
- `PRODUCTION_PACKAGING_PLAN_PHASE20_20260521.md`
- `BUILD_ROADMAP_PHASE21_20260521.md`
- `PHASE_21_ROADMAP_PHASE21_20260521.md`
- `ROADMAP_STATUS_PHASE21_20260521.md`
- `GAPS_FOR_CODEX_PHASE21_20260521.md`
- `PRODUCTION_EVIDENCE_STATUS_PHASE21_20260526.md`
- `FINAL_PROJECT_STATUS_PHASE21_20260521.md`
- `CHANGELOG.md`
- `CHANGELOG_PHASE21_20260521.md`

## User Preference

The user has been very clear:

- Continue coding the next roadmap-backed item.
- Do not hallucinate tasks.
- Do not add non-canonical gates/artifacts as a substitute for implementation.
- Do not be gunshy. Implement aggressively, verify, fix mistakes quickly, commit, push, and check CI.
- If there are no remaining items in `GAPS_FOR_CODEX_PHASE21_20260521.md`, continue to the next best production-readiness task grounded in the roadmap/architecture files.

## Git And CI State At Handoff

- Repo path: `C:\dev\FrontierBattle`
- Branch: `main`
- Remote: `https://github.com/dominator509/FrontierBattle.git`
- GitHub repo: `dominator509/FrontierBattle`
- Latest pushed code commit before the settlement-validator monitor probe patch:
  - `36ed6ac50a4cc332dc7222045de6408338f8c5fb`
  - `Wire risk policy into settlement validator`
- Latest known remote CI proof before the settlement-validator monitor probe patch:
  - GitHub Actions run `26766181803`
  - URL: `https://github.com/dominator509/FrontierBattle/actions/runs/26766181803`
  - Conclusion: success
- If this handoff file has been committed, inspect `git log --oneline -5` and `gh run list` for the newer exact commit/run.

Useful git/CI commands:

```powershell
rtk git status --short
rtk git log --oneline -12
rtk gh run list --repo dominator509/FrontierBattle --branch main --limit 5 --json databaseId,headSha,status,conclusion,workflowName,url,createdAt
rtk gh run watch <run-id> --repo dominator509/FrontierBattle --exit-status
rtk gh run view <run-id> --repo dominator509/FrontierBattle --json conclusion,status,headSha,databaseId,url
```

## Current Verified Local Commands

These passed during the latest Godot production-scene contrast validation work:

```powershell
rtk npm run typecheck
rtk npm test
rtk npm run release:local
```

Before pushing a future commit, rerun the full gates:

```powershell
rtk npm test
rtk npm run release:local
```

`npm run release:local` currently runs:

- Phase 06-21 Python validations.
- TypeScript typecheck.
- Vitest.
- Foundry build/tests/gas snapshot/deploy dry-run.
- Godot phase scaffold checks.
- Godot headless bootstrap.

Current known counts:

- Vitest: 206 tests passing.
- Foundry: 36 tests passing in full contract run.
- Godot phase scaffold: 31 checks passing, including Phase 21 integrated gameplay flow production-scene contrast/high-contrast validation, resolved focus-link validation, pressed-signal action binding coverage, production control-state synchronization, and scaled-text rendered layout coverage.

Foundry may emit source-parser or Etherscan config warnings during local dry-run workflows, but the current gate exits 0 when healthy.

## Recent Completed Production-Readiness Work

The last implementation lane focused on on-chain settlement, production economy integration, final balances, exports/signing support, anti-cheat replay enforcement, and operator plumbing.

Recent commits:

- `80d1c57` - `Add supervised indexer start`
- `bafae07` - `Add title-aware database dry-run evidence`
- `17f9f7f` - `Add title mirror read endpoints`
- `66d4f05` - `Persist title registry mirrors`
- `6f3e129` - `Add indexer startup smoke CLI`
- `2f065c7` - `Add indexer runtime env CLI`
- `59406fd` - `Add settlement package operator CLI`
- `4726859` - `Add settlement execution orchestration CLI`
- `e72b431` - `Add Docker Postgres dry-run evidence`
- `7fd64f3` - `Add Base Sepolia indexer handoff evidence`
- `e909070` - `Record Base Sepolia deployment evidence`
- `36ed6ac` - `Wire risk policy into settlement validator`
- `0710991` - `Add Phase 15 risk and export evidence cleanup`
- `c7d98ab` - `Add hosted settlement validator service`
- `97cdea9` - `Record Phase 21 external evidence attempt`
- `d0aad09` - `Add public verification bundle CLI`
- `9a39e36` - `Add canon package signing CLI`
- `87cdf59` - `Add release manifest signing CLI`
- `abaedd6` - `Persist settlement reconciliation diffs`
- `b3b6123` - `Add settlement confirmation reconciliation CLI`
- `962a37e` - `Add settlement broadcast execution CLI`
- `338daf1` - `Add settlement validator operator CLI`
- `f1a762a` - `Add settlement validator anti-fraud service`
- `fde068b` - `Add settlement event indexer bridge`
- `29b0365` - `Add settlement registry and signing packages`
- `d29bd3e` - `Add Phase 15 anti-cheat replay enforcement`

## Important Implemented Files

On-chain contracts and deployment:

- `chain/contracts/src/SettlementRegistry.sol`
- `chain/contracts/src/TitleRegistry.sol`
- `chain/contracts/script/DeployPhase07Registries.s.sol`
- `chain/contracts/script/DeployPhase07Local.s.sol`
- `chain/contracts/script/DeployPhase07BaseSepolia.s.sol`
- `chain/contracts/test/SettlementRegistry.t.sol`

Settlement/economy tooling:

- `tools/settlement/phase21_on_chain_settlement_package_20260531.ts`
- `tools/settlement/phase21_settlement_validator_service_20260531.ts`
- `tools/settlement/phase21_settlement_validator_cli_20260531.ts`
- `tools/settlement/phase21_settlement_validator_http_server_20260531.ts`
- `tools/settlement/phase21_settlement_validator_policy.example.json`
- `tools/settlement/phase21_settlement_broadcast_cli_20260531.ts`
- `tools/settlement/phase21_settlement_confirm_cli_20260531.ts`
- `tools/settlement/phase21_settlement_execute_cli_20260604.ts`
- `tools/settlement/phase21_settlement_package_cli_20260604.ts`
- `tools/release/phase21_release_export_signing_20260531.ts`

Indexer and persistence:

- `indexer/settlement/phase21_settlement_event_indexer_20260531.ts`
- `indexer/title/phase21_title_event_indexer_20260604.ts`
- `indexer/persistence/migrations/20260531_phase21_settlement_indexer_postgres.sql`
- `indexer/persistence/phase21_postgres_settlement_writer_20260531.ts`
- `indexer/persistence/phase21_postgres_title_writer_20260604.ts`
- `indexer/persistence/phase08_postgres_verified_record_writer_20260524.ts`
- `indexer/persistence/phase08_node_postgres_transaction_runner_20260524.ts`
- `indexer/persistence/phase08_retrying_transaction_runner_20260524.ts`

Runtime/API areas to inspect before wiring more:

- `tools/indexer/phase21_indexer_start_cli_20260604.ts`
- `tools/indexer/phase21_indexer_startup_smoke_cli_20260604.ts`
- `tools/indexer/phase21_indexer_runtime_env_cli_20260604.ts`
- `tools/indexer/phase21_indexer_container_package_cli_20260604.ts`
- `tools/indexer/phase21_indexer_compose_smoke_cli_20260604.ts`
- `tools/indexer/phase21_mock_base_sepolia_rpc_server_20260604.ts`
- `deploy/indexer/Dockerfile`
- `tools/indexer/phase21_indexer_rebuild_script_cli_20260604.ts`
- `tools/indexer/phase21_settlement_rebuild_from_chain_cli_20260604.ts`
- `tools/indexer/phase21_title_rebuild_from_chain_cli_20260604.ts`
- `tools/indexer/phase21_indexer_monitor_cli_20260531.ts`
- `tools/release/phase21_godot_export_execution_cli_20260531.ts`
- `tools/contracts/phase21_contract_gas_review_package_cli_20260601.ts`
- `tools/contracts/phase21_base_sepolia_deploy_cli_20260603.ts`
- `production-evidence/phase21/20260604/base-sepolia-deployment-artifact.json`
- `production-evidence/phase21/20260604/base-sepolia-indexer-handoff.json`
- `production-evidence/phase21/20260604/base-sepolia-post-deploy-check.json`
- `production-evidence/phase21/20260604/base-sepolia-source-verification.json`
- `indexer/runtime/phase08_indexer_http_server_20260526.ts`
- `indexer/runtime/phase08_indexer_service_runtime_20260524.ts` (dispatches Phase 08 canon/health plus Phase 21 settlement/economy/title routes)
- `indexer/runtime/phase08_indexer_runtime_config_20260524.ts`
- `indexer/api/phase21_title_sync_endpoint_20260604.ts`
- `indexer/api/phase21_settlement_sync_endpoint_20260531.ts`
- `indexer/api/phase08_verified_canon_sync_endpoint_20260524.ts`
- `indexer/observability/phase08_indexer_health_endpoint_20260524.ts`

Tests:

- `tests/phase_scaffold.test.ts`

Docs updated during recent work:

- `GAPS_FOR_CODEX_PHASE21_20260521.md`
- `CHANGELOG.md`
- `CHANGELOG_PHASE21_20260521.md`

## Current Operator Settlement Flow

The executable path now exists locally/operator-side:

1. Build deterministic settlement package in TypeScript.
   - Library: `buildPhase21OnChainSettlementPackage`.
   - Produces SettlementRegistry call args, final balances, final balance root, replay/result/evidence hashes, and package hash.

```powershell
rtk npm run settlement:package -- --input settlement-package-input.json --out settlement-package.json --report settlement-package-report.json --pretty
```

2. Validate package against validator/economy anti-fraud policy and optional indexer mirror.

```powershell
rtk npm run settlement:validate -- --package settlement-package.json --policy validator-policy.json --indexer-diff settlement-indexer-diff.json --out validator-decision.json --pretty
```

3. Dry-run broadcast against RPC.

```powershell
rtk npm run settlement:broadcast -- --package settlement-package.json --decision validator-decision.json --mode dry-run --rpc-url <rpc> --out broadcast-receipt.json --pretty
```

4. Submit Base Sepolia broadcast when funded RPC/key/registry are available.

```powershell
rtk npm run settlement:broadcast -- --package settlement-package.json --decision validator-decision.json --mode base-sepolia --rpc-url <rpc> --private-key <key> --out broadcast-receipt.json --pretty
```

5. Confirm and decode settlement/economy logs.

```powershell
rtk npm run settlement:confirm -- --broadcast-receipt broadcast-receipt.json --rpc-url <rpc> --out confirmation.json --pretty
```

or:

```powershell
rtk npm run settlement:confirm -- --tx-hash <0x...> --rpc-url <rpc> --out confirmation.json --pretty
```

6. Persist decoded settlement/economy diff and live title mirrors.
   - Library: `Phase21PostgresSettlementWriter`.
   - Title mirror library: `Phase21PostgresTitleWriter`.
   - Migration: `indexer/persistence/migrations/20260531_phase21_settlement_indexer_postgres.sql`.
   - CLI: `npm run settlement:persist`.
   - Runtime ingestion also writes confirmed SettlementRegistry logs through the Phase 21 Postgres settlement writer when deployed runtime env is configured.
   - `npm run indexer:settlement-rebuild` can replay SettlementRegistry logs over an explicit block range and recover the rebuildable settlement/economy mirrors into Postgres.
   - Runtime ingestion also watches TitleRegistry logs, refreshes `getTitle(titleId)` at the event block, and writes full non-canonical title rows into `phase21_title_records`.
   - `npm run indexer:title-rebuild` can replay TitleRegistry logs over an explicit block range and recover the rebuildable title mirror into Postgres.

The preferred Base Sepolia recovery setup is to generate both rebuild commands from the handoff:

```powershell
rtk npm run indexer:rebuild-script -- --handoff production-evidence/phase21/20260604/base-sepolia-indexer-handoff.json --rpc-url <rpc> --database-url <postgres-url> --confirmation-depth 12 --out indexer-rebuild.ps1 --report indexer-rebuild-report.json --pretty
```

Add `--to-block <latest-safe-block>` to override RPC-head derivation. When `--to-block` is omitted, the command probes `eth_blockNumber` and uses `head - confirmationDepth` so delayed Base Sepolia logs are not treated as immediately final.

```powershell
rtk npm run indexer:settlement-rebuild -- --rpc-url <rpc> --settlement-registry <address> --chain-id 84532 --from-block <start> --to-block <end> --database-url <postgres-url> --out settlement-rebuild-report.json --pretty
```

```powershell
rtk npm run indexer:title-rebuild -- --rpc-url <rpc> --title-registry <address> --chain-id 84532 --from-block <start> --to-block <end> --database-url <postgres-url> --out title-rebuild-report.json --pretty
```

7. Orchestrate validation, broadcast, delayed confirmation polling, and optional persistence.

```powershell
rtk npm run settlement:execute -- --package settlement-package.json --policy validator-policy.json --indexer-diff settlement-indexer-diff.json --mode base-sepolia --rpc-url <rpc> --private-key <key> --confirmation-attempts 12 --confirmation-delay-ms 5000 --out settlement-execute-report.json --pretty
```

- The command validates, broadcasts, polls confirmation for delayed receipt/log availability, and optionally persists when `--database-url`, `DATABASE_URL`, or `PHASE08_INDEXER_DATABASE_URL` is configured.
- It preserves that validator decisions are prebroadcast evidence and indexer persistence is a rebuildable mirror; on-chain `SettlementRegistry.recordSettlement` confirmation remains the settlement finality source.

## Authority Boundaries To Preserve

- Client is never canonical settlement authority.
- Indexer/database are rebuildable mirrors, not canonical chain authority.
- Validator decisions are prebroadcast approval evidence, not canonical finality.
- Settlement is canonical only after successful on-chain `SettlementRegistry.recordSettlement` execution and confirmation.
- Do not commit production keys, RPC secrets, deployer keys, signing keys, audit reports that are not real, or private credentials.
- Broadcast/confirmation receipts can be evidence, but do not mark production complete without real transaction/deployment evidence.

## Current Base Sepolia Contract Evidence

- A real Base Sepolia deployment exists for commit `6d7624f89eb488f2937a4deeb64967a93b672362`.
- Evidence files are under `production-evidence/phase21/20260604/`.
- Deployment block: `42410070`.
- First deployment transaction: `0x0eb85ee5b68f1c131508af48828b919dd322f185a8591a893af039cc112af468`.
- Governance/guardian: `0x5f373beac5ce4deb8903cf629bea1bdf6e85c1df`.
- SettlementRegistry: `0x5cbbee1d8ead414032fb65e9f06fc1ba4b7c7d2a`.
- TitleRegistry: `0x302ec11551a1bb21c5b33a64a75aef2f726f6522`.
- `base-sepolia-source-verification.json` reports `status: "verified"` with all five contracts verified.
- `base-sepolia-post-deploy-check.json` reports `status: "passed"`.
- `base-sepolia-indexer-handoff.json` reports `status: "ready_for_runtime"`, uses log lookback `24`, and sets `PHASE08_INDEXER_DEPLOYMENT_START_BLOCK` to `42410046`.
- `npm run indexer:runtime-env` can now combine that handoff with real operator RPC/database inputs and write a PowerShell env script ending in `rtk npm run start:indexer`.
- Runtime-env reports redact RPC/database secrets and block redacted connection strings before writing startup scripts.
- `npm run indexer:container-package` can validate `deploy/indexer/Dockerfile`, combine the handoff with real operator RPC/database inputs, and write a container env-file plus redacted docker build/run report for the supervised indexer runtime. Add `--compose-out <compose.yml> --compose-postgres --compose-mock-rpc` for a local Docker Compose rehearsal with Postgres and a Base Sepolia mock RPC; add `--compose-mock-rpc-logs <logs.json>` to mount deterministic local JSON-RPC log fixtures into the mock sidecar. This remains local rehearsal evidence, not live Base Sepolia log evidence, deployed production database proof, or hosted service proof.
- `npm run indexer:compose-smoke` can execute that generated Compose package end to end, polling the indexer container, verifying supervised startup-smoke log markers, optionally proving the HTTP health endpoint with `--health-url`, optionally proving Phase 08/21 API route reachability with `--api-base-url`, optionally asserting expected settlement/economy mirror rows with `--expect-settlement-id` plus `--expect-economy-account`/`--expect-economy-asset-id`/`--expect-economy-balance`, and tearing the stack down by default. Local mock-RPC/Postgres compose smoke has passed with non-empty fixture logs, live worker ingestion, Postgres persistence, expected settlement/economy API mirror checks, health endpoint reachability, Phase 08 canon sync plus Phase 21 settlement/economy/title route proof, and a not-ready local rehearsal warning, but this is not hosted deployment, deployed monitoring, or live-chain log evidence.
- `tools/indexer/phase21_mock_base_sepolia_rpc_server_20260604.ts` now supports `MOCK_BASE_SEPOLIA_LOGS_PATH`; its `eth_getLogs` response filters fixture logs by address, block range, and topics so local Compose rehearsals can move toward non-empty deterministic chain data without fabricating live-chain evidence.
- `npm run indexer:startup-smoke` can validate the exact runtime env before startup by probing JSON-RPC `eth_chainId`/`eth_blockNumber` and Postgres `SELECT 1`, with redacted reports and chain-ID mismatch failure.
- `npm run start:indexer` now runs the supervised start path: startup smoke must pass before the Phase 08/21 HTTP runtime launches. `npm run start:indexer:http` remains available as the raw HTTP runtime entry for diagnostics.
- `npm run indexer:rebuild-script` can use the Base Sepolia indexer handoff plus either an explicit latest safe block or RPC-head-minus-confirmation-depth derivation to generate both registry replay commands without hand-copying deployment addresses.
- `npm run indexer:settlement-rebuild` can use the SettlementRegistry address plus deployment start block/lookback to replay delayed or historical SettlementRegistry logs into the rebuildable Postgres settlement/economy mirrors.
- `npm run indexer:title-rebuild` can use the TitleRegistry address plus deployment start block/lookback to replay delayed or historical TitleRegistry logs into the rebuildable Postgres title mirror.
- The deployer key used during this manual run was exposed in chat by the user and must not be treated as production key custody evidence.

## Current Docker Postgres Database Evidence

- Local isolated Docker Postgres evidence exists under `production-evidence/phase21/20260604/`.
- `indexer-database-dry-run-docker.json` reports `status: "passed"` for combined Phase 08 canon-record and Phase 21 settlement/economy migrations plus probe writes from the earlier schema state.
- `indexer-database-docker-backup.sql` is a `pg_dump --inserts` backup generated from the dry-run database.
- `indexer-restore-drill-docker.json` reports `status: "passed"` with all required Phase 08/21 tables present and counted.
- `indexer-database-dry-run-docker-title.json` reports `status: "passed"` for the current schema with `phase21_title_probe_write_dry_run_executed`.
- `indexer-database-docker-backup-title.sql` is a fresh insert-form dump from the title-aware dry-run database.
- `indexer-restore-drill-docker-title.json` reports `status: "passed"` with `phase21_title_records` present and `rowCounts.phase21_title_records: 1`.
- The migration executors now guard checksum drift before migration execution and tolerate fresh databases with no journal table.
- The restore drill now strips psql-only dump meta-command lines and schema-qualifies verification counts.
- This is local Docker proof only, not deployed production database or external DR approval evidence.

## Current Client/Godot Integration Evidence

- `CLIENT_GODOT_ENGINE_POLISH_SUBROADMAP_PHASE21_20260605.md` records the numbered client/Godot polishing roadmap for broader scene integration, combat -> RPG -> world -> settlement handoff flow, deterministic runtime tests, UI/accessibility/localization smoke, and mobile/desktop/web smoke.
- `apps/godot-client/project/src/runtime/phase21_gameplay_flow_view_20260605.gd` composes the existing Phase 10 combat view, Phase 11 progression view, Phase 12 world map view, and Phase 15 settlement pipeline client into one deterministic local flow.
- `apps/godot-client/project/tests/PhaseScaffoldTestRunner.gd` now proves 31 checks, including stable integrated flow hashes, validator/indexer review requirements, settlement-candidate recommendation only, client non-canonical/non-settlement authority, non-canonical client indexer-readiness request planning, executable-safe Godot HTTP POST request specs, blocked credentialed indexer URLs, `Phase21IndexerHttpClient` execution-plan/result validation for Godot `HTTPRequest` plumbing, and HTTP-response evidence for Phase 08 canon sync plus Phase 21 settlement/economy/title reads, negative/tamper rejection for reordered commands, tampered progression, unsafe settlement-authority requests, mismatched world handoffs, production navigation across world/combat/progression/settlement/variant sections, stateful production workflow navigation/action events with invalid-route rejection and deterministic workflow hashes, a four-case runtime fixture matrix for lootable level gain, hostile-zone progression hold, bounty review, and hardcore death review-hold flows, tested `en_US` display-catalog coverage for title/navigation/action/high-risk text, Phase 21 scene content manifest and local production panel asset validation, live application of manifest theme/touch-target/focus-chain settings to the integrated controls, scrollable production scene-state sections with named labels/actions and deterministic section hashes, local settlement-variant handoffs for corpse/ghost, land/storage, shop/title, and vehicle/title categories, high-risk confirmation UX for lootable/hostile/bounty/hardcore sessions, rendered layout smoke for portrait mobile/landscape mobile/desktop/web key controls, safe areas, input modes, and scroll content, bootstrap/export-route smoke carrying production-navigation hashes, production-scene hashes, production-content manifest hashes, indexer-readiness handoff hashes, indexer HTTP-response validation hashes, settlement-variant matrix hashes, platform hashes, scrollable layout readiness, UI/accessibility smoke metadata, and mobile/desktop/web viewport smoke profiles.
- `tools/release/phase21_godot_export_execution_cli_20260531.ts` now runs the Godot phase scaffold smoke and headless bootstrap before export commands; `production-evidence/phase21/20260605/godot-export-current-scene.json` records current non-iOS dev/unsigned Android/Windows/macOS/Linux/Web export artifacts, including primary artifact hashes and byte sizes, production-scene boot/content-manifest/asset hash binding, hashed Phase 21 indexer adapter/client runtime dependencies, hashed export-packaged Phase 11/15 helper scripts with raw source hashes and normalized source-logic drift checks, complete generated Web bundle hashes, and Web loader static smoke for runtime/package/wasm/icon/splash references plus unsafe dev endpoint/secret markers. The current Web production scene packages its Phase 11/15 helper scripts under `res://src/exported_runtime` so browser execution is self-contained. `npm run release:godot-exported-runtime-drift` can recheck those exported helper source-logic bindings without re-running platform exports and writes current passed evidence to `production-evidence/phase21/20260605/godot-exported-runtime-drift-current-scene.json`. `npm run release:godot-web-smoke` serves that exported Web bundle locally with COOP/COEP headers and captures required-file HTTP probe evidence in `production-evidence/phase21/20260605/godot-web-smoke-current-scene.json`; `production-evidence/phase21/20260605/godot-web-browser-smoke-current-scene.json` records passed local Chrome browser smoke with one canvas and no console/page errors, while leaving device approval, iOS, signing, and platform approval external. `npm run release:manifest-from-godot-export` can convert Godot export evidence plus a settlement package into a release export manifest draft, requires passed Web smoke evidence when Web artifacts are present, and stays blocked until iOS/all-target signing evidence is supplied. `npm run release:signed-artifacts-from-manifest` generates signed-artifact evidence from that manifest plus explicit external signature metadata, `npm run release:signed-artifact-evidence` validates post-signing artifact evidence and can bind signed platform artifact hashes plus an optional release-manifest file hash back to the manifest before public verification publication, `npm run release:godot-platform-promotion` proves those export/signing/public-verification reports are mutually consistent and can bind optional Web browser-smoke evidence before external platform review, and `npm run release:godot-promotion-pipeline` orchestrates that manifest/signature-evidence generation/signed-artifact validation/verification/browser-smoke generation-or-binding/promotion sequence as one operator command when supplied a browser executable and browser-smoke output path or a prebuilt browser-smoke report.
- This is local runtime evidence only. Final art/content assets, signed/platform-approved exports, deployed validator/indexer evidence, and release approvals remain incomplete.

## Remaining External Evidence Gaps

These are still incomplete unless a future run proves otherwise:

- Hosted validator services.
- Live production anti-fraud policy inputs such as account/device/session/risk graph feeds.
- Production deployed Postgres migration/dry run.
- Deployed indexer/client settlement APIs.
- Production persisted title records from a deployed runtime/database target.
- Real external signing keys and generated production signatures.
- iOS Godot export execution and signed/platform-approved Godot exports.
- Deployed monitoring/alerting.
- Production disaster-recovery restore.
- Formal gas/governance/timelock review.
- External audits.
- Legal/security/privacy/platform approvals.

Build code up to these boundaries, but do not claim the evidence exists until it exists.

## Recommended Next Roadmap-Backed Step

Next best roadmap-backed steps are:

1. Wire the ready Base Sepolia indexer handoff into a hosted/deployed service environment when a hosting target exists. Local `indexer:runtime-env`, `indexer:container-package`, `indexer:compose-smoke`, `indexer:startup-smoke`, supervised `start:indexer`, `indexer:rebuild-script`, `indexer:settlement-rebuild`, `indexer:title-rebuild`, mock-RPC fixture-log filtering, expected settlement/economy mirror smoke checks, and service-runtime dispatch already cover startup env generation, container packaging, local compose execution, dependency probing, Phase 08 canon/health, Phase 21 settlement/economy/title routes, live mirror persistence, and chain recovery.
2. Run real deployed indexer/validator monitor evidence only if hosted URLs are available.
3. Run deployed production Postgres dry-run/restore evidence when a hosted database target exists.
4. Continue the client/Godot polishing sub-roadmap by promoting the local export-route evidence into real executed platform export evidence when signing/platform credentials exist, replacing placeholder production-section content with final art/content assets when production assets/UX direction are available, and then continuing actual export signing, formal governance/timelock/gas review, and external audit work as roadmap docs rank them.

## Validation And Commit Pattern

After code changes:

```powershell
rtk npm run typecheck
rtk npm test
rtk npm run release:local
rtk git diff --check
rtk git status --short
```

If all pass:

```powershell
rtk git add <changed files>
rtk git commit -m "<concise roadmap-backed message>"
rtk git push origin main
rtk gh run list --repo dominator509/FrontierBattle --branch main --limit 5 --json databaseId,headSha,status,conclusion,workflowName,url,createdAt
rtk gh run watch <run-id> --repo dominator509/FrontierBattle --exit-status
rtk gh run view <run-id> --repo dominator509/FrontierBattle --json conclusion,status,headSha,databaseId,url
```

If tests fail, fix the code and rerun the relevant gate. Do not paper over failures with docs-only language.

## Final Reminder

Stay attached to the roadmap. Make real software connections. Keep external blockers honest. Commit and push verified increments. The next useful move is almost always to wire the next executable path, not to invent a new checklist.
