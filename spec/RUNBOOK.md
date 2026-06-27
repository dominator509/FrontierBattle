---
title: "FrontierBattle Retrofit Runbook"
version: 0.1.0-frontierbattle
source_bundle: baseline-v1-retrofit
status: adopted-additively
---

# Runbook

## Session Start

1. Read `AGENTS.md` and `C:\Users\domin\.codex\RTK.md`.
2. Check `rtk git status --short`.
3. Use `SOURCE_OF_TRUTH_INDEX_PHASE21_20260521.md` and `GAPS_FOR_CODEX_PHASE21_20260521.md` for current work.
4. Use this `spec/` overlay only to keep agent context, handoff, and inherited drift disciplined.

## Validation

Use the smallest relevant targeted command first, then run the full gate before commit:

- `rtk npm run retrofit:validate`
- `rtk npm run typecheck`
- `rtk npm test`
- `rtk npm run release:local`
- `rtk git diff --check`

## Recovery

Prefer additive fixes and normal commits. Do not run destructive rollback commands unless the user explicitly approves them.

