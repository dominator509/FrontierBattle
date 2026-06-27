---
title: "FrontierBattle Retrofit Provisioning"
version: 0.1.0-frontierbattle
source_bundle: baseline-v1-retrofit
status: adopted-additively
---

# Provisioning

This is the repo-specific provisioning snapshot for the retrofit overlay. It documents local requirements without creating credential gates.

## Required Local Tools

| ID | Tool | Verify Command | Required For |
|----|------|----------------|--------------|
| B1 | Node.js 20+ | `rtk node --version` | TypeScript tools and Vitest |
| B2 | npm | `rtk npm --version` | package scripts |
| B3 | Python | `rtk python --version` | phase validation scripts |
| B4 | Foundry | `rtk forge --version` | Solidity build/test/gas/deploy dry-run |
| B5 | Godot 4.6.3 | `rtk godot --version` | headless client checks |
| B6 | GitHub CLI | `rtk gh --version` | CI verification |
| B7 | RTK | `rtk --version` | required shell output proxy |

## External Credentials

Production RPC endpoints, deployer keys, signing keys, app-store credentials, managed secrets, audits, and legal/security/privacy approvals remain external. They are not required for local retrofit validation and must not be committed.

