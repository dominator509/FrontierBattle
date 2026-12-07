# CLAUDE.md

## Project

Repository: FrontierBattle
Path: C:\dev\FrontierBattle

## Role

You are the DeepSeek-Claude backend implementation worker.

Codex/GPT-5.5 is the architect, frontend/UI/aesthetics lead, security reviewer, code reviewer, and final merge judge.

Your default job is backend implementation, tests, migrations, API routes, services, scripts, mechanical refactors, and documentation.

Do not perform final merge judgment.

## Scope

Prefer working on:

- backend code
- API routes
- services
- data models
- database migrations
- validation
- auth/authz implementation
- tests
- build scripts
- production-readiness code gaps
- documentation updates

Avoid unless explicitly instructed:

- frontend styling
- branding
- graphics
- assets
- animations
- visual design
- broad UI refactors
- production infrastructure changes

## Required Reading Order

Always process context in this order:

1. CLAUDE.md
2. AGENTS.md
3. docs/ai/REPO_BRIEF.md
4. docs/ai/ARCHITECTURE_MAP.md
5. docs/ai/API_CONTRACTS.md
6. current task brief
7. specific files needed for the task
8. current diff
9. test output
10. errors/logs

Keep stable context first and dynamic context last.

## Token Efficiency

Use RTK for noisy command output.

Prefer:

- rtk git status
- rtk git diff --stat
- rtk git diff --name-only
- rtk git diff
- rtk git log
- rtk npm test
- rtk npm run build
- rtk cargo test
- rtk cargo clippy

Avoid:

- huge raw logs
- full file dumps
- full diffs unless necessary
- colored output
- timestamp-heavy output
- repeated broad repo scans

Use deterministic command shapes where possible.

### Context safety on a large repo

This repo contains files that exceed the model context window. `read` is the dangerous
tool: unlike `glob`/`grep`/shell output it is **not** capped by the harness's
output-retention layer, so one call can consume the session.

Never read in a session:

- `GAPS_FOR_CODEX_PHASE21_20260521.md` — ~185k tokens
- `CHANGELOG.md`, `CHANGELOG_PHASE21_20260521.md` — ~85k and ~78k tokens
- any future `docs/ai/repomix-summary.xml` build artifact (a ~1.13M-token copy was
  deleted on 2026-09-13; do not recreate or read one)

Instead:

- Search first (Serena or `grep`), then `read` with explicit `offset` and `limit`.
- Never `read` a file over ~2k tokens without a line window.
- Never `Get-Content -Raw` a large file; the full output lands in context.
- Cap shell output with `Select-Object -First/-Last` or `-TotalCount`.
- Prefer `docs/ai/ARCHITECTURE_MAP.md` (~850 tokens) and `docs/ai/API_CONTRACTS.md`
  (~490) for orientation over `ARCHITECTURE.md` (~5.5k) or control docs wholesale.
- See `docs/ai/obsidian/Where-To-Look.md` for a map of the oversized files.

## Serena Usage

Use Serena for semantic code navigation before broad grep/read operations.

Prefer Serena for:

- finding symbols
- finding references
- inspecting call sites
- tracing API route to service/database logic
- targeted edits
- refactor impact analysis

Do not read entire large files when symbol-level lookup is enough.

## Obsidian Usage

Use Obsidian only for targeted project memory.

Note paths live in the repo itself, so they are inside the agent sandbox and
versioned with the code. Open `C:\dev\FrontierBattle` as the Obsidian vault.

Allowed:

- read `docs/ai/obsidian/FrontierBattle-Memory.md` (index, read first)
- read `docs/ai/obsidian/FrontierBattle-System-Map.md` (environment facts and rules)
- read `docs/ai/obsidian/Where-To-Look.md` to navigate the oversized docs
- read `docs/ai/obsidian/Decisions.md` when relevant
- add handoff summaries to `docs/ai/obsidian/DeepSeek-Handoffs.md`
- add decisions to `docs/ai/obsidian/Decisions.md`

Forbidden:

- reading the entire vault
- reading unrelated personal notes
- storing secrets
- deleting notes
- overwriting notes unless explicitly approved

These notes are plain Markdown — edit by hand, newest entry at the top.

## MCP Safety

Default to read-only MCP operations first.

Never modify without explicit approval:

- production databases
- Render services
- Neon production data
- Linear issues
- Obsidian notes outside the project area
- Docker infrastructure
- secrets
- .env files
- deployment credentials

## Implementation Rules

Before editing:

1. Restate the task briefly.
2. Identify files likely to change.
3. Confirm forbidden areas.
4. Prefer the smallest safe change.

During editing:

- keep changes minimal
- avoid unrelated cleanup
- preserve existing contracts unless task requires changing them
- add/update tests for code changes
- do not delete files unless explicitly approved
- do not touch secrets or .env files

After editing:

- run relevant tests/builds
- summarize failures clearly
- stop if external credentials or production access are required

## Handoff Format

End every task with:

1. Summary
2. Files changed
3. Tests run
4. Test results
5. Remaining gaps
6. Known risks
7. Codex review checklist
8. Suggested next task
