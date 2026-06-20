#!/usr/bin/env python3
from pathlib import Path
import re, json
ROOT = Path(__file__).resolve().parents[1]
required = [
    'PHASE_21_ROADMAP_PHASE21_20260521.md',
    'PHASE_21_SOURCE_REVIEW_LOG_PHASE21_20260521.md',
    'CODEX_HANDOFF_PROMPT_PHASE21_20260521.md',
    'CODEX_IMPLEMENTATION_BACKLOG_PHASE21_20260521.md',
    'FINAL_PROJECT_STATUS_PHASE21_20260521.md',
    'SOURCE_OF_TRUTH_INDEX_PHASE21_20260521.md',
    'ROADMAP_STATUS_PHASE21_20260521.md',
    'CHANGELOG_PHASE21_20260521.md',
    'DECISIONS_PHASE21_20260521.md',
    'GAPS_FOR_CODEX_PHASE21_20260521.md',
    'BUILD_ROADMAP_PHASE21_20260521.md',
    'PHASE_21_VALIDATION_REPORT_PHASE21_20260521.md',
    'content/localization/phase21_repo_en_US_catalog_20260606.json',
    'content/localization/phase21_repo_es_ES_catalog_20260606.json',
    'content/localization/phase21_repo_fr_FR_catalog_20260606.json',
    'content/localization/phase21_repo_locale_bundle_20260606.json',
    'apps/godot-client/project/assets/canon/dev_seed_manifest_phase06.json',
    'apps/godot-client/project/assets/canon/dev_seed_universe_package.json',
    'tools/localization/phase21_repo_localization_catalog_20260606.ts',
    'tools/localization/phase21_repo_locale_bundle_20260606.ts',
    'apps/godot-client/project/src/runtime/Phase21RepoLocalization.gd',
    'content/accessibility-fixtures/phase21_device_accessibility_matrix_20260606.json',
    'tools/accessibility/phase21_device_accessibility_matrix_20260606.ts',
    'engine/gui-runtime/phase09_platform_capability_detector_20260521.gd',
    'production-evidence/phase21/phase21_external_evidence_operator_checklist_20260606.json',
    'tools/production-evidence/phase21_external_evidence_operator_checklist_20260606.ts',
    'tools/production-evidence/phase21_production_evidence_cli_20260620.ts',
    'tools/release/phase21_godot_web_browser_matrix_smoke_cli_20260620.ts',
    'content/combat-fixtures/phase10_encounter_archetype_matrix_20260606.json',
    'tools/combat/phase10_encounter_archetype_matrix_20260606.ts',
    'content/combat-fixtures/phase10_combat_balance_matrix_20260607.json',
    'tools/combat/phase10_combat_balance_matrix_20260607.ts',
    'content/combat-fixtures/phase10_death_workflow_matrix_20260608.json',
    'tools/combat/phase10_death_workflow_matrix_20260608.ts',
    'content/gameplay-fixtures/phase21_gameplay_breadth_matrix_20260606.json',
    'tools/gameplay/phase21_gameplay_breadth_matrix_20260606.ts',
    'content/gameplay-fixtures/phase21_playtest_balance_matrix_20260606.json',
    'tools/gameplay/phase21_playtest_balance_matrix_20260606.ts',
    'tools/gameplay/phase21_origin_start_tutorial_validator_20260608.ts',
    'content/rpg-fixtures/phase11_progression_edge_matrix_20260606.json',
    'tools/rpg/phase11_progression_edge_matrix_20260606.ts',
    'content/rpg-fixtures/phase11_rpg_balance_matrix_20260608.json',
    'tools/rpg/phase11_rpg_balance_matrix_20260608.ts',
    'content/rpg-fixtures/phase11_economy_title_settlement_matrix_20260608.json',
    'tools/rpg/phase11_economy_title_settlement_matrix_20260608.ts',
    'tools/rpg/phase11_economy_operation_handoff_cli_20260608.ts',
    'content/rpg-fixtures/phase11_pvp_anti_farm_xp_matrix_20260608.json',
    'tools/rpg/phase11_pvp_anti_farm_xp_matrix_20260608.ts',
    'content/rpg-fixtures/phase11_species_readiness_manifest_20260608.json',
    'tools/rpg/phase11_species_readiness_manifest_20260608.ts',
    'content/world-fixtures/phase21_world_streaming_stress_matrix_20260606.json',
    'tools/world/phase21_world_streaming_stress_matrix_20260606.ts',
    'engine/world-runtime/phase12_chunk_streamer_20260521.gd',
    'content/world-fixtures/phase12_region_content_breadth_matrix_20260606.json',
    'tools/world/phase12_region_content_breadth_matrix_20260606.ts',
    'content/world-fixtures/phase12_procedural_preview_plan_20260608.json',
    'tools/world/phase12_procedural_preview_generator_20260608.ts',
    'engine/world-runtime/phase12_procedural_generation_hook_20260521.gd',
    'content/world-fixtures/phase12_content_addressed_asset_package_manifest_20260608.json',
    'tools/world/phase12_content_addressed_asset_fetcher_20260608.ts',
    'content/world-fixtures/phase12_coordinate_registry_hook_fixture_20260608.json',
    'tools/world/phase12_coordinate_registry_hook_validator_20260608.ts',
    'tools/world/phase12_title_location_handoff_package_20260608.ts',
    'content/world-fixtures/phase12_region_proposal_indexer_fixture_20260608.json',
    'indexer/world-indexer/phase12_world_region_proposal_indexer_20260608.ts',
    'tools/visual/phase14_visual_asset_pack_fetch_cli_20260606.ts',
    'apps/godot-client/project/src/visual/phase14_production_ui_surfaces_20260606.gd',
    'tools/content-validator/phase17_creator_content_cli_20260606.ts',
    'tools/proposal-builder/phase17_creator_governance_handoff_cli_20260608.ts',
    'tools/proposal-builder/phase17_creator_manifest_sign_cli_20260608.ts',
    'tools/proposal-builder/phase17_creator_operator_pipeline_cli_20260608.ts',
    'tools/proposal-builder/phase17_creator_submission_bundle_cli_20260608.ts',
    'content/mod-fixtures/phase17_asset_import_fixture_20260608.json',
    'tools/editor/phase17_asset_import_transcode_cli_20260608.ts',
    'tools/editor/phase17_creator_asset_cas_cli_20260608.ts',
    'content/mod-fixtures/phase17_editor_fixture_library_20260606.json',
    'tools/editor/phase17_editor_fixture_library_20260606.ts',
    'tools/proposal-builder/phase13_governance_proposal_cli_20260606.ts',
    'tools/proposal-builder/phase13_governance_proposal_custody_cli_20260606.ts',
    'indexer/persistence/phase13_postgres_governance_writer_20260608.ts',
    'tools/indexer/phase13_governance_persist_cli_20260608.ts',
    'indexer/api/phase13_governance_sync_endpoint_20260608.ts',
    'indexer/governance-indexer/phase13_governance_event_indexer_20260521.ts',
    'engine/governance-runtime/phase13_governance_status_model_20260521.gd',
    'content/governance-fixtures/phase13_governance_proposal_breadth_matrix_20260606.json',
    'tools/proposal-builder/phase13_governance_proposal_breadth_matrix_20260606.ts',
    'content/governance-fixtures/phase13_governance_policy_matrix_20260607.json',
    'tools/proposal-builder/phase13_governance_policy_matrix_20260607.ts',
    'engine/telemetry-runtime/phase18_crash_hook_smoke_20260606.gd',
    'telemetry/backend/phase18_admin_dashboard_cli_20260608.ts',
    'telemetry/backend/phase18_crash_symbol_evidence_cli_20260606.ts',
    'telemetry/backend/phase18_crash_family_matrix_cli_20260606.ts',
    'telemetry/backend/phase18_telemetry_ingest_store_cli_20260619.ts',
    'telemetry/backend/phase18_telemetry_store_admin_dashboard_cli_20260619.ts',
    'telemetry/backend/phase18_telemetry_store_privacy_operation_cli_20260619.ts',
    'telemetry/backend/phase18_telemetry_store_retention_operation_cli_20260619.ts',
    'telemetry/backend/phase18_telemetry_store_restore_drill_cli_20260619.ts',
    'telemetry/backend/phase18_privacy_request_cli_20260606.ts',
    'telemetry/backend/phase18_privacy_request_operation_cli_20260608.ts',
    'telemetry/backend/phase18_retention_job_cli_20260608.ts',
    'telemetry/backend/phase18_screenshot_permission_cli_20260608.ts',
    'telemetry/backend/phase18_telemetry_restore_drill_cli_20260607.ts',
    'content/telemetry-fixtures/phase18_crash_symbol_evidence_20260606.json',
    'content/telemetry-fixtures/phase18_crash_family_matrix_20260606.json',
    'content/telemetry-fixtures/phase18_admin_dashboard_fixture_20260608.json',
    'content/telemetry-fixtures/phase18_privacy_request_fixture_20260606.json',
    'content/telemetry-fixtures/phase18_retention_job_fixture_20260608.json',
    'content/telemetry-fixtures/phase18_screenshot_permission_fixture_20260608.json',
    'content/telemetry-fixtures/phase18_telemetry_restore_fixture_20260607.json',
    'content/network-fixtures/phase15_transport_simulation_matrix_20260606.json',
    'networking/transport/phase15_transport_simulation_harness_20260606.ts',
    'networking/transport/phase15_transport_replay_storage_handoff_cli_20260608.ts',
    'content/network-fixtures/phase15_wallet_auth_challenge_20260608.json',
    'networking/auth/phase15_wallet_auth_challenge_cli_20260608.ts',
    'networking/matchmaking/phase15_matchmaking_service_20260521.ts',
    'networking/matchmaking/phase15_matchmaking_admission_cli_20260620.ts',
    'networking/relay/phase15_command_relay_transcript_cli_20260620.ts',
    'networking/anti-cheat/phase15_relay_replay_enforcement_cli_20260620.ts',
    'engine/network-runtime/phase15_websocket_transport_adapter_20260608.gd',
    'apps/godot-client/project/src/exported_runtime/phase15_websocket_transport_adapter_20260608.gd',
    'content/network-fixtures/phase15_phase10_validator_replay_fixture_20260608.json',
    'networking/anti-cheat/phase15_phase10_validator_replay_harness_20260608.ts',
    'networking/hosting/phase16_host_discovery_handoff_cli_20260608.ts',
    'content/manifest-trust/phase21_manifest_trust_bundle_20260606.json',
    'tools/manifest-trust/phase21_manifest_trust_bundle_20260606.ts',
    'content/security-fixtures/phase19_local_security_evidence_package_20260606.json',
    'tools/security/phase19_local_security_evidence_package_20260606.ts',
    'tools/release/phase21_godot_web_export_evidence_bundle_cli_20260608.ts',
    'tools/release/phase21_godot_platform_export_evidence_bundle_cli_20260608.ts',
    'tools/indexer/phase21_indexer_compose_smoke_cli_20260604.ts',
    'tools/indexer/phase21_indexer_postgres_restore_drill_cli_20260531.ts',
    'tools/indexer/phase21_settlement_rebuild_from_chain_cli_20260604.ts',
    'tools/indexer/phase21_title_rebuild_from_chain_cli_20260604.ts',
    'tools/indexer/phase21_title_persist_cli_20260608.ts',
    'tools/settlement/phase21_settlement_persist_cli_20260531.ts',
    'tools/indexer/phase13_governance_rebuild_from_chain_cli_20260608.ts',
    'apps/godot-client/project/src/adapters/Phase21IndexerApiAdapter.gd',
    'apps/godot-client/project/src/adapters/Phase21IndexerHttpClient.gd',
    'apps/godot-client/project/src/runtime/Phase21CanonPackageMirrorLoader.gd',
    'tools/contracts/phase21_contract_deployment_evidence_audit_cli_20260607.ts',
    'tools/contracts/phase21_contract_access_control_review_cli_20260608.ts',
    'tools/schema/phase21_schema_fixture_matrix_20260608.ts',
]
for name in required:
    assert (ROOT / name).exists(), f'missing {name}'

prompt = (ROOT / 'CODEX_HANDOFF_PROMPT_PHASE21_20260521.md').read_text(encoding='utf-8')
required_phrases = [
    'Godot 4.x', 'GDScript-first', 'Base Sepolia', 'Base mainnet', 'Solidity', 'Foundry',
    'TypeScript', 'SMALL PATCH → LOCAL VALIDATION → SECURITY CHECK → REGRESSION CHECK → DOCUMENTATION UPDATE → COMMIT-READY OUTPUT',
    'Clean-room', 'Do not change the selected blockchain stack', 'expected failures',
    'mobile export', 'desktop export', 'web export', 'smart-contract', 'indexer',
    'governance', 'GUI manifest', 'telemetry', 'security audit', 'performance profiling', 'multiplayer'
]
for phrase in required_phrases:
    assert phrase.lower() in prompt.lower(), f'prompt missing phrase: {phrase}'

status = (ROOT / 'ROADMAP_STATUS_PHASE21_20260521.md').read_text(encoding='utf-8')
assert 'Phase 21 is complete' in status
assert 'No Phase 22 is defined' in status

stale_forbidden = [
    'Phase 20 is complete. Phase 21 is next.',
    'Phase 19 is complete. Phase 20 is next.',
    'blockchain stack not selected',
    'Phase 04 is next',
    'Phase 07 is next',
]
for name in required:
    text = (ROOT / name).read_text(encoding='utf-8').lower()
    for forbidden in stale_forbidden:
        assert forbidden.lower() not in text, f'stale phrase in {name}: {forbidden}'

gap_files = [
    'GAPS_FOR_CODEX.md',
    'GAPS_FOR_CODEX_PHASE07_CORRECTED_20260521.md',
    'GAPS_FOR_CODEX_PHASE08_20260521.md',
    'GAPS_FOR_CODEX_PHASE09_20260521.md',
    'GAPS_FOR_CODEX_PHASE10_20260521.md',
    'GAPS_FOR_CODEX_PHASE11_20260521.md',
    'GAPS_FOR_CODEX_PHASE12_20260521.md',
    'GAPS_FOR_CODEX_PHASE13_20260521.md',
    'GAPS_FOR_CODEX_PHASE14_20260521.md',
    'GAPS_FOR_CODEX_PHASE15_20260521.md',
    'GAPS_FOR_CODEX_PHASE16_20260521.md',
    'GAPS_FOR_CODEX_PHASE17_20260521.md',
    'GAPS_FOR_CODEX_PHASE18_20260521.md',
    'GAPS_FOR_CODEX_PHASE19_20260521.md',
    'GAPS_FOR_CODEX_PHASE20_20260521.md',
    'GAPS_FOR_CODEX_PHASE21_20260521.md',
]
for name in gap_files:
    path = ROOT / name
    assert path.exists(), f'missing gap reconciliation file: {name}'
    text = path.read_text(encoding='utf-8')
    assert '## Phase 21 Reconciliation - 2026-06-06' in text, f'missing Phase 21 reconciliation marker in {name}'
    lower_text = text.lower()
    for required_term in ['reconciliation status', 'filled locally', 'still internally fillable', 'external evidence required']:
        assert required_term in lower_text, f'missing reconciliation term in {name}: {required_term}'
    assert 'GAPS_FOR_CODEX_PHASE21_20260521.md' in text, f'{name} must point to the active Phase 21 backlog'

gap_reconciliation_validator = (ROOT / 'tools/gaps/phase21_gap_reconciliation_validator_20260613.ts').read_text(encoding='utf-8')
for term in [
    'phase21.gap_reconciliation_validation.v1',
    'non_canonical_gap_reconciliation_validator',
    'reportHash: string',
    'computePhase21GapReconciliationReportHash',
]:
    assert term in gap_reconciliation_validator, f'gap reconciliation validator missing self-hash term: {term}'

trinity_retrofit_validator = (ROOT / 'tools/retrofit/phase21_trinity_retrofit_validator_20260612.ts').read_text(encoding='utf-8')
for term in [
    'phase21.trinity_retrofit_validation.v1',
    'non_canonical_trinity_retrofit_overlay_validator',
    'reportHash: string',
    'computePhase21TrinityRetrofitValidationReportHash',
]:
    assert term in trinity_retrofit_validator, f'trinity retrofit validator missing self-hash term: {term}'

localization_catalog = (ROOT / 'content/localization/phase21_repo_en_US_catalog_20260606.json').read_text(encoding='utf-8')
for term in [
    'phase21.repo_localization_catalog.v1',
    'CLIENT_REPO_LOCALIZATION_CATALOG_NOT_CANONICAL',
    'phase09.gui.overlay.title',
    'phase10.combat.result',
    'phase11.rpg.title',
    'phase12.world.minimap',
    'phase14.visual.accessibility',
    'phase14.production_surface.minimap_legend.title',
    'phase14.production_surface.minimap_legend.tooltips',
    'phase14.production_surface.authority.preview_only',
    'phase17.creator.title',
    'phase21.gameplay_flow.title',
    'phase21.origin.halls.title',
]:
    assert term in localization_catalog, f'localization catalog missing term: {term}'

localization_tool = (ROOT / 'tools/localization/phase21_repo_localization_catalog_20260606.ts').read_text(encoding='utf-8')
for term in [
    'PHASE21_REQUIRED_LOCALIZATION_SURFACES',
    'phase21.repo_localization_catalog_check.v1',
    'phase14_production_surfaces',
    'phase14.production_surface.minimap_legend.title',
    'catalog_missing_required_keys',
    'catalog_empty_entries_present',
    'catalog_required_surfaces_covered',
    'computePhase21RepoLocalizationCatalogReportHash',
    'reportHash',
]:
    assert term in localization_tool, f'localization validator missing term: {term}'

locale_bundle = (ROOT / 'content/localization/phase21_repo_locale_bundle_20260606.json').read_text(encoding='utf-8')
for term in [
    'phase21.repo_locale_bundle.v1',
    'CLIENT_REPO_LOCALE_BUNDLE_NOT_CANONICAL',
    'en_US',
    'es_ES',
    'fr_FR',
    'clientCanSettleLocale',
    'content/localization/phase21_repo_es_ES_catalog_20260606.json',
    'content/localization/phase21_repo_fr_FR_catalog_20260606.json',
]:
    assert term in locale_bundle, f'locale bundle missing term: {term}'

locale_bundle_tool = (ROOT / 'tools/localization/phase21_repo_locale_bundle_20260606.ts').read_text(encoding='utf-8')
for term in [
    'phase21.repo_locale_bundle_check.v1',
    'non_canonical_repo_locale_bundle_validator',
    'bundle_missing_required_locales',
    'bundle_policy_allows_client_settlement',
    'locale_missing_required_keys',
    'locale_catalogs_validated',
    'computePhase21RepoLocaleBundleReportHash',
    'reportHash',
]:
    assert term in locale_bundle_tool, f'locale bundle validator missing term: {term}'

runtime_localization = (ROOT / 'apps/godot-client/project/src/runtime/Phase21RepoLocalization.gd').read_text(encoding='utf-8')
for term in [
    'phase21.repo_localization_runtime_lookup.v1',
    'CLIENT_REPO_LOCALIZATION_LOOKUP_NOT_CANONICAL',
    'phase21_repo_en_US_catalog_20260606.json',
    'fallback_to_key_enabled',
]:
    assert term in runtime_localization, f'runtime localization lookup missing term: {term}'

phase13_proposal_validator = (ROOT / 'tools/proposal-builder/phase13_proposal_validator_20260521.ts').read_text(encoding='utf-8')
assert 'const SHA256_PATTERN = /^sha256:[a-f0-9]{64}$/;' in phase13_proposal_validator, 'Phase 13 governance proposal validator must require lowercase SHA-256 evidence'
assert 'const SHA256_PATTERN = /^sha256:[a-fA-F0-9]{64}$/;' not in phase13_proposal_validator, 'Phase 13 governance proposal validator must not accept uppercase SHA-256 evidence'
for term in [
    'computePhase13GovernanceProposalContentPackageHash',
    'computePhase13GovernanceProposalManifestHash',
    'computePhase13GovernanceProposalValidationReportHash',
    'PACKAGE_HASH_MISMATCH',
    'MANIFEST_HASH_MISMATCH',
    'VALIDATION_REPORT_HASH_MISMATCH',
]:
    assert term in phase13_proposal_validator, f'Phase 13 governance proposal validator missing term: {term}'

phase13_proposal_fixture = (ROOT / 'content/governance-fixtures/dev_governance_proposal_phase13_20260521.json').read_text(encoding='utf-8')
for placeholder_hash in [
    'sha256:' + '1' * 64,
    'sha256:' + '2' * 64,
    'sha256:' + '3' * 64,
    'sha256:' + 'a' * 64,
    'sha256:' + 'b' * 64,
    'sha256:' + 'c' * 64,
    'sha256:' + 'd' * 64,
    'sha256:' + 'e' * 64,
    'sha256:' + 'f' * 64,
]:
    assert placeholder_hash not in phase13_proposal_fixture, f'Phase 13 proposal fixture retains placeholder hash {placeholder_hash}'

phase21_reviewed_dev_fixture_refs = [
    ('content/canon-packages/dev/dev_seed_universe_package.json', ['Original Phase 06 development canon package']),
    ('content/gui-manifests/dev_gui_manifest_phase09_20260521.json', [
        'cid://dev/native-icon-sync-phase09-20260521',
        'cid://dev/native-icon-danger-phase09-20260521',
        'cid://dev/native-icon-update-phase09-20260521',
    ]),
    ('content/world-fixtures/dev_expansion_proposal_phase12_20260521.json', ['dev_creator_wallet_local_phase12_20260521']),
    ('content/governance-fixtures/dev_governance_proposal_phase13_20260521.json', ['dev_reputation_local_review_ref_phase13_20260521']),
    ('content/hosting-fixtures/dev_host_node_manifest_phase16_20260521.json', [
        'dev_host_public_key_local_phase16_20260521',
        'dev_privacy_policy_local_phase16_20260521',
        'dev_moderation_contact_local_phase16_20260521',
    ]),
    ('content/mod-fixtures/dev_editor_content_pack_phase17_20260521.json', ['dev_creator_identity_local_phase17_20260521']),
    ('content/mod-fixtures/phase17_editor_fixture_library_20260606.json', ['dev_creator_identity_local_phase17_20260521']),
]
for rel, required_refs in phase21_reviewed_dev_fixture_refs:
    fixture_text = (ROOT / rel).read_text(encoding='utf-8')
    assert 'placeholder' not in fixture_text.lower(), f'{rel} retains placeholder fixture identity or asset ref'
    for required_ref in required_refs:
        assert required_ref in fixture_text, f'{rel} missing reviewed dev fixture ref: {required_ref}'

phase13_proposal_cli = (ROOT / 'tools/proposal-builder/phase13_governance_proposal_cli_20260606.ts').read_text(encoding='utf-8')
for term in [
    'phase13.governance_proposal_cli.v1',
    'non_canonical_governance_proposal_operator_cli',
    'computePhase13GovernanceProposalCliReportHash',
    'reportHash',
    'canonicalAuthority: false',
    'activationAuthority: false',
    '--package-out',
]:
    assert term in phase13_proposal_cli, f'Phase 13 governance proposal CLI missing term: {term}'

phase13_proposal_custody_cli = (ROOT / 'tools/proposal-builder/phase13_governance_proposal_custody_cli_20260606.ts').read_text(encoding='utf-8')
for term in [
    'phase13.governance_proposal_custody.v1',
    'non_canonical_governance_proposal_custody_rehearsal',
    'computePhase13GovernanceProposalCustodyReportHash',
    'reportHash',
    'phase13_governance_proposal_package_hash',
    'governance_proposal_signature_verified',
    'governance_proposal_cas_upload_fetch_verified',
    'governance_proposal_duplicate_index_updated',
    'duplicate_proposal_id_detected',
    'duplicate_package_hash_detected',
    'LOCAL_PROPOSAL_CAS_INDEX_NOT_PRODUCTION_DUPLICATE_ENGINE',
]:
    assert term in phase13_proposal_custody_cli, f'Phase 13 governance proposal custody CLI missing term: {term}'

phase13_proposal_breadth_matrix = (ROOT / 'content/governance-fixtures/phase13_governance_proposal_breadth_matrix_20260606.json').read_text(encoding='utf-8')
for term in [
    'phase13.governance_proposal_breadth_matrix.v1',
    'LOCAL_GOVERNANCE_PROPOSAL_BREADTH_NOT_ACTIVATION',
    'region_expansion',
    'dungeon_expansion',
    'item_set',
    'questline',
    'faction_lore',
    'law_ruleset',
    'combat_ruleset',
    'rpg_ruleset',
    'species_or_class',
    'vehicle_mount_ship_set',
    'land_claim_event',
    'shop_vendor_economy',
    'gui_content_pack',
    'balance_patch',
    'emergency_pause',
    'deprecation_or_supersession',
    'clientCanActivateProposal',
]:
    assert term in phase13_proposal_breadth_matrix, f'Phase 13 governance proposal breadth matrix missing term: {term}'

phase13_proposal_breadth_tool = (ROOT / 'tools/proposal-builder/phase13_governance_proposal_breadth_matrix_20260606.ts').read_text(encoding='utf-8')
for term in [
    'PHASE13_REQUIRED_PROPOSAL_TYPES',
    'phase13.governance_proposal_breadth_matrix_report.v1',
    'non_canonical_governance_proposal_breadth_validator',
    'matrix_required_proposal_types_present',
    'matrix_claims_activation_authority',
    'policy_allows_client_activation',
    'governance_proposal_cases_packaged',
]:
    assert term in phase13_proposal_breadth_tool, f'Phase 13 governance proposal breadth validator missing term: {term}'

phase13_governance_policy_matrix = (ROOT / 'content/governance-fixtures/phase13_governance_policy_matrix_20260607.json').read_text(encoding='utf-8')
for term in [
    'phase13.governance_policy_matrix.v1',
    'LOCAL_GOVERNANCE_POLICY_MATRIX_NOT_GOVERNOR_OR_TIMELOCK',
    'standard_region_quorum_and_threshold_pass',
    'standard_region_quorum_fail',
    'balance_patch_threshold_fail',
    'emergency_pause_fast_timelock_pass',
    'clientCanSetGovernancePolicy',
    'governor_timelock_design_audit_required',
]:
    assert term in phase13_governance_policy_matrix, f'Phase 13 governance policy matrix missing term: {term}'

phase13_governance_policy_tool = (ROOT / 'tools/proposal-builder/phase13_governance_policy_matrix_20260607.ts').read_text(encoding='utf-8')
for term in [
    'PHASE13_REQUIRED_GOVERNANCE_POLICY_CASES',
    'phase13.governance_policy_matrix_check.v1',
    'non_canonical_governance_policy_matrix_validator',
    'matrix_missing_required_policy_cases',
    'computePhase13GovernancePolicyCaseHash',
    'computePhase13GovernancePolicyMatrixReportHash',
    'reportHash',
    'case_hash_mismatch',
    'policy_allows_client_governance_policy_mutation',
    'governance_consensus_preview_cases_verified',
    'governor_timelock_audit_boundary_missing',
]:
    assert term in phase13_governance_policy_tool, f'Phase 13 governance policy validator missing term: {term}'

phase13_proposal_moderation_matrix = (ROOT / 'content/governance-fixtures/phase13_proposal_moderation_matrix_20260608.json').read_text(encoding='utf-8')
for term in [
    'phase13.proposal_moderation_matrix.v1',
    'LOCAL_PROPOSAL_MODERATION_REHEARSAL_NOT_PRODUCTION_REVIEW',
    'duplicate_region_content_blocked',
    'protected_visual_asset_blocked',
    'creator_script_payload_rejected',
    'authority_claim_rejected',
    'unsafe_content_rating_blocked',
    'productionModerationAuthority',
]:
    assert term in phase13_proposal_moderation_matrix, f'Phase 13 proposal moderation matrix missing term: {term}'

phase13_proposal_moderation_tool = (ROOT / 'tools/proposal-builder/phase13_proposal_moderation_matrix_20260608.ts').read_text(encoding='utf-8')
for term in [
    'PHASE13_REQUIRED_MODERATION_CASES',
    'PHASE13_REQUIRED_MODERATION_CATEGORIES',
    'phase13.proposal_moderation_matrix_report.v1',
    'non_canonical_proposal_moderation_rehearsal_validator',
    'matrix_missing_required_moderation_cases',
    'computePhase13ProposalModerationCaseHash',
    'computePhase13ProposalModerationMatrixReportHash',
    'reportHash',
    'case_hash_mismatch',
    'policy_allows_client_production_moderation',
    'unsafe_executable_payload',
    'proposal_moderation_blocking_reasons_verified',
]:
    assert term in phase13_proposal_moderation_tool, f'Phase 13 proposal moderation validator missing term: {term}'

phase13_governance_indexer = (ROOT / 'indexer/governance-indexer/phase13_governance_event_indexer_20260521.ts').read_text(encoding='utf-8')
for term in [
    'phase13.governance_indexer_diff.v1',
    'non_canonical_governance_indexer_mirror',
    'decodePhase13GovernanceRegistryLog',
    'Phase13GovernanceEventStore',
    'ProposalVoteCast',
    'ProposalActivated',
    'ProposalAppealEvidenceRecorded',
    'ProposalReviewAttested',
    'ProposalConsensusTallyRecorded',
    'ProposalConsensusVoterEvidenceRecorded',
    'ProposalActivationReadinessRecorded',
    'PHASE13_PROPOSAL_APPEAL_EVIDENCE_RECORDED_TOPIC0',
    'PHASE13_PROPOSAL_REVIEW_ATTESTED_TOPIC0',
    'PHASE13_PROPOSAL_CONSENSUS_TALLY_RECORDED_TOPIC0',
    'PHASE13_PROPOSAL_CONSENSUS_VOTER_EVIDENCE_RECORDED_TOPIC0',
    'PHASE13_PROPOSAL_ACTIVATION_READINESS_RECORDED_TOPIC0',
    'decodePhase13ProposalConsensusVoterEvidenceRecorded',
    'decodePhase13ProposalActivationReadinessRecorded',
    'consensusEligibleVoterRootHash',
    'activationIndexerClientSyncHash',
    'governance_indexer_is_rebuildable_not_canonical',
    'governance_indexer_cannot_activate_or_approve_canon',
    'isPhase13GovernanceIndexerCanonicalAuthority',
]:
    assert term in phase13_governance_indexer, f'Phase 13 governance indexer missing term: {term}'

phase13_governance_writer = (ROOT / 'indexer/persistence/phase13_postgres_governance_writer_20260608.ts').read_text(encoding='utf-8')
for term in [
    'non_canonical_governance_indexer_mirror',
    'upsert_phase13_governance_metadata',
    'upsert_phase13_governance_proposal',
    'upsert_phase13_governance_vote',
    'INSERT INTO phase13_governance_proposals',
    'INSERT INTO phase13_governance_votes',
    'consensus_eligible_voter_root_hash',
    'activation_indexer_client_sync_hash',
    'proposal.consensusEligibleVoterRootHash',
    'proposal.activationIndexerClientSyncHash',
    'activationAuthority !== false',
]:
    assert term in phase13_governance_writer, f'Phase 13 governance Postgres writer missing term: {term}'

phase13_governance_persist = (ROOT / 'tools/indexer/phase13_governance_persist_cli_20260608.ts').read_text(encoding='utf-8')
for term in [
    'phase13.governance_persist_report.v1',
    'non_canonical_governance_persistence_operator',
    'reportHash',
    'computePhase13GovernancePersistReportHash',
    'governance_persistence_is_rebuildable_indexer_mirror_not_activation_or_chain_finality',
    'governance_diff_authority_invalid',
    'governance_diff_activation_authority_invalid',
    'governance_diff_empty',
    'PHASE08_INDEXER_DATABASE_URL',
]:
    assert term in phase13_governance_persist, f'Phase 13 governance persist CLI missing term: {term}'

phase13_governance_api = (ROOT / 'indexer/api/phase13_governance_sync_endpoint_20260608.ts').read_text(encoding='utf-8')
for term in [
    'PHASE13_GOVERNANCE_SYNC_PATH',
    'PHASE13_GOVERNANCE_PROPOSAL_PATH',
    'PHASE13_GOVERNANCE_VOTES_PATH',
    'non_canonical_governance_indexer_api',
    'createGovernanceDiff',
    'activationAuthority: false',
]:
    assert term in phase13_governance_api, f'Phase 13 governance API missing term: {term}'

phase08_http_runtime = (ROOT / 'indexer/runtime/phase08_indexer_http_server_20260526.ts').read_text(encoding='utf-8')
for term in [
    'Phase13GovernanceSyncEndpoint',
    'Phase13PostgresGovernanceReadModel',
    'Phase13LiveGovernancePostgresSink',
    'PHASE13_GOVERNANCE_REGISTRY_ADDRESSES',
    'PHASE13_PROPOSAL_CONSENSUS_VOTER_EVIDENCE_RECORDED_TOPIC0',
    'PHASE13_PROPOSAL_ACTIVATION_READINESS_RECORDED_TOPIC0',
    'optionalString',
]:
    assert term in phase08_http_runtime, f'Phase 13 governance runtime API wiring missing term: {term}'

