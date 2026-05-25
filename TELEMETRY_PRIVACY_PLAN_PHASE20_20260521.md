# TELEMETRY / PRIVACY PLAN — PHASE 20 — 20260521

## Principle
Telemetry must be privacy-safe, minimal, redacted, explainable, and controllable.

## Requirements
- [ ] Privacy notice.
- [ ] Telemetry category list.
- [ ] Redaction pipeline.
- [ ] Offline queue behavior.
- [ ] Retention periods.
- [ ] Deletion/export request process.
- [ ] Screenshot/log attachment consent.
- [ ] Separate production/staging/dev telemetry endpoints.
- [ ] No telemetry secrets in clients.

## Current Local Scaffold - 2026-05-25

`npm run test:telemetry` validates a local non-canonical privacy/admin triage gate against these requirements as readiness inputs. It proves sanitized reports can pass through local grouping, filtering, sanitized developer export, retention checks, and privacy-request ticket creation, and it proves unsafe reports are blocked from admin export.

This does not complete the production checklist. Deployed telemetry storage, symbolication, live retention jobs, real deletion/export handling, admin UI access controls, legal/privacy review, and telemetry restore verification remain open.

## Data Classes
| Class | Default | Notes |
|---|---|---|
| crash report | enabled with notice / configurable | redacted |
| gameplay diagnostic | opt-in or limited | no canon authority |
| performance metric | limited/aggregate | no sensitive payloads |
| bug report | user-submitted | user can review fields |

## Boundary
Telemetry is never canonical authority.
