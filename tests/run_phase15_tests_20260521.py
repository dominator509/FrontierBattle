#!/usr/bin/env python3
from pathlib import Path
import json
from schema_validation_utils import assert_matches_schema

ROOT = Path(__file__).resolve().parents[1]
DATE = "20260521"
required = [
    f"PHASE_15_ROADMAP_PHASE15_{DATE}.md",
    f"PHASE_15_SOURCE_REVIEW_LOG_PHASE15_{DATE}.md",
    f"NETWORKING_MODEL_PHASE15_{DATE}.md",
    f"SESSION_VALIDATION_MODEL_PHASE15_{DATE}.md",
    f"ROADMAP_STATUS_PHASE15_{DATE}.md",
    f"CHANGELOG_PHASE15_{DATE}.md",
    f"DECISIONS_PHASE15_{DATE}.md",
    f"GAPS_FOR_CODEX_PHASE15_{DATE}.md",
    f"BUILD_ROADMAP_PHASE15_{DATE}.md",
    f"content/schemas/network_session_phase15_{DATE}.schema.json",
    f"content/schemas/network_command_phase15_{DATE}.schema.json",
    f"content/schemas/network_match_result_phase15_{DATE}.schema.json",
    f"content/network-fixtures/dev_network_session_phase15_{DATE}.json",
    f"content/network-fixtures/dev_network_command_phase15_{DATE}.json",
    f"content/network-fixtures/dev_network_match_result_phase15_{DATE}.json",
    "content/network-fixtures/dev_high_risk_session_matrix_phase15_20260601.json",
    "content/network-fixtures/phase15_transport_simulation_matrix_20260606.json",
    "content/network-fixtures/phase15_phase10_validator_replay_fixture_20260608.json",
    "content/network-fixtures/phase15_wallet_auth_challenge_20260608.json",
]
runtime = [
    "phase15_authoritative_validation_client_20260521.gd",
    "phase15_command_relay_client_20260521.gd",
    "phase15_desync_detector_20260521.gd",
    "phase15_lobby_party_model_20260521.gd",
    "phase15_matchmaking_model_20260521.gd",
    "phase15_network_risk_gate_20260521.gd",
    "phase15_network_types_20260521.gd",
    "phase15_replay_submission_model_20260521.gd",
    "phase15_session_state_20260521.gd",
    "phase15_settlement_pipeline_client_20260521.gd",
    "phase15_websocket_transport_adapter_20260608.gd",
]
ts_files = [
    "networking/anti-cheat/phase15_anti_cheat_replay_enforcer_20260521.ts",
    "networking/anti-cheat/phase15_account_device_session_risk_policy_20260601.ts",
    "networking/anti-cheat/phase15_network_integrity_monitor_20260521.ts",
    "networking/anti-cheat/phase15_replay_operator_review_cli_20260608.ts",
    "networking/anti-cheat/phase15_relay_replay_enforcement_cli_20260620.ts",
    "networking/anti-cheat/phase15_phase10_validator_replay_harness_20260608.ts",
    "networking/transport/phase15_transport_simulation_harness_20260606.ts",
    "networking/transport/phase15_transport_replay_storage_handoff_cli_20260608.ts",
    "networking/auth/phase15_wallet_auth_challenge_cli_20260608.ts",
    "networking/matchmaking/phase15_matchmaking_admission_cli_20260620.ts",
    "networking/matchmaking/phase15_matchmaking_service_20260521.ts",
    "networking/relay/phase15_command_relay_20260521.ts",
    "networking/session-validator/phase15_session_validator_20260521.ts",
    "tools/schema/phase21_schema_fixture_matrix_20260608.ts",
]
missing = [p for p in required + ts_files if not (ROOT / p).exists()]
missing += [f"engine/network-runtime/{name}" for name in runtime if not (ROOT / "engine/network-runtime" / name).exists()]
assert not missing, f"Missing Phase 15 artifacts: {missing}"

for rel in [f"ROADMAP_STATUS_PHASE15_{DATE}.md", f"BUILD_ROADMAP_PHASE15_{DATE}.md", f"GAPS_FOR_CODEX_PHASE15_{DATE}.md"]:
    text = (ROOT / rel).read_text(encoding="utf-8")
    assert "Phase 15 complete" in text, f"{rel} missing Phase 15 complete"
    assert "Phase 16" in text, f"{rel} missing Phase 16 next"
    for stale in ["Phase 14 is next", "Phase 15 is next", "blockchain stack not selected"]:
        assert stale.lower() not in text.lower(), f"{rel} contains stale phrase: {stale}"

