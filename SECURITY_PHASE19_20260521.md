# SECURITY — PHASE19_20260521

## Purpose
Define the first cross-system security, anti-cheat, privacy, abuse-prevention, and incident-response scaffold for the project.

This is not a completed audit. It is the project security baseline for future implementation and review.

## Non-Negotiable Security Rules

1. Never trust the client.
2. Never place private keys, seed phrases, wallet secrets, auth tokens, or sensitive crash logs on-chain.
3. Never allow GUI, visual, mod, telemetry, host, or local cache manifests to control canonical outcomes.
4. Never treat decentralized hosting as automatic anti-cheat.
5. Never allow creator upload alone to become canon.
6. Never silently overwrite canon; corrections must be auditable, versioned, and governed.
7. Never settle high-value outcomes without validation appropriate to the risk level.

## Trust Boundaries

| Boundary | Trusted For | Not Trusted For |
|---|---|---|
| Godot client | input, rendering, prediction | XP, loot, ownership, canon, settlement |
| Local cache | faster loading, offline display | source of truth |
| Indexer/API | fast reads, normalized views | canon authority |
| Host/relay | session coordination, command relay | final outcomes |
| Telemetry | diagnostics, triage | punishment/settlement |
| Creator tools | local draft creation | canonization |
| Governance registry | proposal/status records | content safety by itself |
| Chain canon registry | approved hashes/status | frame-by-frame simulation |

## Major Threat Categories

### Client/Engine
- modified client submits impossible commands
- deterministic state tampering
- replay hash manipulation
- local cache poisoning
- malicious GUI/visual manifests

### Combat/RPG
- impossible movement/pathing
- action-rate manipulation
- forged combat result summary
- XP farming/kill trading
- build legality bypass
- item/equipment requirement bypass

### Blockchain/Contracts
- unauthorized role access
- incorrect status transitions
- replayed proposal activation
- manifest hash mismatch
- title/ownership transfer exploit
- governance timelock bypass

### Indexer/API
- cursor manipulation
- stale state presented as current
- cache rebuild mismatch
- read-model poisoning
- rate-limit evasion

### Networking/Hosting
- malicious host drops/rewrites commands
- session replay spoofing
- desync concealment
- invite-code abuse
- DDoS/relay abuse
- host reputation gaming

### Creator/Modding
- malicious package metadata
- broken economy emissions
- IP-infringing or prohibited content
- asset hash mismatch
- hidden executable behavior
- canonical-content impersonation

### Telemetry/Privacy
- secret leakage
- token/auth header capture
- unnecessary personal data
- screenshot privacy risk
- telemetry used as settlement authority

## Anti-Cheat Strategy

Phase 19 establishes this principle:

```text
Make cheating expensive, detectable, punishable after review, and less profitable than honest play.
```

Anti-cheat layers:

1. deterministic replay validation
2. command legality validation
3. session anomaly scoring
4. economy/loot/XP anomaly scoring
5. repeated-kill and linked-account checks
6. host/session trust scoring
7. delayed settlement for high-value outcomes
8. telemetry-assisted investigation
9. governance/security incident process

## Settlement Risk Tiers

| Tier | Examples | Validation |
|---|---|---|
| Low | local UI, private sandbox play | local checks only |
| Medium | normal PvE progress candidates | replay/hash validation |
| High | lootable PvP, bounties, rare drops | strict replay + anomaly checks |
| Critical | hardcore death, NFT transfer, canon activation | strict validation + delay/review/governance as applicable |

## Secrets and Data Handling

Prohibited from collection/storage:

- seed phrases
- private keys
- wallet signing secrets
- auth headers
- bearer tokens
- session secrets
- unnecessary personal data
- private crash logs on-chain

## Incident Response Scaffold

```text
detect suspicious event
→ classify severity
→ preserve evidence hash/package
→ quarantine high-value settlement if applicable
→ notify operator/security process
→ investigate replay/logs/telemetry
→ decide: false positive / patch / rollback candidate / governance action
→ publish incident report where appropriate
```

## Security Checklist Status
This file defines required checks. It does not claim they have passed. Production release requires independent security review, smart-contract audit, multiplayer abuse testing, privacy/legal review, and platform compliance review.
