# RELEASE VERSIONING PLAN — PHASE 20 — 20260521

## Version Dimensions
- client version
- engine/runtime version
- canon manifest schema version
- ruleset version
- contract deployment version
- indexer schema version
- GUI/visual manifest version
- content package version
- proposal/governance version

## Suggested Version Format
`major.minor.patch+channel.build`

Examples:
- `0.1.0+dev.20260521`
- `0.2.0+alpha.1`
- `1.0.0+rc.1`

## Compatibility Rules
- Client declares supported ruleset/schema versions.
- Indexer declares event schema compatibility.
- Contracts declare deployment version and network.
- Content packages declare manifest hash and schema version.
- Old clients must be blocked or warned when they cannot safely interpret current canon.

## Release Manifest Fields
- release_id
- version
- channel
- target_platform
- commit_or_build_ref
- package_hashes
- supported_rulesets
- schema_versions
- contract_addresses
- indexer_api_class
- telemetry_policy_version
- release_notes_hash
- signature
