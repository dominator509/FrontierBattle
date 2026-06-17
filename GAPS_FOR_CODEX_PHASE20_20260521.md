# GAPS FOR CODEX â€” PHASE 20 â€” 20260521

## Canonical Reconciliation - 2026-06-09

- Reconciliation status: this phase file is retained for historical context and is no longer the active executable backlog.
- Active authoritative backlog: GAPS_FOR_CODEX_PHASE21_20260521.md.
- Filled locally: many older phase items are now implemented (or their direct dependencies were removed) by later Phase 21 work where executable commands/tests/fixtures and evidence paths exist.
- Remaining internal work: see phase-specific sections in this file and prioritize items with executable local gates in the active Phase 21 backlog.
- External evidence still required when cited: hosted services, production credentials, legal/privacy/security approvals, and store/platform-signature approvals.

## 2026-06-09 Evidence Sweep

- CI/CD/release evidence and signed-artifact chains were rechecked against active Phase 21 production evidence paths; no new local CI/CD blockers identified.
- Remaining completion factors remain external: real signing credentials, platform approvals, external audit/secret tooling operations, and release execution evidence.
- The active execution roadmap remains in `GAPS_FOR_CODEX_PHASE21_20260521.md`.


## Phase 21 Reconciliation - 2026-06-06

- Reconciliation status: partially filled locally by later Phase 21 work.
- Filled locally since this file was written: Godot headless/runtime validation, TypeScript compilation, Foundry compile/test/gas/dry-run, CI workflow hardening, export presets, Godot export execution evidence contract, signed-artifact evidence contract, release manifest/signature helpers, Web export smoke plumbing, local trusted-record Ed25519 fixture signature verification for GUI/visual/canon/content manifests, broader Godot promotion/export evidence plumbing, Phase 19 local security evidence binding into Phase 21 release manifests, Phase 19 security evidence enforcement in Godot platform promotion and the one-shot promotion pipeline, and external-evidence operator checklist validation.
- Still internally fillable: additional export/trust evidence plumbing only when new roadmap-backed artifact families, manifest families, or platform evidence contracts are added.
- External evidence required: real signing keys, notarization, platform approvals, executed signed exports, production release approval, audits, legal/privacy/security approvals, and store review.
- Authoritative active backlog: `GAPS_FOR_CODEX_PHASE21_20260521.md`.

## Status Update 2026-06-08 - Promotion Pipeline Security Evidence Binding

- Extended `tools/release/phase21_godot_promotion_pipeline_cli_20260605.ts` with `--security-evidence-package` / `PHASE19_SECURITY_EVIDENCE_PACKAGE_JSON` so the one-shot promotion pipeline passes Phase 19 local security evidence into release-manifest generation.
- Extended `tools/release/phase21_godot_platform_promotion_evidence_cli_20260605.ts` so platform-promotion evidence blocks manifests missing the `phase19_local_security_evidence` artifact or `phase19_security_evidence_bound_to_release_manifest` check.
- Extended Vitest and Phase 21 static validation so signed-artifact, verification-bundle, and platform-promotion handoff cannot bypass Phase 19 security evidence without remaining blocked.
- Remaining evidence gap after this pass: real signing keys, notarization, platform approvals, executed signed exports, production release approval, audits, legal/privacy/security approvals, and store review remain external evidence.

## Status Update 2026-06-08 - Public Verification Release Evidence Binding

- Extended `tools/release/phase21_signed_artifact_evidence_gate_20260526.ts` and `tools/release/phase21_signed_artifact_evidence_from_manifest_cli_20260605.ts` so release evidence artifacts from the manifest are carried into signed-artifact evidence as evidence-only refs.
- Extended `tools/release/phase21_public_verification_bundle_cli_20260531.ts` with `releaseEvidenceArtifactCount`, `releaseEvidenceArtifacts`, and a generated `Required Release Evidence` section so Phase 19 security evidence hashes/paths are visible in public verification instructions.
- Extended `tools/release/phase21_godot_platform_promotion_evidence_cli_20260605.ts`, Vitest, and Phase 21 validation so platform-promotion evidence checks the verification bundle release-evidence count against signed-artifact evidence.
- Remaining evidence gap after this pass: real signing keys, notarization, platform approvals, executed signed exports, production release approval, audits, legal/privacy/security approvals, and store review remain external evidence.

