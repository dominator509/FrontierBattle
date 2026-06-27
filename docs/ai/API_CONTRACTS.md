# API Contracts

Status: generated for the Baseline v1 Trinity Retrofit pass.

## Routes / Endpoints

Primary local/runtime HTTP surfaces include:

- `/phase08/indexer/health`
- `/phase08/verified-canon/sync`
- `/phase13/governance/sync`
- `/phase13/governance/proposal`
- `/phase13/governance/votes`
- `/phase21/settlement/sync`
- `/phase21/economy/balance`
- `/phase21/title/get`
- `/phase21/title/by-owner`

Operator CLIs expose equivalent evidence paths for settlement, title, governance, deployment, release, telemetry, creator, and indexer workflows through `package.json` scripts.

## Request / Response Shapes

Responses must include explicit non-canonical authority metadata where applicable. Settlement/title/governance indexer responses are rebuildable mirrors and must not claim chain finality, activation authority, official reward application, or client-side settlement authority.

## Error Format

CLIs report `status`, `checks`, `warnings`, `blockers`, redacted config/URL fields, and deterministic hashes when available. Blocking errors should happen before opening network/database/key resources when required inputs are missing or unsafe.

## Auth Requirements

Local tests use fixtures and local keys only. Real RPC URLs, deployer keys, database URLs, signing keys, app-store credentials, managed secrets, and production auth providers are external inputs and must be redacted from reports.

## Frontend Expectations

Godot consumes preview/readiness data only. It may display origin, combat, progression, settlement, title, governance, telemetry, and export-readiness evidence, but it must not grant official XP, rewards, ownership, reputation, travel finality, settlement, or world-state mutation.

