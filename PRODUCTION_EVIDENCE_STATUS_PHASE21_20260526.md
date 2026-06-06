# PRODUCTION EVIDENCE STATUS - PHASE 21 - 20260526

This document records the current external production evidence status from the local workstation. It is not a release approval.

## Local Observation

- Base Sepolia deployment/source/post-deploy evidence exists for the Phase 21 registry set under `production-evidence/phase21/20260604/`.
  - deployment block: `42410070`
  - first deployment transaction: `0x0eb85ee5b68f1c131508af48828b919dd322f185a8591a893af039cc112af468`
  - governance/guardian: `0x5f373beac5ce4deb8903cf629bea1bdf6e85c1df`
  - UniverseRegistry: `0x4bbe92f049ad534adf32ecd7ce57ba8b3604b5bd`
  - DefinitionRegistry: `0xe1cda6065537a24a1b33bc21ae40a20f4d434b48`
  - GovernanceProposalRegistry: `0x27792d5c3abef5a007d42b210746a35f0f51277d`
  - SettlementRegistry: `0x5cbbee1d8ead414032fb65e9f06fc1ba4b7c7d2a`
  - TitleRegistry: `0x302ec11551a1bb21c5b33a64a75aef2f726f6522`
  - `base-sepolia-source-verification.json` reports `status: "verified"` and `verifiedContractCount: 5`.
  - `base-sepolia-post-deploy-check.json` reports `status: "passed"` with chain id `84532`, bytecode present, expected governance/guardian, unpaused registries, and TitleRegistry settlement operator bound to SettlementRegistry.
  - `base-sepolia-indexer-handoff.json` reports `status: "ready_for_runtime"` with log lookback `24` and `PHASE08_INDEXER_DEPLOYMENT_START_BLOCK` set to `42410046` to re-read before the deployment block during indexer startup.
  - This proves Base Sepolia testnet deployment/source/post-deploy evidence only; it is not mainnet deployment, audit, production key custody approval, governance/timelock approval, or production release approval.
- Docker Postgres dry-run and restore-drill evidence exists for the Phase 08/21 indexer database path under `production-evidence/phase21/20260604/`.
  - `indexer-database-dry-run-docker.json` reports `status: "passed"` for combined Phase 08 canon-record and Phase 21 settlement/economy migrations plus probe writes against an isolated local Postgres 16 container.
  - `indexer-database-docker-backup.sql` is a `pg_dump --inserts` backup captured from that dry-run database.
  - `indexer-restore-drill-docker.json` reports `status: "passed"`, all required Phase 08/21 tables present, and row counts including one verified record, one settlement record, and one economy balance.
  - Newer current-schema title mirror evidence also exists: `indexer-database-dry-run-docker-title.json` reports `status: "passed"` with `phase21_title_probe_write_dry_run_executed`, `indexer-database-docker-backup-title.sql` is a fresh insert-form dump, and `indexer-restore-drill-docker-title.json` reports `status: "passed"` with `phase21_title_records` present and `rowCounts.phase21_title_records: 1`.
  - This proves local Docker database execution and isolated restore replay only; it is not deployed production Postgres migration evidence, hosted service evidence, external disaster-recovery approval, or production data-retention approval.
- GitHub CLI authentication is present for `dominator509`.
- This checkout is connected to `origin` at `https://github.com/dominator509/FrontierBattle.git`.
- The local branch is `main` and tracks `origin/main`.
- The GitHub repository `dominator509/FrontierBattle` is private and uses default branch `main`.
- Remote CI proof exists for commit `327f2a66256f6634ce7e9fe2eec861147308c9e7`:
  - workflow: `phase20-ci-plan-scaffold`
  - run id: `26440052918`
  - job: `phase20_release_readiness_plan`
  - result: passed in 2m1s
  - URL: https://github.com/dominator509/FrontierBattle/actions/runs/26440052918
- Remote CI proof exists for commit `35aae46acb5b0816359c2a509f053fdc5409e4c5`:
  - workflow: `phase20-ci-plan-scaffold`
  - run id: `26440367513`
  - job: `phase20_release_readiness_plan`
  - result: passed in 1m47s
  - URL: https://github.com/dominator509/FrontierBattle/actions/runs/26440367513
