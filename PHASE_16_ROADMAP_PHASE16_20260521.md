# Abandonware Resurrection Project — Phase 16

- Version: `20260521`
- Phase: `16`
- Status: Phase 16 complete after this bundle is generated
- Next phase: Phase 17 — Editor, Modding, Proposal Builder, and Content Pipeline
- Versioning rule: all Phase 16 artifacts use versioned filenames; no unversioned control docs are overwritten.


## Current Objective

Define the decentralized/autonomous hosting model for the clean-room, canon-driven tactical/RPG universe protocol.

Phase 16 must make hosting practical instead of magical. It must separate:

1. MVP hosting
2. Advanced decentralized hosting
3. Long-term future features

## Source-of-Truth Basis

The master starter prompt explicitly requires Phase 16 to create/update a Phase 16 roadmap, a decentralized hosting spec, hosting scaffolding where practical, and hosting/security tests where practical. It also requires consideration of blockchain canon, player-hosted realms, community nodes, relay fallback, host migration, deterministic world state, content-addressed content packs, signed builds/manifests, anti-cheat limitations, moderation limitations, persistence, backups, security, privacy, abuse/griefing prevention, scalability, discoverability, and offline-first play where possible.

## Phase 16 Scope

Create versioned deliverables for:

- decentralized/autonomous hosting architecture
- host trust assumptions
- host node categories
- player/community/dedicated hosting boundaries
- relay fallback
- host migration
- session persistence and backups
- content availability
- signed manifests and build compatibility
- moderation and anti-cheat limitations
- abuse/griefing controls
- discovery and node reputation
- offline-first boundaries
- validator/indexer/chain settlement interaction

## Explicit Non-Scope

Phase 16 does not implement:

- production decentralized servers
- live relay infrastructure
- real peer-to-peer transport
- audited validator network
- production node reputation economics
- final anti-cheat
- production moderation
- mainnet deployment
- final DAO hosting governance

## Task List

1. Review active source files and latest Phase 15 bundle.
2. Create `DECENTRALIZED_HOSTING_SPEC_PHASE16_20260521.md`.
3. Create `HOSTING_SECURITY_MODEL_PHASE16_20260521.md`.
4. Create host/session schemas and fixtures.
5. Create Godot runtime hosting models.
6. Create TypeScript host/discovery/security scaffolds.
7. Create validation tests.
8. Create versioned control docs.
9. Validate for stale phase/status language.

## Completion Criteria

Phase 16 is complete when:

- MVP, advanced, and future hosting are separated.
- Canon authority remains blockchain/approved manifest based.
- Hosts are explicitly not canonical authorities.
- Host migration, relay fallback, content availability, and backups are defined.
- Anti-cheat and moderation limitations are acknowledged.
- Versioned validation passes.