networking = (ROOT / f"NETWORKING_MODEL_PHASE15_{DATE}.md").read_text(encoding="utf-8").lower()
for term in ["pve", "co-op", "pvp", "lootable arena", "hostile zone", "bounty", "hardcore", "desync", "reconnect", "settlement"]:
    assert term in networking, f"networking model missing {term}"

session_schema = json.loads((ROOT / f"content/schemas/network_session_phase15_{DATE}.schema.json").read_text(encoding="utf-8"))
assert session_schema["properties"]["non_canonical"]["const"] is True
result_schema = json.loads((ROOT / f"content/schemas/network_match_result_phase15_{DATE}.schema.json").read_text(encoding="utf-8"))
assert result_schema["properties"]["evidence_only"]["const"] is True
fixture = json.loads((ROOT / f"content/network-fixtures/dev_network_session_phase15_{DATE}.json").read_text(encoding="utf-8"))
command_schema = json.loads((ROOT / f"content/schemas/network_command_phase15_{DATE}.schema.json").read_text(encoding="utf-8"))
command_fixture = json.loads((ROOT / f"content/network-fixtures/dev_network_command_phase15_{DATE}.json").read_text(encoding="utf-8"))
assert_matches_schema(fixture, session_schema, "Phase 15 network session fixture")
assert_matches_schema(command_fixture, command_schema, "Phase 15 network command fixture")
assert fixture["non_canonical"] is True and fixture["settlement_requires_validation"] is True
result_fixture = json.loads((ROOT / f"content/network-fixtures/dev_network_match_result_phase15_{DATE}.json").read_text(encoding="utf-8"))
assert_matches_schema(result_fixture, result_schema, "Phase 15 network match result fixture")
assert result_fixture["evidence_only"] is True
assert result_fixture["settlement_recommendation"] in result_schema["properties"]["settlement_recommendation"]["enum"]
session_validator = (ROOT / f"networking/session-validator/phase15_session_validator_{DATE}.ts").read_text(encoding="utf-8")
for term in [
    "computePhase15CanonManifestHash",
    "computePhase15RulesetHash",
    "computePhase15PreStateHash",
    "computePhase15CommandLogHash",
    "computePhase15PostStateHash",
    "computePhase15ReplayHash",
    "canon_manifest_hash_mismatch",
    "ruleset_hash_mismatch",
    "pre_state_hash_mismatch",
    "command_log_hash_mismatch",
    "post_state_hash_mismatch",
    "replay_hash_mismatch",
]:
    assert term in session_validator, f"Phase 15 session validator missing term: {term}"
for placeholder_hash in [
    "sha256:" + "1" * 64,
    "sha256:" + "2" * 64,
    "sha256:" + "a" * 64,
    "sha256:" + "b" * 64,
    "sha256:" + "c" * 64,
    "sha256:" + "d" * 64,
]:
    assert placeholder_hash not in json.dumps(fixture), f"Phase 15 session fixture retains placeholder hash {placeholder_hash}"
    assert placeholder_hash not in json.dumps(result_fixture), f"Phase 15 match result fixture retains placeholder hash {placeholder_hash}"
schema_fixture_matrix_tool = (ROOT / "tools/schema/phase21_schema_fixture_matrix_20260608.ts").read_text(encoding="utf-8")
for term in [
    "phase21.schema_fixture_matrix.v1",
    "non_canonical_repo_json_schema_validator",
    "repo_json_schema_validation_uses_ajv_2020",
    "all_schema_fixture_pairs_valid",
    "content/schemas/network_session_phase15_20260521.schema.json",
    "content/schemas/network_command_phase15_20260521.schema.json",
    "content/schemas/network_match_result_phase15_20260521.schema.json",
]:
    assert term in schema_fixture_matrix_tool, f"schema fixture matrix missing Phase 15 term: {term}"
