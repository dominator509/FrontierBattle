#!/usr/bin/env python3
from pathlib import Path
import json
from schema_validation_utils import assert_matches_schema

ROOT = Path(__file__).resolve().parents[1]
DATE = "20260521"
required = [
    f"PHASE_17_ROADMAP_PHASE17_{DATE}.md",
    f"PHASE_17_SOURCE_REVIEW_LOG_PHASE17_{DATE}.md",
    f"EDITOR_AND_MODDING_SPEC_PHASE17_{DATE}.md",
    f"ASSET_PIPELINE_PHASE17_{DATE}.md",
    f"DATA_SCHEMA_PHASE17_{DATE}.md",
    f"ROADMAP_STATUS_PHASE17_{DATE}.md",
    f"CHANGELOG_PHASE17_{DATE}.md",
    f"DECISIONS_PHASE17_{DATE}.md",
    f"GAPS_FOR_CODEX_PHASE17_{DATE}.md",
    f"BUILD_ROADMAP_PHASE17_{DATE}.md",
    f"tools/content-validator/phase17_asset_reference_validator_{DATE}.ts",
    f"tools/content-validator/phase17_content_validation_pipeline_{DATE}.ts",
    "tools/content-validator/phase17_creator_content_cli_20260606.ts",
    "tools/proposal-builder/phase17_creator_governance_handoff_cli_20260608.ts",
    "tools/proposal-builder/phase17_creator_manifest_sign_cli_20260608.ts",
    "tools/proposal-builder/phase17_creator_operator_pipeline_cli_20260608.ts",
    "tools/proposal-builder/phase17_creator_submission_bundle_cli_20260608.ts",
    f"tools/proposal-builder/phase17_content_packager_{DATE}.ts",
    f"tools/proposal-builder/phase17_governance_submission_adapter_{DATE}.ts",
    "tools/editor/phase17_asset_import_transcode_cli_20260608.ts",
    "tools/editor/phase17_creator_asset_cas_cli_20260608.ts",
    "tools/editor/phase17_editor_fixture_library_20260606.ts",
    f"content/schemas/editor_content_pack_phase17_{DATE}.schema.json",
    f"content/schemas/content_validation_report_phase17_{DATE}.schema.json",
    f"content/mod-fixtures/dev_editor_content_pack_phase17_{DATE}.json",
    f"content/mod-fixtures/dev_content_validation_report_phase17_{DATE}.json",
    "content/mod-fixtures/phase17_asset_import_fixture_20260608.json",
    "content/mod-fixtures/phase17_editor_fixture_library_20260606.json",
]
runtime = [
    "engine/mod-runtime/phase17_content_pack_registry_20260521.gd",
    "engine/mod-runtime/phase17_local_mod_loader_20260521.gd",
]
editor = [
    "tools/editor/phase17_editor_project_model_20260521.ts",
    "tools/editor/phase17_item_editor_model_20260521.ts",
    "tools/editor/phase17_map_editor_model_20260521.ts",
    "tools/editor/phase17_quest_dialogue_editor_model_20260521.ts",
]
missing = [p for p in required + runtime + editor if not (ROOT / p).exists()]
assert not missing, f"Missing Phase 17 artifacts: {missing}"

for rel in [f"ROADMAP_STATUS_PHASE17_{DATE}.md", f"BUILD_ROADMAP_PHASE17_{DATE}.md", f"GAPS_FOR_CODEX_PHASE17_{DATE}.md"]:
    text = (ROOT / rel).read_text(encoding="utf-8")
    assert "Phase 17 is complete" in text or "Phase 17 complete" in text, f"{rel} missing Phase 17 complete"
    assert "Phase 18" in text, f"{rel} missing Phase 18 next"
    for stale in ["Phase 16 is next", "Phase 17 is next", "blockchain stack not selected"]:
        assert stale.lower() not in text.lower(), f"{rel} contains stale phrase: {stale}"

