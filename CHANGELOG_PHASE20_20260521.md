# CHANGELOG — PHASE 20 — 20260521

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

## Not Changed
- No production deployment was performed.
- No unversioned control docs were overwritten.
- No smart-contract mainnet/testnet deployment was performed.