matrix_fixture = json.loads((ROOT / "content/network-fixtures/dev_high_risk_session_matrix_phase15_20260601.json").read_text(encoding="utf-8"))
assert matrix_fixture["canonical_authority"] is False
assert matrix_fixture["settlement_authority"] is False
matrix_sessions = {session["session_type"]: session for session in matrix_fixture["sessions"]}
assert "co_op_pve" in matrix_sessions and "lootable_arena" in matrix_sessions
assert "xp_progression_settlement" in matrix_sessions["co_op_pve"]["settlement_targets"]
assert "pve_loot_settlement" in matrix_sessions["co_op_pve"]["settlement_targets"]
lootable_matrix = matrix_sessions["lootable_arena"]
assert lootable_matrix["participants"][0]["device_id"] == lootable_matrix["participants"][1]["device_id"]
assert len(lootable_matrix["participants"][0]["active_session_ids"]) > 1
assert lootable_matrix["recent_pair_events"] >= matrix_fixture["risk_policy"]["repeated_pair_event_threshold"]
assert lootable_matrix["reward_attempt_value"] >= matrix_fixture["risk_policy"]["high_value_reward_threshold"]
assert any("at_risk_inventory" not in command["risk_confirmations"] for command in lootable_matrix["commands"])
assert any(command["distance_moved"] > 3 for command in lootable_matrix["commands"])
transport_matrix = json.loads((ROOT / "content/network-fixtures/phase15_transport_simulation_matrix_20260606.json").read_text(encoding="utf-8"))
assert transport_matrix["schemaVersion"] == "phase15.transport_simulation_matrix.v1"
assert transport_matrix["authority"] == "LOCAL_TRANSPORT_SIMULATION_NOT_DEPLOYED_RELAY"
assert transport_matrix["canonicalAuthority"] is False
assert transport_matrix["settlementAuthority"] is False
for policy_key in [
    "requiresLatencySimulation",
    "requiresPacketLossSimulation",
    "requiresReconnectSimulation",
    "requiresDesyncRepairSimulation",
    "requiresReplayEnforcement",
    "requiresCommandSignatureVerification",
]:
    assert transport_matrix["validationPolicy"][policy_key] is True, f"transport matrix missing policy {policy_key}"
assert transport_matrix["validationPolicy"]["clientCanSettleCanon"] is False
transport_case_ids = {case["caseId"] for case in transport_matrix["cases"]}
assert "coop_latency_reconnect_replay" in transport_case_ids
assert "lootable_packet_loss_desync_repair_quarantine" in transport_case_ids
assert "hostile_zone_reconnect_expired_quarantine" in transport_case_ids
assert "hardcore_clean_strict_review" in transport_case_ids
assert any("drop" in case["transportProfile"]["packetLossPattern"] for case in transport_matrix["cases"])
assert any(case.get("repairPostStateHashes") for case in transport_matrix["cases"])
assert all(case.get("participantPublicKeys") for case in transport_matrix["cases"]), "transport matrix missing participant public keys"
assert all(command.get("commandSignature", {}).get("algorithm") == "ed25519_test_fixture" for case in transport_matrix["cases"] for command in case["commands"]), "transport commands missing local ed25519 signatures"
assert all(case.get("caseHash", "").startswith("sha256:") for case in transport_matrix["cases"]), "transport matrix missing case hashes"

wallet_auth_matrix = json.loads((ROOT / "content/network-fixtures/phase15_wallet_auth_challenge_20260608.json").read_text(encoding="utf-8"))
assert wallet_auth_matrix["schemaVersion"] == "phase15.wallet_auth_challenge_matrix.v1"
assert wallet_auth_matrix["authority"] == "LOCAL_WALLET_AUTH_CHALLENGE_NOT_PRODUCTION_IDENTITY"
assert wallet_auth_matrix["canonicalAuthority"] is False
assert wallet_auth_matrix["settlementAuthority"] is False
assert wallet_auth_matrix["productionAuthAuthority"] is False
for policy_key in [
    "requiresEthereumSignedMessageVerification",
    "requiresSessionBinding",
    "requiresNonce",
    "requiresExpiration",
]:
    assert wallet_auth_matrix["validationPolicy"][policy_key] is True, f"wallet auth matrix missing policy {policy_key}"
assert wallet_auth_matrix["validationPolicy"]["clientCanAuthorizeSession"] is False
assert wallet_auth_matrix["validationPolicy"]["clientCanSettleCanon"] is False
wallet_case_ids = {case["challengeId"] for case in wallet_auth_matrix["challenges"]}
for case_id in [
    "dev_wallet_valid_session_challenge",
    "tampered_signature_rejected",
    "expired_challenge_rejected",
    "client_authority_claim_rejected",
]:
    assert case_id in wallet_case_ids, f"wallet auth matrix missing case {case_id}"

