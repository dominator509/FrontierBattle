---
project: FrontierBattle
type: decision-log
tags: [frontierbattle, agent-memory, decisions]
---

# Decisions

Durable decisions with rationale. Newest at the top. Never rewrite history — if a
decision is reversed, add a new entry that supersedes it.

Fields: `Status:`, `Context:`, `Decision:`, `Rationale:`, `Consequences:`.

---

### 2026-09-13 - Deleted the memory token-budget apparatus

Status: accepted

Context: A prior pass in this same session built `memory-validate.ps1`,
`memory-rotate.ps1`, `memory-capture.ps1` and a `Budget-Policy.md` to keep the notes
within token caps: ~6,700 tokens of PowerShell and ~1,500 tokens of policy, guarding a
note set that contained **four** entries. Three separate bugs in that apparatus were all
invented-threshold bugs — a hard session-start token target, a 120-character entry
minimum, and a 900-token `Decisions.md` cap that contradicted the 12-entry rotation rule
and could never be satisfied. The entry minimum in particular rejected legitimate
concise handoffs and made capture fail on every invocation.

Decision: Delete the three scripts, `Budget-Policy.md`, and the three `memory:*` npm
entries. Keep the notes as plain hand-maintained Markdown with no size machinery.

Rationale:
- The apparatus optimised a proxy (tokens) rather than the goal (quality), and its
  thresholds rejected correct work rather than catching bad work.
- A note set nobody was writing to did not need a maintenance pipeline. Unbounded growth
  was a hypothetical problem; broken capture was an actual one.
- With a 1M-token context window, note size is not a real constraint. The real hazard is
  a single unbounded `read` of a generated artifact, which is a different problem with a
  different fix.

Consequences:
- Note growth is now unmanaged. Acceptable while the folder is a few thousand tokens of
  real content; reconsider tooling only if it grows substantially.
- The genuine guardrail survives, and it costs almost nothing: the oversized-file warning
  in the Context Safety sections of `AGENTS.md` / `CLAUDE.md`, which prevents a
  ~1.13M-token accidental read.
- Lesson to carry forward: do not invent numeric thresholds. Gate on structure or on a
  measured hazard, never on a number chosen to feel safe.

---

### 2026-09-13 - Notes are non-authoritative

Status: accepted

Context: Memory notes can drift from the code they describe.

Decision: Phase 21 control docs and `docs/ai/*.md` anchors outrank every note in this
folder. On conflict, the code or control doc wins and the note is corrected.

Consequences: Notes hold summaries, rationale, and pointers — not restated requirements
that can silently go stale.

---

### 2026-09-13 - Repo-local memory, not the external Obsidian vault

Status: accepted

Context: `AGENTS.md` / `CLAUDE.md` pointed agents at `Projects/FrontierBattle/*.md` in the
central vault. That vault holds only `.obsidian` — no `Projects/` — so the paths resolved
to nothing. It is also outside the agent sandbox, and no Obsidian MCP server is registered.

Decision: Keep memory as Markdown inside the repo at `docs/ai/obsidian/`, and treat the
repo itself as the Obsidian vault (`.obsidian/` is gitignored; `.md` is not).

Rationale: Inside the sandbox with no approval friction; versioned with the code;
readable by agent and human; openable directly in Obsidian.

Consequences: Memory is committed, so secrets must never be written here.
