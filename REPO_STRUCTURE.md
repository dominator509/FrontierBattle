# REPO_STRUCTURE.md

## Purpose
Define the proposed repository layout created in Phase 05. This is a structural scaffold only; production code begins in later phases.

## Proposed Tree

```text
/project-root
  /apps
    /godot-client
      /project
      /src
      /assets
      /addons
      /export-presets
    /web-portal
      /governance
      /marketplace
      /creator-dashboard
    /admin-tools

  /engine
    /canon-runtime
    /simulation
    /combat
    /rpg
    /universe
    /economy
    /ownership
    /law
    /land
    /ai
    /network
    /adapters
    /local-cache
    /telemetry

  /chain
    /contracts
    /src
    /script
    /test
    /deploy
    /governance
    /migrations
    /audits

  /indexer
    /event-processor
    /canon-view
    /api
    /risk
    /cache
    /db

  /content
    /schemas
    /udl
    /canon-packages
    /draft-packages
    /manifests
    /placeholder-assets
    /balance-reports
    /validation-reports

  /tools
    /creator-toolkit
    /universe-editor
    /map-editor
    /zone-editor
    /item-editor
    /species-editor
    /class-editor
    /avatar-editor
    /quest-editor
    /npc-editor
    /shop-editor
    /land-claim-editor
    /vehicle-editor
    /law-and-bounty-editor
    /arena-rules-editor
    /balance-simulator
    /anti-bot-simulator
    /content-validator
    /udl-compiler
    /manifest-signer
    /proposal-builder
    /test-runner

  /telemetry
    /crash-reporter
    /bug-report-api
    /privacy-redaction
    /offline-queue

  /tests
    /unit
    /integration
    /simulation
    /combat
    /rpg
    /chain
    /indexer
    /content-validation
    /security
    /anti-cheat
    /performance

  /docs
    /phase-roadmaps
    /architecture
    /protocol
    /engine
    /creator-toolkit
    /security
    /handoff
```

## Directory Responsibility

| Directory | Responsibility |
|---|---|
| `/apps` | User-facing clients and portals. |
| `/engine` | Platform-neutral runtime logic and adapters. |
| `/chain` | Solidity contracts, governance, migrations, tests. |
| `/indexer` | Rebuildable non-canonical read layer. |
| `/content` | UDL, manifests, canonical/draft packages, schemas. |
| `/tools` | Creator/developer toolkit and validation pipeline. |
| `/telemetry` | Crash/bug reporting and privacy-safe diagnostics. |
| `/tests` | Test suites by domain. |
| `/docs` | Long-form documentation, handoff, guides, roadmaps. |

## Rules
- Do not put official content directly inside engine logic.
- Do not let the client decide canonical rewards or transfers.
- Do not allow arbitrary creator scripts into official clients.
- Keep simulation deterministic and rendering separate.
- Keep on-chain canon separate from indexer/cache/runtime state.
- Keep source-of-truth markdown files at repository root.