## Status Update 2026-06-08 - Web Export Evidence Bundle

- Added `tools/release/phase21_godot_web_export_evidence_bundle_cli_20260608.ts` and `npm run release:godot-web-evidence` so an executed local Godot Web export report plus local COOP/COEP HTTP smoke report can be bundled into deterministic review evidence with artifact hashes, smoke-probe bindings, local-server redaction, and explicit no release/canon/settlement authority.
- Verified the current environment can execute the committed `web_dev_unsigned` Godot export target and serve/probe the resulting Web bundle locally; the generated export artifacts and reports remain ignored build outputs, not committed production artifacts.
- Remaining evidence gap after this pass: signed/notarized Web release artifact, real browser/device matrix smoke, platform policy review, store/distribution approval, production release approval, audits, legal/privacy/security approvals, and production signing key custody remain external evidence.

## Status Update 2026-06-08 - Web Browser Smoke Binding

- Extended `tools/release/phase21_godot_web_export_evidence_bundle_cli_20260608.ts` so the Web evidence bundle can optionally consume `phase21.godot_web_browser_smoke.v1` reports, verify browser-smoke authority/status/export-report binding, COOP/COEP headers, ready state, script/content presence, and absence of console/page errors.
- The bundle now emits `webBrowserSmokeReportHash`, `browserSmokePageHash`, and redacted browser/local-server fields when local browser evidence is supplied, while keeping local browser smoke explicitly separate from real device-matrix/platform approval.
- Remaining evidence gap after this pass: signed/notarized Web release artifact, real browser/device matrix smoke, platform policy review, store/distribution approval, production release approval, audits, legal/privacy/security approvals, and production signing key custody remain external evidence.

## Status Update 2026-06-08 - Platform Export Evidence Bundle

- Added `tools/release/phase21_godot_platform_export_evidence_bundle_cli_20260608.ts`, `npm run release:godot-platform-evidence`, and `npm run test:godot-platform-evidence` so executed local Godot export reports can be bundled into deterministic unsigned platform-export review evidence.
- The bundle validates export-report schema/status/authority, selected-target artifact coverage, artifact hashes/sizes, no secret bundling, pre-export Godot smoke, production-scene evidence, optional Web evidence binding, and preserves external signing/platform-review blockers as evidence rather than release approval.
- Remaining evidence gap after this pass: iOS Apple signing credentials, production signing key custody, signed Android/Windows/macOS/Web artifacts, macOS notarization, all-target platform policy review, real device/browser matrix smoke, store/distribution approval, production release approval, audits, and legal/privacy/security approvals remain external evidence.

## Current Status
Phase 20 is reconciled into active-phase tracking; Phase 21 is the current executable backlog in `GAPS_FOR_CODEX_PHASE21_20260521.md` and external production signatures/approvals remain unresolved.

## Major Remaining Gaps
- Godot runtime/editor compilation has not been validated.
- GDScript scaffolds need conversion into production Godot scenes/autoloads/tests.
- TypeScript scaffolds have not been compiled or integrated.
- Solidity/Foundry contracts have not been compiled, tested, audited, or deployed.
- Real deterministic combat/RPG/networking validation is not implemented.
- Real indexer/API services are not deployed.
- Real multiplayer/relay/host infrastructure is not deployed.
- Real editor/modding UI is not implemented.
- Real telemetry backend and privacy/legal review are not complete.
- Real CI/CD pipeline is not connected to a repository.
- Real Godot exports for Android/iOS/desktop/web are not tested.
- App-store, legal, privacy, and security reviews are not complete.
- Production release manifest signing is not implemented.
- Production backup/restore drills are not executed.

## Phase 21 Need
Create a copy-paste-ready Codex handoff prompt that accurately summarizes the stack, architecture, source docs, completed phases, known gaps, and exact next implementation steps.
