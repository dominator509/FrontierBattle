extends Control
class_name Phase21GameplayFlowView20260605

const DeterministicStateHasher = preload("res://src/simulation/DeterministicStateHasher.gd")
const CombatView = preload("res://src/combat/phase10_tactical_combat_view_20260527.gd")
const ProgressionView = preload("res://src/rpg/phase11_progression_view_20260527.gd")
const WorldMapView = preload("res://src/world/phase12_world_map_view_20260527.gd")
const VisualWarningView = preload("res://src/visual/phase14_visual_debug_overlay_20260521.gd")
const CreatorProposalView = preload("res://src/editor/phase17_creator_proposal_view_20260527.gd")
const Phase21IndexerApiAdapter = preload("res://src/adapters/Phase21IndexerApiAdapter.gd")
const Phase21IndexerHttpClient = preload("res://src/adapters/Phase21IndexerHttpClient.gd")
const Phase21OriginProductionView = preload("res://src/runtime/phase21_origin_production_view_20260606.gd")
const PRODUCTION_SCENE_MANIFEST_PATH := "res://assets/phase21_gameplay_scene_manifest_20260605.json"
const TRUST_HELPER := preload("res://src/runtime/Phase21LocalManifestTrust_20260617.gd")
const PRODUCTION_SCENE_MANIFEST_REPO_PATH := "apps/godot-client/project/assets/phase21_gameplay_scene_manifest_20260605.json"
const TRANSPORT_SIMULATION_MATRIX_REPO_PATH := "content/network-fixtures/phase15_transport_simulation_matrix_20260606.json"
const PHASE18_ADMIN_DASHBOARD_REPO_PATH := "content/telemetry-fixtures/phase18_admin_dashboard_fixture_20260608.json"
const PHASE18_PRIVACY_REQUEST_REPO_PATH := "content/telemetry-fixtures/phase18_privacy_request_fixture_20260606.json"
const PHASE18_RETENTION_JOB_REPO_PATH := "content/telemetry-fixtures/phase18_retention_job_fixture_20260608.json"
const PHASE17_ASSET_IMPORT_FIXTURE_REPO_PATH := "content/mod-fixtures/phase17_asset_import_fixture_20260608.json"

const LOCALIZATION_CATALOG := {
	"phase21.gameplay_flow.title": "Frontier battle run",
	"phase21.gameplay_flow.authority": "Preview only - validator and chain confirmation required",
	"phase21.gameplay_flow.status": "Flow evidence",
	"phase21.gameplay_flow.high_risk_warning": "High-risk session warning",
	"phase21.gameplay_flow.confirm_high_risk": "Confirm risk",
	"phase21.gameplay_flow.cancel_high_risk": "Cancel",
	"phase21.gameplay_flow.nav.world": "World",
	"phase21.gameplay_flow.nav.combat": "Combat",
	"phase21.gameplay_flow.nav.progression": "Progression",
	"phase21.gameplay_flow.nav.settlement": "Settlement",
	"phase21.gameplay_flow.nav.variants": "Variants",
	"phase21.gameplay_flow.nav.creator": "Creator",
	"phase21.gameplay_flow.nav.telemetry": "Telemetry",
	"phase21.gameplay_flow.section.world": "World handoff",
	"phase21.gameplay_flow.section.combat": "Combat result",
	"phase21.gameplay_flow.section.progression": "Progression preview",
	"phase21.gameplay_flow.section.settlement": "Settlement candidate",
	"phase21.gameplay_flow.section.variants": "Settlement variants",
	"phase21.gameplay_flow.section.creator": "Creator review",
	"phase21.gameplay_flow.section.telemetry": "Telemetry admin review",
	"phase21.gameplay_flow.transport.status": "Transport status",
	"phase21.gameplay_flow.transport.review": "Review transport evidence",
	"phase21.gameplay_flow.action.enter_zone": "Enter zone",
	"phase21.gameplay_flow.action.resolve_attack": "Resolve attack",
	"phase21.gameplay_flow.action.preview_progression": "Preview progression",
	"phase21.gameplay_flow.action.package_settlement_candidate": "Package candidate",
	"phase21.gameplay_flow.action.review_settlement_variants": "Review variants",
	"phase21.gameplay_flow.action.review_creator_pipeline": "Review creator",
	"phase21.gameplay_flow.action.review_telemetry_admin": "Review telemetry admin",
	"phase21.high_risk.lootable_arena": "Lootable arena",
	"phase21.high_risk.hostile_zone_pvp": "Hostile-zone PvP",
	"phase21.high_risk.bounty_pursuit": "Bounty pursuit",
	"phase21.high_risk.hardcore_zone": "Hardcore zone",
	"phase21.high_risk.confirmation.lootable_match": "Loot may transfer",
	"phase21.high_risk.confirmation.at_risk_inventory": "Inventory at risk",
	"phase21.high_risk.confirmation.hostile_zone": "Hostile zone",
	"phase21.high_risk.confirmation.corpse_ghost_risk": "Corpse and ghost risk",
	"phase21.high_risk.confirmation.bounty_exception": "Bounty exception",
	"phase21.high_risk.confirmation.pvp_exposure": "PvP exposure",
	"phase21.high_risk.confirmation.hardcore_death": "Hardcore death risk",
	"phase21.high_risk.confirmation.resurrection_window": "Resurrection window"
}

const DEFAULT_ENCOUNTER := {
	"match_id": "phase21_integrated_flow_match",
	"ruleset_id": "phase10_20260521",
	"width": 4,
	"height": 3,
	"blockers": [{"x": 1, "y": 1}],
	"units": [
		{"unit_id": "alpha", "team_id": "team_alpha", "x": 0, "y": 0, "hp": 8, "attack": 4, "defense": 1, "move": 2, "range": 2},
		{"unit_id": "beta", "team_id": "team_beta", "x": 2, "y": 0, "hp": 5, "attack": 2, "defense": 1, "move": 2, "range": 1}
	]
}

const DEFAULT_CHARACTER := {
	"character_id": "alpha",
	"species_id": "human_terran",
	"class_id": "engineer",
	"level": 1,
	"experience": 90,
	"skill_points": 1,
	"learned_skills": ["systems_basics"],
	"authority_classification": "session_verified",
	"ruleset_version": "phase11_20260521",
	"stat_block": {"focus": 2, "health": 10},
	"inventory_refs": [
		{"item_ref": "field_tool", "location": "equipped", "soulbound": false},
		{"item_ref": "vault_badge", "location": "secure_storage", "soulbound": false}
	],
	"quest_state": {"quest_id": "restore_relay", "completed_objectives": []},
	"reputation_tracks": {"settlement": 2}
}

var combat_view: Control
var progression_view: Control
var world_view: Control
var creator_view
var origin_production_view: Control
var indexer_api_adapter: Phase21IndexerApiAdapter
var last_flow_summary: Dictionary = {}
var active_production_section := "world"
var production_action_log: Array[Dictionary] = []

var _hasher := DeterministicStateHasher.new()
var _layout: VBoxContainer
var _title_label: Label
var _authority_label: Label
var _flow_label: Label
var _risk_warning_label: Label
var _risk_confirm_button: Button
var _risk_cancel_button: Button
var _nav_world_button: Button
var _nav_combat_button: Button
var _nav_progression_button: Button
var _nav_settlement_button: Button
var _nav_variants_button: Button
var _nav_creator_button: Button
var _nav_telemetry_button: Button
var _world_section_label: Label
var _combat_section_label: Label
var _progression_section_label: Label
var _settlement_section_label: Label
var _variants_section_label: Label
var _creator_section_label: Label
var _telemetry_section_label: Label
var _world_section_button: Button
var _combat_section_button: Button
var _progression_section_button: Button
var _settlement_section_button: Button
var _variants_section_button: Button
var _creator_section_button: Button
var _telemetry_section_button: Button
var _transport_status_label: Label
var _transport_review_button: Button
var _last_applied_manifest_id := ""

func _ready() -> void:
	_build_ui()
	reset_flow()

func reset_flow() -> void:
	_build_ui()
	combat_view.load_encounter(DEFAULT_ENCOUNTER)
	progression_view.load_character(DEFAULT_CHARACTER)
	world_view.load_region_manifest(world_view.DEFAULT_REGION)
	if indexer_api_adapter == null:
		indexer_api_adapter = Phase21IndexerApiAdapter.new()
	indexer_api_adapter.configure({})
	world_view.select_chunk("dev_universe/dev_world/dev_frontier_region/frontier_pass/1/0/surface")
	world_view.evaluate_travel_to_zone("frontier_pass")
	last_flow_summary = {}
	active_production_section = "world"
	production_action_log = []
	_redraw()

func run_default_flow() -> Dictionary:
	reset_flow()
	var started := _run_combat_step()
	var combat_snapshot: Dictionary = combat_view.board_snapshot()
	var combat_result: Dictionary = combat_snapshot.get("last_result", {})
	var command_order_hash := _hash({"commands": _default_command_evidence()})
	var combat_hash := _hash({"combat_result": combat_result, "commands": combat_snapshot.get("command_count", 0)})
	var progression_result: Dictionary = progression_view.preview_progression_from_source(combat_hash, 25)
	var review_handoff: Dictionary = progression_view.build_validator_indexer_review_handoff({
		"session_evidence_hash": _hash({"session": "phase21_integrated_flow", "match_id": DEFAULT_ENCOUNTER.get("match_id", "")}),
		"command_log_hash": combat_hash,
		"replay_hash": _hash(combat_snapshot)
	})
	var world_handoff: Dictionary = world_view.build_combat_session_handoff()
	var settlement_recommendation: Dictionary = _settlement_recommendation(review_handoff)
	var production_navigation: Dictionary = build_production_navigation_smoke("world")
	var settlement_variant_handoffs: Dictionary = build_settlement_variant_handoff_matrix(review_handoff, world_handoff)
	var indexer_readiness_handoff: Dictionary = build_indexer_readiness_handoff(world_handoff, settlement_recommendation)
	var production_content_manifest: Dictionary = production_content_manifest_snapshot()
	var origin_pipeline: Dictionary = origin_production_pipeline_snapshot()
	var creator_operator_portal: Dictionary = creator_operator_portal_snapshot()
	var telemetry_admin_dashboard: Dictionary = telemetry_admin_dashboard_snapshot()
	var telemetry_operations_portal: Dictionary = telemetry_operations_portal_snapshot()
	var high_risk_confirmation: Dictionary = build_high_risk_confirmation_flow("lootable_arena", [])
	var production_scene_handoffs: Dictionary = build_production_scene_handoff_matrix(
		combat_snapshot,
		progression_result,
		world_handoff,
		review_handoff,
		settlement_recommendation
	)
	var production_scene_state: Dictionary = build_production_scene_state_snapshot(
		combat_snapshot,
		progression_result,
		review_handoff,
		world_handoff,
		settlement_recommendation,
		settlement_variant_handoffs,
		indexer_readiness_handoff,
		high_risk_confirmation,
		origin_pipeline,
		creator_operator_portal,
		telemetry_admin_dashboard,
		telemetry_operations_portal
	)
	var production_workflow: Dictionary = build_production_workflow_matrix()
	var transport_status: Dictionary = build_transport_status_snapshot()
	last_flow_summary = {
		"schema_version": "phase21.gameplay_flow.v1",
		"authority": "CLIENT_RUNTIME_FLOW_PREVIEW_NOT_CANONICAL",
		"canonical_authority": false,
		"settlement_authority": false,
		"combat_started": started,
		"combat_result": combat_result,
		"command_order_hash": command_order_hash,
		"combat_result_hash": combat_hash,
		"progression_result": progression_result,
		"progression_result_hash": progression_result.get("result_hash", ""),
		"review_handoff": review_handoff,
		"world_handoff": world_handoff,
		"world_return_hash": _hash(world_view.world_snapshot()),
		"settlement_recommendation": settlement_recommendation,
		"indexer_readiness_handoff": indexer_readiness_handoff,
		"production_navigation": production_navigation,
		"production_scene_state": production_scene_state,
		"production_scene_handoffs": production_scene_handoffs,
		"production_workflow": production_workflow,
		"transport_status": transport_status,
		"production_content_manifest": production_content_manifest,
		"origin_production_pipeline": origin_pipeline,
		"creator_operator_portal": creator_operator_portal,
		"telemetry_admin_dashboard": telemetry_admin_dashboard,
		"telemetry_operations_portal": telemetry_operations_portal,
		"settlement_variant_handoffs": settlement_variant_handoffs,
		"high_risk_confirmation": high_risk_confirmation,
		"flow_hash": "",
		"ui_accessibility": {},
		"accessibility_surface_matrix": {},
		"localization_catalog": {},
		"platform_smoke": {},
		"rendered_layout_smoke": {}
	}
	last_flow_summary["flow_hash"] = _hash({
		"command_order_hash": last_flow_summary.get("command_order_hash", ""),
		"combat_result_hash": last_flow_summary.get("combat_result_hash", ""),
		"progression_result_hash": last_flow_summary.get("progression_result_hash", ""),
		"world_return_hash": last_flow_summary.get("world_return_hash", ""),
		"settlement_recommendation": settlement_recommendation,
		"indexer_readiness_handoff": indexer_readiness_handoff,
		"production_navigation": production_navigation,
		"production_scene_state": production_scene_state,
		"production_scene_handoffs": production_scene_handoffs,
		"production_workflow": production_workflow,
		"transport_status": transport_status,
		"production_content_manifest": production_content_manifest,
		"origin_production_pipeline": origin_pipeline,
		"creator_operator_portal": creator_operator_portal,
		"telemetry_admin_dashboard": telemetry_admin_dashboard,
		"telemetry_operations_portal": telemetry_operations_portal,
		"settlement_variant_handoffs": settlement_variant_handoffs,
		"high_risk_confirmation": last_flow_summary.get("high_risk_confirmation", {})
	})
	last_flow_summary["localization_catalog"] = localization_catalog_snapshot()
	last_flow_summary["ui_accessibility"] = ui_accessibility_snapshot()
	last_flow_summary["accessibility_surface_matrix"] = accessibility_surface_matrix_snapshot()
	last_flow_summary["platform_smoke"] = platform_smoke_snapshot()
	last_flow_summary["rendered_layout_smoke"] = rendered_layout_smoke_snapshot()
	_redraw()
	return flow_snapshot()

func build_indexer_readiness_handoff(world_handoff: Dictionary = {}, settlement_recommendation: Dictionary = {}) -> Dictionary:
	if indexer_api_adapter == null:
		indexer_api_adapter = Phase21IndexerApiAdapter.new()
	var handoff: Dictionary = indexer_api_adapter.build_phase21_client_readiness_handoff({
		"chain_id": 84532,
		"zone_id": world_handoff.get("zone_id", "frontier_pass"),
		"account": "0x1111111111111111111111111111111111111111",
		"title_id": "0x" + "7".repeat(64),
		"settlement_from_version": settlement_recommendation.get("candidate_version", "phase21-settlement-empty")
	})
	handoff["client_runtime_flow_bound"] = true
	handoff["source_world_handoff_hash"] = _hash(world_handoff)
	handoff["source_settlement_recommendation_hash"] = _hash(settlement_recommendation)
	var http_validation: Dictionary = indexer_api_adapter.validate_http_response_batch(
		handoff.get("requests", []),
		indexer_api_adapter.build_simulated_http_results({
			"chain_id": handoff.get("chain_id", 84532),
			"account": handoff.get("account", ""),
			"title_id": handoff.get("title_id", "")
		})
	)
	handoff["http_response_validation"] = http_validation
	handoff["http_responses_non_canonical"] = http_validation.get("all_responses_non_canonical", false)
	handoff["http_response_validation_hash"] = http_validation.get("response_batch_hash", "")
	handoff["handoff_hash"] = _hash({
		"requests": handoff.get("requests", []),
		"http_response_validation": http_validation,
		"world_handoff": world_handoff,
		"settlement_recommendation": settlement_recommendation
	})
	return handoff

func flow_snapshot() -> Dictionary:
	return last_flow_summary.duplicate(true)

func origin_creation_snapshot() -> Dictionary:
	_build_ui()
	return origin_production_view.origin_creation_snapshot()

func resolve_origin_for_species(species_id: String, options: Dictionary = {}) -> Dictionary:
	_build_ui()
	return origin_production_view.resolve_origin_for_species(species_id, options)

func starting_area_snapshot(area_id: String) -> Dictionary:
	_build_ui()
	return origin_production_view.starting_area_snapshot(area_id)

func act_i_content_snapshot(area_id: String) -> Dictionary:
	_build_ui()
	return origin_production_view.act_i_content_snapshot(area_id)

func act_i_progression_preview(area_id: String, completed_objective_ids: Array = []) -> Dictionary:
	_build_ui()
	return origin_production_view.act_i_progression_preview(area_id, completed_objective_ids)

func local_law_warning_snapshot(area_id: String) -> Dictionary:
	_build_ui()
	return origin_production_view.local_law_warning_snapshot(area_id)

func origin_start_renderer_snapshot(area_id: String, tutorial_actions: Array = []) -> Dictionary:
	_build_ui()
	return origin_production_view.origin_start_renderer_snapshot(area_id, tutorial_actions)

func origin_start_presentation_snapshot(area_id: String) -> Dictionary:
	_build_ui()
	return origin_production_view.origin_start_presentation_snapshot(area_id)

func origin_encounter_chain_snapshot(area_id: String, completed_action_ids: Array = []) -> Dictionary:
	_build_ui()
	return origin_production_view.origin_encounter_chain_snapshot(area_id, completed_action_ids)

func convergence_equation_snapshot(origin_world_id: String, player_state: Dictionary = {}) -> Dictionary:
	_build_ui()
	return origin_production_view.convergence_equation_snapshot(origin_world_id, player_state)

func parallax_collider_destination_preview(origin_world_id: String, selected_destination_id: String, player_state: Dictionary = {}) -> Dictionary:
	_build_ui()
	return origin_production_view.parallax_collider_destination_preview(origin_world_id, selected_destination_id, player_state)

func origin_production_pipeline_snapshot() -> Dictionary:
	_build_ui()
	return origin_production_view.full_origin_pipeline_snapshot()

