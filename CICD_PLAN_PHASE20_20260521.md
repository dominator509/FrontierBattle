# CI/CD PLAN — PHASE 20 — 20260521

## Pipeline Stages
1. Source and version check.
2. Secret scan.
3. Static validation of Markdown/source-of-truth stale phrases.
4. Python scaffold tests.
5. TypeScript lint/compile placeholder stage.
6. GDScript/Godot validation placeholder stage.
7. Solidity/Foundry validation placeholder stage.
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

## CI Boundary
CI is evidence. CI does not determine canon, settlement, governance, XP, loot, ownership, bounties, or hardcore death.
