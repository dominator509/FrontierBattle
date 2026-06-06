# GAPS FOR CODEX — PHASE17_20260521

## Phase 21 Reconciliation - 2026-06-06

- Reconciliation status: partially filled locally by later Phase 21 work.
- Filled locally since this file was written: creator proposal readiness view, data-only local mod loader, script/authority-key rejection, proposal-preview packaging boundary, and `test:creator-content` coverage.
- Still internally fillable: creator/editor TypeScript CLI hardening, real JSON Schema validation through the Node toolchain, content-pack validate/package/proposal-preview CLI ergonomics, and broader editor scene coverage.
- External evidence required: moderation/legal review, marketplace/revenue flows, live governance submission execution, and any future sandbox approval for arbitrary executable creator content.
- Authoritative active backlog: `GAPS_FOR_CODEX_PHASE21_20260521.md`.

## Current Phase

Phase 17 is complete. Phase 18 is next.

## Verified in Phase 17

- Versioned editor/modding docs exist.
- Content-pack and validation-report schemas exist.
- Local/private mod versus canonical content boundary is explicit.
- Editor/proposal/content-validator scaffold files exist.
- Phase 17 validation test passed.
- Godot now mounts a local creator proposal view for content-pack readiness review, validation-report boundary checks, and Phase 13 proposal-preview packaging.
- Godot headless phase tests now cover the local/non-canonical creator editor boundary.
- Godot local mod loader runtime now accepts data-only local content packs, blocks creator script/authority keys, exposes non-canonical warning/proposal-export evidence, and is covered by the headless phase runner.

## Not Yet Verified

- Production creator portal/editor workflows beyond the local Godot proposal-readiness view.
- Godot runtime execution for arbitrary mod loader scaffolds now has data-only local pack smoke coverage; sandboxed creator scripting and arbitrary executable content remain blocked/unimplemented.
- TypeScript compilation for editor/proposal scaffolds.
- Real asset import/transcoding.
- Real content-addressed storage integration.
- Real governance proposal transaction submission.
- Real creator identity/wallet integration.
- Production moderation, legal/IP review, and unsafe-content scanning.
- Sandboxed creator scripting remains unimplemented; creator script/executable keys are rejected by the local loader instead of executed.
- Creator marketplace, revenue sharing, or publishing.

## Codex Candidate Tasks Later

- Convert scaffolds into compile-checked TypeScript packages.
- Add JSON Schema validation using a real validator library.
- Build minimal CLI for content-pack validate/package/propose.
- Continue expanding Godot local content-pack loading smoke tests beyond the current data-only fixture.
- Add hash generation and manifest signing.
- Add integration test with Phase 13 proposal registry scaffolds.
