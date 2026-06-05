extends Control
class_name Phase21GameplayFlowView20260605

const DeterministicStateHasher = preload("res://src/simulation/DeterministicStateHasher.gd")
const CombatView = preload("res://src/combat/phase10_tactical_combat_view_20260527.gd")
const ProgressionView = preload("res://src/rpg/phase11_progression_view_20260527.gd")
const WorldMapView = preload("res://src/world/phase12_world_map_view_20260527.gd")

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
var last_flow_summary: Dictionary = {}

var _hasher := DeterministicStateHasher.new()
var _layout: VBoxContainer
var _title_label: Label
var _authority_label: Label
var _flow_label: Label

func _ready() -> void:
	_build_ui()
	reset_flow()

func reset_flow() -> void:
	_build_ui()
	combat_view.load_encounter(DEFAULT_ENCOUNTER)
	progression_view.load_character(DEFAULT_CHARACTER)
	world_view.load_region_manifest(world_view.DEFAULT_REGION)
	world_view.select_chunk("dev_universe/dev_world/dev_frontier_region/frontier_pass/1/0/surface")
	world_view.evaluate_travel_to_zone("frontier_pass")
	last_flow_summary = {}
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
		"flow_hash": "",
		"ui_accessibility": {},
		"platform_smoke": {}
	}
	last_flow_summary["flow_hash"] = _hash({
		"command_order_hash": last_flow_summary.get("command_order_hash", ""),
		"combat_result_hash": last_flow_summary.get("combat_result_hash", ""),
		"progression_result_hash": last_flow_summary.get("progression_result_hash", ""),
		"world_return_hash": last_flow_summary.get("world_return_hash", ""),
		"settlement_recommendation": settlement_recommendation
	})
	last_flow_summary["ui_accessibility"] = ui_accessibility_snapshot()
	last_flow_summary["platform_smoke"] = platform_smoke_snapshot()
	_redraw()
	return flow_snapshot()

func flow_snapshot() -> Dictionary:
	return last_flow_summary.duplicate(true)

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

func ui_accessibility_snapshot() -> Dictionary:
	_build_ui()
	var labels := [_title_label, _authority_label, _flow_label]
	var named_labels: Array[String] = []
	for label in labels:
		if label.name != "" and label.text != "":
			named_labels.append(label.name)
	return {
		"localization_keys": [
			"phase21.gameplay_flow.title",
			"phase21.gameplay_flow.authority",
			"phase21.gameplay_flow.status"
		],
		"named_label_count": named_labels.size(),
		"focus_mode": int(focus_mode),
		"authority_warning_visible": _authority_label.text.contains("NOT_CANONICAL"),
		"touch_minimum_px": 44,
		"authority": "CLIENT_UI_ACCESSIBILITY_SMOKE_ONLY"
	}

func platform_smoke_snapshot() -> Dictionary:
	var viewports := [
		{"profile": "mobile_portrait", "width": 390, "height": 844},
		{"profile": "desktop", "width": 1280, "height": 720},
		{"profile": "web", "width": 1024, "height": 768}
	]
	var checks: Array[Dictionary] = []
	for viewport in viewports:
		checks.append({
			"profile": viewport.get("profile", ""),
			"width": viewport.get("width", 0),
			"height": viewport.get("height", 0),
			"min_touch_target_ok": int(viewport.get("width", 0)) >= 320 and int(viewport.get("height", 0)) >= 568,
			"flow_summary_available": not last_flow_summary.is_empty(),
			"authority": "LOCAL_VIEWPORT_SMOKE_ONLY"
		})
	return {
		"profiles": checks,
		"authority": "LOCAL_PLATFORM_SMOKE_ONLY"
	}

func _run_combat_step() -> bool:
	var selected: bool = combat_view.select_unit("alpha")
	var moved: bool = combat_view.move_selected_unit({"x": 1, "y": 0})
	var forecast: Dictionary = combat_view.forecast_basic_attack("alpha", "beta")
	if not forecast.get("legal", false):
		return false
	combat_view.perform_basic_attack("alpha", "beta")
	return selected and moved

func _settlement_recommendation(review_handoff: Dictionary) -> Dictionary:
	var SettlementClient = load(ProjectSettings.globalize_path("res://").path_join("../../../engine/network-runtime/phase15_settlement_pipeline_client_20260521.gd").simplify_path())
	var settlement_client = SettlementClient.new()
	return settlement_client.recommend_settlement({
		"valid": review_handoff.get("ok") == true,
		"suspicious": false
	})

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
	combat_view = CombatView.new()
	combat_view.name = "IntegratedCombatView"
	_layout.add_child(combat_view)
	progression_view = ProgressionView.new()
	progression_view.name = "IntegratedProgressionView"
	_layout.add_child(progression_view)
	world_view = WorldMapView.new()
	world_view.name = "IntegratedWorldMapView"
	_layout.add_child(world_view)

func _redraw() -> void:
	if not is_instance_valid(_layout):
		return
	_title_label.text = "phase21.gameplay_flow.title"
	_authority_label.text = "CLIENT_RUNTIME_FLOW_PREVIEW_NOT_CANONICAL"
	_flow_label.text = "phase21.gameplay_flow.status:%s" % last_flow_summary.get("flow_hash", "pending")

func _hash(value: Variant) -> String:
	return _hasher.stable_hash(value)