- Run `26440367513` proved the workflow can force Node.js 20-backed actions onto Node 24, but it still emitted a compatibility annotation for `actions/checkout@v4`, `actions/setup-node@v4`, and `actions/setup-python@v5`.
- Remote CI proof exists for commit `3ff466bf028ed9003a72326f14de4e623fef703a`:
  - workflow: `phase20-ci-plan-scaffold`
  - run id: `26440529382`
  - job: `phase20_release_readiness_plan`
  - result: passed in 1m52s
  - URL: https://github.com/dominator509/FrontierBattle/actions/runs/26440529382
- Run `26440529382` proves the workflow runs successfully with current official action majors `actions/checkout@v6`, `actions/setup-node@v6`, and `actions/setup-python@v6`, JavaScript actions opted into Node 24, and project Node checks on Node 24. The `gh run watch` output for this run showed no Node.js 20 deprecation annotation.
- Remote CI proof exists for commit `bfdd9b0e5bb974a44b72b0fc3bbc5cdbbf0aa771`:
  - workflow: `phase20-ci-plan-scaffold`
  - run id: `26441059534`
  - job: `phase20_release_readiness_plan`
  - result: passed in 1m55s
  - URL: https://github.com/dominator509/FrontierBattle/actions/runs/26441059534
- Run `26441059534` proves the workflow executes the expanded secret gate, including `npm run test:managed-secrets`, in remote CI.
- Remote CI proof exists for commit `690d4faf3710d5835d233b3b2f2cd39d9ba583d2`:
  - workflow: `phase20-ci-plan-scaffold`
  - run id: `26441710531`
  - job: `phase20_release_readiness_plan`
  - result: passed in 1m49s
  - URL: https://github.com/dominator509/FrontierBattle/actions/runs/26441710531
- Run `26441710531` proves the workflow executes the expanded external scan/audit readiness gate, including `npm run test:external-audit`, in remote CI.
- Remote CI proof exists for commit `dbbee307548eacf16cab9dfb554ee92cee1f5b9b`:
  - workflow: `phase20-ci-plan-scaffold`
  - run id: `26442510152`
  - job: `phase20_release_readiness_plan`
  - result: passed in 2m5s
  - URL: https://github.com/dominator509/FrontierBattle/actions/runs/26442510152
- Run `26442510152` proves the workflow executes the platform export execution evidence gate, including `npm run test:export-execution`, in remote CI.
- Remote CI proof exists for commit `487abc86e6b5237fc72f33fb50f552a21d9c903d`:
  - workflow: `phase20-ci-plan-scaffold`
  - run id: `26443695739`
  - job: `phase20_release_readiness_plan`
  - result: passed in 1m55s
  - URL: https://github.com/dominator509/FrontierBattle/actions/runs/26443695739
- Run `26443695739` proves the workflow executes the signed-artifact evidence gate, including `npm run test:signed-artifacts`, in remote CI.
- The checked production/runtime environment variables are absent by name:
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

## Blocking Evidence

