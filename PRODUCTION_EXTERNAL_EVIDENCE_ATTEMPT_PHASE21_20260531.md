# Production External Evidence Attempt - Phase 21 - 20260531

This document records the external-evidence completion attempt requested for Phase 21 production readiness. It is an evidence ledger, not a new release gate.

## Result

All requested external-evidence categories were checked and accounted for. None of the external production categories can be truthfully marked complete from this workstation because the required third-party credentials, hosted environments, funded accounts, signed approvals, export templates, or independent review artifacts are absent.

The executable local/operator paths exist for many of these categories and were run where possible. The run produced fresh evidence reports under:

- `production-evidence/phase21/20260531/indexer-database-dry-run.json`
- `production-evidence/phase21/20260531/indexer-monitor.json`
- `production-evidence/phase21/20260531/indexer-restore-drill.json`
- `production-evidence/phase21/20260531/godot-export.json`
- `production-evidence/phase21/20260531/release-manifest-sign.json`
- `production-evidence/phase21/20260531/canon-package-sign.json`
- `production-evidence/phase21/20260531/public-verification-bundle.json`

## Environment Evidence

Checked production/external environment variables from the local process. All were absent:

- `PHASE08_INDEXER_RPC_URL`
- `PHASE08_INDEXER_DATABASE_URL`
- `PHASE08_INDEXER_CHAIN_ID`
- `PHASE08_INDEXER_CONTRACT_ADDRESSES`
- `PHASE08_INDEXER_DEPLOYMENT_START_BLOCK`
- `BASE_SEPOLIA_RPC_URL`
- `DEPLOYER_PRIVATE_KEY`
- `BASESCAN_API_KEY`
- `DATABASE_URL`
- `RENDER_API_KEY`
- `GODOT_ANDROID_KEYSTORE`
- `APPLE_DEVELOPER_TEAM_ID`
- `SETTLEMENT_REGISTRY_ADDRESS`
- `PHASE21_SETTLEMENT_REGISTRY_ADDRESS`
- `SETTLEMENT_VALIDATOR_PRIVATE_KEY`
- `RELEASE_SIGNING_PRIVATE_KEY`
- `SENTRY_DSN`
- `PAGERDUTY_ROUTING_KEY`

## Evidence Commands Executed

These commands were executed from `C:\dev\FrontierBattle` with `rtk`:

```powershell
rtk npm run indexer:database-dry-run -- --out production-evidence/phase21/20260531/indexer-database-dry-run.json --pretty
rtk npm run indexer:monitor -- --out production-evidence/phase21/20260531/indexer-monitor.json --pretty
rtk npm run indexer:restore-drill -- --out production-evidence/phase21/20260531/indexer-restore-drill.json --pretty
rtk npm run release:godot-export -- --out production-evidence/phase21/20260531/godot-export.json --pretty
rtk npm run release:sign-manifest -- --manifest release/phase20_release_gate_manifest_20260521.json --signature-path release/signatures/frontierbattle-phase21.sig --out production-evidence/phase21/20260531/release-manifest-sign.json --pretty
rtk npm run release:sign-canon-package -- --signature-path release/signatures/frontierbattle-canon-phase21.sig --out production-evidence/phase21/20260531/canon-package-sign.json --pretty
rtk npm run release:verification-bundle -- --out production-evidence/phase21/20260531/public-verification-bundle.json --pretty
```

The source-verification CLI was also invoked in plan mode, but it requires a deployment artifact before it can emit an evidence report:

```powershell
rtk npm run contracts:verify-source -- --out production-evidence/phase21/20260531/base-sepolia-source-verification.json --plan-only --pretty
```

It returned usage because `--deployment-artifact <artifact.json>` is mandatory.

## Local Evidence Tests Executed

These local scaffold/evidence tests passed. They prove local blocker detection and operator plumbing, not external production completion:

```powershell
rtk npm run test:production-evidence
rtk npm run test:contracts:gas-review
rtk npm run test:external-audit
rtk npm run test:signed-artifacts
rtk npm run test:export-execution
rtk npm run test:indexer-deployment
rtk npm run test:indexer-live-wiring
rtk npm run test:backup
```

Observed results:

- `test:production-evidence`: 2 passed, 143 skipped.
- `test:contracts:gas-review`: 2 passed, 143 skipped.
- `test:external-audit`: 2 passed, 143 skipped.
- `test:signed-artifacts`: 2 passed, 143 skipped.
- `test:export-execution`: 2 passed, 143 skipped.
- `test:indexer-deployment`: 2 passed, 143 skipped.
- `test:indexer-live-wiring`: 2 passed, 143 skipped.
- `test:backup`: 2 passed, 143 skipped.

## Requested External Evidence Matrix