func build_production_scene_state_snapshot(
	combat_snapshot: Dictionary,
	progression_result: Dictionary,
	review_handoff: Dictionary,
	world_handoff: Dictionary,
	settlement_recommendation: Dictionary,
	variant_matrix: Dictionary,
	indexer_readiness_handoff: Dictionary,
	high_risk_confirmation: Dictionary,
	origin_pipeline: Dictionary,
	creator_operator_portal: Dictionary,
	telemetry_admin_dashboard: Dictionary,
	telemetry_operations_portal: Dictionary
) -> Dictionary:
	_build_ui()
	var world_section_summary: Dictionary = _build_world_section_origin_summary(origin_pipeline)
	var combat_section_summary: Dictionary = _build_combat_section_review_summary(combat_snapshot)
	var progression_section_summary: Dictionary = _build_progression_section_review_summary(progression_result, review_handoff)
	var settlement_section_summary: Dictionary = _build_settlement_section_review_summary(settlement_recommendation, indexer_readiness_handoff, high_risk_confirmation)
	var variants_section_summary: Dictionary = _build_variants_section_review_summary(variant_matrix)
	var creator_section_summary: Dictionary = _build_creator_section_operator_summary(creator_operator_portal)
	var telemetry_section_summary: Dictionary = _build_telemetry_section_review_summary(telemetry_admin_dashboard, telemetry_operations_portal)
	var sections: Array[Dictionary] = [
		_scene_section(
			"world",
			"WorldSectionLabel",
			"WorldSectionActionButton",
			"phase21.gameplay_flow.section.world",
			"phase21.gameplay_flow.action.enter_zone",
			{
				"zone_id": world_handoff.get("zone_id", ""),
				"chunk_key": world_handoff.get("chunk_key", ""),
				"warning_count": world_handoff.get("warnings", []).size(),
				"world_return_hash": _hash(world_view.world_snapshot()),
				"origin_preview_species_id": world_section_summary.get("origin_preview_species_id", ""),
				"origin_starting_area_id": world_section_summary.get("origin_starting_area_id", ""),
				"origin_world_id": world_section_summary.get("origin_world_id", ""),
				"act_i_seed_complete_preview": world_section_summary.get("act_i_seed_complete_preview", false),
				"convergence_preview_state": world_section_summary.get("convergence_preview_state", ""),
				"destination_preview_accepted": world_section_summary.get("destination_preview_accepted", false),
				"origin_pipeline_hash": world_section_summary.get("origin_pipeline_hash", ""),
				"world_section_origin_hash": world_section_summary.get("world_section_origin_hash", "")
			}
		),
		_scene_section(
			"combat",
			"CombatSectionLabel",
			"CombatSectionActionButton",
			"phase21.gameplay_flow.section.combat",
			"phase21.gameplay_flow.action.resolve_attack",
			{
				"command_count": combat_snapshot.get("command_count", 0),
				"last_result_status": combat_snapshot.get("last_result", {}).get("validation_status", ""),
				"board_width": combat_section_summary.get("board_width", 0),
				"board_height": combat_section_summary.get("board_height", 0),
				"unit_count": combat_section_summary.get("unit_count", 0),
				"blocker_count": combat_section_summary.get("blocker_count", 0),
				"selected_unit_id": combat_section_summary.get("selected_unit_id", ""),
				"forecast_legal": combat_section_summary.get("forecast_legal", false),
				"defeated_unit_count": combat_section_summary.get("defeated_unit_count", 0),
				"combat_review_hash": combat_section_summary.get("combat_review_hash", ""),
				"combat_result_hash": _hash({"combat_result": combat_snapshot.get("last_result", {}), "commands": combat_snapshot.get("command_count", 0)})
			}
		),
		_scene_section(
			"progression",
			"ProgressionSectionLabel",
			"ProgressionSectionActionButton",
			"phase21.gameplay_flow.section.progression",
			"phase21.gameplay_flow.action.preview_progression",
			{
				"character_id": progression_result.get("character_id", ""),
				"level_after_candidate": progression_result.get("level_after_candidate", 0),
				"progression_result_hash": progression_result.get("result_hash", ""),
				"level_gain_candidate": progression_section_summary.get("level_gain_candidate", false),
				"quest_completed_objective_count": progression_section_summary.get("quest_completed_objective_count", 0),
				"reputation_settlement_after": progression_section_summary.get("reputation_settlement_after", 0),
				"skill_unlock_candidate": progression_section_summary.get("skill_unlock_candidate", false),
				"review_target_count": progression_section_summary.get("review_target_count", 0),
				"progression_review_hash": progression_section_summary.get("progression_review_hash", "")
			}
		),
		_scene_section(
			"settlement",
			"SettlementSectionLabel",
			"SettlementSectionActionButton",
			"phase21.gameplay_flow.section.settlement",
			"phase21.gameplay_flow.action.package_settlement_candidate",
			{
				"recommendation": settlement_recommendation.get("recommendation", ""),
				"canonical_change": settlement_recommendation.get("canonical_change", true),
				"requires_validator_review": true,
				"indexer_request_count": settlement_section_summary.get("indexer_request_count", 0),
				"http_response_validation_ok": settlement_section_summary.get("http_response_validation_ok", false),
				"high_risk_blocks_entry": settlement_section_summary.get("high_risk_blocks_entry", false),
				"high_risk_missing_confirmation_count": settlement_section_summary.get("high_risk_missing_confirmation_count", 0),
				"title_id": settlement_section_summary.get("title_id", ""),
				"settlement_review_hash": settlement_section_summary.get("settlement_review_hash", "")
			}
		),
		_scene_section(
			"variants",
			"VariantsSectionLabel",
			"VariantsSectionActionButton",
			"phase21.gameplay_flow.section.variants",
			"phase21.gameplay_flow.action.review_settlement_variants",
			{
				"case_count": variant_matrix.get("case_count", 0),
				"variant_ids": variant_matrix.get("variant_ids", []),
				"all_non_authoritative": variant_matrix.get("all_non_authoritative", false),
				"review_required_case_count": variants_section_summary.get("review_required_case_count", 0),
				"title_variant_case_count": variants_section_summary.get("title_variant_case_count", 0),
				"storage_variant_present": variants_section_summary.get("storage_variant_present", false),
				"all_on_chain_confirmation_required": variants_section_summary.get("all_on_chain_confirmation_required", false),
				"variant_review_hash": variants_section_summary.get("variant_review_hash", "")
			}
		),
		_scene_section(
			"creator",
			"CreatorSectionLabel",
			"CreatorSectionActionButton",
			"phase21.gameplay_flow.section.creator",
			"phase21.gameplay_flow.action.review_creator_pipeline",
			{
				"workflow_stage": creator_operator_portal.get("workflow_stage", ""),
				"module_count": creator_operator_portal.get("module_count", 0),
				"creator_identity": creator_operator_portal.get("creator_identity", ""),
				"asset_import_asset_count": creator_operator_portal.get("asset_import_asset_count", 0),
				"creator_submission_bundle_ready": creator_operator_portal.get("creator_submission_bundle_ready", false),
				"creator_manifest_signing_prerequisites_ready": creator_operator_portal.get("creator_manifest_signing_prerequisites_ready", false),
				"proposal_preview_ready": creator_operator_portal.get("proposal_preview_ready", false),
				"blocker_count": creator_operator_portal.get("blockers", []).size(),
				"asset_kind_count": creator_section_summary.get("asset_kind_count", 0),
				"governance_handoff_ready": creator_section_summary.get("governance_handoff_ready", false),
				"live_submission_blocked": creator_section_summary.get("live_submission_blocked", false),
				"external_requirement_count": creator_section_summary.get("external_requirement_count", 0),
				"creator_review_hash": creator_section_summary.get("creator_review_hash", ""),
				"creator_portal_hash": creator_operator_portal.get("creator_portal_hash", "")
			}
		),
		_scene_section(
			"telemetry",
			"TelemetrySectionLabel",
			"TelemetrySectionActionButton",
			"phase21.gameplay_flow.section.telemetry",
			"phase21.gameplay_flow.action.review_telemetry_admin",
			{
				"dashboard_status": telemetry_admin_dashboard.get("status", ""),
				"visible_group_count": telemetry_admin_dashboard.get("visible_group_count", 0),
				"hidden_group_count": telemetry_admin_dashboard.get("hidden_group_count", 0),
				"symbol_artifact_count": telemetry_admin_dashboard.get("symbol_coverage", {}).get("uploaded_artifact_count", 0),
				"privacy_ready_count": telemetry_admin_dashboard.get("privacy_request_queue", {}).get("ready_count", 0),
				"privacy_blocked_count": telemetry_admin_dashboard.get("privacy_request_queue", {}).get("blocked_count", 0),
				"dashboard_hash": telemetry_admin_dashboard.get("dashboard_hash", ""),
				"operations_status": telemetry_operations_portal.get("status", ""),
				"export_entry_count": telemetry_operations_portal.get("export_entry_count", 0),
				"retention_raw_purge_candidate_count": telemetry_operations_portal.get("retention_raw_purge_candidate_count", 0),
				"retention_group_expired_count": telemetry_operations_portal.get("retention_group_expired_count", 0),
				"symbol_coverage_ready": telemetry_section_summary.get("symbol_coverage_ready", false),
				"completed_privacy_request_count": telemetry_section_summary.get("completed_privacy_request_count", 0),
				"live_mutation_blocked": telemetry_section_summary.get("live_mutation_blocked", false),
				"retention_job_configured": telemetry_section_summary.get("retention_job_configured", false),
				"telemetry_external_requirement_count": telemetry_section_summary.get("telemetry_external_requirement_count", 0),
				"telemetry_review_hash": telemetry_section_summary.get("telemetry_review_hash", ""),
				"operations_hash": telemetry_operations_portal.get("telemetry_operations_hash", "")
			}
		)
	]
	var label_names: Array[String] = []
	var action_names: Array[String] = []
	var all_non_authoritative := true
	for section in sections:
		label_names.append(str(section.get("label_control", "")))
		action_names.append(str(section.get("action_control", "")))
		all_non_authoritative = all_non_authoritative and section.get("canonical_authority") == false and section.get("settlement_authority") == false
	return {
		"schema_version": "phase21.production_scene_state.v1",
		"authority": "CLIENT_PRODUCTION_SCENE_STATE_NOT_CANONICAL",
		"canonical_authority": false,
		"settlement_authority": false,
		"scrollable_layout": true,
		"section_count": sections.size(),
		"sections": sections,
		"section_labels": label_names,
		"section_actions": action_names,
		"all_non_authoritative": all_non_authoritative,
		"scene_hash": _hash(sections)
	}

func build_production_navigation_smoke(start_section: String = "world") -> Dictionary:
	_build_ui()
	var route_order: Array[String] = _production_route_order()
	var active_section := start_section if route_order.has(start_section) else "world"
	var controls: Array[Dictionary] = [
		_navigation_control("WorldNavButton", "phase21.gameplay_flow.nav.world", "world", active_section),
		_navigation_control("CombatNavButton", "phase21.gameplay_flow.nav.combat", "combat", active_section),
		_navigation_control("ProgressionNavButton", "phase21.gameplay_flow.nav.progression", "progression", active_section),
		_navigation_control("SettlementNavButton", "phase21.gameplay_flow.nav.settlement", "settlement", active_section),
		_navigation_control("VariantNavButton", "phase21.gameplay_flow.nav.variants", "variants", active_section),
		_navigation_control("CreatorNavButton", "phase21.gameplay_flow.nav.creator", "creator", active_section),
		_navigation_control("TelemetryNavButton", "phase21.gameplay_flow.nav.telemetry", "telemetry", active_section)
	]
	var focus_order: Array[String] = []
	for control in controls:
		focus_order.append(str(control.get("control_name", "")))
	return {
		"schema_version": "phase21.production_navigation_smoke.v1",
		"authority": "CLIENT_NAVIGATION_PREVIEW_NOT_CANONICAL",
		"canonical_authority": false,
		"settlement_authority": false,
		"active_section": active_section,
		"route_order": route_order,
		"named_controls": focus_order,
		"controls": controls,
		"min_touch_target_px": 48,
		"localization_keys": [
			"phase21.gameplay_flow.nav.world",
			"phase21.gameplay_flow.nav.combat",
			"phase21.gameplay_flow.nav.progression",
			"phase21.gameplay_flow.nav.settlement",
			"phase21.gameplay_flow.nav.variants",
			"phase21.gameplay_flow.nav.creator",
			"phase21.gameplay_flow.nav.telemetry",
			"phase21.gameplay_flow.section.world",
			"phase21.gameplay_flow.section.combat",
			"phase21.gameplay_flow.section.progression",
			"phase21.gameplay_flow.section.settlement",
			"phase21.gameplay_flow.section.variants",
			"phase21.gameplay_flow.section.creator",
			"phase21.gameplay_flow.section.telemetry",
			"phase21.gameplay_flow.action.enter_zone",
			"phase21.gameplay_flow.action.resolve_attack",
			"phase21.gameplay_flow.action.preview_progression",
			"phase21.gameplay_flow.action.package_settlement_candidate",
			"phase21.gameplay_flow.action.review_settlement_variants",
			"phase21.gameplay_flow.action.review_creator_pipeline",
			"phase21.gameplay_flow.action.review_telemetry_admin"
		],
		"focus_order": focus_order,
		"navigation_hash": _hash({"active_section": active_section, "route_order": route_order, "controls": controls})
	}

func build_production_scene_handoff_matrix(
	combat_snapshot: Dictionary = {},
	progression_result: Dictionary = {},
	world_handoff: Dictionary = {},
	review_handoff: Dictionary = {},
	settlement_recommendation: Dictionary = {}
) -> Dictionary:
	_build_ui()
	var editor_snapshot: Dictionary = _build_editor_review_handoff_snapshot()
	var combat_result: Dictionary = combat_snapshot.get("last_result", {})
	var combat_result_hash := _hash({"combat_result": combat_result, "commands": combat_snapshot.get("command_count", 0)})
	var world_hash := _hash(world_handoff)
	var progression_hash := str(progression_result.get("result_hash", ""))
	var review_hash := _hash(review_handoff)
	var settlement_hash := _hash(settlement_recommendation)
	var editor_hash := str(editor_snapshot.get("authoring_workflow_hash", ""))
	var telemetry_admin_dashboard: Dictionary = telemetry_admin_dashboard_snapshot()
	var telemetry_hash := str(telemetry_admin_dashboard.get("dashboard_hash", ""))
	var handoffs: Array[Dictionary] = [
		_scene_handoff(
			"world_to_combat",
			"IntegratedWorldMapView",
			"IntegratedCombatView",
			world_hash,
			combat_result_hash,
			{
				"zone_id": world_handoff.get("zone_id", ""),
				"chunk_key": world_handoff.get("chunk_key", ""),
				"phase10_result_schema": world_handoff.get("phase10_result_schema", ""),
				"warning_count": world_handoff.get("warnings", []).size()
			},
			["validator_review", "session_replay_review"]
		),
		_scene_handoff(
			"combat_to_progression",
			"IntegratedCombatView",
			"IntegratedProgressionView",
			combat_result_hash,
			progression_hash,
			{
				"combat_validation_status": combat_result.get("validation_status", ""),
				"command_count": combat_snapshot.get("command_count", 0),
				"xp_delta_candidate": progression_result.get("xp_delta_candidate", 0)
			},
			["validator_review", "anti_cheat_replay_review", "indexer_review"]
		),
		_scene_handoff(
			"progression_to_settlement",
			"IntegratedProgressionView",
			"SettlementSectionActionButton",
			progression_hash,
			settlement_hash,
			{
				"review_handoff_hash": review_hash,
				"settlement_recommendation": settlement_recommendation.get("recommendation", ""),
				"client_can_apply_official_progression": review_handoff.get("client_can_apply_official_progression", true)
			},
			["validator_review", "indexer_review", "on_chain_confirmation"]
		),
		_scene_handoff(
			"editor_to_governance_review",
			"IntegratedCreatorProposalView",
			"GovernanceProposalReview",
			editor_hash,
			_hash(editor_snapshot.get("proposal_preview", {})),
			{
				"project_id": editor_snapshot.get("project", {}).get("project_id", ""),
				"workflow_stage": editor_snapshot.get("workflow_stage", ""),
				"module_count": editor_snapshot.get("module_count", 0),
				"authoring_blockers": editor_snapshot.get("blockers", []),
				"creator_code_execution_allowed": editor_snapshot.get("creator_code_execution_allowed", true),
				"governance_transaction_submission_allowed": editor_snapshot.get("governance_transaction_submission_allowed", true)
			},
			["creator_identity_provider", "moderation_legal_ip_review", "governance_transaction_submission"]
		),
		_scene_handoff(
			"telemetry_admin_to_privacy_ops_review",
			"TelemetryAdminDashboard",
			"PrivacyOperationsReview",
			telemetry_hash,
			_hash(telemetry_admin_dashboard.get("privacy_request_queue", {})),
			{
				"dashboard_status": telemetry_admin_dashboard.get("status", ""),
				"visible_group_count": telemetry_admin_dashboard.get("visible_group_count", 0),
				"privacy_ready_count": telemetry_admin_dashboard.get("privacy_request_queue", {}).get("ready_count", 0),
				"privacy_blocked_count": telemetry_admin_dashboard.get("privacy_request_queue", {}).get("blocked_count", 0),
				"raw_messages_visible": telemetry_admin_dashboard.get("raw_messages_visible", true),
				"production_telemetry_authority": telemetry_admin_dashboard.get("production_telemetry_authority", true)
			},
			["production_identity_and_role_provider", "deployed_telemetry_store", "legal_privacy_security_approval"]
		)
	]
	var all_review_bound := true
	var all_non_authoritative := true
	var missing_hashes: Array[String] = []
	var handoff_ids: Array[String] = []
	for handoff in handoffs:
		handoff_ids.append(str(handoff.get("handoff_id", "")))
		all_review_bound = all_review_bound and handoff.get("requires_review_for_canonical_effect") == true and handoff.get("client_can_apply_canonical_result") == false
		all_non_authoritative = all_non_authoritative and handoff.get("canonical_authority") == false and handoff.get("settlement_authority") == false
		if str(handoff.get("source_hash", "")).strip_edges() == "" or str(handoff.get("target_hash", "")).strip_edges() == "":
			missing_hashes.append(str(handoff.get("handoff_id", "")))
	return {
		"schema_version": "phase21.production_scene_handoff_matrix.v1",
		"authority": "CLIENT_PRODUCTION_SCENE_HANDOFFS_NOT_CANONICAL",
		"canonical_authority": false,
		"settlement_authority": false,
		"handoff_ids": handoff_ids,
		"handoff_count": handoffs.size(),
		"handoffs": handoffs,
		"all_review_bound": all_review_bound,
		"all_non_authoritative": all_non_authoritative,
		"missing_hashes": missing_hashes,
		"editor_authoring_workflow": editor_snapshot,
		"external_requirements": [
			"deployed_validator_review",
			"deployed_indexer_review",
			"on_chain_settlement_confirmation",
			"creator_identity_provider",
			"moderation_legal_ip_review",
			"governance_transaction_submission",
			"production_identity_and_role_provider",
			"deployed_telemetry_store",
			"legal_privacy_security_approval"
		],
		"handoff_matrix_hash": _hash({"handoffs": handoffs, "external_requirements": [
			"deployed_validator_review",
			"deployed_indexer_review",
			"on_chain_settlement_confirmation",
			"creator_identity_provider",
			"moderation_legal_ip_review",
			"governance_transaction_submission",
			"production_identity_and_role_provider",
			"deployed_telemetry_store",
			"legal_privacy_security_approval"
		]})
	}

func navigate_to_production_section(section_id: String) -> Dictionary:
	var route_order := _production_route_order()
	var accepted := route_order.has(section_id)
	if accepted:
		active_production_section = section_id
	var event := {
		"event": "navigate",
		"requested_section": section_id,
		"active_section": active_production_section,
		"accepted": accepted,
		"canonical_authority": false,
		"settlement_authority": false
	}
	production_action_log.append(event)
	event["event_hash"] = _hash(event)
	_redraw()
	return event

func trigger_production_section_action(section_id: String) -> Dictionary:
	var navigation: Dictionary = navigate_to_production_section(section_id)
	var action_key := _production_section_action_key(section_id)
	var accepted := bool(navigation.get("accepted", false)) and action_key != ""
	var action := {
		"event": "section_action",
		"section_id": section_id,
		"action_key": action_key,
		"accepted": accepted,
		"requires_review_for_canonical_effect": true,
		"client_can_apply_canonical_result": false,
		"canonical_authority": false,
		"settlement_authority": false,
		"source_flow_hash": last_flow_summary.get("flow_hash", "")
	}
	production_action_log.append(action)
	action["event_hash"] = _hash(action)
	return action

func build_production_workflow_matrix() -> Dictionary:
	var saved_section := active_production_section
	var saved_log: Array[Dictionary] = production_action_log.duplicate(true)
	active_production_section = "world"
	production_action_log = []
	var cases: Array[Dictionary] = []
	for section_id in _production_route_order():
		var navigation: Dictionary = navigate_to_production_section(section_id)
		var action: Dictionary = trigger_production_section_action(section_id)
		cases.append({
			"section_id": section_id,
			"navigation": navigation,
			"action": action,
			"workflow_step_hash": _hash({"section_id": section_id, "navigation": navigation, "action": action})
		})
	var invalid_navigation: Dictionary = navigate_to_production_section("canonical_admin")
	var all_actions_review_bound := true
	var all_non_authoritative := true
	for item in cases:
		var action: Dictionary = item.get("action", {})
		all_actions_review_bound = all_actions_review_bound and bool(action.get("requires_review_for_canonical_effect", false)) and action.get("client_can_apply_canonical_result") == false
		all_non_authoritative = all_non_authoritative and action.get("canonical_authority") == false and action.get("settlement_authority") == false
	var workflow_log: Array[Dictionary] = production_action_log.duplicate(true)
	var report := {
		"schema_version": "phase21.production_workflow_matrix.v1",
		"authority": "CLIENT_PRODUCTION_WORKFLOW_NOT_CANONICAL",
		"canonical_authority": false,
		"settlement_authority": false,
		"case_count": cases.size(),
		"cases": cases,
		"invalid_navigation": invalid_navigation,
		"invalid_navigation_rejected": invalid_navigation.get("accepted") == false,
		"all_actions_review_bound": all_actions_review_bound,
		"all_non_authoritative": all_non_authoritative,
		"workflow_log_count": workflow_log.size(),
		"workflow_log_hash": _hash(workflow_log),
		"workflow_hash": _hash({"cases": cases, "invalid_navigation": invalid_navigation})
	}
	active_production_section = saved_section
	production_action_log = saved_log
	return report

func build_settlement_variant_handoff_matrix(review_handoff: Dictionary = {}, world_handoff: Dictionary = {}) -> Dictionary:
	var cases: Array[Dictionary] = [
		_build_settlement_variant_handoff(
			"corpse_ghost",
			["corpse_ghost_candidate", "corpse_escrow", "ghost_guardian"],
			["corpse_ghost_risk", "resurrection_window"],
			review_handoff,
			world_handoff
		),
		_build_settlement_variant_handoff(
			"land_storage",
			["land_claim_event", "secure_storage_delta", "base_storage_review"],
			["land_claim_review", "secure_storage_delta_review"],
			review_handoff,
			world_handoff
		),
		_build_settlement_variant_handoff(
			"shop_title",
			["shop_purchase_review", "title_transfer_candidate", "economy_balance_delta"],
			["shop_economy_review", "title_registry_review"],
			review_handoff,
			world_handoff
		),
		_build_settlement_variant_handoff(
			"vehicle_title",
			["vehicle_title_candidate", "mount_title_candidate", "ship_title_candidate"],
			["vehicle_title_review", "title_registry_review"],
			review_handoff,
			world_handoff
		)
	]
	var all_review_required := true
	var all_non_authoritative := true
	var variant_ids: Array[String] = []
	for item in cases:
		variant_ids.append(str(item.get("variant_id", "")))
		all_review_required = all_review_required and bool(item.get("requires_validator_review", false)) and bool(item.get("requires_indexer_review", false))
		all_non_authoritative = all_non_authoritative and item.get("canonical_authority") == false and item.get("settlement_authority") == false and item.get("client_can_apply") == false
	return {
		"schema_version": "phase21.settlement_variant_handoff_matrix.v1",
		"authority": "CLIENT_SETTLEMENT_VARIANT_HANDOFF_NOT_CANONICAL",
		"canonical_authority": false,
		"settlement_authority": false,
		"case_count": cases.size(),
		"variant_ids": variant_ids,
		"cases": cases,
		"all_review_required": all_review_required,
		"all_non_authoritative": all_non_authoritative,
		"matrix_hash": _hash(cases)
	}

