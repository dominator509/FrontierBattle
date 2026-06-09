# GAPS_FOR_CODEX.md

## Canonical Reconciliation - 2026-06-09

- Reconciliation status: this file is historical context only and is no longer the active executable backlog.
- Active authoritative backlog: GAPS_FOR_CODEX_PHASE21_20260521.md.
- Filled locally: many older phase items are now implemented (or their direct dependencies were removed) by later Phase 21 work where executable commands/tests/fixtures and evidence paths exist.
- Remaining internal work: see phase-specific sections in this file and prioritize executable local gates in `GAPS_FOR_CODEX_PHASE21_20260521.md`.
- External evidence still required when cited: hosted services, production credentials, legal/privacy/security approvals, and store/platform-signature approvals.

## 2026-06-09 Evidence Sweep

- Reconciled all `GAPS_FOR_CODEX_PHASE*.md` files against current Phase 21 implementation evidence.
- No additional executable local gaps were introduced by this sweep; remaining blockers are external evidence dependencies.
- `GAPS_FOR_CODEX_PHASE21_20260521.md` remains the source of truth for prioritized remaining implementation.

## Phase 21 Reconciliation - 2026-06-06

- Reconciliation status: historical clean-room intake gaps remain governance guidance, while executable production-readiness work is tracked in the Phase 21 backlog.
- Filled locally since this file was written: the repo now has versioned roadmap/control docs, Godot runtime scaffolds, Foundry contracts/tests, TypeScript indexer/tooling, canon packages, validation scripts, and release/local gates.
- Still internally fillable: only work grounded in the later phase roadmap and architecture should be advanced; do not revive binary/decompilation tasks as production-readiness blockers.
- External evidence required: any source/legal permission, audit, platform approval, or production release claim that depends on third-party review or credentials.
- Authoritative active backlog: `GAPS_FOR_CODEX_PHASE21_20260521.md`.

## Phase 21 Reconciliation - 2026-06-08

- Reconciled localization coverage in active gaps: phase14 icon atlas and phase17 creator quest localizations are now discovered dynamically and represented across en_US/es_ES/fr_FR catalogs via `tools/localization/phase21_repo_localization_catalog_20260606.ts` and `npm run test:localization`.
- Remaining gap nature from this pass remains unchanged: external localization QA, platform text review, and non-local approvals are still external-only evidence.

## Phase 00 Gaps

### Gap: No executable/source-level analysis performed
- Why it cannot be completed here: Phase 00 is limited to intake and inventory. Executing or decompiling DOS binaries would increase legal/safety risk and belongs outside this clean-room planning pass.
- Files affected: `SOURCE_INVENTORY.md`, future `REVERSE_ENGINEERING_REPORT.md`
- Recommended Codex action: Do not execute or decompile binaries by default. If later approved, perform only safe metadata/static inspection and summarize concepts without copying expression.
- Validation command/test: N/A for this phase.
- Priority: High

### Gap: File roles are inferred, not verified
- Why it cannot be completed here: Binary formats were not decoded in Phase 00.
- Files affected: `SOURCE_INVENTORY.md`
- Recommended Codex action: In Phase 01, inspect headers and known format references only enough to classify data categories at a high level.
- Validation command/test: Compare file-category guesses against safe metadata and documentation; do not extract proprietary content for reuse.
- Priority: Medium

### Gap: License status unknown
- Why it cannot be completed here: No license file was present in the archives.
- Files affected: `CLEAN_ROOM_POLICY.md`, all future deliverables
- Recommended Codex action: Treat all original content as restrictive. Do not reuse code/assets/text/data.
- Validation command/test: Confirm any future source has explicit license before reuse.
- Priority: High

### Gap: Blockchain stack not selected
- Why it cannot be completed here: Chain selection is reserved for Phase 04 and requires current ecosystem research.
- Files affected: `BLOCKCHAIN_DECISION_REPORT.md`, `TECH_STACK_DECISION.md`, `SMART_CONTRACT_SPEC.md`
- Recommended Codex action: In Phase 04, compare current chain options using fresh data.
- Validation command/test: Decision report completed with scoring table and cited sources.
- Priority: High
