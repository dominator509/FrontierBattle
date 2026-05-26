# DEPLOYMENT / EXPORT CHECKLIST — PHASE 20 — 20260521

## Universal Pre-Export Gates
- [ ] Confirm current phase/status docs say Phase 20 complete and Phase 21 next only after Phase 20 validation passes.
- [ ] Run latest regression tests from Phase 19 and Phase 20.
- [ ] Confirm no private keys, seed phrases, auth tokens, RPC secrets, telemetry tokens, or signing credentials are committed.
- [ ] Confirm build version, ruleset version, manifest schema version, and package hash are recorded.
- [ ] Confirm canon package hashes match on-chain registry assumptions for the target environment.
- [ ] Confirm GUI warnings exist for hostile, lootable, hardcore, contraband, bounty, privacy, telemetry, and platform-limited actions.
- [ ] Confirm telemetry redaction and opt-in/notice flows are enabled for the target environment.

## Export Families
- [ ] Android export profile.
- [ ] iOS export profile.
- [ ] Windows export profile.
- [ ] macOS export profile.
- [ ] Linux export profile.
- [ ] Web export profile.

## Current Local Scaffold
- `apps/godot-client/project/export_presets.cfg` contains dev/unsigned profile scaffolds for Android, iOS, Windows, macOS, Linux, and Web.
- `npm run test:exports` validates profile presence, dev/unsigned naming, scaffold export paths, absent signing material, and GDScript-first web compatibility.
- `npm run test:export-execution` validates the non-canonical platform export execution evidence contract for Android, iOS, Windows, macOS, Linux, and Web artifact paths, SHA-256 hashes, smoke tests, signing/notarization evidence where required, platform policy review evidence, and absence of bundled secrets.
- Actual platform exports, export template installation, signing, notarization, store/device smoke tests, and production approval remain incomplete.

## Environment Separation
| Environment | Contracts | Data | Telemetry | Hosting |
|---|---|---|---|---|
| local | mocks/dev fixtures | local | disabled/local | local host |
| testnet | Base Sepolia or equivalent | test fixtures | test telemetry | test relay |
| staging | audited candidate addresses | staging data | staging telemetry | staging relay |
| production | audited production addresses | production data | production telemetry | production relay/community host policy |

## Final Rule
No export is considered production-ready merely because it builds. It must pass release gates, security gates, privacy gates, and deployment signoff.
