#!/usr/bin/env python3
from pathlib import Path
import json
from schema_validation_utils import assert_matches_schema

ROOT = Path(__file__).resolve().parents[1]
DATE = "20260521"
required = [
    f"PHASE_18_ROADMAP_PHASE18_{DATE}.md",
    f"PHASE_18_SOURCE_REVIEW_LOG_PHASE18_{DATE}.md",
    f"BUG_REPORTING_AND_CRASH_TELEMETRY_PHASE18_{DATE}.md",
    f"TELEMETRY_PRIVACY_AND_SECURITY_PHASE18_{DATE}.md",
    f"ROADMAP_STATUS_PHASE18_{DATE}.md",
    f"CHANGELOG_PHASE18_{DATE}.md",
    f"DECISIONS_PHASE18_{DATE}.md",
    f"GAPS_FOR_CODEX_PHASE18_{DATE}.md",
    f"BUILD_ROADMAP_PHASE18_{DATE}.md",
    f"content/schemas/telemetry_report_phase18_{DATE}.schema.json",
    f"content/telemetry-fixtures/dev_telemetry_report_phase18_{DATE}.json",
]
runtime = [
    "phase18_bug_report_form_model_20260521.gd",
    "phase18_crash_report_builder_20260521.gd",
    "phase18_duplicate_grouper_20260521.gd",
    "phase18_severity_classifier_20260521.gd",
    "phase18_telemetry_context_collector_20260521.gd",
    "phase18_telemetry_queue_20260521.gd",
    "phase18_telemetry_redactor_20260521.gd",
    "phase18_telemetry_types_20260521.gd",
    "phase18_telemetry_upload_client_20260521.gd",
    "phase18_crash_hook_smoke_20260606.gd",
]
backend = [
    "telemetry/backend/phase18_admin_dashboard_model_20260521.ts",
    "telemetry/backend/phase18_crash_grouping_service_20260521.ts",
    "telemetry/backend/phase18_telemetry_ingest_api_20260521.ts",
    "telemetry/backend/phase18_telemetry_ingest_store_cli_20260619.ts",
    "telemetry/backend/phase18_telemetry_store_admin_dashboard_cli_20260619.ts",
    "telemetry/backend/phase18_telemetry_store_privacy_operation_cli_20260619.ts",
    "telemetry/backend/phase18_telemetry_store_retention_operation_cli_20260619.ts",
    "telemetry/backend/phase18_telemetry_store_restore_drill_cli_20260619.ts",
    "telemetry/backend/phase18_telemetry_retention_policy_20260521.ts",
    "telemetry/backend/phase18_telemetry_privacy_triage_gate_20260525.ts",
    "telemetry/backend/phase18_admin_dashboard_cli_20260608.ts",
    "telemetry/backend/phase18_crash_symbol_evidence_cli_20260606.ts",
    "telemetry/backend/phase18_crash_family_matrix_cli_20260606.ts",
    "telemetry/backend/phase18_privacy_request_cli_20260606.ts",
    "telemetry/backend/phase18_privacy_request_operation_cli_20260608.ts",
    "telemetry/backend/phase18_retention_job_cli_20260608.ts",
    "telemetry/backend/phase18_screenshot_permission_cli_20260608.ts",
    "telemetry/backend/phase18_telemetry_restore_drill_cli_20260607.ts",
    "content/telemetry-fixtures/phase18_crash_symbol_evidence_20260606.json",
    "content/telemetry-fixtures/phase18_crash_family_matrix_20260606.json",
    "content/telemetry-fixtures/phase18_admin_dashboard_fixture_20260608.json",
    "content/telemetry-fixtures/phase18_privacy_request_fixture_20260606.json",
    "content/telemetry-fixtures/phase18_retention_job_fixture_20260608.json",
    "content/telemetry-fixtures/phase18_screenshot_permission_fixture_20260608.json",
    "content/telemetry-fixtures/phase18_telemetry_restore_fixture_20260607.json",
]
missing = [p for p in required + backend if not (ROOT / p).exists()]
missing += [f"engine/telemetry-runtime/{name}" for name in runtime if not (ROOT / "engine/telemetry-runtime" / name).exists()]
assert not missing, f"Missing Phase 18 artifacts: {missing}"