spec = (ROOT / f"EDITOR_AND_MODDING_SPEC_PHASE17_{DATE}.md").read_text(encoding="utf-8")
for phrase in ["Easy creation. Hard canonization.", "LOCAL / NON-CANONICAL CONTENT", "mint official NFTs", "bypass warnings", "governance approval"]:
    assert phrase in spec, f"editor/modding spec missing {phrase}"

validator = (ROOT / f"tools/content-validator/phase17_content_validation_pipeline_{DATE}.ts").read_text(encoding="utf-8")
assert "validateCanonBoundary" in validator and "declaresNoCanonicalEffect" in validator
asset_reference_validator = (ROOT / f"tools/content-validator/phase17_asset_reference_validator_{DATE}.ts").read_text(encoding="utf-8")
for phrase in [
    "SHA256_CONTENT_HASH_PATTERN",
    "assetReferenceHasValidContentHash",
    "sha256:[a-f0-9]{64}",
    "asset.assetId.trim()",
]:
    assert phrase in asset_reference_validator, f"asset reference validator missing strict hash term {phrase}"
creator_cli = (ROOT / "tools/content-validator/phase17_creator_content_cli_20260606.ts").read_text(encoding="utf-8")
for phrase in [
    "phase17.creator_content_cli.v1",
    "Ajv",
    "content_pack_json_schema_valid",
    "validation_report_json_schema_valid",
    "creator_content_cli_is_non_canonical_preview",
    "buildSubmissionDraft",
    "canonicalAuthority: false",
    "settlementAuthority: false",
    "activationAuthority: false",
]:
    assert phrase in creator_cli, f"creator content CLI missing {phrase}"
creator_handoff_cli = (ROOT / "tools/proposal-builder/phase17_creator_governance_handoff_cli_20260608.ts").read_text(encoding="utf-8")
for phrase in [
    "phase17.creator_governance_handoff.v1",
    "computePhase17CreatorGovernanceHandoffReportHash",
    "reportHash",
    "non_canonical_creator_governance_submission_handoff",
    "ready_for_operator_review",
    "creator_report_not_ready_for_proposal_review",
    "creator_report_claims_canonical_authority",
    "creator_report_claims_activation_authority",
    "creator_governance_handoff_is_local_review_not_live_governance_submission",
    "phase13_governance_submission_requires_external_execution",
    "phase13_governance_transaction_submission_required",
    "on_chain_activation_and_indexer_confirmation_required",
    "marketplace_revenue_and_live_activation_remain_external",
    "canonicalAuthority: false",
    "settlementAuthority: false",
    "activationAuthority: false",
]:
    assert phrase in creator_handoff_cli, f"creator governance handoff CLI missing {phrase}"
creator_manifest_sign_cli = (ROOT / "tools/proposal-builder/phase17_creator_manifest_sign_cli_20260608.ts").read_text(encoding="utf-8")
for phrase in [
    "phase17.creator_manifest_sign_cli.v1",
    "computePhase17CreatorManifestSignReportHash",
    "reportHash",
    "phase17.creator_manifest_signature.v1",
    "non_canonical_creator_manifest_signer",
    "non_canonical_creator_manifest_signature_rehearsal",
    "phase17_creator_governance_handoff_hash",
    "creator_manifest_signature_verified",
    "creator_manifest_signature_file_written",
    "creator_manifest_signature_is_local_rehearsal_not_canon_activation",
    "production_creator_signing_keys_must_use_managed_external_custody",
    "creator_content_activation_requires_governance_transaction_and_on_chain_confirmation",
    "creator_governance_handoff_not_ready",
    "private_key_loaded_from_external_path",
    "public_key_loaded_from_external_path",
    "canonicalAuthority: false",
    "settlementAuthority: false",
    "activationAuthority: false",
]:
    assert phrase in creator_manifest_sign_cli, f"creator manifest signing CLI missing {phrase}"
asset_import_fixture = (ROOT / "content/mod-fixtures/phase17_asset_import_fixture_20260608.json").read_text(encoding="utf-8")
for phrase in [
    "phase17.asset_import_transcode_fixture.v1",
    "LOCAL_CREATOR_ASSET_IMPORT_NOT_CANONICAL",
    "cleanRoomRequired",
    "licenseRequired",
    "executableContentAllowed",
    "svg_safe_normalized",
    "json_stable_canonical",
    "text_utf8_normalized",
]:
    assert phrase in asset_import_fixture, f"creator asset import fixture missing {phrase}"
