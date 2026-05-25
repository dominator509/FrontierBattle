# BUG REPORTING AND CRASH TELEMETRY — PHASE18_20260521

## Current Objective

Create an integrated, privacy-safe telemetry layer that helps developers diagnose crashes, desyncs, stalled sync, content-pack/mod loading failures, GUI manifest issues, networking/session failures, and validator handoff problems.

## Core Rule

```text
Telemetry is diagnostic evidence only.
Telemetry does not determine canon, XP, loot, ownership, bounty claims, hardcore death, governance outcomes, or settlement.
```

## Telemetry Pipeline

```text
runtime event / crash / user bug report
→ context collector
→ privacy redactor
→ severity classifier
→ duplicate grouping key
→ local offline queue
→ retrying upload client
→ telemetry ingest API
→ grouping / admin dashboard concept
→ developer triage
```

## Captured Context

A telemetry report may include:

- app version
- engine version
- build channel
- platform/OS/device class, where allowed
- blockchain protocol version
- chain/network identifier
- latest canon manifest hash
- GUI manifest version/hash
- world-state sync checkpoint
- last loaded universe/sector/world/region/zone/chunk
- zone safety classification
- content-pack IDs and schema versions
- mod/canon/private content status
- session ID hash, not raw secrets
- host/relay trust tier and migration state
- recent log buffer
- recent command-log hash
- last combat/progression/result hash, if present
- last blockchain/indexer sync status
- desync/crash/error classification
- optional user repro steps
- optional screenshot attachment if permitted

## Crash Classes

```text
ENGINE_CRASH
SCRIPT_ERROR
MANIFEST_VERIFICATION_FAILURE
CONTENT_SCHEMA_FAILURE
GUI_UPDATE_FAILURE
WORLD_SYNC_FAILURE
NETWORK_DESYNC
SESSION_RECONNECT_FAILURE
HOST_MIGRATION_FAILURE
COMBAT_REPLAY_MISMATCH
PROGRESSION_VALIDATION_FAILURE
GOVERNANCE_PACKAGE_FAILURE
MOD_CONTENT_FAILURE
UNKNOWN
```

## Severity Model

| Severity | Meaning | Example |
|---|---|---|
| `info` | Non-blocking diagnostic | slow sync warning |
| `warning` | Recoverable but notable | cache repair performed |
| `error` | Feature failed, game can continue | mod pack failed validation |
| `critical` | Session/gameplay interruption | desync before settlement |
| `fatal` | Crash or unrecoverable error | engine exception / boot failure |

## Local Queue

The local queue stores privacy-redacted reports when offline and retries later. It must:

- use bounded storage
- allow user deletion where required
- encrypt or protect reports where platform allows
- never store private keys or seed phrases
- mark reports with schema version and build version
- avoid infinite retry loops

## Duplicate Grouping

Crash grouping key should derive from:

```text
classification + normalized stack trace + build version + manifest versions + top failing module
```

Do not include raw wallet address, IP address, auth token, seed phrase, or raw personal identifiers in grouping keys.

## Admin/API Concept

The backend concept should support:

- report ingestion
- redaction enforcement
- duplicate grouping
- severity dashboards
- version filtering
- content-pack/mod filtering
- chain/network filtering
- export for developer triage
- abuse/spam throttling
- retention controls

## Current Local Scaffold - 2026-05-25

The TypeScript backend now includes a non-canonical privacy/admin triage gate at `telemetry/backend/phase18_telemetry_privacy_triage_gate_20260525.ts`.

It validates local readiness inputs for report ingestion, redaction enforcement, duplicate grouping, severity/version/content-pack/chain filtering, sanitized developer triage export, abuse/spam throttling configuration, retention controls, attachment consent, and deletion/export request tickets.

It is not a deployed backend, production database, symbolication service, admin dashboard UI, or legal/privacy approval.

## Integration Points

- Phase 08: sync status, manifest hashes, cache repair state.
- Phase 09: GUI manifest version, warning overlay state.
- Phase 10: command-log hash, replay mismatch, combat result hash.
- Phase 11: progression result hash, character/build validation failure.
- Phase 12: region/zone/chunk identifiers.
- Phase 13: governance proposal/package status.
- Phase 15: session/desync/reconnect state.
- Phase 16: host/relay/migration/trust state.
- Phase 17: content-pack/mod ID, schema version, canon/private status.

## Settlement Boundary

Telemetry reports can support debugging or security investigation, but they are not canonical state transitions. Any actual rollback, punishment, reward, NFT transfer, bounty claim, or governance action must pass the appropriate validator/governance/chain process.