for rel in [f"ROADMAP_STATUS_PHASE18_{DATE}.md", f"BUILD_ROADMAP_PHASE18_{DATE}.md", f"GAPS_FOR_CODEX_PHASE18_{DATE}.md"]:
    text = (ROOT / rel).read_text(encoding="utf-8")
    assert "Phase 18 is complete" in text or "Phase 18 complete" in text, f"{rel} missing Phase 18 complete"
    assert "Phase 19" in text, f"{rel} missing Phase 19 next"
    for stale in ["Phase 17 is next", "Phase 18 is next", "blockchain stack not selected"]:
        assert stale.lower() not in text.lower(), f"{rel} contains stale phrase: {stale}"

privacy = (ROOT / f"TELEMETRY_PRIVACY_AND_SECURITY_PHASE18_{DATE}.md").read_text(encoding="utf-8").lower()
for term in ["private key", "seed phrase", "auth token", "private crash logs on-chain"]:
    assert term in privacy, f"telemetry privacy doc missing {term}"

fixture = json.loads((ROOT / f"content/telemetry-fixtures/dev_telemetry_report_phase18_{DATE}.json").read_text(encoding="utf-8"))
schema = json.loads((ROOT / f"content/schemas/telemetry_report_phase18_{DATE}.schema.json").read_text(encoding="utf-8"))
assert schema["properties"]["schema_version"]["const"] == "phase18_20260521"
assert schema["properties"]["context"]["properties"]["on_chain"]["const"] is False
for required_context in ["app_version", "engine_version", "protocol_version", "chain_id", "canon_manifest_hash", "gui_manifest_hash", "world_checkpoint", "last_zone_id", "content_pack_status", "on_chain"]:
    assert required_context in schema["properties"]["context"]["required"], f"telemetry schema missing context requirement: {required_context}"
assert_matches_schema(fixture, schema, "Phase 18 telemetry report fixture")
assert fixture["schema_version"] == "phase18_20260521"
assert fixture["classification"] in schema["properties"]["classification"]["enum"]
assert fixture["severity"] in schema["properties"]["severity"]["enum"]
assert fixture["context"]["on_chain"] is False
assert fixture["context"]["content_pack_status"] == "private_noncanonical"

ingest = (ROOT / f"telemetry/backend/phase18_telemetry_ingest_api_{DATE}.ts").read_text(encoding="utf-8").lower()
for marker in ["private_key", "seed phrase", "mnemonic", "bearer"]:
    assert marker in ingest, f"telemetry ingest missing redaction marker {marker}"
for marker in ["reporthash", "computephase18telemetryreporthash", "telemetry_report_hash_mismatch"]:
    assert marker in ingest, f"telemetry ingest missing report hash marker {marker}"

ingest_store = (ROOT / "telemetry/backend/phase18_telemetry_ingest_store_cli_20260619.ts").read_text(encoding="utf-8")
for marker in [
    "phase18.telemetry_ingest_store_report.v1",
    "phase18.telemetry_ingest_store_record.v1",
    "non_canonical_local_telemetry_ingest_store",
    "LOCAL_TELEMETRY_INGEST_STORE_RECORD_NOT_PRODUCTION_STORAGE",
    "telemetry_ingest_reports_accepted_by_privacy_gate",
    "telemetry_ingest_store_bounded_storage_enforced",
    "telemetry_ingest_report_rejected",
    "production_telemetry_upload_requires_deployed_privacy_approval",
    "deployed_telemetry_store",
    "computePhase18TelemetryIngestStoreRecordHash",
    "computePhase18TelemetryIngestStoreReportHash",
    "reportHash",
]:
    assert marker in ingest_store, f"telemetry ingest store CLI missing marker {marker}"

