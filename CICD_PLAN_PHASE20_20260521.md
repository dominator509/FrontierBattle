# CI/CD PLAN — PHASE 20 — 20260521

## Pipeline Stages
1. Source and version check.
2. Secret scan via the local non-canonical classifier gate.
3. Static validation of Markdown/source-of-truth stale phrases.
4. Python scaffold tests.
5. TypeScript lint/compile placeholder stage.
6. GDScript/Godot headless and export-profile readiness stage.
7. Solidity/Foundry validation stage.
8. Schema validation.
9. Security gate.
10. Performance budget gate.
11. Package manifest generation.
12. Release artifact signing stage, manual approval required.

## Required Gates Before Release Candidate
- [ ] Phase 19 tests.
- [ ] Phase 20 packaging validation.
- [ ] No stale current-phase references.
- [ ] No secret patterns in source/package.
- [ ] Release manifest generated.
- [ ] Platform checklist completed.
- [ ] Contract/indexer/deployment checklist completed for target environment.

## Current Local Secret-Scan Gate
- `npm run test:secrets` classifies documented policy references, redaction/scanner rules, env-var references, test fixtures, and vendored `forge-std` fixtures separately from project-owned committed secret-like assignments.
- `npm run test:managed-secrets` validates a non-canonical managed-secret storage readiness contract for RPC, database, deployer, verification, hosting, signing, and external scan/audit secret references. It requires manager-backed secret names, protected production environments, rotation-runbook evidence, signing-event redaction, and no plaintext/client-exposed secret values.
- `npm run test:external-audit` validates a non-canonical external scan/audit readiness contract for CodeQL, secret scanning, dependency review, Solidity static analysis, independent audit evidence, SARIF/report artifacts, branch protection, clean-finding release policy, and audit scope across contracts, indexer/API, and Godot client.
- These local gates are scaffold evidence only; production CI still needs actual managed secret provisioning, live external scanning/audit service wiring, completed audit evidence, and release approval wiring.

## Current GitHub Actions Scaffold
- The workflow installs Node, Python, Foundry, and Godot before running Python validation, TypeScript checks, secret classification, Foundry scaffold gates, Godot headless scaffold gates, and the Godot export-profile readiness gate.
- The Godot/export stage also runs `npm run test:export-execution` to keep platform export artifact, signing/notarization, smoke-test, policy-review, hash, and release-manifest evidence requirements explicit while real exports remain blocked.
- The production signing stage runs `npm run test:signed-artifacts` before printing the manual-approval and managed-secret reminders, keeping signed-artifact, release-manifest signature, canon-package signature, redacted-log, public-verification-hash, and protected-signing-environment requirements explicit while real signing remains blocked.
- The workflow now uses current GitHub Node 24-era action majors for checkout, Node, and Python setup, opts JavaScript actions into the Node 24 runtime, and runs project Node checks on Node 24 to reduce runner-runtime deprecation risk observed in remote GitHub Actions evidence.
- `npm run test:cicd-evidence` validates the local workflow contains the required scaffold gates and blocks release evidence readiness until remote run history, hardened runner policy, managed secret storage, external scanning/audit integration, executed platform exports, signed artifact evidence, and deployment approvals are present.
- This is still scaffold CI evidence only; actual managed secret provisioning, live external scan/audit service integration, executed platform exports, signed artifacts, completed audits, and deployment approvals remain required before release.
- `npm run test:production-evidence` validates the Phase 21 external production evidence blocker across Git remote/remote CI, live RPC, Base Sepolia/source verification, deployed database/service/monitoring/DR, formal reviews/audit, signing, executed exports, and approvals.

## CI Boundary
CI is evidence. CI does not determine canon, settlement, governance, XP, loot, ownership, bounties, or hardcore death.