asset_import_cli = (ROOT / "tools/editor/phase17_asset_import_transcode_cli_20260608.ts").read_text(encoding="utf-8")
for phrase in [
    "phase17.asset_import_transcode_report.v1",
    "non_canonical_creator_asset_import_transcode",
    "phase17_creator_asset_import_transcodes_verified",
    "phase17_creator_asset_import_hashes_bound",
    "phase17_creator_asset_import_clean_room_metadata_checked",
    "phase17_creator_asset_import_preserves_non_canonical_boundary",
    "asset_svg_executable_payload_rejected",
    "asset_import_production_upload_authority_claimed",
    "durable_content_addressed_storage_upload_required",
    "governance_activation_transaction_required",
    "canonicalAuthority: false",
    "settlementAuthority: false",
    "activationAuthority: false",
]:
    assert phrase in asset_import_cli, f"creator asset import CLI missing {phrase}"
asset_cas_cli = (ROOT / "tools/editor/phase17_creator_asset_cas_cli_20260608.ts").read_text(encoding="utf-8")
for phrase in [
    "phase17.creator_asset_cas_upload.v1",
    "non_canonical_creator_asset_local_cas_rehearsal",
    "creator_asset_cas_uploaded",
    "creator_asset_cas_fetch_hash_verified",
    "creator_asset_cas_upload_fetch_verified",
    "creator_asset_cas_preserves_non_canonical_boundary",
    "creator_asset_cas_manifest_hash_bound",
    "creator_asset_cas_production_upload_remains_external",
    "source_asset_import_report_not_passed",
    "local_cas_directory_missing",
    "production_content_addressed_storage_gateway_required",
    "durable_storage_upload_required",
    "cdn_or_mirror_integrity_required",
    "governance_activation_transaction_required",
    "on_chain_manifest_approval_required",
    "canonicalAuthority: false",
    "settlementAuthority: false",
    "activationAuthority: false",
    "productionStorageAuthority: false",
]:
    assert phrase in asset_cas_cli, f"creator asset CAS CLI missing {phrase}"
creator_submission_bundle_cli = (ROOT / "tools/proposal-builder/phase17_creator_submission_bundle_cli_20260608.ts").read_text(encoding="utf-8")
for phrase in [
    "phase17.creator_submission_bundle.v1",
    "non_canonical_creator_portal_submission_bundle",
    "ready_for_operator_review",
    "creator_submission_content_report_bound",
    "creator_submission_asset_import_report_bound",
    "creator_submission_governance_handoff_bound",
    "creator_submission_preserves_non_canonical_boundary",
    "creator_submission_marketplace_live_publishing_external",
    "computePhase17CreatorSubmissionBundleReportHash",
    "reportHash",
    "creator_content_report_not_ready",
    "creator_asset_import_report_not_passed",
    "creator_governance_handoff_not_ready",
    "production_creator_identity_provider_required",
    "moderation_legal_ip_review_required",
    "durable_content_addressed_storage_upload_required",
    "phase13_governance_transaction_submission_required",
    "on_chain_activation_and_indexer_confirmation_required",
    "marketplace_revenue_and_live_publishing_remain_external",
    "canonicalAuthority: false",
    "settlementAuthority: false",
    "activationAuthority: false",
    "marketplaceAuthority: false",
]:
    assert phrase in creator_submission_bundle_cli, f"creator submission bundle CLI missing {phrase}"
