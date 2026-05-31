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
]
ts_files = [
    "networking/anti-cheat/phase15_anti_cheat_replay_enforcer_20260521.ts",
    "networking/anti-cheat/phase15_network_integrity_monitor_20260521.ts",
    "networking/matchmaking/phase15_matchmaking_service_20260521.ts",
    "networking/relay/phase15_command_relay_20260521.ts",
    "networking/session-validator/phase15_session_validator_20260521.ts",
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

risk_gate = (ROOT / "engine/network-runtime" / f"phase15_network_risk_gate_{DATE}.gd").read_text(encoding="utf-8")
for warning in ["lootable_match", "at_risk_inventory", "hostile_zone", "corpse_ghost_risk", "bounty_exception", "pvp_exposure", "hardcore_death", "resurrection_window"]:
    assert warning in risk_gate, f"risk gate missing warning: {warning}"
relay = (ROOT / f"networking/relay/phase15_command_relay_{DATE}.ts").read_text(encoding="utf-8")
for term in ["out_of_sequence", "bad_previous_hash", "sha256:"]:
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
    "clientSettlementAllowed: false",
    "settlementAuthority: false",
]:
    assert term in replay_enforcer, f"anti-cheat replay enforcer missing enforcement term: {term}"
settlement = (ROOT / "engine/network-runtime" / f"phase15_settlement_pipeline_client_{DATE}.gd").read_text(encoding="utf-8")
assert "canonical_change" in settlement and "false" in settlement.lower()

for name in runtime:
    text = (ROOT / "engine/network-runtime" / name).read_text(encoding="utf-8")
    assert "class_name" in text, f"{name} missing class_name"

print("Phase 15 validation passed: 11 check groups passed.")