wallet_auth_tool = (ROOT / "networking/auth/phase15_wallet_auth_challenge_cli_20260608.ts").read_text(encoding="utf-8")
for term in [
    "phase15.wallet_auth_challenge_report.v1",
    "computePhase15WalletAuthChallengeReportHash",
    "reportHash",
    "non_canonical_wallet_auth_challenge_rehearsal",
    "cast",
    "wallet",
    "verify",
    "wallet_signature_invalid",
    "wallet_challenge_expired",
    "client_authority_claimed",
    "policy_allows_client_session_authorization",
    "productionAuthAuthority: false",
    "session_authorization_remains_server_side",
]:
    assert term in wallet_auth_tool, f"wallet auth challenge tool missing {term}"

matchmaking_tool = (ROOT / "networking/matchmaking/phase15_matchmaking_service_20260521.ts").read_text(encoding="utf-8")
matchmaking_cli = (ROOT / "networking/matchmaking/phase15_matchmaking_admission_cli_20260620.ts").read_text(encoding="utf-8")
for term in [
    "phase15.matchmaking_admission_report.v1",
    "non_canonical_matchmaking_admission_rehearsal",
    "computePhase15MatchmakingAdmissionReportHash",
    "wallet_auth_required_for_matchmaking",
    "risk_confirmation_missing",
    "relay_candidate_selected",
    "replay_storage_ready_for_matchmaking",
    "validator_replay_ready_for_matchmaking",
    "client_authority_claimed_for_matchmaking",
    "deployed_relay_matchmaking_required_for_production",
    "productionRelayAuthority: false",
]:
    assert term in matchmaking_tool, f"matchmaking admission tool missing {term}"
for term in [
    "network:matchmaking-admission",
    "phase15.matchmaking_admission_report.v1",
    "--request",
    "--candidates",
    "--policy",
    "matchmaking_request_path_missing",
    "matchmaking_candidates_path_missing",
    "matchmaking_admission_cli_failed",
]:
    assert term in matchmaking_cli or term in (ROOT / "package.json").read_text(encoding="utf-8"), f"matchmaking admission CLI missing {term}"

risk_gate = (ROOT / "engine/network-runtime" / f"phase15_network_risk_gate_{DATE}.gd").read_text(encoding="utf-8")
for warning in ["lootable_match", "at_risk_inventory", "hostile_zone", "corpse_ghost_risk", "bounty_exception", "pvp_exposure", "hardcore_death", "resurrection_window"]:
    assert warning in risk_gate, f"risk gate missing warning: {warning}"
relay = (ROOT / f"networking/relay/phase15_command_relay_{DATE}.ts").read_text(encoding="utf-8")
for term in ["out_of_sequence", "bad_previous_hash", "PHASE15_SHA256_PATTERN", "^sha256:[a-f0-9]{64}$"]:
    assert term in relay, f"relay missing command ordering/hash guard: {term}"
integrity = (ROOT / f"networking/anti-cheat/phase15_network_integrity_monitor_{DATE}.ts").read_text(encoding="utf-8")
for term in [
    "non_canonical_anti_cheat_review",
    "command_timing_anomaly",
    "impossible_movement",
    "replay_determinism_mismatch",
    "repeated_kill_or_loot_pattern",
    "duplicate_device_session_risk",
    "reward_quarantine_required",
    "settlementAuthority: false",
]:
    assert term in integrity, f"integrity monitor missing anti-cheat handoff term: {term}"
replay_enforcer = (ROOT / f"networking/anti-cheat/phase15_anti_cheat_replay_enforcer_{DATE}.ts").read_text(encoding="utf-8")
for term in [
    "non_canonical_anti_cheat_replay_enforcement",
    "deterministic_replay_hashes_verified",
    "settlement_blocked_by_replay_enforcement",
    "settlement_quarantined_pending_replay_review",
    "command_log_hash_mismatch",
    "replay_hash_mismatch",
    "PHASE15_REPLAY_SHA256_PATTERN",
    "^sha256:[a-f0-9]{64}$",
    "clientSettlementAllowed: false",
    "settlementAuthority: false",
]:
    assert term in replay_enforcer, f"anti-cheat replay enforcer missing enforcement term: {term}"
