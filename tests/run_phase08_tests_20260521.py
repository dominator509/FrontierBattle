#!/usr/bin/env python3
from pathlib import Path
import json

ROOT = Path(__file__).resolve().parents[1]
DATE = "20260521"

required = [
    f"PHASE_08_ROADMAP_PHASE08_{DATE}.md",
    f"PHASE_08_SOURCE_REVIEW_LOG_PHASE08_{DATE}.md",
    f"PHASE_08_VALIDATION_REPORT_PHASE08_{DATE}.md",
    f"WORLD_SYNC_AND_UPDATE_SYSTEM_PHASE08_{DATE}.md",
    f"ROADMAP_STATUS_PHASE08_{DATE}.md",
    f"CHANGELOG_PHASE08_{DATE}.md",
    f"DECISIONS_PHASE08_{DATE}.md",
    f"GAPS_FOR_CODEX_PHASE08_{DATE}.md",
    f"BUILD_ROADMAP_PHASE08_{DATE}.md",
    f"content/schemas/world_sync_event_phase08_{DATE}.schema.json",
    f"content/sync-fixtures/dev_world_sync_event_phase08_{DATE}.json",
    f"indexer/world-indexer/phase08_chain_event_listener_{DATE}.ts",
    f"indexer/event-processor/phase08_event_cursor_store_{DATE}.ts",
    f"indexer/cache/phase08_verified_universe_cache_{DATE}.ts",
    f"indexer/api/phase08_client_sync_api_{DATE}.ts",
    f"engine/canon-runtime/phase08_world_sync_client_{DATE}.gd",
    f"engine/local-cache/phase08_cache_repair_service_{DATE}.gd",
    "tools/indexer/phase21_indexer_compose_smoke_cli_20260604.ts",
    "tools/schema/phase21_schema_fixture_matrix_20260608.ts",
]

missing = [path for path in required if not (ROOT / path).exists()]
assert not missing, f"Missing Phase 08 artifacts: {missing}"

sync_doc = (ROOT / f"WORLD_SYNC_AND_UPDATE_SYSTEM_PHASE08_{DATE}.md").read_text(encoding="utf-8").lower()
for phrase in ["blockchain records canon", "indexer mirrors canon", "local cache", "never canonical"]:
    assert phrase in sync_doc, f"Phase 08 sync doc missing authority phrase: {phrase}"

schema = json.loads((ROOT / f"content/schemas/world_sync_event_phase08_{DATE}.schema.json").read_text(encoding="utf-8"))
fixture = json.loads((ROOT / f"content/sync-fixtures/dev_world_sync_event_phase08_{DATE}.json").read_text(encoding="utf-8"))
for key in ["schema_version", "chain_id", "from_version", "to_version", "changed_records", "minimum_client_version", "repair_required"]:
    assert key in schema["required"], f"Phase 08 sync schema missing required key: {key}"
assert schema["properties"]["schema_version"]["const"] == "phase08.sync.v1"
assert fixture["schema_version"] == "phase08.sync.v1"
assert fixture["repair_required"] is False
assert fixture["changed_records"][0]["status"] in schema["properties"]["changed_records"]["items"]["properties"]["status"]["enum"]
assert fixture["warnings"] == ["dev_world_sync_fixture_not_chain_finality"]

schema_fixture_matrix = (ROOT / "tools/schema/phase21_schema_fixture_matrix_20260608.ts").read_text(encoding="utf-8")
for term in [
    f"content/schemas/world_sync_event_phase08_{DATE}.schema.json",
    f"content/sync-fixtures/dev_world_sync_event_phase08_{DATE}.json",
    "all_content_schemas_have_fixture_pairs",
    "reportHash: string",
    "computePhase21SchemaFixtureMatrixReportHash",
]:
    assert term in schema_fixture_matrix, f"schema fixture matrix missing Phase 08 term {term}"

for rel in [f"ROADMAP_STATUS_PHASE08_{DATE}.md", f"BUILD_ROADMAP_PHASE08_{DATE}.md", f"GAPS_FOR_CODEX_PHASE08_{DATE}.md"]:
    text = (ROOT / rel).read_text(encoding="utf-8")
    assert "Phase 08" in text
    assert "Phase 09" in text
    for stale in ["blockchain stack not selected", "Phase 04 is next", "Phase 07 is next"]:
        assert stale.lower() not in text.lower(), f"{rel} contains stale phrase: {stale}"

for rel in [
    f"indexer/world-indexer/phase08_chain_event_listener_{DATE}.ts",
    f"indexer/event-processor/phase08_event_cursor_store_{DATE}.ts",
    f"indexer/cache/phase08_verified_universe_cache_{DATE}.ts",
    f"indexer/api/phase08_client_sync_api_{DATE}.ts",
]:
    assert DATE in rel
    assert "Phase08" in (ROOT / rel).read_text(encoding="utf-8")

