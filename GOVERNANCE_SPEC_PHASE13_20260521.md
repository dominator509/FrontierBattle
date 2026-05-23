# GOVERNANCE SPEC — PHASE 13 VERSION 20260521

## Version Identity
- Versioned filename: `GOVERNANCE_SPEC_PHASE13_20260521.md`
- Current phase status: Phase 13 governance scaffold
- Prior phase: Phase 12 — Large World + Map System
- Next phase: Phase 14 — Graphics, UI, and Retro Visual Identity

## Purpose
Define the governance system that lets creators propose new canonical universe content while preventing bad, malicious, unbalanced, infringing, spammy, or exploitative content from becoming official canon.

## Core Governance Law
```text
No creator upload becomes canonical by upload alone.
A universe change becomes canon only after validation, review, consensus approval, timelock, and activation through the protocol-recognized governance flow.
```

## Governance Authority Boundary
| Layer | Authority |
|---|---|
| Creator tools | Draft and package proposals only |
| Validator/curator checks | Produce reports and recommendations only |
| Community/governance process | Decides whether a proposal may become canon |
| Timelock/activation registry | Delays and records activation |
| Blockchain canon registry | Stores approved manifest hashes, statuses, activation records, and supersession links |
| Engine/indexer/client | Reads approved canon; cannot approve canon |

## Proposal Types
Phase 13 supports these proposal categories as schema-level concepts:

- `region_expansion`
- `dungeon_expansion`
- `item_set`
- `questline`
- `faction_lore`
- `law_ruleset`
- `combat_ruleset`
- `rpg_ruleset`
- `species_or_class`
- `vehicle_mount_ship_set`
- `land_claim_event`
- `shop_vendor_economy`
- `gui_content_pack`
- `balance_patch`
- `emergency_pause`
- `deprecation_or_supersession`

## Proposal Lifecycle
```text
Draft
→ Local Preview
→ Packaged
→ Submitted
→ Automated Validation
→ Curator Review
→ Voting / Consensus
→ Approved or Rejected
→ Timelocked
→ Activated
→ Active Canon
→ Paused / Deprecated / Superseded / Migrated if needed
```

## Lifecycle States
| State | Meaning |
|---|---|
| `draft` | Local creator work; not canonical |
| `packaged` | Proposal has manifest/package hashes |
| `submitted` | On-chain proposal record exists |
| `validated` | Automated checks passed |
| `review` | Curator/security/balance review is underway |
| `voting` | Community/validator governance is deciding |
| `approved` | Governance approval threshold met |
| `rejected` | Proposal failed or was refused |
| `appealed` | Rejected proposal is under appeal |
| `timelocked` | Approved proposal is waiting activation delay |
| `active` | Proposal is canonical and active |
| `paused` | Canonical content is temporarily disabled |
| `deprecated` | Canonical content remains historical but is no longer preferred/active |
| `superseded` | New approved version replaces prior version |
| `migrated` | State was migrated through an approved migration path |

## Validation Pipeline
Every canonical proposal must include reports or attestations for:

1. Schema validation.
2. Manifest hash validation.
3. Content-addressed asset hash validation.
4. Clean-room/legal safety check.
5. Duplicate/similarity detection.
6. Balance validation.
7. Economy impact validation.
8. Anti-bot/farmability risk check.
9. Moderation/content safety review.
10. Platform compliance risk notes where applicable.
11. Required engine/client capability check.
12. Indexer/sync impact check.
13. Smart-contract/canon registry impact check.
14. Rollback/deprecation plan.
15. Activation plan.

## Automated Validation Gates
A proposal must fail fast if it:

- references missing package hashes
- uses invalid schema version
- attempts to bypass governance
- tries to mint power items or credits outside approved reward/emission rules
- declares itself `active` before approval
- includes executable arbitrary code for official clients
- lacks required risk disclosure for hostile, lootable, hardcore, law/bounty, or contraband mechanics
- uses unapproved NFT/title/ownership transfer rules
- creates unsafe economic loops
- duplicates an existing canonical content ID without supersession metadata

