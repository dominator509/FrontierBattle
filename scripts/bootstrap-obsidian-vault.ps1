<#
.SYNOPSIS
Bootstrap a local Obsidian workspace for FrontierBattle.
#>

[CmdletBinding()]
param(
    [string] $RepoRoot = (Get-Location).Path,
    [string] $VaultPath = "",
    [switch] $OpenNow
)

$ErrorActionPreference = "Stop"
Set-StrictMode -Version Latest

function Resolve-RepoRoot([string]$Path) {
    if ([string]::IsNullOrWhiteSpace($Path)) {
        throw "RepoRoot is required."
    }

    $resolved = (Resolve-Path $Path).Path
    if (-not (Test-Path $resolved -PathType Container)) {
        throw "Repo root not found: $resolved"
    }

    return $resolved
}

function Ensure-Directory([string]$Path) {
    if (-not (Test-Path $Path)) {
        $null = New-Item -ItemType Directory -Path $Path -Force
    }
    return (Resolve-Path $Path).Path
}

$repoRoot = Resolve-RepoRoot -Path $RepoRoot
if ([string]::IsNullOrWhiteSpace($VaultPath)) {
    $VaultPath = Join-Path $repoRoot ".obsidian/FrontierBattle"
}

$vaultRoot = Ensure-Directory -Path $VaultPath
$configRoot = Ensure-Directory -Path (Join-Path $vaultRoot ".obsidian")
$notesRoot = Ensure-Directory -Path (Join-Path $vaultRoot "Notes")
$attachmentsRoot = Ensure-Directory -Path (Join-Path $vaultRoot "attachments")

$repoUri = "file:///" + ($repoRoot -replace "\\", "/")

$preferredSettings = @{
    promptDelete = $false
    alwaysUpdateLinks = $true
    attachmentFolderPath = "attachments"
    useMarkdownLinks = $true
    markdownLinkFormat = "absolute"
    defaultViewMode = "source"
} | ConvertTo-Json -Depth 3

$emptyConfig = @("{}")

Set-Content -Path (Join-Path $configRoot "app.json") -Value $preferredSettings -Encoding UTF8
Set-Content -Path (Join-Path $configRoot "appearance.json") -Value $emptyConfig -Encoding UTF8
Set-Content -Path (Join-Path $configRoot "hotkeys.json") -Value $emptyConfig -Encoding UTF8

$homeNote = @"
# FrontierBattle Local Workspace

This vault is an auto-generated local workspace for notes and decision links.
Use `git` as canonical source for project state and implementation truth.

## Core Source-of-Truth Documents

- [Source of Truth Index]($($repoUri)/SOURCE_OF_TRUTH_INDEX_PHASE21_20260521.md)
- [Roadmap Status Phase 21]($($repoUri)/ROADMAP_STATUS_PHASE21_20260521.md)
- [Phase 21 Gap Tracker]($($repoUri)/GAPS_FOR_CODEX_PHASE21_20260521.md)
- [Production Evidence Status]($($repoUri)/PRODUCTION_EVIDENCE_STATUS_PHASE21_20260526.md)
- [Final Project Status]($($repoUri)/FINAL_PROJECT_STATUS_PHASE21_20260521.md)

## Fast Recovery Notes

- Canon docs: `docs/ai/REPO_BRIEF.md`, `docs/ai/ARCHITECTURE_MAP.md`, `docs/ai/API_CONTRACTS.md`
- Active rollout queue: `spec/HANDOFF_QUEUE.md`
- Engine and content manifest: `spec/PROJECT_STATE.md`

## Helpful Commands

- `rtk git status --short`
- `rtk npm run typecheck`
- `rtk npm run release:local`
- `rtk git diff --check`
"@

Set-Content -Path (Join-Path $notesRoot "00-FrontierBattle.md") -Value $homeNote -Encoding UTF8

Write-Host "Obsidian workspace created at: $vaultRoot"
Write-Host "Main note: $(Join-Path $notesRoot '00-FrontierBattle.md')"

if ($OpenNow) {
    $uri = "file:///" + ($vaultRoot -replace "\\", "/")
    Start-Process $uri
}