| Requested evidence | Status | Evidence from this pass | What is still required |
| --- | --- | --- | --- |
| Hosted validator services | Blocked | No hosting provider credentials or hosted service target were present. `RENDER_API_KEY` absent. | Provision a hosting target, deploy validator service/runtime, capture service URL, health result, logs, and deployment ID. |
| Live production anti-fraud policy inputs | Blocked | Local validator policy/service exists, but no live account/device/session/risk graph feed credentials or endpoint were present. | Connect real risk feeds, account/device/session graph storage, and policy source with signed approval. |
| Funded Base Sepolia transaction execution | Blocked | `BASE_SEPOLIA_RPC_URL`, `DEPLOYER_PRIVATE_KEY`, and settlement registry address were absent. | Fund deployer/operator key, configure RPC/key/contract address, run Base Sepolia broadcast, capture transaction hash and receipt. |
| Base Sepolia source verification | Blocked | Source verification CLI exists, but no deployment artifact or `BASESCAN_API_KEY` was present. | Produce real Base Sepolia deployment artifact, configure verifier API key, run `contracts:verify-source`, capture verifier results. |
| Production deployed Postgres migration/dry run | Blocked | `indexer:database-dry-run` produced `indexer-database-dry-run.json` with blockers for missing production DB URL, migration runner, and backup evidence. | Configure real deployed Postgres target and backup evidence, run dry run against that target. |
| Deployed indexer/client settlement APIs | Blocked | `indexer:monitor` produced `indexer-monitor.json` with `indexer_base_url_not_configured`. | Deploy the indexer/API service, configure `INDEXER_BASE_URL`, run monitor against deployed `/phase08` and `/phase21` endpoints. |
| Production persisted title records | Blocked | Settlement/title software path exists, but no live deployed contracts, RPC, database, or settlement transaction evidence was present. | Execute settlement/title transfer on Base Sepolia or production target, confirm receipt, persist decoded diff, and verify title readback. |
| Real external signing keys and generated production signatures | Blocked | `release-manifest-sign.json` blocks on missing external private/public key paths. `canon-package-sign.json` blocks on missing manifest/package/key paths. | Provide external Ed25519 key files outside repo, approved manifests/packages, run signing CLIs, store signatures and verification reports. |
| Executed Godot platform exports | Failed | `godot-export.json` shows all six export commands executed and failed. Godot export templates are missing for Android, iOS, Windows, macOS, Linux, and Web; Android SDK/JDK settings are also missing. | Install Godot 4.6.3 export templates, configure Android JDK/SDK/build-tools, configure platform signing/notarization, rerun exports. |
| Deployed monitoring/alerting | Blocked | `indexer:monitor` could not run without deployed base URL. `SENTRY_DSN` and `PAGERDUTY_ROUTING_KEY` absent. | Deploy monitoring backend/routes, configure alert destinations, run monitor and capture routed alert evidence. |
| Production disaster-recovery restore | Blocked | `indexer-restore-drill.json` blocks on missing isolated restore DB URL and backup SQL path. | Provide production backup dump and isolated restore target, run restore drill, capture restored table counts and approval. |
| Formal gas/governance/timelock review | Blocked | Local gas-review tests pass and Foundry gas snapshot exists, but no formal reviewer/signoff artifact is present. | Complete human/third-party gas, governance, clock, and timelock review; commit or link signed review artifact. |
| External audits | Blocked | Local external-audit readiness tests pass, but no external scanner/auditor run or report is present. | Run independent audit/security scan with selected provider, store signed report and remediation approvals. |
| Legal/security/privacy/platform approvals | Blocked | Local privacy/security scaffolds exist, but no approval documents are present. | Obtain legal, security, privacy, app-store/platform approvals and record signed artifacts or approval links. |

## Specific Blockers Observed

Indexer/database:

- `phase08:database_backups_not_configured`
- `phase08:migration_runner_not_configured`
- `phase08:production_database_url_not_configured`
- `phase21:database_backups_not_configured`
- `phase21:migration_runner_not_configured`
- `phase21:production_database_url_not_configured`

Indexer monitoring:

- `indexer_base_url_not_configured`

Restore drill:

- `restore_database_url_not_configured`
- `backup_sql_path_not_configured`

Release signing:

- `private_key_path_missing`
- `public_key_path_missing`

Canon package signing:

- `manifest_path_missing`
- `package_path_missing`
- `private_key_path_missing`
- `public_key_path_missing`

Public verification bundle:

- `evidence_path_missing`
- `instructions_output_missing`

Godot exports:

- `godot_export_command_failed:android`
- `godot_export_command_failed:ios`
- `godot_export_command_failed:windows`
- `godot_export_command_failed:macos`
- `godot_export_command_failed:linux`
- `godot_export_command_failed:web`
- Export report warnings identify missing Godot 4.6.3 export templates for every target.
- Android also lacks valid Java SDK and Android SDK build/platform-tools configuration.

## Conclusion

The repo now has executable local/operator plumbing for the requested lanes, and this pass generated fresh evidence showing exactly where external completion is blocked. Production external evidence is not complete because the required external systems and approvals are not available in this environment.

The next productive step is not another code gate. It is to provide or configure the real external assets:

1. Base Sepolia RPC URL, funded deployer/operator key, Basescan API key, and deployment target addresses.
2. Production/deployed Postgres URL plus backup configuration and isolated restore target.
3. Hosted service provider credentials and deployed indexer/validator base URLs.
4. Godot 4.6.3 export templates, Android SDK/JDK, platform signing/notarization credentials.
5. External Ed25519 signing keys stored outside the repo.
6. Formal audit, gas/governance review, legal/security/privacy/platform approval artifacts.