store_privacy_operation = (ROOT / "telemetry/backend/phase18_telemetry_store_privacy_operation_cli_20260619.ts").read_text(encoding="utf-8")
for marker in [
    "phase18.telemetry_store_privacy_operation.v1",
    "phase18.telemetry_store_privacy_request.v1",
    "non_canonical_local_telemetry_store_privacy_operation",
    "LOCAL_TELEMETRY_STORE_PRIVACY_REQUEST_NOT_PRODUCTION_OPERATION",
    "telemetry_store_privacy_records_loaded",
    "telemetry_store_privacy_export_entries_built",
    "telemetry_store_privacy_deletion_tombstones_built",
    "telemetry_store_privacy_local_store_mutated_for_deletion",
    "live_deletion_or_export_transaction_log",
    "computePhase18TelemetryStorePrivacyOperationReportHash",
    "reportHash",
]:
    assert marker in store_privacy_operation, f"telemetry store privacy operation CLI missing marker {marker}"
redactor = (ROOT / f"engine/telemetry-runtime/phase18_telemetry_redactor_{DATE}.gd").read_text(encoding="utf-8").lower()
for marker in ["private_key", "seed phrase", "mnemonic", "authorization"]:
    assert marker in redactor, f"telemetry redactor missing marker {marker}"

dashboard = (ROOT / "telemetry/backend/phase18_admin_dashboard_model_20260521.ts").read_text(encoding="utf-8").lower()
for marker in [
    "non_canonical_telemetry_admin_dashboard",
    "computephase18telemetrysymbolartifacthash",
    "computephase18telemetrysymbolsourcemaphash",
    "admin_dashboard_public_role_forbidden",
    "admin_dashboard_raw_messages_forbidden",
    "admin_dashboard_symbol_artifact_missing",
    "admin_dashboard_symbol_artifact_invalid",
    "artifact_hash_mismatch",
    "source_map_hash_mismatch",
    "admin_dashboard_privacy_request_blocked",
    "settlementauthority: false",
]:
    assert marker in dashboard, f"telemetry admin dashboard missing marker {marker}"

admin_dashboard_cli = (ROOT / "telemetry/backend/phase18_admin_dashboard_cli_20260608.ts").read_text(encoding="utf-8")
for marker in [
    "phase18.admin_dashboard_report.v1",
    "non_canonical_local_telemetry_admin_dashboard_report",
    "LOCAL_TELEMETRY_ADMIN_DASHBOARD_FIXTURE_NOT_PRODUCTION_UI",
    "admin_dashboard_report_raw_messages_suppressed",
    "hosted_production_admin_ui",
    "real_symbol_upload_and_symbolication",
    "computePhase18AdminDashboardCliReportHash",
    "reportHash",
]:
    assert marker in admin_dashboard_cli, f"telemetry admin dashboard CLI missing marker {marker}"

store_admin_dashboard_cli = (ROOT / "telemetry/backend/phase18_telemetry_store_admin_dashboard_cli_20260619.ts").read_text(encoding="utf-8")
for marker in [
    "phase18.telemetry_store_admin_dashboard_report.v1",
    "non_canonical_local_telemetry_store_admin_dashboard_report",
    "telemetry_store_admin_records_loaded",
    "telemetry_store_admin_grouped_crashes_built",
    "telemetry_store_admin_raw_messages_suppressed",
    "hosted_production_admin_ui",
    "real_symbol_upload_and_symbolication",
    "computePhase18TelemetryStoreAdminDashboardReportHash",
    "reportHash",
]:
    assert marker in store_admin_dashboard_cli, f"telemetry store admin dashboard CLI missing marker {marker}"

admin_dashboard_fixture = (ROOT / "content/telemetry-fixtures/phase18_admin_dashboard_fixture_20260608.json").read_text(encoding="utf-8")
for marker in [
    "phase18.admin_dashboard_fixture.v1",
    "LOCAL_TELEMETRY_ADMIN_DASHBOARD_FIXTURE_NOT_PRODUCTION_UI",
    "NETWORK_DESYNC",
    "privacy-export-20260606-001",
]:
    assert marker in admin_dashboard_fixture, f"telemetry admin dashboard fixture missing marker {marker}"

retention_job_cli = (ROOT / "telemetry/backend/phase18_retention_job_cli_20260608.ts").read_text(encoding="utf-8")
for marker in [
    "phase18.retention_job_report.v1",
    "non_canonical_local_telemetry_retention_job",
    "LOCAL_TELEMETRY_RETENTION_JOB_FIXTURE_NOT_PRODUCTION_EXECUTION",
    "retention_job_raw_purge_candidates_built",
    "retention_job_grouped_expiration_candidates_built",
    "retention_job_tombstones_built",
    "production_telemetry_store_required_for_live_retention_execution",
    "computePhase18RetentionJobReportHash",
    "reportHash",
]:
    assert marker in retention_job_cli, f"telemetry retention job CLI missing marker {marker}"

