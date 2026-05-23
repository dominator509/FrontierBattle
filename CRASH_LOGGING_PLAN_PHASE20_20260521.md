# CRASH / LOGGING PLAN — PHASE 20 — 20260521

## Logging Classes
- client runtime logs
- crash reports
- network session diagnostics
- sync/cache repair logs
- telemetry upload logs
- indexer logs
- multiplayer relay logs
- governance/proposal tooling logs
- deployment logs

## Redaction Requirements
Never log:
- seed phrases
- private keys
- auth tokens
- signing credentials
- raw access tokens
- payment data
- sensitive personal information
- private chat unless explicitly consented and redacted

## Release Gate
Crash/logging behavior must be tested before alpha/beta/release-candidate builds.

## Boundary
Logs are diagnostic evidence only and cannot directly settle gameplay or canon outcomes.
