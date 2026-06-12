---
title: "FrontierBattle Gap Protocol Retrofit"
version: 0.1.1-frontierbattle
source_bundle: baseline-v1-retrofit
trinity_version: 0.1.1
status: adopted-additively
---

# Gap Protocol

FrontierBattle already has phase-specific `GAPS_FOR_CODEX*.md` files. This retrofit keeps those files canonical and uses `spec/HANDOFF_QUEUE.md` only for trinity-retrofit inheritance tracking.

## Gap Classes

- `GAPS_FOR_CODEX_PHASE21_20260521.md`: active software backlog and production-readiness evidence boundary.
- `LEGACY-GAP-*`: inherited retrofit drift such as missing context snapshots, missing overlay docs, or generic bundle scripts that require repo adaptation.
- `GAP-*`: new retrofit-only process gaps discovered after adoption.

## Non-Fixation Rule

If a gap requires live credentials, production infrastructure, platform approval, audits, or legal/security/privacy signoff, record the boundary and continue coding the next internally fillable executable path.

## Ownership Rule

The current agent must not assign unresolved gaps to itself. Use `agent:codex-handoff`, `agent:next-phase`, `agent:triage`, or `human:dominic` depending on the boundary.

