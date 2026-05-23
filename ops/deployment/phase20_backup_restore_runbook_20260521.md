# Phase 20 Backup / Restore Runbook Scaffold — 20260521

## Restore Priority
1. Public chain canon state.
2. Indexer rebuild from chain events.
3. Content-addressed package mirrors.
4. Telemetry and diagnostic data.
5. Release artifacts and manifests.
6. Operational configuration excluding secrets.

## Drill Checklist
- [ ] Rebuild indexer from deployment block.
- [ ] Restore telemetry database from backup.
- [ ] Verify content package hashes after mirror restore.
- [ ] Restore release manifest archive.
- [ ] Simulate rollback to prior release channel.
