# Abandonware Resurrection Project — Phase 16

- Version: `20260521`
- Phase: `16`
- Status: Phase 16 complete after this bundle is generated
- Next phase: Phase 17 — Editor, Modding, Proposal Builder, and Content Pipeline
- Versioning rule: all Phase 16 artifacts use versioned filenames; no unversioned control docs are overwritten.


# Hosting Security Model

## Security Objective

Make decentralized/community hosting useful without letting hosts become cheat authorities, grief tools, or hidden state manipulators.

## Threat Model

| Threat | Mitigation |
|---|---|
| Malicious host reorders commands | signed command sequence, client ACKs, replay validation |
| Host drops losing player | disconnect evidence, grace windows, review-required results |
| Host serves bad content | content-addressed hashes checked against canon registry |
| Host falsifies result | deterministic replay validation and result hashes |
| Host colludes with players | reputation scoring, validator disagreement, suspicious pattern detection |
| Host disappears mid-session | checkpoints, migration, relay fallback, review-required settlement |
| Host leaks private data | minimize data, pseudonymous session IDs, privacy policy, encrypted transport later |
| Host enables bot farms | risk scoring, reward quarantine, anti-farm economy checks |
| Host advertises fake rules | signed session ruleset and visible client risk gate |
| Host griefs full-loot players | opt-in rules, warnings, replay proof, dispute window |

## Required Host Manifest Fields

A host manifest must declare:

- host ID
- host public key
- build hash
- supported protocol version
- supported rulesets
- supported risk tiers
- content package mirror hashes
- uptime/reputation metadata
- migration support
- replay retention policy
- privacy policy URL/hash, later
- moderation contact or governance identity, later

## High-Risk Session Rule

Lootable PvP, hostile zone, bounty claim, corpse/ghost, arena, hardcore, and tradeable-reward outcomes require stricter hosting:

```text
trusted host or validator-attached host
+ replay retention
+ dispute window
+ settlement delay
+ explicit warning/risk signature
```

Unknown hosts may support private/non-canonical play only.

## Persistence and Backups

Hosts must produce periodic checkpoints:

- session ID
- ruleset hash
- manifest hash
- command log hash
- participant commitments
- current state hash
- timestamp/block reference if available
- previous checkpoint hash

Backups should be append-only and hash-linked.

## Privacy Notes

MVP should avoid collecting unnecessary personal data. Host logs should use wallet/session/character identifiers, not real-world identity. IP-level privacy remains a real limitation for ordinary networking and should not be overpromised.

## Enforcement Ladder

- warning / reduced discovery rank
- reward quarantine
- high-risk session lockout
- temporary suspension
- governance/community review
- host deprecation
- host ban from canonical session discovery

## Security Limits

This model does not replace audits, production monitoring, transport security, legal review, or final anti-cheat. It creates the boundary and evidence structure for later production hardening.
