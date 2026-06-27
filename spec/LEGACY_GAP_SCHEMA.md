---
title: "FrontierBattle Legacy Gap Schema"
version: 0.1.0-frontierbattle
source_bundle: baseline-v1-retrofit
status: adopted-additively
---

# Legacy Gap Schema

Inherited retrofit drift is tracked in `spec/HANDOFF_QUEUE.md` using entries with:

- `id`: `LEGACY-GAP-YYYY-MM-DD-NNN`
- `discovered_during`: `REPO_DISCOVERY`
- `existing_since`
- `drift_category`: 1 through 8
- `risk_tier`: `T1`, `T2`, `T3`, or `T4`
- `remediation_deferred_until`
- `scope`
- `blocker`
- `owner`
- `logged_by`
- `logged_at`
- `phase`: `RETROFIT`
- `status`

`owner` must not equal `logged_by`.

