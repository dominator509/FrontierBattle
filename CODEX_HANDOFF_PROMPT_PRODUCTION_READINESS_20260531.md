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

These passed after the latest contract gas-review package and Base Sepolia deploy CLI focused checks:

```powershell
rtk npm run typecheck
rtk npx vitest run tests/phase_scaffold.test.ts --testNamePattern "Base Sepolia deployment"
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

- Vitest: 157 tests in `tests/phase_scaffold.test.ts`; focused Base Sepolia deployment command passes 3 matching tests.
- Foundry: 33 tests passing in full contract run.
- Godot phase scaffold: 28 checks passing.

Foundry may emit source-parser or Etherscan config warnings during local dry-run workflows, but the current gate exits 0 when healthy.

## Recent Completed Production-Readiness Work

The last implementation lane focused on on-chain settlement, production economy integration, final balances, exports/signing support, anti-cheat replay enforcement, and operator plumbing.

Recent commits:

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
- `tools/release/phase21_release_export_signing_20260531.ts`

Indexer and persistence:

- `indexer/settlement/phase21_settlement_event_indexer_20260531.ts`
- `indexer/persistence/migrations/20260531_phase21_settlement_indexer_postgres.sql`
- `indexer/persistence/phase21_postgres_settlement_writer_20260531.ts`
- `indexer/persistence/phase08_postgres_verified_record_writer_20260524.ts`
- `indexer/persistence/phase08_node_postgres_transaction_runner_20260524.ts`
- `indexer/persistence/phase08_retrying_transaction_runner_20260524.ts`

Runtime/API areas to inspect before wiring more:

- `tools/indexer/phase21_indexer_monitor_cli_20260531.ts`
- `tools/release/phase21_godot_export_execution_cli_20260531.ts`
- `tools/contracts/phase21_contract_gas_review_package_cli_20260601.ts`
- `tools/contracts/phase21_base_sepolia_deploy_cli_20260603.ts`
- `indexer/runtime/phase08_indexer_http_server_20260526.ts`
- `indexer/runtime/phase08_indexer_service_runtime_20260524.ts`
- `indexer/runtime/phase08_indexer_runtime_config_20260524.ts`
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

6. Persist decoded settlement/economy diff.
   - Library: `Phase21PostgresSettlementWriter`.
   - Migration: `indexer/persistence/migrations/20260531_phase21_settlement_indexer_postgres.sql`.
   - This exists as tested library code, but the runnable production operator command/runtime integration is still the best next software gap.

## Authority Boundaries To Preserve

- Client is never canonical settlement authority.
- Indexer/database are rebuildable mirrors, not canonical chain authority.
- Validator decisions are prebroadcast approval evidence, not canonical finality.
- Settlement is canonical only after successful on-chain `SettlementRegistry.recordSettlement` execution and confirmation.
- Do not commit production keys, RPC secrets, deployer keys, signing keys, audit reports that are not real, or private credentials.
- Broadcast/confirmation receipts can be evidence, but do not mark production complete without real transaction/deployment evidence.

## Remaining External Evidence Gaps

These are still incomplete unless a future run proves otherwise:

- Hosted validator services.
- Live production anti-fraud policy inputs such as account/device/session/risk graph feeds.
- Funded Base Sepolia transaction execution.
- Base Sepolia source verification.
- Production deployed Postgres migration/dry run.
- Deployed indexer/client settlement APIs.
- Production persisted title records.
- Real external signing keys and generated production signatures.
- Executed Godot platform exports.
- Deployed monitoring/alerting.
- Production disaster-recovery restore.
- Formal gas/governance/timelock review.
- External audits.
- Legal/security/privacy/platform approvals.

Build code up to these boundaries, but do not claim the evidence exists until it exists.

## Recommended Next Roadmap-Backed Step

If the settlement-validator monitor probe patch is not committed yet, finish that patch first:

- `tools/indexer/phase21_indexer_monitor_cli_20260531.ts` now supports optional `--settlement-validator-base-url` / `SETTLEMENT_VALIDATOR_BASE_URL`.
- It probes `GET /phase21/settlement-validator/health`, redacts validator credentials, and fails when a configured hosted validator is not ready or lacks policy.
- Focused local validation already passed with `rtk npm run typecheck` and `rtk npx vitest run tests/phase_scaffold.test.ts`; full gates still need to pass before push.

If the iOS export credential boundary patch is not committed yet, finish that patch next:

- `tools/release/phase21_godot_export_execution_cli_20260531.ts` now supports `--ios-team-id`, `--ios-provisioning-profile-uuid`, `--ios-codesign-identity`, and matching environment fallbacks.
- iOS export blocks before command execution when Apple Team ID metadata is missing.
- When metadata is supplied, the executor temporarily patches `export_presets.cfg` for the Godot command and restores the committed dev/unsigned preset afterward; reports redact the supplied values.
- Focused local validation passed with `rtk npm run typecheck` and `rtk npx vitest run tests/phase_scaffold.test.ts`; full gates still need to pass before push if this patch is uncommitted.

If the contract gas-review package patch is not committed yet, finish that patch next:

- `tools/contracts/phase21_contract_gas_review_package_cli_20260601.ts` and `npm run contracts:gas-review-package` package `.gas-snapshot`, `GAS_BUDGETS_PHASE21_20260524.json`, and optional formal-review evidence JSON.
- The report includes scaffold gas-budget status, per-budget gas/headroom summaries, formal-review readiness status, and remaining external blockers without claiming audit or reviewer approval.
- Focused validation passed with `rtk npm run typecheck` and `rtk npm run test:contracts:gas-review`; full gates still need to pass before push if this patch is uncommitted.

If the Base Sepolia deploy CLI patch is not committed yet, finish that patch next:

- `tools/contracts/phase21_base_sepolia_deploy_cli_20260603.ts` and `npm run contracts:deploy-base-sepolia` execute the guarded Foundry Base Sepolia deployment only when RPC and deployer key inputs exist.
- It blocks before Forge when required inputs are absent, redacts RPC/key material, parses deployment addresses plus block/transaction evidence, and can write the existing deployment artifact for source verification/post-deploy/indexer handoff.
- Focused validation passed with `rtk npm run typecheck` and `rtk npx vitest run tests/phase_scaffold.test.ts --testNamePattern "Base Sepolia deployment"`; full local validation passed with `rtk npm test` and `rtk npm run release:local`.

After that, next best roadmap-backed steps are:

1. Run real Base Sepolia deploy/source verification/post-deploy checks only if funded RPC credentials, deployer key, and Basescan key are available.
2. Run real deployed indexer/validator monitor evidence only if hosted URLs are available.
3. Run real Postgres database dry run / restore drill only if a production-like database target is available.
4. Continue broader Godot production runtime validation, actual export signing, and formal governance/audit work as roadmap docs rank them.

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