creator_operator_pipeline_cli = (ROOT / "tools/proposal-builder/phase17_creator_operator_pipeline_cli_20260608.ts").read_text(encoding="utf-8")
for phrase in [
    "phase17.creator_operator_pipeline.v1",
    "non_canonical_creator_operator_pipeline",
    "ready_for_operator_review",
    "creator_operator_pipeline_submission_bundle_stage_executed",
    "creator_operator_pipeline_manifest_signature_stage_executed",
    "creator_operator_pipeline_ready_for_operator_review",
    "computePhase17CreatorOperatorPipelineReportHash",
    "computePhase17CreatorSubmissionBundleReportHash",
    "reportHash",
    "submissionBundleHash",
    "creatorManifestSignatureHash",
    "live_governance_transaction_submission_external",
    "production_creator_identity_provider_required",
    "creator_manifest_signature_requires_managed_external_key_custody",
    "canonicalAuthority: false",
    "settlementAuthority: false",
    "activationAuthority: false",
    "marketplaceAuthority: false",
]:
    assert phrase in creator_operator_pipeline_cli, f"creator operator pipeline CLI missing {phrase}"
editor_fixture_library = (ROOT / "content/mod-fixtures/phase17_editor_fixture_library_20260606.json").read_text(encoding="utf-8")
for phrase in [
    "phase17.editor_fixture_library.v1",
    "LOCAL_EDITOR_FIXTURE_LIBRARY_NOT_CANONICAL",
    "hostile_lootable_map_requires_warning",
    "dialogue_only_quest_no_reward_authority",
    "balanced_local_tool",
    "script_module_rejected",
    "authority_claim_rejected",
    "clientCanActivateCanon",
]:
    assert phrase in editor_fixture_library, f"editor fixture library missing {phrase}"
editor_fixture_library_json = json.loads(editor_fixture_library)
for project_fixture in editor_fixture_library_json.get("projectFixtures", []):
    assert "placeholder" not in project_fixture.get("creatorId", "").lower(), "editor fixture library retains placeholder creatorId"
    assert project_fixture.get("creatorId") == "dev_creator_identity_local_phase17_20260521"
editor_fixture_tool = (ROOT / "tools/editor/phase17_editor_fixture_library_20260606.ts").read_text(encoding="utf-8")
for phrase in [
    "phase17.editor_fixture_library_check.v1",
    "non_canonical_editor_fixture_library_validator",
    "library_missing_required_editor_surfaces",
    "policy_does_not_reject_executable_scripts",
    "policy_allows_client_canon_activation",
    "map_risk_warning_positive_case_present",
    "quest_reward_authority_boundary_preserved",
    "item_balance_shape_cases_passed",
    "computePhase17BlockedModuleContentHash",
    "computePhase17EditorFixtureHash",
    "project_fixture_hash_mismatch",
    "editor_fixture_content_hash_mismatch",
    "editor_fixture_hash_mismatch",
    "editor_fixture_executable_script_forbidden",
    "editor_fixture_claims_canonical_authority",
]:
    assert phrase in editor_fixture_tool, f"editor fixture validator missing {phrase}"
content_validator = (ROOT / f"tools/content-validator/phase17_content_validation_pipeline_{DATE}.ts").read_text(encoding="utf-8")
for phrase in [
    "computePhase17EditorContentPackContentHash",
    "computePhase17ContentModuleHash",
    "computePhase17AssetPackageHash",
    "computePhase17ContentValidationReportHash",
    "creator_content_module_hashes_verified",
    "creator_module_content_hash_mismatch",
    "creator_validation_report_content_hash_mismatch",
    "creator_validation_report_asset_hash_mismatch",
    "creator_validation_report_hash_mismatch",
]:
    assert phrase in content_validator, f"creator content validator missing {phrase}"
packager = (ROOT / f"tools/proposal-builder/phase17_content_packager_{DATE}.ts").read_text(encoding="utf-8")
assert "sha256" in packager
pack_schema = json.loads((ROOT / f"content/schemas/editor_content_pack_phase17_{DATE}.schema.json").read_text(encoding="utf-8"))
report_schema = json.loads((ROOT / f"content/schemas/content_validation_report_phase17_{DATE}.schema.json").read_text(encoding="utf-8"))
assert pack_schema["properties"]["declares_no_canonical_effect"]["const"] is True
for status in ["draft", "local", "submitted", "active", "deprecated"]:
    assert status in pack_schema["properties"]["canon_status"]["enum"], f"content-pack schema missing status {status}"
