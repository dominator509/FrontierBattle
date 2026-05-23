# DECISIONS — PHASE 13 VERSION 20260521

## Version Identity
- Versioned filename: `DECISIONS_PHASE13_20260521.md`
- Current phase status: Phase 13 complete
- Next phase: Phase 14 — Graphics, UI, and Retro Visual Identity

## Phase 13 Decisions

### Decision: Creator uploads are not canon
A creator upload, local mod, preview package, or proposal-builder output is not canonical. Canon requires validation, governance/consensus approval, timelock, and activation through the blockchain-recognized canon registry.

### Decision: Governance lifecycle is explicit and versioned
Proposal state must move through defined lifecycle states. Active canon cannot be silently created or overwritten.

### Decision: Canon corrections are append-only
Broken or malicious content should be paused, deprecated, superseded, or migrated through new records rather than erased from history.

### Decision: High-risk content requires extra review
Lootable PvP, hardcore death, land claims, rare item emission, law/bounty rules, player shops, and ownership-transfer mechanics require explicit risk disclosures and additional validation before activation.

### Decision: Proposal-builder tools are non-authoritative
Tooling can package, validate, preview, and submit proposals, but it cannot make them canonical.

### Decision: Governance should avoid pure plutocracy where possible
The system may use stake/reputation/delegation, but pure pay-to-control governance conflicts with the project’s meritocratic design goals.

### Decision: Bootstrap governance is allowed but must mature
A limited bootstrap multisig/guardian model is acceptable for early development, but the long-term path should move toward transparent on-chain governance, timelock, public records, and role separation.

### Decision: Emergency pause must be auditable
Emergency actions are allowed for exploit prevention, but they must emit public records and lead to review, migration, deprecation, or supersession.