phase13_governance_runtime = (ROOT / 'engine/governance-runtime/phase13_governance_status_model_20260521.gd').read_text(encoding='utf-8')
for term in [
    'phase13.governance_runtime_status.v1',
    'phase13.governance_runtime_indexer_diff_view.v1',
    'phase13.governance_runtime_policy.v1',
    'CLIENT_GOVERNANCE_STATUS_DISPLAY_NOT_CANONICAL',
    'interpret_proposal_mirror',
    'interpret_indexer_diff',
    'runtime_policy_snapshot',
    'client_can_activate_proposal',
    'governance_runtime_cannot_activate_or_approve_canon',
]:
    assert term in phase13_governance_runtime, f'Phase 13 governance runtime missing term: {term}'

localized_runtime_surfaces = {
    'apps/godot-client/project/src/combat/phase10_tactical_combat_view_20260527.gd': [
        'Phase21RepoLocalization',
        'phase10.combat.status.selected',
        'phase10.combat.forecast.attack',
        'phase10.combat.result',
    ],
    'apps/godot-client/project/src/rpg/phase11_progression_view_20260527.gd': [
        'Phase21RepoLocalization',
        'phase11.rpg.title',
        'phase11.rpg.xp_level',
        'phase11.rpg.authority',
    ],
    'apps/godot-client/project/src/world/phase12_world_map_view_20260527.gd': [
        'Phase21RepoLocalization',
        'phase12.world.title',
        'phase12.world.travel_warnings',
        'phase12.world.encounter',
        'phase12.minimap_render.v1',
        'CLIENT_MINIMAP_RENDER_NOT_CANONICAL',
        'MinimapGrid',
        'MinimapLegendLabel',
        'legend_plus_selected_state_plus_tooltips',
        'legend_hash',
        'semantic_label',
        'phase12.combat_session_launch.v1',
        'phase12.combat_session_return.v1',
        'phase12.combat_session_lifecycle.v1',
        'CLIENT_COMBAT_SESSION_LAUNCH_NOT_CANONICAL',
        'CLIENT_COMBAT_SESSION_RETURN_NOT_CANONICAL',
        'CLIENT_COMBAT_SESSION_LIFECYCLE_NOT_CANONICAL',
        'requires_on_chain_settlement_before_rewards',
        'is_lower_hex',
    ],
    'apps/godot-client/project/src/visual/phase14_visual_debug_overlay_20260521.gd': [
        'Phase21RepoLocalization',
        'phase14.visual.title',
        'phase14.visual.accessibility',
        'phase14.visual.asset_packs',
        'phase14.godot_theme_resource_report.v1',
        'LOCAL_THEME_RESOURCE_EVIDENCE_NOT_FINAL_ART',
        'theme_asset_pack_not_reviewable',
        'theme_resource_hash',
    ],
    'apps/godot-client/project/src/visual/phase14_production_ui_surfaces_20260606.gd': [
        'phase14.production_ui_surfaces.v1',
        'PHASE14_PRESENTATION_SURFACES_NOT_CANONICAL',
        'warning_modal',
        'tactical_hud',
        'map_overlay',
        'character_sheet',
        'inventory_risk_panel',
        'minimap_legend_panel',
        'Phase21RepoLocalization',
        'phase14.production_surface.minimap_legend.title',
        'phase14.production_surface.minimap_legend.tooltips',
        'MinimapLegendSurface',
        'icon_plus_label_plus_text_not_color_only',
        'phase14.minimap_legend_payload.v1',
        'symbol_label_tooltip_not_color_only',
        'hidden_content_omitted',
        'surface_scene_hash',
        'phase14.production_surface_accessibility.v1',
        'labels_roles_focus_order_not_color_only',
        'autowrap_word_smart_labels',
        'semantic_tokens_plus_text',
        'platform_certification',
        'accessibility_hash',
        'final_art_approval',
    ],
    'apps/godot-client/project/src/editor/phase17_creator_proposal_view_20260527.gd': [
        'Phase21RepoLocalization',
        'CLIENT_EDITOR_AUTHORING_WORKFLOW_NOT_CANONICAL',
        'phase17.editor_authoring_workflow.v1',
        'authoring_module_forbidden_key',
        'authoring_workflow_hash',
        'phase17.creator.title',
        'phase17.creator.proposal',
        'phase17.creator.authority',
    ],
    'apps/godot-client/project/src/runtime/phase21_origin_production_view_20260606.gd': [
        'Phase21RepoLocalization',
        'phase21.origin.halls.title',
        'phase21.origin.confirm_preview',
        'phase21.origin.start.safe_return',
        'phase21.act_i_origin_progression_preview.v1',
        'ACT_I_ORIGIN_PROGRESSION_PREVIEW_NOT_CANONICAL',
        'act_i_progression_hash',
        'convergence_gate_candidate',
        'can_apply_xp_locally',
        'phase21.parallax_collider_destination_preview.v1',
        'PARALLAX_COLLIDER_DESTINATION_PREVIEW_NOT_CANONICAL',
        'destination_handoff_hash',
        'parallax_destination_hash',
        'can_apply_travel_locally',
        'on_chain_confirmation_required',
        'phase21.origin_encounter_chain.v1',
        'ORIGIN_ENCOUNTER_CHAIN_PREVIEW_NOT_CANONICAL',
        'origin_encounter_chain_hash',
        'beyond_first_conflict_stage_count',
        'validator_review_required_for_official_resolution',
    ],
}
for surface_path, terms in localized_runtime_surfaces.items():
    surface_text = (ROOT / surface_path).read_text(encoding='utf-8')
    for term in terms:
        assert term in surface_text, f'localized runtime surface missing term in {surface_path}: {term}'

phase14_visual_manifest = json.loads((ROOT / 'content/visual-fixtures/dev_visual_style_manifest_phase14_20260521.json').read_text(encoding='utf-8'))
for pack in phase14_visual_manifest.get('asset_packs', []):
    assert pack.get('status') == 'local_native_review_asset', 'Phase 14 visual asset packs must use local review evidence status'
    assert re.fullmatch(r'sha256:[a-f0-9]{64}', pack.get('content_hash', '')), 'Phase 14 visual asset pack hashes must be lowercase sha256'

phase14_visual_overlay = (ROOT / 'apps/godot-client/project/src/visual/phase14_visual_debug_overlay_20260521.gd').read_text(encoding='utf-8')
phase14_visual_verifier = (ROOT / 'engine/visual-runtime/phase14_visual_manifest_verifier_20260521.gd').read_text(encoding='utf-8')
phase09_gui_verifier = (ROOT / 'engine/gui-runtime/phase09_gui_manifest_verifier_20260521.gd').read_text(encoding='utf-8')
phase21_manifest_trust = (ROOT / 'apps/godot-client/project/src/runtime/Phase21LocalManifestTrust_20260617.gd').read_text(encoding='utf-8')
for term in [
    'phase14_visual_asset_pack_hash_invalid',
    'is_lower_hex',
]:
    assert term in phase14_visual_overlay, f'Phase 14 visual overlay missing strict hash term: {term}'
    assert term in phase14_visual_verifier, f'Phase 14 visual verifier missing strict hash term: {term}'
for source_name, source_text in [
    ('phase14 visual overlay', phase14_visual_overlay),
    ('phase14 visual verifier', phase14_visual_verifier),
    ('phase09 GUI verifier', phase09_gui_verifier),
    ('phase21 manifest trust', phase21_manifest_trust),
]:
    assert 'var normalized := value.strip_edges().to_lower()' not in source_text, f'{source_name} still lowercases hash input'
    assert 'is_upper_hex' not in source_text, f'{source_name} still accepts uppercase hash input'

phase14_visual_asset_fetcher = (ROOT / 'tools/visual/phase14_visual_asset_pack_fetch_cli_20260606.ts').read_text(encoding='utf-8')
for term in [
    'phase14.visual_asset_pack_fetch.v1',
    'non_canonical_visual_asset_pack_fetch',
    'visual_asset_pack_all_packs_fetched',
    'visual_asset_pack_hashes_verified',
    'asset_pack_claims_canonical_authority',
    'asset_pack_fetch_failed',
    'local-cas://sha256/',
    'computePhase14VisualAssetPackFetchReportHash',
    'reportHash',
]:
    assert term in phase14_visual_asset_fetcher, f'Phase 14 visual asset fetcher missing term: {term}'

phase14_native_icon_atlas = (ROOT / 'content/visual-fixtures/phase14_native_icon_atlas_20260608.json').read_text(encoding='utf-8')
for term in [
    'phase14.native_icon_atlas.v1',
    'LOCAL_NATIVE_ICON_ATLAS_NOT_FINAL_ART',
    'icon_plus_label_plus_tooltip_not_color_only',
    'local_native_review_asset',
    'finalArtAuthority',
]:
    assert term in phase14_native_icon_atlas, f'Phase 14 native icon atlas missing term: {term}'

phase14_native_icon_tool = (ROOT / 'tools/visual/phase14_native_icon_atlas_cli_20260608.ts').read_text(encoding='utf-8')
for term in [
    'PHASE14_REQUIRED_ICON_CONCEPTS',
    'computePhase14NativeIconHash',
    'computePhase14NativeIconAtlasReportHash',
    'reportHash',
    'phase14.native_icon_atlas_check.v1',
    'non_canonical_native_icon_atlas_validator',
    'atlas_missing_required_icon_concepts',
    'atlas_claims_final_art_authority',
    'icon_hash_mismatch',
    'icon_registry_key_mismatch',
    'native_icon_atlas_display_rules_verified',
]:
    assert term in phase14_native_icon_tool, f'Phase 14 native icon atlas validator missing term: {term}'

phase14_icon_registry = (ROOT / 'engine/visual-runtime/phase14_icon_registry_20260521.gd').read_text(encoding='utf-8')
for term in [
    'ATLAS_ENTRIES',
    'icon_atlas_snapshot',
    'phase14.native_icon_registry_snapshot.v1',
    'LOCAL_NATIVE_ICON_REGISTRY_NOT_FINAL_ART',
    'final_art_authority',
]:
    assert term in phase14_icon_registry, f'Phase 14 icon registry missing native atlas term: {term}'

device_accessibility_matrix = (ROOT / 'content/accessibility-fixtures/phase21_device_accessibility_matrix_20260606.json').read_text(encoding='utf-8')
for term in [
    'phase21.device_accessibility_matrix.v1',
    'LOCAL_DEVICE_ACCESSIBILITY_MATRIX_NOT_CERTIFICATION',
    'sourceSurfaceMatrixPath',
    'phase21_accessibility_surface_matrix_20260616.json',
    'screen_reader_labels',
    'high_contrast',
    'scaled_text',
    'reduced_motion',
    'controller_navigation',
    'platformAccessibilityCertificationRequired',
    'clientCanSelfCertify',
]:
    assert term in device_accessibility_matrix, f'device accessibility matrix missing term: {term}'

accessibility_surface_matrix = (ROOT / 'content/accessibility-fixtures/phase21_accessibility_surface_matrix_20260616.json').read_text(encoding='utf-8')
for term in [
    'phase21.accessibility_surface_matrix.v1',
    'LOCAL_ACCESSIBILITY_SURFACE_MATRIX_NOT_CERTIFICATION',
    'phase21_gameplay_flow',
    'phase21_origin_production',
    'controller_navigation_ok',
    'all_screen_reader_labels_ok',
    'all_semantic_roles_ok',
]:
    assert term in accessibility_surface_matrix, f'accessibility surface matrix missing term: {term}'

device_accessibility_tool = (ROOT / 'tools/accessibility/phase21_device_accessibility_matrix_20260606.ts').read_text(encoding='utf-8')
for term in [
    'phase21.device_accessibility_matrix_check.v1',
    'non_canonical_device_accessibility_matrix_validator',
    'PHASE21_ACCESSIBILITY_SURFACE_MATRIX_PATH',
    'parsePhase21AccessibilitySurfaceMatrix',
    'source_surface_matrix_controller_navigation_not_proven',
    'profile_surface_controller_navigation_not_proven',
    'matrix_missing_device_families',
    'matrix_missing_assistive_features',
    'matrix_profile_blockers_present',
    'matrix_allows_client_self_certification',
    'profile_missing_surface_coverage',
    'reportHash',
    'computePhase21DeviceAccessibilityMatrixReportHash',
]:
    assert term in device_accessibility_tool, f'device accessibility validator missing term: {term}'

external_evidence_checklist = (ROOT / 'production-evidence/phase21/phase21_external_evidence_operator_checklist_20260606.json').read_text(encoding='utf-8')
for term in [
    'phase21.external_evidence_operator_checklist.v1',
    'OPERATOR_EXTERNAL_EVIDENCE_CHECKLIST_NOT_APPROVAL',
    'managed_secrets_and_rpc',
    'production_database_and_restore',
    'hosted_indexer_validator_monitoring',
    'base_sepolia_settlement_execution',
    'signed_platform_exports',
    'audits_legal_privacy_platform_approvals',
    'rtk npm run settlement:broadcast',
    'rtk npm run release:godot-promotion-pipeline',
    '--manifest-trust-out',
    '--platform-export-evidence-report-out',
    '--godot-web-browser-matrix-out',
    'rtk npm run release:godot-platform-promotion',
    'rtk npm run evidence:production',
    'production-evidence-report.json',
    '--platform-export-evidence-report',
    '--verification-bundle-report',
    'block if',
]:
    assert term in external_evidence_checklist, f'external evidence checklist missing term: {term}'

external_evidence_tool = (ROOT / 'tools/production-evidence/phase21_external_evidence_operator_checklist_20260606.ts').read_text(encoding='utf-8')
for term in [
    'phase21.external_evidence_operator_checklist_check.v1',
    'non_canonical_external_evidence_operator_checklist_validator',
    'computePhase21ExternalEvidenceChecklistReportHash',
    'reportHash',
    'checklist_missing_required_sections',
    'checklist_claims_production_complete',
    'section_command_missing_rtk_prefix',
    'section_blocker_behavior_lacks_blocking_rule',
]:
    assert term in external_evidence_tool, f'external evidence checklist validator missing term: {term}'

production_evidence_tool = (ROOT / 'tools/production-evidence/phase21_production_evidence_cli_20260620.ts').read_text(encoding='utf-8')
for term in [
    'evidence:production',
    'runPhase21ProductionEvidenceCli',
    'buildPhase21ProductionEvidenceInputFromEnv',
    'Phase21ProductionEvidenceInput',
    '--godot-web-evidence-bundle-present',
    '--platform-promotion-evidence-present',
    '--promotion-pipeline-evidence-present',
    'PHASE21_PROMOTION_PIPELINE_EVIDENCE_PRESENT',
    'ready_for_release_review',
    'Do not combine --input with boolean evidence flags',
]:
    assert term in production_evidence_tool, f'production evidence CLI missing term: {term}'

phase21_indexer_adapter = (ROOT / 'apps/godot-client/project/src/adapters/Phase21IndexerApiAdapter.gd').read_text(encoding='utf-8')
for term in [
    'PHASE13_GOVERNANCE_SYNC_PATH',
    'PHASE13_GOVERNANCE_PROPOSAL_PATH',
    'PHASE13_GOVERNANCE_VOTES_PATH',
    'phase13_governance_sync_request_prepared',
    'phase13_governance_proposal_request_prepared',
    'phase13_governance_votes_request_prepared',
    'non_canonical_governance_indexer_api',
    'claims_activation_authority',
    'governance_proposal',
    'governance_votes',
]:
    assert term in phase21_indexer_adapter, f'Phase 21 indexer adapter missing governance read term: {term}'

phase21_indexer_http_client = (ROOT / 'apps/godot-client/project/src/adapters/Phase21IndexerHttpClient.gd').read_text(encoding='utf-8')
for term in [
    'phase21.client_indexer_http_execution_plan.v1',
    'ready_for_http_request_execution',
    'execute_read_plan',
    'CLIENT_INDEXER_HTTP_EXECUTION_RESULT_NOT_CANONICAL',
]:
    assert term in phase21_indexer_http_client, f'Phase 21 indexer HTTP client missing execution term: {term}'

phase21_canon_mirror_loader = (ROOT / 'apps/godot-client/project/src/runtime/Phase21CanonPackageMirrorLoader.gd').read_text(encoding='utf-8')
for term in [
    'phase21.canon_package_mirror_loading.v1',
    'PHASE21_CANON_PACKAGE_MIRROR_LOADING_NOT_CANONICAL',
    'canon_package_loaded_from_verified_local_mirror',
    'local_file_mirror_hash_verified',
    'mirror_loading_snapshot_from_resource',
    'project_resource_mirror_hash_verified',
    'verified_project_resource_mirror_count',
    'project_resource_mirror_hash_mismatch',
    'deployed_http_ipfs_arweave_cdn_mirrors_require_external_endpoint_evidence',
    'mirror_claims_canonical_authority',
    'mirror_claims_settlement_authority',
    'release_approval_authority": false',
]:
    assert term in phase21_canon_mirror_loader, f'Phase 21 canon mirror loader missing term: {term}'

governance_rebuild_tool = (ROOT / 'tools/indexer/phase13_governance_rebuild_from_chain_cli_20260608.ts').read_text(encoding='utf-8')
for term in [
    'phase13.governance_rebuild_from_chain_report.v1',
    'non_canonical_governance_rebuild_operator',
    'reportHash',
    'computePhase13GovernanceRebuildReportHash',
    '--governance-registry',
    'governance_rebuild_diff_empty',
    'governance_rebuild_is_rebuildable_indexer_mirror_not_activation_or_canonical_authority',
    'GOVERNANCE_PROPOSAL_CREATED_TOPIC0',
    'PHASE13_PROPOSAL_ACTIVATED_TOPIC0',
    'PHASE13_PROPOSAL_CONSENSUS_VOTER_EVIDENCE_RECORDED_TOPIC0',
    'PHASE13_PROPOSAL_ACTIVATION_READINESS_RECORDED_TOPIC0',
    'PHASE13_PROPOSAL_REVIEW_ATTESTED_TOPIC0',
    'PHASE13_PROPOSAL_APPEAL_EVIDENCE_RECORDED_TOPIC0',
    'activationAuthority: false',
]:
    assert term in governance_rebuild_tool, f'Phase 13 governance rebuild CLI missing term: {term}'

indexer_rebuild_script_tool = (ROOT / 'tools/indexer/phase21_indexer_rebuild_script_cli_20260604.ts').read_text(encoding='utf-8')
for term in [
    'governanceRegistryAddress',
    'governance_rebuild_command_ready',
    'indexer:governance-rebuild',
    '--governance-registry',
    'reportHash: string',
    'computePhase21IndexerRebuildScriptReportHash',
    'stableHash',
]:
    assert term in indexer_rebuild_script_tool, f'Phase 21 indexer rebuild script missing governance rebuild term: {term}'

indexer_compose_smoke_tool = (ROOT / 'tools/indexer/phase21_indexer_compose_smoke_cli_20260604.ts').read_text(encoding='utf-8')
indexer_runtime_env_tool = (ROOT / 'tools/indexer/phase21_indexer_runtime_env_cli_20260604.ts').read_text(encoding='utf-8')
indexer_container_package_tool = (ROOT / 'tools/indexer/phase21_indexer_container_package_cli_20260604.ts').read_text(encoding='utf-8')
indexer_startup_smoke_tool = (ROOT / 'tools/indexer/phase21_indexer_startup_smoke_cli_20260604.ts').read_text(encoding='utf-8')
indexer_start_tool = (ROOT / 'tools/indexer/phase21_indexer_start_cli_20260604.ts').read_text(encoding='utf-8')
for term in [
    '--expect-title-id',
    '--expect-title-owner',
    '--expect-governance-proposal-id',
    '--expect-governance-voter',
    'phase21_expected_title_mirror_visible',
    'phase21_expected_title_owner_mirror_visible',
    'phase21_expected_title_mirror_is_local_rehearsal_not_canonical',
    'phase21_expected_title_owner_mirror_is_local_rehearsal_not_canonical',
    'phase13_governance_sync_api_reachable',
    'phase13_governance_proposal_api_reachable',
    'phase13_governance_votes_api_reachable',
    'phase13_expected_governance_proposal_mirror_visible',
    'phase13_expected_governance_evidence_mirror_visible',
    'phase13_expected_governance_vote_mirror_visible',
    'phase13_expected_governance_mirror_is_local_rehearsal_not_activation_or_canon',
]:
    assert term in indexer_compose_smoke_tool, f'indexer compose smoke missing expected-data term: {term}'
for tool_name, tool_text, hash_helper in [
    ('runtime env', indexer_runtime_env_tool, 'computePhase21IndexerRuntimeEnvReportHash'),
    ('container package', indexer_container_package_tool, 'computePhase21IndexerContainerPackageReportHash'),
    ('compose smoke', indexer_compose_smoke_tool, 'computePhase21IndexerComposeSmokeReportHash'),
    ('startup smoke', indexer_startup_smoke_tool, 'computePhase21IndexerStartupSmokeReportHash'),
    ('start supervisor', indexer_start_tool, 'computePhase21IndexerStartReportHash'),
]:
    for term in [
        'reportHash: string',
        hash_helper,
        'canonicalizeJson',
        'non_canonical_indexer',
    ]:
        assert term in tool_text, f'Phase 21 indexer {tool_name} missing report self-hash term: {term}'

indexer_monitor_tool = (ROOT / 'tools/indexer/phase21_indexer_monitor_cli_20260531.ts').read_text(encoding='utf-8')
for term in [
    'reportHash: string',
    'computePhase21IndexerMonitorReportHash',
    'stableHash',
    '--expect-title-id',
    '--expect-title-owner',
    '--expect-governance-proposal-id',
    '--expect-governance-voter',
    'phase21TitleGetLatency',
    'phase21TitlesByOwnerLatency',
    'phase13GovernanceSyncLatency',
    'phase13GovernanceProposalLatency',
    'phase13GovernanceVotesLatency',
    'expectedTitleData',
    'expectedGovernanceData',
    'collectLatencyStatus("phase21_title_get"',
    'collectLatencyStatus("phase21_titles_by_owner"',
    'collectLatencyStatus("phase13_governance_sync"',
    'collectLatencyStatus("phase13_governance_proposal"',
    'collectLatencyStatus("phase13_governance_votes"',
    'phase21_expected_title_mirror_visible',
    'phase21_expected_title_owner_mirror_visible',
    'phase21_expected_title_mirror_is_monitor_probe_not_canonical',
    'phase13_expected_governance_proposal_mirror_visible',
    'phase13_expected_governance_evidence_mirror_visible',
    'phase13_expected_governance_vote_mirror_visible',
    'phase13_expected_governance_mirror_is_monitor_probe_not_activation_or_canon',
]:
    assert term in indexer_monitor_tool, f'indexer monitor missing expected-data term: {term}'

indexer_database_dry_run_tool = (ROOT / 'tools/indexer/phase21_indexer_database_dry_run_cli_20260531.ts').read_text(encoding='utf-8')
for term in [
    'phase21.indexer_database_dry_run.v1',
    'reportHash: string',
    'computePhase21IndexerDatabaseDryRunReportHash',
    'stableHash',
    'phase08_postgres_database_dry_run_passed',
    'phase21_settlement_postgres_database_dry_run_passed',
    'phase13_governance_postgres_probe_write_passed',
]:
    assert term in indexer_database_dry_run_tool, f'indexer database dry-run CLI missing report self-hash term: {term}'

settlement_database_dry_run = (ROOT / 'indexer/persistence/phase21_settlement_postgres_database_dry_run_20260531.ts').read_text(encoding='utf-8')
for term in [
    'reportHash: string',
    'computePhase21SettlementDatabaseReadinessReportHash',
    'computePhase21SettlementPostgresDatabaseDryRunResultHash',
    'stableHash',
    'phase13_governance_probe_write_dry_run_executed',
]:
    assert term in settlement_database_dry_run, f'Phase 21 settlement database dry-run missing report self-hash term: {term}'

contract_deployment_evidence_audit = (ROOT / 'tools/contracts/phase21_contract_deployment_evidence_audit_cli_20260607.ts').read_text(encoding='utf-8')
for term in [
    'phase21.contract_deployment_evidence_audit.v1',
    'non_canonical_contract_deployment_evidence_audit',
    'reportHash',
    'computePhase21ContractDeploymentEvidenceAuditReportHash',
    'computePhase21BaseSepoliaDeploymentArtifactHash',
    'deployment_artifact_hash_verified',
    'computePhase21BaseSepoliaPostDeployReportHash',
    'post_deploy_report_hash_verified',
    'post_deploy_report_hash_mismatch',
    'computePhase21BaseSepoliaSourceVerificationReportHash',
    'source_verification_report_hash_verified',
    'source_verification_report_hash_mismatch',
    'deployment_artifact_hash_bound_to_reports',
    'base_sepolia_chain_id_consistent',
    'all_contracts_source_verified',
    'all_contracts_observed_post_deploy',
    'constructor_args_mismatch',
    'reports_have_no_raw_secret_material',
    'contract_deployment_evidence_audit_is_not_mainnet_audit_timelock_or_release_approval',
]:
    assert term in contract_deployment_evidence_audit, f'contract deployment evidence audit missing term: {term}'

base_sepolia_deploy_cli = (ROOT / 'tools/contracts/phase21_base_sepolia_deploy_cli_20260603.ts').read_text(encoding='utf-8')
for term in [
    'phase21.base_sepolia_deploy_cli.v1',
    'guarded_base_sepolia_deployment_operator',
    'reportHash',
    'computePhase21BaseSepoliaDeployReportHash',
    'deployment_report_is_not_source_verification_audit_or_mainnet_approval',
]:
    assert term in base_sepolia_deploy_cli, f'Base Sepolia deploy CLI missing report hash term: {term}'

base_sepolia_post_deploy = (ROOT / 'tools/contracts/phase21_base_sepolia_post_deploy_check_20260531.ts').read_text(encoding='utf-8')
for term in [
    'phase21.base_sepolia_post_deploy_check.v1',
    'non_canonical_chain_post_deploy_observation',
    'reportHash',
    'computePhase21BaseSepoliaPostDeployReportHash',
    'commandFailures?: string[]',
    'safeCast',
    'cast_failed',
    'sanitizeFailureReason',
    'post_deploy_check_is_not_source_verification_audit_or_finality_evidence',
]:
    assert term in base_sepolia_post_deploy, f'Base Sepolia post-deploy check missing report hash term: {term}'

base_sepolia_source_verification = (ROOT / 'tools/contracts/phase21_base_sepolia_source_verification_cli_20260531.ts').read_text(encoding='utf-8')
for term in [
    'phase21.base_sepolia_source_verification.v1',
    'external_explorer_source_verification',
    'reportHash',
    'computePhase21BaseSepoliaSourceVerificationReportHash',
    'redactSourceVerificationOutput',
    '<redacted-etherscan-api-key>',
    '<redacted-url>',
    'extractExecErrorText',
    'source_verification_report_is_not_audit_or_mainnet_deployment_approval',
]:
    assert term in base_sepolia_source_verification, f'Base Sepolia source verification missing report hash term: {term}'

base_sepolia_indexer_handoff = (ROOT / 'tools/contracts/phase21_base_sepolia_indexer_handoff_20260531.ts').read_text(encoding='utf-8')
for term in [
    'phase21.base_sepolia_indexer_handoff.v1',
    'non_canonical_indexer_deployment_handoff',
    'reportHash',
    'computePhase21BaseSepoliaIndexerHandoffReportHash',
    'indexer_handoff_is_not_deployed_service_or_chain_finality_evidence',
]:
    assert term in base_sepolia_indexer_handoff, f'Base Sepolia indexer handoff missing report hash term: {term}'

contract_access_control_review = (ROOT / 'tools/contracts/phase21_contract_access_control_review_cli_20260608.ts').read_text(encoding='utf-8')
for term in [
    'phase21.contract_access_control_review.v1',
    'non_canonical_contract_access_control_review',
    'reportHash',
    'computePhase21ContractAccessControlReviewReportHash',
    'ready_for_external_access_control_review',
    'ALLOWED_UNPRIVILEGED_WRITE_SURFACES',
    'GovernanceProposalRegistry.sol:createProposal',
    'GovernanceProposalRegistry.sol:castSignalVote',
    'Phase13GovernanceProposalRegistry_20260521.sol:submitProposal',
    'TitleRegistry.sol:transferTitle',
    'onlyValidatorOrGovernance',
    'onlySettlementOperatorOrGovernance',
    'REQUIRED_CONTRACT_SOURCE_PATHS',
    'reviewedSourcePathCount',
    'expectedSourcePaths',
    'observedSourcePaths',
    'missingSourcePathWarnings',
    'unexpectedSourcePathWarnings',
    'all_required_contract_sources_observed',
    'all_required_contract_sources_hashed',
    'no_unexpected_contract_sources_detected',
    'required_contract_sources_missing',
    'unexpected_contract_sources_detected',
    'CanonicalTypes.sol',
    'Phase13GovernanceTypes_20260521.sol',
    'REQUIRED_MODIFIER_CASES',
    'REQUIRED_CONSTRUCTOR_CASES',
    'modifierCases',
    'constructorCases',
    'unreviewedModifierWarnings',
    'all_modifier_surfaces_explicitly_reviewed',
    'unexpected_unreviewed_modifier_surfaces_detected',
    'modifierSurfaceKey',
    'extractModifierDeclarations',
    'reviewedModifierCaseCount',
    'passedModifierCaseCount',
    'failedModifierCaseCount',
    'reviewedConstructorCaseCount',
    'passedConstructorCaseCount',
    'failedConstructorCaseCount',
    'all_required_access_control_modifier_cases_evaluated',
    'all_required_access_control_constructor_cases_evaluated',
    'all_required_modifier_guards_present',
    'all_required_constructor_guards_present',
    'modifier_body_guard_present',
    'modifier_body_guard_missing',
    'modifier_continuation_present',
    'constructor_guard_present',
    'constructor_guard_missing',
    'governance_only_modifier',
    'guardian_or_governance_modifier',
    'pause_guard_modifier',
    'settlement_validator_or_governance_modifier',
    'title_settlement_operator_or_governance_modifier',
    'phase13_existing_proposal_modifier',
    'msg.sender != governance',
    'msg.sender != governance && msg.sender != guardian',
    'msg.sender != governance && !validators[msg.sender]',
    'validator == address(0) ? msg.sender : validator',
    'actualValidator != governance && !validators[actualValidator]',
    'msg.sender != governance && actualValidator != msg.sender',
    'msg.sender != governance && msg.sender != settlementOperator',
    'onlyExisting',
    'exists[proposalId]',
    'bootstrap_authority_constructor',
    'initialGovernance == address(0)',
    'governance = initialGovernance',
    'guardian = initialGuardian == address(0) ? initialGovernance : initialGuardian',
    'title_registry_constructor_authority',
    'settlementOperator = initialSettlementOperator',
    'Phase13GovernanceProposalRegistry_20260521',
    'phase13_proposal_submission',
    'phase13_proposal_status',
    'phase13_review_attester_allowlist',
    'phase13_appeal_evidence',
    'phase13_review_attestation',
    'phase13_consensus_voter_evidence',
    'phase13_consensus_tally',
    'phase13_consensus_rejection_tally',
    'phase13_proposal_timelock',
    'phase13_proposal_activation',
    'phase13_activation_readiness',
    'setBootstrapReviewAttester',
    'recordAppealEvidence',
    'recordReviewAttestation',
    'recordConsensusVoterEvidence',
    'recordConsensusTally',
    'recordConsensusRejectionTally',
    'recordActivationReadiness',
    'reviewer == address(0)',
    'appealContentPackageHash == bytes32(0)',
    'appealEvidenceHash == bytes32(0)',
    'proposalAppealEvidenceRecorded[proposalId]',
    '!bootstrapReviewAttesterApproved[reviewer]',
    '!_isValidReviewKind(reviewKind)',
    'attestationHash == bytes32(0)',
    'reviewedContentPackageHash != proposalContentPackageHash',
    'proposalReviewAttestationHashUsed[proposalId][attestationHash]',
    'proposalReviewAttesterUsed[proposalId][reviewer]',
    'proposalReviewAttestationKindUsed[proposalId][reviewKind]',
    'eligibleVoterRootHash == bytes32(0)',
    'voteWeightRootHash == bytes32(0)',
    'delegationRootHash == bytes32(0)',
    'proposalConsensusVoterEvidenceRecorded[proposalId]',
    'tallyHash == bytes32(0)',
    'proposalConsensusTallyHash[proposalId] != bytes32(0)',
    '!proposalConsensusVoterEvidenceRecorded[proposalId]',
    'eligibleWeight == 0',
    'participationWeight > eligibleWeight',
    'participationWeight < requiredParticipationWeight',
    'yesWeight < requiredYesWeight',
    'participationWeight >= requiredParticipationWeight && yesWeight >= requiredYesWeight',
    'schemaSupportHash == bytes32(0)',
    'indexerClientSyncHash == bytes32(0)',
    'readinessContentPackageHash != proposalContentPackageHash',
    'proposalId == bytes32(0)',
    'contentPackageHash == bytes32(0)',
    'validationReportHash == bytes32(0)',
    'riskReportHash == bytes32(0)',
    'rolloutPlanHash == bytes32(0)',
    'rollbackPlanHash == bytes32(0)',
    'contentPackageProposalId[contentPackageHash] != bytes32(0)',
    'supersedesProposalId == proposalId',
    'kind != Phase13GovernanceTypes_20260521.ProposalKind.DeprecationOrSupersession',
    '!exists[supersedesProposalId]',
    'require(!exists[proposalId], \\"PHASE13_DUPLICATE_PROPOSAL\\")',
    'newStatus == Phase13GovernanceTypes_20260521.ProposalStatus.Draft',
    'proposalReviewAttestationCount[proposalId] < BOOTSTRAP_MIN_REVIEW_ATTESTATIONS',
    'block.timestamp < proposals[proposalId].votingEndsAt',
    'block.timestamp < proposalAppealOpensAt[proposalId]',
    '!proposalAppealEvidenceRecorded[proposalId]',
    'proposalConsensusTallyPassed[proposalId]',
    'proposalConsensusTallyHash[proposalId] == bytes32(0)',
    '!proposalConsensusTallyPassed[proposalId]',
    'proposals[proposalId].status != Phase13GovernanceTypes_20260521.ProposalStatus.Approved',
    'timelockEndsAt <= currentTimestamp',
    'timelockDelay < BOOTSTRAP_MIN_TIMELOCK_DELAY',
    'proposals[proposalId].status != Phase13GovernanceTypes_20260521.ProposalStatus.Timelocked',
    'timelockEndsAt == 0',
    'block.timestamp < timelockEndsAt',
    '!proposalActivationReadinessRecorded[proposalId]',
    'supersededStatus != Phase13GovernanceTypes_20260521.ProposalStatus.Active',
    'newGovernance == address(0)',
    'newGuardian == address(0)',
    'kind == CanonicalTypes.ContentKind.Unknown',
    'if (recordExists[recordId])',
    'if (!recordExists[recordId])',
    'if (!recordExists[previousRecordId])',
    'if (!recordExists[replacementRecordId])',
    'previousRecordId == replacementRecordId',
    'title_owner_transfer',
    'expectedBodyGuards',
    'body_guard_present',
    'body_guard_missing',
    'unreviewedMutationWarnings',
    'all_mutation_surfaces_explicitly_reviewed',
    'unexpected_unreviewed_mutation_surfaces_detected',
    'mutationSurfaceKey',
    'manifestHash == bytes32(0)',
    'votingStartsAt > votingEndsAt',
    'proposalExists[proposalId]',
    '!proposalExists[proposalId]',
    'hasVoted[proposalId][msg.sender]',
    'weight == 0',
    'currentVotingTime < proposal.votingStartsAt',
    'currentVotingTime > proposal.votingEndsAt',
    'if (!proposalExists[proposalId])',
    'validator == address(0)',
    '_validateSettlementInput(input, balanceDeltas.length)',
    'if (settlementExists[settlementId])',
    'if (sessionSettled[input.sessionId])',
    'computedFinalBalanceRoot != input.finalBalanceRoot',
    'settlement_economy_delta_application',
    '_applyBalanceDeltas',
    'delta.account == address(0)',
    'delta.assetId == bytes32(0)',
    'delta.reasonHash == bytes32(0)',
    'delta.amount == 0',
    '!settlementParticipants[settlementId][delta.account]',
    'debit > currentBalance',
    'balances[delta.account][delta.assetId] = nextBalance',
    'computeNextBalanceRoot',
    'settlement_participant_storage',
    '_storeParticipants',
    'participant == address(0)',
    'if (settlementParticipants[settlementId][participant])',
    'settlementParticipants[settlementId][participant] = true',
    'INTERNAL_STATE_WRITE_MARKERS',
    'extractFallbackAndReceiveSignatures',
    'extractStateVariableNames',
    'findEntrypointBlock',
    'looksLikeInternalMutationHelper',
    'looksLikeInternalOrPrivate',
    'hasStateVariableWrite',
    'duplicateMutationSurfaceWarnings',
    'lowLevelCallMutationWarnings',
    'unsafeAuthorityPrimitiveWarnings',
    'no_duplicate_mutating_function_names_detected',
    'duplicate_mutation_surface_names_detected',
    'no_low_level_calls_in_mutation_surfaces_detected',
    'low_level_call_in_mutation_surface_detected',
    'no_unsafe_authority_primitives_in_mutation_surfaces_detected',
    'unsafe_authority_primitive_in_mutation_surface_detected',
    'nextSettlementOperator == address(0)',
    'owner == address(0)',
    'kind == CanonicalTypes.TitleKind.Unknown',
    'if (titleExists[titleId])',
    'if (!titleExists[titleId])',
    'settlementId == bytes32(0)',
    '!title.transferable && !title.atRisk',
    '_validateSettlementBackedTransfer(settlementId, title.owner, newOwner)',
    'msg.sender != title.owner',
    '!title.transferable',
    'title_risk',
    'title_location',
    'delegated_guard_call_present',
    'no_unexpected_unguarded_mutation_surfaces_detected',
    'contract_access_control_review_is_not_external_audit',
    'formal_governance_timelock_review_required_for_production',
    'independent_security_audit_required_for_mainnet',
]:
    assert term in contract_access_control_review, f'contract access-control review missing term: {term}'

