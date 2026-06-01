# Phase 21 Validator and Indexer Deployment Runbook - 2026-06-01

This runbook connects the local Phase 21 settlement validator, settlement APIs, indexer, database migration, monitoring, and disaster-recovery procedures. It is operational evidence only. It does not grant canonical authority, settlement authority, audit approval, legal approval, platform approval, or production launch approval.

## Authority Boundary

- Chain registries, approved validators, and signed on-chain transactions are the settlement authority.
- The validator service, indexer, API routes, database mirrors, export files, and monitoring reports are non-canonical operational evidence.
- Client gameplay, Godot exports, local fixtures, and replay summaries cannot settle ownership, balances, titles, governance, loot, XP, bounties, or hardcore outcomes directly.
- Any mismatch between on-chain state and the database mirror must be resolved from chain first, then replayed into the indexer.

## Deployment Prerequisites

- Live RPC URL is configured outside the repository and bound to the deployment environment.
- Settlement registry, title registry, governance, and guardian addresses are sourced from the verified deployment artifact.
- Postgres target, migration journal access, restore target, and backup location are configured outside the repository.
- Validator service allowlists, account/device/session risk feeds, and signing-key references are configured in managed service settings.
- Base Sepolia rehearsal must complete before any production-mainnet promotion.

## Service Deployment Order

1. Apply or dry-run the settlement Postgres migration with `npm run indexer:database-dry-run`.
2. Start the settlement validator service with `npm run start:settlement-validator`.
3. Start the deployable indexer/API service with `npm run start:indexer`.
4. Run a validator decision through `npm run settlement:validate`.
5. Broadcast the approved package through `npm run settlement:broadcast`.
6. Confirm the transaction and event diff through `npm run settlement:confirm`.
7. Persist the confirmation through `npm run settlement:persist`.
8. Capture indexer handoff evidence with `npm run contracts:indexer-handoff`.

## Validator Service

- Required inputs: approved validator allowlist, settlement package schema, replay enforcement decision, anti-fraud policy decision, deployment artifact, and managed signer reference.
- Required environment fields: chain id, settlement registry address, validator policy mode, HTTP port, and service log destination.
- Health checks must cover schema loading, managed secret references, replay policy status, risk feed status, and chain connectivity.
- The service must reject any package with replay blockers, missing risk confirmations, duplicate session ids, mismatched final balance roots, or missing validator approval.

## Indexer and Settlement API

- Required routes: health, settlement sync, settlement confirmation ingest, and settlement reconciliation diff.
- The indexer must process finalized blocks only and must resume from stored cursor or deployment start block.
- The settlement API must expose database state as a rebuildable mirror and must never report itself as canonical authority.
- Rebuilds must use deployment artifact addresses and pinned event signatures.

## Database Migration and Dry Run

- Execute the Phase 21 migration against an isolated target first through `npm run indexer:database-dry-run`.
- Verify migration journal checksum, settlement-record upsert, economy-balance upsert, rollback behavior, and redacted report output.
- Do not promote the database target until the dry run captures statement labels and migration checksum evidence.
- Store dry-run output under production evidence with no embedded credentials.

## Monitoring and Alerting

- Monitor validator health, indexer block lag, database write failures, replay rejection counts, settlement confirmation delays, and API latency.
- Alerts must route to the operations channel and include chain id, service name, deployment artifact hash, and evidence path.
- Alert payloads must pass Phase 18 privacy redaction before leaving the service boundary.
- A monitoring failure blocks production promotion until the alert route is restored and a synthetic incident is acknowledged.

## Rollback and Disaster Recovery

- If validator decisions fail, pause service traffic and retain the rejected package evidence.
- If indexer state diverges, stop writes, restore the latest backup into an isolated target, and rebuild from chain.
- Run `npm run indexer:restore-drill` before promotion and after each schema change.
- Rollback must never mutate chain settlement history. Recovery works by redeploying services, restoring database mirrors, and replaying canonical chain events.

## Evidence Capture

- Capture migration dry-run output, validator decision output, broadcast receipt, confirmation report, persisted database report, indexer handoff report, monitoring report, restore drill report, and Godot export report.
- Evidence paths should include the date, environment, git commit, chain id, and artifact hash.
- Reports must be redacted, deterministic where possible, and committed only when they contain no credentials or managed signing material.
