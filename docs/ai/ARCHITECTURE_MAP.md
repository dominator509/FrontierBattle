# Architecture Map

Status: generated for the Baseline v1 Trinity Retrofit pass.

## System Overview

FrontierBattle is organized around a canon package, local deterministic client/runtime previews, non-canonical indexer mirrors, operator validation CLIs, and on-chain settlement/registry contracts. The current active architecture is still `ARCHITECTURE.md` plus the Phase 21 source-of-truth index; this file is a concise agent map.

## Main Modules

- Godot client: origin resolver, starting-area runtime, combat/RPG/world/settlement preview flows, high-risk confirmations, export/runtime snapshots.
- Canon/content: species, origin worlds, starting areas, local laws, Act I content, Convergence/Parallax preview data, schemas, fixtures, localization, visual manifests.
- Indexer: Phase 08 canon sync, Phase 13 governance mirrors, Phase 21 settlement/economy/title mirrors, health/readiness endpoints, rebuild-from-chain tooling.
- Contracts: registries, title and settlement contracts, deployment/source-verification/gas/access-control evidence.
- Operator tools: settlement package/validate/broadcast/confirm/persist/execute, release signing/export evidence, creator/governance/telemetry/security matrices.

## Data Flow

1. Canon/content fixtures feed Godot previews and TypeScript validators.
2. Client produces deterministic preview/handoff evidence without official rewards, ownership, travel, reputation, or settlement authority.
3. Validators and operator CLIs package, validate, broadcast, confirm, and persist evidence.
4. Chain execution is the canonical settlement boundary; indexer/Postgres mirrors are rebuildable read models.
5. Release evidence binds Godot export outputs, runtime hashes, signatures, and public verification bundles when real external metadata exists.

## API Boundaries

- Phase 08 indexer APIs are non-canonical canon sync/readiness surfaces.
- Phase 13 governance APIs mirror proposal/vote data but do not activate governance.
- Phase 21 settlement/economy/title APIs expose rebuildable chain/indexer mirrors.
- Telemetry/admin APIs are local privacy-safe evidence models unless deployed production telemetry exists.

## Database / Persistence

Postgres writers and migrations exist for Phase 08 verified records and Phase 21 settlement/economy/title/governance mirrors. Local dry-run, restore-drill, and rebuild tooling exist, but production database execution and approval remain external evidence.

## Auth / Authorization

Local tooling redacts credentials and blocks unsafe authority claims. Production wallet/account auth, managed secrets, signing custody, live risk feeds, and hosted service auth remain external or deployment-bound.

## Risk Areas

- Accidentally treating client/indexer/validator preview output as canonical.
- Claiming production readiness without hosted services, credentials, audits, platform approvals, or legal/privacy/security signoff.
- Duplicating active roadmap/gap control outside Phase 21 files.
- Committing credentials or local generated noise.