phase_scaffold_tests = (ROOT / 'tests/phase_scaffold.test.ts').read_text(encoding='utf-8')
for term in [
    '_unsafeAdjustBalance',
    'balances[account][assetId] = value',
    'SettlementRegistry.sol:_unsafeAdjustBalance',
    '_unsafeSetPause',
    'paused = status',
    'UniverseAccess.sol:_unsafeSetPause',
    'receive() external payable',
    'fallback() external payable',
    'UniverseAccess.sol:receive',
    'UniverseAccess.sol:fallback',
    'setGuardian(address newGuardian, bytes32 reviewHash)',
    'UniverseAccess.sol:setGuardian',
    'duplicate_mutation_surface_names_detected',
    'payable(newGuardian).call{value: 1}',
    'low_level_call_in_mutation_surface_detected',
    'tx.origin == address(0)',
    'assembly { }',
    'unsafe_authority_primitive_in_mutation_surface_detected',
]:
    assert term in phase_scaffold_tests, f'phase scaffold missing internal mutation access-review term: {term}'

title_registry_source = (ROOT / 'chain/contracts/src/TitleRegistry.sol').read_text(encoding='utf-8')
for term in [
    '_validateSettlementBackedTransfer',
    'ITitleSettlementRegistry',
    'CanonicalTypes.SettlementKind.TitleTransfer',
    'SettlementOperatorNotContract',
    'SettlementNotTitleTransfer',
    'SettlementParticipantMissing',
    'isSettlementParticipant(settlementId, previousOwner)',
    'isSettlementParticipant(settlementId, newOwner)',
]:
    assert term in title_registry_source, f'TitleRegistry settlement-backed transfer guard missing term: {term}'

phase13_governance_registry = (ROOT / 'chain/contracts/src/Phase13GovernanceProposalRegistry_20260521.sol').read_text(encoding='utf-8')
for term in [
    'is UniverseAccess',
    'onlyGovernance',
    'whenNotPaused',
    'EmptyProposalId',
    'EmptyContentPackageHash',
    'EmptyValidationReportHash',
    'EmptyRiskReportHash',
    'EmptyRolloutPlanHash',
    'EmptyRollbackPlanHash',
    'SelfSupersession',
    'SupersessionKindRequired',
    'SupersededProposalNotFound',
    'SupersededProposalNotActive',
    'ProposalSuperseded',
    'TimelockNotExpired',
    'TimelockNotFuture',
    'TimelockDelayTooShort',
    'BOOTSTRAP_MIN_TIMELOCK_DELAY',
    'VotingPeriodNotClosed',
    'BOOTSTRAP_VOTING_PERIOD',
    'AppealDelayNotElapsed',
    'BOOTSTRAP_APPEAL_DELAY',
    'proposalAppealOpensAt',
    'BOOTSTRAP_MIN_REVIEW_ATTESTATIONS',
    'BOOTSTRAP_BPS_DENOMINATOR',
    'BOOTSTRAP_QUORUM_BPS',
    'BOOTSTRAP_APPROVAL_THRESHOLD_BPS',
    'REVIEW_KIND_AUTOMATED_VALIDATOR',
    'REVIEW_KIND_SECURITY',
    'REVIEW_KIND_BALANCE',
    'REVIEW_KIND_LORE',
    'REVIEW_KIND_MODERATION',
    'proposalReviewAttestationCount',
    'proposalReviewAttestationKindCount',
    'proposalReviewAttestationHashUsed',
    'proposalReviewAttesterUsed',
    'proposalReviewAttestationKindUsed',
    'bootstrapReviewAttesterApproved',
    'setBootstrapReviewAttester',
    'recordReviewAttestation',
    'ProposalReviewAttested',
    'BootstrapReviewAttesterSet',
    'EmptyReviewAttester',
    'EmptyReviewAttestationHash',
    'ReviewAttestationContentPackageMismatch',
    'reviewedContentPackageHash',
    'proposalContentPackageHash',
    'InvalidReviewAttestationKind',
    'DuplicateReviewAttestationHash',
    'DuplicateReviewAttester',
    'DuplicateReviewAttestationKind',
    'ReviewAttesterNotApproved',
    'ProposalNotInReviewForAttestation',
    'InsufficientReviewAttestations',
    'proposalConsensusTallyHash',
    'proposalConsensusTallyPassed',
    'proposalActivationReadinessContentHash',
    'proposalActivationSchemaSupportHash',
    'proposalActivationIndexerClientSyncHash',
    'proposalActivationReadinessRecorded',
    'recordActivationReadiness',
    'ProposalActivationReadinessRecorded',
    'recordConsensusTally',
    'recordConsensusRejectionTally',
    'ProposalConsensusTallyRecorded',
    'proposalConsensusEligibleVoterRootHash',
    'proposalConsensusVoteWeightRootHash',
    'proposalConsensusDelegationRootHash',
    'proposalConsensusVoterEvidenceRecorded',
    'recordConsensusVoterEvidence',
    'ProposalConsensusVoterEvidenceRecorded',
    'EmptyConsensusTallyHash',
    'ProposalNotVotingForConsensus',
    'ConsensusTallyBeforeVotingClosed',
    'ConsensusEligibleWeightZero',
    'ConsensusParticipationExceedsEligible',
    'ConsensusParticipationBelowQuorum',
    'ConsensusApprovalBelowThreshold',
    'ConsensusTallyAlreadyRecorded',
    'ConsensusTallyPassesApprovalThreshold',
    'ConsensusTallyPassedCannotReject',
    'ConsensusTallyRequiredForVotingRejection',
    'ConsensusTallyNotPassed',
    'EmptyConsensusEligibleVoterRootHash',
    'EmptyConsensusVoteWeightRootHash',
    'EmptyConsensusDelegationRootHash',
    'ProposalNotVotingForVoterEvidence',
    'ConsensusVoterEvidenceBeforeVotingClosed',
    'ConsensusVoterEvidenceAlreadyRecorded',
    'ConsensusVoterEvidenceNotRecorded',
    'EmptyActivationSchemaSupportHash',
    'EmptyActivationIndexerClientSyncHash',
    'ActivationReadinessContentPackageMismatch',
    'ActivationReadinessAlreadyRecorded',
    'ProposalNotTimelockedForActivationReadiness',
    'ActivationReadinessNotRecorded',
    'ProposalNotApproved',
    'ProposalNotTimelocked',
    'ProtectedLifecycleStatus',
    'InvalidPreApprovalLifecycleTransition',
    'ProposalNotVotingForApproval',
    'ProposalNotRejectableFromStatus',
    'ProposalNotRejectedForAppeal',
    'ProposalNotActiveForCanonRetirement',
    'EmptyStatusReasonHash',
    'ProposalStatus.Draft',
    'ProposalStatus.Submitted',
    'ProposalStatus.Rejected',
    'ProposalStatus.Appealed',
    'ProposalStatus.Paused',
    'ProposalStatus.Deprecated',
    'ProposalStatus.Migrated',
    'ProposalStatus.Superseded',
    'contentPackageProposalId',
    'DuplicateContentPackageHash',
    'proposalAppealContentPackageHash',
    'proposalAppealEvidenceHash',
    'proposalAppealEvidenceRecorded',
    'recordAppealEvidence',
    'ProposalAppealEvidenceRecorded',
    'EmptyAppealContentPackageHash',
    'EmptyAppealEvidenceHash',
    'AppealEvidenceAlreadyRecorded',
    'ProposalNotRejectedForAppealEvidence',
    'AppealEvidenceNotRecorded',
]:
    assert term in phase13_governance_registry, f'Phase 13 governance registry hardening missing term: {term}'

phase13_governance_registry_tests = (ROOT / 'chain/contracts/test/Phase13GovernanceProposalRegistry.t.sol').read_text(encoding='utf-8')
for term in [
    'testFuzzPhase13SubmissionRequiresProposalAndReviewHashes',
    'testFuzzPhase13SubmissionEmitsAndPersistsProposalRecord',
    'testFuzzPhase13SubmissionDeduplicatesContentPackageHash',
    'testFuzzPhase13SupersessionRequiresExistingDifferentProposal',
    'testFuzzPhase13SupersessionReferenceRequiresSupersessionKind',
    'testFuzzPhase13SupersessionLinksExistingProposalWithoutMutatingOriginal',
    'testFuzzPhase13SupersessionSubmissionEmitsAndPersistsReplacementLink',
    'testFuzzPhase13SupersessionActivationRequiresActiveTarget',
    'testFuzzPhase13SupersessionActivationMarksOriginalSuperseded',
    'testFuzzPhase13SupersessionActivationEmitsAndPersistsReplacementEvidence',
    'testFuzzPhase13GovernanceLifecycleRequiresExecutorAndTimelock',
    'testFuzzPhase13ActivationRequiresTimelockExpiry',
    'testFuzzPhase13ProtectedLifecycleStatusesRequireDedicatedFunctions',
    'testFuzzPhase13RejectedAndAppealedRequireReasonHash',
    'testFuzzPhase13FailedConsensusAppealLifecycleEmitsAndPersistsEvidence',
    'testFuzzPhase13AppealRecordsAndRequiresPlaceholderDelay',
    'testFuzzPhase13RejectionRequiresReviewOrVotingSource',
    'testFuzzPhase13RejectionRecordsReasonedReviewTransition',
    'testFuzzPhase13SubmittedRejectionEmitsAndPreservesSubmittedEvidence',
    '"submitted-rejection-event-state"',
    '"submitted-rejection-event-rejected"',
    'Phase13GovernanceTypes_20260521.ProposalStatus.Submitted',
    'assertEq(registry.proposalReviewAttestationCount(proposalId), 0)',
    'assertNotEq(_proposalRecordHash(proposalId), recordHashBeforeRejection)',
    'testFuzzPhase13ValidatedRejectionEmitsAndPreservesValidationEvidence',
    '"validated-rejection-event-state"',
    '"validated-rejection-event-rejected"',
    'Phase13GovernanceTypes_20260521.ProposalStatus.Validated',
    'assertEq(registry.proposalReviewAttestationKindCount(proposalId), 0)',
    'assertNotEq(_proposalRecordHash(proposalId), recordHashBeforeRejection)',
    'testFuzzPhase13ReviewRejectionEmitsAndPreservesReviewEvidence',
    '"review-rejection-event-state"',
    '"review-rejection-event-rejected"',
    '"review-rejection-security-attestation"',
    'Phase13GovernanceTypes_20260521.ProposalStatus.Rejected',
    'assertNotEq(_proposalRecordHash(proposalId), recordHashBeforeRejection)',
    'testFuzzPhase13AppealRequiresRejectedProposal',
    'testFuzzPhase13AppealRequiresRecordedEvidence',
    'testFuzzPhase13PreApprovalLifecycleRequiresOrderedSource',
    'testFuzzPhase13ReviewAttestationRequiresExecutor',
    'testFuzzPhase13ReviewAttestationRequiresReviewStatus',
    'testFuzzPhase13ReviewAttestationRequiresEvidenceHash',
    'testFuzzPhase13ReviewAttestationRequiresMatchingContentPackageHash',
    'testFuzzPhase13ReviewAttesterApprovalRequiresGovernanceAndReviewer',
    'testFuzzPhase13ReviewAttestationRequiresReviewer',
    'testFuzzPhase13ReviewAttestationRequiresApprovedReviewer',
    'testFuzzPhase13ReviewAttesterApprovalEmitsRevokesAndBlocksEvidence',
    'testFuzzPhase13ReviewAttestationDeduplicatesEvidenceHash',
    'testFuzzPhase13ReviewAttestationDeduplicatesReviewer',
    'testFuzzPhase13ReviewAttestationRequiresValidReviewKind',
    'testFuzzPhase13ReviewAttestationDeduplicatesReviewKind',
    'testFuzzPhase13VotingRequiresMinimumReviewAttestations',
    'testFuzzPhase13ConsensusTallyRequiresVotingClosedAndPassing',
    'testFuzzPhase13ConsensusTallyIsSingleAssignment',
    'testFuzzPhase13ConsensusRejectionTallyRequiresFailedOutcome',
    'testFuzzPhase13ConsensusRequiresRecordedVoterEvidence',
    'testFuzzInvalidConsensusVoterEvidenceDoesNotMutateConsensusState',
    'testFuzzPhase13ApprovalRequiresPassedConsensusTally',
    'testFuzzPhase13VotingRejectionRequiresFailedConsensusTally',
    'testFuzzPhase13PassedConsensusTallyBlocksVotingRejection',
    'testFuzzPhase13PreApprovalLifecycleRequiresReasonHash',
    'testFuzzPhase13ValidatedReviewEmitsAndPreservesValidationEvidence',
    '"validated-review-event-state"',
    '"validated-review-event-review"',
    'Phase13GovernanceTypes_20260521.ProposalStatus.Validated',
    'Phase13GovernanceTypes_20260521.ProposalStatus.Review',
    'assertEq(registry.proposalAppealOpensAt(proposalId), 0)',
    'assertNotEq(_proposalRecordHash(proposalId), recordHashBeforeReview)',
    'testFuzzPhase13VotingWindowRecordsPlaceholderPeriod',
    'testFuzzPhase13ReviewVotingEmitsAndPreservesReviewEvidence',
    '"review-voting-event-state"',
    '"review-voting-event-voting"',
    '"review-voting-security-attestation"',
    'assertEq(votingStartsAt, startTime)',
    'assertNotEq(_proposalRecordHash(proposalId), recordHashBeforeVoting)',
    'testFuzzPhase13SuccessfulActivationLifecycleEmitsAndPersistsEvidence',
    'testFuzzPhase13VotingDecisionRequiresClosedWindow',
    'testFuzzPhase13ApprovalRequiresVotingProposal',
    'testFuzzPhase13ApprovalRequiresReasonHash',
    'testFuzzPhase13CanonicalRetirementRequiresActiveProposal',
    'testFuzzPhase13CanonicalRetirementRequiresReasonHash',
    'testFuzzPhase13CanonicalRetirementRecordsReasonedActiveTransition',
    'testFuzzPhase13CanonicalRetirementEmitsAndPreservesActivatedEvidence',
    'protectedStatusKind',
    'protectedStatus = Phase13GovernanceTypes_20260521.ProposalStatus.Draft',
    'protectedStatus = Phase13GovernanceTypes_20260521.ProposalStatus.Submitted',
    'protectedStatus = Phase13GovernanceTypes_20260521.ProposalStatus.Superseded',
    'testFuzzPhase13TimelockScheduleRequiresApprovedFutureDelay',
    'testFuzzPhase13TimelockScheduleEmitsAndPersistsApprovedState',
    '"timelock-schedule-event-state"',
    'ProposalTimelockScheduled(proposalId, timelockEndsAt)',
    'assertNotEq(_proposalRecordHash(proposalId), recordHashBeforeSchedule)',
    'assertFalse(registry.proposalActivationReadinessRecorded(proposalId))',
    'testFuzzPhase13ActivationReadinessRequiresTimelockedMatchingEvidence',
    'testFuzzPhase13PauseBlocksSubmissionTimelockAndActivation',
    'UniverseAccess.NotGovernance.selector',
    'UniverseAccess.Paused.selector',
    'EmptyProposalId.selector',
    'EmptyContentPackageHash.selector',
    'EmptyValidationReportHash.selector',
    'EmptyRiskReportHash.selector',
    'EmptyRolloutPlanHash.selector',
    'EmptyRollbackPlanHash.selector',
    'DuplicateContentPackageHash.selector',
    'SelfSupersession.selector',
    'SupersessionKindRequired.selector',
    'SupersededProposalNotFound.selector',
    'SupersededProposalNotActive.selector',
    'ProposalSuperseded',
    '"submission-atomicity"',
    '"submission-event-proposal"',
    'emit ProposalSubmitted(proposalId, ALICE, kind, contentPackageHash)',
    'assertEq(submittedAt, expectedSubmittedAt)',
    'assertEq(registry.contentPackageProposalId(contentPackageHash), proposalId)',
    '"submission-atomicity-duplicate-content"',
    '"submission-atomicity-missing-target"',
    '_assertProposalRecordUnset',
    'assertEq(storedProposalId, bytes32(0))',
    'assertEq(submittedAt, 0)',
    'expectedContentPackageOwner',
    'registry.contentPackageProposalId(contentPackageHash)',
    '"duplicate-proposal-id-original"',
    '"duplicate-proposal-id-attempt:content"',
    'bytes("PHASE13_DUPLICATE_PROPOSAL")',
    '_proposalRecordHash',
    'assertEq(_proposalRecordHash(proposalId), originalRecordHash)',
    'assertEq(registry.contentPackageProposalId(attemptedContentPackageHash), bytes32(0))',
    '_nonSupersessionProposalKind',
    '"supersession-kind-invalid-replacement"',
    'assertEq(_supersedes(originalProposalId), bytes32(0))',
    'assertEq(registry.contentPackageProposalId(contentPackageHash), originalProposalId)',
    '"supersession-event-link-replacement"',
    'Phase13GovernanceTypes_20260521.ProposalKind.DeprecationOrSupersession',
    'assertEq(_proposalRecordHash(originalProposalId), originalRecordHash)',
    'registry.contentPackageProposalId(replacementContentPackageHash)',
    '"duplicate-content-replay"',
    'uint256(originalStatus)',
    'uint256(Phase13GovernanceTypes_20260521.ProposalStatus.Superseded)',
    'keccak256("ProposalSuperseded(bytes32,bytes32)")',
    '"supersession-event-schema-support"',
    'ProposalActivationReadinessRecorded',
    'ProposalActivated(replacementProposalId, replacementContentPackageHash)',
    'assertEq(_supersedes(replacementProposalId), originalProposalId)',
    'registry.proposalActivationSchemaSupportHash(replacementProposalId)',
    'TimelockNotExpired.selector',
    'TimelockNotFuture.selector',
    'TimelockDelayTooShort.selector',
    'VotingPeriodNotClosed.selector',
    'AppealDelayNotElapsed.selector',
    'EmptyAppealContentPackageHash.selector',
    'EmptyAppealEvidenceHash.selector',
    'AppealEvidenceAlreadyRecorded.selector',
    'ProposalNotRejectedForAppealEvidence',
    'AppealEvidenceNotRecorded.selector',
    'EmptyReviewAttester.selector',
    'EmptyReviewAttestationHash.selector',
    'ReviewAttestationContentPackageMismatch',
    'InvalidReviewAttestationKind.selector',
    'DuplicateReviewAttestationHash.selector',
    'DuplicateReviewAttester.selector',
    'DuplicateReviewAttestationKind.selector',
    'ReviewAttesterNotApproved.selector',
    'testFuzzPhase13ReviewAttestationEmitsAndPersistsEvidence',
    '"review-attestation-event-state"',
    '"review-attestation-event-evidence"',
    'emit ProposalReviewAttested(',
    'Phase13GovernanceTypes_20260521.ProposalStatus.Review',
    'assertEq(_proposalRecordHash(proposalId), recordHashBeforeReviewAttestation)',
    'BootstrapReviewAttesterSet(reviewer, true)',
    'BootstrapReviewAttesterSet(reviewer, false)',
    'review-attester-revoked-attestation',
    'assertFalse(registry.proposalReviewAttesterUsed(revokedProposalId, reviewer))',
    'ProposalNotInReviewForAttestation',
    'InsufficientReviewAttestations.selector',
    'EmptyConsensusTallyHash.selector',
    'ProposalNotVotingForConsensus',
    'ConsensusTallyBeforeVotingClosed',
    'ConsensusEligibleWeightZero',
    'ConsensusParticipationExceedsEligible',
    'ConsensusParticipationBelowQuorum',
    'ConsensusApprovalBelowThreshold',
    'ConsensusTallyAlreadyRecorded',
    'ConsensusTallyPassesApprovalThreshold',
    'ConsensusTallyPassedCannotReject',
    'ConsensusTallyRequiredForVotingRejection',
    'ConsensusTallyNotPassed',
    'EmptyConsensusEligibleVoterRootHash.selector',
    'EmptyConsensusVoteWeightRootHash.selector',
    'EmptyConsensusDelegationRootHash.selector',
    'ProposalNotVotingForVoterEvidence',
    'ConsensusVoterEvidenceBeforeVotingClosed',
    'ConsensusVoterEvidenceAlreadyRecorded',
    'ConsensusVoterEvidenceNotRecorded',
    'EmptyActivationSchemaSupportHash.selector',
    'EmptyActivationIndexerClientSyncHash.selector',
    'ActivationReadinessContentPackageMismatch',
    'ActivationReadinessAlreadyRecorded',
    'ProposalNotTimelockedForActivationReadiness',
    'ActivationReadinessNotRecorded',
    'ProposalNotApproved.selector',
    'ProtectedLifecycleStatus.selector',
    'InvalidPreApprovalLifecycleTransition',
    'ProposalNotVotingForApproval',
    'ProposalNotRejectableFromStatus',
    'ProposalNotRejectedForAppeal',
    'ProposalNotActiveForCanonRetirement',
    'EmptyStatusReasonHash.selector',
    'keccak256("validated-before-voting")',
    'keccak256("review-before-voting")',
    'keccak256("voting-before-approval")',
    'currentTimestamp + shortDelay',
    'registry.BOOTSTRAP_MIN_TIMELOCK_DELAY()',
    'keccak256("early-voting-decision")',
    'keccak256("closed-voting-decision")',
    'keccak256("early-appeal-evidence")',
    'keccak256("delayed-appeal-evidence")',
    '"appeal-evidence-content-package"',
    '"appeal-evidence-report"',
    '"appeal-without-recorded-evidence"',
    '"appeal-with-recorded-evidence"',
    '"appeal-evidence-atomicity"',
    '"failed-appeal-consensus-tally"',
    'ProposalAppealEvidenceRecorded',
    'assertEq(registry.proposalConsensusYesWeight(proposalId), 59)',
    'assertEq(registry.proposalAppealContentPackageHash(proposalId), appealContentPackageHash)',
    'Phase13GovernanceTypes_20260521.ProposalStatus.Appealed',
    'testFuzzPhase13AppealEmitsAndPreservesRejectionEvidence',
    '"appeal-event-state"',
    '"appeal-event-failed-tally"',
    '"appeal-event-appealed"',
    'assertEq(registry.proposalAppealOpensAt(proposalId), appealOpensAt)',
    'assertNotEq(_proposalRecordHash(proposalId), recordHashBeforeAppeal)',
    '"atomic-unauthorized-appeal-evidence"',
    'assertFalse(registry.proposalAppealEvidenceRecorded(proposalId))',
    'assertEq(registry.proposalAppealContentPackageHash(proposalId), bytes32(0))',
    '_recordAppealEvidence',
    'keccak256("unauthorized-review-attestation")',
    'keccak256("wrong-status-review-attestation")',
    '"wrong-reviewed-content-package"',
    '"content-mismatch-attestation"',
    '_contentPackageHash',
    '"missing-reviewer-attestation"',
    '"unapproved-reviewer-attestation"',
    '"approved-reviewer-attestation"',
    '"duplicate-review-attestation"',
    '"reviewer-first-attestation"',
    '"reviewer-second-attestation"',
    '"invalid-review-kind-attestation"',
    '"review-attestation-atomicity"',
    '"atomic-review-attestation"',
    'assertEq(registry.proposalReviewAttestationCount(proposalId), 0)',
    'assertEq(registry.proposalReviewAttestationKindCount(proposalId), 0)',
    '"kind-first-attestation"',
    '"kind-second-attestation"',
    'assertTrue(registry.proposalReviewAttestationHashUsed',
    'assertTrue(registry.proposalReviewAttesterUsed',
    'assertTrue(registry.proposalReviewAttestationKindUsed',
    'assertTrue(registry.bootstrapReviewAttesterApproved',
    'assertFalse(registry.bootstrapReviewAttesterApproved',
    '_reviewAttesterForIndex',
    '_reviewKindForIndex',
    '"insufficient-review-attestation"',
    '"sufficient-review-attestation"',
    '"valid-consensus-tally"',
    'testFuzzPhase13ConsensusTallyEmitsAndPersistsPassingWeights',
    '"consensus-tally-event-state"',
    '"consensus-tally-event-passing-tally"',
    'emit ProposalConsensusTallyRecorded(proposalId, 100, 60, 30, 10, tallyHash)',
    'assertEq(_proposalRecordHash(proposalId), recordHashBeforeTally)',
    'assertFalse(registry.proposalActivationReadinessRecorded(proposalId))',
    'testFuzzPhase13ConsensusRejectionTallyEmitsAndPersistsFailedWeights',
    '"consensus-rejection-tally-event-state"',
    '"consensus-rejection-tally-event-failed-tally"',
    'emit ProposalConsensusTallyRecorded(proposalId, 100, 59, 41, 0, tallyHash)',
    '"consensus-rejection-tally-event-replacement"',
    'assertEq(registry.proposalConsensusNoWeight(proposalId), 41)',
    '"consensus-tally-atomicity"',
    '"atomic-missing-voter-evidence-tally"',
    '"atomic-below-threshold-tally"',
    '"single-assignment-consensus-tally"',
    '"valid-failed-consensus-tally"',
    '"failed-consensus-tally-atomicity"',
    '"atomic-failed-passing-tally"',
    '_assertConsensusTallyUnset',
    'assertEq(registry.proposalConsensusTallyHash(proposalId), bytes32(0))',
    'assertEq(registry.proposalConsensusEligibleWeight(proposalId), 0)',
    'assertEq(registry.proposalConsensusParticipationWeight(proposalId), 0)',
    'assertEq(registry.proposalConsensusYesWeight(proposalId), 0)',
    'assertFalse(registry.proposalConsensusTallyPassed(proposalId))',
    '"consensus-voter-evidence-recorded"',
    '"tally-without-voter-evidence"',
    'testFuzzPhase13ConsensusVoterEvidenceEmitsAndPersistsRoots',
    '"consensus-voter-evidence-event-state"',
    '"consensus-voter-evidence-event-eligible-voters"',
    'emit ProposalConsensusVoterEvidenceRecorded(',
    'assertEq(_proposalRecordHash(proposalId), recordHashBeforeEvidence)',
    '_assertConsensusTallyUnset(proposalId)',
    '"consensus-voter-evidence-atomicity"',
    '"atomic-tally-without-voter-evidence"',
    'assertEq(registry.proposalConsensusEligibleVoterRootHash(proposalId), bytes32(0))',
    'assertEq(registry.proposalConsensusVoteWeightRootHash(proposalId), bytes32(0))',
    'assertEq(registry.proposalConsensusDelegationRootHash(proposalId), bytes32(0))',
    '_recordConsensusVoterEvidence',
    'testFuzzPhase13ValidationEmitsAndPreservesSubmittedEvidence',
    '"validation-event-state"',
    '"validation-event-validated"',
    'Phase13GovernanceTypes_20260521.ProposalStatus.Validated',
    'assertEq(votingStartsAt, 0)',
    'assertNotEq(_proposalRecordHash(proposalId), recordHashBeforeValidation)',
    '"approval-without-consensus-tally"',
    'testFuzzPhase13ApprovalEmitsAndPreservesConsensusEvidence',
    '"approval-event-state"',
    '"approval-event-passing-tally"',
    'emit ProposalStatusChanged(',
    '"approval-event-approved"',
    'assertEq(approvedTimelockEndsAt, 0)',
    'assertNotEq(_proposalRecordHash(proposalId), recordHashBeforeApproval)',
    '"reject-without-failed-consensus-tally"',
    '"reject-after-failed-consensus-tally"',
    'testFuzzPhase13VotingRejectionEmitsAndPreservesFailedConsensusEvidence',
    '"voting-rejection-event-state"',
    '"rejection-event-failed-tally"',
    '"rejection-event-rejected"',
    'assertEq(rejectedTimelockEndsAt, 0)',
    'assertNotEq(_proposalRecordHash(proposalId), recordHashBeforeRejection)',
    '"reject-after-passed-consensus-tally"',
    '"wrong-activation-readiness-content-package"',
    '"activation-schema-support"',
    '"activation-indexer-client-sync"',
    'testFuzzPhase13ActivationReadinessEmitsAndPersistsEvidence',
    '"activation-readiness-event-state"',
    '"activation-readiness-event-schema-support"',
    'emit ProposalActivationReadinessRecorded(',
    'assertEq(_proposalRecordHash(proposalId), recordHashBeforeReadiness)',
    'assertEq(registry.contentPackageProposalId(contentPackageHash), proposalId)',
    'testFuzzPhase13ActivationEmitsAndPreservesReadinessEvidence',
    '"activation-event-state"',
    '"activation-event-schema-support"',
    'recordHashBeforeActivation',
    'ProposalActivated(proposalId, contentPackageHash)',
    'assertNotEq(_proposalRecordHash(proposalId), recordHashBeforeActivation)',
    'keccak256(bytes("activation-event-state:consensus-tally"))',
    'assertEq(_supersedes(proposalId), bytes32(0))',
    '"activation-readiness-atomicity"',
    '"successful-lifecycle-consensus-tally"',
    'ProposalActivationReadinessRecorded',
    'ProposalActivated',
    'assertTrue(registry.proposalConsensusVoterEvidenceRecorded(proposalId))',
    'assertTrue(registry.proposalActivationReadinessRecorded(proposalId))',
    '"atomic-unauthorized-indexer-client-sync"',
    'assertFalse(registry.proposalActivationReadinessRecorded(proposalId))',
    'assertEq(registry.proposalActivationReadinessContentHash(proposalId), bytes32(0))',
    '"paused-schema-support"',
    '_recordActivationReadiness',
    '"closed-voting-decision-tally"',
    '"closed-voting-rejection-tally"',
    '_recordPassingConsensusTally',
    '_recordFailingConsensusTally',
    'keccak256("valid-rejection-evidence")',
    'keccak256("valid-appeal-evidence")',
    'keccak256("valid-canon-retirement-evidence")',
    'keccak256("canon-retirement-event-evidence")',
    'canon-retirement-event-activation:consensus-tally',
    'registry.proposalActivationSchemaSupportHash(proposalId)',
    'assertEq(registry.proposalAppealOpensAt(proposalId), 0)',
    '"timelock-schedule-atomicity"',
    '"timelock-schedule-atomic-approved"',
    '"lifecycle-side-effect-atomicity"',
    '"protected-side-effect-block"',
    '"missing-side-effect-rejection-tally"',
    'assertEq(afterVotingStartsAt, beforeVotingStartsAt)',
    'assertEq(afterVotingEndsAt, beforeVotingEndsAt)',
    'assertEq(registry.proposalAppealOpensAt(proposalId), beforeAppealOpensAt)',
    '"activation-atomicity"',
    '"activation-atomic-superseded-target"',
    '"activation-atomic-supersession-replacement"',
    '"activation-atomic-readiness"',
    'assertEq(uint256(afterStatus), uint256(beforeStatus))',
    'assertEq(afterTimelockEndsAt, beforeTimelockEndsAt)',
    'assertEq(uint256(afterSupersededStatus), uint256(beforeSupersededStatus))',
]:
    assert term in phase13_governance_registry_tests, f'Phase 13 governance registry hardening test missing term: {term}'