assert "a-fA-F" not in replay_enforcer, "anti-cheat replay enforcer still accepts uppercase hash characters"
replay_operator_review = (ROOT / "networking/anti-cheat/phase15_replay_operator_review_cli_20260608.ts").read_text(encoding="utf-8")
for term in [
    "phase15.replay_operator_review_queue.v1",
    "non_canonical_replay_operator_review",
    "send_to_validator_review",
    "quarantine_rewards_for_operator_review",
    "reject_replay_and_escalate",
    "PHASE15_REPLAY_OPERATOR_REVIEW",
    "operator_review_telemetry_privacy_safe",
    "computePhase15AntiCheatReplayDecisionAuditHash",
    "computePhase15RelayReplayEnforcementReportHash",
    "phase15.relay_replay_enforcement_report.v1",
    "relayReplayEnforcementReports",
    "relay_replay_enforcement_report",
    "report_hash_mismatch",
    "validatorServiceAuthority",
    "audit_evidence_hash_verified",
    "audit_evidence_hash_mismatch",
    "audit_evidence_hash_invalid",
    "replay_operator_review_queue_is_not_live_anti_cheat_or_settlement_authority",
    "settlementAuthority: false",
]:
    assert term in replay_operator_review, f"replay operator review missing term: {term}"
risk_policy = (ROOT / "networking/anti-cheat/phase15_account_device_session_risk_policy_20260601.ts").read_text(encoding="utf-8")
for term in [
    "non_canonical_local_risk_policy_fixture",
    "activeSessionConflicts",
    "command_level_confirmations_evaluated",
    "account_pair_event_graph_evaluated",
    "duplicate_device_session_risk",
    "high_value_reward_attempt",
    "multi_session_device_graph_conflict",
    "settlementAuthority: false",
]:
    assert term in risk_policy, f"risk policy missing local graph fixture term: {term}"
transport_sim = (ROOT / "networking/transport/phase15_transport_simulation_harness_20260606.ts").read_text(encoding="utf-8")
for term in [
    "phase15.transport_simulation_report.v1",
    "non_canonical_transport_simulation_harness",
    "transport_capabilities_missing",
    "packet_loss_simulation",
    "reconnect_simulation",
    "desync_repair_snapshot_submitted",
    "command_signature_verified",
    "command_signature_verification_failed",
    "phase15_runtime_command_without_signature",
    "computePhase15TransportSimulationCaseHash",
    "computePhase15TransportSessionConfigHash",
    "computePhase15TransportResyncSnapshotHash",
    "case_hash_mismatch",
    "ruleset_hash_mismatch",
    "resync_snapshot_hash_mismatch",
    "deployed_relay_matchmaking_required_for_production",
    "settlementAuthority: false",
    "computePhase15TransportSimulationReportHash",
    "reportHash",
]:
    assert term in transport_sim, f"transport simulation harness missing term: {term}"
transport_replay_handoff = (ROOT / "networking/transport/phase15_transport_replay_storage_handoff_cli_20260608.ts").read_text(encoding="utf-8")
for term in [
    "phase15.transport_replay_storage_handoff.v1",
    "non_canonical_transport_replay_storage_handoff",
    "transport_replay_storage_handoff_is_local_only",
    "deployed_relay_storage_required_for_production",
    "validator_replay_service_required_for_production",
    "transport_replay_archive_items_built",
    "transport_replay_hashes_bound",
    "source_report_not_passed",
    "source_report_claims_canonical_authority",
    "settlementAuthority: false",
    "computePhase15TransportReplayStorageHandoffReportHash",
    "reportHash",
]:
    assert term in transport_replay_handoff, f"transport replay storage handoff missing term: {term}"
relay_transcript_cli = (ROOT / "networking/relay/phase15_command_relay_transcript_cli_20260620.ts").read_text(encoding="utf-8")
for term in [
    "phase15.relay_transcript_report.v1",
    "non_canonical_relay_transcript_rehearsal",
    "runPhase15RelayTranscriptCli",
    "computePhase15RelayTranscriptReportHash",
    "computePhase15RelayTranscriptCommandLogHash",
    "matchmaking_admission_hash_mismatch",
    "matchmaking_admission_not_matched",
    "source_report_claims_production_relay_authority",
    "relay_command_rejected",
    "out_of_sequence",
    "deployed_relay_required_for_production",
    "validator_replay_service_required_for_production",
    "settlement_execution_remains_external",
    "productionRelayAuthority: false",
    "settlementAuthority: false",
    "reportHash",
]:
    assert term in relay_transcript_cli, f"relay transcript CLI missing term: {term}"