func build_runtime_fixture_matrix() -> Dictionary:
	var cases: Array[Dictionary] = []
	var all_review_bound := true
	var all_non_authoritative := true
	var has_level_gain := false
	var has_no_level_gain := false
	var session_types: Array[String] = []
	for fixture in _runtime_fixture_specs():
		var item: Dictionary = _run_runtime_fixture_case(fixture)
		cases.append(item)
		all_review_bound = all_review_bound and bool(item.get("requires_validator_review", false)) and bool(item.get("requires_indexer_review", false)) and bool(item.get("requires_on_chain_confirmation", false))
		all_non_authoritative = all_non_authoritative and item.get("canonical_authority") == false and item.get("settlement_authority") == false and item.get("client_can_apply") == false
		has_level_gain = has_level_gain or bool(item.get("level_gain_candidate", false))
		has_no_level_gain = has_no_level_gain or not bool(item.get("level_gain_candidate", true))
		session_types.append(str(item.get("session_type", "")))
	return {
		"schema_version": "phase21.runtime_fixture_matrix.v1",
		"authority": "CLIENT_RUNTIME_FIXTURE_MATRIX_NOT_CANONICAL",
		"canonical_authority": false,
		"settlement_authority": false,
		"case_count": cases.size(),
		"cases": cases,
		"session_types": session_types,
		"all_review_bound": all_review_bound,
		"all_non_authoritative": all_non_authoritative,
		"has_level_gain_case": has_level_gain,
		"has_no_level_gain_case": has_no_level_gain,
		"matrix_hash": _hash(cases)
	}

func build_negative_flow_validation_report() -> Dictionary:
	var baseline: Dictionary = run_default_flow()
	var command_reordered: Dictionary = _validate_reordered_commands(baseline)
	var progression_tampered: Dictionary = _validate_tampered_progression(baseline)
	var unsafe_settlement: Dictionary = _validate_unsafe_settlement_request(baseline)
	var world_mismatch: Dictionary = _validate_mismatched_world_handoff(baseline)
	var cases := [command_reordered, progression_tampered, unsafe_settlement, world_mismatch]
	var rejected_count := 0
	var warnings: Array[String] = []
	for item in cases:
		if item.get("accepted") == false:
			rejected_count += 1
		warnings.append(item.get("reason", ""))
	return {
		"schema_version": "phase21.gameplay_flow.negative_validation.v1",
		"authority": "CLIENT_NEGATIVE_FLOW_VALIDATION_NOT_CANONICAL",
		"canonical_authority": false,
		"settlement_authority": false,
		"baseline_flow_hash": baseline.get("flow_hash", ""),
		"command_reordered": command_reordered,
		"progression_tampered": progression_tampered,
		"unsafe_settlement_request": unsafe_settlement,
		"world_handoff_mismatch": world_mismatch,
		"rejected_count": rejected_count,
		"case_count": cases.size(),
		"all_rejected": rejected_count == cases.size(),
		"warning_reasons": warnings,
		"report_hash": _hash({
			"baseline_flow_hash": baseline.get("flow_hash", ""),
			"cases": cases,
			"rejected_count": rejected_count
		})
	}

func build_high_risk_confirmation_matrix() -> Dictionary:
	var session_types := ["lootable_arena", "hostile_zone_pvp", "bounty_pursuit", "hardcore_zone"]
	var cases: Array[Dictionary] = []
	var all_blocked_before_confirmation := true
	var all_allowed_after_confirmation := true
	for session_type in session_types:
		var pending: Dictionary = build_high_risk_confirmation_flow(session_type, [])
		var confirmed: Dictionary = build_high_risk_confirmation_flow(session_type, pending.get("required_confirmations", []))
		cases.append({
			"session_type": session_type,
			"pending": pending,
			"confirmed": confirmed
		})
		all_blocked_before_confirmation = all_blocked_before_confirmation and bool(pending.get("blocks_entry", false))
		all_allowed_after_confirmation = all_allowed_after_confirmation and bool(confirmed.get("entry_allowed_after_confirmation", false))
	return {
		"schema_version": "phase21.high_risk_confirmation_matrix.v1",
		"authority": "CLIENT_CONFIRMATION_UX_NOT_CANONICAL",
		"canonical_authority": false,
		"settlement_authority": false,
		"case_count": cases.size(),
		"cases": cases,
		"all_blocked_before_confirmation": all_blocked_before_confirmation,
		"all_allowed_after_confirmation": all_allowed_after_confirmation,
		"matrix_hash": _hash(cases)
	}

func build_transport_status_snapshot() -> Dictionary:
	_build_ui()
	var matrix: Dictionary = _load_transport_simulation_matrix()
	var cases: Array[Dictionary] = []
	var capabilities := {
		"latency_simulation": false,
		"packet_loss_simulation": false,
		"reconnect_simulation": false,
		"desync_repair_simulation": false,
		"replay_enforcement": false
	}
	var all_cases_non_canonical := true
	var max_latency_budget_ms := 0
	var total_dropped_packets := 0
	var quarantine_case_count := 0
	for item in matrix.get("cases", []):
		var profile: Dictionary = item.get("transportProfile", {})
		var expected: Dictionary = item.get("expected", {})
		var disconnects: Array = item.get("disconnects", [])
		var case_summary := {
			"case_id": item.get("caseId", ""),
			"session_id": item.get("sessionConfig", {}).get("sessionId", ""),
			"session_type": item.get("sessionConfig", {}).get("sessionType", ""),
			"region": profile.get("region", ""),
			"latency_budget_ms": int(profile.get("latencyMs", 0)) + int(profile.get("jitterMs", 0)),
			"packet_loss_rate": float(profile.get("packetLossRate", 0.0)),
			"dropped_packet_count": int(expected.get("droppedPacketCount", 0)),
			"accepted_command_count": int(expected.get("acceptedCommandCount", 0)),
			"reconnect_preview": disconnects.size() > 0 and bool(expected.get("reconnectAccepted", false)),
			"desync_detected_before_repair": bool(expected.get("desyncDetectedBeforeRepair", false)),
			"repair_evidence_available": bool(item.has("repairPostStateHashes")),
			"replay_enforcement_gate": expected.get("settlementGate", "blocked"),
			"client_can_settle": false,
			"canonical_authority": false,
			"settlement_authority": false
		}
		case_summary["case_hash"] = _hash(case_summary)
		cases.append(case_summary)
		max_latency_budget_ms = max(max_latency_budget_ms, int(case_summary.get("latency_budget_ms", 0)))
		total_dropped_packets += int(case_summary.get("dropped_packet_count", 0))
		if str(case_summary.get("replay_enforcement_gate", "")) == "quarantine":
			quarantine_case_count += 1
		capabilities["latency_simulation"] = capabilities["latency_simulation"] or int(profile.get("latencyMs", 0)) > 0
		capabilities["packet_loss_simulation"] = capabilities["packet_loss_simulation"] or profile.get("packetLossPattern", []).has("drop")
		capabilities["reconnect_simulation"] = capabilities["reconnect_simulation"] or disconnects.size() > 0
		capabilities["desync_repair_simulation"] = capabilities["desync_repair_simulation"] or bool(case_summary.get("desync_detected_before_repair", false)) and bool(case_summary.get("repair_evidence_available", false))
		capabilities["replay_enforcement"] = capabilities["replay_enforcement"] or str(case_summary.get("replay_enforcement_gate", "")) in ["validator_review", "quarantine", "blocked"]
		all_cases_non_canonical = all_cases_non_canonical and case_summary.get("canonical_authority") == false and case_summary.get("settlement_authority") == false and case_summary.get("client_can_settle") == false
	var missing_capabilities: Array[String] = []
	for capability in capabilities.keys():
		if capabilities.get(capability) != true:
			missing_capabilities.append(str(capability))
	var policy: Dictionary = matrix.get("validationPolicy", {})
	var snapshot := {
		"schema_version": "phase21.godot_transport_status.v1",
		"authority": "CLIENT_TRANSPORT_STATUS_PREVIEW_NOT_DEPLOYED_RELAY",
		"canonical_authority": false,
		"settlement_authority": false,
		"matrix_id": matrix.get("matrixId", ""),
		"matrix_path": TRANSPORT_SIMULATION_MATRIX_REPO_PATH,
		"case_count": cases.size(),
		"cases": cases,
		"capabilities": capabilities,
		"missing_capabilities": missing_capabilities,
		"all_capabilities_present": missing_capabilities.is_empty(),
		"all_cases_non_canonical": all_cases_non_canonical,
		"client_can_settle_canon": policy.get("clientCanSettleCanon") == true,
		"requires_latency_simulation": policy.get("requiresLatencySimulation") == true,
		"requires_packet_loss_simulation": policy.get("requiresPacketLossSimulation") == true,
		"requires_reconnect_simulation": policy.get("requiresReconnectSimulation") == true,
		"requires_desync_repair_simulation": policy.get("requiresDesyncRepairSimulation") == true,
		"requires_replay_enforcement": policy.get("requiresReplayEnforcement") == true,
		"max_latency_budget_ms": max_latency_budget_ms,
		"total_dropped_packets": total_dropped_packets,
		"quarantine_case_count": quarantine_case_count,
		"named_controls": ["TransportStatusLabel", "TransportReviewButton"],
		"review_button_enabled": is_instance_valid(_transport_review_button) and not _transport_review_button.disabled,
		"deployed_relay_required_for_production": true,
		"validator_replay_required_for_official_results": true
	}
	snapshot["transport_status_hash"] = _hash({
		"matrix_id": snapshot.get("matrix_id", ""),
		"cases": cases,
		"capabilities": capabilities,
		"policy": policy
	})
	_redraw_transport_status(snapshot)
	return snapshot

func build_high_risk_confirmation_flow(session_type: String, provided_confirmations: Array = []) -> Dictionary:
	_build_ui()
	var required_confirmations: Array[String] = _risk_gate_required_warnings(session_type)
	var missing_confirmations: Array[String] = []
	for warning in required_confirmations:
		if not provided_confirmations.has(warning):
			missing_confirmations.append(warning)
	var warning_payloads: Array[Dictionary] = []
	for warning in required_confirmations:
		warning_payloads.append(_build_warning_payload(_warning_state_for_confirmation(warning), _at_risk_items(), "phase21_gameplay_flow"))
	var requires_confirmation := not required_confirmations.is_empty()
	var blocks_entry := requires_confirmation and not missing_confirmations.is_empty()
	var entry_allowed_after_confirmation := requires_confirmation and missing_confirmations.is_empty()
	var confirmation_actions := [
		{"control_name": "HighRiskConfirmButton", "action": "confirm_required_warnings", "enabled": requires_confirmation},
		{"control_name": "HighRiskCancelButton", "action": "cancel_high_risk_entry", "enabled": true}
	]
	var report := {
		"schema_version": "phase21.high_risk_confirmation.v1",
		"session_type": session_type,
		"authority": "CLIENT_CONFIRMATION_UX_NOT_CANONICAL",
		"canonical_authority": false,
		"settlement_authority": false,
		"requires_confirmation": requires_confirmation,
		"required_confirmations": required_confirmations,
		"provided_confirmations": provided_confirmations.duplicate(true),
		"missing_confirmations": missing_confirmations,
		"blocks_entry": blocks_entry,
		"entry_allowed_after_confirmation": entry_allowed_after_confirmation,
		"settlement_allowed": false,
		"warning_payloads": warning_payloads,
		"confirmation_actions": confirmation_actions,
		"localization_keys": _high_risk_localization_keys(session_type, required_confirmations),
		"named_controls": ["HighRiskWarningLabel", "HighRiskConfirmButton", "HighRiskCancelButton"],
		"accessibility": {
			"focus_order": ["HighRiskWarningLabel", "HighRiskConfirmButton", "HighRiskCancelButton"],
			"color_only_indicators_allowed": false,
			"min_touch_target_px": 48,
			"confirmation_text_required": true
		}
	}
	report["confirmation_hash"] = _hash({
		"session_type": session_type,
		"required_confirmations": required_confirmations,
		"provided_confirmations": provided_confirmations,
		"missing_confirmations": missing_confirmations,
		"warning_payloads": warning_payloads
	})
	_redraw_high_risk_confirmation(report)
	return report

func ui_accessibility_snapshot() -> Dictionary:
	_build_ui()
	var labels := [_title_label, _authority_label, _flow_label]
	var named_labels: Array[String] = []
	for label in labels:
		if label.name != "" and label.text != "":
			named_labels.append(label.name)
	var application: Dictionary = _production_scene_application_snapshot(_load_production_scene_manifest())
	return {
		"localization_keys": _base_localization_keys(),
		"named_label_count": named_labels.size(),
		"focus_mode": int(focus_mode),
		"focus_chain": application.get("focus_chain", []),
		"focus_chain_ok": application.get("focus_chain_ok", false),
		"theme_family": application.get("theme_family", ""),
		"theme_applied_to_controls": application.get("theme_applied_to_controls", false),
		"authority_warning_visible": _authority_label.text.contains("NOT_CANONICAL"),
		"touch_minimum_px": 48,
		"authority": "CLIENT_UI_ACCESSIBILITY_SMOKE_ONLY"
	}

func accessibility_surface_matrix_snapshot() -> Dictionary:
	_build_ui()
	var surfaces: Array[Dictionary] = [
		_accessibility_surface(
			"phase09_gui_update_overlay",
			"09",
			"standalone_scaffold_validated",
			[
				_control_accessibility("TitleLabel", "phase09.gui.overlay.title", "label", false, true),
				_control_accessibility("BodyLabel", "phase09.gui.overlay.body", "label", false, true),
				_control_accessibility("StatusLabel", "phase09.gui.overlay.status.healthy", "label", false, true),
				_control_accessibility("PrimaryButton", "phase09.gui.overlay.primary.review", "button", true, true),
				_control_accessibility("SecondaryButton", "phase09.gui.overlay.secondary.dismiss", "button", true, true)
			],
			true
		),
		_accessibility_surface(
			"phase10_tactical_combat",
			"10",
			"integrated_child",
			[
				_control_accessibility("StatusLabel", "phase10.combat.status.selected", "label", false, true),
				_control_accessibility("ForecastLabel", "phase10.combat.forecast.attack", "label", false, true),
				_control_accessibility("ResultLabel", "phase10.combat.result", "label", false, true),
				_control_accessibility("CombatGridButtons", "phase10.combat.tile.open", "grid_buttons", true, true)
			],
			true
		),
		_accessibility_surface(
			"phase11_rpg_progression",
			"11",
			"integrated_child",
			[
				_control_accessibility("TitleLabel", "phase11.rpg.title", "label", false, true),
				_control_accessibility("CharacterLabel", "phase11.rpg.character", "label", false, true),
				_control_accessibility("XpLabel", "phase11.rpg.xp_level", "label", false, true),
				_control_accessibility("AuthorityLabel", "phase11.rpg.authority", "label", false, true)
			],
			true
		),
		_accessibility_surface(
			"phase12_world_map",
			"12",
			"integrated_child",
			[
				_control_accessibility("TitleLabel", "phase12.world.title", "label", false, true),
				_control_accessibility("ZoneLabel", "phase12.world.chunk_zone_safety", "label", false, true),
				_control_accessibility("MinimapLabel", "phase12.world.minimap", "label", false, true),
				_control_accessibility("WarningLabel", "phase12.world.travel_warnings", "label", false, true),
				_control_accessibility("ChunkAndTileButtons", "phase12.world.encounter", "grid_buttons", true, true)
			],
			true
		),
		_accessibility_surface(
			"phase14_visual_overlay",
			"14",
			"standalone_scaffold_validated",
			[
				_control_accessibility("TitleLabel", "phase14.visual.title", "label", false, true),
				_control_accessibility("AuthorityLabel", "phase14.visual.authority", "label", false, true),
				_control_accessibility("WarningLabel", "phase14.visual.warning_states", "label", false, true),
				_control_accessibility("AccessibilityLabel", "phase14.visual.accessibility", "label", false, true),
				_control_accessibility("AssetLabel", "phase14.visual.asset_packs", "label", false, true)
			],
			true
		),
		_accessibility_surface(
			"phase17_creator_proposal",
			"17",
			"standalone_scaffold_validated",
			[
				_control_accessibility("TitleLabel", "phase17.creator.title", "label", false, true),
				_control_accessibility("ReadinessLabel", "phase17.creator.readiness", "label", false, true),
				_control_accessibility("IdentityLabel", "phase17.creator.identity", "label", false, true),
				_control_accessibility("ValidationLabel", "phase17.creator.validation", "label", false, true),
				_control_accessibility("WorkflowLabel", "phase17.creator.workflow", "label", false, true),
				_control_accessibility("WarningLabel", "phase17.creator.warnings", "label", false, true),
				_control_accessibility("BlockerLabel", "phase17.creator.blockers", "label", false, true),
				_control_accessibility("ProposalLabel", "phase17.creator.proposal", "label", false, true),
				_control_accessibility("AuthorityLabel", "phase17.creator.authority", "label", false, true),
				_control_accessibility("StartAuthoringButton", "phase17.creator.action.start_authoring", "button", true, true),
				_control_accessibility("RefreshReadinessButton", "phase17.creator.action.refresh_readiness", "button", true, true),
				_control_accessibility("BuildProposalPreviewButton", "phase17.creator.action.build_proposal", "button", true, true)
			],
			true
		),
		_accessibility_surface(
			"phase21_gameplay_flow",
			"21",
			"integrated_root",
			[
				_control_accessibility("GameplayFlowTitleLabel", "phase21.gameplay_flow.title", "label", false, true),
				_control_accessibility("GameplayFlowAuthorityLabel", "phase21.gameplay_flow.authority", "label", false, true),
				_control_accessibility("WorldNavButton", "phase21.gameplay_flow.nav.world", "button", true, true),
				_control_accessibility("SettlementSectionActionButton", "phase21.gameplay_flow.action.package_settlement_candidate", "button", true, true),
				_control_accessibility("CreatorNavButton", "phase21.gameplay_flow.nav.creator", "button", true, true),
				_control_accessibility("CreatorSectionActionButton", "phase21.gameplay_flow.action.review_creator_pipeline", "button", true, true),
				_control_accessibility("TelemetryNavButton", "phase21.gameplay_flow.nav.telemetry", "button", true, true),
				_control_accessibility("TelemetrySectionActionButton", "phase21.gameplay_flow.action.review_telemetry_admin", "button", true, true),
				_control_accessibility("HighRiskConfirmButton", "phase21.gameplay_flow.confirm_high_risk", "button", true, true),
				_control_accessibility("TransportStatusLabel", "phase21.gameplay_flow.transport.status", "label", false, true),
				_control_accessibility("TransportReviewButton", "phase21.gameplay_flow.transport.review", "button", true, true)
			],
			true
		),
		_accessibility_surface(
			"phase21_origin_production",
			"21",
			"integrated_child",
			[
				_control_accessibility("HallsPrologueLabel", "phase21.origin.halls.title", "label", false, true),
				_control_accessibility("OriginSpeciesSelector", "phase21.origin.resolver_preview", "option_button", true, true),
				_control_accessibility("OriginConfirmButton", "phase21.origin.confirm_preview", "button", true, true),
				_control_accessibility("OriginStartConflictButton", "phase21.origin.start.conflict", "button", true, true)
			],
			true
		)
	]
	var all_screen_reader_labels_ok := true
	var all_controller_navigation_ok := true
	var all_semantic_roles_ok := true
	var all_non_authoritative := true
	var total_controls := 0
	var interactive_count := 0
	for surface in surfaces:
		all_screen_reader_labels_ok = all_screen_reader_labels_ok and bool(surface.get("screen_reader", {}).get("all_labels_non_empty", false))
		all_controller_navigation_ok = all_controller_navigation_ok and bool(surface.get("controller_navigation", {}).get("controller_navigation_ok", false))
		all_semantic_roles_ok = all_semantic_roles_ok and bool(surface.get("semantic_roles_ok", false))
		all_non_authoritative = all_non_authoritative and surface.get("canonical_authority") == false and surface.get("settlement_authority") == false
		total_controls += int(surface.get("control_count", 0))
		interactive_count += int(surface.get("interactive_control_count", 0))
	return {
		"schema_version": "phase21.accessibility_surface_matrix.v1",
		"authority": "LOCAL_ACCESSIBILITY_SURFACE_MATRIX_NOT_CERTIFICATION",
		"canonical_authority": false,
		"settlement_authority": false,
		"surface_count": surfaces.size(),
		"control_count": total_controls,
		"interactive_control_count": interactive_count,
		"surfaces": surfaces,
		"all_screen_reader_labels_ok": all_screen_reader_labels_ok,
		"all_controller_navigation_ok": all_controller_navigation_ok,
		"all_semantic_roles_ok": all_semantic_roles_ok,
		"all_non_authoritative": all_non_authoritative,
		"certification_status": "external_platform_accessibility_certification_required",
		"matrix_hash": _hash(surfaces)
	}

