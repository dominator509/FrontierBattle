# THREAT MODEL — PHASE19_20260521

## Assets To Protect

- canonical universe registry
- approved manifest hashes
- character/item/title ownership records
- settlement evidence packages
- player privacy and wallet secrets
- high-value PvP/arena/hardcore outcomes
- governance/canon activation process
- content-addressed packages and creator submissions

## Primary Adversaries

- modified client operator
- bot farmer
- kill trader/colluder
- malicious host/relay
- malicious creator package submitter
- market manipulator
- governance spammer
- telemetry poisoner
- external attacker targeting APIs/contracts

## Core Defensive Posture

- deterministic replay
- no client authority for settlement
- content hash verification
- schema validation
- anomaly scoring
- delayed finality for high-value outcomes
- governance timelocks
- privacy redaction
- incident response
