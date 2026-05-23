# EXPANSION PROPOSAL FORMAT — PHASE 13 VERSION 20260521

## Version Identity
- Versioned filename: `EXPANSION_PROPOSAL_FORMAT_PHASE13_20260521.md`
- Current phase status: Phase 13
- Purpose: define the canonical proposal payload structure used by creator tools, validators, indexers, and governance scaffolds.

## Proposal Object
A proposal package is a signed, content-addressed, versioned evidence bundle.

```text
Proposal Package
├── proposal identity
├── proposer identity
├── proposal type
├── target universe/sector/world/region references
├── manifest/package hashes
├── validation reports
├── review reports
├── risk disclosures
├── rollout plan
├── rollback/deprecation plan
├── governance parameters
├── consensus result placeholder
└── activation metadata
```

## Required Fields
| Field | Purpose |
|---|---|
| `schema_version` | Must equal `phase13.20260521` for this scaffold |
| `proposal_id` | Stable deterministic proposal ID |
| `proposal_type` | Category such as `region_expansion` or `item_set` |
| `title` | Human-readable title |
| `summary` | Plain-English summary |
| `proposer_wallet` | Submitting wallet/address placeholder |
| `proposer_reputation_ref` | Optional reputation/eligibility record |
| `target_scope` | Universe/sector/world/region/zone references |
| `content_package_hash` | Hash of proposed content package |
| `manifest_hashes` | Hashes of referenced manifests |
| `dependencies` | Required prior canon records or capabilities |
| `validation_reports` | Schema/security/balance/economy/etc. report hashes |
| `risk_disclosures` | Required high-consequence disclosures |
| `rollout_plan` | Preview/test/limited/full rollout plan |
| `rollback_plan` | Pause/deprecate/supersede/migrate plan |
| `governance` | Voting/quorum/timelock placeholders |
| `status` | Draft/submitted/etc.; must not be active at submission |

## Proposal Type-Specific Payloads

### Region Expansion
Requires:

- region manifest hash
- chunk package hashes
- zone safety map
- land-claim rules, if any
- law/bounty rules, if any
- encounter and economy impact reports
- GUI warning requirements
- route/travel integration

### Item Set
Requires:

- item definition hashes
- rarity and power budgets
- drop/emission constraints
- equip requirements
- PvP format legality
- economy impact report
- duplicate detection report

### Questline
Requires:

- quest/event definitions
- NPC/faction references
- reward authority classification
- abuse/farming analysis
- content safety review

### Law / Bounty Ruleset
Requires:

- jurisdiction scope
- prohibited actions/tags
- warning templates
- consequence ladder
- bounty target rules
- enforcement entities
- abuse prevention

### Species / Class
Requires:

- trait budget
- equipment compatibility
- class compatibility
- avatar/rig requirements
- balance report
- lore review
- future consensus activation record

## Risk Disclosures
Risk disclosures are mandatory for proposals involving:

- lootable PvP
- hostile zones
- hardcore/permadeath
- land claims
- item/credit emission
- rare or unique assets
- bounty-enabled PvP exceptions
- contraband/illegal tech enforcement
- player shops/vendor economy
- high-value NFT/title transfer
- mobile/app-store-sensitive features

## Canon Status Rule
A proposal file must never self-declare active canon. Accepted values before governance activation:

- `draft`
- `packaged`
- `submitted`
- `validated`
- `review`
- `voting`
- `approved`
- `rejected`
- `appealed`
- `timelocked`

Only the canonical registry activation process may create active status.

## Deterministic Hashing
Proposal-builder tooling should canonicalize JSON before hashing:

1. UTF-8 encoding.
2. Stable object key ordering.
3. No timestamps in hashed payload unless explicitly included.
4. No local file paths in canonical fields.
5. Content hashes must reference immutable content-addressed packages.

## Engine / Indexer Use
The engine may preview draft proposals locally, but official clients must treat them as non-canonical until the blockchain registry exposes approved/active canonical records.