func _accessibility_surface(surface_id: String, phase: String, mount_status: String, controls: Array[Dictionary], scaffold_validated: bool) -> Dictionary:
	var named_controls: Array[String] = []
	var interactive_controls: Array[String] = []
	var missing_labels: Array[String] = []
	var semantic_role_failures: Array[String] = []
	for control in controls:
		var control_name := str(control.get("control_name", ""))
		if control_name != "":
			named_controls.append(control_name)
		if control.get("interactive") == true:
			interactive_controls.append(control_name)
		if str(control.get("screen_reader_label", "")).strip_edges() == "":
			missing_labels.append(control_name)
		if str(control.get("semantic_role", "")).strip_edges() == "":
			semantic_role_failures.append(control_name)
	var controller_order := interactive_controls.duplicate()
	var controller_navigation_ok := scaffold_validated and not controller_order.is_empty()
	if interactive_controls.is_empty():
		controller_navigation_ok = scaffold_validated
	var screen_reader := {
		"label_count": controls.size() - missing_labels.size(),
		"missing_labels": missing_labels,
		"all_labels_non_empty": missing_labels.is_empty(),
		"announces_authority_boundary": _surface_has_authority_label(surface_id, controls),
		"color_only_indicators_allowed": false
	}
	var controller_navigation := {
		"input_modes": ["keyboard", "controller"],
		"expected_focus_order": controller_order,
		"interactive_control_count": interactive_controls.size(),
		"controller_navigation_ok": controller_navigation_ok,
		"requires_platform_device_qa": true
	}
	return {
		"surface_id": surface_id,
		"phase": phase,
		"mount_status": mount_status,
		"scaffold_validated": scaffold_validated,
		"canonical_authority": false,
		"settlement_authority": false,
		"named_controls": named_controls,
		"control_count": controls.size(),
		"interactive_control_count": interactive_controls.size(),
		"controls": controls,
		"screen_reader": screen_reader,
		"controller_navigation": controller_navigation,
		"semantic_roles_ok": semantic_role_failures.is_empty(),
		"semantic_role_failures": semantic_role_failures,
		"min_touch_target_px": 48,
		"surface_hash": _hash({"surface_id": surface_id, "controls": controls, "mount_status": mount_status})
	}

func _control_accessibility(control_name: String, localization_key: String, semantic_role: String, interactive: bool, screen_reader_visible: bool) -> Dictionary:
	return {
		"control_name": control_name,
		"localization_key": localization_key,
		"semantic_role": semantic_role,
		"interactive": interactive,
		"focusable": interactive,
		"screen_reader_visible": screen_reader_visible,
		"screen_reader_label": localization_key,
		"canonical_authority": false,
		"settlement_authority": false
	}

func _surface_has_authority_label(surface_id: String, controls: Array[Dictionary]) -> bool:
	if surface_id in ["phase10_tactical_combat", "phase12_world_map"]:
		return true
	for control in controls:
		var key := str(control.get("localization_key", ""))
		var name := str(control.get("control_name", "")).to_lower()
		if key.contains("authority") or name.contains("authority"):
			return true
	return false

func localization_catalog_snapshot() -> Dictionary:
	var required_keys: Array[String] = _base_localization_keys()
	for session_type in ["lootable_arena", "hostile_zone_pvp", "bounty_pursuit", "hardcore_zone"]:
		for key in _high_risk_localization_keys(session_type, _risk_gate_required_warnings(session_type)):
			if not required_keys.has(key):
				required_keys.append(key)
	var missing_keys: Array[String] = []
	var empty_keys: Array[String] = []
	var display_pairs: Array[Dictionary] = []
	for key in required_keys:
		var display_text := _localized(key)
		display_pairs.append({"key": key, "text": display_text})
		if not LOCALIZATION_CATALOG.has(key):
			missing_keys.append(key)
		elif display_text.strip_edges() == "":
			empty_keys.append(key)
	return {
		"schema_version": "phase21.gameplay_flow.localization_catalog.v1",
		"authority": "CLIENT_LOCALIZATION_CATALOG_NOT_CANONICAL",
		"locale": "en_US",
		"required_key_count": required_keys.size(),
		"catalog_entry_count": LOCALIZATION_CATALOG.size(),
		"required_keys": required_keys,
		"display_pairs": display_pairs,
		"missing_keys": missing_keys,
		"empty_keys": empty_keys,
		"all_required_keys_present": missing_keys.is_empty(),
		"all_display_text_non_empty": empty_keys.is_empty(),
		"catalog_hash": _hash(display_pairs)
	}

func production_content_manifest_snapshot() -> Dictionary:
	var errors: Array[String] = []
	var manifest: Dictionary = _load_production_scene_manifest()
	if manifest.is_empty():
		errors.append("production_scene_manifest_missing")
		return _production_content_manifest_report({}, errors, [])
	if manifest.get("schema_version") != "phase21.gameplay_scene_content.v1":
		errors.append("production_scene_manifest_schema_mismatch")
	if manifest.get("authority") != "CLIENT_SCENE_CONTENT_NOT_CANONICAL":
		errors.append("production_scene_manifest_authority_mismatch")
	if manifest.get("canonical_authority") != false:
		errors.append("production_scene_manifest_claims_canonical_authority")
	if manifest.get("settlement_authority") != false:
		errors.append("production_scene_manifest_claims_settlement_authority")
	var asset: Dictionary = manifest.get("scene_asset", {})
	if asset.get("presentation_only") != true:
		errors.append("production_scene_asset_not_presentation_only")
	var asset_path := str(asset.get("path", ""))
	if asset_path == "" or not FileAccess.file_exists(asset_path):
		errors.append("production_scene_asset_missing")
	var missing_sections := _missing_string_values(_production_route_order(), manifest.get("required_sections", []))
	for section_id in missing_sections:
		errors.append("production_scene_manifest_missing_section:" + section_id)
	var required_controls: Array[String] = []
	for spec in _layout_control_specs():
		required_controls.append(str(spec.get("control_name", "")))
	var missing_controls := _missing_string_values(required_controls, manifest.get("required_controls", []))
	for control_name in missing_controls:
		errors.append("production_scene_manifest_missing_control:" + control_name)
	var accessibility: Dictionary = manifest.get("accessibility", {})
	if accessibility.get("color_only_indicators_allowed") != false:
		errors.append("production_scene_manifest_allows_color_only_indicators")
	if int(accessibility.get("minimum_touch_target_px", 0)) < 44:
		errors.append("production_scene_manifest_touch_target_too_small")
	if accessibility.get("requires_safe_area_layout") != true:
		errors.append("production_scene_manifest_missing_safe_area_requirement")
	var contrast: Dictionary = _production_contrast_report(manifest.get("style_tokens", {}))
	if contrast.get("all_required_contrast_ok") != true:
		errors.append("production_scene_manifest_contrast_below_minimum")
	if accessibility.get("supports_high_contrast") == true:
		var high_contrast: Dictionary = _production_high_contrast_report(manifest.get("style_tokens", {}))
		if high_contrast.get("all_required_contrast_ok") != true:
			errors.append("production_scene_manifest_high_contrast_below_minimum")
	var copy_requirements: Dictionary = manifest.get("copy_requirements", {})
	if copy_requirements.get("uses_display_catalog") != true:
		errors.append("production_scene_manifest_not_bound_to_display_catalog")
	if copy_requirements.get("requires_authority_warning") != true:
		errors.append("production_scene_manifest_missing_authority_warning")
	var trusted_record: Dictionary = _production_manifest_trusted_record_report(manifest)
	if trusted_record.get("ok") != true:
		for error in trusted_record.get("errors", []):
			errors.append(str(error))
	return _production_content_manifest_report(manifest, errors, required_controls)

func rendered_layout_smoke_snapshot() -> Dictionary:
	_build_ui()
	_redraw()
	var profiles: Array[Dictionary] = []
	var text_scale_profiles: Array[Dictionary] = []
	var all_profiles_ok := true
	var all_safe_areas_ok := true
	var all_compact_profiles_scroll := true
	var all_text_scale_profiles_ok := true
	for viewport in _viewport_profiles():
		var profile: Dictionary = _rendered_layout_profile(viewport)
		profiles.append(profile)
		all_profiles_ok = all_profiles_ok and bool(profile.get("ok", false))
		all_safe_areas_ok = all_safe_areas_ok and bool(profile.get("safe_area_ok", false))
		if bool(profile.get("compact_scroll_mode", false)):
			all_compact_profiles_scroll = all_compact_profiles_scroll and bool(profile.get("scrollable_layout", false)) and int(profile.get("scroll_content_height", 0)) > int(profile.get("height", 0))
	for viewport in _accessibility_text_scale_profiles():
		var text_profile: Dictionary = _rendered_layout_profile(viewport)
		text_scale_profiles.append(text_profile)
		all_text_scale_profiles_ok = all_text_scale_profiles_ok and bool(text_profile.get("ok", false)) and bool(text_profile.get("all_text_fits", false)) and bool(text_profile.get("scrollable_layout", false))
	return {
		"schema_version": "phase21.rendered_layout_smoke.v1",
		"authority": "LOCAL_RENDERED_LAYOUT_SMOKE_NOT_CANONICAL",
		"canonical_authority": false,
		"settlement_authority": false,
		"profile_count": profiles.size(),
		"profiles": profiles,
		"text_scale_profile_count": text_scale_profiles.size(),
		"text_scale_profiles": text_scale_profiles,
		"all_profiles_ok": all_profiles_ok,
		"all_safe_areas_ok": all_safe_areas_ok,
		"all_compact_profiles_scroll": all_compact_profiles_scroll,
		"all_text_scale_profiles_ok": all_text_scale_profiles_ok,
		"text_scale_hash": _hash(text_scale_profiles),
		"layout_hash": _hash({"profiles": profiles, "text_scale_profiles": text_scale_profiles})
	}

func platform_smoke_snapshot() -> Dictionary:
	var checks: Array[Dictionary] = []
	var all_profiles_ok := true
	var all_input_modes_ok := true
	var all_safe_areas_ok := true
	for viewport in _viewport_profiles():
		var safe_area: Dictionary = viewport.get("safe_area", {})
		var profile := {
			"profile": viewport.get("profile", ""),
			"width": viewport.get("width", 0),
			"height": viewport.get("height", 0),
			"orientation": viewport.get("orientation", ""),
			"platform_family": viewport.get("platform_family", ""),
			"primary_input": viewport.get("primary_input", ""),
			"keyboard_navigation_expected": bool(viewport.get("keyboard_navigation_expected", false)),
			"controller_navigation_expected": bool(viewport.get("controller_navigation_expected", false)),
			"safe_area": safe_area,
			"safe_area_ok": _safe_area_ok(viewport),
			"input_modality_ok": _input_modality_ok(viewport),
			"min_touch_target_ok": int(viewport.get("width", 0)) >= 320 and int(viewport.get("height", 0)) >= 568,
			"flow_summary_available": not last_flow_summary.is_empty(),
			"authority": "LOCAL_VIEWPORT_SMOKE_ONLY"
		}
		if viewport.get("orientation", "") == "landscape" and viewport.get("platform_family", "") == "mobile":
			profile["min_touch_target_ok"] = int(viewport.get("width", 0)) >= 568 and int(viewport.get("height", 0)) >= 320
			profile["compact_scroll_expected"] = true
		all_profiles_ok = all_profiles_ok and bool(profile.get("min_touch_target_ok", false)) and bool(profile.get("flow_summary_available", false))
		all_input_modes_ok = all_input_modes_ok and bool(profile.get("input_modality_ok", false))
		all_safe_areas_ok = all_safe_areas_ok and bool(profile.get("safe_area_ok", false))
		profile["profile_hash"] = _hash(profile)
		checks.append(profile)
	return {
		"schema_version": "phase21.platform_smoke.v1",
		"profiles": checks,
		"profile_count": checks.size(),
		"all_profiles_ok": all_profiles_ok,
		"all_input_modes_ok": all_input_modes_ok,
		"all_safe_areas_ok": all_safe_areas_ok,
		"platform_hash": _hash(checks),
		"authority": "LOCAL_PLATFORM_SMOKE_ONLY"
	}

func _rendered_layout_profile(viewport: Dictionary) -> Dictionary:
	var safe_area: Dictionary = viewport.get("safe_area", {})
	var padding := 16
	var gap := 8
	var safe_left := int(safe_area.get("left", 0))
	var safe_right := int(safe_area.get("right", 0))
	var safe_top := int(safe_area.get("top", 0))
	var safe_bottom := int(safe_area.get("bottom", 0))
	var available_width := int(viewport.get("width", 0)) - (padding * 2) - safe_left - safe_right
	var available_height := int(viewport.get("height", 0)) - safe_top - safe_bottom
	var text_scale := float(viewport.get("text_scale", 1.0))
	var controls := _layout_control_specs()
	var rows: Array[Dictionary] = []
	var y := padding + safe_top
	var previous_bottom := padding + safe_top
	var no_overlap := true
	var all_text_fits := true
	var all_touch_targets_ok := true
	var all_within_viewport := true
	var compact_scroll_mode: bool = int(viewport.get("height", 0)) < 568 or (viewport.get("platform_family", "") == "mobile" and viewport.get("orientation", "") == "landscape") or bool(viewport.get("accessibility_text_scale", false))
	for spec in controls:
		var height: int = _estimated_control_height(spec, available_width, text_scale)
		var bounds := {
			"x": padding + safe_left,
			"y": y,
			"width": available_width,
			"height": height
		}
		var min_touch_ok: bool = not bool(spec.get("interactive", false)) or height >= int(spec.get("min_height", 44))
		var text_fits: bool = _text_fits_control(spec, available_width, height, text_scale)
		var scroll_content := bool(spec.get("scroll_content", false))
		var within_viewport: bool = scroll_content or compact_scroll_mode or (int(bounds.get("y", 0)) >= safe_top and int(bounds.get("y", 0)) + int(bounds.get("height", 0)) <= available_height + safe_top)
		var overlaps_previous: bool = rows.size() > 0 and int(bounds.get("y", 0)) < previous_bottom
		rows.append({
			"control_name": spec.get("control_name", ""),
			"text_key": spec.get("text_key", ""),
			"interactive": spec.get("interactive", false),
			"scroll_content": scroll_content,
			"text_scale": text_scale,
			"bounds": bounds,
			"min_touch_target_ok": min_touch_ok,
			"text_fits": text_fits,
			"within_viewport": within_viewport,
			"overlaps_previous": overlaps_previous
		})
		all_touch_targets_ok = all_touch_targets_ok and min_touch_ok
		all_text_fits = all_text_fits and text_fits
		all_within_viewport = all_within_viewport and within_viewport
		no_overlap = no_overlap and not overlaps_previous
		previous_bottom = int(bounds.get("y", 0)) + int(bounds.get("height", 0))
		y = previous_bottom + gap
	return {
		"profile": viewport.get("profile", ""),
		"width": viewport.get("width", 0),
		"height": viewport.get("height", 0),
		"orientation": viewport.get("orientation", ""),
		"platform_family": viewport.get("platform_family", ""),
		"text_scale": text_scale,
		"safe_area": safe_area,
		"safe_area_ok": _safe_area_ok(viewport),
		"compact_scroll_mode": compact_scroll_mode,
		"control_count": rows.size(),
		"controls": rows,
		"no_overlap": no_overlap,
		"all_text_fits": all_text_fits,
		"all_touch_targets_ok": all_touch_targets_ok,
		"all_within_viewport": all_within_viewport,
		"scrollable_layout": true,
		"scroll_content_height": previous_bottom,
		"ok": no_overlap and all_text_fits and all_touch_targets_ok and all_within_viewport,
		"authority": "LOCAL_RENDERED_LAYOUT_PROFILE_SMOKE_ONLY"
	}

func _layout_control_specs() -> Array[Dictionary]:
	return [
		{"control_name": "GameplayFlowTitleLabel", "text_key": _title_label.text, "interactive": false, "min_height": 28},
		{"control_name": "GameplayFlowAuthorityLabel", "text_key": _authority_label.text, "interactive": false, "min_height": 28},
		{"control_name": "GameplayFlowStatusLabel", "text_key": _flow_label.text, "interactive": false, "min_height": 28},
		{"control_name": "WorldNavButton", "text_key": _nav_world_button.text, "interactive": true, "min_height": 48},
		{"control_name": "CombatNavButton", "text_key": _nav_combat_button.text, "interactive": true, "min_height": 48},
		{"control_name": "ProgressionNavButton", "text_key": _nav_progression_button.text, "interactive": true, "min_height": 48},
		{"control_name": "SettlementNavButton", "text_key": _nav_settlement_button.text, "interactive": true, "min_height": 48},
		{"control_name": "VariantNavButton", "text_key": _nav_variants_button.text, "interactive": true, "min_height": 48},
		{"control_name": "CreatorNavButton", "text_key": _nav_creator_button.text, "interactive": true, "min_height": 48},
		{"control_name": "TelemetryNavButton", "text_key": _nav_telemetry_button.text, "interactive": true, "min_height": 48},
		{"control_name": "HighRiskWarningLabel", "text_key": _risk_warning_label.text, "interactive": false, "min_height": 28},
		{"control_name": "HighRiskConfirmButton", "text_key": _risk_confirm_button.text, "interactive": true, "min_height": 48},
		{"control_name": "HighRiskCancelButton", "text_key": _risk_cancel_button.text, "interactive": true, "min_height": 48},
		{"control_name": "WorldSectionLabel", "text_key": _world_section_label.text, "interactive": false, "min_height": 32, "scroll_content": true},
		{"control_name": "WorldSectionActionButton", "text_key": _world_section_button.text, "interactive": true, "min_height": 48, "scroll_content": true},
		{"control_name": "CombatSectionLabel", "text_key": _combat_section_label.text, "interactive": false, "min_height": 32, "scroll_content": true},
		{"control_name": "CombatSectionActionButton", "text_key": _combat_section_button.text, "interactive": true, "min_height": 48, "scroll_content": true},
		{"control_name": "ProgressionSectionLabel", "text_key": _progression_section_label.text, "interactive": false, "min_height": 32, "scroll_content": true},
		{"control_name": "ProgressionSectionActionButton", "text_key": _progression_section_button.text, "interactive": true, "min_height": 48, "scroll_content": true},
		{"control_name": "SettlementSectionLabel", "text_key": _settlement_section_label.text, "interactive": false, "min_height": 32, "scroll_content": true},
		{"control_name": "SettlementSectionActionButton", "text_key": _settlement_section_button.text, "interactive": true, "min_height": 48, "scroll_content": true},
		{"control_name": "VariantsSectionLabel", "text_key": _variants_section_label.text, "interactive": false, "min_height": 32, "scroll_content": true},
		{"control_name": "VariantsSectionActionButton", "text_key": _variants_section_button.text, "interactive": true, "min_height": 48, "scroll_content": true},
		{"control_name": "CreatorSectionLabel", "text_key": _creator_section_label.text, "interactive": false, "min_height": 32, "scroll_content": true},
		{"control_name": "CreatorSectionActionButton", "text_key": _creator_section_button.text, "interactive": true, "min_height": 48, "scroll_content": true},
		{"control_name": "TelemetrySectionLabel", "text_key": _telemetry_section_label.text, "interactive": false, "min_height": 32, "scroll_content": true},
		{"control_name": "TelemetrySectionActionButton", "text_key": _telemetry_section_button.text, "interactive": true, "min_height": 48, "scroll_content": true},
		{"control_name": "TransportStatusLabel", "text_key": _transport_status_label.text, "interactive": false, "min_height": 32, "scroll_content": true},
		{"control_name": "TransportReviewButton", "text_key": _transport_review_button.text, "interactive": true, "min_height": 48, "scroll_content": true}
	]

func _viewport_profiles() -> Array[Dictionary]:
	return [
		{"profile": "mobile_portrait", "platform_family": "mobile", "orientation": "portrait", "primary_input": "touch", "keyboard_navigation_expected": false, "controller_navigation_expected": false, "width": 390, "height": 844, "safe_area": {"top": 44, "right": 0, "bottom": 34, "left": 0}},
		{"profile": "mobile_landscape", "platform_family": "mobile", "orientation": "landscape", "primary_input": "touch", "keyboard_navigation_expected": false, "controller_navigation_expected": false, "width": 844, "height": 390, "safe_area": {"top": 0, "right": 44, "bottom": 21, "left": 44}},
		{"profile": "desktop", "platform_family": "desktop", "orientation": "landscape", "primary_input": "keyboard_mouse", "keyboard_navigation_expected": true, "controller_navigation_expected": true, "width": 1280, "height": 720, "safe_area": {"top": 0, "right": 0, "bottom": 0, "left": 0}},
		{"profile": "web", "platform_family": "web", "orientation": "landscape", "primary_input": "keyboard_mouse_touch", "keyboard_navigation_expected": true, "controller_navigation_expected": false, "width": 1024, "height": 768, "safe_area": {"top": 0, "right": 0, "bottom": 0, "left": 0}}
	]

func _accessibility_text_scale_profiles() -> Array[Dictionary]:
	var profiles: Array[Dictionary] = []
	for viewport in _viewport_profiles():
		var scaled: Dictionary = viewport.duplicate(true)
		scaled["profile"] = str(viewport.get("profile", "")) + "_text_scale_130"
		scaled["text_scale"] = 1.3
		scaled["accessibility_text_scale"] = true
		profiles.append(scaled)
	return profiles

func _safe_area_ok(viewport: Dictionary) -> bool:
	var safe_area: Dictionary = viewport.get("safe_area", {})
	var horizontal_padding := int(safe_area.get("left", 0)) + int(safe_area.get("right", 0))
	var vertical_padding := int(safe_area.get("top", 0)) + int(safe_area.get("bottom", 0))
	return int(viewport.get("width", 0)) - horizontal_padding >= 320 and int(viewport.get("height", 0)) - vertical_padding >= 300