registry_invariant = (ROOT / 'chain/contracts/test/RegistryInvariant.t.sol').read_text(encoding='utf-8')
for term in [
    'SettlementRegistryInvariantHandler',
    'SettlementRegistryInvariantTest',
    'invariant_settlementRecordsRemainSelfConsistent',
    'invariant_settlementBalancesMatchHandlerModel',
    'invariant_titleTimestampsRemainMonotonicAndModelBound',
    'assertTrue(title.createdAt > 0)',
    'assertGe(title.updatedAt, title.createdAt)',
    'assertEq(title.createdAt, handler.expectedCreatedAt(titleId))',
    'assertEq(title.updatedAt, handler.expectedUpdatedAt(titleId))',
    'recordNonTitleSettlement',
    'recordTitleTransferMissingParticipant',
    'invalidKindSettlementTransfer',
    'missingParticipantSettlementTransfer',
    'invalidSettlementEvidenceMutationSuccesses',
    'assertEq(handler.invalidSettlementEvidenceMutationSuccesses(), 0)',
    '_titleTransferSettlement',
    'titleLastSettlementPreviousOwner',
    'titleLastSettlementNextOwner',
    'CanonicalTypes.SettlementKind.TitleTransfer',
    'assertEq(settlement.sessionId, handler.expectedSessionId(settlementId))',
    'assertEq(settlement.validator, handler.expectedSettlementValidator(settlementId))',
    'assertEq(settlement.recordedAt, handler.expectedRecordedAt(settlementId))',
    'assertEq(settlement.finalBalanceRoot, handler.expectedFinalBalanceRoot(settlementId))',
    'assertTrue(handler.expectedSessionSettled(settlement.sessionId))',
    'handler.expectedParticipant(',
    'handler.titleLastSettlementNextOwner(titleId)',
    'settlements.isSettlementParticipant(',
    'assertEq(title.owner, handler.titleLastSettlementNextOwner(titleId))',
    'UniverseRegistryInvariantHandler.guardianSetPaused.selector',
    'UniverseRegistryInvariantHandler.guardianPausedRegistrationAttempt.selector',
    'DefinitionRegistryInvariantHandler.guardianSetPaused.selector',
    'DefinitionRegistryInvariantHandler.guardianPausedRegistrationAttempt.selector',
    'assertEq(universe.paused(), handler.expectedPaused())',
    'assertEq(definitions.paused(), handler.expectedPaused())',
    'assertEq(handler.pausedRegistrationSuccesses(), 0)',
    'adversaryDuplicateSession',
    'adversaryFinalBalanceRootMismatch',
    'adversaryEmptyParticipantSettlement',
    'adversaryDuplicateParticipantSettlement',
    'adversaryZeroParticipantSettlement',
    'invalidParticipantMutationSuccesses',
    'assertEq(handler.invalidParticipantMutationSuccesses(), 0)',
    'adversaryDuplicateSettlementReplay',
    'duplicateSettlementReplayMutationSuccesses',
    'assertEq(handler.duplicateSettlementReplayMutationSuccesses(), 0)',
    'SettlementTitleIntegrationInvariantHandler.adversaryDuplicateSettlementReplay.selector',
    'SettlementTitleIntegrationInvariantHandler.adversaryEmptyParticipantSettlement.selector',
    'SettlementTitleIntegrationInvariantHandler.adversaryDuplicateParticipantSettlement.selector',
    'SettlementTitleIntegrationInvariantHandler.adversaryZeroParticipantSettlement.selector',
    'SettlementRegistryInvariantHandler.guardianSetPaused.selector',
    'SettlementRegistryInvariantHandler.guardianPausedSettlementRecordAttempt.selector',
    'assertEq(settlements.paused(), handler.expectedPaused())',
    'assertEq(handler.pausedSettlementRecordSuccesses(), 0)',
    'expectedSessionSettled',
    'TitleRegistryInvariantHandler',
    'guardianSetPaused',
    'guardianPausedMetadataWriteAttempt',
    'pausedMetadataMutationSuccesses',
    'expectedPaused',
    'setSettlementOperator',
    'settleTitleTransfer',
    'adversarySetSettlementOperator',
    'adversarySettlementTransfer',
    'assertEq(titles.paused(), handler.expectedPaused())',
    'assertEq(handler.pausedMetadataMutationSuccesses(), 0)',
    'invariant_titleSettlementOperatorMatchesHandlerModel',
    'GovernanceProposalRegistryInvariantHandler',
    'GovernanceProposalRegistryInvariantTest',
    'invariant_proposalRecordsRemainSelfConsistent',
    'guardianSetSettlementPaused',
    'guardianSetTitlePaused',
    'guardianPausedSettlementRecordAttempt',
    'guardianPausedTitleMetadataWriteAttempt',
    'pausedSettlementRecordSuccesses',
    'pausedTitleMetadataMutationSuccesses',
    'assertEq(settlements.paused(), handler.expectedSettlementsPaused())',
    'assertEq(titles.paused(), handler.expectedTitlesPaused())',
    'adversaryCastDuplicateVote',
    'adversaryCastBeforeWindow',
    'adversaryCastAfterWindow',
    'voteMissingProposal',
    'setMissingProposalStatus',
    'missingProposalMutationSuccesses',
    'assertEq(handler.missingProposalMutationSuccesses(), 0)',
    'adversaryCreateWhilePaused',
    'GovernanceProposalRegistryInvariantHandler.guardianSetPaused.selector',
    'GovernanceProposalRegistryInvariantHandler.guardianPausedProposalCreateAttempt.selector',
    'GovernanceProposalRegistryInvariantHandler.guardianPausedVoteAttempt.selector',
    'pausedProposalCreateSuccesses',
    'pausedVoteSuccesses',
    'assertEq(proposals.paused(), handler.expectedPaused())',
    'assertEq(handler.pausedProposalCreateSuccesses(), 0)',
    'assertEq(handler.pausedVoteSuccesses(), 0)',
    'proposals.setPaused(true)',
]:
    assert term in registry_invariant, f'Settlement registry invariant missing term: {term}'

settlement_tests = (ROOT / 'chain/contracts/test/SettlementRegistry.t.sol').read_text(encoding='utf-8')
for term in [
    'testFuzzComputeSettlementIdIsDeterministicAndInputScoped',
    'CanonicalTypes.SettlementKind otherKind',
    'changedInput.kind = otherKind',
    'changedInput.sessionId = otherSessionId',
    'changedInput.commandLogHash = otherCommandLogHash',
    'changedInput.replayHash = otherReplayHash',
    'changedInput.resultHash = otherResultHash',
    'changedInput.rewardRoot = otherRewardRoot',
    'changedInput.finalBalanceRoot = otherFinalBalanceRoot',
    'changedInput.validatorEvidenceHash = otherValidatorEvidenceHash',
    'changedInput.salt = otherSalt',
    'assertTrue(first != differentKind)',
    'assertTrue(first != differentSession)',
    'assertTrue(first != differentCommandLog)',
    'assertTrue(first != differentReplay)',
    'assertTrue(first != differentResult)',
    'assertTrue(first != differentReward)',
    'assertTrue(first != differentFinalBalanceRoot)',
    'assertTrue(first != differentValidatorEvidence)',
    'assertTrue(first != differentSalt)',
]:
    assert term in settlement_tests, f'SettlementRegistry settlement-id input-scoping property test missing term: {term}'

for term in [
    'testFuzzComputeNextBalanceRootIsDeterministicAndInputScoped',
    'settlements.computeNextBalanceRoot(previousRoot, account, assetId, finalBalance)',
    'settlements.computeNextBalanceRoot(otherPreviousRoot, account, assetId, finalBalance)',
    'settlements.computeNextBalanceRoot(previousRoot, otherAccount, assetId, finalBalance)',
    'settlements.computeNextBalanceRoot(previousRoot, account, otherAssetId, finalBalance)',
    'settlements.computeNextBalanceRoot(previousRoot, account, assetId, otherFinalBalance)',
    'assertTrue(first != differentPrevious)',
    'assertTrue(first != differentAccount)',
    'assertTrue(first != differentAsset)',
    'assertTrue(first != differentFinalBalance)',
]:
    assert term in settlement_tests, f'SettlementRegistry balance-root input-scoping property test missing term: {term}'

for term in [
    'testFuzzOrderedMultiAssetBalanceDeltasEmitAndPreserveRoot',
    'ordered-multi-asset-session',
    'EconomyBalanceChanged',
    'SettlementRecorded',
    'assertEq(recordedSettlementId, settlementId)',
    'assertEq(record.balanceDeltaCount, deltas.length)',
]:
    assert term in settlement_tests, f'SettlementRegistry ordered multi-asset settlement property test missing term: {term}'

for term in [
    'testFuzzDuplicateSettlementReplayDoesNotMutateSettlementState',
    'SettlementAlreadyExists',
    'SessionAlreadySettled',
    '_assertSettlementRecordUnchanged',
    'assertFalse(settlements.settlementExists(replaySettlementId))',
    'assertEq(settlements.balanceOf(ALICE, CREDIT_ASSET), startingCredit)',
]:
    assert term in settlement_tests, f'SettlementRegistry duplicate replay atomicity test missing term: {term}'

for term in [
    'testFuzzInvalidSettlementAuthorizationDoesNotMutateSettlementState',
    'UNAPPROVED_VALIDATOR',
    'NotValidatorOrGovernance',
    'ValidatorNotApproved',
    'assertFalse(settlements.sessionSettled(badInput.sessionId))',
    'assertEq(settlements.balanceOf(ALICE, CREDIT_ASSET), startingCredit)',
]:
    assert term in settlement_tests, f'SettlementRegistry authorization atomicity test missing term: {term}'

for term in [
    'testFuzzInvalidSettlementInputDoesNotMutateSettlementState',
    'SettlementKind.Unknown',
    'EmptySettlementField',
    'EmptyEvidenceUri',
    'BalanceDeltaRequired',
    'badInput.evidenceUri = ""',
    'assertFalse(settlements.sessionSettled(badInput.sessionId))',
    'assertEq(settlements.balanceOf(ALICE, CREDIT_ASSET), startingCredit)',
]:
    assert term in settlement_tests, f'SettlementRegistry invalid-input atomicity test missing term: {term}'

for term in [
    'testFuzzInvalidParticipantSetDoesNotMutateSettlementState',
    'ParticipantRequired',
    'DuplicateParticipant',
    'ZeroParticipant',
    'assertFalse(settlements.isSettlementParticipant(badSettlementId, ALICE))',
    'assertEq(settlements.balanceOf(ALICE, CREDIT_ASSET), startingCredit)',
]:
    assert term in settlement_tests, f'SettlementRegistry participant atomicity test missing term: {term}'

for term in [
    'testFuzzInvalidBalanceDeltaDoesNotMutateSettlementState',
    'BalanceDeltaAccountZero',
    'BalanceDeltaAssetMissing',
    'BalanceDeltaReasonMissing',
    'ZeroBalanceDelta',
    'BalanceDeltaParticipantMissing',
    'UNAPPROVED_VALIDATOR',
    'assertFalse(settlements.isSettlementParticipant(badSettlementId, ALICE))',
    'assertEq(settlements.balanceOf(UNAPPROVED_VALIDATOR, CREDIT_ASSET), 0)',
]:
    assert term in settlement_tests, f'SettlementRegistry invalid-delta atomicity test missing term: {term}'

for term in [
    'testFuzzBalanceDeltaUnderflowDoesNotMutateSettlementState',
    'BalanceDeltaUnderflow',
    'attemptedDebit',
    'assertFalse(settlements.settlementExists(badSettlementId))',
    'assertFalse(settlements.sessionSettled(badInput.sessionId))',
    'assertEq(settlements.balanceOf(ALICE, CREDIT_ASSET), startingCredit)',
    '_assertSettlementRecordUnchanged',
]:
    assert term in settlement_tests, f'SettlementRegistry underflow atomicity test missing term: {term}'

for term in [
    'testFuzzPausedSettlementDoesNotMutateSettlementState',
    'UniverseAccess.Paused.selector',
    'settlements.setPaused(true)',
    'assertTrue(settlements.paused())',
    'assertFalse(settlements.settlementExists(pausedSettlementId))',
    'assertFalse(settlements.sessionSettled(pausedInput.sessionId))',
    'assertEq(settlements.balanceOf(ALICE, CREDIT_ASSET), startingCredit)',
    '_assertSettlementRecordUnchanged',
]:
    assert term in settlement_tests, f'SettlementRegistry pause atomicity test missing term: {term}'

for term in [
    'testFuzzInvalidSettlementAuthorityMutationDoesNotMutateState',
    'setValidator',
    'setSettlementOperator',
    'validators(VALIDATOR)',
    'validators(UNAPPROVED_VALIDATOR)',
    'settlementOperator()',
    'NotGovernance',
    'ZeroAddress',
]:
    assert term in settlement_tests, f'SettlementRegistry settlement-authority atomicity test missing term: {term}'

for term in [
    'testFuzzValidatorStatusEventsAndSettlementState',
    'ValidatorStatusChanged',
    'settlements.setValidator(approvedValidator, true)',
    'settlements.setValidator(VALIDATOR, false)',
    'assertTrue(settlements.validators(approvedValidator))',
    'assertFalse(settlements.validators(VALIDATOR))',
    'NotValidatorOrGovernance.selector, VALIDATOR',
    'vm.prank(approvedValidator)',
    'approvedInput.validator = approvedValidator',
    'assertEq(approvedRecord.validator, approvedValidator)',
    '_assertSettlementRecordUnchanged(beforeRecord, settlements.getSettlement(settlementId))',
]:
    assert term in settlement_tests, f'SettlementRegistry validator-status event/state property test missing term: {term}'

for term in [
    'testFuzzSettlementOperatorRotationEmitsAndPreservesRecords',
    'SettlementOperatorUpdated',
    'titles.setSettlementOperator(nextOperator)',
    'assertEq(titles.settlementOperator(), nextOperator)',
    'TitleRegistry.NotSettlementOperatorOrGovernance.selector',
    'vm.prank(nextOperator)',
    'TitleSettlementTransferred',
    'assertEq(titleAfter.owner, nextOwner)',
    'assertGt(titleAfter.updatedAt, titleBefore.updatedAt)',
    '_assertSettlementRecordUnchanged(settlementBefore, nextSettlements.getSettlement(settlementId))',
    '_assertTitleIdentityUnchanged(titleBefore, titles.getTitle(titleId))',
]:
    assert term in settlement_tests, f'SettlementRegistry settlement-operator event/state property test missing term: {term}'

for term in [
    'testFuzzTitleSettlementTransferEmitsAndPreservesIdentity',
    'TitleSettlementTransferred',
    '"title-settlement-event"',
    'assertGt(afterRecord.updatedAt, beforeRecord.updatedAt)',
    '_assertSettlementRecordUnchanged(settlementBefore, settlementAfter)',
    'assertEq(settlements.balanceOf(ALICE, CREDIT_ASSET), credit)',
]:
    assert term in settlement_tests, f'SettlementRegistry positive title settlement property test missing term: {term}'

for term in [
    'testFuzzInvalidTitleSettlementTransferDoesNotMutateTitleState',
    'NotSettlementOperatorOrGovernance',
    'NotTransferable',
    'ZeroAddress',
    'EmptySettlementId',
    'SettlementNotTitleTransfer',
    'SettlementParticipantMissing',
    'assertEq(afterRecord.owner, beforeRecord.owner)',
    'assertEq(afterRecord.updatedAt, beforeRecord.updatedAt)',
]:
    assert term in settlement_tests, f'SettlementRegistry title-transfer atomicity test missing term: {term}'

for term in [
    'testFuzzPausedTitleSettlementTransferDoesNotMutateTitleState',
    'titles.setPaused(true)',
    'UniverseAccess.Paused.selector',
    'assertTrue(titles.paused())',
    'assertEq(afterRecord.owner, beforeRecord.owner)',
    'assertEq(afterRecord.atRisk, beforeRecord.atRisk)',
    'assertEq(afterRecord.updatedAt, beforeRecord.updatedAt)',
]:
    assert term in settlement_tests, f'SettlementRegistry paused title-transfer atomicity test missing term: {term}'

registry_lifecycle_tests = (ROOT / 'chain/contracts/test/RegistryLifecycle.t.sol').read_text(encoding='utf-8')
for term in [
    'testFuzzInvalidAccessControlMutationDoesNotMutateAuthority',
    'transferGovernance',
    'setGuardian',
    'setPaused',
    'ZeroAddress',
    'NotGuardianOrGovernance',
    'assertEq(universe.governance(), beforeGovernance)',
    'assertEq(universe.guardian(), beforeGuardian)',
    'assertEq(universe.paused(), beforePaused)',
]:
    assert term in registry_lifecycle_tests, f'RegistryLifecycle access-control atomicity test missing term: {term}'

for term in [
    'testFuzzAccessControlAuthorityEventsAndState',
    'GovernanceTransferred',
    'GuardianUpdated',
    'PauseStatusChanged',
    'universe.setGuardian(nextGuardian)',
    'universe.setPaused(true)',
    'universe.setPaused(false)',
    'universe.transferGovernance(nextGovernance)',
    'vm.expectRevert(UniverseAccess.NotGovernance.selector)',
    'vm.prank(nextGovernance)',
    'assertEq(universe.governance(), nextGovernance)',
    'assertEq(universe.guardian(), initialGuardian)',
    'assertFalse(universe.paused())',
]:
    assert term in registry_lifecycle_tests, f'RegistryLifecycle access-control event/state property test missing term: {term}'

for term in [
    'testFuzzDirectTitleTransferEmitsAndPreservesIdentity',
    'TitleTransferred',
    'vm.expectEmit(true, true, true, true, address(titles))',
    'titles.transferTitle(titleId, nextOwner)',
    'assertEq(afterRecord.owner, nextOwner)',
    'assertEq(afterRecord.titleId, beforeRecord.titleId)',
    'assertEq(afterRecord.manifestHash, beforeRecord.manifestHash)',
    'assertGt(afterRecord.updatedAt, beforeRecord.updatedAt)',
]:
    assert term in registry_lifecycle_tests, f'RegistryLifecycle direct title-transfer property test missing term: {term}'

for term in [
    'testFuzzInvalidDirectTitleTransferDoesNotMutateTitleState',
    'NotTitleOwner',
    'NotTransferable',
    'ZeroAddress',
    'Paused',
    '_assertTitleRecordUnchanged(beforeRecord, afterRecord)',
    'assertEq(actual.owner, expected.owner)',
    'assertEq(actual.updatedAt, expected.updatedAt)',
]:
    assert term in registry_lifecycle_tests, f'RegistryLifecycle direct title-transfer atomicity test missing term: {term}'

for term in [
    'testFuzzTitleMetadataWritesEmitAndPreserveIdentity',
    'TitleRiskStatusChanged',
    'TitleLocationUpdated',
    'vm.expectEmit(true, false, false, true, address(titles))',
    'vm.expectEmit(true, true, false, true, address(titles))',
    'titles.setTitleRisk(titleId, true)',
    'titles.setTitleLocation(titleId, nextLocation)',
    'assertEq(riskRecord.locationId, beforeRecord.locationId)',
    'assertEq(locationRecord.locationId, nextLocation)',
    'assertEq(locationRecord.owner, beforeRecord.owner)',
    'assertGt(locationRecord.updatedAt, riskRecord.updatedAt)',
]:
    assert term in registry_lifecycle_tests, f'RegistryLifecycle title-metadata property test missing term: {term}'

for term in [
    'testFuzzInvalidTitleMetadataMutationDoesNotMutateTitleState',
    'setTitleRisk',
    'setTitleLocation',
    'NotGovernance',
    'TitleNotFound',
    'testGuardianPauseBlocksRegistryTitleAndProposalWrites',
    'titles.setPaused(true)',
    'UniverseAccess.Paused.selector',
    '_assertTitleRecordUnchanged(beforeRecord, afterRecord)',
    'assertEq(actual.locationId, expected.locationId)',
    'assertEq(actual.atRisk, expected.atRisk)',
    'assertEq(actual.updatedAt, expected.updatedAt)',
    'assertFalse(titles.titleExists(targetTitleId))',
]:
    assert term in registry_lifecycle_tests, f'RegistryLifecycle title-metadata atomicity test missing term: {term}'

for term in [
    'testFuzzTitleCreationEmitsAndPersistsRecord',
    'TitleCreated',
    'vm.expectEmit(true, true, true, true, address(titles))',
    'keccak256(abi.encode(kind, definitionId, locationId, owner, manifestHash, salt))',
    'assertEq(titleId, expectedTitleId)',
    'assertTrue(titles.titleExists(titleId))',
    'assertEq(createdRecord.owner, owner)',
    'assertEq(createdRecord.manifestHash, manifestHash)',
    'assertFalse(createdRecord.atRisk)',
    'assertTrue(createdRecord.active)',
    'assertEq(createdRecord.updatedAt, createdRecord.createdAt)',
]:
    assert term in registry_lifecycle_tests, f'RegistryLifecycle title-creation property test missing term: {term}'

for term in [
    'testFuzzTitleIdIsDeterministicAndInputScoped',
    'CanonicalTypes.TitleKind otherKind',
    '_differentHash(otherDefinitionId, definitionId, "title-id-other-definition")',
    '_differentHash(otherLocationId, locationId, "title-id-other-location")',
    '_differentAddress(_usableAuthority(otherOwnerCandidate, BOB), owner, BOB)',
    '_differentHash(otherManifestHash, manifestHash, "title-id-other-manifest")',
    '_differentHash(otherSalt, salt, "title-id-other-salt")',
    'assertEq(expectedTitleId, expectedTitleIdRepeat)',
    'assertTrue(titleId != differentKind)',
    'assertTrue(titleId != differentDefinition)',
    'assertTrue(titleId != differentLocation)',
    'assertTrue(titleId != differentOwner)',
    'assertTrue(titleId != differentManifest)',
    'assertTrue(titleId != differentSalt)',
]:
    assert term in registry_lifecycle_tests, f'RegistryLifecycle title-id input-scoping property test missing term: {term}'

for term in [
    'testFuzzInvalidTitleCreationDoesNotMutateTitleExistence',
    'TitleAlreadyExists',
    'TitleNotFound',
    'EmptyManifestHash',
    'InvalidTitleKind',
    'TitleKind.Unknown',
    'assertFalse(titles.titleExists(expectedTitleId))',
    '_assertTitleRecordUnchanged(beforeRecord, afterRecord)',
    'assertEq(actual.owner, expected.owner)',
    'assertEq(actual.updatedAt, expected.updatedAt)',
]:
    assert term in registry_lifecycle_tests, f'RegistryLifecycle title-creation atomicity test missing term: {term}'

for term in [
    'testFuzzCanonLifecycleEmitsAndPreservesRecords',
    'CanonRecordRegistered',
    'CanonRecordStatusChanged',
    'CanonRecordSuperseded',
    'universe.computeRecordId(kind, parentId, previousManifestHash, creator, previousSalt)',
    'universe.registerCanonRecord(',
    'universe.setCanonStatus(previousId, CanonicalTypes.CanonStatus.Active, activatedAt)',
    'universe.supersedeCanonRecord(previousId, replacementId)',
    'assertEq(uint256(activeRecord.status), uint256(CanonicalTypes.CanonStatus.Active))',
    'assertEq(activeRecord.activatedAt, activatedAt)',
    '_assertCanonRecordUnchanged(replacementBefore, universe.getCanonRecord(replacementId))',
    'assertEq(uint256(supersededRecord.status), uint256(CanonicalTypes.CanonStatus.Superseded))',
    'assertEq(replacementAfter.supersedes, previousId)',
    'assertEq(replacementAfter.createdAt, replacementBefore.createdAt)',
]:
    assert term in registry_lifecycle_tests, f'RegistryLifecycle canon lifecycle property test missing term: {term}'

for term in [
    'testFuzzInvalidCanonMutationDoesNotMutateRecords',
    'RecordNotFound',
    'InvalidSupersession',
    'NotGovernance',
    '_assertCanonRecordUnchanged',
    'assertFalse(universe.recordExists(missingId))',
]:
    assert term in registry_lifecycle_tests, f'RegistryLifecycle canon mutation atomicity test missing term: {term}'

for term in [
    'testFuzzDefinitionRegistrationEmitsAndPersistsCanonRecord',
    'CanonRecordRegistered',
    'DefinitionRegistered',
    'definitions.computeRecordId(kind, scopeId, manifestHash, creator, salt)',
    'vm.expectEmit(true, true, true, true, address(definitions))',
    'definitions.registerDefinition(',
    'assertEq(definitionId, expectedDefinitionId)',
    'assertTrue(definitions.recordExists(definitionId))',
    'assertEq(record.parentId, scopeId)',
    'assertEq(record.manifestHash, manifestHash)',
    'assertEq(keccak256(bytes(record.contentUri)), keccak256(bytes(contentUri)))',
    'assertEq(uint256(record.status), uint256(CanonicalTypes.CanonStatus.Approved))',
    'assertEq(record.creator, creator)',
    'assertEq(record.activatedAt, 0)',
]:
    assert term in registry_lifecycle_tests, f'RegistryLifecycle definition registration property test missing term: {term}'

for term in [
    'testTypedDefinitionRegistrationsPreserveKindAndScope',
    '_registerTypedDefinitionAndAssert(',
    'definitions.registerSpeciesDefinition(scopeId, manifestHash, contentUri, 1, 1, salt)',
    'definitions.registerClassDefinition(scopeId, manifestHash, contentUri, 1, 1, salt)',
    'definitions.registerItemDefinition(scopeId, manifestHash, contentUri, 1, 1, salt)',
    'definitions.registerLawRuleset(scopeId, manifestHash, contentUri, 1, 1, salt)',
    'definitions.computeRecordId(kind, scopeId, manifestHash, address(this), salt)',
    'emit CanonRecordRegistered(',
    'emit DefinitionRegistered(expectedDefinitionId, kind, scopeId)',
    'assertEq(definitionId, expectedDefinitionId)',
    'assertEq(keccak256(bytes(record.contentUri)), keccak256(bytes(contentUri)))',
    'assertEq(record.schemaVersion, 1)',
    'assertEq(record.rulesetVersion, 1)',
    'assertEq(record.activatedAt, 0)',
]:
    assert term in registry_lifecycle_tests, f'RegistryLifecycle typed definition wrapper event/metadata property test missing term: {term}'

for term in [
    'testFuzzInvalidDefinitionRegistrationDoesNotMutateRecords',
    'QuestDefinition',
    'EmptyManifestHash',
    'InvalidContentKind',
    'ContentKind.Unknown',
    'RecordAlreadyExists',
    'Paused',
    'assertFalse(definitions.recordExists(expectedDefinitionId))',
    '_assertCanonRecordUnchanged(beforeRecord, definitions.getCanonRecord(expectedDefinitionId))',
]:
    assert term in registry_lifecycle_tests, f'RegistryLifecycle definition registration atomicity test missing term: {term}'

for term in [
    'testFuzzComputeRecordIdIsDeterministicAndInputScoped',
    'vm.assume(parentId != otherParentId)',
    'vm.assume(manifestHash != otherManifestHash)',
    'vm.assume(creator != otherCreator)',
    'vm.assume(salt != otherSalt)',
    'CanonicalTypes.ContentKind otherKind',
    'bytes32 differentKind = universe.computeRecordId(otherKind, parentId, manifestHash, creator, salt)',
    'bytes32 differentParent = universe.computeRecordId(kind, otherParentId, manifestHash, creator, salt)',
    'bytes32 differentManifest = universe.computeRecordId(kind, parentId, otherManifestHash, creator, salt)',
    'bytes32 differentCreator = universe.computeRecordId(kind, parentId, manifestHash, otherCreator, salt)',
    'bytes32 differentSalt =',
    'assertEq(first, second)',
    'assertTrue(first != differentKind)',
    'assertTrue(first != differentParent)',
    'assertTrue(first != differentManifest)',
    'assertTrue(first != differentCreator)',
    'assertTrue(first != differentSalt)',
]:
    assert term in registry_lifecycle_tests, f'RegistryLifecycle computeRecordId input-scoping property test missing term: {term}'

for term in [
    'testFuzzUniverseHierarchyRegistrationsPreserveTypedParents',
    '_registerHierarchyRecord(',
    'bytes32 expectedRecordId =',
    'universe.computeRecordId(kind, parentId, manifestHash, address(this), salt)',
    'emit CanonRecordRegistered(',
    'assertEq(recordId, expectedRecordId)',
    '_assertCanonRecord(recordId, kind, parentId)',
    '_assertCanonRecordMetadata(recordId, manifestHash, contentUri)',
    'universe.registerUniverseRoot(manifestHash, contentUri, 1, 1, salt)',
    'universe.registerZone(parentId, manifestHash, contentUri, 1, 1, salt)',
    'assertEq(record.schemaVersion, 1)',
    'assertEq(record.rulesetVersion, 1)',
    'assertEq(record.activatedAt, 0)',
]:
    assert term in registry_lifecycle_tests, f'RegistryLifecycle universe hierarchy event/metadata property test missing term: {term}'

for term in [
    'testFuzzProposalCreationEmitsAndPersistsInitialState',
    'ProposalCreated',
    'proposals.createProposal(',
    'keccak256(abi.encode(targetRecordId, manifestHash, proposer, salt))',
    'vm.expectEmit(true, true, true, true, address(proposals))',
    'emit ProposalCreated(',
    'assertEq(proposalId, expectedProposalId)',
    'assertTrue(proposals.proposalExists(proposalId))',
    'assertFalse(proposals.hasVoted(proposalId, proposer))',
    'assertEq(proposal.proposer, proposer)',
    'assertEq(proposal.votingStartsAt, votingStartsAt)',
    'assertEq(proposal.votingEndsAt, votingEndsAt)',
    'assertEq(proposal.yesVotes, 0)',
    'assertEq(proposal.noVotes, 0)',
    'assertEq(uint256(proposal.status), uint256(CanonicalTypes.CanonStatus.Proposed))',
]:
    assert term in registry_lifecycle_tests, f'RegistryLifecycle proposal creation event/state property test missing term: {term}'

