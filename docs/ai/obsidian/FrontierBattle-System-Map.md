---
project: FrontierBattle
type: system-note
tags: [frontierbattle, agent-memory]
---

# FrontierBattle System Map

Non-obvious environment facts and working rules. Verified 2026-09-13.

## Environment

- **No MCP servers are configured.** There is no `obsidian_*` tooling. The DSH profile
  patch layer (`.dsh/profiles/web/cordis.patch.yml`) is an empty list.
- **The external Obsidian vault is empty.** `OneDrive/Documents/Obsidian Vault` holds
  only `.obsidian` — no `Projects/`. Memory lives in this folder instead.
- **This repo is the Obsidian vault.** `C:\dev\FrontierBattle\.obsidian` exists and the
  repo is registered in `obsidian.json`. `.obsidian/` is gitignored; `.md` content is not.
- **Git is blocked in the agent sandbox** (`Access is denied`). Do not rely on Git to
  diff or verify in a sandboxed session; use file tools.
- **Node/npm cannot run in the sandbox** — piped stdio hits EPERM. npm scripts are
  unverifiable from inside a session.
- **Array splatting is broken in the local pwsh build.** `& $script @array` does not bind
  parameter names: the second element is consumed as a positional argument. Call scripts
  with direct named parameters.

## Sandbox boundary

| Path | Access |
| --- | --- |
| `C:\dev\FrontierBattle\**` | read + write |
| `C:\Users\domin\.dsh\**` | read; write to session area |
| OneDrive Obsidian vault | denied without escalation |
| Other `C:\dev\<project>` vaults | denied without escalation |

## Context discipline

The repo contains files larger than the model context window. `read` is the only tool
**not** bounded by the harness output-retention layer (`glob`, `grep`, shell, `web_fetch`
and `web_search` are capped; `read` paginates via `offset`/`limit` with no total-size
guard).

- Never read `GAPS_FOR_CODEX_PHASE21_20260521.md`, `CHANGELOG.md`,
  `CHANGELOG_PHASE21_20260521.md`, or any generated `repomix-summary.xml` wholesale.
- Search first, then `read` with an explicit window.
- Never `Get-Content -Raw` a large file; the output lands in context.

## Layering

1. Phase 21 control docs — authoritative
2. `docs/ai/*.md` anchors — authoritative summaries
3. `docs/ai/obsidian/*.md` — notes, non-authoritative, hand-maintained

## Rules

Allowed: read this folder; add or edit notes; search by project.

Forbidden without approval: reading the whole external vault or personal notes; storing
secrets; writing outside the project area.