## Review Layers
| Layer | Purpose |
|---|---|
| Automated validator | Technical sanity and schema conformance |
| Security reviewer | Exploit, malicious content, unsafe code, permissions |
| Balance reviewer | Power budgets, rewards, XP, PvP legality, economy |
| Lore/continuity curator | Universe fit and canon consistency |
| Community/governance voters | Consensus approval or rejection |
| Timelock guardian | Pause before activation if late problems appear |

## Consensus Model
Phase 13 defines a hybrid bootstrap model:

```text
Bootstrap period:
- trusted project/admin multisig may submit and execute limited actions
- curator/validator roles can attest review reports
- emergency pause can be triggered by limited guardian authority

Maturity path:
- on-chain governor + timelock
- explicit proposal thresholds
- quorum
- voting period
- execution delay
- role separation
- public audit trail
```

## Voting Parameters — Placeholder Values
These are placeholders for test/scaffold use only:

| Parameter | Placeholder |
|---|---:|
| minimum review attestations | 2 |
| voting period | 7 days |
| timelock period | 48 hours |
| quorum | 10% of eligible governance weight |
| approval threshold | 60% yes of participating valid votes |
| emergency pause threshold | guardian/multisig during bootstrap |
| appeal delay | 72 hours after rejection |

Final parameters require economic, security, community, and legal review.

## Sybil Resistance
Potential mechanisms:

- account/wallet reputation
- character age and progression thresholds
- stake or deposit for proposal submission
- curator attestation requirements
- one-proposal cooldowns
- proposal spam fees or reputation burns
- anti-bot identity/risk scoring
- proof-of-play contribution signals
- governance delegation and reputation separation

Do not equate token wealth with final truth. The design should avoid pure plutocracy where possible.

## Spam and Abuse Controls
- Proposal deposits may be slashed for spam/malicious submissions.
- Rejected spam can reduce proposer reputation.
- Duplicate proposals can be bundled or dismissed.
- Malicious proposals can lock proposer access temporarily.
- Emergency pause can halt activation of approved content before it becomes dangerous.
- Proposal-builder tools must display required warnings for high-consequence content.

## Activation Rules
Approved content activates only when:

1. Proposal is approved.
2. Timelock has expired.
3. Package hash still matches the reviewed content.
4. Required schemas are supported.
5. Rollout plan is present.
6. Canon registry records activation.
7. Indexer and client sync can read the activated record.

## Phased Rollout
Recommended phases:

- `preview_only`
- `test_realm`
- `limited_region`
- `opt_in_live`
- `full_active`

High-risk content such as hostile zones, lootable PvP, hardcore rules, economic emissions, land claims, and rare items should not jump directly to full activation.

## Rejection and Appeal
A rejected proposal must include reason codes:

- schema failure
- clean-room/legal risk
- balance failure
- exploit risk
- economy risk
- moderation failure
- lore/continuity mismatch
- duplicate content
- missing rollback plan
- missing required assets
- governance failure

Appeals must submit changes or rebuttal evidence and must not mutate the original proposal hash silently.

## Pause, Deprecation, Supersession, Migration
Canon is append-only and auditable. Content is not silently overwritten.

| Action | Use |
|---|---|
| `pause` | temporary safety halt |
| `deprecate` | retire from active generation/use while preserving history |
| `supersede` | approve a new version replacing prior content |
| `migrate` | move ownership/state/content references to a new approved schema/version |

## Emergency Guardrails
Emergency controls may pause:

- exploit-driven reward emissions
- malicious content activation
- broken map/region records
- duplicated item definitions
- unsafe land claim events
- unsafe lootable PvP/hardcore rules
- market-impacting item or title transfer bugs

Emergency pause must create a public event and follow up with review/migration/deprecation.

## Creator Rewards and Treasury
Phase 13 does not finalize treasury economics. Future reward options:

- creator reputation
- proposal bounties
- share of non-pay-to-win cosmetic/experience revenue if legal/platform-compliant
- governance grants
- curator/reviewer compensation
- bug bounty payouts

Credits remain earned-only and not purchasable from the protocol.

## Required Phase 13 Output Boundary
This spec defines governance design and scaffolds. It does not create production governance, final tokenomics, legally reviewed treasury operations, or audited contracts.
