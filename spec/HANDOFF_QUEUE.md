---
title: "FrontierBattle Retrofit Handoff Queue"
version: 0.1.0-frontierbattle
status: active
active_software_backlog: "GAPS_FOR_CODEX_PHASE21_20260521.md"
---

# Handoff Queue

This queue tracks retrofit inheritance only. It does not replace the active Phase 21 software backlog.

```yaml
- id: LEGACY-GAP-2026-06-12-001
  discovered_during: REPO_DISCOVERY
  existing_since: unknown
  drift_category: 2
  risk_tier: T1
  remediation_deferred_until: T1
  scope: docs/ai
  blocker: "AI context docs were placeholders rather than deterministic FrontierBattle context."
  owner: agent:codex-handoff
  logged_by: agent:codex-phase21-retrofit
  logged_at: "2026-06-12T09:12:00Z"
  phase: RETROFIT
  status: RESOLVED
- id: LEGACY-GAP-2026-06-12-002
  discovered_during: REPO_DISCOVERY
  existing_since: unknown
  drift_category: 1
  risk_tier: T1
  remediation_deferred_until: T1
  scope: spec
  blocker: "No repo-native trinity retrofit overlay existed."
  owner: agent:codex-handoff
  logged_by: agent:codex-phase21-retrofit
  logged_at: "2026-06-12T09:12:00Z"
  phase: RETROFIT
  status: RESOLVED
- id: LEGACY-GAP-2026-06-12-003
  discovered_during: REPO_DISCOVERY
  existing_since: unknown
  drift_category: 5
  risk_tier: T1
  remediation_deferred_until: T1
  scope: spec/HANDOFF_QUEUE.md
  blocker: "No retrofit-specific inherited-drift queue existed."
  owner: agent:codex-handoff
  logged_by: agent:codex-phase21-retrofit
  logged_at: "2026-06-12T09:12:00Z"
  phase: RETROFIT
  status: RESOLVED
- id: LEGACY-GAP-2026-06-12-004
  discovered_during: REPO_DISCOVERY
  existing_since: baseline-v1-retrofit
  drift_category: 3
  risk_tier: T3
  remediation_deferred_until: T3
  scope: baseline_v1_retrofit_complete.zip kit/scripts
  blocker: "No generic Bash scripts were retained for live execution; runtime commands were validated through RTK-wrapped PowerShell/TypeScript equivalents."
  owner: agent:codex-handoff
  logged_by: agent:codex-phase21-retrofit
  logged_at: "2026-06-12T09:12:00Z"
  phase: RETROFIT
  status: RESOLVED
```

