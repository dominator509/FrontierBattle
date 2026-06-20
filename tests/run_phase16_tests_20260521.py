#!/usr/bin/env python3
from pathlib import Path
import json
from schema_validation_utils import assert_matches_schema

ROOT = Path(__file__).resolve().parents[1]
DATE = "20260521"
required = [
    f"PHASE_16_ROADMAP_PHASE16_{DATE}.md",
    f"PHASE_16_SOURCE_REVIEW_LOG_PHASE16_{DATE}.md",
    f"DECENTRALIZED_HOSTING_SPEC_PHASE16_{DATE}.md",
    f"HOSTING_SECURITY_MODEL_PHASE16_{DATE}.md",
    f"ROADMAP_STATUS_PHASE16_{DATE}.md",
    f"CHANGELOG_PHASE16_{DATE}.md",
    f"DECISIONS_PHASE16_{DATE}.md",
    f"GAPS_FOR_CODEX_PHASE16_{DATE}.md",
    f"BUILD_ROADMAP_PHASE16_{DATE}.md",
    f"networking/hosting/phase16_host_discovery_service_{DATE}.ts",
    f"networking/hosting/phase16_host_reputation_model_{DATE}.ts",
    "networking/hosting/phase16_host_abuse_reputation_matrix_20260608.ts",
    "networking/hosting/phase16_host_discovery_handoff_cli_20260608.ts",
    f"networking/hosting/phase16_host_security_checks_{DATE}.ts",
    f"networking/hosting/phase16_host_node_manifest_{DATE}.ts",
    f"content/schemas/host_node_manifest_phase16_{DATE}.schema.json",
    f"content/schemas/host_session_checkpoint_phase16_{DATE}.schema.json",
    f"content/hosting-fixtures/dev_host_node_manifest_phase16_{DATE}.json",
    f"content/hosting-fixtures/dev_host_session_checkpoint_phase16_{DATE}.json",
    "content/hosting-fixtures/phase16_host_abuse_reputation_matrix_20260608.json",
]
runtime = [
    "phase16_hosting_session_adapter_20260521.gd",
    "phase16_host_discovery_client_20260521.gd",
    "phase16_host_manifest_model_20260521.gd",
    "phase16_host_migration_model_20260521.gd",
    "phase16_host_trust_policy_20260521.gd",
    "phase16_relay_fallback_model_20260521.gd",
]
missing = [p for p in required if not (ROOT / p).exists()]
missing += [f"engine/hosting-runtime/{name}" for name in runtime if not (ROOT / "engine/hosting-runtime" / name).exists()]
assert not missing, f"Missing Phase 16 artifacts: {missing}"

for rel in [f"ROADMAP_STATUS_PHASE16_{DATE}.md", f"BUILD_ROADMAP_PHASE16_{DATE}.md", f"GAPS_FOR_CODEX_PHASE16_{DATE}.md"]:
    text = (ROOT / rel).read_text(encoding="utf-8")
    assert "Phase 16 complete" in text, f"{rel} missing Phase 16 complete"
    assert "Phase 17" in text, f"{rel} missing Phase 17 next"
    for stale in ["Phase 15 is next", "Phase 16 is next", "blockchain stack not selected"]:
        assert stale.lower() not in text.lower(), f"{rel} contains stale phrase: {stale}"

hosting = (ROOT / f"DECENTRALIZED_HOSTING_SPEC_PHASE16_{DATE}.md").read_text(encoding="utf-8").lower()
for term in ["mvp hosting model", "advanced decentralized hosting", "long-term future", "hosts may submit evidence", "cannot settle canon"]:
    assert term in hosting, f"hosting spec missing {term}"
security = (ROOT / f"HOSTING_SECURITY_MODEL_PHASE16_{DATE}.md").read_text(encoding="utf-8").lower()
assert "canon authority" in hosting
for term in ["replay validation", "high-risk session", "host manifest", "privacy"]:
    assert term in security, f"hosting security model missing {term}"
manifest_type = (ROOT / f"networking/hosting/phase16_host_node_manifest_{DATE}.ts").read_text(encoding="utf-8")
assert "canonical_authority: false" in manifest_type
for term in [
    "computePhase16HostBuildHash",
    "computePhase16HostContentMirrorHash",
    "computePhase16HostSessionRulesetHash",
    "computePhase16HostSessionManifestHash",
    "computePhase16HostSessionCommandLogHash",
    "computePhase16HostSessionCurrentStateHash",
    "validatePhase16HostNodeManifestHashes",
    "validatePhase16HostSessionCheckpointHashes",
    "host_build_hash_mismatch",
    "content_package_mirror_hash_mismatch",
    "session_ruleset_hash_mismatch",
    "session_manifest_hash_mismatch",
    "session_command_log_hash_mismatch",
    "session_current_state_hash_mismatch",
]:
    assert term in manifest_type, f"Phase 16 host manifest model missing {term}"
