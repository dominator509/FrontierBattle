# CHANGELOG — PHASE 15 VERSION 20260521

## Version Identity
- Versioned filename: `CHANGELOG_PHASE15_20260521.md`
- Current phase status: Phase 15 complete
- Next phase: Phase 16 — Decentralized / autonomous hosting model

## Added
- 2026-06-08 follow-up: local wallet auth challenge rehearsal now verifies Ethereum signed-message challenges through Foundry `cast wallet verify`, rejects tampered/expired/client-authority cases, and emits non-canonical auth handoff evidence.
- 2026-06-08 follow-up: Phase 21 repo schema fixture matrix now validates Phase 15 network session, command, and match-result schema-fixture pairs with Ajv 2020 in local release and CI gates.
- Phase 15 roadmap and source-review log.
- Networking model for PvE, co-op, PvP, lootable arena, hostile zone, bounty, and hardcore sessions.
- Session validation model for command acceptance, replay validation, desync policy, disconnect handling, and settlement recommendations.
- Godot/GDScript networking runtime scaffolds.
- TypeScript relay, matchmaking, session-validator, and integrity-monitor scaffolds.
- Network session, command, and match-result evidence schemas and fixtures.
- Phase 15 validation tests and report.
- Versioned control docs for roadmap status, decisions, gaps, changelog, and build roadmap.

## 2026-05-31 - Anti-Cheat Replay Enforcement
- Added `networking/anti-cheat/phase15_anti_cheat_replay_enforcer_20260521.ts` for local non-canonical replay enforcement over Phase 15 replay evidence and command logs.
- The enforcer verifies command-log/replay hashes, session/ruleset/pre-state binding, participant sequence, previous-hash chain, risk confirmations, command authorization, movement limits, and cooldowns before assigning validator-review, quarantine, replay-rejection, or no-settlement gates.
- Kept live validator service execution, deployed transport enforcement, account graph analysis, legal policy, and settlement transactions open.

## 2026-06-08 - Replay Operator Review Queue
- Added `networking/anti-cheat/phase15_replay_operator_review_cli_20260608.ts` and `npm run network:replay-review`.
- The command consumes Phase 15 replay-enforcement decisions and emits a non-canonical operator queue for validator review, reward quarantine, replay rejection/escalation, or advisory archival, with privacy-safe telemetry summaries and deterministic queue hashes.
- Kept deployed anti-cheat service enforcement, real operator staffing/workflow, live validator replay, settlement execution, and legal/security/privacy approval external.

## 2026-06-08 - Phase 10 Validator Replay Harness
- Added `content/network-fixtures/phase15_phase10_validator_replay_fixture_20260608.json`, `networking/anti-cheat/phase15_phase10_validator_replay_harness_20260608.ts`, and `npm run network:phase10-validator-replay`.
- The local harness converts Phase 10 combat commands into Phase 15 replay evidence, recomputes command/replay hashes, runs existing anti-cheat replay enforcement, and emits validator-review/quarantine gates with deterministic report hashes.
- Kept deployed validator replay, real transport session transcripts, production anti-cheat enforcement, live risk feeds, settlement execution, and legal/security/privacy approval external.

## 2026-06-08 - Wallet Auth Challenge Rehearsal
- Added `content/network-fixtures/phase15_wallet_auth_challenge_20260608.json`, `networking/auth/phase15_wallet_auth_challenge_cli_20260608.ts`, `npm run network:wallet-auth`, and `npm run test:wallet-auth`.
- The command verifies Ethereum signed-message wallet challenges through Foundry `cast wallet verify`, enforces session/nonce/expiration bindings, rejects tampered signatures and client authority claims, and emits deterministic non-canonical handoff evidence.
- Kept production nonce storage, account custody, relay auth middleware, deployed transport binding, identity-provider deployment, live risk feeds, and real session tests external.

## Not Added
- No production dedicated server.
- No live matchmaking deployment.
- No live multiplayer gameplay validation.
- No deployed production anti-cheat service enforcement.
- No decentralized hosting implementation; this remains Phase 16.