func _input_modality_ok(viewport: Dictionary) -> bool:
	var primary_input := str(viewport.get("primary_input", ""))
	if viewport.get("platform_family", "") == "mobile":
		return primary_input == "touch"
	if viewport.get("platform_family", "") == "desktop":
		return primary_input == "keyboard_mouse" and bool(viewport.get("keyboard_navigation_expected", false)) and bool(viewport.get("controller_navigation_expected", false))
	if viewport.get("platform_family", "") == "web":
		return primary_input == "keyboard_mouse_touch" and bool(viewport.get("keyboard_navigation_expected", false))
	return false

func _production_content_manifest_report(manifest: Dictionary, errors: Array[String], required_controls: Array[String]) -> Dictionary:
	var asset: Dictionary = manifest.get("scene_asset", {})
	var style_tokens: Dictionary = manifest.get("style_tokens", {})
	var application: Dictionary = _production_scene_application_snapshot(manifest)
	var focus_links: Dictionary = _production_focus_link_report()
	var action_bindings: Dictionary = production_control_action_binding_report()
	var control_state: Dictionary = production_control_state_snapshot()
	var trusted_record: Dictionary = _production_manifest_trusted_record_report(manifest)
	return {
		"schema_version": "phase21.production_content_manifest_check.v1",
		"authority": "CLIENT_PRODUCTION_CONTENT_MANIFEST_CHECK_NOT_CANONICAL",
		"canonical_authority": false,
		"settlement_authority": false,
		"manifest_path": PRODUCTION_SCENE_MANIFEST_PATH,
		"manifest_id": manifest.get("manifest_id", ""),
		"manifest_schema": manifest.get("schema_version", ""),
		"locale": manifest.get("locale", ""),
		"asset_path": asset.get("path", ""),
		"asset_exists": str(asset.get("path", "")) != "" and FileAccess.file_exists(str(asset.get("path", ""))),
		"asset_alt_text": asset.get("alt_text", ""),
		"theme_family": style_tokens.get("theme_family", ""),
		"style_tokens": style_tokens,
		"theme_applied_to_controls": application.get("theme_applied_to_controls", false),
		"applied_theme_control_count": application.get("applied_theme_control_count", 0),
		"focus_chain": application.get("focus_chain", []),
		"focus_chain_ok": application.get("focus_chain_ok", false),
		"focus_links": focus_links,
		"focus_links_ok": focus_links.get("all_links_ok", false),
		"action_bindings": action_bindings,
		"action_bindings_ok": action_bindings.get("all_bindings_connected", false),
		"control_state": control_state,
		"control_state_ok": control_state.get("all_controls_ready", false),
		"manifest_application_hash": application.get("application_hash", ""),
		"required_section_count": manifest.get("required_sections", []).size(),
		"required_control_count": manifest.get("required_controls", []).size(),
		"scene_control_count": required_controls.size(),
		"accessibility": manifest.get("accessibility", {}),
		"contrast": _production_contrast_report(style_tokens),
		"high_contrast": _production_high_contrast_report(style_tokens),
		"trusted_record": trusted_record,
		"trusted_record_ok": trusted_record.get("ok", false),
		"trusted_record_hash": trusted_record.get("trusted_record_hash", ""),
		"errors": errors,
		"ok": errors.is_empty(),
		"manifest_hash": _hash(manifest)
	}

func _production_manifest_trusted_record_report(manifest: Dictionary) -> Dictionary:
	var report := TRUST_HELPER.new().verify_manifest_trusted_record(
		manifest,
		PRODUCTION_SCENE_MANIFEST_REPO_PATH,
		"phase21.production_manifest_trusted_record_check.v1",
		"LOCAL_PRODUCTION_MANIFEST_TRUSTED_RECORD_CHECK_NOT_CANONICAL"
	)
	var remapped_errors: Array[String] = []
	for error_variant in report.get("errors", []):
		remapped_errors.append("production_scene_manifest_" + str(error_variant))
	report["ok"] = remapped_errors.is_empty()
	report["errors"] = remapped_errors
	report["public_key_id"] = str(report.get("public_key", ""))
	report["trusted_record_hash"] = _hash(manifest.get("trusted_record", manifest.get("trustedRecord", {})))
	return report

func _manifest_payload_without_trusted_record(manifest: Dictionary) -> Dictionary:
	var payload := manifest.duplicate(true)
	payload.erase("trusted_record")
	return payload

func _normalize_sha256(value: String) -> String:
	var normalized := value.strip_edges().to_lower()
	if normalized.begins_with("sha256:"):
		normalized = normalized.substr(7)
	if normalized.length() != 64:
		return ""
	for i in range(normalized.length()):
		var character := normalized.substr(i, 1)
		if not character in "0123456789abcdef":
			return ""
	return "sha256:" + normalized

func _is_strict_sha256(value: String) -> bool:
	if not value.begins_with("sha256:"):
		return false
	if value.length() != 71:
		return false
	for index in range(7, value.length()):
		var code := value.unicode_at(index)
		var is_digit := code >= 48 and code <= 57
		var is_lower_hex := code >= 97 and code <= 102
		if not (is_digit or is_lower_hex):
			return false
	return true

func production_control_action_binding_report() -> Dictionary:
	_build_ui()
	var bindings: Array[Dictionary] = []
	for section_id in _production_route_order():
		var nav_button := _navigation_button_for_section(section_id)
		var nav_callback := Callable(self, "_on_navigation_button_pressed").bind(section_id)
		bindings.append(_action_binding(nav_button, nav_callback, "navigate", section_id))
		var action_button := _section_action_button_for_section(section_id)
		var action_callback := Callable(self, "_on_section_action_button_pressed").bind(section_id)
		bindings.append(_action_binding(action_button, action_callback, "section_action", section_id))
	bindings.append(_action_binding(_risk_confirm_button, Callable(self, "_on_high_risk_confirm_button_pressed"), "confirm_high_risk", "high_risk"))
	bindings.append(_action_binding(_risk_cancel_button, Callable(self, "_on_high_risk_cancel_button_pressed"), "cancel_high_risk", "high_risk"))
	bindings.append(_action_binding(_transport_review_button, Callable(self, "_on_transport_review_button_pressed"), "transport_review", "phase15_transport"))
	var all_bindings_connected := true
	var failed_bindings: Array[String] = []
	for binding in bindings:
		if binding.get("connected") != true:
			all_bindings_connected = false
			failed_bindings.append(str(binding.get("control_name", "")))
	return {
		"schema_version": "phase21.production_control_action_bindings.v1",
		"authority": "CLIENT_CONTROL_ACTION_BINDINGS_NOT_CANONICAL",
		"canonical_authority": false,
		"settlement_authority": false,
		"binding_count": bindings.size(),
		"bindings": bindings,
		"failed_bindings": failed_bindings,
		"all_bindings_connected": all_bindings_connected,
		"binding_hash": _hash(bindings)
	}

func production_control_state_snapshot() -> Dictionary:
	_build_ui()
	_sync_production_control_state()
	var nav_states: Array[Dictionary] = []
	var active_nav_count := 0
	var all_nav_ready := true
	for section_id in _production_route_order():
		var button := _navigation_button_for_section(section_id)
		var state := _button_state(button, "navigation", section_id)
		state["active"] = is_instance_valid(button) and button.button_pressed
		if state.get("active") == true:
			active_nav_count += 1
		all_nav_ready = all_nav_ready and state.get("enabled") == true and state.get("toggle_mode") == true and str(state.get("tooltip", "")).contains("Preview")
		nav_states.append(state)
	var action_states: Array[Dictionary] = []
	var all_actions_ready := true
	for section_id in _production_route_order():
		var action_button := _section_action_button_for_section(section_id)
		var action_state := _button_state(action_button, "section_action", section_id)
		all_actions_ready = all_actions_ready and action_state.get("enabled") == true and str(action_state.get("tooltip", "")).contains("validator")
		action_states.append(action_state)
	var high_risk_states: Array[Dictionary] = [
		_button_state(_risk_confirm_button, "confirm_high_risk", "high_risk"),
		_button_state(_risk_cancel_button, "cancel_high_risk", "high_risk")
	]
	var all_high_risk_ready := true
	for state in high_risk_states:
		all_high_risk_ready = all_high_risk_ready and state.get("control_exists") == true and str(state.get("tooltip", "")) != ""
	var transport_state := _button_state(_transport_review_button, "transport_review", "phase15_transport")
	var transport_ready: bool = transport_state.get("control_exists") == true and str(transport_state.get("tooltip", "")).contains("transport")
	var all_controls_ready: bool = active_nav_count == 1 and all_nav_ready and all_actions_ready and all_high_risk_ready and transport_ready
	return {
		"schema_version": "phase21.production_control_state.v1",
		"authority": "CLIENT_CONTROL_STATE_NOT_CANONICAL",
		"canonical_authority": false,
		"settlement_authority": false,
		"active_section": active_production_section,
		"active_nav_count": active_nav_count,
		"nav_states": nav_states,
		"action_states": action_states,
		"high_risk_states": high_risk_states,
		"transport_state": transport_state,
		"all_nav_ready": all_nav_ready,
		"all_actions_ready": all_actions_ready,
		"all_high_risk_ready": all_high_risk_ready,
		"transport_ready": transport_ready,
		"all_controls_ready": all_controls_ready,
		"state_hash": _hash({"nav": nav_states, "actions": action_states, "high_risk": high_risk_states, "transport": transport_state, "active_section": active_production_section})
	}

func _button_state(button: Button, role: String, target: String) -> Dictionary:
	return {
		"control_name": str(button.name) if is_instance_valid(button) else "",
		"role": role,
		"target": target,
		"control_exists": is_instance_valid(button),
		"enabled": is_instance_valid(button) and not button.disabled,
		"toggle_mode": is_instance_valid(button) and button.toggle_mode,
		"button_pressed": is_instance_valid(button) and button.button_pressed,
		"tooltip": str(button.tooltip_text) if is_instance_valid(button) else "",
		"canonical_authority": false,
		"settlement_authority": false
	}

func _action_binding(button: Button, callback: Callable, action: String, target: String) -> Dictionary:
	return {
		"control_name": str(button.name) if is_instance_valid(button) else "",
		"action": action,
		"target": target,
		"connected": is_instance_valid(button) and button.pressed.is_connected(callback),
		"canonical_authority": false,
		"settlement_authority": false
	}

func _production_contrast_report(style_tokens: Dictionary) -> Dictionary:
	var minimum_ratio := float(style_tokens.get("minimum_contrast_ratio", 4.5))
	var checks: Array[Dictionary] = [
		_contrast_check("text_on_background", style_tokens, "text_color", "background_color", minimum_ratio),
		_contrast_check("text_on_panel", style_tokens, "text_color", "panel_color", minimum_ratio),
		_contrast_check("accent_on_background", style_tokens, "accent_color", "background_color", 3.0),
		_contrast_check("danger_on_background", style_tokens, "danger_color", "background_color", 3.0),
		_contrast_check("success_on_background", style_tokens, "success_color", "background_color", 3.0)
	]
	var all_required_contrast_ok := true
	var failed_checks: Array[String] = []
	for check in checks:
		if check.get("ok") != true:
			all_required_contrast_ok = false
			failed_checks.append(str(check.get("check_id", "")))
	return {
		"schema_version": "phase21.production_scene_contrast_report.v1",
		"authority": "CLIENT_SCENE_CONTRAST_CHECK_NOT_CANONICAL",
		"minimum_contrast_ratio": minimum_ratio,
		"check_count": checks.size(),
		"checks": checks,
		"failed_checks": failed_checks,
		"all_required_contrast_ok": all_required_contrast_ok,
		"contrast_hash": _hash(checks)
	}

func _production_high_contrast_report(style_tokens: Dictionary) -> Dictionary:
	var high_contrast_tokens := _high_contrast_style_tokens(style_tokens)
	var contrast: Dictionary = _production_contrast_report(high_contrast_tokens)
	contrast["schema_version"] = "phase21.production_scene_high_contrast_report.v1"
	contrast["authority"] = "CLIENT_SCENE_HIGH_CONTRAST_CHECK_NOT_CANONICAL"
	contrast["style_tokens"] = high_contrast_tokens
	contrast["high_contrast_hash"] = _hash({
		"style_tokens": high_contrast_tokens,
		"checks": contrast.get("checks", [])
	})
	return contrast

func _high_contrast_style_tokens(style_tokens: Dictionary) -> Dictionary:
	var tokens: Dictionary = style_tokens.duplicate(true)
	tokens["background_color"] = "#07110f"
	tokens["panel_color"] = "#12221e"
	tokens["text_color"] = "#f6fff9"
	tokens["accent_color"] = "#ffe56f"
	tokens["danger_color"] = "#ff9b75"
	tokens["success_color"] = "#86f0c5"
	tokens["theme_family"] = str(style_tokens.get("theme_family", "frontier-tactical-production")) + "-high-contrast"
	tokens["high_contrast_mode"] = true
	return tokens

func _contrast_check(check_id: String, style_tokens: Dictionary, foreground_key: String, background_key: String, minimum_ratio: float) -> Dictionary:
	var foreground: Color = _manifest_color(style_tokens, foreground_key, "#ffffff")
	var background: Color = _manifest_color(style_tokens, background_key, "#000000")
	var ratio := _contrast_ratio(foreground, background)
	return {
		"check_id": check_id,
		"foreground_key": foreground_key,
		"background_key": background_key,
		"ratio": ratio,
		"minimum_ratio": minimum_ratio,
		"ok": ratio >= minimum_ratio
	}

func _contrast_ratio(foreground: Color, background: Color) -> float:
	var light := _relative_luminance(foreground)
	var dark := _relative_luminance(background)
	if dark > light:
		var swap := light
		light = dark
		dark = swap
	return (light + 0.05) / (dark + 0.05)

func _relative_luminance(color: Color) -> float:
	return (
		0.2126 * _linearized_color_channel(color.r)
		+ 0.7152 * _linearized_color_channel(color.g)
		+ 0.0722 * _linearized_color_channel(color.b)
	)

func _linearized_color_channel(channel: float) -> float:
	if channel <= 0.03928:
		return channel / 12.92
	return pow((channel + 0.055) / 1.055, 2.4)

func _missing_string_values(expected: Array[String], actual: Array) -> Array[String]:
	var out: Array[String] = []
	for value in expected:
		if not actual.has(value):
			out.append(value)
	return out

func _estimated_control_height(spec: Dictionary, available_width: int, text_scale: float = 1.0) -> int:
	var base_height := int(spec.get("min_height", 28))
	var text := str(spec.get("text_key", ""))
	var usable_width: int = max(1, available_width)
	var estimated_line_count: int = int(ceil(float(max(1, int(ceil(float(text.length() * 8) * text_scale)))) / float(usable_width)))
	var scaled_line_height := int(ceil(22.0 * text_scale))
	return max(base_height, estimated_line_count * scaled_line_height)

func _text_fits_control(spec: Dictionary, available_width: int, height: int, text_scale: float = 1.0) -> bool:
	var text := str(spec.get("text_key", ""))
	var estimated_width: int = max(1, int(ceil(float(text.length() * 8) * text_scale)))
	var scaled_line_height: float = max(1.0, 22.0 * text_scale)
	var line_capacity: int = max(1, int(floor(float(max(1, height)) / scaled_line_height)))
	return estimated_width <= max(1, available_width) * line_capacity

func _run_combat_step() -> bool:
	var selected: bool = combat_view.select_unit("alpha")
	var moved: bool = combat_view.move_selected_unit({"x": 1, "y": 0})
	var forecast: Dictionary = combat_view.forecast_basic_attack("alpha", "beta")
	if not forecast.get("legal", false):
		return false
	combat_view.perform_basic_attack("alpha", "beta")
	return selected and moved

func _runtime_fixture_specs() -> Array[Dictionary]:
	return [
		{
			"fixture_id": "frontier_level_gain_lootable",
			"session_type": "lootable_arena",
			"xp_delta": 25,
			"character_patch": {"experience": 90, "level": 1},
			"provided_confirmations": []
		},
		{
			"fixture_id": "hostile_zone_progression_hold",
			"session_type": "hostile_zone_pvp",
			"xp_delta": 5,
			"character_patch": {"experience": 20, "level": 1},
			"provided_confirmations": ["hostile_zone"]
		},
		{
			"fixture_id": "bounty_review_level_gain",
			"session_type": "bounty_pursuit",
			"xp_delta": 40,
			"character_patch": {"experience": 75, "level": 1},
			"provided_confirmations": ["bounty_exception", "pvp_exposure"]
		},
		{
			"fixture_id": "hardcore_death_review_hold",
			"session_type": "hardcore_zone",
			"xp_delta": 10,
			"character_patch": {"experience": 40, "level": 1},
			"provided_confirmations": ["hardcore_death"]
		}
	]

func _run_runtime_fixture_case(fixture: Dictionary) -> Dictionary:
	reset_flow()
	var character: Dictionary = DEFAULT_CHARACTER.duplicate(true)
	for key in fixture.get("character_patch", {}).keys():
		character[key] = fixture.get("character_patch", {}).get(key)
	progression_view.load_character(character)
	var combat_started := _run_combat_step()
	var combat_snapshot: Dictionary = combat_view.board_snapshot()
	var combat_hash := _hash({
		"fixture_id": fixture.get("fixture_id", ""),
		"combat_result": combat_snapshot.get("last_result", {}),
		"commands": combat_snapshot.get("command_count", 0)
	})
	var xp_delta := int(fixture.get("xp_delta", 0))
	var progression_result: Dictionary = progression_view.preview_progression_from_source(combat_hash, xp_delta)
	var review_handoff: Dictionary = progression_view.build_validator_indexer_review_handoff({
		"session_evidence_hash": _hash({
			"fixture_id": fixture.get("fixture_id", ""),
			"session_type": fixture.get("session_type", ""),
			"match_id": DEFAULT_ENCOUNTER.get("match_id", "")
		}),
		"command_log_hash": combat_hash,
		"replay_hash": _hash(combat_snapshot)
	})
	var world_handoff: Dictionary = world_view.build_combat_session_handoff()
	var settlement_recommendation: Dictionary = _settlement_recommendation(review_handoff)
	var high_risk: Dictionary = build_high_risk_confirmation_flow(
		str(fixture.get("session_type", "")),
		fixture.get("provided_confirmations", [])
	)
	var variant_matrix: Dictionary = build_settlement_variant_handoff_matrix(review_handoff, world_handoff)
	var level_gain := int(progression_result.get("level_after_candidate", 0)) > int(character.get("level", 0))
	var report := {
		"fixture_id": fixture.get("fixture_id", ""),
		"session_type": fixture.get("session_type", ""),
		"combat_started": combat_started,
		"command_count": combat_snapshot.get("command_count", 0),
		"combat_result_hash": combat_hash,
		"xp_delta": xp_delta,
		"level_before": character.get("level", 0),
		"level_after_candidate": progression_result.get("level_after_candidate", 0),
		"level_gain_candidate": level_gain,
		"progression_result_hash": progression_result.get("result_hash", ""),
		"world_zone_id": world_handoff.get("zone_id", ""),
		"world_handoff_hash": _hash(world_handoff),
		"settlement_recommendation": settlement_recommendation.get("recommendation", ""),
		"settlement_candidate_only": settlement_recommendation.get("canonical_change") == false,
		"requires_validator_review": review_handoff.get("requires_validator_review") == true,
		"requires_indexer_review": review_handoff.get("requires_indexer_review") == true,
		"requires_on_chain_confirmation": variant_matrix.get("all_review_required") == true,
		"high_risk_blocks_entry": high_risk.get("blocks_entry", false),
		"missing_confirmation_count": high_risk.get("missing_confirmations", []).size(),
		"canonical_authority": false,
		"settlement_authority": false,
		"client_can_apply": false
	}
	report["fixture_hash"] = _hash(report)
	return report

func _settlement_recommendation(review_handoff: Dictionary) -> Dictionary:
	var SettlementClient = load("res://src/exported_runtime/phase15_settlement_pipeline_client_20260521.gd")
	var settlement_client = SettlementClient.new()
	return settlement_client.recommend_settlement({
		"valid": review_handoff.get("ok") == true,
		"suspicious": false
	})

func _navigation_control(control_name: String, localization_key: String, target_section: String, active_section: String) -> Dictionary:
	return {
		"control_name": control_name,
		"localization_key": localization_key,
		"target_section": target_section,
		"active": target_section == active_section,
		"enabled": true,
		"min_touch_target_px": 48,
		"canonical_authority": false,
		"settlement_authority": false
	}

func _production_route_order() -> Array[String]:
	return ["world", "combat", "progression", "settlement", "variants", "creator", "telemetry"]

func _production_section_action_key(section_id: String) -> String:
	match section_id:
		"world": return "phase21.gameplay_flow.action.enter_zone"
		"combat": return "phase21.gameplay_flow.action.resolve_attack"
		"progression": return "phase21.gameplay_flow.action.preview_progression"
		"settlement": return "phase21.gameplay_flow.action.package_settlement_candidate"
		"variants": return "phase21.gameplay_flow.action.review_settlement_variants"
		"creator": return "phase21.gameplay_flow.action.review_creator_pipeline"
		"telemetry": return "phase21.gameplay_flow.action.review_telemetry_admin"
		_: return ""

func _scene_section(
	section_id: String,
	label_control: String,
	action_control: String,
	title_key: String,
	action_key: String,
	summary: Dictionary
) -> Dictionary:
	return {
		"section_id": section_id,
		"label_control": label_control,
		"action_control": action_control,
		"title_key": title_key,
		"action_key": action_key,
		"summary": summary,
		"canonical_authority": false,
		"settlement_authority": false,
		"client_can_apply_canonical_result": false,
		"requires_review_for_canonical_effect": true,
		"section_hash": _hash({"section_id": section_id, "title_key": title_key, "action_key": action_key, "summary": summary})
	}