package_json = (ROOT / "package.json").read_text(encoding="utf-8")
assert "network:relay-transcript" in package_json, "package.json missing relay transcript script"
relay_replay_enforcement_cli = (ROOT / "networking/anti-cheat/phase15_relay_replay_enforcement_cli_20260620.ts").read_text(encoding="utf-8")
for term in [
    "phase15.relay_replay_enforcement_report.v1",
    "non_canonical_relay_replay_enforcement_handoff",
    "runPhase15RelayReplayEnforcementCli",
    "computePhase15RelayReplayEnforcementReportHash",
    "computePhase15AntiCheatReplayDecisionAuditHash",
    "relay_transcript_hash_mismatch",
    "relay_transcript_command_log_hash_mismatch",
    "relay_command_hash_mismatch",
    "anti_cheat_replay_rejected",
    "validatorServiceAuthority: false",
    "deployed_validator_replay_service_required_for_production",
    "production_anti_cheat_service_required_for_production",
    "settlement_execution_remains_external",
    "reportHash",
]:
    assert term in relay_replay_enforcement_cli, f"relay replay enforcement CLI missing term: {term}"
assert "network:relay-replay-enforce" in package_json, "package.json missing relay replay enforcement script"
godot_websocket_transport = (ROOT / "engine/network-runtime/phase15_websocket_transport_adapter_20260608.gd").read_text(encoding="utf-8")
for term in [
    "phase15.godot_websocket_transport_adapter.v1",
    "GODOT_WEBSOCKET_TRANSPORT_ADAPTER_NOT_DEPLOYED_RELAY",
    "godot_websocket_peer",
    "phase15.godot_websocket_command_frame.v1",
    "deployed_relay_endpoint_required_for_production",
    "production_wallet_or_account_signature_required",
    "validator_replay_service_required_for_production",
    "settlement_execution_remains_external",
    "client_can_settle",
    "false",
]:
    assert term in godot_websocket_transport, f"Godot websocket transport adapter missing term: {term}"
phase10_validator_replay_fixture = json.loads((ROOT / "content/network-fixtures/phase15_phase10_validator_replay_fixture_20260608.json").read_text(encoding="utf-8"))
assert phase10_validator_replay_fixture["schemaVersion"] == "phase15.phase10_validator_replay_fixture.v1"
assert phase10_validator_replay_fixture["authority"] == "LOCAL_PHASE10_COMMAND_REPLAY_NOT_DEPLOYED_VALIDATOR"
assert phase10_validator_replay_fixture["canonicalAuthority"] is False
assert phase10_validator_replay_fixture["settlementAuthority"] is False
assert phase10_validator_replay_fixture["validationPolicy"]["requiresPhase10CombatCommands"] is True
assert phase10_validator_replay_fixture["validationPolicy"]["requiresReplayEnforcement"] is True
assert phase10_validator_replay_fixture["validationPolicy"]["clientCanSettleCombat"] is False
assert "deployed_validator_replay_service_required_for_production" in phase10_validator_replay_fixture["externalEvidenceRequired"]
assert {"selection", "movement", "targeting", "status", "objective", "retreat", "nonlethal"}.issubset(set(phase10_validator_replay_fixture["requiredCommandFamilies"]))
assert all(command["commandType"].startswith("phase10_") for case in phase10_validator_replay_fixture["cases"] for command in case["commands"])
assert all(case.get("caseHash", "").startswith("sha256:") for case in phase10_validator_replay_fixture["cases"])
phase10_validator_replay = (ROOT / "networking/anti-cheat/phase15_phase10_validator_replay_harness_20260608.ts").read_text(encoding="utf-8")
for term in [
    "phase15.phase10_validator_replay_report.v1",
    "non_canonical_phase10_validator_replay_harness",
    "LOCAL_PHASE10_COMMAND_REPLAY_NOT_DEPLOYED_VALIDATOR",
    "computePhase15Phase10ValidatorReplayCaseHash",
    "computePhase15Phase10ValidatorReplayReportHash",
    "reportHash",
    "case_hash_mismatch",
    "phase10_combat_commands_replayed_into_phase15",
    "phase15_replay_enforcement_executed",
    "validator_reward_review_boundary_preserved",
    "required_phase10_command_families_replayed",
    "deployed_validator_replay_service_required_for_production",
    "policy_allows_client_combat_settlement",
    "settlementAuthority: false",
]:
    assert term in phase10_validator_replay, f"Phase 10 validator replay harness missing term: {term}"
settlement = (ROOT / "engine/network-runtime" / f"phase15_settlement_pipeline_client_{DATE}.gd").read_text(encoding="utf-8")
assert "canonical_change" in settlement and "false" in settlement.lower()

for name in runtime:
    text = (ROOT / "engine/network-runtime" / name).read_text(encoding="utf-8")
    assert "class_name" in text, f"{name} missing class_name"

print("Phase 15 validation passed: 12 check groups passed.")