for term in [
    'testFuzzProposalIdIsDeterministicAndInputScoped',
    '_differentHash(otherTargetRecordId, targetRecordId, "proposal-id-other-target")',
    '_differentHash(otherManifestHash, manifestHash, "proposal-id-other-manifest")',
    '_differentAddress(_usableAuthority(otherProposerCandidate, ALICE), address(this), ALICE)',
    '_differentHash(otherSalt, salt, "proposal-id-other-salt")',
    'assertEq(expectedProposalId, expectedProposalIdRepeat)',
    'assertTrue(proposalId != differentTarget)',
    'assertTrue(proposalId != differentManifest)',
    'assertTrue(proposalId != differentSalt)',
    'assertTrue(proposalId != differentProposer)',
]:
    assert term in registry_lifecycle_tests, f'RegistryLifecycle proposal-id input-scoping property test missing term: {term}'

for term in [
    'testFuzzProposalStatusChangeEmitsAndPreservesProposalFields',
    'ProposalStatusChanged',
    'proposals.setProposalStatus(proposalId, nextStatus)',
    'vm.expectEmit(true, false, false, true, address(proposals))',
    'emit ProposalStatusChanged(proposalId, CanonicalTypes.CanonStatus.Proposed, nextStatus)',
    'CanonicalTypes.ProposalRecord memory beforeStatus = proposals.getProposal(proposalId)',
    'assertEq(afterStatus.targetRecordId, beforeStatus.targetRecordId)',
    'assertEq(afterStatus.manifestHash, beforeStatus.manifestHash)',
    'assertEq(afterStatus.proposer, beforeStatus.proposer)',
    'assertEq(afterStatus.votingStartsAt, beforeStatus.votingStartsAt)',
    'assertEq(afterStatus.votingEndsAt, beforeStatus.votingEndsAt)',
    'assertEq(afterStatus.yesVotes, beforeStatus.yesVotes)',
    'assertEq(afterStatus.noVotes, beforeStatus.noVotes)',
    'assertEq(uint256(afterStatus.status), uint256(nextStatus))',
]:
    assert term in registry_lifecycle_tests, f'RegistryLifecycle proposal status-change event/state property test missing term: {term}'

for term in [
    'testFuzzInvalidProposalMutationDoesNotMutateRecords',
    'ProposalAlreadyExists',
    'ProposalNotFound',
    'AlreadyVoted',
    'VotingClosed',
    'ZeroVoteWeight',
    'vm.warp(uint256(closesAt) + 1)',
    'proposals.setPaused(true)',
    '_assertProposalRecordUnchanged',
    'assertFalse(proposals.proposalExists(expectedProposalId))',
    'assertFalse(proposals.hasVoted(expectedProposalId, voter))',
]:
    assert term in registry_lifecycle_tests, f'RegistryLifecycle proposal mutation atomicity test missing term: {term}'

for term in [
    'testFuzzProposalSignalVotesAccumulateWithoutSettlingStatus',
    'ProposalVoteCast',
    'vm.expectEmit(true, true, false, true, address(proposals))',
    'emit ProposalVoteCast(proposalId, address(this), true, yesWeight)',
    'emit ProposalVoteCast(proposalId, voter, false, noWeight)',
    'CanonicalTypes.ProposalRecord memory beforeVote = proposals.getProposal(proposalId)',
    'assertEq(proposal.targetRecordId, beforeVote.targetRecordId)',
    'assertEq(proposal.manifestHash, beforeVote.manifestHash)',
    'assertEq(proposal.proposer, beforeVote.proposer)',
    'assertEq(proposal.votingStartsAt, beforeVote.votingStartsAt)',
    'assertEq(proposal.votingEndsAt, beforeVote.votingEndsAt)',
    'assertEq(uint256(proposal.status), uint256(CanonicalTypes.CanonStatus.Proposed))',
]:
    assert term in registry_lifecycle_tests, f'RegistryLifecycle proposal signal-vote event/state property test missing term: {term}'

manifest_trust_bundle = (ROOT / 'content/manifest-trust/phase21_manifest_trust_bundle_20260606.json').read_text(encoding='utf-8')
for term in [
    'phase21.manifest_trust_bundle.v1',
    'LOCAL_MANIFEST_TRUST_BUNDLE_NOT_PRODUCTION_ROOT',
    'phase09_gui_dev_manifest',
    'phase14_visual_style_manifest',
    'phase06_canon_manifest',
    'phase21_gameplay_scene_content_manifest',
    'spki-base64:',
    'clientCanPromoteTrustRoot',
    'clientCanSettleCanon',
]:
    assert term in manifest_trust_bundle, f'manifest trust bundle missing term: {term}'

manifest_trust_tool = (ROOT / 'tools/manifest-trust/phase21_manifest_trust_bundle_20260606.ts').read_text(encoding='utf-8')
for term in [
    'phase21.manifest_trust_bundle_report.v1',
    'non_canonical_manifest_trust_bundle_validator',
    'computePhase21ManifestTrustBundleReportHash',
    'reportHash',
    'trusted_record_payload_hash_mismatch',
    'trusted_record_signature_verified',
    'trusted_record_signature_verification_failed',
    'bundle_missing_required_manifest_kinds',
    'policy_allows_client_trust_root_promotion',
    'production_trust_roots_chain_registration_and_audits_required',
]:
    assert term in manifest_trust_tool, f'manifest trust validator missing term: {term}'

schema_fixture_matrix_tool = (ROOT / 'tools/schema/phase21_schema_fixture_matrix_20260608.ts').read_text(encoding='utf-8')
for term in [
    'phase21.schema_fixture_matrix.v1',
    'non_canonical_repo_json_schema_validator',
    'repo_json_schema_validation_uses_ajv_2020',
    'all_schema_fixture_pairs_valid',
    'required_schema_fixture_phases_covered',
    'all_content_schemas_have_fixture_pairs',
    'schemaInventoryCount',
    'uncoveredSchemaPaths',
    'production_content_review_required',
    'deployed_validator_schema_enforcement_required_for_live_services',
    'platform_approval_required_for_release_content',
    'content/schemas/canon_manifest_phase06.schema.json',
    'content/schemas/on_chain_record_phase07.schema.json',
    'content/schemas/world_sync_event_phase08_20260521.schema.json',
    'content/schemas/network_command_phase15_20260521.schema.json',
    'content/schemas/telemetry_report_phase18_20260521.schema.json',
    'reportHash: string',
    'computePhase21SchemaFixtureMatrixReportHash',
]:
    assert term in schema_fixture_matrix_tool, f'schema fixture matrix missing term: {term}'

phase09_capability_detector = (ROOT / 'engine/gui-runtime/phase09_platform_capability_detector_20260521.gd').read_text(encoding='utf-8')
for term in [
    'phase09.platform_capability_snapshot.v1',
    'phase09.platform_manifest_support.v1',
    'CLIENT_PLATFORM_CAPABILITY_DETECTION_NOT_CERTIFICATION',
    'platform_capability_snapshot',
    'manifest_support_report',
    'phase09_manifest_platform_supported',
    'phase09_platform_capability_detection_preserves_non_canonical_boundary',
    'manifest_claims_canonical_authority',
]:
    assert term in phase09_capability_detector, f'Phase 09 platform capability detector missing term: {term}'

phase09_gui_manifest_status_endpoint = (ROOT / 'indexer/api/phase09_gui_manifest_status_endpoint_20260607.ts').read_text(encoding='utf-8')
for term in [
    'phase09.gui_manifest_status.v1',
    '/phase09/gui-manifest/status',
    'non_canonical_gui_manifest_status_api',
    'trustedRecordStatus',
    'verified_local_fixture',
    'gui_manifest_status_is_indexer_metadata_not_canonical_authority',
    'production_trust_roots_chain_registration_and_platform_review_required',
]:
    assert term in phase09_gui_manifest_status_endpoint, f'Phase 09 GUI manifest status endpoint missing term: {term}'

phase08_service_runtime = (ROOT / 'indexer/runtime/phase08_indexer_service_runtime_20260524.ts').read_text(encoding='utf-8')
for term in [
    'PHASE09_GUI_MANIFEST_STATUS_PATH',
    'guiManifestStatusEndpoint',
    'Phase09GuiManifestStatusHttpRequest',
    'reportHash: string',
    'computePhase08IndexerServiceRuntimeReportHash',
    'computePhase08IndexerRuntimeConfigReportHash',
]:
    assert term in phase08_service_runtime, f'Phase 08 service runtime missing GUI manifest status route term: {term}'

phase08_runtime_config = (ROOT / 'indexer/runtime/phase08_indexer_runtime_config_20260524.ts').read_text(encoding='utf-8')
for term in [
    'phase08.indexer.runtime.v1',
    'non_canonical_indexer_runtime',
    'reportHash: string',
    'computePhase08IndexerRuntimeConfigReportHash',
]:
    assert term in phase08_runtime_config, f'Phase 08 runtime config missing self-hash term: {term}'

phase08_cache = (ROOT / 'indexer/cache/phase08_verified_universe_cache_20260521.ts').read_text(encoding='utf-8')
for term in [
    'isPhase08Sha256ManifestHash',
    'SHA256_MANIFEST_HASH_PATTERN',
    'sha256:<64 lowercase hex>',
]:
    assert term in phase08_cache, f'Phase 08 cache missing strict manifest hash term: {term}'

for rel in [
    'indexer/persistence/phase08_verified_record_store_20260523.ts',
    'indexer/persistence/phase08_file_verified_record_store_20260523.ts',
    'indexer/persistence/phase08_postgres_verified_record_writer_20260524.ts',
    'indexer/persistence/phase08_postgres_database_dry_run_20260524.ts',
]:
    text = (ROOT / rel).read_text(encoding='utf-8')
    assert 'isPhase08Sha256ManifestHash' in text, f'{rel} missing strict Phase 08 manifest hash helper'
    assert 'startsWith("sha256:")' not in text, f'{rel} still uses prefix-only manifest hash validation'

local_security_evidence_package = (ROOT / 'content/security-fixtures/phase19_local_security_evidence_package_20260606.json').read_text(encoding='utf-8')
for term in [
    'phase19.local_security_evidence_package.v1',
    'LOCAL_SECURITY_EVIDENCE_PACKAGE_NOT_AUDIT',
    'transport_simulation',
    'gameplay_breadth',
    'world_streaming_stress',
    'telemetry_crash_paths',
    'chunk_streaming_telemetry_stress',
    'minimap_render_telemetry',
    'visual_surface_telemetry',
    'host_abuse_reputation_rehearsal',
    'repo_schema_fixture_matrix',
    'phase18.chunk_streaming_stress_telemetry.v1',
    'phase18.minimap_render_telemetry.v1',
    'phase18.visual_surface_telemetry.v1',
    'phase16.host_abuse_reputation_matrix_report.v1',
    'non_canonical_host_abuse_reputation_rehearsal',
    'phase21.schema_fixture_matrix.v1',
    'repo_json_schema_validation_uses_ajv_2020',
    'all_content_schemas_have_fixture_pairs',
    'schema_fixture_matrix_has_no_canonical_authority',
    'schema_fixture_matrix_has_no_settlement_authority',
    'host_high_risk_eligibility_covered',
    'host_ban_state_covered',
    'host_suspension_state_covered',
    'minimap_render_telemetry_is_local_diagnostic_only',
    'visual_surface_telemetry_is_local_diagnostic_only',
    'phase14_visual_surface_is_presentation_evidence_not_final_art',
    'production_telemetry_upload_requires_deployed_privacy_approval',
    'completed_smart_contract_audit',
    'production_penetration_test',
    'legal_security_privacy_signoff',
    '"clientCanApproveAudit": false',
]:
    assert term in local_security_evidence_package, f'local security evidence package missing term: {term}'

local_security_evidence_tool = (ROOT / 'tools/security/phase19_local_security_evidence_package_20260606.ts').read_text(encoding='utf-8')
secret_scan_classifier_tool = (ROOT / 'tools/security/phase21_secret_scan_classifier_20260524.ts').read_text(encoding='utf-8')
for term in [
    'PHASE19_REQUIRED_SECURITY_EVIDENCE_CATEGORIES',
    'phase19.local_security_evidence_package_report.v1',
    'non_canonical_phase19_local_security_evidence_packager',
    'secret_scan_passed',
    'managed_secret_gate_ready',
    'external_scan_audit_gate_ready_for_rehearsal',
    'package_claims_audit_authority',
    'required_markers_missing',
    'chunk_streaming_telemetry_stress',
    'minimap_render_telemetry',
    'visual_surface_telemetry',
    'host_abuse_reputation_rehearsal',
    'repo_schema_fixture_matrix',
    'computePhase19LocalSecurityEvidenceRefHash',
    'reportHash: string',
    'computePhase19LocalSecurityEvidenceReportHash',
    'content_hash_mismatch',
    'redactSecretScanReport',
]:
    assert term in local_security_evidence_tool, f'local security evidence validator missing term: {term}'
for term in [
    'phase21.secret_scan.classification.v1',
    'non_canonical_secret_scan_classifier',
    'reportHash: string',
    'computePhase21SecretScanReportHash',
    'secret_scan_no_unclassified_secret_patterns',
]:
    assert term in secret_scan_classifier_tool, f'Phase 21 secret scan classifier missing self-hash term: {term}'

release_gate_checker_tool = (ROOT / 'tools/release/phase20_release_gate_checker_20260521.ts').read_text(encoding='utf-8')
for term in [
    'phase20.cicd_evidence.v1',
    'phase21.production_evidence.v1',
    'reportHash',
    'computePhase20CiCdEvidenceReportHash',
    'computePhase21ProductionEvidenceReportHash',
    'cicd_evidence_gate_is_not_release_approval',
    'production_evidence_gate_is_not_release_approval',
    'godot_web_evidence_bundle_present',
    'web_browser_matrix_smoke_present',
    'desktop_installer_smoke_evidence_present',
    'mobile_store_readiness_evidence_present',
    'manifest_trust_evidence_present',
    'platform_export_evidence_bundle_present',
    'platform_promotion_evidence_present',
    'promotion_pipeline_evidence_present',
]:
    assert term in release_gate_checker_tool, f'Phase 20/21 release evidence checker missing self-hash term: {term}'

indexer_operations_readiness_tool = (ROOT / 'indexer/operations/phase08_indexer_operations_readiness_20260524.ts').read_text(encoding='utf-8')
for term in [
    'phase08.indexer.operations_readiness.v1',
    'phase08.indexer.deployment_evidence.v1',
    'reportHash',
    'computePhase08IndexerOperationsReadinessReportHash',
    'computePhase08IndexerDeploymentEvidenceReportHash',
    'operations_readiness_is_not_production_approval',
    'indexer_deployment_evidence_is_not_production_approval',
]:
    assert term in indexer_operations_readiness_tool, f'Phase 08/21 indexer operations evidence missing self-hash term: {term}'

indexer_live_wiring_tool = (ROOT / 'indexer/operations/phase08_indexer_live_wiring_gate_20260526.ts').read_text(encoding='utf-8')
for term in [
    'phase08.indexer.live_wiring.v1',
    'non_canonical_indexer_live_wiring_gate',
    'reportHash',
    'computePhase08IndexerLiveWiringReportHash',
    'indexer_live_wiring_gate_is_not_deployment_approval',
]:
    assert term in indexer_live_wiring_tool, f'Phase 08/21 indexer live wiring evidence missing self-hash term: {term}'

managed_secret_gate_tool = (ROOT / 'tools/security/phase21_managed_secret_storage_gate_20260526.ts').read_text(encoding='utf-8')
for term in [
    'phase21.managed_secret_storage.v1',
    'non_canonical_managed_secret_storage_gate',
    'reportHash',
    'computePhase21ManagedSecretStorageReportHash',
    'managed_secret_storage_gate_is_not_secret_provisioning_evidence',
    'managed_secret_storage_ready_for_provisioning',
]:
    assert term in managed_secret_gate_tool, f'Phase 21 managed secret gate missing self-hash term: {term}'

external_scan_audit_gate_tool = (ROOT / 'tools/security/phase21_external_scan_audit_gate_20260526.ts').read_text(encoding='utf-8')
for term in [
    'phase21.external_scan_audit.v1',
    'non_canonical_external_scan_audit_gate',
    'reportHash',
    'computePhase21ExternalScanAuditReportHash',
    'external_scan_audit_gate_is_not_completed_audit_evidence',
    'external_scan_audit_ready_for_rehearsal',
]:
    assert term in external_scan_audit_gate_tool, f'Phase 21 external scan/audit gate missing self-hash term: {term}'

contract_gas_budget_gate_tool = (ROOT / 'tools/contracts/phase21_contract_gas_budget_gate_20260524.ts').read_text(encoding='utf-8')
contract_gas_review_package_tool = (ROOT / 'tools/contracts/phase21_contract_gas_review_package_cli_20260601.ts').read_text(encoding='utf-8')
for term in [
    'phase21.contract.formal_gas_review_readiness.v1',
    'non_canonical_contract_gas_budget_gate',
    'reportHash',
    'computePhase21FormalGasReviewReadinessReportHash',
    'formal_gas_review_readiness_gate_is_not_audit_approval',
    'ready_for_release_review',
]:
    assert term in contract_gas_budget_gate_tool, f'Phase 21 formal gas review gate missing self-hash term: {term}'
for term in [
    'phase21.contract.gas_review_package.v1',
    'non_canonical_contract_gas_review_package',
    'reportHash: string',
    'computePhase21ContractGasReviewPackageReportHash',
    'gas_review_package_is_not_formal_reviewer_approval',
]:
    assert term in contract_gas_review_package_tool, f'Phase 21 gas review package missing self-hash term: {term}'

godot_export_readiness_tool = (ROOT / 'tools/release/phase21_godot_export_readiness_20260525.ts').read_text(encoding='utf-8')
for term in [
    'phase21.godot_export_readiness.v1',
    'non_canonical_godot_export_readiness_gate',
    'reportHash',
    'computePhase21GodotExportReadinessReportHash',
    'godot_export_profiles_are_dev_unsigned_scaffolds',
    'godot_export_signing_material_absent',
]:
    assert term in godot_export_readiness_tool, f'Phase 21 Godot export readiness gate missing self-hash term: {term}'

godot_export_execution_tool = (ROOT / 'tools/release/phase21_godot_export_execution_cli_20260531.ts').read_text(encoding='utf-8')
for term in [
    'phase21.godot_export_execution_cli.v1',
    'phase21.godot_exported_runtime_drift.v1',
    'reportHash',
    'computePhase21GodotExportExecutionReportHash',
    'computePhase21GodotExportedRuntimeDriftReportHash',
    'res://assets/canon/dev_seed_manifest_phase06.json',
    'res://assets/canon/dev_seed_universe_package.json',
    'godot_packaged_canon_package_hash_matches_manifest',
    'godot_packaged_canon_package_matches_repo_source',
    'res://src/exported_runtime/phase15_websocket_transport_adapter_20260608.gd',
    'engine/network-runtime/phase15_websocket_transport_adapter_20260608.gd',
    'godot_exports_are_dev_unsigned_until_signing_notarization_and_platform_review_exist',
    'exported_runtime_drift_is_local_package_integrity_evidence_not_platform_approval',
]:
    assert term in godot_export_execution_tool, f'Phase 21 Godot export execution CLI missing self-hash term: {term}'

platform_export_execution_tool = (ROOT / 'tools/release/phase21_platform_export_execution_gate_20260526.ts').read_text(encoding='utf-8')
for term in [
    'phase21.platform_export_execution.v1',
    'non_canonical_platform_export_execution_gate',
    'reportHash',
    'computePhase21PlatformExportExecutionReportHash',
    'platform_exports_ready_for_review',
    'platform_export_execution_gate_is_not_store_or_release_approval',
]:
    assert term in platform_export_execution_tool, f'Phase 21 platform export execution gate missing self-hash term: {term}'

release_export_manifest = (ROOT / 'tools/release/phase21_release_export_signing_20260531.ts').read_text(encoding='utf-8')
assert 'const SHA256_PATTERN = /^sha256:[a-f0-9]{64}$/;' in release_export_manifest, 'Phase 21 release export manifest must require lowercase SHA-256 evidence'
assert 'const SHA256_PATTERN = /^sha256:[a-f0-9]{64}$/i;' not in release_export_manifest, 'Phase 21 release export manifest must not accept uppercase SHA-256 evidence'
for term in [
    'Phase21ReleaseEvidenceArtifact',
    'releaseEvidenceArtifacts',
    'phase19_local_security_evidence',
    'release_evidence_not_release_approval',
    'phase19_security_evidence_bound_to_release_manifest',
    'release_evidence_hash_invalid',
    'computePhase21ReleaseExportManifestHash',
    'release_manifest_hash_mismatch',
]:
    assert term in release_export_manifest, f'Phase 21 release export manifest missing security evidence term: {term}'

release_manifest_sign_cli = (ROOT / 'tools/release/phase21_release_manifest_sign_cli_20260531.ts').read_text(encoding='utf-8')
for term in [
    'phase21.release_manifest_sign_cli.v1',
    'non_canonical_release_manifest_signer',
    'release_manifest_signature_is_not_release_approval',
    'signature_verification_failed',
    'reportHash',
    'computePhase21ReleaseManifestSignReportHash',
]:
    assert term in release_manifest_sign_cli, f'Phase 21 release manifest signer missing term: {term}'

signed_artifact_gate = (ROOT / 'tools/release/phase21_signed_artifact_evidence_gate_20260526.ts').read_text(encoding='utf-8')
for term in [
    'phase21.signed_artifact_evidence.v1',
    'non_canonical_signed_artifact_evidence_gate',
    'Phase21SignedArtifactReleaseEvidenceRef',
    'releaseEvidenceArtifacts',
    'reportHash',
    'computePhase21SignedArtifactEvidenceReportHash',
    'release_evidence_artifacts_parsed',
    'release_evidence_hash_invalid',
    'release_evidence_path_invalid',
    'release_evidence_authority_invalid',
    'signed_artifact_evidence_gate_is_not_signature_or_release_approval',
    'signed_artifacts_ready_for_review',
]:
    assert term in signed_artifact_gate, f'Phase 21 signed artifact gate missing release evidence/self-hash term: {term}'

signed_artifacts_from_manifest = (ROOT / 'tools/release/phase21_signed_artifact_evidence_from_manifest_cli_20260605.ts').read_text(encoding='utf-8')
for term in [
    'computePhase21ReleaseExportManifestHash',
    'release_manifest_hash_mismatch',
    'release_manifest_hash_verified',
    'releaseEvidenceArtifacts: (manifest.releaseEvidenceArtifacts ?? [])',
    'non_canonical_signed_artifact_evidence_generator',
    'reportHash',
    'computePhase21SignedArtifactEvidenceFromManifestReportHash',
]:
    assert term in signed_artifacts_from_manifest, f'Phase 21 signed artifact generator missing release evidence term: {term}'

signed_artifacts_cli = (ROOT / 'tools/release/phase21_signed_artifact_evidence_cli_20260605.ts').read_text(encoding='utf-8')
for term in [
    'computePhase21ReleaseExportManifestHash',
    'release_manifest_hash_mismatch',
    'signed_artifact_evidence_bound_to_release_manifest',
    'release_evidence_hash_mismatch_with_release_manifest',
    'release_evidence_not_in_release_manifest',
    'reportHash',
    'computePhase21SignedArtifactEvidenceCliReportHash',
]:
    assert term in signed_artifacts_cli, f'Phase 21 signed artifact CLI missing release manifest binding term: {term}'

public_verification_bundle = (ROOT / 'tools/release/phase21_public_verification_bundle_cli_20260531.ts').read_text(encoding='utf-8')
for term in [
    'releaseEvidenceArtifactCount',
    'releaseEvidenceArtifacts',
    'release_evidence_artifacts_bound_to_public_verification',
    'Required Release Evidence',
    'Evidence SHA-256',
    'reportHash',
    'computePhase21PublicVerificationBundleReportHash',
]:
    assert term in public_verification_bundle, f'Phase 21 public verification bundle missing release evidence term: {term}'

release_manifest_from_godot = (ROOT / 'tools/release/phase21_release_manifest_from_godot_export_cli_20260605.ts').read_text(encoding='utf-8')
for term in [
    '--security-evidence-package',
    'PHASE19_SECURITY_EVIDENCE_PACKAGE_JSON',
    'parsePhase19LocalSecurityEvidencePackage',
    'evaluatePhase19LocalSecurityEvidencePackage',
    'phase19_security_evidence_package_loaded',
    'phase19_security_evidence_package_validated_for_release_manifest',
    'phase19_security_evidence_package_not_passed',
    'phase19_security_evidence_missing_chunk_telemetry_stress',
    'phase19_security_evidence_missing_minimap_render_telemetry',
    'phase19_security_evidence_missing_visual_surface_telemetry',
    'phase19_security_evidence_missing_host_abuse_reputation_rehearsal',
    'reportHash',
    'computePhase21ReleaseManifestFromGodotExportReportHash',
]:
    assert term in release_manifest_from_godot, f'Phase 21 release manifest bridge missing security evidence term: {term}'

platform_promotion_evidence = (ROOT / 'tools/release/phase21_godot_platform_promotion_evidence_cli_20260605.ts').read_text(encoding='utf-8')
for term in [
    'phase21.godot_platform_promotion_evidence.v1',
    'computePhase21GodotPlatformPromotionEvidenceReportHash',
    'reportHash',
    'computePhase21ReleaseExportManifestHash',
    'release_manifest_hash_mismatch',
    'release_manifest_phase19_security_evidence_missing',
    'release_manifest_phase19_security_evidence_check_missing',
    'phase19_security_evidence_bound_to_release_manifest',
    '--platform-export-evidence-report',
    'GODOT_PLATFORM_EXPORT_EVIDENCE_JSON',
    'platform_export_evidence_report_path_missing',
    'platform_export_evidence_report_loaded',
    'platform_export_evidence_bound_to_promotion',
    'platform_export_evidence_bundle_hash_verified',
    'platform_export_evidence_report_hash_verified',
    'release_manifest_bound_to_platform_export_evidence',
    'platformEvidenceWebBrowserMatrixSmokeHash',
    'platformEvidenceDesktopInstallerSmokeHash',
    'platformEvidenceMobileStoreReadinessHash',
    'platform_export_evidence_desktop_installer_smoke_not_bound',
    'platform_export_evidence_desktop_installer_smoke_hash_missing',
    'platform_export_evidence_mobile_store_readiness_not_bound',
    'platform_export_evidence_mobile_store_readiness_hash_missing',
    'release_manifest_ready_for_platform_promotion',
    'verification_bundle_release_evidence_count_mismatch',
    'release_evidence_artifacts_bound_to_public_verification',
    'signed_artifact_evidence_release_evidence_hash_mismatch',
    'verification_bundle_release_evidence_hash_mismatch',
]:
    assert term in platform_promotion_evidence, f'Phase 21 platform promotion evidence missing security term: {term}'

promotion_pipeline = (ROOT / 'tools/release/phase21_godot_promotion_pipeline_cli_20260605.ts').read_text(encoding='utf-8')
for term in [
    'phase21.godot_promotion_pipeline.v1',
    'computePhase21GodotPromotionPipelineHash',
    'computePhase21GodotPromotionPipelineReportHash',
    'pipelineHash',
    'reportHash',
    '--security-evidence-package',
    'PHASE19_SECURITY_EVIDENCE_PACKAGE_JSON',
    '--godot-web-smoke-out',
    'GODOT_WEB_SMOKE_REPORT_OUT',
    '--godot-web-browser-matrix-report',
    '--godot-web-browser-matrix-config',
    '--godot-web-browser-matrix-out',
    'GODOT_WEB_BROWSER_MATRIX_REPORT_JSON',
    'GODOT_WEB_BROWSER_MATRIX_CONFIG_JSON',
    'GODOT_WEB_BROWSER_MATRIX_REPORT_OUT',
    '--desktop-installer-smoke-report',
    '--desktop-installer-smoke-out',
    'DESKTOP_INSTALLER_SMOKE_REPORT_JSON',
    'DESKTOP_INSTALLER_SMOKE_REPORT_OUT',
    '--mobile-store-readiness-report',
    '--mobile-store-readiness-out',
    'MOBILE_STORE_READINESS_REPORT_JSON',
    'MOBILE_STORE_READINESS_REPORT_OUT',
    '--godot-web-evidence-report-out',
    '--platform-export-evidence-report-out',
    'security_evidence_package_path_missing',
    'securityEvidencePackagePath: input.securityEvidencePackagePath',
    'godot_web_smoke_report_ambiguous',
    'godot_web_smoke_runtime_missing',
    'godot_web_browser_matrix_output_missing',
    'godotWebBrowserMatrixConfigPath',
    'webSmokeReport',
    'desktopInstallerSmokeReport',
    'mobileStoreReadinessReport',
    'webExportEvidenceReport',
    'webBrowserMatrixReport',
    'platformExportEvidenceReport',
    'web_smoke_stage_executed',
    'web_smoke_report_written',
    'web_smoke_report_supplied',
    'web_browser_matrix_stage_executed',
    'web_browser_matrix_report_written',
    'desktop_installer_smoke_report_ambiguous',
    'desktop_installer_smoke_stage_executed',
    'desktop_installer_smoke_report_written',
    'desktop_installer_smoke_report_supplied',
    'mobile_store_readiness_report_ambiguous',
    'mobile_store_readiness_stage_executed',
    'mobile_store_readiness_report_written',
    'mobile_store_readiness_report_supplied',
    'web_export_evidence_stage_executed',
    'platform_export_evidence_stage_executed',
    'platformExportEvidenceReportPath',
]:
    assert term in promotion_pipeline, f'Phase 21 promotion pipeline missing security evidence term: {term}'

godot_web_export_smoke = (ROOT / 'tools/release/phase21_godot_web_export_smoke_cli_20260605.ts').read_text(encoding='utf-8')
for term in [
    'phase21.godot_web_export_smoke.v1',
    'computePhase21GodotWebExportSmokeReportHash',
    'reportHash',
    'godot_web_export_smoke_is_local_http_probe_not_browser_device_or_platform_approval',
]:
    assert term in godot_web_export_smoke, f'Phase 21 Godot Web export smoke missing report hash term: {term}'

godot_web_browser_smoke = (ROOT / 'tools/release/phase21_godot_web_browser_smoke_cli_20260605.ts').read_text(encoding='utf-8')
for term in [
    'phase21.godot_web_browser_smoke.v1',
    'computePhase21GodotWebBrowserSmokeReportHash',
    'reportHash',
    'godot_web_browser_smoke_is_local_browser_not_device_store_or_platform_approval',
]:
    assert term in godot_web_browser_smoke, f'Phase 21 Godot Web browser smoke missing report hash term: {term}'

godot_web_browser_matrix = (ROOT / 'tools/release/phase21_godot_web_browser_matrix_smoke_cli_20260620.ts').read_text(encoding='utf-8')
for term in [
    'phase21.godot_web_browser_matrix_smoke.v1',
    'non_canonical_godot_web_browser_matrix_smoke',
    'LOCAL_BROWSER_MATRIX_NOT_DEVICE_LAB_OR_PLATFORM_APPROVAL',
    'browser_matrix_config_not_release_approval',
    'browser_matrix_two_browser_families_covered',
    'browser_profile_report_hash_verified',
    'real_device_browser_matrix_smoke',
    'godot_web_browser_matrix_is_local_desktop_smoke_not_real_device_lab',
    'computePhase21GodotWebBrowserMatrixSmokeReportHash',
    'reportHash',
]:
    assert term in godot_web_browser_matrix, f'Phase 21 Godot Web browser matrix missing term: {term}'

gameplay_matrix = (ROOT / 'content/gameplay-fixtures/phase21_gameplay_breadth_matrix_20260606.json').read_text(encoding='utf-8')
for term in [
    'phase21.gameplay_breadth_matrix.v1',
    'CLIENT_GAMEPLAY_FIXTURE_BREADTH_NOT_CANONICAL',
    'ranged_blocked_los',
    'melee_engagement',
    'status_dot_and_stun',
    'multi_objective_extract',
    'retreat_failure',
    'nonlethal_resolution',
    'species_class_equipment_allowed',
    'species_equipment_restricted',
    'skill_requires_level',
    'preview_reward_noncanonical',
    'clientCanApplyOfficialProgression',
    'clientCanSettleCanon',
]:
    assert term in gameplay_matrix, f'gameplay breadth matrix missing term: {term}'

gameplay_tool = (ROOT / 'tools/gameplay/phase21_gameplay_breadth_matrix_20260606.ts').read_text(encoding='utf-8')
for term in [
    'PHASE21_REQUIRED_COMBAT_CASES',
    'PHASE21_REQUIRED_RPG_LEGALITY_CASES',
    'computePhase21GameplayCombatFixtureHash',
    'computePhase21GameplayRpgLegalityFixtureHash',
    'matrix_missing_required_combat_cases',
    'matrix_policy_allows_official_progression',
    'fixture_hash_mismatch',
    'settlement_required_before_official_reward',
    'reportHash',
    'computePhase21GameplayBreadthMatrixReportHash',
]:
    assert term in gameplay_tool, f'gameplay breadth validator missing term: {term}'

