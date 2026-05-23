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

## Non-Claim
Phase 20 does not execute production disaster-recovery drills.
