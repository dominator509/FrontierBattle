# GAPS FOR CODEX â€” PHASE 15 VERSION 20260521

## Canonical Reconciliation - 2026-06-09

- Reconciliation status: this phase file is retained for historical context and is no longer the active executable backlog.
- Active authoritative backlog: GAPS_FOR_CODEX_PHASE21_20260521.md.
- Filled locally: many older phase items are now implemented (or their direct dependencies were removed) by later Phase 21 work where executable commands/tests/fixtures and evidence paths exist.
- Remaining internal work: see phase-specific sections in this file and prioritize items with executable local gates in the active Phase 21 backlog.
- External evidence still required when cited: hosted services, production credentials, legal/privacy/security approvals, and store/platform-signature approvals.

## 2026-06-09 Evidence Sweep

- Reconfirmed networking/replay/anti-cheat transport evidence against current implementation; local replay and signature/replay simulation remain non-authoritative.
- No newly identified internal blockers for this phase; remaining work is deployment/infrastructure and production-risk pipeline evidence.
- Active follow-up remains in `GAPS_FOR_CODEX_PHASE21_20260521.md`.


## Phase 21 Reconciliation - 2026-06-06

- Reconciliation status: partially filled locally by later Phase 21 work.
- Filled locally since this file was written: reconnect/session evidence, risk-confirmation enforcement, replay evidence assembly, desync quarantine, anti-cheat replay enforcement, settlement validator handoff, non-canonical high-risk workflow coverage, local transport simulation for latency/packet-loss/reconnect/desync repair/replay enforcement, local non-production Ed25519 command-signature verification in the transport simulation harness, removal/rejection of legacy runtime `signature_placeholder` command evidence, local Phase 11 PvP anti-farm XP validation bound to the Phase 15 account/device/session risk policy, a local Phase 10 combat-command validator replay harness feeding the Phase 15 anti-cheat enforcer, and repo-level Ajv 2020 schema validation for Phase 15 network session/command/match-result fixtures wired into local release and CI gates.
- Status update 2026-06-08 transport replay storage handoff: `networking/transport/phase15_transport_replay_storage_handoff_cli_20260608.ts` and `npm run network:transport-replay-handoff` now convert passed local transport simulation reports into deterministic non-canonical archive handoff items that bind command-log, transport-transcript, and replay-evidence hashes while requiring deployed relay storage and validator replay service before production use.
- Status update 2026-06-08 Godot WebSocket transport adapter: `engine/network-runtime/phase15_websocket_transport_adapter_20260608.gd` now provides client-side Godot `WebSocketPeer` transport plumbing for websocket endpoint configuration, connect packets, signed command-frame JSON preparation, relay acknowledgement handling, endpoint redaction, reconnect/replay capability declaration, and production blocker snapshots without canon or settlement authority.
- Status update 2026-06-08 replay operator review queue: `networking/anti-cheat/phase15_replay_operator_review_cli_20260608.ts` and `npm run network:replay-review` now generate non-canonical replay-enforcement operator review queues with validator-review, reward-quarantine, replay-rejection/escalation, advisory archive actions, deterministic hashes, and privacy-safe telemetry summaries.
- Status update 2026-06-08 Phase 10 validator replay harness: `content/network-fixtures/phase15_phase10_validator_replay_fixture_20260608.json`, `networking/anti-cheat/phase15_phase10_validator_replay_harness_20260608.ts`, and `npm run network:phase10-validator-replay` now replay Phase 10 combat command families through Phase 15 replay enforcement with deterministic command/replay/report hashes, validator-review/quarantine gates, and no client reward/combat-settlement authority.
- Status update 2026-06-08 schema validation: `tools/schema/phase21_schema_fixture_matrix_20260608.ts`, `npm run schema:validate`, and `npm run test:schema-validation` now validate the Phase 15 network session, command, and match-result schema-fixture pairs with Ajv 2020 as part of `release:local` and GitHub CI. This fills the local â€œreal JSON schema libraryâ€ gap; deployed transport/authentication/validator enforcement remains external evidence.
- Still internally fillable: additional transport/signature fixture coverage only when new roadmap-backed command families, session types, or transport adapters are added; the prior missing Godot-side transport adapter is now locally reduced by the WebSocket adapter above.
- External evidence required: deployed relay/matchmaking/storage services, live validator replay, production anti-cheat enforcement, live account/device/session risk feeds, and real PvP/co-op/high-risk session tests.
- Authoritative active backlog: `GAPS_FOR_CODEX_PHASE21_20260521.md`.

## Status Update 2026-06-08 - Wallet Auth Challenge Rehearsal

- Added `content/network-fixtures/phase15_wallet_auth_challenge_20260608.json`, `networking/auth/phase15_wallet_auth_challenge_cli_20260608.ts`, `npm run network:wallet-auth`, and `npm run test:wallet-auth`.
- The command verifies local Ethereum signed-message wallet challenges through Foundry `cast wallet verify`, enforces session/nonce/expiration bindings, rejects tampered signatures and client authority claims, and emits deterministic non-canonical auth handoff evidence.
- Remaining evidence gap after this pass: production nonce storage, account custody, relay auth middleware, deployed transport binding, identity-provider deployment, live risk feeds, and real PvP/co-op/high-risk session tests remain external evidence.

## Version Identity
- Versioned filename: `GAPS_FOR_CODEX_PHASE15_20260521.md`
- Current phase status: Phase 15 complete
- Next phase: Phase 16 â€” Decentralized / autonomous hosting model

