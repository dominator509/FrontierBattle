---
project: FrontierBattle
type: navigation
tags: [frontierbattle, agent-memory, navigation]
---

# Where To Look

Map of the large repo docs, so an agent can jump to a section instead of reading a file
that exceeds the context window. Keep this short and honest. Measured 2026-09-13.

## The oversized files

| File | Size | Shape |
| --- | ---: | --- |
| `GAPS_FOR_CODEX_PHASE21_20260521.md` | ~185k tokens | 3863 lines, 550 `##` sections |
| `CHANGELOG.md` | ~85k tokens | chronological |
| `CHANGELOG_PHASE21_20260521.md` | ~78k tokens | chronological |
| `docs/ai/repomix-summary.xml` | deleted 2026-09-13 | was ~1.13M tokens, referenced by nothing |

Never open any of these whole. `grep` the topic, then `read` a bounded line range.

## How `GAPS_FOR_CODEX_PHASE21` is actually structured

It is an **append-only chronological log**, not a topic document. Verified:

- 434 × `## Latest Local Implementation Delta - <date> <title>`
- 23 × `## Direct Implementation Update`
- 93 other one-off `##` headings (patch notes, snapshots)
- Entries span **2026-05-22 to 2026-06-20**, so the newest entry is ~3 months old
  relative to 2026-09-13

**There is no topic locality.** Grepping for a topic returns sections scattered across
the file — `Settlement` appears in 62 sections spanning lines 3–3759, `Governance` in 34
spanning 338–3786. A topic→line-range index would therefore be misleading, which is why
this page does not provide one.

Practical consequence: this file cannot be navigated by topic. Either grep for a literal
string and read the surrounding ±20 lines, or rely on the curated anchors below.

## Curated anchors

For orientation, prefer these over the control docs:

| Question | Read |
| --- | --- |
| What is this project, what's the stack, what commands exist? | `docs/ai/REPO_BRIEF.md` |
| How is it structured, what talks to what? | `docs/ai/ARCHITECTURE_MAP.md` |
| What are the API routes and auth expectations? | `docs/ai/API_CONTRACTS.md` |
| What is authoritative right now? | `SOURCE_OF_TRUTH_INDEX_PHASE21_20260521.md` |
| What was the latest agent handoff? | `docs/ai/HANDOFF_LOG.md` |

## Sizing guidance

The volume is large but the anchors are small: `REPO_BRIEF` ~1.2k tokens,
`ARCHITECTURE_MAP` ~850, `API_CONTRACTS` ~490. For most orientation questions those three
are sufficient. The multi-hundred-thousand-token files are evidence logs, not reading
material.

## Open problem

`GAPS_FOR_CODEX_PHASE21_20260521.md` grew ~494 sections in about a month. If that rate
continues it will keep outgrowing usefulness. Recurring fix, if it becomes worth doing:
split the log by phase or month, and add a real topic index at that point. Do not build
tooling for it pre-emptively.