phase08_cache = (ROOT / f"indexer/cache/phase08_verified_universe_cache_{DATE}.ts").read_text(encoding="utf-8")
for term in [
    "isPhase08Sha256ManifestHash",
    "SHA256_MANIFEST_HASH_PATTERN",
    "sha256:<64 lowercase hex>",
]:
    assert term in phase08_cache, f"Phase 08 cache missing strict manifest hash term: {term}"

for rel in [
    "indexer/persistence/phase08_verified_record_store_20260523.ts",
    "indexer/persistence/phase08_file_verified_record_store_20260523.ts",
    "indexer/persistence/phase08_postgres_verified_record_writer_20260524.ts",
    "indexer/persistence/phase08_postgres_database_dry_run_20260524.ts",
]:
    text = (ROOT / rel).read_text(encoding="utf-8")
    assert "isPhase08Sha256ManifestHash" in text, f"{rel} missing strict Phase 08 manifest hash helper"
    assert "startsWith(\"sha256:\")" not in text, f"{rel} still uses prefix-only manifest hash validation"

for rel in [
    f"engine/canon-runtime/phase08_world_sync_client_{DATE}.gd",
    f"engine/local-cache/phase08_cache_repair_service_{DATE}.gd",
]:
    text = (ROOT / rel).read_text(encoding="utf-8")
    assert "class_name" in text
    assert "canonical" in text.lower() or "canon" in text.lower()

compose_smoke = (ROOT / "tools/indexer/phase21_indexer_compose_smoke_cli_20260604.ts").read_text(encoding="utf-8")
for phrase in [
    "--expect-title-id",
    "--expect-title-owner",
    "phase21_expected_title_mirror_visible",
    "phase21_expected_title_owner_mirror_visible",
    "phase21_expected_title_mirror_is_local_rehearsal_not_canonical",
]:
    assert phrase in compose_smoke, f"Phase 08/21 compose smoke missing title expected-data marker: {phrase}"

indexer_operations_readiness = (ROOT / "indexer/operations/phase08_indexer_operations_readiness_20260524.ts").read_text(encoding="utf-8")
for term in [
    "phase08.indexer.operations_readiness.v1",
    "phase08.indexer.deployment_evidence.v1",
    "reportHash",
    "computePhase08IndexerOperationsReadinessReportHash",
    "computePhase08IndexerDeploymentEvidenceReportHash",
    "operations_readiness_is_not_production_approval",
    "indexer_deployment_evidence_is_not_production_approval",
]:
    assert term in indexer_operations_readiness, f"Phase 08 indexer operations readiness missing self-hash term: {term}"

indexer_live_wiring = (ROOT / "indexer/operations/phase08_indexer_live_wiring_gate_20260526.ts").read_text(encoding="utf-8")
for term in [
    "phase08.indexer.live_wiring.v1",
    "non_canonical_indexer_live_wiring_gate",
    "reportHash",
    "computePhase08IndexerLiveWiringReportHash",
    "indexer_live_wiring_gate_is_not_deployment_approval",
]:
    assert term in indexer_live_wiring, f"Phase 08 indexer live wiring missing self-hash term: {term}"

for rel, helper in [
    ("indexer/runtime/phase08_indexer_runtime_config_20260524.ts", "computePhase08IndexerRuntimeConfigReportHash"),
    ("indexer/runtime/phase08_indexer_service_runtime_20260524.ts", "computePhase08IndexerServiceRuntimeReportHash"),
    ("indexer/persistence/phase08_database_readiness_gate_20260524.ts", "computePhase08DatabaseReadinessReportHash"),
    ("indexer/persistence/phase08_postgres_database_dry_run_20260524.ts", "computePhase08PostgresDatabaseDryRunResultHash"),
    ("indexer/operations/phase08_indexer_backup_restore_drill_20260525.ts", "computePhase08IndexerBackupRestoreReportHash"),
    ("indexer/observability/phase08_indexer_query_latency_probe_20260524.ts", "computePhase08IndexerQueryLatencyReportHash"),
    ("indexer/observability/phase08_indexer_health_monitor_20260523.ts", "computePhase08IndexerHealthReportHash"),
]:
    text = (ROOT / rel).read_text(encoding="utf-8")
    for term in [
        "reportHash: string",
        helper,
        "stableHash",
        "non_canonical_indexer",
    ]:
        assert term in text, f"{rel} missing report self-hash term: {term}"

print("Phase 08 validation passed: 5 tests")
