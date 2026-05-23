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
