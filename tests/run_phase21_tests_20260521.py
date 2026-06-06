#!/usr/bin/env python3
from pathlib import Path
import re, json
ROOT = Path(__file__).resolve().parents[1]
required = [
    'PHASE_21_ROADMAP_PHASE21_20260521.md',
    'PHASE_21_SOURCE_REVIEW_LOG_PHASE21_20260521.md',
    'CODEX_HANDOFF_PROMPT_PHASE21_20260521.md',
    'CODEX_IMPLEMENTATION_BACKLOG_PHASE21_20260521.md',
    'FINAL_PROJECT_STATUS_PHASE21_20260521.md',
    'SOURCE_OF_TRUTH_INDEX_PHASE21_20260521.md',
    'ROADMAP_STATUS_PHASE21_20260521.md',
    'CHANGELOG_PHASE21_20260521.md',
    'DECISIONS_PHASE21_20260521.md',
    'GAPS_FOR_CODEX_PHASE21_20260521.md',
    'BUILD_ROADMAP_PHASE21_20260521.md',
    'PHASE_21_VALIDATION_REPORT_PHASE21_20260521.md',
]
for name in required:
    assert (ROOT / name).exists(), f'missing {name}'

prompt = (ROOT / 'CODEX_HANDOFF_PROMPT_PHASE21_20260521.md').read_text(encoding='utf-8')
required_phrases = [
    'Godot 4.x', 'GDScript-first', 'Base Sepolia', 'Base mainnet', 'Solidity', 'Foundry',
    'TypeScript', 'SMALL PATCH → LOCAL VALIDATION → SECURITY CHECK → REGRESSION CHECK → DOCUMENTATION UPDATE → COMMIT-READY OUTPUT',
    'Clean-room', 'Do not change the selected blockchain stack', 'expected failures',
    'mobile export', 'desktop export', 'web export', 'smart-contract', 'indexer',
    'governance', 'GUI manifest', 'telemetry', 'security audit', 'performance profiling', 'multiplayer'
]
for phrase in required_phrases:
    assert phrase.lower() in prompt.lower(), f'prompt missing phrase: {phrase}'

status = (ROOT / 'ROADMAP_STATUS_PHASE21_20260521.md').read_text(encoding='utf-8')
assert 'Phase 21 is complete' in status
assert 'No Phase 22 is defined' in status

stale_forbidden = [
    'Phase 20 is complete. Phase 21 is next.',
    'Phase 19 is complete. Phase 20 is next.',
    'blockchain stack not selected',
    'Phase 04 is next',
    'Phase 07 is next',
]
for name in required:
    text = (ROOT / name).read_text(encoding='utf-8').lower()
    for forbidden in stale_forbidden:
        assert forbidden.lower() not in text, f'stale phrase in {name}: {forbidden}'

gap_files = [
    'GAPS_FOR_CODEX.md',
    'GAPS_FOR_CODEX_PHASE07_CORRECTED_20260521.md',
    'GAPS_FOR_CODEX_PHASE08_20260521.md',
    'GAPS_FOR_CODEX_PHASE09_20260521.md',
    'GAPS_FOR_CODEX_PHASE10_20260521.md',
    'GAPS_FOR_CODEX_PHASE11_20260521.md',
    'GAPS_FOR_CODEX_PHASE12_20260521.md',
    'GAPS_FOR_CODEX_PHASE13_20260521.md',
    'GAPS_FOR_CODEX_PHASE14_20260521.md',
    'GAPS_FOR_CODEX_PHASE15_20260521.md',
    'GAPS_FOR_CODEX_PHASE16_20260521.md',
    'GAPS_FOR_CODEX_PHASE17_20260521.md',
    'GAPS_FOR_CODEX_PHASE18_20260521.md',
    'GAPS_FOR_CODEX_PHASE19_20260521.md',
    'GAPS_FOR_CODEX_PHASE20_20260521.md',
    'GAPS_FOR_CODEX_PHASE21_20260521.md',
]
for name in gap_files:
    path = ROOT / name
    assert path.exists(), f'missing gap reconciliation file: {name}'
    text = path.read_text(encoding='utf-8')
    assert '## Phase 21 Reconciliation - 2026-06-06' in text, f'missing Phase 21 reconciliation marker in {name}'
    lower_text = text.lower()
    for required_term in ['reconciliation status', 'filled locally', 'still internally fillable', 'external evidence required']:
        assert required_term in lower_text, f'missing reconciliation term in {name}: {required_term}'
    assert 'GAPS_FOR_CODEX_PHASE21_20260521.md' in text, f'{name} must point to the active Phase 21 backlog'

print('Phase 21 validation passed: 7 check groups passed.')
