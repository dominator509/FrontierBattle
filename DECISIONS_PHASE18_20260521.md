# DECISIONS — PHASE18_20260521

## Phase 18 Decisions

1. Telemetry is diagnostic evidence only, not canonical state.
2. Crash/bug reports must include enough version/sync/session/content context for debugging.
3. Telemetry must redact secrets before local queueing or upload.
4. Telemetry must not collect seed phrases, private keys, wallet secrets, auth tokens, or unnecessary personal data.
5. Private crash logs are never written directly on-chain by default.
6. Offline queue and retry upload are required concepts.
7. Duplicate grouping and severity classification are required concepts.
8. User-submitted bug reports must support reproduction steps and optional screenshot attachment where allowed.
9. Admin/dashboard/API concepts are scaffolded but not production implementations.
10. Telemetry must include mod/content-pack/canon-private status when relevant to Phase 17 content-pipeline debugging.
