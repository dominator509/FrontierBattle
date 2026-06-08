# CHANGELOG — PHASE18_20260521

## 2026-06-08 - Screenshot Permission Rehearsal
- Added `telemetry/backend/phase18_screenshot_permission_cli_20260608.ts`, `content/telemetry-fixtures/phase18_screenshot_permission_fixture_20260608.json`, and `npm run telemetry:screenshot-permission`.
- The report validates consented metadata-only screenshot attachment paths, user/platform omission paths, oversized/raw-byte rejection, and existing privacy-triage binding without live screenshot capture.
- Real platform screenshot permission APIs, real-device prompt evidence, production attachment redaction review, deployed telemetry storage, and legal/privacy/security approval remain external.

## 2026-06-08 - Retention Job Rehearsal
- Added `telemetry/backend/phase18_retention_job_cli_20260608.ts`, `content/telemetry-fixtures/phase18_retention_job_fixture_20260608.json`, and `npm run telemetry:retention-job`.
- The report builds local raw purge candidates, raw deletion tombstones, grouped-summary expiration candidates, expected-action drift blockers, and deterministic retention hashes without production telemetry authority.
- Deployed telemetry storage, production scheduler/worker identity, live retention execution logs, backup approval, and legal/privacy/security approval remain external.

## 2026-06-08 - Admin Dashboard Report
- Added `telemetry/backend/phase18_admin_dashboard_cli_20260608.ts`, `content/telemetry-fixtures/phase18_admin_dashboard_fixture_20260608.json`, and `npm run telemetry:admin-dashboard`.
- The command emits local non-canonical admin review evidence with dashboard/report hashes, raw-message suppression, symbol coverage, and privacy request queue summaries.
- Hosted production admin UI, deployed telemetry storage, production identity/role provider, real symbolication, live privacy transaction logs, retention jobs, and legal/privacy/security approval remain external.

## 2026-06-08 - Privacy Request Operation
- Added `telemetry/backend/phase18_privacy_request_operation_cli_20260608.ts` and `npm run telemetry:privacy-operation`.
- The operation generates local sanitized export entries or deletion tombstones from approved fixture privacy requests without live production deletion/export authority.
- Deployed telemetry storage, production identity verification, live transaction logs, retention jobs, and legal/privacy/security approval remain external.

## Added

- Phase 18 roadmap.
- Phase 18 source review log.
- Bug reporting and crash telemetry specification.
- Telemetry privacy and security specification.
- Godot/GDScript telemetry runtime scaffolds.
- TypeScript backend/admin telemetry concept scaffolds.
- Telemetry report JSON schema and dev fixture.
- Phase 18 validation tests.
- Versioned Phase 18 control docs.

## Validation

- Phase 17 regression validation passed.
- Phase 18 validation passed.

## Notes

- Telemetry is privacy-safe diagnostic evidence, not canonical gameplay authority.
- Private keys, seed phrases, wallet secrets, auth tokens, and unnecessary personal data are explicitly forbidden from telemetry capture.
- Private crash logs are not placed on-chain by default.

## 2026-06-07 - Minimap Render Telemetry Hook

- Added `phase18.minimap_render_telemetry.v1` to `engine/telemetry-runtime/phase18_crash_hook_smoke_20260606.gd`.
- The local payload binds Phase 12 minimap render hashes, legend hashes, bounds, safety counts, selected-cell labels, and semantic cell labels while preserving `can_reveal_hidden_content: false`, `can_upload_to_production: false`, and non-canonical/non-settlement authority.
- Added Godot scaffold plus Phase 18/21 validation coverage; deployed ingest/storage, production symbolication, legal/privacy review, and external security approval remain external evidence.

## 2026-06-07 - Visual Surface Telemetry Hook

- Added `phase18.visual_surface_telemetry.v1` to `engine/telemetry-runtime/phase18_crash_hook_smoke_20260606.gd`.
- The local payload binds Phase 14 minimap legend visual surface hashes to source minimap render and legend hashes while preserving redaction, hidden-content, final-art, production-upload, canon, and settlement boundaries.
- Added Godot scaffold plus Phase 18/19/21 validation coverage; deployed telemetry ingest/storage, final art/platform certification, production symbolication, legal/privacy review, and external security approval remain external evidence.
