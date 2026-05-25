# BACKUP / RESTORE PLAN — PHASE 20 — 20260521

## Systems to Back Up
- indexer database/cursors
- telemetry database
- proposal package registry mirrors
- content-addressed storage mirrors
- deployment manifests
- CI release artifacts
- governance records that are not already on-chain
- operational configuration, excluding secrets

## Canon Rule
On-chain canon is the public source of truth for canonical registry state. Off-chain mirrors must be rebuildable when possible.

## Restore Scenarios
- indexer cache corruption
- telemetry backend loss
- content mirror outage
- relay/host outage
- bad release rollback
- corrupted local client cache

## Required Restore Tests
- [ ] Rebuild indexer from chain events.
- [ ] Restore telemetry from backup.
- [ ] Rehydrate content package mirror from hashes.
- [ ] Roll back client release channel.
- [ ] Rebuild local verified cache.

## Current Local Scaffold
- `npm run test:backup` runs a local Phase 08 file-backed indexer backup/restore drill.
- The drill copies a durable verified-record snapshot to a backup path, restores it into an isolated path, verifies restored cursor/version/record IDs match the source, and cross-checks the PostgreSQL migration declares the expected indexer restore tables.
- This is not a production disaster-recovery drill; live database restore, telemetry restore, content mirror restore, release rollback, and client cache rebuild evidence remain incomplete.

## Non-Claim
Phase 20 does not execute production disaster-recovery drills.
