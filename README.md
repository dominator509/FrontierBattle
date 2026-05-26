# FrontierBattle / Abandonware Resurrection Project

Clean-room, canon-driven tactical/RPG universe protocol and Godot client scaffold.

GitHub repository: `dominator509/FrontierBattle`.

## Current Status
The local scaffold build is caught up through the Phase 20 validation surface. It is still not production-ready.

The project is not production-ready. Phase 00-21 planning/scaffold artifacts are present, and current work should follow `CODEX_HANDOFF_PROMPT_PHASE21_20260521.md`.

## Source Of Truth
Prefer the latest phase-specific control documents when versioned and unversioned files disagree:

- `SOURCE_OF_TRUTH_INDEX_PHASE21_20260521.md`
- `ROADMAP_STATUS_PHASE21_20260521.md`
- `DECISIONS_PHASE21_20260521.md`
- `GAPS_FOR_CODEX_PHASE21_20260521.md`
- `CODEX_IMPLEMENTATION_BACKLOG_PHASE21_20260521.md`

## Selected Stack
- Godot 4.x, GDScript-first client.
- Base Sepolia for development and Base mainnet only after readiness gates.
- Solidity + Foundry for smart contracts.
- TypeScript + Node.js for indexer/API/tooling.
- Python validation scripts for current scaffold checks.

## Baseline Validation
Run from the repository root:

```bash
python tests/run_phase19_tests_20260521.py
python tests/run_phase20_tests_20260521.py
python tests/run_phase21_tests_20260521.py
```

Or, after installing Node dependencies:

```bash
npm run validate:phase19-21
npm run typecheck
```

Current local results:

- Phase 06-21 Python validations pass.
- Phase 14-18 validation includes restored schemas/fixtures for visual, networking, hosting, mod/content, and telemetry boundaries, including fixture-to-schema checks.
- `npm run typecheck` passes.
- `npm test` runs 66 TypeScript scaffold tests.
- `forge build` passes.
- `forge test -vvv` runs 27 Foundry scaffold tests, including targeted invariant checks with adversarial unauthorized mutation attempts across the current scaffold registries.
- `npm run test:contracts:gas` checks the scaffold Foundry gas snapshot for deterministic non-fuzz/non-invariant tests.
- The TypeScript test suite checks scaffold contract gas budgets against `chain/contracts/GAS_BUDGETS_PHASE21_20260524.json`, and `npm run test:contracts:gas-review` blocks formal gas-review readiness until production fee assumptions, reviewed budgets, reapproval evidence, and audit evidence are present.
- `npm run deploy:contracts:dry-run` runs the guarded local Phase 07 registry deployment script without broadcasting transactions.
- `npm run test:godot:phase` runs 19 Godot scaffold checks.
- Godot headless bootstrap passes.
- `npm run test:exports` validates non-secret Godot export profile scaffolds for Android, iOS, Windows, macOS, Linux, and Web without treating them as production exports.
- `npm run test:secrets` classifies documented policy references, redaction/scanner rules, env-var references, test fixtures, and vendored `forge-std` fixtures while blocking unapproved committed secret-like assignments.
- The Phase 20 GitHub Actions scaffold installs Node/Python/Foundry/Godot before running the local validation, TypeScript, secret, Foundry, and Godot scaffold gates; `npm run test:cicd-evidence` blocks CI/CD evidence readiness until remote run history, runner hardening, managed secrets, external scan/audit integration, executed exports, signed artifact evidence, and deployment approvals are present.
- `npm run test:production-evidence` blocks Phase 21 production evidence readiness until Git remote/remote CI, live RPC, Base Sepolia deployment/source verification, deployed database/service/monitoring/DR, formal reviews/audit, signing, executed exports, and approvals are present.
- `npm run test:canon-package` runs the local non-canonical Phase 06 canon package content-addressed sync flow; durable production content-addressed storage, live chain registration, deployed client loading, and promotion approvals remain unproven.
- `npm run test:creator-content` runs the local non-canonical Phase 17 creator content readiness gate; production editor UI, creator portal workflows, moderation/legal review, governance execution, and live activation remain unproven.
- `npm run test:backup` runs the local Phase 08 file-backed indexer backup/restore drill; production database disaster recovery remains unproven.
- `npm run test:indexer-deployment` runs the local non-canonical Phase 08 indexer deployment-evidence gate; production RPC credentials, deployed database dry runs, service hosting, monitoring, disaster recovery, and deployment approval remain unproven.
- `npm run test:indexer-live-wiring` runs the local non-canonical Phase 08 live-wiring gate across runtime, database dry-run, RPC probe evidence, health, latency, alert routing, operations readiness, and deployment evidence; actual production credentials/infrastructure remain unproven.
- `npm run test:telemetry` runs the local non-canonical Phase 18 telemetry privacy/admin triage gate; deployed telemetry storage, symbolication, admin UI, legal review, and live deletion/export operations remain unproven.

For the full local gate:

```bash
npm run release:local
```

## Production Rule
Do not deploy contracts, release clients, or claim canon/settlement readiness until tests, audits, security review, privacy/legal review, app-store/platform review, release signing, and rollback/deprecation procedures are complete.
