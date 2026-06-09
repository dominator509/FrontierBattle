# GAPS FOR CODEX â€” PHASE17_20260521

## Canonical Reconciliation - 2026-06-09

- Reconciliation status: this phase file is retained for historical context and is no longer the active executable backlog.
- Active authoritative backlog: GAPS_FOR_CODEX_PHASE21_20260521.md.
- Filled locally: many older phase items are now implemented (or their direct dependencies were removed) by later Phase 21 work where executable commands/tests/fixtures and evidence paths exist.
- Remaining internal work: see phase-specific sections in this file and prioritize items with executable local gates in the active Phase 21 backlog.
- External evidence still required when cited: hosted services, production credentials, legal/privacy/security approvals, and store/platform-signature approvals.

## 2026-06-09 Evidence Sweep

- Editor/modding claims were reconciled with current creator workflow, asset CAS, proposal handoff, and signing evidence.
- No new internal blockers were introduced; external identity, moderation, execution, and marketplace/revenue pathways remain open.
- Reference active executable tasks from `GAPS_FOR_CODEX_PHASE21_20260521.md`.


## Phase 21 Reconciliation - 2026-06-06

- Reconciliation status: partially filled locally by later Phase 21 work.
- Filled locally since this file was written: creator proposal readiness view, submitted-pack creator identity/proposer-wallet UI validation, local authoring workflow UX for project start/module drafting/submitted-review staging/proposal-preview packaging, deterministic authoring workflow hashes, data-only local mod loader, script/authority-key rejection, proposal-preview packaging boundary, `test:creator-content` coverage, Ajv-backed content-pack CLI validation, deterministic creator governance-submission handoff packaging for ready creator reports, local Ed25519 signing/verification for creator handoff hashes, local deterministic creator asset import/transcoding rehearsal, local content-addressed storage upload/fetch rehearsal for imported creator assets, deterministic local creator submission bundle packaging across content validation/asset import/governance handoff, and the Phase 17 editor fixture library for map, quest/dialogue, item, proposal-review, blocked script, and blocked authority-claim coverage.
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
- Status update 2026-06-08: `tools/proposal-builder/phase17_creator_governance_handoff_cli_20260608.ts` and `npm run creator:governance-handoff` now convert ready Phase 17 creator content reports into deterministic non-canonical governance-submission handoff actions that bind creator readiness/proposal-preview hashes to Phase 13 packaging/custody command templates, identity-wallet review, moderation/legal/IP review, and external governance submission requirements.
- Status update 2026-06-08: `tools/proposal-builder/phase17_creator_manifest_sign_cli_20260608.ts` and `npm run creator:sign-manifest` now sign and verify Phase 17 creator governance handoff hashes with local Ed25519 key files, detached signature output, key-path redaction, and explicit no-canon/no-settlement/no-activation boundaries.
- Status update 2026-06-08 asset import pass: `content/mod-fixtures/phase17_asset_import_fixture_20260608.json`, `tools/editor/phase17_asset_import_transcode_cli_20260608.ts`, and `npm run creator:asset-import` now provide deterministic local import/transcoding rehearsal for safe SVG, JSON, and UTF-8 text assets with clean-room/license checks, executable SVG rejection, optional staged normalized outputs, source/normalized content hashes, and no canon/settlement/activation authority.
- Status update 2026-06-08 asset CAS pass: `tools/editor/phase17_creator_asset_cas_cli_20260608.ts`, `npm run creator:asset-cas`, and `npm run test:creator-asset-cas` now write imported normalized creator assets into a local content-addressed store, fetch them back by hash, emit local CAS URIs plus deterministic manifest hashes, and preserve production storage/CDN/mirror/moderation/governance as external evidence.
- Status update 2026-06-08 submission bundle pass: `tools/proposal-builder/phase17_creator_submission_bundle_cli_20260608.ts`, `npm run creator:submission-bundle`, and `npm run test:creator-submission-bundle` now compose content validation, asset import rehearsal, and governance handoff into one deterministic local creator submission bundle with source report hashes, external identity/moderation/CAS/governance boundaries, and no canon/settlement/activation/marketplace authority.

## Not Yet Verified

- Production creator portal/editor workflows beyond the local Godot proposal-readiness view, authoring workflow view, and deterministic local creator submission bundle.
- Godot runtime execution for arbitrary mod loader scaffolds now has data-only local pack smoke coverage; sandboxed creator scripting and arbitrary executable content remain blocked/unimplemented.
- TypeScript compilation for editor/proposal scaffolds is now covered locally by `typecheck`; broader editor fixture behavior is enforced by `npm run creator:editor-fixtures` and `npm run test:editor-fixtures`.
- Production asset import/transcoding approval beyond the local deterministic SVG/JSON/text rehearsal.
- Production durable content-addressed storage gateway/upload integration beyond the local CAS upload/fetch rehearsal.
- Real governance proposal transaction submission; local handoff packaging now exists, but live submission, on-chain activation, and indexer confirmation remain external.
- Real creator identity provider/account custody integration beyond local submitted-pack UI validation.
- Production moderation, legal/IP review, and unsafe-content scanning.
- Sandboxed creator scripting remains unimplemented; creator script/executable keys are rejected by the local loader instead of executed.
- Creator marketplace, revenue sharing, or publishing.

## Codex Candidate Tasks Later

- Status update 2026-06-06: compile-checked TypeScript, real JSON Schema validation, and content-pack validate/package/proposal-preview CLI ergonomics are filled locally by the Phase 17 creator content CLI.
- Continue expanding editor UX and fixture libraries only when new roadmap-backed editor module types or workflows are introduced.
- Add hash generation and manifest signing.
- Filled locally 2026-06-08: hash generation and manifest signing are now covered by content-pack hashes plus the Phase 17 creator manifest signing CLI over creator governance handoff hashes; production signing-key custody and approval remain external.
- Filled locally 2026-06-08: Phase 17 creator governance handoff now binds ready creator reports to Phase 13 packaging/custody command templates and external governance submission requirements without granting activation authority.
