# TEST PLAN — PHASE19_20260521

## Purpose
Define the first end-to-end testing strategy for the clean-room, canon-driven, blockchain-governed tactical/RPG universe protocol.

This is a scaffold-level test plan. It creates required test domains and acceptance boundaries, but it does not claim production quality or complete test coverage.

## Core Testing Principles

1. **Never trust the client.** Client outputs are evidence, not authority.
2. **Determinism must be reproducible.** Combat, progression, world sync, and replay-relevant systems must be reproducible from input state, ruleset version, content manifest, seed, and ordered commands.
3. **Canon remains external to tests.** Test fixtures may simulate chain/indexer/canon packages, but they do not become canonical records.
4. **Regression first.** Every new phase should run the prior phase tests where practical.
5. **Security, anti-cheat, and abuse tests are first-class tests.** They are not optional polish.

## Test Domains

| Domain | Purpose | Examples |
|---|---|---|
| Unit tests | Check isolated modules | stat math, hash formatting, redaction helpers |
| Integration tests | Check subsystem boundaries | world sync → GUI warning → combat entry |
| Deterministic simulation tests | Prove reproducibility | same commands + seed = same result hash |
| Combat formula tests | Check tactical rules | initiative, pathing, targeting, status hooks |
| Save/load tests | Check state persistence | local cache rebuild, save-state classification |
| Content validation tests | Check creator packages | schemas, manifests, asset refs, economy rules |
| Blockchain contract tests | Check protocol scaffolds | registry events, status transitions, access roles |
| Governance tests | Check proposal lifecycle | draft → validation → review → vote → timelock |
| Indexer tests | Check non-canonical mirror | cursor handling, replay, cache rebuild |
| Client sync tests | Check local mirror safety | stale state, hash mismatch, cache repair |
| GUI manifest tests | Check presentation-only updates | no code execution, warning coverage |
| Multiplayer desync tests | Check replay consistency | divergent command logs, reconnect, rollback |
| Network security tests | Check session boundary | invalid invite, replay spoof, host mismatch |
| Mobile performance tests | Check frame/load targets | FPS budget, memory budget, touch latency |
| Memory tests | Check resource bounds | chunk streaming, asset unload, cache limits |
| Asset-loading tests | Check content-addressed assets | missing asset, wrong hash, fallback behavior |
| Crash recovery tests | Check restart/requeue | telemetry queue, session recovery, safe UI |
| Bug-reporting tests | Check diagnostics | redaction, dedupe, severity, upload retry |
| Anti-cheat tests | Check abuse resistance | kill trading, bot loops, impossible commands |
| Abuse-case tests | Check hostile behavior | griefing, bounty farming, market manipulation |
| Fuzz/property tests | Explore edge cases | schema fuzzing, command sequence fuzzing |

## Required Regression Flow

```text
Phase 18 telemetry regression
→ Phase 19 test-plan/security/performance validation
→ future Phase 20 production packaging checks
```

## Deterministic Simulation Acceptance Pattern

```text
Input state + ruleset version + canon package hash + seed + ordered commands
= deterministic replay hash + deterministic result summary
```

A deterministic test fails if:

- the same input produces different hashes
- hidden time/global randomness affects outcome
- client-only state influences canonical result
- command ordering ambiguity changes settlement-relevant output

## Blockchain/Settlement Test Boundary

Phase 19 tests should check that high-value outcomes remain settlement candidates, not final truth:

- loot transfer candidates
- XP/progression candidates
- bounty claims
- hardcore death claims
- corpse/ghost/decay claims
- governance activation claims
- NFT/title transfer candidates

## Bug and Telemetry Test Boundary

Telemetry can support triage, exploit investigation, and security review. It cannot directly punish players, roll back state, mint rewards, transfer NFTs, activate canon, or settle outcomes.

## Minimum Test Artifacts

- test matrix JSON
- security checklist
- abuse-case matrix
- performance budget manifest
- deterministic test harness stub
- validation script

## Deferred Production Work

- real Godot test execution
- real Foundry tests
- real TypeScript tests
- full CI matrix
- mobile device lab
- load testing
- external security audit
- professional smart-contract audit
- formal legal/privacy review