- Live RPC credentials are blocked until production/testnet RPC configuration is provided through secret storage.
- Managed-secret storage is locally specified by the non-canonical `npm run test:managed-secrets` gate, but real secret records are still absent until configured in the chosen secret manager/hosting platform.
- External scan/audit integration is locally specified by the non-canonical `npm run test:external-audit` gate, but live external scan service runs and completed independent audit evidence remain absent.
- Deployed production database dry run is still blocked until a real hosted target database and migration runner are available; local Docker Postgres dry-run evidence has passed for the current Phase 08/21 settlement/economy/title mirror schema.
- Hosted service deployment is blocked until a hosting target and environment are configured.
- Deployed monitoring and alerting are blocked until live endpoints and routes exist.
- Production disaster-recovery restore is still blocked until a production database backup/restore target and approval process exist; local Docker restore-drill evidence has passed for the current Phase 08/21 settlement/economy/title mirror schema.
- Platform export execution is locally specified by the non-canonical `npm run test:export-execution` gate. Current non-iOS dev/unsigned Android/Windows/macOS/Linux/Web artifacts include primary artifact hashes and byte sizes, production-scene boot/content-manifest/asset hash binding, hashed Phase 21 indexer adapter/client runtime dependencies, hashed export-packaged Phase 11/15 helper scripts with raw source hashes and normalized source-logic drift checks, standalone exported-runtime source-drift evidence in `production-evidence/phase21/20260605/godot-exported-runtime-drift-current-scene.json`, complete generated Web bundle hashes, Web loader static smoke for runtime/package/wasm/icon/splash references plus unsafe dev endpoint/secret markers, local HTTP Web smoke for required files plus COOP/COEP headers in `production-evidence/phase21/20260605/godot-web-smoke-current-scene.json`, passed local Chrome browser smoke evidence with no console/page errors in `production-evidence/phase21/20260605/godot-web-browser-smoke-current-scene.json`, pre-export Godot phase/bootstrap smoke evidence in `production-evidence/phase21/20260605/godot-export-current-scene.json`, an executable `release:manifest-from-godot-export` bridge into the release manifest/signing flow that now requires passed Web smoke evidence for Web artifacts, `release:godot-platform-promotion` consistency proof across export, Web smoke, optional browser smoke, release manifest, signed evidence, and public verification bundle reports, and `release:godot-promotion-pipeline` orchestration for the manifest/signature-evidence generation/signed-artifact validation/verification/browser-smoke generation-or-binding/promotion handoff. The manifest/promotion bridge remains blocked until iOS execution and signed all-target artifact evidence exist; signing/notarization evidence, real device smoke evidence, platform policy review, and platform approvals remain absent.
- Signed-artifact evidence is locally specified by the non-canonical `npm run test:signed-artifacts` gate. `npm run release:signed-artifacts-from-manifest` can generate the post-signing artifact evidence bundle from a release manifest plus explicit operator signature metadata, deriving Android/iOS/Windows/macOS/Linux/Web hashes from the manifest, hashing the raw manifest file, and requiring an explicit canon-package artifact hash. `npm run release:signed-artifact-evidence` can validate that bundle, optionally bind platform artifact hashes back to the release manifest, and verify a release-manifest artifact hash against the raw manifest file before public verification publication. Actual generated signatures, signing credentials, release-manifest signature, canon-package signature, notarized/signed platform artifacts, public verification publication, and signing approvals remain absent.
- Base Sepolia execution and source verification are blocked until deployer credentials, RPC URL, and verification API credentials are available.
- Formal gas/governance review, audits, platform/legal/security/privacy approvals, signing, signed artifacts, and executed exports require external review/signoff evidence.

## Local Gate

`npm run test:production-evidence` validates the non-canonical Phase 21 production evidence gate. The gate must remain blocked until the external evidence above exists.

## External Evidence Attempt - 2026-05-31

A fresh external-evidence completion attempt is recorded in `PRODUCTION_EXTERNAL_EVIDENCE_ATTEMPT_PHASE21_20260531.md`.

Generated evidence reports:

- `production-evidence/phase21/20260531/indexer-database-dry-run.json`
- `production-evidence/phase21/20260531/indexer-monitor.json`
- `production-evidence/phase21/20260531/indexer-restore-drill.json`
- `production-evidence/phase21/20260531/godot-export.json`
- `production-evidence/phase21/20260531/release-manifest-sign.json`
- `production-evidence/phase21/20260531/canon-package-sign.json`
- `production-evidence/phase21/20260531/public-verification-bundle.json`
- `production-evidence/phase21/20260605/godot-export-current-scene.json`
- `production-evidence/phase21/20260605/godot-exported-runtime-drift-current-scene.json`

The attempt accounted for hosted validator services, live anti-fraud feeds, Base Sepolia execution and source verification, deployed Postgres dry run, deployed indexer/API monitoring, title settlement persistence, signing, Godot exports, monitoring/alerting, DR restore, gas/governance review, external audits, and legal/security/privacy/platform approvals.

Result: all requested categories remain externally blocked or failed due absent credentials, absent deployed targets, absent export templates/toolchain configuration, or absent human/third-party approval artifacts. No production evidence was fabricated.