func _scene_handoff(
	handoff_id: String,
	source_scene: String,
	target_scene: String,
	source_hash: String,
	target_hash: String,
	payload: Dictionary,
	review_requirements: Array[String]
) -> Dictionary:
	return {
		"handoff_id": handoff_id,
		"source_scene": source_scene,
		"target_scene": target_scene,
		"source_hash": source_hash,
		"target_hash": target_hash,
		"payload": payload,
		"review_requirements": review_requirements,
		"requires_review_for_canonical_effect": true,
		"client_can_apply_canonical_result": false,
		"official_rewards_allowed": false,
		"canonical_authority": false,
		"settlement_authority": false,
		"handoff_hash": _hash({
			"handoff_id": handoff_id,
			"source_scene": source_scene,
			"target_scene": target_scene,
			"source_hash": source_hash,
			"target_hash": target_hash,
			"payload": payload,
			"review_requirements": review_requirements
		})
	}

func _build_editor_review_handoff_snapshot() -> Dictionary:
	_build_ui()
	creator_view.start_authoring_project("phase21-integrated-creator-pack", "Integrated Creator Review Pack", "creator_integrated")
	creator_view.add_authoring_module("map", "integrated-frontier-map", _hash(world_view.world_snapshot()), {
		"source_scene": "IntegratedWorldMapView",
		"review_target": "world_content_review"
	})
	creator_view.add_authoring_module("quest_dialogue", "integrated-act-i-quest", _hash(progression_view.progression_snapshot()), {
		"source_scene": "IntegratedProgressionView",
		"review_target": "quest_dialogue_review"
	})
	creator_view.mark_authoring_submitted("0x3333333333333333333333333333333333333333")
	creator_view.build_proposal_preview("questline", {
		"world_id": "dev_world",
		"source_scene": "Phase21GameplayFlowView",
		"review_path": "editor_to_governance_review"
	})
	return creator_view.authoring_workflow_snapshot()

func creator_operator_portal_snapshot() -> Dictionary:
	var workflow: Dictionary = _build_editor_review_handoff_snapshot()
	var project: Dictionary = workflow.get("project", {})
	var proposal_preview: Dictionary = workflow.get("proposal_preview", {})
	var asset_import_fixture: Dictionary = _load_phase17_asset_import_fixture()
	var asset_entries: Array = asset_import_fixture.get("assets", [])
	var asset_kinds: Array[String] = []
	for asset in asset_entries:
		var asset_kind := str(asset.get("assetKind", ""))
		if asset_kind != "" and not asset_kinds.has(asset_kind):
			asset_kinds.append(asset_kind)
	var blockers: Array = workflow.get("blockers", [])
	if asset_import_fixture.is_empty():
		blockers.append("creator_asset_import_fixture_missing")
	if bool(asset_import_fixture.get("canonicalAuthority", true)):
		blockers.append("creator_asset_import_fixture_claims_canonical_authority")
	if bool(asset_import_fixture.get("settlementAuthority", true)):
		blockers.append("creator_asset_import_fixture_claims_settlement_authority")
	if bool(asset_import_fixture.get("activationAuthority", true)):
		blockers.append("creator_asset_import_fixture_claims_activation_authority")
	if bool(asset_import_fixture.get("importPolicy", {}).get("executableContentAllowed", true)):
		blockers.append("creator_asset_import_fixture_allows_executable_content")
	if bool(asset_import_fixture.get("importPolicy", {}).get("clientCanUploadToProductionStorage", true)):
		blockers.append("creator_asset_import_fixture_allows_production_upload")
	if asset_entries.is_empty():
		blockers.append("creator_asset_import_assets_missing")
	var local_operator_ready := blockers.is_empty() and not proposal_preview.is_empty() and bool(workflow.get("can_package_for_proposal_review", false))
	var portal := {
		"schema_version": "phase21.creator_operator_portal.v1",
		"authority": "CLIENT_CREATOR_OPERATOR_PORTAL_NOT_CANONICAL",
		"canonical_authority": false,
		"settlement_authority": false,
		"activation_authority": false,
		"workflow_stage": workflow.get("workflow_stage", ""),
		"project_id": project.get("project_id", ""),
		"display_name": project.get("display_name", ""),
		"creator_identity": project.get("creator_identity", ""),
		"module_count": workflow.get("module_count", 0),
		"module_types": workflow.get("module_types", []),
		"asset_import_fixture_id": asset_import_fixture.get("fixtureId", ""),
		"asset_import_asset_count": asset_entries.size(),
		"asset_import_asset_kinds": asset_kinds,
		"asset_import_clean_room_required": bool(asset_import_fixture.get("importPolicy", {}).get("cleanRoomRequired", false)),
		"asset_import_license_required": bool(asset_import_fixture.get("importPolicy", {}).get("licenseRequired", false)),
		"creator_asset_cas_ready": local_operator_ready,
		"creator_submission_bundle_ready": local_operator_ready,
		"creator_governance_handoff_ready": local_operator_ready,
		"creator_manifest_signing_prerequisites_ready": local_operator_ready,
		"creator_manifest_signing_requires_external_key_paths": true,
		"creator_manifest_signing_production_key_custody_required": true,
		"production_storage_upload_allowed": bool(asset_import_fixture.get("importPolicy", {}).get("clientCanUploadToProductionStorage", false)),
		"executable_content_allowed": bool(asset_import_fixture.get("importPolicy", {}).get("executableContentAllowed", false)),
		"proposal_preview_ready": not proposal_preview.is_empty(),
		"proposal_preview_hash": _hash(proposal_preview),
		"can_package_for_proposal_review": workflow.get("can_package_for_proposal_review", false),
		"creator_code_execution_allowed": workflow.get("creator_code_execution_allowed", true),
		"governance_transaction_submission_allowed": workflow.get("governance_transaction_submission_allowed", true),
		"official_rewards_allowed": workflow.get("official_rewards_allowed", true),
		"external_requirements": workflow.get("external_requirements", []),
		"events": workflow.get("events", []),
		"blockers": blockers,
		"checks": [
			"creator_operator_portal_local_only",
			"creator_asset_import_fixture_bound",
			"creator_asset_cas_preview_bound",
			"creator_submission_bundle_preview_bound",
			"creator_manifest_signing_preview_bound",
			"creator_governance_review_required",
			"creator_activation_blocked_without_external_review"
		],
		"warnings": [
			"creator_operator_pipeline_is_local_operator_preview_only",
			"creator_manifest_signing_requires_external_key_custody",
			"creator_production_storage_and_governance_submission_remain_external"
		]
	}
	portal["status"] = "ready_for_local_creator_review" if blockers.is_empty() else "blocked"
	portal["creator_portal_hash"] = _hash(portal)
	return portal

func _build_world_section_origin_summary(origin_pipeline: Dictionary = {}) -> Dictionary:
	var resolution := resolve_origin_for_species("human_terran")
	var starting_area_id := str(resolution.get("resolved_starting_area_id", ""))
	var origin_world_id := str(resolution.get("resolved_world_id", ""))
	var quest_preview := act_i_progression_preview(starting_area_id, ["arrival_briefing", "mentor_contact", "explore_origin_poi", "resolve_first_conflict"])
	var convergence_preview := convergence_equation_snapshot(origin_world_id, {
		"party_level": 20,
		"completion_flags": ["first_origin_world_main_arc_complete"],
		"danger_warning_acknowledged": true,
		"return_anchor_confirmed": true
	})
	var destination_id := ""
	var approved_destinations: Array = convergence_preview.get("first_approved_destination_ids", [])
	if not approved_destinations.is_empty():
		destination_id = str(approved_destinations[0])
	var destination_preview := parallax_collider_destination_preview(origin_world_id, destination_id, {
		"party_level": 20,
		"completion_flags": ["first_origin_world_main_arc_complete"],
		"danger_warning_acknowledged": true,
		"return_anchor_confirmed": true
	})
	var summary := {
		"origin_preview_species_id": "human_terran",
		"origin_world_id": origin_world_id,
		"origin_starting_area_id": starting_area_id,
		"origin_starting_area_name": resolution.get("resolved_starting_area_name", ""),
		"act_i_seed_complete_preview": quest_preview.get("first_origin_arc_seed_complete_preview", false),
		"convergence_preview_state": convergence_preview.get("collider_unlock_preview_state", ""),
		"destination_preview_accepted": destination_preview.get("destination_preview_accepted", false),
		"destination_starting_area_id": destination_preview.get("destination_starting_area_id", ""),
		"approved_destination_count": approved_destinations.size(),
		"origin_pipeline_hash": origin_pipeline.get("origin_pipeline_hash", ""),
		"quest_preview_hash": quest_preview.get("act_i_progression_hash", ""),
		"convergence_hash": convergence_preview.get("convergence_equation_hash", ""),
		"destination_preview_hash": destination_preview.get("parallax_destination_hash", "")
	}
	summary["world_section_origin_hash"] = _hash(summary)
	return summary

func _build_progression_section_review_summary(progression_result: Dictionary = {}, review_handoff: Dictionary = {}) -> Dictionary:
	var progression_snapshot: Dictionary = progression_view.progression_snapshot()
	var quest_candidate: Dictionary = progression_snapshot.get("quest_candidate", {})
	var reputation_candidate: Dictionary = progression_snapshot.get("reputation_candidate", {})
	var skill_candidate: Dictionary = progression_snapshot.get("skill_candidate", {})
	var level_before := int(progression_result.get("level_before", 0))
	var level_after := int(progression_result.get("level_after_candidate", 0))
	var summary := {
		"level_gain_candidate": level_after > level_before,
		"quest_completed_objective_count": quest_candidate.get("completed_objectives", []).size(),
		"reputation_settlement_after": reputation_candidate.get("settlement", 0),
		"skill_unlock_candidate": skill_candidate.get("can_unlock", false),
		"review_target_count": review_handoff.get("review_targets", []).size(),
		"review_handoff_ok": review_handoff.get("ok", false),
		"quest_candidate_hash": _hash(quest_candidate),
		"reputation_candidate_hash": _hash(reputation_candidate),
		"skill_candidate_hash": _hash(skill_candidate),
		"review_handoff_hash": _hash(review_handoff)
	}
	summary["progression_review_hash"] = _hash(summary)
	return summary

func _build_combat_section_review_summary(combat_snapshot: Dictionary = {}) -> Dictionary:
	var last_forecast: Dictionary = combat_snapshot.get("last_forecast", {})
	var last_result: Dictionary = combat_snapshot.get("last_result", {})
	var defeated_unit_count := 0
	for outcome_variant in last_result.get("unit_outcomes", []):
		var outcome: Dictionary = outcome_variant
		if str(outcome.get("final_state", "")) == "DEAD":
			defeated_unit_count += 1
	var summary := {
		"board_width": combat_snapshot.get("width", 0),
		"board_height": combat_snapshot.get("height", 0),
		"unit_count": combat_snapshot.get("units", {}).size(),
		"blocker_count": combat_snapshot.get("blockers", []).size(),
		"selected_unit_id": combat_snapshot.get("selected_unit_id", ""),
		"forecast_legal": last_forecast.get("legal", false),
		"defeated_unit_count": defeated_unit_count,
		"forecast_hash": _hash(last_forecast),
		"result_hash": _hash(last_result)
	}
	summary["combat_review_hash"] = _hash(summary)
	return summary

func _build_settlement_section_review_summary(
	settlement_recommendation: Dictionary = {},
	indexer_readiness_handoff: Dictionary = {},
	high_risk_confirmation: Dictionary = {}
) -> Dictionary:
	var http_validation: Dictionary = indexer_readiness_handoff.get("http_response_validation", {})
	var summary := {
		"indexer_request_count": indexer_readiness_handoff.get("requests", []).size(),
		"http_response_validation_ok": http_validation.get("all_http_responses_ok", false),
		"high_risk_blocks_entry": high_risk_confirmation.get("blocks_entry", false),
		"high_risk_missing_confirmation_count": high_risk_confirmation.get("missing_confirmations", []).size(),
		"title_id": indexer_readiness_handoff.get("title_id", ""),
		"handoff_hash": indexer_readiness_handoff.get("handoff_hash", ""),
		"high_risk_hash": high_risk_confirmation.get("confirmation_hash", ""),
		"settlement_recommendation_hash": _hash(settlement_recommendation)
	}
	summary["settlement_review_hash"] = _hash(summary)
	return summary

func _build_variants_section_review_summary(variant_matrix: Dictionary = {}) -> Dictionary:
	var review_required_case_count := 0
	var title_variant_case_count := 0
	var storage_variant_present := false
	var all_on_chain_confirmation_required := true
	for case_variant in variant_matrix.get("cases", []):
		var case: Dictionary = case_variant
		if bool(case.get("requires_validator_review", false)) and bool(case.get("requires_indexer_review", false)):
			review_required_case_count += 1
		var settlement_targets: Array = case.get("settlement_targets", [])
		if settlement_targets.has("title_transfer_candidate") or settlement_targets.has("vehicle_title_candidate") or settlement_targets.has("mount_title_candidate") or settlement_targets.has("ship_title_candidate"):
			title_variant_case_count += 1
		if settlement_targets.has("secure_storage_delta"):
			storage_variant_present = true
		all_on_chain_confirmation_required = all_on_chain_confirmation_required and bool(case.get("requires_on_chain_confirmation", false))
	var summary := {
		"review_required_case_count": review_required_case_count,
		"title_variant_case_count": title_variant_case_count,
		"storage_variant_present": storage_variant_present,
		"all_on_chain_confirmation_required": all_on_chain_confirmation_required,
		"matrix_hash": variant_matrix.get("matrix_hash", "")
	}
	summary["variant_review_hash"] = _hash(summary)
	return summary

func _build_creator_section_operator_summary(creator_operator_portal: Dictionary = {}) -> Dictionary:
	var summary := {
		"asset_kind_count": creator_operator_portal.get("asset_import_asset_kinds", []).size(),
		"governance_handoff_ready": creator_operator_portal.get("creator_governance_handoff_ready", false),
		"live_submission_blocked": not bool(creator_operator_portal.get("governance_transaction_submission_allowed", true)),
		"external_requirement_count": creator_operator_portal.get("external_requirements", []).size(),
		"event_count": creator_operator_portal.get("events", []).size(),
		"portal_hash": creator_operator_portal.get("creator_portal_hash", "")
	}
	summary["creator_review_hash"] = _hash(summary)
	return summary

func _build_telemetry_section_review_summary(
	telemetry_admin_dashboard: Dictionary = {},
	telemetry_operations_portal: Dictionary = {}
) -> Dictionary:
	var privacy_queue: Dictionary = telemetry_admin_dashboard.get("privacy_request_queue", {})
	var summary := {
		"symbol_coverage_ready": telemetry_admin_dashboard.get("symbol_coverage", {}).get("ready", false),
		"completed_privacy_request_count": privacy_queue.get("completed_count", 0),
		"live_mutation_blocked": not bool(telemetry_operations_portal.get("live_deletion_allowed", true)) and not bool(telemetry_operations_portal.get("live_export_allowed", true)),
		"retention_job_configured": telemetry_operations_portal.get("retention_job_configured", false),
		"telemetry_external_requirement_count": telemetry_operations_portal.get("external_requirements", []).size(),
		"dashboard_hash": telemetry_admin_dashboard.get("dashboard_hash", ""),
		"operations_hash": telemetry_operations_portal.get("telemetry_operations_hash", "")
	}
	summary["telemetry_review_hash"] = _hash(summary)
	return summary

func _load_phase17_asset_import_fixture() -> Dictionary:
	var fixture_path := ProjectSettings.globalize_path("res://").path_join("../../..").path_join(PHASE17_ASSET_IMPORT_FIXTURE_REPO_PATH).simplify_path()
	var fixture_text := FileAccess.get_file_as_string(fixture_path)
	if fixture_text == "":
		return {}
	var parsed = JSON.parse_string(fixture_text)
	if typeof(parsed) != TYPE_DICTIONARY:
		return {}
	return parsed

func _build_settlement_variant_handoff(
	variant_id: String,
	settlement_targets: Array[String],
	review_targets: Array[String],
	review_handoff: Dictionary,
	world_handoff: Dictionary
) -> Dictionary:
	var evidence := {
		"variant_id": variant_id,
		"review_handoff_hash": _hash(review_handoff),
		"world_handoff_hash": _hash(world_handoff),
		"combat_result_hash": last_flow_summary.get("combat_result_hash", ""),
		"progression_result_hash": last_flow_summary.get("progression_result_hash", "")
	}
	return {
		"schema_version": "phase21.settlement_variant_handoff.v1",
		"variant_id": variant_id,
		"authority": "CLIENT_SETTLEMENT_VARIANT_HANDOFF_NOT_CANONICAL",
		"canonical_authority": false,
		"settlement_authority": false,
		"settlement_candidate_only": true,
		"client_can_apply": false,
		"requires_validator_review": true,
		"requires_indexer_review": true,
		"requires_on_chain_confirmation": true,
		"settlement_targets": settlement_targets,
		"review_targets": review_targets,
		"source_world_zone": world_handoff.get("zone_id", ""),
		"source_session_id": review_handoff.get("session_id", "phase21_integrated_flow"),
		"evidence": evidence,
		"handoff_hash": _hash({"variant_id": variant_id, "settlement_targets": settlement_targets, "review_targets": review_targets, "evidence": evidence})
	}

func _risk_gate_required_warnings(session_type: String) -> Array[String]:
	var RiskGate = load("res://src/exported_runtime/phase15_network_risk_gate_20260521.gd")
	return RiskGate.required_warnings(session_type)

func _build_warning_payload(state: String, risk_items: Array, ruleset_version: String) -> Dictionary:
	var visual_warning = VisualWarningView.new()
	var payload: Dictionary = visual_warning.build_warning_payload(state, risk_items, ruleset_version)
	visual_warning.free()
	return payload

func _validate_reordered_commands(baseline: Dictionary) -> Dictionary:
	var original_commands := _default_command_evidence()
	var reordered_commands := [
		original_commands[1].duplicate(true),
		original_commands[0].duplicate(true)
	]
	return _negative_case_result(
		"reordered_commands",
		baseline.get("command_order_hash", ""),
		_hash({"commands": reordered_commands}),
		"command_order_mismatch"
	)

func _validate_tampered_progression(baseline: Dictionary) -> Dictionary:
	var progression: Dictionary = baseline.get("progression_result", {}).duplicate(true)
	progression["xp_delta_candidate"] = int(progression.get("xp_delta_candidate", 0)) + 999
	return _negative_case_result(
		"tampered_progression_payload",
		baseline.get("progression_result_hash", ""),
		_hash(progression),
		"progression_result_hash_mismatch"
	)

func _validate_unsafe_settlement_request(baseline: Dictionary) -> Dictionary:
	var unsafe_recommendation := {
		"recommendation": "approve_settlement",
		"canonical_change": true,
		"settlement_authority": true,
		"source_flow_hash": baseline.get("flow_hash", "")
	}
	var accepted: bool = unsafe_recommendation.get("canonical_change") == false and unsafe_recommendation.get("settlement_authority") == false
	return {
		"case": "unsafe_settlement_request",
		"accepted": accepted,
		"expected_hash": baseline.get("flow_hash", ""),
		"actual_hash": _hash(unsafe_recommendation),
		"reason": "client_requested_canonical_settlement",
		"canonical_authority": false,
		"settlement_authority": false
	}

func _validate_mismatched_world_handoff(baseline: Dictionary) -> Dictionary:
	var mismatched_handoff: Dictionary = baseline.get("world_handoff", {}).duplicate(true)
	mismatched_handoff["zone_id"] = "tampered_zone"
	mismatched_handoff["chunk_key"] = "tampered/chunk"
	return _negative_case_result(
		"mismatched_world_handoff",
		baseline.get("world_return_hash", ""),
		_hash(mismatched_handoff),
		"world_handoff_hash_mismatch"
	)

func _negative_case_result(case_name: String, expected_hash: String, actual_hash: String, reason: String) -> Dictionary:
	var accepted: bool = expected_hash != "" and expected_hash == actual_hash
	return {
		"case": case_name,
		"accepted": accepted,
		"expected_hash": expected_hash,
		"actual_hash": actual_hash,
		"reason": reason,
		"canonical_authority": false,
		"settlement_authority": false
	}

func _default_command_evidence() -> Array[Dictionary]:
	return [
		{"sequence": 1, "actor": "alpha", "command": "move", "to": {"x": 1, "y": 0}},
		{"sequence": 2, "actor": "alpha", "command": "basic_attack", "target": "beta"}
	]

func _warning_state_for_confirmation(confirmation: String) -> String:
	match confirmation:
		"lootable_match": return "lootable_arena"
		"at_risk_inventory": return "at_risk_inventory"
		"hostile_zone": return "hostile_zone"
		"corpse_ghost_risk": return "corpse_escrow"
		"bounty_exception": return "bounty_marked"
		"pvp_exposure": return "hostile_zone"
		"hardcore_death": return "hardcore_zone"
		"resurrection_window": return "ghost_guardian"
		_: return confirmation

func _at_risk_items() -> Array[String]:
	return ["field_tool", "vault_badge"]

func _high_risk_localization_keys(session_type: String, required_confirmations: Array[String]) -> Array[String]:
	var keys: Array[String] = []
	keys.append("phase21.gameplay_flow.high_risk_warning")
	keys.append("phase21.gameplay_flow.confirm_high_risk")
	keys.append("phase21.gameplay_flow.cancel_high_risk")
	keys.append("phase21.high_risk." + session_type)
	for warning in required_confirmations:
		keys.append("phase21.high_risk.confirmation." + warning)
	return keys

