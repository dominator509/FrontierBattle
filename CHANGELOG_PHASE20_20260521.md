# CHANGELOG — PHASE 20 — 20260521

## 2026-06-08 - Platform Export Evidence Bundle
- Added `tools/release/phase21_godot_platform_export_evidence_bundle_cli_20260608.ts` and `npm run release:godot-platform-evidence`.
- The bundle converts executed local Godot export reports into deterministic unsigned platform-export review evidence with artifact hashes, target coverage, preserved external platform blockers, and no release/canon/settlement authority.
- Remaining production signing, notarization, platform review, real device/browser smoke, store approval, audits, and legal/privacy/security approval remain external.

## Added
- Versioned Phase 20 roadmap.
- Source review log including extracted Phase 19 bundle review.
- Production packaging plan.
- Deployment/export checklist.
- Mobile, desktop, and web build checklists.
- App signing notes.
- Store-readiness checklist.
- Smart-contract, governance, indexer, and multiplayer deployment checklists.
- CI/CD plan.
- Release versioning plan.
- Crash/logging plan.
- Telemetry/privacy plan.
- Backup/restore plan.
- Release gate manifest scaffold.
- Release manifest builder/checker scaffold.
- Phase 20 validation script and validation report.

## Changed
- Roadmap status now states Phase 20 complete and Phase 21 next.
- Gaps now focus on Codex handoff, real compilation, real exports, audits, deployment, app-store/legal review, and production readiness.

## 2026-06-08 - Promotion Security Evidence Binding
- Added Phase 19 security evidence input to the one-shot Godot promotion pipeline.
- Platform-promotion evidence now blocks release manifests that omit the Phase 19 security evidence artifact/check before platform-review handoff.
- Real signing keys, notarization, platform approvals, executed signed exports, production release approval, audits, and legal/privacy/security approvals remain external.

## 2026-06-08 - Public Verification Release Evidence Binding
- Signed-artifact evidence now carries release evidence artifacts from release manifests as evidence-only refs.
- Public verification bundles now include release evidence counts, hashes, paths, authority boundaries, and a Required Release Evidence section.
- Platform-promotion evidence checks release-evidence count consistency before platform-review handoff.

## 2026-06-08 - Web Export Evidence Bundle
- Added `tools/release/phase21_godot_web_export_evidence_bundle_cli_20260608.ts`, `npm run release:godot-web-evidence`, and local Web export evidence tests.
- Bundles executed unsigned Godot Web export reports with local COOP/COEP HTTP smoke reports, binding artifact hashes to served probe hashes while preserving release approval as external evidence.

## Not Changed
- No production deployment was performed.
- No unversioned control docs were overwritten.
- No smart-contract mainnet/testnet deployment was performed.
