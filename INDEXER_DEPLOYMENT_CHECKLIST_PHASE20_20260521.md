# INDEXER DEPLOYMENT CHECKLIST — PHASE 20 — 20260521

## Indexer Requirements
- [ ] Environment-specific RPC configuration outside repository.
- [ ] Start block/deployment block recorded.
- [ ] Event ABIs/schemas pinned.
- [ ] Rebuild from deployment block tested.
- [ ] Reorg handling policy.
- [ ] Cursor backup and restore.
- [ ] Verified cache rebuild path.
- [ ] API health checks.
- [ ] Rate limiting.
- [ ] Monitoring and alerting.

## Canon Boundary
The indexer is a rebuildable read mirror. It is not canonical authority.

## Deployment Gates
- [ ] Reindex test passes.
- [ ] Diff API matches expected fixture state.
- [ ] Client sync validates hashes.
- [ ] No private RPC keys in client bundles.

`npm run test:indexer-deployment` validates a local non-canonical deployment-evidence gate for the checklist above. It does not replace real production RPC credentials, deployed database dry runs, service hosting, monitoring, disaster recovery, or deployment approval.

`npm run test:indexer-live-wiring` validates a local non-canonical live-wiring evidence gate that composes runtime readiness, database dry-run results, RPC probe evidence, health checks, latency, alert routing, operations readiness, and deployment evidence. It is fixture-backed and does not prove deployed infrastructure.