store_retention_operation = (ROOT / "telemetry/backend/phase18_telemetry_store_retention_operation_cli_20260619.ts").read_text(encoding="utf-8")
for marker in [
    "phase18.telemetry_store_retention_operation.v1",
    "non_canonical_local_telemetry_store_retention_operation",
    "telemetry_store_retention_records_loaded",
    "telemetry_store_retention_raw_purge_candidates_built",
    "telemetry_store_retention_tombstones_built",
    "telemetry_store_retention_local_store_mutated",
    "live_retention_job_execution_log",
    "production_backup_before_retention_delete",
    "computePhase18TelemetryStoreRetentionOperationReportHash",
    "reportHash",
]:
    assert marker in store_retention_operation, f"telemetry store retention operation CLI missing marker {marker}"

retention_job_fixture = (ROOT / "content/telemetry-fixtures/phase18_retention_job_fixture_20260608.json").read_text(encoding="utf-8")
for marker in [
    "phase18.retention_job_fixture.v1",
    "LOCAL_TELEMETRY_RETENTION_JOB_FIXTURE_NOT_PRODUCTION_EXECUTION",
    "phase18-retention-raw-old",
    "expectedRawPurgeReportIds",
    "expectedExpiredGroupKeys",
]:
    assert marker in retention_job_fixture, f"telemetry retention job fixture missing marker {marker}"

screenshot_permission_cli = (ROOT / "telemetry/backend/phase18_screenshot_permission_cli_20260608.ts").read_text(encoding="utf-8")
for marker in [
    "phase18.screenshot_permission_report.v1",
    "non_canonical_local_screenshot_permission_evidence",
    "LOCAL_SCREENSHOT_PERMISSION_FIXTURE_NOT_PRODUCTION_CAPTURE",
    "screenshot_permission_explicit_consent_required",
    "screenshot_permission_no_live_capture",
    "screenshot_permission_no_raw_image_storage",
    "computePhase18ScreenshotAttachmentMetadataHash",
    "attachment_content_hash_mismatch",
    "real_platform_screenshot_permission_api_required_for_release",
    "computePhase18ScreenshotPermissionReportHash",
    "reportHash",
]:
    assert marker in screenshot_permission_cli, f"telemetry screenshot permission CLI missing marker {marker}"

screenshot_permission_fixture = (ROOT / "content/telemetry-fixtures/phase18_screenshot_permission_fixture_20260608.json").read_text(encoding="utf-8")
for marker in [
    "phase18.screenshot_permission_fixture.v1",
    "LOCAL_SCREENSHOT_PERMISSION_FIXTURE_NOT_PRODUCTION_CAPTURE",
    "screenshot-consented-redacted",
    "expectedAttachedCaseIds",
    "expectedRejectedCaseIds",
]:
    assert marker in screenshot_permission_fixture, f"telemetry screenshot permission fixture missing marker {marker}"

triage = (ROOT / "telemetry/backend/phase18_telemetry_privacy_triage_gate_20260525.ts").read_text(encoding="utf-8").lower()
for marker in [
    "crash_symbol_handling_configured",
    "retention_job_configured",
    "privacy_request_process_ready",
    "reporthash",
    "computephase18telemetryprivacytriagereporthash",
]:
    assert marker in triage, f"telemetry privacy triage missing marker {marker}"