## Current Verified State
- Phase 06 scaffold validation passed.
- Phase 07 scaffold validation passed.
- Phase 08 sync scaffold validation passed.
- Phase 09 GUI update validation passed.
- Phase 10 tactical combat scaffold validation passed.
- Phase 11 RPG progression scaffold validation passed.
- Phase 12 large world/map scaffold validation passed.
- Phase 13 governance scaffold validation passed.
- Phase 14 visual identity/UI scaffold validation passed.
- Phase 15 networking scaffold validation passed.

## Phase 15 Remaining Gaps
- No production dedicated server exists.
- No live matchmaking service exists.
- Local Godot WebSocket transport adapter plumbing now exists for signed command-frame preparation and relay ack evidence; deployed relay/matchmaking, live wallet/account authentication, and real session execution remain external.
- No live relay, TURN/WebRTC/WebSocket, or server infrastructure is deployed.
- No production authentication/wallet-signature flow exists. Status update 2026-06-06: the local transport simulation matrix now verifies non-production Ed25519 command signatures before delivered commands reach `Phase15SessionRuntime`, and the runtime now rejects legacy `signature_placeholder` markers. Status update 2026-06-08: local Ethereum signed-message wallet-auth challenge verification now exists through `network:wallet-auth`, but production nonce stores, relay auth middleware, account custody, and identity-provider deployment remain external evidence.
- No deployed production anti-cheat service exists. Status update 2026-05-28: `networking/anti-cheat/phase15_network_integrity_monitor_20260521.ts` now builds a local non-canonical anti-cheat review package for command timing anomalies, invalid previous hashes, illegal actions, impossible movement, cooldown violations, desyncs, suspicious disconnects, repeated kill/loot patterns, duplicate device/session risk, and reward quarantine recommendations. Status update 2026-05-31: `networking/anti-cheat/phase15_anti_cheat_replay_enforcer_20260521.ts` now performs local replay enforcement by recomputing command-log/replay hashes, checking participant/sequence/previous-hash/risk-confirmation/action/movement/cooldown boundaries, and producing validator-review, quarantine, or replay-rejection settlement gates without granting settlement authority.
- Status update 2026-06-08: `content/rpg-fixtures/phase11_pvp_anti_farm_xp_matrix_20260608.json` and `tools/rpg/phase11_pvp_anti_farm_xp_matrix_20260608.ts` now exercise repeated pair events, high-value XP attempts, duplicate device/session risk, restricted trust tiers, required PvP risk confirmations, and no official XP authority through the Phase 15 account/device/session risk policy.
- No deterministic replay validator has been executed against real deployed sessions.
- Status update 2026-05-27: `networking/session-runtime/phase15_session_runtime_20260527.ts` now implements local reconnect grace handling, command cursor resume, required risk-confirmation enforcement, replay evidence assembly, desync quarantine, disconnected-participant tracking, validator-review settlement recommendations, explicit non-canonical settlement targets, and risk workflow handoffs for lootable arena, hostile corpse/ghost, bounty, and hardcore sessions without granting settlement authority.
- Local TypeScript coverage now exercises lootable-arena reconnect/resume, hardcore-zone expired reconnect/desync quarantine, and hostile-zone/bounty settlement handoff target mapping.
- No live PvP, co-op, hostile-zone, bounty, lootable-arena, or hardcore networking has been tested against real deployed transport or real sessions.
- No settlement transactions are emitted from networking.
- No decentralized hosting exists; this is Phase 16.

## Codex-Suitable Future Tasks
- Implement actual Godot networking adapter after transport selection.
- Extend the local anti-cheat replay enforcer into deployed server-side relay persistence and replay package storage.
- Filled locally 2026-06-08: schema validation now uses Ajv 2020 through `npm run schema:validate` and covers the Phase 15 network schema-fixture pairs.
- Local wallet/account challenge verification is now filled by `networking/auth/phase15_wallet_auth_challenge_cli_20260608.ts`; production nonce storage, wallet/account custody, relay auth middleware, deployed transport binding, and real identity-provider evidence remain external.
- Local replay storage handoff packaging is now filled by `networking/transport/phase15_transport_replay_storage_handoff_cli_20260608.ts`; deployed relay storage, durable archive retention, live validator replay service, and production session transcript evidence remain external.
- Godot-side transport adapter plumbing is now filled locally by `engine/network-runtime/phase15_websocket_transport_adapter_20260608.gd`; deployed relay URLs, live matchmaking, production authentication, live anti-cheat policy, validator replay, and real session tests remain external.
- Basic bot/anomaly telemetry summaries and local operator review queue generation around replay enforcement decisions are now filled locally by `networking/anti-cheat/phase15_replay_operator_review_cli_20260608.ts`; live operator staffing/workflow, deployed anti-cheat service execution, and production legal/security/privacy approval remain external evidence.
- Continue expanding reconnect/resync tests against live transport and real session fixtures.
- Add latency simulation tests.
- Validator replay harness with Phase 10 combat commands is now filled locally by `networking/anti-cheat/phase15_phase10_validator_replay_harness_20260608.ts`; live deployed validator replay against real sessions remains external evidence.

## Must Not Regress
- Do not reintroduce stale claims that the blockchain stack is undecided.
- Do not describe Phase 15 as next after this file.
- Do not claim decentralized hosting is complete.
- Do not let clients directly settle XP, loot, ownership, corpse, bounty, or hardcore outcomes.
