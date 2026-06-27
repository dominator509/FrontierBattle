# Obsidian + Serena Workspace Optimization

## Obsidian

Keep Obsidian vault state local to your machine and out of Git:
- Use `docs/ai/REPO_BRIEF.md`, `docs/ai/ARCHITECTURE_MAP.md`, `docs/ai/API_CONTRACTS.md`
  as primary anchors.
- Keep only canonical source-of-truth links in vault notes:
  - `SOURCE_OF_TRUTH_INDEX_PHASE21_20260521.md`
  - `ROADMAP_STATUS_PHASE21_20260521.md`
  - `GAPS_FOR_CODEX_PHASE21_20260521.md`
  - `PRODUCTION_EVIDENCE_STATUS_PHASE21_20260526.md`
- Keep Obsidian notes as targeted memory for decisions and handoffs.

## Serena

Serena is optimized in `.serena/project.yml` for this repo:
- language support includes TypeScript, Solidity, Markdown, JSON/YAML/TOML, PowerShell, and Python
- additional workspace folders include the contract and Godot roots for stable symbol discovery
- generated/build folders are explicitly ignored
- stable line endings default to LF for written source

## Bootstrap script

Use this local helper to create a quick workspace with project links:

- `powershell -ExecutionPolicy Bypass -File scripts/bootstrap-obsidian-vault.ps1`
- Add `-OpenNow` to launch the folder in the OS shell after creation.

## Quick commands

- Open the repo config quickly: `rtk Get-Content .serena/project.yml`
- Refresh mental context after large edits: re-open the repo with updated `project.yml`
- Keep `.obsidian/` untracked (added to `.gitignore`) so local vault settings remain private.