crash_hook = (ROOT / "engine/telemetry-runtime/phase18_crash_hook_smoke_20260606.gd").read_text(encoding="utf-8")
for marker in [
    "phase18.godot_crash_hook_smoke.v1",
    "phase18.chunk_streaming_stress_telemetry.v1",
    "phase18.minimap_render_telemetry.v1",
    "phase18.visual_surface_telemetry.v1",
    "phase18.origin_renderer_telemetry.v1",
    "source_map_evidence_required",
    "symbol_artifact_required",
    "crash_hook_smoke_is_local_only",
    "local_chunk_streaming_stress_telemetry_not_deployed",
    "local_minimap_render_telemetry_not_deployed",
    "local_visual_surface_telemetry_not_deployed",
    "local_origin_renderer_telemetry_not_deployed",
    "chunk_streaming_stress_telemetry_is_local_diagnostic_only",
    "minimap_render_telemetry_is_local_diagnostic_only",
    "visual_surface_telemetry_is_local_diagnostic_only",
    "origin_renderer_telemetry_is_local_diagnostic_only",
    "origin_tutorial_progress_is_preview_not_canonical_state",
    "source_minimap_render_hash",
    "source_visual_surface_hash",
    "source_origin_start_renderer_hash",
    "phase14_visual_surface_is_presentation_evidence_not_final_art",
    "can_approve_final_art",
    "can_reveal_hidden_content",
    "can_apply_origin_completion",
    "production_telemetry_upload_requires_deployed_privacy_approval",
]:
    assert marker in crash_hook, f"telemetry crash hook smoke missing marker {marker}"

crash_symbol_evidence = (ROOT / "telemetry/backend/phase18_crash_symbol_evidence_cli_20260606.ts").read_text(encoding="utf-8")
for marker in [
    "phase18.crash_symbol_evidence.v1",
    "non_canonical_crash_symbol_evidence_validator",
    "source_map_missing",
    "symbol_artifact_missing",
    "symbol_artifact_hash_mismatch",
    "source_map_metadata_hash_mismatch",
    "computePhase18CrashSymbolSourceMapBundleHash",
    "source_map_bundle_hash_mismatch",
    "validatePhase18TelemetryContextManifestHashes",
    "telemetry_context_manifest_hashes_verified",
    "telemetry_report_context_hash",
    "production_symbol_upload_service_required",
]:
    assert marker in crash_symbol_evidence, f"telemetry crash symbol evidence missing marker {marker}"

release_artifact_symbol_evidence = (
    ROOT / "telemetry/backend/phase18_release_artifact_symbol_evidence_cli_20260620.ts"
).read_text(encoding="utf-8")
for marker in [
    "phase18.release_artifact_symbol_evidence.v1",
    "non_canonical_release_artifact_symbol_evidence_builder",
    "computePhase21GodotExportExecutionReportHash",
    "godot_export_report_hash_mismatch",
    "release_artifact_hash_bound",
    "generated_crash_symbol_evidence_validated",
    "production_symbol_upload_service_required",
    "platform_signed_release_artifacts_remain_external",
]:
    assert marker in release_artifact_symbol_evidence, (
        f"telemetry release artifact symbol evidence missing marker {marker}"
    )

crash_family_matrix = (ROOT / "content/telemetry-fixtures/phase18_crash_family_matrix_20260606.json").read_text(encoding="utf-8")
for marker in [
    "phase18.crash_family_matrix.v1",
    "LOCAL_CRASH_FAMILY_MATRIX_NOT_DEPLOYED_TELEMETRY",
    "runtime_origin_bootstrap_null_guard",
    "rendering_minimap_cell_overflow",
    "networking_reconnect_desync_fault",
    "content_mod_asset_reference_fault",
    "privacy_redacted_stack_marker_allowed",
    "unsafe_unredacted_secret_rejected",
    "clientCanUploadProductionTelemetry",
]:
    assert marker in crash_family_matrix, f"telemetry crash family matrix missing marker {marker}"

crash_family_tool = (ROOT / "telemetry/backend/phase18_crash_family_matrix_cli_20260606.ts").read_text(encoding="utf-8")
for marker in [
    "phase18.crash_family_matrix_check.v1",
    "non_canonical_crash_family_matrix_validator",
    "matrix_missing_required_crash_families",
    "matrix_missing_required_platforms",
    "matrix_missing_unsafe_telemetry_rejection_case",
    "policy_allows_client_production_upload",
    "runtime_hook_snapshot_coverage_present",
    "symbol_source_map_targets_present",
    "computePhase18CrashFamilyCaseHash",
    "computePhase18CrashFamilySourceMapHash",
    "computePhase18CrashFamilySymbolArtifactHash",
    "computePhase18CrashFamilyBundleHash",
    "validatePhase18TelemetryContextManifestHashes",
    "telemetry_context_manifest_hashes_verified",
    "case_fixture_hash_mismatch",
    "source_map_hash_mismatch",
    "symbol_artifact_hash_mismatch",
    "bundle_hash_mismatch",
]:
    assert marker in crash_family_tool, f"telemetry crash family validator missing marker {marker}"