phase10_archetype_matrix = (ROOT / 'content/combat-fixtures/phase10_encounter_archetype_matrix_20260606.json').read_text(encoding='utf-8')
for term in [
    'phase10.encounter_archetype_matrix.v1',
    'LOCAL_COMBAT_ARCHETYPE_FIXTURES_NOT_CANONICAL',
    'ranged',
    'melee',
    'blocked_terrain',
    'status_effects',
    'multi_objective',
    'retreat_failure',
    'nonlethal_resolution',
    'clientCanSettleCombat',
]:
    assert term in phase10_archetype_matrix, f'Phase 10 encounter archetype matrix missing term: {term}'

phase10_archetype_tool = (ROOT / 'tools/combat/phase10_encounter_archetype_matrix_20260606.ts').read_text(encoding='utf-8')
for term in [
    'phase10.encounter_archetype_matrix_check.v1',
    'non_canonical_phase10_encounter_archetype_validator',
    'PHASE10_REQUIRED_ARCHETYPES',
    'matrix_missing_required_archetype_cases',
    'computePhase10EncounterArchetypeCaseHash',
    'computePhase10EncounterArchetypeMatrixReportHash',
    'reportHash',
    'case_hash_mismatch',
    'matrix_policy_allows_client_settlement',
]:
    assert term in phase10_archetype_tool, f'Phase 10 encounter archetype validator missing term: {term}'

phase10_balance_matrix = (ROOT / 'content/combat-fixtures/phase10_combat_balance_matrix_20260607.json').read_text(encoding='utf-8')
for term in [
    'phase10.combat_balance_matrix.v1',
    'LOCAL_COMBAT_BALANCE_MATRIX_NOT_CANONICAL',
    'phase10_rpg_stat_equipment_power_budget_v1',
    'human_engineer_rifle_budget',
    'grey_psion_status_budget',
    'dwarf_guardian_armor_budget',
    'reptilian_raider_melee_budget',
    'android_tactician_nonlethal_budget',
    'clientCanApplyOfficialRewards',
    'settlement_required_before_official_reward',
]:
    assert term in phase10_balance_matrix, f'Phase 10 combat balance matrix missing term: {term}'

phase10_balance_tool = (ROOT / 'tools/combat/phase10_combat_balance_matrix_20260607.ts').read_text(encoding='utf-8')
for term in [
    'PHASE10_REQUIRED_COMBAT_BALANCE_CASES',
    'phase10.combat_balance_matrix_check.v1',
    'non_canonical_phase10_combat_balance_validator',
    'matrix_missing_required_balance_cases',
    'computePhase10CombatBalanceCaseHash',
    'computePhase10CombatBalanceMatrixReportHash',
    'reportHash',
    'case_hash_mismatch',
    'damage_preview_mismatch',
    'power_budget_exceeded',
    'official_reward_boundary_missing',
    'matrix_combat_formula_outputs_verified',
]:
    assert term in phase10_balance_tool, f'Phase 10 combat balance validator missing term: {term}'

phase10_death_matrix = (ROOT / 'content/combat-fixtures/phase10_death_workflow_matrix_20260608.json').read_text(encoding='utf-8')
for term in [
    'phase10.death_workflow_matrix.v1',
    'LOCAL_DEATH_WORKFLOW_MATRIX_NOT_CANONICAL',
    'downed_revival_window_preview',
    'lootable_corpse_escrow_handoff',
    'ghost_guardian_timer_handoff',
    'hardcore_death_review_hold',
    'nonlethal_incapacitation_no_loot',
    'clientCanApplyOfficialLoot',
    'clientCanApplyHardcoreFinality',
    'settlement_required_before_official_loot',
    'settlement_required_before_hardcore_finality',
]:
    assert term in phase10_death_matrix, f'Phase 10 death workflow matrix missing term: {term}'

phase10_death_tool = (ROOT / 'tools/combat/phase10_death_workflow_matrix_20260608.ts').read_text(encoding='utf-8')
for term in [
    'PHASE10_REQUIRED_DEATH_WORKFLOW_CASES',
    'phase10.death_workflow_matrix_check.v1',
    'non_canonical_phase10_death_workflow_validator',
    'matrix_missing_required_death_workflow_cases',
    'computePhase10DeathWorkflowCaseHash',
    'computePhase10DeathWorkflowMatrixReportHash',
    'reportHash',
    'case_hash_mismatch',
    'death_state_mismatch',
    'corpse_escrow_timer_missing',
    'hardcore_confirmation_missing',
    'matrix_policy_allows_client_death_settlement',
]:
    assert term in phase10_death_tool, f'Phase 10 death workflow validator missing term: {term}'

progression_edge_matrix = (ROOT / 'content/rpg-fixtures/phase11_progression_edge_matrix_20260606.json').read_text(encoding='utf-8')
for term in [
    'phase11.progression_edge_matrix.v1',
    'CLIENT_RPG_PROGRESSION_EDGE_FIXTURE_NOT_CANONICAL',
    'negative_total_clamps_to_level_one',
    'negative_delta_never_underflows',
    'max_level_cap_holds',
    'human_engineer_systems_allowed',
    'species_mismatch_blocked',
    'skill_tree_not_allowed_blocked',
    'species_equipment_tag_restricted',
    'clientCanApplyOfficialRewards',
]:
    assert term in progression_edge_matrix, f'progression edge matrix missing term: {term}'

progression_edge_tool = (ROOT / 'tools/rpg/phase11_progression_edge_matrix_20260606.ts').read_text(encoding='utf-8')
for term in [
    'phase11.progression_edge_matrix_check.v1',
    'non_canonical_rpg_progression_edge_validator',
    'matrix_missing_required_xp_edge_cases',
    'matrix_missing_required_build_legality_cases',
    'policy_allows_official_progression',
    'xp_formula_drift',
    'xp_negative_values_clamped',
    'xp_max_level_cap_enforced',
    'computePhase11XpEdgeCaseFixtureHash',
    'computePhase11BuildLegalityCaseFixtureHash',
    'computePhase11ProgressionEdgeMatrixReportHash',
    'reportHash',
    'fixture_hash_mismatch',
    'build_legality_blocked_case_present',
]:
    assert term in progression_edge_tool, f'progression edge validator missing term: {term}'

rpg_balance_matrix = (ROOT / 'content/rpg-fixtures/phase11_rpg_balance_matrix_20260608.json').read_text(encoding='utf-8')
for term in [
    'phase11.rpg_balance_matrix.v1',
    'LOCAL_RPG_BALANCE_MATRIX_NOT_CANONICAL',
    'origin_tutorial_level_two_award',
    'act_i_completion_midband_skill_point',
    'high_risk_pvp_reward_cap',
    'late_game_story_reward_cap',
    'noncombat_crafting_support_cadence',
    'clientCanApplyOfficialRewards',
    'settlement_required_before_official_reward',
]:
    assert term in rpg_balance_matrix, f'RPG balance matrix missing term: {term}'

rpg_balance_tool = (ROOT / 'tools/rpg/phase11_rpg_balance_matrix_20260608.ts').read_text(encoding='utf-8')
for term in [
    'PHASE11_REQUIRED_RPG_BALANCE_CASES',
    'phase11.rpg_balance_matrix_check.v1',
    'non_canonical_rpg_balance_validator',
    'matrix_missing_required_rpg_balance_cases',
    'computePhase11RpgBalanceCaseHash',
    'computePhase11RpgBalanceMatrixReportHash',
    'reportHash',
    'case_hash_mismatch',
    'xp_reward_caps_enforced',
    'reputation_caps_enforced',
    'skill_point_cadence_exercised',
    'policy_allows_client_economy_settlement',
]:
    assert term in rpg_balance_tool, f'RPG balance validator missing term: {term}'

phase11_review_handoff = (ROOT / 'engine/rpg-runtime/phase11_progression_review_handoff_20260521.gd').read_text(encoding='utf-8')
phase11_exported_review_handoff = (ROOT / 'apps/godot-client/project/src/exported_runtime/phase11_progression_review_handoff_20260521.gd').read_text(encoding='utf-8')
for term in [
    'PROGRESSION_REVIEW_HANDOFF_ONLY',
    'requires_validator_review',
    'requires_indexer_review',
    'client_can_apply_official_progression',
    'client_requested_settlement_forbidden',
    'is_lower_hex',
]:
    assert term in phase11_review_handoff, f'Phase 11 progression review handoff missing term: {term}'
    assert term in phase11_exported_review_handoff, f'exported Phase 11 progression review handoff missing term: {term}'
for stale in ['is_upper_hex', 'code >= 65', 'code <= 70']:
    assert stale not in phase11_review_handoff, f'Phase 11 progression review handoff still accepts uppercase hash term: {stale}'
    assert stale not in phase11_exported_review_handoff, f'exported Phase 11 progression review handoff still accepts uppercase hash term: {stale}'

species_readiness_manifest = (ROOT / 'content/rpg-fixtures/phase11_species_readiness_manifest_20260608.json').read_text(encoding='utf-8')
for term in [
    'phase11.species_readiness_manifest.v1',
    'LOCAL_SPECIES_READINESS_MANIFEST_NOT_CANONICAL',
    'requiresSidegradeBudgets',
    'requiresAvatarRigMetadata',
    'requiresEquipmentCompatibility',
    'requiresEnvironmentRules',
    'human_terran',
    'starseed',
    'android',
    'physical_species_resolves_start',
    'clientCanApplyOfficialTraits',
]:
    assert term in species_readiness_manifest, f'species readiness manifest missing term: {term}'

species_readiness_tool = (ROOT / 'tools/rpg/phase11_species_readiness_manifest_20260608.ts').read_text(encoding='utf-8')
for term in [
    'phase11.species_readiness_manifest_check.v1',
    'non_canonical_species_readiness_validator',
    'manifest_missing_canon_species_profiles',
    'policy_allows_client_official_traits',
    'policy_allows_equipment_bypass',
    'species_sidegrade_budget_caps_enforced',
    'computePhase11SpeciesReadinessProfileHash',
    'computePhase11SpeciesReadinessReportHash',
    'reportHash',
    'isPhase11SpeciesReadinessProfileHash',
    'avatar_rig_metadata_does_not_claim_final_art_approval',
    'environment_rewards_require_validator_review',
    'species_profile_hashes_verified',
]:
    assert term in species_readiness_tool, f'species readiness validator missing term: {term}'
assert '.startsWith("sha256:")' not in species_readiness_tool, 'species readiness validator still uses prefix-only profile hash validation'

pvp_anti_farm_matrix = (ROOT / 'content/rpg-fixtures/phase11_pvp_anti_farm_xp_matrix_20260608.json').read_text(encoding='utf-8')
for term in [
    'phase11.pvp_anti_farm_xp_matrix.v1',
    'LOCAL_PVP_ANTI_FARM_XP_MATRIX_NOT_CANONICAL',
    'ranked_pvp_clean_xp_review',
    'lootable_arena_repeated_pair_xp_quarantine',
    'hostile_zone_restricted_trust_xp_hold',
    'requiresPairEventAntiFarm',
    'requiresDeviceSessionRiskReview',
    'clientCanApplyOfficialXp',
    'clientCanBypassAntiFarm',
    'pair_event_anti_farm_check',
    'settlement_required_before_official_reward',
]:
    assert term in pvp_anti_farm_matrix, f'PvP anti-farm XP matrix missing term: {term}'

pvp_anti_farm_tool = (ROOT / 'tools/rpg/phase11_pvp_anti_farm_xp_matrix_20260608.ts').read_text(encoding='utf-8')
for term in [
    'PHASE11_REQUIRED_PVP_ANTI_FARM_XP_CASES',
    'phase11.pvp_anti_farm_xp_matrix_check.v1',
    'non_canonical_pvp_anti_farm_xp_validator',
    'matrix_missing_required_pvp_anti_farm_xp_cases',
    'policy_allows_client_official_xp',
    'policy_allows_client_anti_farm_bypass',
    'computePhase11PvpAntiFarmXpMatrixReportHash',
    'reportHash',
    'pvp_xp_repeated_pair_quarantine_covered',
    'pvp_xp_high_value_hold_covered',
    'pvp_xp_official_reward_boundary_preserved',
]:
    assert term in pvp_anti_farm_tool, f'PvP anti-farm XP validator missing term: {term}'

phase06_canon_client = (ROOT / 'apps/godot-client/project/src/canon/CanonClient.gd').read_text(encoding='utf-8')
phase06_canon_manifest_verifier = (ROOT / 'apps/godot-client/project/src/canon/CanonManifestVerifier.gd').read_text(encoding='utf-8')
phase06_local_cache = (ROOT / 'apps/godot-client/project/src/cache/LocalVerifiedCache.gd').read_text(encoding='utf-8')
for source_name, source_text in [
    ('Phase 06 canon client', phase06_canon_client),
    ('Phase 06 local cache', phase06_local_cache),
]:
    for term in ['_is_sha256_hash', 'value.length() != 71', 'is_lower_hex']:
        assert term in source_text, f'{source_name} missing strict hash term: {term}'
    for stale in ['is_upper_hex', 'sha256:a', 'sha256:abc']:
        assert stale not in source_text, f'{source_name} retains stale loose hash term: {stale}'
for term in ['_is_sha256_hex', 'value.length() != 64', 'is_lower_hex']:
    assert term in phase06_canon_manifest_verifier, f'Phase 06 canon manifest verifier missing strict hash term: {term}'
assert 'expected_hash.to_lower()' not in phase06_canon_manifest_verifier, 'Phase 06 canon manifest verifier still lowercases package hash input'

economy_title_matrix = (ROOT / 'content/rpg-fixtures/phase11_economy_title_settlement_matrix_20260608.json').read_text(encoding='utf-8')
for term in [
    'phase11.economy_title_settlement_matrix.v1',
    'LOCAL_ECONOMY_TITLE_SETTLEMENT_MATRIX_NOT_CANONICAL',
    'marketplace_purchase',
    'shop_vendor_economy',
    'land_claim',
    'home_base',
    'vehicle_title',
    'mount_title',
    'ship_title',
    'locker_storage',
    'crafting_upgrade',
    'clientCanSettleEconomy',
    'clientCanTransferOwnership',
    'clientCanApplyCraftingOutcome',
    'settlement_registry_record',
    'title_registry_review',
]:
    assert term in economy_title_matrix, f'economy title settlement matrix missing term: {term}'

economy_title_tool = (ROOT / 'tools/rpg/phase11_economy_title_settlement_matrix_20260608.ts').read_text(encoding='utf-8')
for term in [
    'PHASE11_REQUIRED_ECONOMY_TITLE_CATEGORIES',
    'phase11.economy_title_settlement_matrix_check.v1',
    'non_canonical_phase11_economy_title_settlement_validator',
    'matrix_missing_required_economy_title_categories',
    'policy_allows_client_economy_settlement',
    'policy_allows_client_ownership_transfer',
    'policy_allows_client_crafting_outcome',
    'crafting_upgrade_economy_review_covered',
    'marketplace_and_shop_review_covered',
    'land_claim_title_review_covered',
    'computePhase21WorldSettlementHandoffHash',
    'computePhase11EconomyTitleSettlementMatrixReportHash',
    'reportHash',
    'isPhase21WorldSettlementHash',
    'economy_title_handoff_hashes_verified',
    'phase21_world_settlement_handoff_hash_verified',
    'handoff_hash_mismatch',
]:
    assert term in economy_title_tool, f'economy title settlement validator missing term: {term}'
assert '.startsWith("sha256:")' not in economy_title_tool, 'economy title settlement validator still uses prefix-only handoff hash validation'

economy_operation_handoff = (ROOT / 'tools/rpg/phase11_economy_operation_handoff_cli_20260608.ts').read_text(encoding='utf-8')
for term in [
    'phase11.economy_operation_handoff.v1',
    'non_canonical_phase11_economy_operation_handoff',
    'ready_for_operator_review',
    'source_report_not_passed',
    'source_report_claims_canonical_authority',
    'source_report_matrix_hash_invalid',
    'economy_operation_handoff_is_local_review_not_production_marketplace_service',
    'official_economy_outcomes_require_validator_indexer_and_settlement_registry',
    'official_ownership_outcomes_require_title_registry_and_on_chain_confirmation',
    'production_marketplace_shop_crafting_services_remain_external',
    'production_crafting_service_required',
    'title_registry_review_required',
    'settlement_registry_record_required',
    'productionServiceAuthority: false',
]:
    assert term in economy_operation_handoff, f'economy operation handoff missing term: {term}'

playtest_balance_matrix = (ROOT / 'content/gameplay-fixtures/phase21_playtest_balance_matrix_20260606.json').read_text(encoding='utf-8')
for term in [
    'phase21.playtest_balance_matrix.v1',
    'LOCAL_PLAYTEST_BALANCE_MATRIX_NOT_CANONICAL',
    'requiresAllOriginFamilies',
    'origin_tutorial',
    'world_traversal',
    'nonlethal_resolution',
    'android_synthetic',
    'settlementRequiredBeforeOfficialReward',
]:
    assert term in playtest_balance_matrix, f'playtest balance matrix missing term: {term}'

playtest_balance_tool = (ROOT / 'tools/gameplay/phase21_playtest_balance_matrix_20260606.ts').read_text(encoding='utf-8')
for term in [
    'phase21.playtest_balance_matrix_check.v1',
    'non_canonical_playtest_balance_validator',
    'computePhase21PlaytestScenarioHash',
    'matrix_missing_origin_family_coverage',
    'matrix_missing_scenario_kind_coverage',
    'matrix_preview_reward_delta_over_budget',
    'matrix_policy_allows_official_rewards',
    'scenario_hash_mismatch',
    'settlement_reward_boundary_missing',
    'reportHash',
    'computePhase21PlaytestBalanceMatrixReportHash',
]:
    assert term in playtest_balance_tool, f'playtest balance validator missing term: {term}'

origin_tutorial_tool = (ROOT / 'tools/gameplay/phase21_origin_start_tutorial_validator_20260608.ts').read_text(encoding='utf-8')
for term in [
    'phase21.origin_start_tutorial_validation.v1',
    'non_canonical_origin_start_tutorial_validator',
    'PHASE21_REQUIRED_ORIGIN_TUTORIAL_STEPS',
    'PHASE21_REQUIRED_ORIGIN_ENCOUNTER_ACTIONS',
    'origin_tutorial_scripts_playable_preview_ready',
    'origin_tutorials_preserve_client_authority_boundaries',
    'preview_allows_local_rewards',
    'phase15_confirmation_requirement_missing',
    'encounter_required_actions_missing',
    'halls_of_the_creator_first_hall_excluded_from_origin_tutorials',
    'reportHash: string',
    'computePhase21OriginStartTutorialReportHash',
]:
    assert term in origin_tutorial_tool, f'origin tutorial validator missing term: {term}'

world_stress_matrix = (ROOT / 'content/world-fixtures/phase21_world_streaming_stress_matrix_20260606.json').read_text(encoding='utf-8')
for term in [
    'phase21.world_streaming_stress_matrix.v1',
    'CLIENT_WORLD_STREAMING_STRESS_NOT_CANONICAL',
    'nine_chunk_neighbor_ring',
    'anchor_dense_mobile_pathing',
    'twenty_five_chunk_desktop_sweep',
    'web_export_streaming_cap',
    'procedural_seed_replay_stability',
    'requiresMemoryBudgetAssertions',
    'requiresMinimapProjectionCoverage',
    'requiresProceduralPreviewBoundary',
    'clientCanSettleLocation',
]:
    assert term in world_stress_matrix, f'world streaming stress matrix missing term: {term}'
assert 'sha256:407aef770bad2d0f780e7ec7470238abb25a838cc4680d2a644728f0d5668a1e' not in world_stress_matrix, 'world streaming stress matrix retains repeated generator input hash'

world_stress_tool = (ROOT / 'tools/world/phase21_world_streaming_stress_matrix_20260606.ts').read_text(encoding='utf-8')
for term in [
    'PHASE21_REQUIRED_WORLD_STRESS_CASES',
    'PHASE21_REQUIRED_WORLD_PLATFORM_BUDGETS',
    'computePhase21WorldStressGeneratorInputHash',
    'matrix_missing_required_stress_cases',
    'matrix_policy_allows_location_settlement',
    'generator_input_hash_mismatch',
    'generator_input_hash_verified',
    'stress_hash_mismatch',
    'anchor_projection_missing',
    'procedural_preview_warning_missing',
    'memory_exceeds_${budgetId}',
    'reportHash',
    'computePhase21WorldStreamingStressReportHash',
]:
    assert term in world_stress_tool, f'world streaming stress validator missing term: {term}'

phase12_chunk_streamer = (ROOT / 'engine/world-runtime/phase12_chunk_streamer_20260521.gd').read_text(encoding='utf-8')
for term in [
    'phase12.chunk_stream_fetch.v1',
    'phase12.chunk_stream_neighbor_ring.v1',
    'phase12.chunk_stream_snapshot.v1',
    'CLIENT_CHUNK_STREAMER_NOT_CANONICAL',
    'fetch_chunk_from_file',
    'fetch_chunk_from_catalog',
    'stream_neighbor_ring',
    'chunk_fetch_is_local_rehearsal_not_cdn_or_canonical_evidence',
    'phase12_chunk_streamer_preserves_non_canonical_boundary',
    'is_lower_hex',
]:
    assert term in phase12_chunk_streamer, f'Phase 12 chunk streamer missing term: {term}'
for stale in [
    'return value.begins_with("sha256:") and value.length() == 71',
    'is_upper_hex',
    'code >= 65',
    'code <= 70',
]:
    assert stale not in phase12_chunk_streamer, f'Phase 12 chunk streamer retains stale hash validation term: {stale}'

region_content_matrix = (ROOT / 'content/world-fixtures/phase12_region_content_breadth_matrix_20260606.json').read_text(encoding='utf-8')
for term in [
    'phase12.region_content_breadth_matrix.v1',
    'LOCAL_REGION_CONTENT_BREADTH_NOT_CANONICAL',
    'terrain_taxonomy',
    'biome_catalog',
    'poi_taxonomy',
    'dungeon_format',
    'city_layout',
    'base_layout',
    'ship_layout',
    'clientCanSettleLocation',
]:
    assert term in region_content_matrix, f'Phase 12 region content breadth matrix missing term: {term}'

region_content_tool = (ROOT / 'tools/world/phase12_region_content_breadth_matrix_20260606.ts').read_text(encoding='utf-8')
for term in [
    'PHASE12_REQUIRED_REGION_CONTENT_CATEGORIES',
    'computePhase12RegionContentHash',
    'reportHash',
    'computePhase12RegionContentBreadthReportHash',
    'phase12.region_content_breadth_matrix_check.v1',
    'non_canonical_phase12_region_content_breadth_validator',
    'matrix_missing_required_category_cases',
    'matrix_policy_allows_client_location_settlement',
    'content_hash_mismatch',
]:
    assert term in region_content_tool, f'Phase 12 region content breadth validator missing term: {term}'

procedural_preview_plan = (ROOT / 'content/world-fixtures/phase12_procedural_preview_plan_20260608.json').read_text(encoding='utf-8')
for term in [
    'phase12.procedural_preview_plan.v1',
    'LOCAL_PROCEDURAL_PREVIEW_NOT_CANONICAL',
    'local_preview_only',
    'requiresProtocolApproval',
    'clientCanRegisterCanonRegion',
    'clientCanSettleLocation',
    'procedural_preview_requires_protocol_approval',
]:
    assert term in procedural_preview_plan, f'Phase 12 procedural preview plan missing term: {term}'
assert 'sha256:1200000000000000000000000000000000000000000000000000000020260608' not in procedural_preview_plan, 'Phase 12 procedural preview plan retains constructed placeholder input hash'

procedural_preview_tool = (ROOT / 'tools/world/phase12_procedural_preview_generator_20260608.ts').read_text(encoding='utf-8')
for term in [
    'phase12.procedural_preview_check.v1',
    'non_canonical_phase12_procedural_preview_validator',
    'buildPhase12ProceduralPreviewOutput',
    'procedural_preview_hash_deterministic',
    'generator_protocol_approval_boundary_missing',
    'client_region_registration_allowed',
    'client_location_settlement_allowed',
    'generated_anchor_coverage_missing',
    'PROCEDURAL_PREVIEW_OUTPUT_NOT_CANONICAL',
    'computePhase12ProceduralPreviewGeneratorInputHash',
    'reportHash',
    'computePhase12ProceduralPreviewReportHash',
    'procedural_preview_generator_input_hash_verified',
    'generator_input_hash_mismatch',
]:
    assert term in procedural_preview_tool, f'Phase 12 procedural preview validator missing term: {term}'

procedural_preview_hook = (ROOT / 'engine/world-runtime/phase12_procedural_generation_hook_20260521.gd').read_text(encoding='utf-8')
for term in [
    'build_local_procedural_preview',
    'procedural_preview_validation_snapshot',
    'phase12.procedural_preview_output.v1',
    'phase12.procedural_preview_check.v1',
    'CLIENT_PROCEDURAL_PREVIEW_VALIDATOR_NOT_CANONICAL',
    'PROCEDURAL_PREVIEW_OUTPUT_NOT_CANONICAL',
]:
    assert term in procedural_preview_hook, f'Phase 12 procedural preview hook missing term: {term}'

world_asset_manifest = (ROOT / 'content/world-fixtures/phase12_content_addressed_asset_package_manifest_20260608.json').read_text(encoding='utf-8')
for term in [
    'phase12.content_addressed_asset_package_manifest.v1',
    'LOCAL_WORLD_ASSET_FETCH_MANIFEST_NOT_CANONICAL',
    'requiresContentAddressedStorage',
    'requiresSha256Verification',
    'requiresMirrorFallback',
    'clientCanCanonizeFetchedContent',
    'clientCanSettleLocationFromFetch',
    'region_manifest',
    'chunk_catalog',
    'collision_layer',
    'minimap_tile',
]:
    assert term in world_asset_manifest, f'Phase 12 world asset manifest missing term: {term}'

world_asset_fetcher = (ROOT / 'tools/world/phase12_content_addressed_asset_fetcher_20260608.ts').read_text(encoding='utf-8')
for term in [
    'PHASE12_REQUIRED_WORLD_ASSET_KINDS',
    'phase12.content_addressed_asset_fetch.v1',
    'non_canonical_world_asset_fetch_rehearsal',
    'phase12_world_asset_hashes_verified',
    'manifest_missing_required_world_asset_kinds',
    'policy_allows_client_canon_from_fetch',
    'policy_allows_client_location_settlement_from_fetch',
    'world_asset_fetch_is_local_or_operator_rehearsal_not_deployed_cdn_evidence',
    'computePhase12WorldAssetFetchReportHash',
    'reportHash',
]:
    assert term in world_asset_fetcher, f'Phase 12 world asset fetcher missing term: {term}'

coordinate_registry_fixture = (ROOT / 'content/world-fixtures/phase12_coordinate_registry_hook_fixture_20260608.json').read_text(encoding='utf-8')
for term in [
    'phase12.coordinate_registry_hook_fixture.v1',
    'LOCAL_COORDINATE_REGISTRY_HOOK_FIXTURE_NOT_CANONICAL',
    'requiresApprovedWorldRecord',
    'requiresRegionBounds',
    'requiresZoneBoundsInsideRegion',
    'requiresChunkBoundsInsideZone',
    'requiresValidatorReviewBeforeLocationSettlement',
    'clientCanRegisterCanonRegion',
    'clientCanActivateRegion',
    'clientCanSettleLocation',
    'titleLocationHandoffs',
    'on_chain_title_registry_setTitleLocation',
]:
    assert term in coordinate_registry_fixture, f'Phase 12 coordinate registry fixture missing term: {term}'

coordinate_registry_tool = (ROOT / 'tools/world/phase12_coordinate_registry_hook_validator_20260608.ts').read_text(encoding='utf-8')
for term in [
    'phase12.coordinate_registry_hook_check.v1',
    'non_canonical_phase12_coordinate_registry_hook_validator',
    'evaluatePhase12CoordinateRegistryHookFixture',
    'coordinate_bounds_nested',
    'chunk_coordinates_inside_zones',
    'title_location_handoffs_review_bound',
    'policy_allows_client_location_settlement',
    'target_location_not_registered',
    'computePhase12CoordinateChunkContentHash',
    'computePhase12CoordinateChunkCollisionHash',
    'computePhase12CoordinateRegionManifestHash',
    'computePhase12CoordinateZoneManifestHash',
    'reportHash',
    'computePhase12CoordinateRegistryHookReportHash',
    'manifest_hash_mismatch',
    'content_hash_mismatch',
    'collision_hash_mismatch',
    'coordinate_registry_hook_is_local_not_deployed',
]:
    assert term in coordinate_registry_tool, f'Phase 12 coordinate registry validator missing term: {term}'

title_location_package_tool = (ROOT / 'tools/world/phase12_title_location_handoff_package_20260608.ts').read_text(encoding='utf-8')
for term in [
    'phase12.title_location_handoff_package.v1',
    'non_canonical_title_location_handoff_packager',
    'setTitleLocation(bytes32,bytes32)',
    'title_location_handoff_package_is_not_location_finality',
    'governance_signature_broadcast_and_chain_confirmation_remain_external',
    'validator_indexer_review_required_before_title_location_execution',
    'title_registry_address_missing_or_invalid',
    'target_location_not_in_coordinate_fixture',
    'locationSettlementAuthority: false',
    'computePhase12TitleLocationCallPackageHash',
    'reportHash',
    'computePhase12TitleLocationHandoffPackageReportHash',
    'validatePhase12TitleLocationCallPackages',
    'call_package_hashes_verified',
    'call_package_hash_invalid',
    'call_package_hash_mismatch',
]:
    assert term in title_location_package_tool, f'Phase 12 title location handoff package missing term: {term}'
assert '.startsWith("sha256:")' not in title_location_package_tool, 'Phase 12 title location package must not use prefix-only hash validation'

region_proposal_fixture = (ROOT / 'content/world-fixtures/phase12_region_proposal_indexer_fixture_20260608.json').read_text(encoding='utf-8')
for term in [
    'phase12.world_region_proposal_indexer_fixture.v1',
    'LOCAL_WORLD_REGION_PROPOSAL_INDEXER_FIXTURE_NOT_CANONICAL',
    'CANON_REGISTERED',
    'GOVERNANCE_PROPOSAL_REGISTERED',
    'REGION_EXPANSION',
    'activationAuthority',
    'settlementAuthority',
]:
    assert term in region_proposal_fixture, f'Phase 12 region proposal indexer fixture missing term: {term}'

region_proposal_indexer = (ROOT / 'indexer/world-indexer/phase12_world_region_proposal_indexer_20260608.ts').read_text(encoding='utf-8')
for term in [
    'phase12.world_region_proposal_indexer_diff.v1',
    'non_canonical_world_region_proposal_indexer_mirror',
    'Phase12WorldRegionProposalEventStore',
    'decodePhase12WorldRegionOrProposalLog',
    'GOVERNANCE_PROPOSAL_REGISTERED',
    'REGION_EXPANSION',
    'computePhase12RegionProposalEventManifestHash',
    'event_manifest_hash_mismatch',
    'world_region_proposal_indexer_cannot_activate_regions_or_settle_locations',
    'isPhase12WorldRegionProposalIndexerCanonicalAuthority',
]:
    assert term in region_proposal_indexer, f'Phase 12 region proposal indexer missing term: {term}'

creator_content_cli = (ROOT / 'tools/content-validator/phase17_creator_content_cli_20260606.ts').read_text(encoding='utf-8')
for term in [
    'phase17.creator_content_cli.v1',
    'non_canonical_creator_content_operator_cli',
    'content_pack_json_schema_valid',
    'validation_report_json_schema_valid',
    'creator_content_cli_is_non_canonical_preview',
    'buildSubmissionDraft',
    'activationAuthority: false',
]:
    assert term in creator_content_cli, f'creator content CLI missing term: {term}'

creator_governance_handoff = (ROOT / 'tools/proposal-builder/phase17_creator_governance_handoff_cli_20260608.ts').read_text(encoding='utf-8')
for term in [
    'phase17.creator_governance_handoff.v1',
    'computePhase17CreatorGovernanceHandoffReportHash',
    'reportHash',
    'non_canonical_creator_governance_submission_handoff',
    'ready_for_operator_review',
    'creator_governance_handoff_proposal_preview_bound',
    'creator_governance_handoff_readiness_hash_bound',
    'phase13_governance_submission_requires_external_execution',
    'creator_report_claims_canonical_authority',
    'creator_report_claims_activation_authority',
    'phase13_governance_transaction_submission_required',
    'on_chain_activation_and_indexer_confirmation_required',
    'marketplace_revenue_and_live_activation_remain_external',
]:
    assert term in creator_governance_handoff, f'creator governance handoff missing term: {term}'

