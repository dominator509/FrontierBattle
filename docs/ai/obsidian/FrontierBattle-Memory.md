---
project: FrontierBattle
type: index
tags: [frontierbattle, agent-memory]
---

# FrontierBattle Agent Memory

Read this first. Plain Markdown notes inside the repo, at `docs/ai/obsidian/`. No
tooling, no scripts, no token bookkeeping — edit them by hand like any other doc.

Why so minimal: a previous attempt added a PowerShell budget/rotation system (~6,700
tokens of code) to guard four entries. It was deleted. Notes that nobody writes to do
not need a maintenance pipeline. If this folder ever grows past a few thousand tokens of
real content, reconsider tooling then, not now.

## Notes

- [[FrontierBattle-System-Map]] — environment facts, boundaries, working rules
- [[Where-To-Look]] — how to navigate the oversized docs without reading them
- [[Decisions]] — durable decisions with rationale
- [[Codex-Reviews]] — review summaries
- [[DeepSeek-Handoffs]] — handoff summaries

## Canonical anchors

These outrank every note here. On conflict, the repo doc wins.

- `docs/ai/REPO_BRIEF.md` — stack, entrypoints, commands, do-not-touch
- `docs/ai/ARCHITECTURE_MAP.md` — modules, data flow, API boundaries
- `docs/ai/API_CONTRACTS.md` — routes, auth, frontend expectations

Active control set is Phase 21 at repo root: `SOURCE_OF_TRUTH_INDEX_*`,
`ROADMAP_STATUS_*`, `GAPS_FOR_CODEX_*`, `CODEX_IMPLEMENTATION_BACKLOG_*`.

Never record secrets, keys, RPC credentials, database URLs, or signing material here —
this folder is committed to Git.
