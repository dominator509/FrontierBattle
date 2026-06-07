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
    f"networking/hosting/phase16_host_security_checks_{DATE}.ts",
    f"networking/hosting/phase16_host_node_manifest_{DATE}.ts",
    f"content/schemas/host_node_manifest_phase16_{DATE}.schema.json",
    f"content/schemas/host_session_checkpoint_phase16_{DATE}.schema.json",
    f"content/hosting-fixtures/dev_host_node_manifest_phase16_{DATE}.json",
    f"content/hosting-fixtures/dev_host_session_checkpoint_phase16_{DATE}.json",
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
]:
    assert term in hosting_adapter, f"hosting session adapter missing {term}"

print("Phase 16 validation passed: 12 check groups passed.")