creator_manifest_sign = (ROOT / 'tools/proposal-builder/phase17_creator_manifest_sign_cli_20260608.ts').read_text(encoding='utf-8')
for term in [
    'phase17.creator_manifest_sign_cli.v1',
    'computePhase17CreatorManifestSignReportHash',
    'reportHash',
    'phase17.creator_manifest_signature.v1',
    'non_canonical_creator_manifest_signer',
    'non_canonical_creator_manifest_signature_rehearsal',
    'phase17_creator_governance_handoff_hash',
    'creator_manifest_signature_verified',
    'creator_manifest_signer_preserves_non_canonical_boundary',
    'creator_manifest_signature_requires_external_key_paths',
    'creator_manifest_signature_is_local_rehearsal_not_canon_activation',
    'production_creator_signing_keys_must_use_managed_external_custody',
    'creator_content_activation_requires_governance_transaction_and_on_chain_confirmation',
    'creator_governance_handoff_not_ready',
]:
    assert term in creator_manifest_sign, f'creator manifest signing missing term: {term}'

asset_import_fixture = (ROOT / 'content/mod-fixtures/phase17_asset_import_fixture_20260608.json').read_text(encoding='utf-8')
for term in [
    'phase17.asset_import_transcode_fixture.v1',
    'LOCAL_CREATOR_ASSET_IMPORT_NOT_CANONICAL',
    'cleanRoomRequired',
    'licenseRequired',
    'svg_safe_normalized',
    'json_stable_canonical',
    'text_utf8_normalized',
]:
    assert term in asset_import_fixture, f'creator asset import fixture missing term: {term}'

asset_import_tool = (ROOT / 'tools/editor/phase17_asset_import_transcode_cli_20260608.ts').read_text(encoding='utf-8')
for term in [
    'phase17.asset_import_transcode_report.v1',
    'non_canonical_creator_asset_import_transcode',
    'phase17_creator_asset_import_transcodes_verified',
    'phase17_creator_asset_import_hashes_bound',
    'phase17_creator_asset_import_clean_room_metadata_checked',
    'phase17_creator_asset_import_preserves_non_canonical_boundary',
    'asset_svg_executable_payload_rejected',
    'asset_import_production_upload_authority_claimed',
    'durable_content_addressed_storage_upload_required',
    'governance_activation_transaction_required',
]:
    assert term in asset_import_tool, f'creator asset import tool missing term: {term}'

asset_cas_tool = (ROOT / 'tools/editor/phase17_creator_asset_cas_cli_20260608.ts').read_text(encoding='utf-8')
for term in [
    'phase17.creator_asset_cas_upload.v1',
    'non_canonical_creator_asset_local_cas_rehearsal',
    'creator_asset_cas_uploaded',
    'creator_asset_cas_fetch_hash_verified',
    'creator_asset_cas_upload_fetch_verified',
    'creator_asset_cas_preserves_non_canonical_boundary',
    'creator_asset_cas_manifest_hash_bound',
    'creator_asset_cas_production_upload_remains_external',
    'source_asset_import_report_not_passed',
    'local_cas_directory_missing',
    'production_content_addressed_storage_gateway_required',
    'durable_storage_upload_required',
    'cdn_or_mirror_integrity_required',
    'governance_activation_transaction_required',
    'on_chain_manifest_approval_required',
]:
    assert term in asset_cas_tool, f'creator asset CAS tool missing term: {term}'

title_persist_tool = (ROOT / 'tools/indexer/phase21_title_persist_cli_20260608.ts').read_text(encoding='utf-8')
for term in [
    'phase21.title_persist_report.v1',
    'non_canonical_title_persistence_operator',
    'reportHash',
    'computePhase21TitlePersistReportHash',
    'title_persistence_is_rebuildable_indexer_mirror_not_chain_finality',
    'title_diff_empty',
    'title_diff_authority_invalid',
    'title_diff_canonical_authority_invalid',
    'upsert_phase21_title_record',
    'PHASE08_INDEXER_DATABASE_URL',
]:
    assert term in title_persist_tool, f'title persist tool missing term: {term}'

title_rebuild_tool = (ROOT / 'tools/indexer/phase21_title_rebuild_from_chain_cli_20260604.ts').read_text(encoding='utf-8')
for term in [
    'phase21.title_rebuild_from_chain_report.v1',
    'non_canonical_title_rebuild_operator',
    'reportHash',
    'computePhase21TitleRebuildReportHash',
    'title_rebuild_is_rebuildable_indexer_mirror_not_canonical_authority',
    'title_rebuild_diff_empty',
    '--title-registry',
    'PHASE08_INDEXER_DATABASE_URL',
]:
    assert term in title_rebuild_tool, f'title rebuild tool missing term: {term}'

settlement_persist_tool = (ROOT / 'tools/settlement/phase21_settlement_persist_cli_20260531.ts').read_text(encoding='utf-8')
for term in [
    'phase21.settlement_persist_report.v1',
    'non_canonical_settlement_persistence_operator',
    'reportHash',
    'computePhase21SettlementPersistReportHash',
    'settlement_persistence_is_rebuildable_indexer_mirror_not_chain_finality',
    'settlement_diff_empty',
    'settlement_diff_authority_invalid',
    'settlement_diff_canonical_authority_invalid',
    'PHASE08_INDEXER_DATABASE_URL',
]:
    assert term in settlement_persist_tool, f'settlement persist tool missing term: {term}'

settlement_rebuild_tool = (ROOT / 'tools/indexer/phase21_settlement_rebuild_from_chain_cli_20260604.ts').read_text(encoding='utf-8')
for term in [
    'phase21.settlement_rebuild_from_chain_report.v1',
    'non_canonical_settlement_rebuild_operator',
    'reportHash',
    'computePhase21SettlementRebuildReportHash',
    'settlement_rebuild_is_rebuildable_indexer_mirror_not_canonical_authority',
    'settlement_rebuild_diff_empty',
    '--settlement-registry',
    'PHASE08_INDEXER_DATABASE_URL',
]:
    assert term in settlement_rebuild_tool, f'settlement rebuild tool missing term: {term}'

creator_submission_bundle = (ROOT / 'tools/proposal-builder/phase17_creator_submission_bundle_cli_20260608.ts').read_text(encoding='utf-8')
for term in [
    'phase17.creator_submission_bundle.v1',
    'non_canonical_creator_portal_submission_bundle',
    'ready_for_operator_review',
    'creator_submission_content_report_bound',
    'creator_submission_asset_import_report_bound',
    'creator_submission_governance_handoff_bound',
    'creator_submission_preserves_non_canonical_boundary',
    'creator_submission_marketplace_live_publishing_external',
    'computePhase17CreatorSubmissionBundleReportHash',
    'reportHash',
    'creator_content_report_not_ready',
    'creator_asset_import_report_not_passed',
    'creator_governance_handoff_not_ready',
    'production_creator_identity_provider_required',
    'moderation_legal_ip_review_required',
    'durable_content_addressed_storage_upload_required',
    'phase13_governance_transaction_submission_required',
    'on_chain_activation_and_indexer_confirmation_required',
    'marketplace_revenue_and_live_publishing_remain_external',
]:
    assert term in creator_submission_bundle, f'creator submission bundle missing term: {term}'

creator_operator_pipeline = (ROOT / 'tools/proposal-builder/phase17_creator_operator_pipeline_cli_20260608.ts').read_text(encoding='utf-8')
for term in [
    'phase17.creator_operator_pipeline.v1',
    'non_canonical_creator_operator_pipeline',
    'ready_for_operator_review',
    'creator_operator_pipeline_submission_bundle_stage_executed',
    'creator_operator_pipeline_manifest_signature_stage_executed',
    'creator_operator_pipeline_ready_for_operator_review',
    'computePhase17CreatorOperatorPipelineReportHash',
    'computePhase17CreatorSubmissionBundleReportHash',
    'reportHash',
    'submissionBundleHash',
    'creatorManifestSignatureHash',
    'live_governance_transaction_submission_external',
    'production_creator_identity_provider_required',
    'creator_manifest_signature_requires_managed_external_key_custody',
]:
    assert term in creator_operator_pipeline, f'creator operator pipeline missing term: {term}'

editor_fixture_library = (ROOT / 'content/mod-fixtures/phase17_editor_fixture_library_20260606.json').read_text(encoding='utf-8')
for term in [
    'phase17.editor_fixture_library.v1',
    'LOCAL_EDITOR_FIXTURE_LIBRARY_NOT_CANONICAL',
    'map_editor',
    'quest_dialogue_editor',
    'item_editor',
    'proposal_review',
    'script_module_rejected',
    'authority_claim_rejected',
    'clientCanGrantRewards',
]:
    assert term in editor_fixture_library, f'editor fixture library missing term: {term}'

editor_fixture_tool = (ROOT / 'tools/editor/phase17_editor_fixture_library_20260606.ts').read_text(encoding='utf-8')
for term in [
    'phase17.editor_fixture_library_check.v1',
    'non_canonical_editor_fixture_library_validator',
    'library_missing_required_editor_surfaces',
    'library_missing_required_blocked_module_cases',
    'policy_allows_client_canon_activation',
    'map_risk_warning_positive_case_present',
    'quest_reward_authority_boundary_preserved',
    'item_balance_shape_cases_passed',
    'computePhase17BlockedModuleContentHash',
    'computePhase17EditorFixtureHash',
    'computePhase17EditorFixtureLibraryReportHash',
    'reportHash',
    'project_fixture_hash_mismatch',
    'editor_fixture_content_hash_mismatch',
    'editor_fixture_hash_mismatch',
    'editor_fixture_executable_script_forbidden',
]:
    assert term in editor_fixture_tool, f'editor fixture validator missing term: {term}'

content_validator = (ROOT / 'tools/content-validator/phase17_content_validation_pipeline_20260521.ts').read_text(encoding='utf-8')
for term in [
    'computePhase17EditorContentPackContentHash',
    'computePhase17ContentModuleHash',
    'computePhase17AssetPackageHash',
    'computePhase17ContentValidationReportHash',
    'creator_content_module_hashes_verified',
    'creator_module_content_hash_mismatch',
    'creator_validation_report_content_hash_mismatch',
    'creator_validation_report_asset_hash_mismatch',
    'creator_validation_report_hash_mismatch',
]:
    assert term in content_validator, f'creator content validator missing term: {term}'

asset_reference_validator = (ROOT / 'tools/content-validator/phase17_asset_reference_validator_20260521.ts').read_text(encoding='utf-8')
for term in [
    'SHA256_CONTENT_HASH_PATTERN',
    'assetReferenceHasValidContentHash',
    'sha256:[a-f0-9]{64}',
    'asset.assetId.trim()',
]:
    assert term in asset_reference_validator, f'asset reference validator missing strict hash term: {term}'

creator_pack_fixture = (ROOT / 'content/mod-fixtures/dev_editor_content_pack_phase17_20260521.json').read_text(encoding='utf-8')
creator_report_fixture = (ROOT / 'content/mod-fixtures/dev_content_validation_report_phase17_20260521.json').read_text(encoding='utf-8')
creator_view = (ROOT / 'apps/godot-client/project/src/editor/phase17_creator_proposal_view_20260527.gd').read_text(encoding='utf-8')
phase17_loader = (ROOT / 'engine/mod-runtime/phase17_local_mod_loader_20260521.gd').read_text(encoding='utf-8')
for placeholder_hash in [
    'sha256:' + '7' * 64,
    'sha256:' + '8' * 64,
    'sha256:' + '9' * 64,
    'sha256:' + 'a' * 64,
    'sha256:' + 'b' * 64,
    'sha256:' + 'c' * 64,
    'sha256:' + 'd' * 64,
]:
    assert placeholder_hash not in creator_pack_fixture, f'creator content pack retains placeholder hash {placeholder_hash}'
    assert placeholder_hash not in creator_report_fixture, f'creator validation report retains placeholder hash {placeholder_hash}'
    assert placeholder_hash not in creator_view, f'creator proposal view retains placeholder hash {placeholder_hash}'
for term in [
    '_is_strict_sha256',
    'local_pack_manifest_hash_invalid',
    'local_pack_asset_manifest_hash_invalid',
    'module_content_hash_invalid',
    'creator_manifest_hash_invalid',
    'creator_asset_manifest_hash_invalid',
    'creator_module_shape_invalid',
    'ch >= "a" and ch <= "f"',
]:
    assert term in (phase17_loader + creator_view), f'Phase 17 Godot strict hash validation missing term: {term}'
assert 'pack.get("manifest_hash", "")).begins_with("sha256:")' not in phase17_loader, 'Phase 17 local mod loader still uses prefix-only manifest hash validation'
assert 'pack.get("asset_manifest_hash", "")).begins_with("sha256:")' not in phase17_loader, 'Phase 17 local mod loader still uses prefix-only asset manifest hash validation'
assert 'module.get("content_hash", "")).begins_with("sha256:")' not in phase17_loader, 'Phase 17 local mod loader still uses prefix-only module content hash validation'
assert 'content_hash", "")).begins_with("sha256:")' not in creator_view, 'Phase 17 creator proposal view still uses prefix-only module hash validation'

crash_hook = (ROOT / 'engine/telemetry-runtime/phase18_crash_hook_smoke_20260606.gd').read_text(encoding='utf-8')
for term in [
    'phase18.godot_crash_hook_smoke.v1',
    'phase18.chunk_streaming_stress_telemetry.v1',
    'phase18.minimap_render_telemetry.v1',
    'phase18.visual_surface_telemetry.v1',
    'phase18.origin_renderer_telemetry.v1',
    'local_godot_crash_hook_smoke_not_deployed_telemetry',
    'local_chunk_streaming_stress_telemetry_not_deployed',
    'local_minimap_render_telemetry_not_deployed',
    'local_visual_surface_telemetry_not_deployed',
    'local_origin_renderer_telemetry_not_deployed',
    'source_map_evidence_required',
    'symbol_artifact_required',
    'crash_hook_smoke_is_local_only',
    'chunk_streaming_stress_telemetry_is_local_diagnostic_only',
    'minimap_render_telemetry_is_local_diagnostic_only',
    'visual_surface_telemetry_is_local_diagnostic_only',
    'origin_renderer_telemetry_is_local_diagnostic_only',
    'origin_tutorial_progress_is_preview_not_canonical_state',
    'source_minimap_render_hash',
    'source_visual_surface_hash',
    'source_origin_start_renderer_hash',
    'phase14_visual_surface_is_presentation_evidence_not_final_art',
    'can_approve_final_art',
    'can_reveal_hidden_content',
    'can_apply_origin_completion',
    'production_telemetry_upload_requires_deployed_privacy_approval',
]:
    assert term in crash_hook, f'Phase 18 crash hook smoke missing term: {term}'

crash_symbol_evidence = (ROOT / 'telemetry/backend/phase18_crash_symbol_evidence_cli_20260606.ts').read_text(encoding='utf-8')
for term in [
    'phase18.crash_symbol_evidence.v1',
    'non_canonical_crash_symbol_evidence_validator',
    'source_map_missing',
    'symbol_artifact_missing',
    'symbol_artifact_hash_mismatch',
    'source_map_metadata_hash_mismatch',
    'computePhase18CrashSymbolSourceMapBundleHash',
    'source_map_bundle_hash_mismatch',
    'validatePhase18TelemetryContextManifestHashes',
    'telemetry_context_manifest_hashes_verified',
    'telemetry_report_context_hash',
    'policy_allows_client_raw_stack_symbolication',
    'production_symbol_upload_service_required',
    'computePhase18CrashSymbolEvidenceReportHash',
    'reportHash',
]:
    assert term in crash_symbol_evidence, f'Phase 18 crash symbol evidence missing term: {term}'

release_artifact_symbol_evidence = (
    ROOT / 'telemetry/backend/phase18_release_artifact_symbol_evidence_cli_20260620.ts'
).read_text(encoding='utf-8')
for term in [
    'phase18.release_artifact_symbol_evidence.v1',
    'non_canonical_release_artifact_symbol_evidence_builder',
    'computePhase21GodotExportExecutionReportHash',
    'godot_export_report_hash_verified',
    'godot_export_report_hash_mismatch',
    'release_artifact_hash_bound',
    'generated_crash_symbol_evidence_validated',
    'production_source_map_upload_service_required',
    'platform_signed_release_artifacts_remain_external',
    'computePhase18ReleaseArtifactSymbolEvidenceReportHash',
    'reportHash',
]:
    assert term in release_artifact_symbol_evidence, (
        f'Phase 18 release artifact symbol evidence missing term: {term}'
    )

crash_family_matrix = (ROOT / 'content/telemetry-fixtures/phase18_crash_family_matrix_20260606.json').read_text(encoding='utf-8')
for term in [
    'phase18.crash_family_matrix.v1',
    'LOCAL_CRASH_FAMILY_MATRIX_NOT_DEPLOYED_TELEMETRY',
    'runtime',
    'rendering',
    'networking',
    'content',
    'privacy_redaction',
    'unsafe_unredacted_secret_rejected',
    'clientCanApprovePrivacy',
]:
    assert term in crash_family_matrix, f'Phase 18 crash family matrix missing term: {term}'

crash_family_tool = (ROOT / 'telemetry/backend/phase18_crash_family_matrix_cli_20260606.ts').read_text(encoding='utf-8')
for term in [
    'phase18.crash_family_matrix_check.v1',
    'non_canonical_crash_family_matrix_validator',
    'matrix_missing_required_crash_families',
    'matrix_missing_required_platforms',
    'matrix_missing_unsafe_telemetry_rejection_case',
    'policy_allows_client_production_upload',
    'runtime_hook_snapshot_coverage_present',
    'symbol_source_map_targets_present',
    'computePhase18CrashFamilyCaseHash',
    'computePhase18CrashFamilySourceMapHash',
    'computePhase18CrashFamilySymbolArtifactHash',
    'computePhase18CrashFamilyBundleHash',
    'validatePhase18TelemetryContextManifestHashes',
    'telemetry_context_manifest_hashes_verified',
    'case_fixture_hash_mismatch',
    'source_map_hash_mismatch',
    'symbol_artifact_hash_mismatch',
    'bundle_hash_mismatch',
    'computePhase18CrashFamilyMatrixReportHash',
    'reportHash',
]:
    assert term in crash_family_tool, f'Phase 18 crash family validator missing term: {term}'

privacy_request_cli = (ROOT / 'telemetry/backend/phase18_privacy_request_cli_20260606.ts').read_text(encoding='utf-8')
for term in [
    'phase18.privacy_request_report.v1',
    'non_canonical_privacy_request_operator_fixture',
    'privacy_request_subject_reports_missing',
    'validatePhase18TelemetryContextManifestHashes',
    'privacy_request_telemetry_context_manifest_hashes_verified',
    'privacy_request_report_context_hash',
    'production_telemetry_store_required_for_live_deletion_or_export',
    'legal_privacy_approval_required_for_production_processing',
    'computePhase18PrivacyRequestReportHash',
    'reportHash',
]:
    assert term in privacy_request_cli, f'Phase 18 privacy request CLI missing term: {term}'

admin_dashboard_cli = (ROOT / 'telemetry/backend/phase18_admin_dashboard_cli_20260608.ts').read_text(encoding='utf-8')
for term in [
    'phase18.admin_dashboard_report.v1',
    'non_canonical_local_telemetry_admin_dashboard_report',
    'LOCAL_TELEMETRY_ADMIN_DASHBOARD_FIXTURE_NOT_PRODUCTION_UI',
    'admin_dashboard_report_raw_messages_suppressed',
    'hosted_production_admin_ui',
    'real_symbol_upload_and_symbolication',
    'computePhase18AdminDashboardCliReportHash',
    'reportHash',
]:
    assert term in admin_dashboard_cli, f'Phase 18 admin dashboard CLI missing term: {term}'

telemetry_store_admin_dashboard = (ROOT / 'telemetry/backend/phase18_telemetry_store_admin_dashboard_cli_20260619.ts').read_text(encoding='utf-8')
for term in [
    'phase18.telemetry_store_admin_dashboard_report.v1',
    'non_canonical_local_telemetry_store_admin_dashboard_report',
    'telemetry_store_admin_records_loaded',
    'telemetry_store_admin_grouped_crashes_built',
    'telemetry_store_admin_raw_messages_suppressed',
    'hosted_production_admin_ui',
    'real_symbol_upload_and_symbolication',
    'computePhase18TelemetryStoreAdminDashboardReportHash',
    'reportHash',
]:
    assert term in telemetry_store_admin_dashboard, f'Phase 18 telemetry store admin dashboard missing term: {term}'

admin_dashboard_model = (ROOT / 'telemetry/backend/phase18_admin_dashboard_model_20260521.ts').read_text(encoding='utf-8').lower()
for term in [
    'computephase18telemetrysymbolartifacthash',
    'computephase18telemetrysymbolsourcemaphash',
    'admin_dashboard_symbol_artifact_invalid',
    'artifact_hash_mismatch',
    'source_map_hash_mismatch',
]:
    assert term in admin_dashboard_model, f'Phase 18 admin dashboard model missing term: {term}'

telemetry_ingest_store = (ROOT / 'telemetry/backend/phase18_telemetry_ingest_store_cli_20260619.ts').read_text(encoding='utf-8')
for term in [
    'phase18.telemetry_ingest_store_report.v1',
    'phase18.telemetry_ingest_store_record.v1',
    'non_canonical_local_telemetry_ingest_store',
    'LOCAL_TELEMETRY_INGEST_STORE_RECORD_NOT_PRODUCTION_STORAGE',
    'telemetry_ingest_reports_accepted_by_privacy_gate',
    'telemetry_ingest_store_bounded_storage_enforced',
    'telemetry_ingest_report_rejected',
    'production_telemetry_upload_requires_deployed_privacy_approval',
    'deployed_telemetry_store',
    'computePhase18TelemetryIngestStoreRecordHash',
    'computePhase18TelemetryIngestStoreReportHash',
    'reportHash',
]:
    assert term in telemetry_ingest_store, f'Phase 18 telemetry ingest store missing term: {term}'

telemetry_store_privacy_operation = (ROOT / 'telemetry/backend/phase18_telemetry_store_privacy_operation_cli_20260619.ts').read_text(encoding='utf-8')
for term in [
    'phase18.telemetry_store_privacy_operation.v1',
    'phase18.telemetry_store_privacy_request.v1',
    'non_canonical_local_telemetry_store_privacy_operation',
    'LOCAL_TELEMETRY_STORE_PRIVACY_REQUEST_NOT_PRODUCTION_OPERATION',
    'telemetry_store_privacy_records_loaded',
    'telemetry_store_privacy_export_entries_built',
    'telemetry_store_privacy_deletion_tombstones_built',
    'telemetry_store_privacy_local_store_mutated_for_deletion',
    'live_deletion_or_export_transaction_log',
    'computePhase18TelemetryStorePrivacyOperationReportHash',
    'reportHash',
]:
    assert term in telemetry_store_privacy_operation, f'Phase 18 telemetry store privacy operation missing term: {term}'

admin_dashboard_fixture = (ROOT / 'content/telemetry-fixtures/phase18_admin_dashboard_fixture_20260608.json').read_text(encoding='utf-8')
for term in [
    'phase18.admin_dashboard_fixture.v1',
    'LOCAL_TELEMETRY_ADMIN_DASHBOARD_FIXTURE_NOT_PRODUCTION_UI',
    'NETWORK_DESYNC',
    'privacy-export-20260606-001',
]:
    assert term in admin_dashboard_fixture, f'Phase 18 admin dashboard fixture missing term: {term}'

privacy_request_operation = (ROOT / 'telemetry/backend/phase18_privacy_request_operation_cli_20260608.ts').read_text(encoding='utf-8')
for term in [
    'phase18.privacy_request_operation_report.v1',
    'non_canonical_local_privacy_request_operation',
    'productionTelemetryAuthority: false',
    'privacy_request_export_entries_built',
    'privacy_request_deletion_tombstones_built',
    'privacy_request_operation_policy_allows_live_deletion',
    'live_deletion_or_export_transaction_log',
    'production_telemetry_store_required_for_live_deletion_or_export',
    'computePhase18PrivacyRequestOperationReportHash',
    'reportHash',
]:
    assert term in privacy_request_operation, f'Phase 18 privacy request operation missing term: {term}'

retention_job_cli = (ROOT / 'telemetry/backend/phase18_retention_job_cli_20260608.ts').read_text(encoding='utf-8')
for term in [
    'phase18.retention_job_report.v1',
    'non_canonical_local_telemetry_retention_job',
    'LOCAL_TELEMETRY_RETENTION_JOB_FIXTURE_NOT_PRODUCTION_EXECUTION',
    'retention_job_raw_purge_candidates_built',
    'retention_job_grouped_expiration_candidates_built',
    'retention_job_tombstones_built',
    'production_telemetry_store_required_for_live_retention_execution',
    'computePhase18RetentionJobReportHash',
    'reportHash',
]:
    assert term in retention_job_cli, f'Phase 18 retention job CLI missing term: {term}'

telemetry_store_retention_operation = (ROOT / 'telemetry/backend/phase18_telemetry_store_retention_operation_cli_20260619.ts').read_text(encoding='utf-8')
for term in [
    'phase18.telemetry_store_retention_operation.v1',
    'non_canonical_local_telemetry_store_retention_operation',
    'telemetry_store_retention_records_loaded',
    'telemetry_store_retention_raw_purge_candidates_built',
    'telemetry_store_retention_tombstones_built',
    'telemetry_store_retention_local_store_mutated',
    'live_retention_job_execution_log',
    'production_backup_before_retention_delete',
    'computePhase18TelemetryStoreRetentionOperationReportHash',
    'reportHash',
]:
    assert term in telemetry_store_retention_operation, f'Phase 18 telemetry store retention operation missing term: {term}'

retention_job_fixture = (ROOT / 'content/telemetry-fixtures/phase18_retention_job_fixture_20260608.json').read_text(encoding='utf-8')
for term in [
    'phase18.retention_job_fixture.v1',
    'LOCAL_TELEMETRY_RETENTION_JOB_FIXTURE_NOT_PRODUCTION_EXECUTION',
    'phase18-retention-raw-old',
    'expectedRawPurgeReportIds',
    'expectedExpiredGroupKeys',
]:
    assert term in retention_job_fixture, f'Phase 18 retention job fixture missing term: {term}'

screenshot_permission_cli = (ROOT / 'telemetry/backend/phase18_screenshot_permission_cli_20260608.ts').read_text(encoding='utf-8')
for term in [
    'phase18.screenshot_permission_report.v1',
    'non_canonical_local_screenshot_permission_evidence',
    'LOCAL_SCREENSHOT_PERMISSION_FIXTURE_NOT_PRODUCTION_CAPTURE',
    'screenshot_permission_explicit_consent_required',
    'screenshot_permission_no_live_capture',
    'screenshot_permission_no_raw_image_storage',
    'computePhase18ScreenshotAttachmentMetadataHash',
    'attachment_content_hash_mismatch',
    'real_platform_screenshot_permission_api_required_for_release',
    'computePhase18ScreenshotPermissionReportHash',
    'reportHash',
]:
    assert term in screenshot_permission_cli, f'Phase 18 screenshot permission CLI missing term: {term}'

screenshot_permission_fixture = (ROOT / 'content/telemetry-fixtures/phase18_screenshot_permission_fixture_20260608.json').read_text(encoding='utf-8')
for term in [
    'phase18.screenshot_permission_fixture.v1',
    'LOCAL_SCREENSHOT_PERMISSION_FIXTURE_NOT_PRODUCTION_CAPTURE',
    'screenshot-consented-redacted',
    'expectedAttachedCaseIds',
    'expectedRejectedCaseIds',
]:
    assert term in screenshot_permission_fixture, f'Phase 18 screenshot permission fixture missing term: {term}'

restore_fixture = (ROOT / 'content/telemetry-fixtures/phase18_telemetry_restore_fixture_20260607.json').read_text(encoding='utf-8')
for term in [
    'phase18.telemetry_restore_fixture.v1',
    'LOCAL_TELEMETRY_RESTORE_FIXTURE_NOT_PRODUCTION_RESTORE',
    'performsProductionRestore',
    'phase18-restore-report-a',
]:
    assert term in restore_fixture, f'Phase 18 telemetry restore fixture missing term: {term}'

restore_drill_cli = (ROOT / 'telemetry/backend/phase18_telemetry_restore_drill_cli_20260607.ts').read_text(encoding='utf-8')
for term in [
    'phase18.telemetry_restore_drill_report.v1',
    'non_canonical_telemetry_restore_drill',
    'telemetry_restore_privacy_queue_rebuilt',
    'validatePhase18TelemetryContextManifestHashes',
    'telemetry_restore_context_manifest_hashes_verified',
    'telemetry_restore_record_context_hash',
    'telemetry_restore_sensitive_marker_detected',
    'production_telemetry_store_required_for_live_restore',
    'computePhase18TelemetryRestoreDrillReportHash',
    'reportHash',
]:
    assert term in restore_drill_cli, f'Phase 18 telemetry restore drill missing term: {term}'

store_restore_drill_cli = (ROOT / 'telemetry/backend/phase18_telemetry_store_restore_drill_cli_20260619.ts').read_text(encoding='utf-8')
for term in [
    'phase18.telemetry_store_restore_drill.v1',
    'non_canonical_local_telemetry_store_restore_drill',
    'productionTelemetryAuthority: false',
    'parsePhase18TelemetryIngestStoreRecords',
    'telemetry_store_restore_backup_record_hashes_verified',
    'telemetry_store_restore_context_manifest_hashes_verified',
    'telemetry_store_restore_written_to_isolated_path',
    'telemetry_store_restore_hash_matches_backup',
    'telemetry_store_restore_paths_must_be_distinct',
    'production_backup_artifact_and_restore_target',
    'computePhase18TelemetryStoreRestoreDrillReportHash',
    'reportHash',
]:
    assert term in store_restore_drill_cli, f'Phase 18 telemetry store restore drill missing term: {term}'

indexer_restore_drill_cli = (ROOT / 'tools/indexer/phase21_indexer_postgres_restore_drill_cli_20260531.ts').read_text(encoding='utf-8')
for term in [
    'phase21.indexer_postgres_restore_drill.v1',
    'non_canonical_indexer_postgres_restore_drill',
    'restore_database_url_configured',
    'backup_sql_loaded',
    'required_restore_tables_present',
    'restore_drill_must_target_isolated_database_not_primary_production',
    'restore_drill_is_not_external_disaster_recovery_approval',
    'restore_database_url_not_configured',
    'reportHash: string',
    'computePhase21IndexerPostgresRestoreDrillReportHash',
]:
    assert term in indexer_restore_drill_cli, f'Phase 21 indexer Postgres restore drill missing term: {term}'

transport_matrix = (ROOT / 'content/network-fixtures/phase15_transport_simulation_matrix_20260606.json').read_text(encoding='utf-8')
phase15_session_validator = (ROOT / 'networking/session-validator/phase15_session_validator_20260521.ts').read_text(encoding='utf-8')
for term in [
    'computePhase15CanonManifestHash',
    'computePhase15RulesetHash',
    'computePhase15PreStateHash',
    'computePhase15CommandLogHash',
    'computePhase15PostStateHash',
    'computePhase15ReplayHash',
    'canon_manifest_hash_mismatch',
    'ruleset_hash_mismatch',
    'pre_state_hash_mismatch',
    'command_log_hash_mismatch',
    'post_state_hash_mismatch',
    'replay_hash_mismatch',
]:
    assert term in phase15_session_validator, f'Phase 15 session validator missing term: {term}'

phase15_session_runtime = (ROOT / 'networking/session-runtime/phase15_session_runtime_20260527.ts').read_text(encoding='utf-8')
phase15_command_relay = (ROOT / 'networking/relay/phase15_command_relay_20260521.ts').read_text(encoding='utf-8')
phase15_replay_enforcer = (ROOT / 'networking/anti-cheat/phase15_anti_cheat_replay_enforcer_20260521.ts').read_text(encoding='utf-8')
for term in [
    'PHASE15_SHA256_PATTERN',
    '^sha256:[a-f0-9]{64}$',
    'bad_previous_hash',
]:
    assert term in phase15_session_runtime, f'Phase 15 session runtime missing previous-hash guard term: {term}'
    assert term in phase15_command_relay, f'Phase 15 command relay missing previous-hash guard term: {term}'
for term in [
    'PHASE15_REPLAY_SHA256_PATTERN',
    '^sha256:[a-f0-9]{64}$',
    'invalid_previous_hash',
    'settlement_blocked_by_replay_enforcement',
]:
    assert term in phase15_replay_enforcer, f'Phase 15 replay enforcer missing strict hash guard term: {term}'
assert 'a-fA-F' not in phase15_replay_enforcer, 'Phase 15 replay enforcer still accepts uppercase hash characters'

phase15_session_fixture = (ROOT / 'content/network-fixtures/dev_network_session_phase15_20260521.json').read_text(encoding='utf-8')
phase15_match_result_fixture = (ROOT / 'content/network-fixtures/dev_network_match_result_phase15_20260521.json').read_text(encoding='utf-8')
for placeholder_hash in [
    'sha256:' + '1' * 64,
    'sha256:' + '2' * 64,
    'sha256:' + 'a' * 64,
    'sha256:' + 'b' * 64,
    'sha256:' + 'c' * 64,
    'sha256:' + 'd' * 64,
]:
    assert placeholder_hash not in phase15_session_fixture, f'Phase 15 session fixture retains placeholder hash {placeholder_hash}'
    assert placeholder_hash not in phase15_match_result_fixture, f'Phase 15 match result fixture retains placeholder hash {placeholder_hash}'