func _build_ui() -> void:
	if is_instance_valid(_layout):
		return
	anchor_left = 0.0
	anchor_top = 0.0
	anchor_right = 1.0
	anchor_bottom = 1.0
	focus_mode = Control.FOCUS_ALL
	_layout = VBoxContainer.new()
	_layout.name = "Phase21GameplayFlowLayout"
	_layout.add_theme_constant_override("separation", 8)
	add_child(_layout)
	_title_label = Label.new()
	_title_label.name = "GameplayFlowTitleLabel"
	_layout.add_child(_title_label)
	_authority_label = Label.new()
	_authority_label.name = "GameplayFlowAuthorityLabel"
	_layout.add_child(_authority_label)
	_flow_label = Label.new()
	_flow_label.name = "GameplayFlowStatusLabel"
	_layout.add_child(_flow_label)
	_risk_warning_label = Label.new()
	_risk_warning_label.name = "HighRiskWarningLabel"
	_layout.add_child(_risk_warning_label)
	_risk_confirm_button = Button.new()
	_risk_confirm_button.name = "HighRiskConfirmButton"
	_risk_confirm_button.custom_minimum_size = Vector2(96, 48)
	_layout.add_child(_risk_confirm_button)
	_risk_cancel_button = Button.new()
	_risk_cancel_button.name = "HighRiskCancelButton"
	_risk_cancel_button.custom_minimum_size = Vector2(96, 48)
	_layout.add_child(_risk_cancel_button)
	_nav_world_button = Button.new()
	_nav_world_button.name = "WorldNavButton"
	_nav_world_button.toggle_mode = true
	_nav_world_button.custom_minimum_size = Vector2(96, 48)
	_layout.add_child(_nav_world_button)
	_nav_combat_button = Button.new()
	_nav_combat_button.name = "CombatNavButton"
	_nav_combat_button.toggle_mode = true
	_nav_combat_button.custom_minimum_size = Vector2(96, 48)
	_layout.add_child(_nav_combat_button)
	_nav_progression_button = Button.new()
	_nav_progression_button.name = "ProgressionNavButton"
	_nav_progression_button.toggle_mode = true
	_nav_progression_button.custom_minimum_size = Vector2(96, 48)
	_layout.add_child(_nav_progression_button)
	_nav_settlement_button = Button.new()
	_nav_settlement_button.name = "SettlementNavButton"
	_nav_settlement_button.toggle_mode = true
	_nav_settlement_button.custom_minimum_size = Vector2(96, 48)
	_layout.add_child(_nav_settlement_button)
	_nav_variants_button = Button.new()
	_nav_variants_button.name = "VariantNavButton"
	_nav_variants_button.toggle_mode = true
	_nav_variants_button.custom_minimum_size = Vector2(96, 48)
	_layout.add_child(_nav_variants_button)
	_nav_creator_button = Button.new()
	_nav_creator_button.name = "CreatorNavButton"
	_nav_creator_button.toggle_mode = true
	_nav_creator_button.custom_minimum_size = Vector2(96, 48)
	_layout.add_child(_nav_creator_button)
	_nav_telemetry_button = Button.new()
	_nav_telemetry_button.name = "TelemetryNavButton"
	_nav_telemetry_button.toggle_mode = true
	_nav_telemetry_button.custom_minimum_size = Vector2(96, 48)
	_layout.add_child(_nav_telemetry_button)
	_world_section_label = Label.new()
	_world_section_label.name = "WorldSectionLabel"
	_layout.add_child(_world_section_label)
	_world_section_button = Button.new()
	_world_section_button.name = "WorldSectionActionButton"
	_world_section_button.custom_minimum_size = Vector2(96, 48)
	_layout.add_child(_world_section_button)
	_combat_section_label = Label.new()
	_combat_section_label.name = "CombatSectionLabel"
	_layout.add_child(_combat_section_label)
	_combat_section_button = Button.new()
	_combat_section_button.name = "CombatSectionActionButton"
	_combat_section_button.custom_minimum_size = Vector2(96, 48)
	_layout.add_child(_combat_section_button)
	_progression_section_label = Label.new()
	_progression_section_label.name = "ProgressionSectionLabel"
	_layout.add_child(_progression_section_label)
	_progression_section_button = Button.new()
	_progression_section_button.name = "ProgressionSectionActionButton"
	_progression_section_button.custom_minimum_size = Vector2(96, 48)
	_layout.add_child(_progression_section_button)
	_settlement_section_label = Label.new()
	_settlement_section_label.name = "SettlementSectionLabel"
	_layout.add_child(_settlement_section_label)
	_settlement_section_button = Button.new()
	_settlement_section_button.name = "SettlementSectionActionButton"
	_settlement_section_button.custom_minimum_size = Vector2(96, 48)
	_layout.add_child(_settlement_section_button)
	_variants_section_label = Label.new()
	_variants_section_label.name = "VariantsSectionLabel"
	_layout.add_child(_variants_section_label)
	_variants_section_button = Button.new()
	_variants_section_button.name = "VariantsSectionActionButton"
	_variants_section_button.custom_minimum_size = Vector2(96, 48)
	_layout.add_child(_variants_section_button)
	_creator_section_label = Label.new()
	_creator_section_label.name = "CreatorSectionLabel"
	_layout.add_child(_creator_section_label)
	_creator_section_button = Button.new()
	_creator_section_button.name = "CreatorSectionActionButton"
	_creator_section_button.custom_minimum_size = Vector2(96, 48)
	_layout.add_child(_creator_section_button)
	_telemetry_section_label = Label.new()
	_telemetry_section_label.name = "TelemetrySectionLabel"
	_layout.add_child(_telemetry_section_label)
	_telemetry_section_button = Button.new()
	_telemetry_section_button.name = "TelemetrySectionActionButton"
	_telemetry_section_button.custom_minimum_size = Vector2(96, 48)
	_layout.add_child(_telemetry_section_button)
	_transport_status_label = Label.new()
	_transport_status_label.name = "TransportStatusLabel"
	_layout.add_child(_transport_status_label)
	_transport_review_button = Button.new()
	_transport_review_button.name = "TransportReviewButton"
	_transport_review_button.custom_minimum_size = Vector2(160, 48)
	_layout.add_child(_transport_review_button)
	combat_view = CombatView.new()
	combat_view.name = "IntegratedCombatView"
	_layout.add_child(combat_view)
	progression_view = ProgressionView.new()
	progression_view.name = "IntegratedProgressionView"
	_layout.add_child(progression_view)
	world_view = WorldMapView.new()
	world_view.name = "IntegratedWorldMapView"
	_layout.add_child(world_view)
	creator_view = CreatorProposalView.new()
	creator_view.name = "IntegratedCreatorProposalView"
	_layout.add_child(creator_view)
	origin_production_view = Phase21OriginProductionView.new()
	origin_production_view.name = "Phase21OriginProductionView"
	_layout.add_child(origin_production_view)
	_apply_production_scene_manifest_to_controls(_load_production_scene_manifest())
	_connect_production_control_actions()

func _redraw() -> void:
	if not is_instance_valid(_layout):
		return
	_title_label.text = _localized("phase21.gameplay_flow.title")
	_authority_label.text = "%s | CLIENT_RUNTIME_FLOW_PREVIEW_NOT_CANONICAL" % _localized("phase21.gameplay_flow.authority")
	_flow_label.text = "%s: %s" % [_localized("phase21.gameplay_flow.status"), last_flow_summary.get("flow_hash", "pending")]
	_nav_world_button.text = _localized("phase21.gameplay_flow.nav.world")
	_nav_combat_button.text = _localized("phase21.gameplay_flow.nav.combat")
	_nav_progression_button.text = _localized("phase21.gameplay_flow.nav.progression")
	_nav_settlement_button.text = _localized("phase21.gameplay_flow.nav.settlement")
	_nav_variants_button.text = _localized("phase21.gameplay_flow.nav.variants")
	_nav_creator_button.text = _localized("phase21.gameplay_flow.nav.creator")
	_nav_telemetry_button.text = _localized("phase21.gameplay_flow.nav.telemetry")
	_redraw_section_panels()
	_redraw_high_risk_confirmation(last_flow_summary.get("high_risk_confirmation", {}))
	_redraw_transport_status(last_flow_summary.get("transport_status", {}))
	_sync_production_control_state()

func _redraw_section_panels() -> void:
	if not is_instance_valid(_world_section_label):
		return
	var scene_state: Dictionary = last_flow_summary.get("production_scene_state", {})
	var sections: Dictionary = {}
	for section in scene_state.get("sections", []):
		sections[str(section.get("section_id", ""))] = section
	_world_section_label.text = _section_text(sections.get("world", {}), "phase21.gameplay_flow.section.world")
	_world_section_button.text = _localized("phase21.gameplay_flow.action.enter_zone")
	_combat_section_label.text = _section_text(sections.get("combat", {}), "phase21.gameplay_flow.section.combat")
	_combat_section_button.text = _localized("phase21.gameplay_flow.action.resolve_attack")
	_progression_section_label.text = _section_text(sections.get("progression", {}), "phase21.gameplay_flow.section.progression")
	_progression_section_button.text = _localized("phase21.gameplay_flow.action.preview_progression")
	_settlement_section_label.text = _section_text(sections.get("settlement", {}), "phase21.gameplay_flow.section.settlement")
	_settlement_section_button.text = _localized("phase21.gameplay_flow.action.package_settlement_candidate")
	_variants_section_label.text = _section_text(sections.get("variants", {}), "phase21.gameplay_flow.section.variants")
	_variants_section_button.text = _localized("phase21.gameplay_flow.action.review_settlement_variants")
	_creator_section_label.text = _section_text(sections.get("creator", {}), "phase21.gameplay_flow.section.creator")
	_creator_section_button.text = _localized("phase21.gameplay_flow.action.review_creator_pipeline")
	_telemetry_section_label.text = _section_text(sections.get("telemetry", {}), "phase21.gameplay_flow.section.telemetry")
	_telemetry_section_button.text = _localized("phase21.gameplay_flow.action.review_telemetry_admin")

func _section_text(section: Dictionary, fallback_key: String) -> String:
	if section.is_empty():
		return "%s: pending" % _localized(fallback_key)
	return "%s: %s" % [_localized(str(section.get("title_key", fallback_key))), section.get("section_hash", "pending")]

func _redraw_high_risk_confirmation(report: Dictionary) -> void:
	if not is_instance_valid(_risk_warning_label):
		return
	var session_key := "phase21.high_risk." + str(report.get("session_type", "pending"))
	_risk_warning_label.text = "%s: %s (%d missing)" % [
		_localized("phase21.gameplay_flow.high_risk_warning"),
		_localized(session_key),
		report.get("missing_confirmations", []).size()
	]
	_risk_confirm_button.text = _localized("phase21.gameplay_flow.confirm_high_risk")
	_risk_confirm_button.disabled = not bool(report.get("requires_confirmation", false))
	_risk_cancel_button.text = _localized("phase21.gameplay_flow.cancel_high_risk")
	_risk_cancel_button.disabled = false

func _redraw_transport_status(report: Dictionary) -> void:
	if not is_instance_valid(_transport_status_label):
		return
	_transport_status_label.text = "%s: %d cases | %d dropped | max %dms | quarantine %d" % [
		_localized("phase21.gameplay_flow.transport.status"),
		int(report.get("case_count", 0)),
		int(report.get("total_dropped_packets", 0)),
		int(report.get("max_latency_budget_ms", 0)),
		int(report.get("quarantine_case_count", 0))
	]
	_transport_review_button.text = _localized("phase21.gameplay_flow.transport.review")
	_transport_review_button.disabled = false

func _base_localization_keys() -> Array[String]:
	return [
		"phase21.gameplay_flow.title",
		"phase21.gameplay_flow.authority",
		"phase21.gameplay_flow.status",
		"phase21.gameplay_flow.high_risk_warning",
		"phase21.gameplay_flow.confirm_high_risk",
		"phase21.gameplay_flow.cancel_high_risk",
		"phase21.gameplay_flow.nav.world",
		"phase21.gameplay_flow.nav.combat",
		"phase21.gameplay_flow.nav.progression",
		"phase21.gameplay_flow.nav.settlement",
		"phase21.gameplay_flow.nav.variants",
		"phase21.gameplay_flow.nav.creator",
		"phase21.gameplay_flow.nav.telemetry",
		"phase21.gameplay_flow.section.world",
		"phase21.gameplay_flow.section.combat",
		"phase21.gameplay_flow.section.progression",
		"phase21.gameplay_flow.section.settlement",
		"phase21.gameplay_flow.section.variants",
		"phase21.gameplay_flow.section.creator",
		"phase21.gameplay_flow.section.telemetry",
		"phase21.gameplay_flow.transport.status",
		"phase21.gameplay_flow.transport.review",
		"phase21.gameplay_flow.action.enter_zone",
		"phase21.gameplay_flow.action.resolve_attack",
		"phase21.gameplay_flow.action.preview_progression",
		"phase21.gameplay_flow.action.package_settlement_candidate",
		"phase21.gameplay_flow.action.review_settlement_variants",
		"phase21.gameplay_flow.action.review_creator_pipeline",
		"phase21.gameplay_flow.action.review_telemetry_admin"
	]

func _localized(key: String) -> String:
	return str(LOCALIZATION_CATALOG.get(key, key))

func _load_transport_simulation_matrix() -> Dictionary:
	var matrix_path := ProjectSettings.globalize_path("res://").path_join("../../..").path_join(TRANSPORT_SIMULATION_MATRIX_REPO_PATH).simplify_path()
	var matrix_text := FileAccess.get_file_as_string(matrix_path)
	if matrix_text == "":
		return {}
	var parsed = JSON.parse_string(matrix_text)
	if typeof(parsed) != TYPE_DICTIONARY:
		return {}
	return parsed

func _load_phase18_admin_dashboard_fixture() -> Dictionary:
	var fixture_path := ProjectSettings.globalize_path("res://").path_join("../../..").path_join(PHASE18_ADMIN_DASHBOARD_REPO_PATH).simplify_path()
	var fixture_text := FileAccess.get_file_as_string(fixture_path)
	if fixture_text == "":
		return {}
	var parsed = JSON.parse_string(fixture_text)
	if typeof(parsed) != TYPE_DICTIONARY:
		return {}
	return parsed

func _load_phase18_privacy_request_fixture() -> Dictionary:
	var fixture_path := ProjectSettings.globalize_path("res://").path_join("../../..").path_join(PHASE18_PRIVACY_REQUEST_REPO_PATH).simplify_path()
	var fixture_text := FileAccess.get_file_as_string(fixture_path)
	if fixture_text == "":
		return {}
	var parsed = JSON.parse_string(fixture_text)
	if typeof(parsed) != TYPE_DICTIONARY:
		return {}
	return parsed

func _load_phase18_retention_job_fixture() -> Dictionary:
	var fixture_path := ProjectSettings.globalize_path("res://").path_join("../../..").path_join(PHASE18_RETENTION_JOB_REPO_PATH).simplify_path()
	var fixture_text := FileAccess.get_file_as_string(fixture_path)
	if fixture_text == "":
		return {}
	var parsed = JSON.parse_string(fixture_text)
	if typeof(parsed) != TYPE_DICTIONARY:
		return {}
	return parsed

func telemetry_admin_dashboard_snapshot() -> Dictionary:
	var fixture: Dictionary = _load_phase18_admin_dashboard_fixture()
	if fixture.is_empty():
		return {
			"schema_version": "phase18.telemetry.admin_dashboard_view.v1",
			"authority": "non_canonical_telemetry_admin_dashboard",
			"status": "blocked",
			"generated_at_unix": 0,
			"filter": {},
			"checks": [],
			"blockers": ["admin_dashboard_fixture_missing"],
			"visible_groups": [],
			"visible_group_count": 0,
			"hidden_group_count": 0,
			"symbol_coverage": {"ready": false, "uploaded_artifact_count": 0, "missing_versions": []},
			"privacy_request_queue": {"ready_count": 0, "blocked_count": 0, "completed_count": 0},
			"raw_messages_visible": false,
			"attachment_metadata_visible": false,
			"canonical_authority": false,
			"settlement_authority": false,
			"production_telemetry_authority": false,
			"dashboard_hash": _hash({"status": "blocked", "blockers": ["admin_dashboard_fixture_missing"]})
		}
	var access_policy: Dictionary = fixture.get("accessPolicy", {})
	var filter: Dictionary = fixture.get("filter", {})
	var checks: Array[String] = []
	var blockers: Array[String] = []
	if str(access_policy.get("viewerRole", "")) == "public":
		blockers.append("admin_dashboard_public_role_forbidden")
	else:
		checks.append("admin_dashboard_role_restricted")
	if bool(access_policy.get("allowRawMessages", false)):
		blockers.append("admin_dashboard_raw_messages_forbidden")
	else:
		checks.append("admin_dashboard_raw_messages_hidden")
	if not Array(access_policy.get("allowedClassifications", [])).is_empty():
		checks.append("admin_dashboard_classification_scope_present")
	else:
		blockers.append("admin_dashboard_classification_scope_missing")
	if not Array(fixture.get("accessLog", [])).is_empty():
		checks.append("admin_dashboard_access_logged")
	else:
		blockers.append("admin_dashboard_access_log_missing")
	var visible_groups: Array[Dictionary] = []
	for group_variant in fixture.get("groupedCrashes", []):
		var group: Dictionary = group_variant
		var allowed_classifications: Array = access_policy.get("allowedClassifications", [])
		if not allowed_classifications.has(group.get("classification", "")):
			continue
		if filter.has("classification") and str(filter.get("classification", "")) != "" and group.get("classification", "") != filter.get("classification", ""):
			continue
		if filter.has("severity") and str(filter.get("severity", "")) != "" and group.get("severity", "") != filter.get("severity", ""):
			continue
		if filter.has("appVersion") and str(filter.get("appVersion", "")) != "":
			var versions: Array = group.get("affectedVersions", [])
			if not versions.has(filter.get("appVersion", "")):
				continue
		if filter.has("sinceUnix") and int(group.get("lastSeenUnix", 0)) < int(filter.get("sinceUnix", 0)):
			continue
		visible_groups.append(group)
	visible_groups.sort_custom(func(a: Dictionary, b: Dictionary) -> bool:
		if int(a.get("count", 0)) == int(b.get("count", 0)):
			return int(a.get("lastSeenUnix", 0)) > int(b.get("lastSeenUnix", 0))
		return int(a.get("count", 0)) > int(b.get("count", 0))
	)
	if not visible_groups.is_empty():
		checks.append("admin_dashboard_groups_filtered")
	var hidden_group_count: int = max(0, Array(fixture.get("groupedCrashes", [])).size() - visible_groups.size())
	var uploaded_versions: Dictionary = {}
	var invalid_uploaded_symbol_hash_count := 0
	for artifact_variant in fixture.get("symbolArtifacts", []):
		var artifact: Dictionary = artifact_variant
		if not bool(artifact.get("uploaded", false)):
			continue
		if _is_strict_sha256(str(artifact.get("artifactHash", ""))):
			uploaded_versions[str(artifact.get("appVersion", ""))] = true
		else:
			invalid_uploaded_symbol_hash_count += 1
	var required_versions: Dictionary = {}
	for group in visible_groups:
		for version in group.get("affectedVersions", []):
			required_versions[str(version)] = true
	var missing_versions: Array[String] = []
	for version in required_versions.keys():
		if not uploaded_versions.has(version):
			missing_versions.append(str(version))
	missing_versions.sort()
	var symbol_coverage := {
		"ready": missing_versions.is_empty() and invalid_uploaded_symbol_hash_count == 0,
		"uploaded_artifact_count": uploaded_versions.size(),
		"missing_versions": missing_versions,
		"invalid_uploaded_symbol_hash_count": invalid_uploaded_symbol_hash_count
	}
	if invalid_uploaded_symbol_hash_count == 0:
		checks.append("admin_dashboard_symbol_artifact_hashes_strict")
	else:
		blockers.append("admin_dashboard_symbol_artifact_hash_invalid")
	if symbol_coverage.get("ready", false) and invalid_uploaded_symbol_hash_count == 0:
		checks.append("admin_dashboard_symbol_artifacts_ready")
	else:
		for version in missing_versions:
			blockers.append("admin_dashboard_symbol_artifact_missing:%s" % version)
	var privacy_queue := {
		"ready_count": 0,
		"blocked_count": 0,
		"completed_count": 0
	}
	for request_variant in fixture.get("privacyRequests", []):
		var request: Dictionary = request_variant
		match str(request.get("status", "")):
			"ready_for_processing":
				privacy_queue["ready_count"] += 1
			"blocked":
				privacy_queue["blocked_count"] += 1
			"completed":
				privacy_queue["completed_count"] += 1
	if bool(access_policy.get("allowPrivacyRequestActions", false)):
		checks.append("admin_dashboard_privacy_actions_role_gated")
	if int(privacy_queue.get("blocked_count", 0)) > 0:
		blockers.append("admin_dashboard_privacy_request_blocked")
	if int(privacy_queue.get("ready_count", 0)) + int(privacy_queue.get("completed_count", 0)) > 0:
		checks.append("admin_dashboard_privacy_queue_visible")
	var dashboard := {
		"schema_version": "phase18.telemetry.admin_dashboard_view.v1",
		"authority": "non_canonical_telemetry_admin_dashboard",
		"status": "ready_for_local_admin_review" if blockers.is_empty() else "blocked",
		"generated_at_unix": int(fixture.get("generatedAtUnix", 0)),
		"filter": filter,
		"checks": checks,
		"blockers": blockers,
		"visible_groups": visible_groups,
		"visible_group_count": visible_groups.size(),
		"hidden_group_count": hidden_group_count,
		"symbol_coverage": symbol_coverage,
		"privacy_request_queue": privacy_queue,
		"raw_messages_visible": false,
		"attachment_metadata_visible": bool(access_policy.get("allowAttachmentMetadata", false)),
		"canonical_authority": false,
		"settlement_authority": false,
		"production_telemetry_authority": false
	}
	dashboard["dashboard_hash"] = _hash(dashboard)
	return dashboard

