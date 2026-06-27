---
title: "FrontierBattle Retrofit Repo Inventory"
version: 0.1.0-frontierbattle
generated_at: "2026-06-12T09:12:00Z"
generated_by: "agent:codex-phase21-retrofit"
status: current-at-generation
---

# Repo Inventory

## Current State

- Branch at retrofit start: `main`
- Retrofit branch: `retrofit/baseline-v1`
- Backup tag: `pre-retrofit-20260612T091200Z`
- Active source of truth: `SOURCE_OF_TRUTH_INDEX_PHASE21_20260521.md`
- Active software backlog: `GAPS_FOR_CODEX_PHASE21_20260521.md`
- CI workflow: `.github/workflows/phase20_ci_plan_20260521.yml`

## Source Families

| Extension | Files | Lines |
|-----------|------:|------:|
| `.ts` | 189 | 66788 |
| `.gd` | 118 | 13579 |
| `.sol` | 18 | 3421 |
| `.py` | 17 | 5167 |
| `.json` | 117 | 23322 |

Counts exclude `node_modules` and vendored Foundry libraries.

## Main Validation Gates

- `npm run validate:phase06-21`
- `npm run schema:validate`
- `npm run typecheck`
- `npm test`
- `npm run build:contracts`
- `npm run test:contracts`
- `npm run test:contracts:gas`
- `npm run deploy:contracts:dry-run`
- `npm run test:godot:phase`
- `npm run release:godot-runtime-snapshot`
- `npm run build:godot:headless`
- `npm run release:local`

## Candidate Retrofit Drift

- Placeholder AI context docs existed under `docs/ai`.
- No `spec/` trinity overlay existed before this retrofit.
- No retrofit-specific handoff queue or inventory existed before this retrofit.
- No live generic Bash/Linux-only bundle scripts were retained for FrontierBattle; runtime helper flow is implemented with RTK-wrapped PowerShell/TypeScript commands.

## Authority Boundary

This inventory is local context evidence only. It is not production, canon, settlement, signing, audit, legal, privacy, security, or platform approval evidence.