settlement_package_tool = (ROOT / 'tools/settlement/phase21_on_chain_settlement_package_20260531.ts').read_text(encoding='utf-8')
settlement_validator_tool = (ROOT / 'tools/settlement/phase21_settlement_validator_service_20260531.ts').read_text(encoding='utf-8')
settlement_validator_cli_tool = (ROOT / 'tools/settlement/phase21_settlement_validator_cli_20260531.ts').read_text(encoding='utf-8')
settlement_broadcast_cli_tool = (ROOT / 'tools/settlement/phase21_settlement_broadcast_cli_20260531.ts').read_text(encoding='utf-8')
settlement_confirm_cli_tool = (ROOT / 'tools/settlement/phase21_settlement_confirm_cli_20260531.ts').read_text(encoding='utf-8')
settlement_package_cli_tool = (ROOT / 'tools/settlement/phase21_settlement_package_cli_20260604.ts').read_text(encoding='utf-8')
settlement_execute_cli_tool = (ROOT / 'tools/settlement/phase21_settlement_execute_cli_20260604.ts').read_text(encoding='utf-8')
assert 'const SHA256_PATTERN = /^sha256:[a-f0-9]{64}$/;' in settlement_package_tool, 'Phase 21 settlement package builder must require lowercase SHA-256 evidence'
assert 'const SHA256_PATTERN = /^sha256:[a-fA-F0-9]{64}$/;' not in settlement_package_tool, 'Phase 21 settlement package builder must not normalize uppercase SHA-256 evidence'
for term in [
    'computePhase21OnChainSettlementPackageHash',
    'settlement_package_hash_bound',
    'settlement_package_hash_verified',
    'settlement_package_hash_mismatch',
    'settlement_package_hash_invalid',
    'computePhase21SettlementValidatorDecisionHash',
]:
    assert term in settlement_validator_tool, f'Phase 21 settlement validator missing package hash guard term: {term}'
for term in [
    'computePhase21SettlementValidatorDecisionHash',
    'validator_decision_attestation_hash_mismatch',
    'reportHash: string',
    'computePhase21SettlementBroadcastReceiptHash',
]:
    assert term in settlement_broadcast_cli_tool, f'Phase 21 settlement broadcast CLI missing validator decision hash guard term: {term}'
for term in [
    'computePhase21SettlementBroadcastReceiptHash',
    'broadcast_receipt_hash_mismatch',
    'broadcast_receipt_not_submitted',
    'broadcast_receipt_not_executed',
    'broadcast_receipt_blocked',
]:
    assert term in settlement_confirm_cli_tool, f'Phase 21 settlement confirm CLI missing broadcast receipt integrity term: {term}'
for term in [
    'Phase15ReplayOperatorReviewQueueReport',
    'phase15_replay_operator_review_checked',
    'phase15_replay_operator_review_session_bound',
    'replay_operator_review_not_ready',
    'replay_operator_review_session_not_proven',
    'replay_operator_review_blockers_invalid',
    'replay_operator_review_queue_items_invalid',
    'replay_operator_quarantine',
    'replay_operator_rejects_settlement',
]:
    assert term in settlement_validator_tool, f'Phase 21 settlement validator missing replay operator review term: {term}'
for term in [
    '--replay-operator-review',
    'replayOperatorReviewPath',
    'Phase15ReplayOperatorReviewQueueReport',
]:
    assert term in settlement_validator_cli_tool, f'Phase 21 settlement validator CLI missing replay operator review term: {term}'
assert 'computePhase21OnChainSettlementPackageHash' in settlement_package_tool, 'Phase 21 settlement package helper missing package hash recomputation'
for term in [
    'reportHash: string',
    'computePhase21SettlementPackageCliReportHash',
    'finalizePhase21SettlementPackageCliReport',
    'canonicalizeJson',
]:
    assert term in settlement_package_cli_tool, f'Phase 21 settlement package CLI missing report self-hash term: {term}'
for term in [
    'reportHash: string',
    'computePhase21SettlementExecuteReportHash',
    'finalizePhase21SettlementExecuteReport',
    'canonicalizeJson',
    '--replay-operator-review',
    'replayOperatorReviewPath',
    'Phase15ReplayOperatorReviewQueueReport',
    'replayOperatorReview',
]:
    assert term in settlement_execute_cli_tool, f'Phase 21 settlement execute CLI missing report self-hash term: {term}'

for term in [
    'phase15.transport_simulation_matrix.v1',
    'LOCAL_TRANSPORT_SIMULATION_NOT_DEPLOYED_RELAY',
    'requiresLatencySimulation',
    'requiresPacketLossSimulation',
    'requiresReconnectSimulation',
    'requiresDesyncRepairSimulation',
    'requiresCommandSignatureVerification',
    'participantPublicKeys',
    'commandSignature',
    'caseHash',
    'ed25519_test_fixture',
    'clientCanSettleCanon',
    'hostile_zone_reconnect_expired_quarantine',
    'hardcore_clean_strict_review',
    'hostile_zone_pvp',
    'hardcore_zone',
]:
    assert term in transport_matrix, f'Phase 15 transport matrix missing term: {term}'

transport_sim = (ROOT / 'networking/transport/phase15_transport_simulation_harness_20260606.ts').read_text(encoding='utf-8')
for term in [
    'phase15.transport_simulation_report.v1',
    'non_canonical_transport_simulation_harness',
    'transport_capabilities_missing',
    'packet_loss_simulation',
    'reconnect_simulation',
    'desync_repair_snapshot_submitted',
    'command_signature_verified',
    'command_signature_verification_failed',
    'phase15_runtime_command_without_signature',
    'computePhase15TransportSimulationCaseHash',
    'computePhase15TransportSessionConfigHash',
    'computePhase15TransportResyncSnapshotHash',
    'case_hash_mismatch',
    'ruleset_hash_mismatch',
    'resync_snapshot_hash_mismatch',
    'deployed_relay_matchmaking_required_for_production',
    'computePhase15TransportSimulationReportHash',
    'reportHash',
]:
    assert term in transport_sim, f'Phase 15 transport simulation missing term: {term}'

transport_replay_handoff = (ROOT / 'networking/transport/phase15_transport_replay_storage_handoff_cli_20260608.ts').read_text(encoding='utf-8')
for term in [
    'phase15.transport_replay_storage_handoff.v1',
    'non_canonical_transport_replay_storage_handoff',
    'transport_replay_storage_handoff_is_local_only',
    'deployed_relay_storage_required_for_production',
    'validator_replay_service_required_for_production',
    'transport_replay_archive_items_built',
    'transport_replay_hashes_bound',
    'source_report_not_passed',
    'source_report_claims_canonical_authority',
    'computePhase15TransportReplayStorageHandoffReportHash',
    'reportHash',
]:
    assert term in transport_replay_handoff, f'Phase 15 transport replay handoff missing term: {term}'

wallet_auth_matrix = (ROOT / 'content/network-fixtures/phase15_wallet_auth_challenge_20260608.json').read_text(encoding='utf-8')
for term in [
    'phase15.wallet_auth_challenge_matrix.v1',
    'LOCAL_WALLET_AUTH_CHALLENGE_NOT_PRODUCTION_IDENTITY',
    'requiresEthereumSignedMessageVerification',
    'clientCanAuthorizeSession',
    'dev_wallet_valid_session_challenge',
    'tampered_signature_rejected',
    'expired_challenge_rejected',
    'client_authority_claim_rejected',
    'productionAuthAuthority',
]:
    assert term in wallet_auth_matrix, f'Phase 15 wallet auth matrix missing term: {term}'

wallet_auth_tool = (ROOT / 'networking/auth/phase15_wallet_auth_challenge_cli_20260608.ts').read_text(encoding='utf-8')
for term in [
    'phase15.wallet_auth_challenge_report.v1',
    'computePhase15WalletAuthChallengeReportHash',
    'reportHash',
    'non_canonical_wallet_auth_challenge_rehearsal',
    'cast',
    'wallet',
    'verify',
    'wallet_signature_invalid',
    'wallet_challenge_expired',
    'client_authority_claimed',
    'policy_allows_client_session_authorization',
    'productionAuthAuthority: false',
    'session_authorization_remains_server_side',
]:
    assert term in wallet_auth_tool, f'Phase 15 wallet auth challenge tool missing term: {term}'

matchmaking_tool = (ROOT / 'networking/matchmaking/phase15_matchmaking_service_20260521.ts').read_text(encoding='utf-8')
matchmaking_cli = (ROOT / 'networking/matchmaking/phase15_matchmaking_admission_cli_20260620.ts').read_text(encoding='utf-8')
package_json = (ROOT / 'package.json').read_text(encoding='utf-8')
for term in [
    'phase15.matchmaking_admission_report.v1',
    'non_canonical_matchmaking_admission_rehearsal',
    'computePhase15MatchmakingAdmissionReportHash',
    'wallet_auth_required_for_matchmaking',
    'risk_confirmation_missing',
    'relay_candidate_selected',
    'replay_storage_ready_for_matchmaking',
    'validator_replay_ready_for_matchmaking',
    'client_authority_claimed_for_matchmaking',
    'deployed_relay_matchmaking_required_for_production',
    'productionRelayAuthority: false',
]:
    assert term in matchmaking_tool, f'Phase 15 matchmaking admission tool missing term: {term}'
for term in [
    'network:matchmaking-admission',
    'phase15.matchmaking_admission_report.v1',
    '--request',
    '--candidates',
    '--policy',
    'matchmaking_request_path_missing',
    'matchmaking_candidates_path_missing',
    'matchmaking_admission_cli_failed',
]:
    assert term in matchmaking_cli or term in package_json, f'Phase 15 matchmaking admission CLI missing term: {term}'

relay_transcript_cli = (ROOT / 'networking/relay/phase15_command_relay_transcript_cli_20260620.ts').read_text(encoding='utf-8')
for term in [
    'network:relay-transcript',
    'phase15.relay_transcript_report.v1',
    'non_canonical_relay_transcript_rehearsal',
    'runPhase15RelayTranscriptCli',
    'computePhase15RelayTranscriptReportHash',
    'computePhase15RelayTranscriptCommandLogHash',
    'matchmaking_admission_hash_mismatch',
    'matchmaking_admission_not_matched',
    'source_report_claims_production_relay_authority',
    'relay_command_rejected',
    'out_of_sequence',
    'deployed_relay_required_for_production',
    'validator_replay_service_required_for_production',
    'settlement_execution_remains_external',
    'productionRelayAuthority: false',
    'settlementAuthority: false',
    'reportHash',
]:
    assert term in relay_transcript_cli or term in package_json, f'Phase 15 relay transcript CLI missing term: {term}'

relay_replay_enforcement_cli = (ROOT / 'networking/anti-cheat/phase15_relay_replay_enforcement_cli_20260620.ts').read_text(encoding='utf-8')
for term in [
    'network:relay-replay-enforce',
    'phase15.relay_replay_enforcement_report.v1',
    'non_canonical_relay_replay_enforcement_handoff',
    'runPhase15RelayReplayEnforcementCli',
    'computePhase15RelayReplayEnforcementReportHash',
    'computePhase15AntiCheatReplayDecisionAuditHash',
    'relay_transcript_hash_mismatch',
    'relay_transcript_command_log_hash_mismatch',
    'relay_command_hash_mismatch',
    'anti_cheat_replay_rejected',
    'validatorServiceAuthority: false',
    'deployed_validator_replay_service_required_for_production',
    'production_anti_cheat_service_required_for_production',
    'settlement_execution_remains_external',
    'reportHash',
]:
    assert term in relay_replay_enforcement_cli or term in package_json, f'Phase 15 relay replay enforcement CLI missing term: {term}'

godot_websocket_transport = (ROOT / 'engine/network-runtime/phase15_websocket_transport_adapter_20260608.gd').read_text(encoding='utf-8')
for term in [
    'phase15.godot_websocket_transport_adapter.v1',
    'GODOT_WEBSOCKET_TRANSPORT_ADAPTER_NOT_DEPLOYED_RELAY',
    'godot_websocket_peer',
    'phase15.godot_websocket_command_frame.v1',
    'deployed_relay_endpoint_required_for_production',
    'production_wallet_or_account_signature_required',
    'validator_replay_service_required_for_production',
    'settlement_execution_remains_external',
    'client_can_settle',
]:
    assert term in godot_websocket_transport, f'Phase 15 Godot websocket transport missing term: {term}'

replay_operator_review = (ROOT / 'networking/anti-cheat/phase15_replay_operator_review_cli_20260608.ts').read_text(encoding='utf-8')
for term in [
    'phase15.replay_operator_review_queue.v1',
    'non_canonical_replay_operator_review',
    'send_to_validator_review',
    'quarantine_rewards_for_operator_review',
    'reject_replay_and_escalate',
    'PHASE15_REPLAY_OPERATOR_REVIEW',
    'operator_review_telemetry_privacy_safe',
    'computePhase15AntiCheatReplayDecisionAuditHash',
    'computePhase15RelayReplayEnforcementReportHash',
    'phase15.relay_replay_enforcement_report.v1',
    'relayReplayEnforcementReports',
    'relay_replay_enforcement_report',
    'report_hash_mismatch',
    'validatorServiceAuthority',
    'audit_evidence_hash_verified',
    'audit_evidence_hash_mismatch',
    'audit_evidence_hash_invalid',
    'replay_operator_review_queue_is_not_live_anti_cheat_or_settlement_authority',
]:
    assert term in replay_operator_review, f'Phase 15 replay operator review missing term: {term}'

phase10_validator_replay_fixture = (ROOT / 'content/network-fixtures/phase15_phase10_validator_replay_fixture_20260608.json').read_text(encoding='utf-8')
for term in [
    'phase15.phase10_validator_replay_fixture.v1',
    'LOCAL_PHASE10_COMMAND_REPLAY_NOT_DEPLOYED_VALIDATOR',
    'requiresPhase10CombatCommands',
    'requiresReplayEnforcement',
    'clientCanSettleCombat',
    'phase10_clean_multi_objective_replay',
    'phase10_status_and_nonlethal_replay',
    'phase10_retreat_impossible_movement_quarantine',
    'caseHash',
    'deployed_validator_replay_service_required_for_production',
]:
    assert term in phase10_validator_replay_fixture, f'Phase 15 Phase 10 validator replay fixture missing term: {term}'

phase10_validator_replay = (ROOT / 'networking/anti-cheat/phase15_phase10_validator_replay_harness_20260608.ts').read_text(encoding='utf-8')
for term in [
    'phase15.phase10_validator_replay_report.v1',
    'non_canonical_phase10_validator_replay_harness',
    'computePhase15Phase10ValidatorReplayCaseHash',
    'computePhase15Phase10ValidatorReplayReportHash',
    'reportHash',
    'case_hash_mismatch',
    'phase10_combat_commands_replayed_into_phase15',
    'phase15_replay_enforcement_executed',
    'validator_reward_review_boundary_preserved',
    'required_phase10_command_families_replayed',
    'policy_allows_client_combat_settlement',
    'deployed_validator_replay_service_required_for_production',
    'settlementAuthority: false',
]:
    assert term in phase10_validator_replay, f'Phase 15 Phase 10 validator replay harness missing term: {term}'

phase16_host_manifest_model = (ROOT / 'networking/hosting/phase16_host_node_manifest_20260521.ts').read_text(encoding='utf-8')
for term in [
    'computePhase16HostBuildHash',
    'computePhase16HostContentMirrorHash',
    'computePhase16HostSessionRulesetHash',
    'computePhase16HostSessionManifestHash',
    'computePhase16HostSessionCommandLogHash',
    'computePhase16HostSessionCurrentStateHash',
    'validatePhase16HostNodeManifestHashes',
    'validatePhase16HostSessionCheckpointHashes',
    'host_build_hash_mismatch',
    'content_package_mirror_hash_mismatch',
    'session_ruleset_hash_mismatch',
    'session_manifest_hash_mismatch',
    'session_command_log_hash_mismatch',
    'session_current_state_hash_mismatch',
]:
    assert term in phase16_host_manifest_model, f'Phase 16 host manifest model missing term: {term}'

phase16_host_discovery_service = (ROOT / 'networking/hosting/phase16_host_discovery_service_20260521.ts').read_text(encoding='utf-8')
assert 'host manifest is not discoverable' in phase16_host_discovery_service
phase16_host_security_checks = (ROOT / 'networking/hosting/phase16_host_security_checks_20260521.ts').read_text(encoding='utf-8')
assert 'host manifest hash mismatch' in phase16_host_security_checks

hosting_adapter = (ROOT / 'engine/hosting-runtime/phase16_hosting_session_adapter_20260521.gd').read_text(encoding='utf-8')
for term in [
    'phase16.hosting_session_adapter.v1',
    'HOSTING_SESSION_ADAPTER_LOCAL_EVIDENCE_NOT_DEPLOYED_HOSTING',
    'ready_for_validator_review',
    'validator_replay_required_for_settlement',
    'client_settlement_authority_claimed',
    'no_eligible_host',
    'host_migration_preserves_replay_evidence',
    'relay_fallback_blocks_auto_settlement',
    'ch >= "a" and ch <= "f"',
]:
    assert term in hosting_adapter, f'Phase 16 hosting adapter missing term: {term}'
assert 'return value.length() == 71' not in hosting_adapter, 'Phase 16 hosting adapter still accepts length-only sha256 values'

phase16_host_abuse_matrix = (ROOT / 'content/hosting-fixtures/phase16_host_abuse_reputation_matrix_20260608.json').read_text(encoding='utf-8')
for term in [
    'phase16.host_abuse_reputation_matrix.v1',
    'LOCAL_HOST_ABUSE_REPUTATION_REHEARSAL_NOT_LIVE_HOST_NETWORK',
    'official_host_clean_high_risk_ready',
    'community_host_probation_standard_only',
    'host_suspended_for_abuse_reports',
    'host_banned_by_governance_moderation',
    'productionModerationAuthority',
]:
    assert term in phase16_host_abuse_matrix, f'Phase 16 host abuse reputation matrix missing term: {term}'

phase16_host_abuse_tool = (ROOT / 'networking/hosting/phase16_host_abuse_reputation_matrix_20260608.ts').read_text(encoding='utf-8')
for term in [
    'PHASE16_REQUIRED_HOST_ABUSE_CASES',
    'computePhase16HostAbuseReputationCaseHash',
    'computePhase16HostAbuseReputationMatrixReportHash',
    'reportHash',
    'phase16.host_abuse_reputation_matrix_report.v1',
    'non_canonical_host_abuse_reputation_rehearsal',
    'matrix_missing_required_host_abuse_cases',
    'case_hash_mismatch',
    'policy_allows_client_host_discovery_approval',
    'host_high_risk_eligibility_covered',
    'host_ban_state_covered',
    'host_suspension_state_covered',
]:
    assert term in phase16_host_abuse_tool, f'Phase 16 host abuse reputation validator missing term: {term}'

phase16_host_discovery_handoff = (ROOT / 'networking/hosting/phase16_host_discovery_handoff_cli_20260608.ts').read_text(encoding='utf-8')
for term in [
    'phase16.host_discovery_handoff.v1',
    'computePhase16HostDiscoveryHandoffReportHash',
    'reportHash',
    'non_canonical_host_discovery_handoff',
    'ready_for_local_discovery_rehearsal',
    'host_discovery_handoff_is_local_rehearsal_not_deployed_discovery',
    'deployed_relay_matchmaking_required_for_production',
    'live_host_reputation_network_required_for_production',
    'production_moderation_required_for_public_discovery',
    'validator_network_required_for_high_risk_sessions',
    'source_report_not_passed',
    'source_report_claims_canonical_authority',
    'productionDiscoveryAuthority: false',
    'settlementAuthority: false',
]:
    assert term in phase16_host_discovery_handoff, f'Phase 16 host discovery handoff missing term: {term}'

gameplay_flow = (ROOT / 'apps/godot-client/project/src/runtime/phase21_gameplay_flow_view_20260605.gd').read_text(encoding='utf-8')
for term in [
    'phase21.accessibility_surface_matrix.v1',
    'LOCAL_ACCESSIBILITY_SURFACE_MATRIX_NOT_CERTIFICATION',
    'phase09_gui_update_overlay',
    'phase10_tactical_combat',
    'phase11_rpg_progression',
    'phase12_world_map',
    'phase14_visual_overlay',
    'phase17_creator_proposal',
    'phase21_origin_production',
    '_is_strict_sha256',
    'admin_dashboard_symbol_artifact_hashes_strict',
    'admin_dashboard_symbol_artifact_hash_invalid',
    'invalid_uploaded_symbol_hash_count',
    'phase21.godot_transport_status.v1',
    'CLIENT_TRANSPORT_STATUS_PREVIEW_NOT_DEPLOYED_RELAY',
    'phase15_transport_simulation_matrix_20260606.json',
    'TransportStatusLabel',
    'TransportReviewButton',
    'deployed_relay_required_for_production',
    'external_platform_accessibility_certification_required',
    'phase21.production_scene_handoff_matrix.v1',
    'CLIENT_PRODUCTION_SCENE_HANDOFFS_NOT_CANONICAL',
    'world_to_combat',
    'combat_to_progression',
    'progression_to_settlement',
    'editor_to_governance_review',
    'handoff_matrix_hash',
    'origin_encounter_chain_snapshot',
    'creator_code_execution_allowed',
    'governance_transaction_submission_allowed',
]:
    assert term in gameplay_flow, f'accessibility surface matrix missing term: {term}'
assert 'func _normalize_sha256(value: String)' not in gameplay_flow, 'Phase 21 gameplay flow still carries unused lowercase-normalizing hash helper'
assert 'var normalized := value.strip_edges().to_lower()' not in gameplay_flow, 'Phase 21 gameplay flow still lowercases hash evidence'

runtime_snapshot_runner = (ROOT / 'apps/godot-client/project/tests/Phase21RuntimeSnapshotRunner.gd').read_text(encoding='utf-8')
for term in [
    'phase21.godot_runtime_snapshot.v1',
    'PHASE21_GODOT_RUNTIME_SNAPSHOT_NOT_CANONICAL',
    'flow_hash_missing',
    'origin_pipeline_hash_missing',
    'handoff_matrix_hash_missing',
    'parallax_destination_preview_count_incomplete',
    'origin_encounter_chain_count_incomplete',
    'runtime_snapshot_is_headless_local_evidence_not_device_or_platform_approval',
]:
    assert term in runtime_snapshot_runner, f'Phase 21 runtime snapshot runner missing term: {term}'

runtime_snapshot_cli = (ROOT / 'tools/release/phase21_godot_runtime_snapshot_cli_20260607.ts').read_text(encoding='utf-8')
for term in [
    'phase21.godot_runtime_snapshot_cli.v1',
    'non_canonical_godot_runtime_snapshot_evidence',
    'godot_runtime_snapshot_drift:flow_hash',
    'godot_runtime_snapshot_stable:origin_pipeline_hash',
    'godot_runtime_snapshot_pair_incomplete',
    'origin_encounter_chain_count_incomplete',
    'godot_runtime_snapshot_is_local_headless_evidence_not_device_store_or_platform_approval',
    'reportHash',
    'computePhase21GodotRuntimeSnapshotCliReportHash',
]:
    assert term in runtime_snapshot_cli, f'Phase 21 runtime snapshot CLI missing term: {term}'

web_export_evidence = (ROOT / 'tools/release/phase21_godot_web_export_evidence_bundle_cli_20260608.ts').read_text(encoding='utf-8')
for term in [
    'phase21.godot_web_export_evidence_bundle.v1',
    'non_canonical_godot_web_export_evidence_bundle',
    'ready_for_web_export_review',
    'godot_web_export_artifact_bound',
    'godot_web_smoke_probe_hash_bound',
    'godot_web_smoke_probe_hash_mismatch',
    'godot_web_smoke_coop_header_missing',
    'godot_web_browser_smoke_report_passed',
    'godot_web_browser_smoke_export_report_path_mismatch',
    'godot_web_browser_matrix_report_passed',
    'godot_web_browser_matrix_report_hash_verified',
    'godot_web_browser_matrix_export_report_path_mismatch',
    'browserSmokePageHash',
    'browserMatrixSmokeHash',
    'computePhase21GodotWebExportEvidenceBundleHash',
    'computePhase21GodotWebExportEvidenceBundleReportHash',
    'reportHash',
    'local_browser_smoke_is_not_real_device_matrix_or_platform_approval',
    'signed_or_notarized_web_release_artifact',
    'real_browser_device_matrix_smoke',
    'releaseApprovalAuthority: false',
]:
    assert term in web_export_evidence, f'Phase 21 Web export evidence bundle missing term: {term}'

platform_export_evidence = (ROOT / 'tools/release/phase21_godot_platform_export_evidence_bundle_cli_20260608.ts').read_text(encoding='utf-8')
for term in [
    'phase21.godot_platform_export_evidence_bundle.v1',
    'non_canonical_godot_platform_export_evidence_bundle',
    'ready_for_unsigned_platform_export_review',
    'godot_platform_export_artifact_bound',
    'godot_web_evidence_report_ready',
    'godot_web_evidence_export_report_path_mismatch',
    'computePhase21GodotWebExportEvidenceBundleHash',
    'computePhase21GodotWebExportEvidenceBundleReportHash',
    'computePhase21GodotPlatformExportEvidenceBundleHash',
    'computePhase21GodotPlatformExportEvidenceBundleReportHash',
    'godot_web_evidence_bundle_hash_mismatch',
    'godot_web_evidence_bundle_hash_verified',
    'godot_web_evidence_report_hash_mismatch',
    'godot_web_evidence_report_hash_verified',
    'godot_web_browser_matrix_smoke_hash_missing',
    'godot_web_browser_matrix_smoke_hash_bound',
    'godot_web_browser_matrix_report_hash_not_verified',
    'godot_web_browser_matrix_report_hash_verified',
    'godot_web_browser_matrix_summary_bound',
    'webBrowserMatrixSmokeHash',
    'desktopInstallerSmokeReportPath',
    'desktopInstallerSmokeHash',
    'desktop_installer_smoke_report_required_for_desktop_targets',
    'desktop_installer_smoke_bound_to_platform_export_evidence',
    'desktop_installer_smoke_report_hash_verified',
    'mobileStoreReadinessReportPath',
    'mobileStoreReadinessHash',
    'mobile_store_readiness_report_required_for_mobile_targets',
    'mobile_store_readiness_bound_to_platform_export_evidence',
    'mobile_store_readiness_report_hash_verified',
    'externalPlatformReviewBlockers',
    'real_device_browser_matrix_smoke',
    'releaseApprovalAuthority: false',
]:
    assert term in platform_export_evidence, f'Phase 21 platform export evidence bundle missing term: {term}'

desktop_installer_smoke = (ROOT / 'tools/release/phase21_desktop_installer_smoke_cli_20260620.ts').read_text(encoding='utf-8')
for term in [
    'phase21.desktop_installer_smoke.v1',
    'non_canonical_desktop_installer_smoke',
    'computePhase21DesktopInstallerSmokeHash',
    'computePhase21DesktopInstallerSmokeReportHash',
    'metadata_only_no_os_install',
    'desktop_installer_smoke_is_local_metadata_probe_not_os_install_notarization_or_platform_approval',
    'real_os_install_launch_uninstall_smoke',
    'signed_desktop_installers_real_os_smoke_and_distribution_approval_remain_external',
]:
    assert term in desktop_installer_smoke, f'Phase 21 desktop installer smoke missing term: {term}'

package_json = (ROOT / 'package.json').read_text(encoding='utf-8')
assert 'release:desktop-installer-smoke' in package_json, 'package.json missing desktop installer smoke script'
assert 'release:mobile-store-readiness' in package_json, 'package.json missing mobile store readiness script'

mobile_store_readiness = (ROOT / 'tools/release/phase21_mobile_store_readiness_cli_20260620.ts').read_text(encoding='utf-8')
for term in [
    'phase21.mobile_store_readiness.v1',
    'non_canonical_mobile_store_readiness',
    'computePhase21MobileStoreReadinessHash',
    'computePhase21MobileStoreReadinessReportHash',
    'mobile_store_readiness_is_local_review_evidence_not_app_store_or_platform_approval',
    'mobile_wallet_nft_restrictions_reviewed',
    'no_unreviewed_in_app_nft_purchase_or_canon_ownership_claim',
    'platform_wallet_and_nft_policy_review',
    'real_mobile_device_smoke',
]:
    assert term in mobile_store_readiness, f'Phase 21 mobile store readiness missing term: {term}'

canon_package_sign_cli = (ROOT / 'tools/release/phase21_canon_package_sign_cli_20260531.ts').read_text(encoding='utf-8')
for term in [
    'phase21.canon_package_sign_cli.v1',
    'non_canonical_canon_package_signer',
    'const SHA256_PATTERN = /^[a-f0-9]{64}$/;',
    'package_sha256_invalid',
    'signing_keys_must_remain_external_to_repository',
    'reportHash',
    'computePhase21CanonPackageSignReportHash',
]:
    assert term in canon_package_sign_cli, f'Phase 21 canon package signer missing strict term: {term}'
assert 'package_sha256: requiredString(parsed.package_sha256, "package_sha256").toLowerCase()' not in canon_package_sign_cli, 'Phase 21 canon package signer still lowercases manifest package hash evidence'

local_canon_package_flow = (ROOT / 'indexer/canon/phase06_local_canon_package_flow_20260525.ts').read_text(encoding='utf-8')
for term in [
    'phase06.local_canon_package_flow.v1',
    'non_canonical_phase06_local_canon_package_flow',
    'package_sha256_invalid',
    'phase06_package_hash_verified',
]:
    assert term in local_canon_package_flow, f'Phase 06 local canon package flow missing strict term: {term}'
assert 'package_sha256: requiredString(value.package_sha256, "package_sha256").toLowerCase()' not in local_canon_package_flow, 'Phase 06 local canon package flow still lowercases manifest package hash evidence'
assert 'store.putPackage(packagePath, manifest.package_sha256.toLowerCase())' not in local_canon_package_flow, 'Phase 06 local canon package flow still lowercases manifest hash before CAS staging'

phase12_chunk_streamer = (ROOT / 'engine/world-runtime/phase12_chunk_streamer_20260521.gd').read_text(encoding='utf-8')
for term in [
    'streaming_stress_snapshot',
    'phase12.chunk_stream_stress_snapshot.v1',
    'phase12_chunk_stream_stress_snapshot_emitted',
    'phase12_streaming_stress_preserves_non_canonical_boundary',
    'stress_loaded_chunk_budget_exceeded',
    'stress_memory_budget_exceeded',
    'stress_minimap_cell_budget_exceeded',
    'local_preview_only_requires_canon_approval',
]:
    assert term in phase12_chunk_streamer, f'Phase 12 chunk streamer stress snapshot missing term: {term}'

package_json = (ROOT / 'package.json').read_text(encoding='utf-8')
for term in [
    'release:godot-runtime-snapshot',
    'phase21_godot_runtime_snapshot_cli_20260607.ts',
    'npm run release:godot-runtime-snapshot',
    'release:godot-web-evidence',
    'phase21_godot_web_export_evidence_bundle_cli_20260608.ts',
    'test:godot-web-evidence',
    'release:godot-platform-evidence',
    'phase21_godot_platform_export_evidence_bundle_cli_20260608.ts',
    'test:godot-platform-evidence',
]:
    assert term in package_json, f'Phase 21 runtime snapshot package wiring missing term: {term}'

platform_export_evidence = (ROOT / 'tools/release/phase21_godot_platform_export_evidence_bundle_cli_20260608.ts').read_text(encoding='utf-8')
for term in [
    'manifestTrustReportPath',
    'manifestTrustBundleHash',
    'manifest_trust_bundle_bound_to_platform_export_evidence',
    'manifest_trust_report_required_for_platform_export_evidence',
    'computePhase21ManifestTrustBundleReportHash',
]:
    assert term in platform_export_evidence, f'Phase 21 platform export evidence missing manifest trust term: {term}'

platform_promotion_evidence = (ROOT / 'tools/release/phase21_godot_platform_promotion_evidence_cli_20260605.ts').read_text(encoding='utf-8')
for term in [
    'platformEvidenceManifestTrustBundleHash',
    'platform_export_evidence_manifest_trust_not_bound',
    'platform_export_evidence_manifest_trust_hash_missing',
]:
    assert term in platform_promotion_evidence, f'Phase 21 platform promotion evidence missing manifest trust term: {term}'

godot_promotion_pipeline = (ROOT / 'tools/release/phase21_godot_promotion_pipeline_cli_20260605.ts').read_text(encoding='utf-8')
for term in [
    'manifest_trust',
    'MANIFEST_TRUST_REPORT_JSON',
    'MANIFEST_TRUST_BUNDLE_JSON',
    'MANIFEST_TRUST_REPORT_OUT',
    'manifest_trust_report_output_missing',
]:
    assert term in godot_promotion_pipeline, f'Phase 21 promotion pipeline missing manifest trust term: {term}'

print('Phase 21 validation passed: 11 check groups passed.')