discovery_service = (ROOT / f"networking/hosting/phase16_host_discovery_service_{DATE}.ts").read_text(encoding="utf-8")
assert "host manifest is not discoverable" in discovery_service
security_checks = (ROOT / f"networking/hosting/phase16_host_security_checks_{DATE}.ts").read_text(encoding="utf-8")
assert "host manifest hash mismatch" in security_checks
host_schema = json.loads((ROOT / f"content/schemas/host_node_manifest_phase16_{DATE}.schema.json").read_text(encoding="utf-8"))
checkpoint_schema = json.loads((ROOT / f"content/schemas/host_session_checkpoint_phase16_{DATE}.schema.json").read_text(encoding="utf-8"))
assert host_schema["properties"]["canonical_authority"]["const"] is False
assert checkpoint_schema["properties"]["evidence_only"]["const"] is True
assert checkpoint_schema["properties"]["settlement_requires_validation"]["const"] is True
host_fixture = json.loads((ROOT / f"content/hosting-fixtures/dev_host_node_manifest_phase16_{DATE}.json").read_text(encoding="utf-8"))
checkpoint_fixture = json.loads((ROOT / f"content/hosting-fixtures/dev_host_session_checkpoint_phase16_{DATE}.json").read_text(encoding="utf-8"))
assert_matches_schema(host_fixture, host_schema, "Phase 16 host node manifest fixture")
assert_matches_schema(checkpoint_fixture, checkpoint_schema, "Phase 16 host session checkpoint fixture")
assert host_fixture["canonical_authority"] is False
assert host_fixture["migration_supported"] is True
assert "high_risk_with_review" in host_fixture["supported_risk_tiers"]
assert checkpoint_fixture["evidence_only"] is True and checkpoint_fixture["settlement_requires_validation"] is True
for field in ["host_public_key", "privacy_policy_ref", "moderation_contact_ref"]:
    assert "placeholder" not in host_fixture[field].lower(), f"Phase 16 host fixture retains placeholder {field}"
assert host_fixture["host_public_key"] == "dev_host_public_key_local_phase16_20260521"
assert host_fixture["privacy_policy_ref"] == "dev_privacy_policy_local_phase16_20260521"
assert host_fixture["moderation_contact_ref"] == "dev_moderation_contact_local_phase16_20260521"
for stale_hash in [
    "sha256:1111111111111111111111111111111111111111111111111111111111111111",
    "sha256:2222222222222222222222222222222222222222222222222222222222222222",
    "sha256:3333333333333333333333333333333333333333333333333333333333333333",
    "sha256:4444444444444444444444444444444444444444444444444444444444444444",
    "sha256:5555555555555555555555555555555555555555555555555555555555555555",
    "sha256:6666666666666666666666666666666666666666666666666666666666666666",
]:
    assert stale_hash not in json.dumps(host_fixture)
    assert stale_hash not in json.dumps(checkpoint_fixture)
trust_policy = (ROOT / "engine/hosting-runtime" / f"phase16_host_trust_policy_{DATE}.gd").read_text(encoding="utf-8")
for term in ["canonical_authority", "high_risk", "trusted_for_high_risk_with_review"]:
    assert term in trust_policy, f"host trust policy missing {term}"
hosting_adapter = (ROOT / "engine/hosting-runtime" / f"phase16_hosting_session_adapter_{DATE}.gd").read_text(encoding="utf-8")
for term in [
    "phase16.hosting_session_adapter.v1",
    "HOSTING_SESSION_ADAPTER_LOCAL_EVIDENCE_NOT_DEPLOYED_HOSTING",
    "ready_for_validator_review",
    "validator_replay_required_for_settlement",
    "client_settlement_authority_claimed",
    "no_eligible_host",
    "host_migration_preserves_replay_evidence",
    "relay_fallback_blocks_auto_settlement",
    'ch >= "a" and ch <= "f"',
]:
    assert term in hosting_adapter, f"hosting session adapter missing {term}"
assert 'return value.length() == 71' not in hosting_adapter, "hosting adapter still accepts length-only sha256 values"

host_abuse_matrix = (ROOT / "content/hosting-fixtures/phase16_host_abuse_reputation_matrix_20260608.json").read_text(encoding="utf-8")
for term in [
    "phase16.host_abuse_reputation_matrix.v1",
    "LOCAL_HOST_ABUSE_REPUTATION_REHEARSAL_NOT_LIVE_HOST_NETWORK",
    "official_host_clean_high_risk_ready",
    "community_host_probation_standard_only",
    "host_suspended_for_abuse_reports",
    "host_banned_by_governance_moderation",
    '"productionModerationAuthority": false',
]:
    assert term in host_abuse_matrix, f"Phase 16 host abuse reputation matrix missing: {term}"

host_abuse_tool = (ROOT / "networking/hosting/phase16_host_abuse_reputation_matrix_20260608.ts").read_text(encoding="utf-8")
for term in [
    "PHASE16_REQUIRED_HOST_ABUSE_CASES",
    "computePhase16HostAbuseReputationCaseHash",
    "computePhase16HostAbuseReputationMatrixReportHash",
    "reportHash",
    "phase16.host_abuse_reputation_matrix_report.v1",
    "non_canonical_host_abuse_reputation_rehearsal",
    "matrix_missing_required_host_abuse_cases",
    "case_hash_mismatch",
    "policy_allows_client_host_discovery_approval",
    "host_high_risk_eligibility_covered",
    "host_ban_state_covered",
    "host_suspension_state_covered",
]:
    assert term in host_abuse_tool, f"Phase 16 host abuse reputation validator missing: {term}"

host_discovery_handoff = (ROOT / "networking/hosting/phase16_host_discovery_handoff_cli_20260608.ts").read_text(encoding="utf-8")
for term in [
    "phase16.host_discovery_handoff.v1",
    "computePhase16HostDiscoveryHandoffReportHash",
    "reportHash",
    "non_canonical_host_discovery_handoff",
    "ready_for_local_discovery_rehearsal",
    "host_discovery_handoff_is_local_rehearsal_not_deployed_discovery",
    "deployed_relay_matchmaking_required_for_production",
    "live_host_reputation_network_required_for_production",
    "production_moderation_required_for_public_discovery",
    "validator_network_required_for_high_risk_sessions",
    "source_report_not_passed",
    "source_report_claims_canonical_authority",
    "productionDiscoveryAuthority: false",
    "settlementAuthority: false",
]:
    assert term in host_discovery_handoff, f"Phase 16 host discovery handoff missing: {term}"

print("Phase 16 validation passed: 13 check groups passed.")