privacy_request = (ROOT / "telemetry/backend/phase18_privacy_request_cli_20260606.ts").read_text(encoding="utf-8")
for marker in [
    "phase18.privacy_request_report.v1",
    "non_canonical_privacy_request_operator_fixture",
    "privacy_request_subject_reports_missing",
    "validatePhase18TelemetryContextManifestHashes",
    "privacy_request_telemetry_context_manifest_hashes_verified",
    "privacy_request_report_context_hash",
    "production_telemetry_store_required_for_live_deletion_or_export",
    "legal_privacy_approval_required_for_production_processing",
    "computePhase18PrivacyRequestReportHash",
    "reportHash",
]:
    assert marker in privacy_request, f"telemetry privacy request CLI missing marker {marker}"

privacy_operation = (ROOT / "telemetry/backend/phase18_privacy_request_operation_cli_20260608.ts").read_text(encoding="utf-8")
for marker in [
    "phase18.privacy_request_operation_report.v1",
    "non_canonical_local_privacy_request_operation",
    "productionTelemetryAuthority: false",
    "privacy_request_export_entries_built",
    "privacy_request_deletion_tombstones_built",
    "privacy_request_operation_policy_allows_live_deletion",
    "live_deletion_or_export_transaction_log",
    "production_telemetry_store_required_for_live_deletion_or_export",
    "computePhase18PrivacyRequestOperationReportHash",
    "reportHash",
]:
    assert marker in privacy_operation, f"telemetry privacy request operation missing marker {marker}"

restore_fixture = (ROOT / "content/telemetry-fixtures/phase18_telemetry_restore_fixture_20260607.json").read_text(encoding="utf-8")
for marker in [
    "phase18.telemetry_restore_fixture.v1",
    "LOCAL_TELEMETRY_RESTORE_FIXTURE_NOT_PRODUCTION_RESTORE",
    "performsProductionRestore",
    "privacy-export-restore-20260607-001",
    "phase18-restore-report-a",
]:
    assert marker in restore_fixture, f"telemetry restore fixture missing marker {marker}"

restore_drill = (ROOT / "telemetry/backend/phase18_telemetry_restore_drill_cli_20260607.ts").read_text(encoding="utf-8")
for marker in [
    "phase18.telemetry_restore_drill_report.v1",
    "non_canonical_telemetry_restore_drill",
    "telemetry_restore_records_accepted",
    "telemetry_restore_privacy_queue_rebuilt",
    "validatePhase18TelemetryContextManifestHashes",
    "telemetry_restore_context_manifest_hashes_verified",
    "telemetry_restore_record_context_hash",
    "telemetry_restore_sensitive_marker_detected",
    "production_telemetry_store_required_for_live_restore",
    "computePhase18TelemetryRestoreDrillReportHash",
    "reportHash",
]:
    assert marker in restore_drill, f"telemetry restore drill missing marker {marker}"

store_restore_drill = (ROOT / "telemetry/backend/phase18_telemetry_store_restore_drill_cli_20260619.ts").read_text(encoding="utf-8")
for marker in [
    "phase18.telemetry_store_restore_drill.v1",
    "non_canonical_local_telemetry_store_restore_drill",
    "productionTelemetryAuthority: false",
    "parsePhase18TelemetryIngestStoreRecords",
    "telemetry_store_restore_backup_record_hashes_verified",
    "telemetry_store_restore_context_manifest_hashes_verified",
    "telemetry_store_restore_written_to_isolated_path",
    "telemetry_store_restore_hash_matches_backup",
    "telemetry_store_restore_paths_must_be_distinct",
    "production_backup_artifact_and_restore_target",
    "computePhase18TelemetryStoreRestoreDrillReportHash",
    "reportHash",
]:
    assert marker in store_restore_drill, f"telemetry store restore drill missing marker {marker}"

print("Phase 18 validation passed: 13 check groups passed.")
