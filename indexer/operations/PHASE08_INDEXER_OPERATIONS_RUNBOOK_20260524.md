# Phase 08 Indexer Operations Runbook - 2026-05-24

This runbook is a production-readiness scaffold. It does not certify production deployment and it does not make the indexer canonical authority.

## Authority Boundary

- The blockchain registries and verified content packages remain canonical.
- The indexer, API endpoints, health checks, alert routes, local cache, and telemetry are non-canonical mirrors or evidence.
- Any incident response must preserve direct-chain fallback for high-risk records.

## Runtime Configuration

- Configure the Phase 08 RPC URL, database URL, chain ID, deployed contract addresses, deployment start block, confirmation depth, and health port through environment variables.
- Do not commit credentials, signing material, access tokens, database passwords, or provider URLs with embedded secrets.
- Startup must be blocked until the runtime config gate reports `ready_for_dry_run`.

## HTTP Service Startup

- Start the deployable Indexer/API process with `npm run start:indexer`.
- Required environment variables:
  - `PHASE08_INDEXER_RPC_URL`
  - `PHASE08_INDEXER_DATABASE_URL`
  - `PHASE08_INDEXER_CHAIN_ID`
  - `PHASE08_INDEXER_CONTRACT_ADDRESSES`
  - `PHASE08_INDEXER_DEPLOYMENT_START_BLOCK`
  - `PHASE08_INDEXER_CONFIRMATION_DEPTH`
  - `PHASE08_INDEXER_HEALTH_PORT`
- On startup, the service applies the Phase 08 PostgreSQL migration, loads the verified-record read model, and binds HTTP routes:
  - `GET /phase08/indexer/health`
  - `POST /phase08/verified-canon/sync`
- The sync route refreshes the PostgreSQL snapshot before each response. The health route refreshes PostgreSQL state and reads the current RPC head block.
- The service also starts the live indexer worker, which polls finalized RPC block ranges, decodes canon registry logs, writes verified records/cursors to PostgreSQL, and resumes from the stored cursor or deployment start block.
- Optional runtime tuning:
  - `PHASE08_INDEXER_BATCH_SIZE`
  - `PHASE08_INDEXER_POLL_INTERVAL_MS`

## Database Dry Run

- Apply the Phase 08 PostgreSQL migration through the migration executor.
- Run the database dry-run harness against the target database before any service promotion.
- Confirm the probe verified-record write and cursor write both complete through the transaction runner.

## Backup Restore Verification

- Verify a database backup can be restored into an isolated environment.
- Confirm restored cursor, verified-record, block-anchor, repair, metadata, and migration-journal tables are present.
- Run `npm run test:backup` as local scaffold evidence for file-backed verified-record snapshot backup/restore before production database rehearsal.
- Treat backup restore verification as a production blocker until it passes.

## Rebuild From Chain

- Use the rebuild-from-chain command for deterministic replay from the configured deployment start block.
- Verify rebuilt cursor progress and record counts before serving traffic.
- Rebuild output is a non-canonical mirror and must be checked against chain events.
- The live worker follows the same source/sink path as rebuild ingestion and respects the configured confirmation depth before processing blocks.

## Reorg Repair

- Use JSON-RPC block-anchor checks to detect forked or missing finalized blocks.
- If repair is required, rewind to the returned safe block and rebuild from chain.
- Keep repair metadata for incident review.

## Health Endpoint

- Expose the Phase 08 health endpoint for service readiness checks.
- A blocked or repair-required health report must prevent serving traffic.
- Health responses must not expose secrets.

## Query Latency

- Run the query-latency probe against the verified canon sync endpoint.
- Route degraded or failed latency telemetry to operations alerts.
- Keep thresholds explicit per environment.

## Alert Routing

- Route Phase 08 health and query-latency telemetry through the alert router.
- Reject telemetry that fails the Phase 18 privacy validator.
- Alerts are operational evidence only and never settle gameplay, canon, loot, titles, governance, or ownership.

## Production Promotion Blockers

- Production RPC credentials configured and secret-managed.
- Real production database dry run completed against the deployed target.
- Backup restore verification completed.
- Deployed monitoring and alert routing configured.
- Service hosting configured and health endpoint reachable.
- Operations runbook reviewed before deployment.
