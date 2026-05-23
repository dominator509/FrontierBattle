# PRODUCTION PACKAGING PLAN — PHASE 20 — 20260521

## Current Objective
Define how the project should be packaged for release candidates across Godot client builds, web/desktop/mobile exports, smart contracts, indexer/API services, multiplayer/hosting components, telemetry, and creator tooling.

## Release Principle
Packaging is not authority. Release packages deliver software, manifests, tools, and services. They do not decide canon, ownership, XP, loot, bounties, hardcore death, governance approval, or settlement.

## Package Families
| Package | Purpose | Release Gate |
|---|---|---|
| Godot client | Player-facing game client | Godot export test, deterministic fixture replay, GUI warning check |
| Web build | Browser-accessible client | Web export check, storage/cache behavior, wallet/platform limitations |
| Desktop builds | Windows/macOS/Linux clients | signing/notarization, installer smoke tests |
| Mobile builds | Android/iOS clients | app signing, store-readiness review, platform NFT/wallet restrictions |
| Smart contracts | Canon/manifests/governance/title registry | Foundry tests, audit checklist, dry-run deployment |
| Indexer/API | Rebuildable read mirror + sync API | event replay tests, reindex from genesis/source checkpoint |
| Multiplayer/relay | session coordination and evidence relay | load/desync/reconnect tests |
| Creator tooling | editor/modding/proposal builder | schema validation and packaging tests |
| Telemetry backend | bug/crash diagnostic system | privacy/redaction/retention tests |

## Release Channels
- `dev`: local-only scaffolds and fixtures.
- `internal`: team-only packaged builds.
- `alpha`: invite-only networked testing with non-production contracts.
- `beta`: broader testing after security gates and platform review.
- `release-candidate`: frozen version with full checklist signoff.
- `production`: only after audits, compliance, monitoring, rollback, and governance readiness.

## Canon Package Rule
Every release must record:
- client build version
- ruleset version support
- manifest schema versions
- content package hashes
- contract addresses by network, if any
- indexer schema version
- signed release manifest hash

## Release Blockers
- stale phase/status docs
- unsigned or unverifiable package manifest
- failed deterministic replay fixture
- failed security gate
- failed privacy redaction gate
- failed reindex test
- unresolved high/critical security finding
- unreviewed app-store/platform policy risk
- production private keys/secrets in repository or package
