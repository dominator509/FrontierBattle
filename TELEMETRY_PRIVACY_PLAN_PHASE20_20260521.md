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

## Data Classes
| Class | Default | Notes |
|---|---|---|
| crash report | enabled with notice / configurable | redacted |
| gameplay diagnostic | opt-in or limited | no canon authority |
| performance metric | limited/aggregate | no sensitive payloads |
| bug report | user-submitted | user can review fields |

## Boundary
Telemetry is never canonical authority.
