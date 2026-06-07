# GAPS FOR CODEX — PHASE17_20260521

## Phase 21 Reconciliation - 2026-06-06

- Reconciliation status: partially filled locally by later Phase 21 work.
- Filled locally since this file was written: creator proposal readiness view, submitted-pack creator identity/proposer-wallet UI validation, local authoring workflow UX for project start/module drafting/submitted-review staging/proposal-preview packaging, deterministic authoring workflow hashes, data-only local mod loader, script/authority-key rejection, proposal-preview packaging boundary, `test:creator-content` coverage, Ajv-backed content-pack CLI validation, and the Phase 17 editor fixture library for map, quest/dialogue, item, proposal-review, blocked script, and blocked authority-claim coverage.
- Still internally fillable: additional fixture libraries only when new editor module types are added.
- External evidence required: live creator identity provider/account custody, moderation/legal review, marketplace/revenue flows, live governance submission execution, and any future sandbox approval for arbitrary executable creator content.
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
- Godot creator proposal view now requires a concrete creator identity and valid proposer wallet before a submitted pack can reach packageable proposal-preview readiness; local packs remain preview-only.
- Godot creator proposal view now supports a local authoring workflow for starting draft projects, adding map/dialogue/quest/item-style module records, staging submitted proposal review, blocking executable/authority keys, and exposing deterministic workflow/event hashes without live governance authority.
- Godot headless phase tests now cover the local/non-canonical creator editor boundary.
- Godot local mod loader runtime now accepts data-only local content packs, blocks creator script/authority keys, exposes non-canonical warning/proposal-export evidence, and is covered by the headless phase runner.
- Status update 2026-06-06: `content/mod-fixtures/phase17_editor_fixture_library_20260606.json` and `tools/editor/phase17_editor_fixture_library_20260606.ts` now validate broader local editor fixture coverage for map risk warnings, quest reward-boundary previews, item balance shape, proposal-review controls, executable script rejection, and canonical/settlement authority-claim rejection.

## Not Yet Verified

- Production creator portal/editor workflows beyond the local Godot proposal-readiness and authoring workflow view.
- Godot runtime execution for arbitrary mod loader scaffolds now has data-only local pack smoke coverage; sandboxed creator scripting and arbitrary executable content remain blocked/unimplemented.
- TypeScript compilation for editor/proposal scaffolds is now covered locally by `typecheck`; broader editor fixture behavior is enforced by `npm run creator:editor-fixtures` and `npm run test:editor-fixtures`.
- Real asset import/transcoding.
- Real content-addressed storage integration.
- Real governance proposal transaction submission.
- Real creator identity provider/account custody integration beyond local submitted-pack UI validation.
- Production moderation, legal/IP review, and unsafe-content scanning.
- Sandboxed creator scripting remains unimplemented; creator script/executable keys are rejected by the local loader instead of executed.
- Creator marketplace, revenue sharing, or publishing.

## Codex Candidate Tasks Later

- Status update 2026-06-06: compile-checked TypeScript, real JSON Schema validation, and content-pack validate/package/proposal-preview CLI ergonomics are filled locally by the Phase 17 creator content CLI.
- Continue expanding editor UX and fixture libraries only when new roadmap-backed editor module types or workflows are introduced.
- Add hash generation and manifest signing.
- Add integration test with Phase 13 proposal registry scaffolds.