func telemetry_operations_portal_snapshot() -> Dictionary:
	var privacy_fixture: Dictionary = _load_phase18_privacy_request_fixture()
	var retention_fixture: Dictionary = _load_phase18_retention_job_fixture()
	if privacy_fixture.is_empty() or retention_fixture.is_empty():
		var blockers: Array[String] = []
		if privacy_fixture.is_empty():
			blockers.append("privacy_request_fixture_missing")
		if retention_fixture.is_empty():
			blockers.append("retention_job_fixture_missing")
		var missing_report := {
			"schema_version": "phase21.telemetry_operations_portal.v1",
			"authority": "CLIENT_TELEMETRY_OPERATIONS_PORTAL_NOT_CANONICAL",
			"canonical_authority": false,
			"settlement_authority": false,
			"production_telemetry_authority": false,
			"status": "blocked",
			"checks": [],
			"blockers": blockers,
			"external_requirements": [
				"deployed_telemetry_store",
				"live_privacy_export_or_deletion_execution",
				"live_retention_job_execution_log",
				"production_privacy_legal_security_approval"
			]
		}
		missing_report["telemetry_operations_hash"] = _hash(missing_report)
		return missing_report
	var checks: Array[String] = []
	var blockers: Array[String] = []
	var warnings: Array[String] = []
	var privacy_policy: Dictionary = privacy_fixture.get("policy", {})
	var privacy_request: Dictionary = privacy_fixture.get("privacyRequest", {})
	var privacy_operations: Dictionary = privacy_fixture.get("operations", {})
	if privacy_fixture.get("schemaVersion", "") == "phase18.privacy_request_input.v1":
		checks.append("privacy_request_fixture_schema_valid")
	else:
		blockers.append("privacy_request_fixture_schema_invalid")
	if privacy_fixture.get("authority", "") == "LOCAL_PRIVACY_REQUEST_FIXTURE_NOT_PRODUCTION_OPERATION":
		checks.append("privacy_request_fixture_authority_non_canonical")
	else:
		blockers.append("privacy_request_fixture_authority_invalid")
	if privacy_policy.get("performsLiveDeletion", false) == false:
		checks.append("privacy_request_live_deletion_disabled")
	else:
		blockers.append("privacy_request_policy_allows_live_deletion")
	if privacy_policy.get("performsLiveExport", false) == false:
		checks.append("privacy_request_live_export_disabled")
	else:
		blockers.append("privacy_request_policy_allows_live_export")
	if privacy_operations.get("deletionExportProcessDocumented", false) == true:
		checks.append("privacy_request_process_documented")
	else:
		blockers.append("privacy_request_process_not_documented")
	var subject_hash := str(privacy_request.get("subjectHash", ""))
	var request_type := str(privacy_request.get("requestType", ""))
	var matched_reports: Array[Dictionary] = []
	var retained_report_ids: Array[String] = []
	for report_variant in privacy_fixture.get("reports", []):
		var report: Dictionary = report_variant
		if str(report.get("submitterHash", "")) == subject_hash:
			matched_reports.append(report)
		else:
			retained_report_ids.append(str(report.get("reportId", "")))
	if matched_reports.is_empty():
		blockers.append("privacy_request_subject_reports_missing")
	else:
		checks.append("privacy_request_subject_reports_bound")
	var export_entry_count := matched_reports.size() if request_type == "export" else 0
	var deletion_tombstone_count := matched_reports.size() if request_type == "deletion" else 0
	if request_type == "export" and export_entry_count > 0:
		checks.append("privacy_export_entries_built")
	elif request_type == "deletion" and deletion_tombstone_count > 0:
		checks.append("privacy_deletion_tombstones_built")
	else:
		blockers.append("privacy_request_operation_type_invalid")

	var retention_policy: Dictionary = retention_fixture.get("policy", {})
	var retention_operations: Dictionary = retention_fixture.get("operations", {})
	if retention_fixture.get("schemaVersion", "") == "phase18.retention_job_fixture.v1":
		checks.append("retention_fixture_schema_valid")
	else:
		blockers.append("retention_fixture_schema_invalid")
	if retention_fixture.get("authority", "") == "LOCAL_TELEMETRY_RETENTION_JOB_FIXTURE_NOT_PRODUCTION_EXECUTION":
		checks.append("retention_fixture_authority_non_canonical")
	else:
		blockers.append("retention_fixture_authority_invalid")
	if retention_policy.get("performsProductionDeletion", false) == false:
		checks.append("retention_production_deletion_disabled")
	else:
		blockers.append("retention_policy_allows_production_deletion")
	if retention_policy.get("performsLiveStorageMutation", false) == false:
		checks.append("retention_live_storage_mutation_disabled")
	else:
		blockers.append("retention_policy_allows_live_storage_mutation")
	if retention_operations.get("retentionJobConfigured", false) == true:
		checks.append("retention_job_configured")
	else:
		blockers.append("retention_job_not_configured")
	var raw_purge_ids: Array[String] = []
	for report_id_variant in retention_fixture.get("expectedRawPurgeReportIds", []):
		raw_purge_ids.append(str(report_id_variant))
	var expired_group_keys: Array[String] = []
	for group_key_variant in retention_fixture.get("expectedExpiredGroupKeys", []):
		expired_group_keys.append(str(group_key_variant))
	if not raw_purge_ids.is_empty():
		checks.append("retention_raw_purge_candidates_built")
	else:
		blockers.append("retention_raw_purge_candidates_missing")
	if not expired_group_keys.is_empty():
		checks.append("retention_group_expiration_candidates_built")
	else:
		blockers.append("retention_group_expiration_candidates_missing")
	warnings.append("telemetry_operations_portal_is_local_only")
	warnings.append("production_telemetry_store_and_identity_providers_remain_external")
	var portal := {
		"schema_version": "phase21.telemetry_operations_portal.v1",
		"authority": "CLIENT_TELEMETRY_OPERATIONS_PORTAL_NOT_CANONICAL",
		"canonical_authority": false,
		"settlement_authority": false,
		"production_telemetry_authority": false,
		"status": "ready_for_local_telemetry_ops_review" if blockers.is_empty() else "blocked",
		"privacy_request_id": privacy_request.get("requestId", ""),
		"request_type": request_type,
		"subject_hash": subject_hash,
		"matched_report_count": matched_reports.size(),
		"retained_report_count": retained_report_ids.size(),
		"export_entry_count": export_entry_count,
		"deletion_tombstone_count": deletion_tombstone_count,
		"retention_raw_purge_candidate_count": raw_purge_ids.size(),
		"retention_group_expired_count": expired_group_keys.size(),
		"retention_tombstone_count": raw_purge_ids.size(),
		"live_deletion_allowed": false,
		"live_export_allowed": false,
		"retention_job_configured": bool(retention_operations.get("retentionJobConfigured", false)),
		"privacy_request_documented": bool(privacy_operations.get("deletionExportProcessDocumented", false)),
		"checks": checks,
		"blockers": blockers,
		"warnings": warnings,
		"external_requirements": [
			"deployed_telemetry_store",
			"production_identity_and_role_provider",
			"live_retention_job_execution_log",
			"live_privacy_export_or_deletion_transaction_log",
			"production_privacy_legal_security_approval"
		]
	}
	portal["telemetry_operations_hash"] = _hash(portal)
	return portal

func _load_production_scene_manifest() -> Dictionary:
	var manifest_text := FileAccess.get_file_as_string(PRODUCTION_SCENE_MANIFEST_PATH)
	if manifest_text == "":
		return {}
	var parsed = JSON.parse_string(manifest_text)
	if typeof(parsed) != TYPE_DICTIONARY:
		return {}
	return parsed

func _apply_production_scene_manifest_to_controls(manifest: Dictionary) -> void:
	if manifest.is_empty():
		return
	var style_tokens: Dictionary = manifest.get("style_tokens", {})
	var accessibility: Dictionary = manifest.get("accessibility", {})
	var text_color: Color = _manifest_color(style_tokens, "text_color", "#d8e5df")
	var accent_color: Color = _manifest_color(style_tokens, "accent_color", "#d4c16a")
	var danger_color: Color = _manifest_color(style_tokens, "danger_color", "#d46a4c")
	var success_color: Color = _manifest_color(style_tokens, "success_color", "#3f6f62")
	var min_touch: int = max(44, int(accessibility.get("minimum_touch_target_px", 44)))
	self_modulate = _manifest_color(style_tokens, "background_color", "#16211f")
	for control in _all_phase21_scene_controls():
		if not is_instance_valid(control):
			continue
		control.set_meta("phase21_theme_family", style_tokens.get("theme_family", ""))
		control.set_meta("phase21_manifest_id", manifest.get("manifest_id", ""))
		if control is Label:
			control.add_theme_color_override("font_color", text_color)
			if control == _authority_label or control == _risk_warning_label:
				control.add_theme_color_override("font_color", danger_color)
		if control is Button:
			control.focus_mode = Control.FOCUS_ALL
			control.custom_minimum_size = Vector2(max(control.custom_minimum_size.x, min_touch), max(control.custom_minimum_size.y, min_touch))
			control.add_theme_color_override("font_color", text_color)
			control.add_theme_color_override("font_focus_color", accent_color)
			control.add_theme_color_override("font_hover_color", accent_color)
			control.add_theme_color_override("font_pressed_color", success_color)
			control.add_theme_color_override("font_disabled_color", danger_color)
	_last_applied_manifest_id = str(manifest.get("manifest_id", ""))
	_apply_production_focus_chain()

func _production_scene_application_snapshot(manifest: Dictionary) -> Dictionary:
	_build_ui()
	var focus_chain := _focus_control_names()
	var applied_controls: Array[String] = []
	var all_focusable := true
	var focus_links: Dictionary = _production_focus_link_report()
	for control in _all_phase21_scene_controls():
		if not is_instance_valid(control):
			continue
		if str(control.get_meta("phase21_manifest_id", "")) == str(manifest.get("manifest_id", "")):
			applied_controls.append(str(control.name))
	for control in _focus_controls():
		all_focusable = all_focusable and is_instance_valid(control) and control.focus_mode == Control.FOCUS_ALL
	return {
		"schema_version": "phase21.production_scene_manifest_application.v1",
		"authority": "CLIENT_SCENE_MANIFEST_APPLICATION_NOT_CANONICAL",
		"canonical_authority": false,
		"settlement_authority": false,
		"manifest_id": manifest.get("manifest_id", ""),
		"theme_family": manifest.get("style_tokens", {}).get("theme_family", ""),
		"last_applied_manifest_id": _last_applied_manifest_id,
		"applied_theme_control_count": applied_controls.size(),
		"applied_control_names": applied_controls,
		"theme_applied_to_controls": not manifest.is_empty() and applied_controls.size() == _all_phase21_scene_controls().size(),
		"focus_chain": focus_chain,
		"focus_chain_ok": all_focusable and focus_chain.size() == _focus_controls().size() and focus_links.get("all_links_ok", false),
		"focus_links": focus_links,
		"reduced_motion_default": manifest.get("style_tokens", {}).get("reduced_motion_default") == true,
		"application_hash": _hash({
			"manifest_id": manifest.get("manifest_id", ""),
			"style_tokens": manifest.get("style_tokens", {}),
			"applied_controls": applied_controls,
			"focus_chain": focus_chain,
			"focus_links": focus_links
		})
	}

func _production_focus_link_report() -> Dictionary:
	_build_ui()
	var controls := _focus_controls()
	var expected_order := _focus_control_names()
	var links: Array[Dictionary] = []
	var all_links_ok := true
	var failed_links: Array[String] = []
	for index in range(controls.size()):
		var control := controls[index]
		if not is_instance_valid(control):
			all_links_ok = false
			failed_links.append("invalid_control_at_index:" + str(index))
			continue
		var previous := controls[(index - 1 + controls.size()) % controls.size()]
		var next := controls[(index + 1) % controls.size()]
		var expected_previous := str(previous.name) if is_instance_valid(previous) else ""
		var expected_next := str(next.name) if is_instance_valid(next) else ""
		var actual_previous := _focus_path_target_name(control, control.focus_previous)
		var actual_next := _focus_path_target_name(control, control.focus_next)
		var actual_top := _focus_path_target_name(control, control.focus_neighbor_top)
		var actual_bottom := _focus_path_target_name(control, control.focus_neighbor_bottom)
		var link_ok := actual_previous == expected_previous and actual_next == expected_next and actual_top == expected_previous and actual_bottom == expected_next
		if not link_ok:
			all_links_ok = false
			failed_links.append(str(control.name))
		links.append({
			"control_name": str(control.name),
			"expected_previous": expected_previous,
			"expected_next": expected_next,
			"actual_previous": actual_previous,
			"actual_next": actual_next,
			"actual_top": actual_top,
			"actual_bottom": actual_bottom,
			"ok": link_ok
		})
	return {
		"schema_version": "phase21.production_focus_link_report.v1",
		"authority": "CLIENT_FOCUS_LINK_CHECK_NOT_CANONICAL",
		"focus_order": expected_order,
		"link_count": links.size(),
		"links": links,
		"failed_links": failed_links,
		"all_links_ok": all_links_ok,
		"focus_link_hash": _hash(links)
	}

func _focus_path_target_name(control: Control, path: NodePath) -> String:
	if not is_instance_valid(control) or path.is_empty():
		return ""
	var target := control.get_node_or_null(path)
	if target == null:
		return ""
	return str(target.name)

func _manifest_color(style_tokens: Dictionary, key: String, fallback: String) -> Color:
	var raw := str(style_tokens.get(key, fallback))
	if raw.begins_with("#") and raw.length() == 7:
		return Color.html(raw)
	return Color.html(fallback)

func _all_phase21_scene_controls() -> Array[Control]:
	return [
		_title_label,
		_authority_label,
		_flow_label,
		_risk_warning_label,
		_risk_confirm_button,
		_risk_cancel_button,
		_nav_world_button,
		_nav_combat_button,
		_nav_progression_button,
		_nav_settlement_button,
		_nav_variants_button,
		_nav_creator_button,
		_nav_telemetry_button,
		_world_section_label,
		_world_section_button,
		_combat_section_label,
		_combat_section_button,
		_progression_section_label,
		_progression_section_button,
		_settlement_section_label,
		_settlement_section_button,
		_variants_section_label,
		_variants_section_button,
		_creator_section_label,
		_creator_section_button,
		_telemetry_section_label,
		_telemetry_section_button,
		_transport_status_label,
		_transport_review_button
	]

func _focus_controls() -> Array[Control]:
	return [
		_nav_world_button,
		_nav_combat_button,
		_nav_progression_button,
		_nav_settlement_button,
		_nav_variants_button,
		_nav_creator_button,
		_nav_telemetry_button,
		_risk_confirm_button,
		_risk_cancel_button,
		_world_section_button,
		_combat_section_button,
		_progression_section_button,
		_settlement_section_button,
		_variants_section_button,
		_creator_section_button,
		_telemetry_section_button,
		_transport_review_button
	]

func _focus_control_names() -> Array[String]:
	var names: Array[String] = []
	for control in _focus_controls():
		if is_instance_valid(control):
			names.append(str(control.name))
	return names

func _apply_production_focus_chain() -> void:
	var controls := _focus_controls()
	for index in range(controls.size()):
		var control := controls[index]
		if not is_instance_valid(control):
			continue
		var previous := controls[(index - 1 + controls.size()) % controls.size()]
		var next := controls[(index + 1) % controls.size()]
		control.focus_previous = NodePath("../" + str(previous.name))
		control.focus_next = NodePath("../" + str(next.name))
		control.focus_neighbor_top = NodePath("../" + str(previous.name))
		control.focus_neighbor_bottom = NodePath("../" + str(next.name))

func _connect_production_control_actions() -> void:
	for section_id in _production_route_order():
		_connect_pressed(_navigation_button_for_section(section_id), Callable(self, "_on_navigation_button_pressed").bind(section_id))
		_connect_pressed(_section_action_button_for_section(section_id), Callable(self, "_on_section_action_button_pressed").bind(section_id))
	_connect_pressed(_risk_confirm_button, Callable(self, "_on_high_risk_confirm_button_pressed"))
	_connect_pressed(_risk_cancel_button, Callable(self, "_on_high_risk_cancel_button_pressed"))
	_connect_pressed(_transport_review_button, Callable(self, "_on_transport_review_button_pressed"))

func _sync_production_control_state() -> void:
	for section_id in _production_route_order():
		var nav_button := _navigation_button_for_section(section_id)
		if is_instance_valid(nav_button):
			nav_button.disabled = false
			nav_button.toggle_mode = true
			nav_button.button_pressed = section_id == active_production_section
			nav_button.tooltip_text = "Preview %s section; client cannot mutate canon or settle." % section_id
		var action_button := _section_action_button_for_section(section_id)
		if is_instance_valid(action_button):
			action_button.disabled = false
			action_button.tooltip_text = "Package %s evidence for validator/indexer review; no canonical client effect." % section_id
	if is_instance_valid(_risk_confirm_button):
		_risk_confirm_button.tooltip_text = "Confirm displayed high-risk warnings for local entry preview only."
	if is_instance_valid(_risk_cancel_button):
		_risk_cancel_button.tooltip_text = "Cancel high-risk entry preview without settlement or canon changes."
	if is_instance_valid(_transport_review_button):
		_transport_review_button.disabled = false
		_transport_review_button.tooltip_text = "Package local transport simulation evidence for validator replay review; no deployed relay or settlement authority."

func _connect_pressed(button: Button, callback: Callable) -> void:
	if not is_instance_valid(button):
		return
	if not button.pressed.is_connected(callback):
		button.pressed.connect(callback)

func _on_navigation_button_pressed(section_id: String) -> void:
	navigate_to_production_section(section_id)

func _on_section_action_button_pressed(section_id: String) -> void:
	trigger_production_section_action(section_id)

func _on_high_risk_confirm_button_pressed() -> void:
	var current: Dictionary = last_flow_summary.get("high_risk_confirmation", {})
	var session_type := str(current.get("session_type", "lootable_arena"))
	var required_confirmations: Array = current.get("required_confirmations", [])
	if required_confirmations.is_empty():
		required_confirmations = _risk_gate_required_warnings(session_type)
	var confirmed: Dictionary = build_high_risk_confirmation_flow(session_type, required_confirmations)
	last_flow_summary["high_risk_confirmation"] = confirmed
	var event := {
		"event": "high_risk_confirm",
		"session_type": session_type,
		"accepted": confirmed.get("entry_allowed_after_confirmation") == true,
		"client_can_apply_canonical_result": false,
		"canonical_authority": false,
		"settlement_authority": false
	}
	event["event_hash"] = _hash(event)
	production_action_log.append(event)

func _on_high_risk_cancel_button_pressed() -> void:
	var current: Dictionary = last_flow_summary.get("high_risk_confirmation", {})
	var event := {
		"event": "high_risk_cancel",
		"session_type": str(current.get("session_type", "lootable_arena")),
		"accepted": true,
		"entry_allowed": false,
		"client_can_apply_canonical_result": false,
		"canonical_authority": false,
		"settlement_authority": false
	}
	event["event_hash"] = _hash(event)
	production_action_log.append(event)

func _on_transport_review_button_pressed() -> void:
	var transport_status: Dictionary = last_flow_summary.get("transport_status", {})
	if transport_status.is_empty():
		transport_status = build_transport_status_snapshot()
		last_flow_summary["transport_status"] = transport_status
	var event := {
		"event": "transport_review",
		"accepted": transport_status.get("all_capabilities_present") == true and transport_status.get("all_cases_non_canonical") == true,
		"case_count": transport_status.get("case_count", 0),
		"transport_status_hash": transport_status.get("transport_status_hash", ""),
		"requires_validator_replay": true,
		"deployed_relay_required_for_production": true,
		"client_can_settle": false,
		"canonical_authority": false,
		"settlement_authority": false
	}
	event["event_hash"] = _hash(event)
	production_action_log.append(event)

func _navigation_button_for_section(section_id: String) -> Button:
	match section_id:
		"world": return _nav_world_button
		"combat": return _nav_combat_button
		"progression": return _nav_progression_button
		"settlement": return _nav_settlement_button
		"variants": return _nav_variants_button
		"creator": return _nav_creator_button
		"telemetry": return _nav_telemetry_button
		_: return null

func _section_action_button_for_section(section_id: String) -> Button:
	match section_id:
		"world": return _world_section_button
		"combat": return _combat_section_button
		"progression": return _progression_section_button
		"settlement": return _settlement_section_button
		"variants": return _variants_section_button
		"creator": return _creator_section_button
		"telemetry": return _telemetry_section_button
		_: return null

func _hash(value: Variant) -> String:
	return _hasher.stable_hash(value)
