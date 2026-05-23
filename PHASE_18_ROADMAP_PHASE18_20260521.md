# PHASE 18 ROADMAP — PHASE18_20260521

## Phase Name

Bug Reporting + Crash Telemetry System.

## Source-of-Truth Basis

Phase 18 follows the master prompt requirement for an integrated bug-reporting system that detects crashes and reports privacy-safe diagnostics. It also follows the Phase 17 roadmap/status files, which identify Phase 18 as the next phase after the editor/modding/content pipeline.

## Current Objective

Create a privacy-safe telemetry scaffold that captures enough diagnostic context to debug crashes, desyncs, networking failures, mod/content-pack issues, GUI/update problems, and chain-sync failures without collecting secrets or treating telemetry as canonical gameplay truth.

## Authorized Tasks

1. Define the bug-reporting and crash-telemetry architecture.
2. Define the privacy/security/redaction model.
3. Create versioned telemetry schema and dev fixture.
4. Create Godot/GDScript telemetry runtime scaffolds.
5. Create TypeScript backend/admin/API concept scaffolds.
6. Add validation tests for required boundaries and stale status language.
7. Update only versioned control/status docs for Phase 18.
8. Package Phase 18 outputs into a versioned bundle.

## Explicit Non-Goals

- No production Sentry/self-hosted backend integration.
- No production crash-symbol upload system.
- No real PII processing pipeline.
- No private logs on-chain.
- No wallet secret, seed phrase, private key, auth token, or unnecessary personal-data collection.
- No production anti-cheat judgment based solely on telemetry.
- No Godot runtime execution validation.
- No TypeScript compilation validation.

## Deliverables

- `BUG_REPORTING_AND_CRASH_TELEMETRY_PHASE18_20260521.md`
- `TELEMETRY_PRIVACY_AND_SECURITY_PHASE18_20260521.md`
- telemetry runtime scaffolds
- telemetry backend/admin scaffolds
- telemetry report schema + fixture
- Phase 18 validation report
- versioned Phase 18 control docs