assert report_schema["properties"]["canonical_activation_allowed"]["const"] is False
pack_fixture = json.loads((ROOT / f"content/mod-fixtures/dev_editor_content_pack_phase17_{DATE}.json").read_text(encoding="utf-8"))
report_fixture = json.loads((ROOT / f"content/mod-fixtures/dev_content_validation_report_phase17_{DATE}.json").read_text(encoding="utf-8"))
assert_matches_schema(pack_fixture, pack_schema, "Phase 17 editor content pack fixture")
assert_matches_schema(report_fixture, report_schema, "Phase 17 content validation report fixture")
assert pack_fixture["canon_status"] == "local"
assert pack_fixture["declares_no_canonical_effect"] is True
assert any("NON-CANONICAL" in warning for warning in pack_fixture["warnings"])
assert report_fixture["canonical_activation_allowed"] is False
assert "placeholder" not in pack_fixture["creator_id"].lower(), "Phase 17 editor content pack fixture retains placeholder creator_id"
assert pack_fixture["creator_id"] == "dev_creator_identity_local_phase17_20260521"
for placeholder_hash in [
    "sha256:" + "7" * 64,
    "sha256:" + "8" * 64,
    "sha256:" + "9" * 64,
    "sha256:" + "a" * 64,
    "sha256:" + "b" * 64,
    "sha256:" + "c" * 64,
    "sha256:" + "d" * 64,
]:
    assert placeholder_hash not in json.dumps(pack_fixture), f"content pack retains placeholder hash {placeholder_hash}"
    assert placeholder_hash not in json.dumps(report_fixture), f"validation report retains placeholder hash {placeholder_hash}"
loader = (ROOT / "engine/mod-runtime" / f"phase17_local_mod_loader_{DATE}.gd").read_text(encoding="utf-8")
for phrase in [
    "LOCAL / NON-CANONICAL CONTENT",
    "no official XP",
    "ownership",
    "governance",
    "_is_strict_sha256",
    'ch >= "a" and ch <= "f"',
    "local_pack_manifest_hash_invalid",
    "module_content_hash_invalid",
]:
    assert phrase in loader, f"local mod loader missing warning phrase: {phrase}"
creator_view = (ROOT / "apps/godot-client/project/src/editor/phase17_creator_proposal_view_20260527.gd").read_text(encoding="utf-8")
for placeholder_hash in [
    "sha256:" + "7" * 64,
    "sha256:" + "8" * 64,
    "sha256:" + "9" * 64,
    "sha256:" + "a" * 64,
    "sha256:" + "b" * 64,
    "sha256:" + "c" * 64,
    "sha256:" + "d" * 64,
]:
    assert placeholder_hash not in creator_view, f"creator proposal view retains placeholder hash {placeholder_hash}"
for phrase in [
    "phase17.editor_authoring_workflow.v1",
    "CLIENT_EDITOR_AUTHORING_WORKFLOW_NOT_CANONICAL",
    "start_authoring_project",
    "add_authoring_module",
    "mark_authoring_submitted",
    "authoring_module_forbidden_key",
    "creator_code_execution_allowed",
    "governance_transaction_submission_allowed",
    "authoring_workflow_hash",
    "_is_strict_sha256",
    'ch >= "a" and ch <= "f"',
    "creator_manifest_hash_invalid",
    "creator_asset_manifest_hash_invalid",
    "creator_module_shape_invalid",
]:
    assert phrase in creator_view, f"creator proposal view missing authoring workflow marker: {phrase}"
assert 'pack.get("manifest_hash", "")).begins_with("sha256:")' not in loader, "local mod loader still uses prefix-only manifest hash validation"
assert 'pack.get("asset_manifest_hash", "")).begins_with("sha256:")' not in loader, "local mod loader still uses prefix-only asset manifest hash validation"
assert 'module.get("content_hash", "")).begins_with("sha256:")' not in loader, "local mod loader still uses prefix-only module content hash validation"
assert 'content_hash", "")).begins_with("sha256:")' not in creator_view, "creator proposal view still uses prefix-only module hash validation"

print("Phase 17 validation passed: 15 check groups passed.")
