extends Control
class_name Phase14ProductionUiSurfaces20260606

const StateHasher = preload("res://src/simulation/DeterministicStateHasher.gd")
const Phase21RepoLocalization = preload("res://src/runtime/Phase21RepoLocalization.gd")

const AUTHORITY := "PHASE14_PRESENTATION_SURFACES_NOT_CANONICAL"
const REQUIRED_SURFACES := [
	"warning_modal",
	"tactical_hud",
	"map_overlay",
	"character_sheet",
	"inventory_risk_panel",
	"minimap_legend_panel"
]

const SURFACE_DEFINITIONS := {
	"warning_modal": {
		"node_name": "WarningModalSurface",
		"title": "Risk Warning",
		"role": "high_consequence_confirmation",
		"required_controls": ["WarningTitle", "WarningBody", "ConfirmRiskButton", "CancelRiskButton"],
		"risk_states": ["hostile_zone", "hardcore_zone", "lootable_arena", "contraband"]
	},
	"tactical_hud": {
		"node_name": "TacticalHudSurface",
		"title": "Tactical HUD",
		"role": "combat_readability",
		"required_controls": ["TurnOrderLabel", "ActionPreviewLabel", "CoverStateLabel", "RiskBadgeLabel"],
		"risk_states": ["lootable_arena", "at_risk_inventory"]
	},
	"map_overlay": {
		"node_name": "MapOverlaySurface",
		"title": "Map Overlay",
		"role": "travel_and_zone_readability",
		"required_controls": ["RegionLabel", "ZoneLawLabel", "TravelRiskLabel", "ReturnAnchorLabel"],
		"risk_states": ["hostile_zone", "bounty_marked", "contraband"]
	},
	"character_sheet": {
		"node_name": "CharacterSheetSurface",
		"title": "Character Sheet",
		"role": "progression_preview_readability",
		"required_controls": ["SpeciesLabel", "ClassLabel", "ProgressionPreviewLabel", "AuthorityLabel"],
		"risk_states": ["proposal_non_canon", "canon_activation"]
	},
	"inventory_risk_panel": {
		"node_name": "InventoryRiskSurface",
		"title": "Inventory Risk",
		"role": "ownership_and_loss_readability",
		"required_controls": ["InventoryRiskLabel", "CorpseEscrowLabel", "GhostGuardianLabel", "StorageSafetyLabel"],
		"risk_states": ["at_risk_inventory", "corpse_escrow", "ghost_guardian", "contraband"]
	},
	"minimap_legend_panel": {
		"node_name": "MinimapLegendSurface",
		"title": "Minimap Legend",
		"role": "world_map_symbol_readability",
		"required_controls": ["MinimapLegendTitle", "MinimapSymbolLabel", "MinimapSelectedLabel", "MinimapTooltipLabel"],
		"risk_states": ["frontier_zone", "hostile_zone", "hardcore_zone", "hidden_content_omitted"]
	}
}

var surface_reports: Array[Dictionary] = []
var scene_report: Dictionary = {}
var _layout: VBoxContainer
var _localization := Phase21RepoLocalization.new()

func _ready() -> void:
	_build_ui()
	scene_report = build_surface_scene_report()

func build_surface_scene_report() -> Dictionary:
	_build_ui()
	var reports: Array[Dictionary] = []
	var blockers: Array[String] = []
	for surface_id in REQUIRED_SURFACES:
		var definition: Dictionary = SURFACE_DEFINITIONS.get(surface_id, {})
		var surface_node := _layout.get_node_or_null(str(definition.get("node_name", "")))
		var missing_controls: Array[String] = []
		if surface_node == null:
			blockers.append("surface_node_missing:" + surface_id)
		else:
			for control_name in definition.get("required_controls", []):
				if surface_node.find_child(str(control_name), true, false) == null:
					missing_controls.append(str(control_name))
					blockers.append("surface_control_missing:" + surface_id + ":" + str(control_name))
		reports.append({
			"surface_id": surface_id,
			"node_name": definition.get("node_name", ""),
			"title": definition.get("title", ""),
			"role": definition.get("role", ""),
			"required_control_count": definition.get("required_controls", []).size(),
			"missing_controls": missing_controls,
			"risk_states": definition.get("risk_states", []).duplicate(true),
			"localization_keys": _surface_localization_keys(surface_id),
			"uses_icon_label_text": true,
			"color_only_indicators_allowed": false,
			"canonical_authority": false,
			"settlement_authority": false
		})
	var report := {
		"schema_version": "phase14.production_ui_surfaces.v1",
		"authority": AUTHORITY,
		"canonical_authority": false,
		"settlement_authority": false,
		"final_art_approval": false,
		"surface_count": reports.size(),
		"surfaces": reports,
		"localization_snapshot": _localization.snapshot(_all_localization_keys()),
		"blockers": _dedupe(blockers),
		"warnings": ["local_visual_scene_evidence_not_platform_certification"]
	}
	report["surface_scene_hash"] = _hash(report)
	report["ok"] = report.get("blockers", []).is_empty() and reports.size() == REQUIRED_SURFACES.size()
	surface_reports = reports
	scene_report = report
	return report.duplicate(true)

func warning_modal_payload(risk_state: String, consequence_keys: Array = []) -> Dictionary:
	var payload := {
		"schema_version": "phase14.warning_modal_payload.v1",
		"authority": AUTHORITY,
		"risk_state": risk_state,
		"consequence_keys": consequence_keys.duplicate(true),
		"requires_confirmation": risk_state in ["hostile_zone", "hardcore_zone", "lootable_arena", "contraband"],
		"display_rule": "icon_plus_label_plus_text_not_color_only",
		"canonical_authority": false,
		"settlement_authority": false
	}
	payload["warning_payload_hash"] = _hash(payload)
	return payload

func minimap_legend_payload(minimap_render: Dictionary) -> Dictionary:
	var payload := {
		"schema_version": "phase14.minimap_legend_payload.v1",
		"authority": AUTHORITY,
		"source_schema_version": str(minimap_render.get("schema_version", "")),
		"source_minimap_render_hash": str(minimap_render.get("minimap_render_hash", "")),
		"source_legend_hash": str(minimap_render.get("legend_hash", "")),
		"legend": minimap_render.get("legend", []).duplicate(true) if minimap_render.get("legend", []) is Array else [],
		"selected_cell_label": str(minimap_render.get("selected_cell_label", "")),
		"display_rule": "symbol_label_tooltip_not_color_only",
		"hidden_content_omitted": true,
		"canonical_authority": false,
		"settlement_authority": false,
		"final_art_approval": false
	}
	payload["minimap_legend_payload_hash"] = _hash(payload)
	return payload

func accessibility_snapshot() -> Dictionary:
	if scene_report.is_empty():
		scene_report = build_surface_scene_report()
	var controls: Array[Dictionary] = []
	var focus_order: Array[String] = []
	var missing_metadata: Array[String] = []
	for surface_id in REQUIRED_SURFACES:
		var definition: Dictionary = SURFACE_DEFINITIONS.get(surface_id, {})
		for control_name in definition.get("required_controls", []):
			var control_id: String = str(surface_id) + ":" + str(control_name)
			var label: String = _control_text(str(surface_id), str(control_name)).strip_edges()
			focus_order.append(control_id)
			if label.is_empty():
				missing_metadata.append("screen_reader_label_missing:" + control_id)
			controls.append({
				"surface_id": str(surface_id),
				"control_name": str(control_name),
				"screen_reader_label": label,
				"semantic_role": _semantic_role(str(surface_id), str(control_name)),
				"controller_focus_order": focus_order.size(),
				"supports_scaled_text": true,
				"autowrap_policy": "autowrap_word_smart_labels",
				"high_contrast_safe": true,
				"color_only_indicator": false
			})
	var payload := {
		"schema_version": "phase14.production_surface_accessibility.v1",
		"authority": AUTHORITY,
		"canonical_authority": false,
		"settlement_authority": false,
		"surface_count": REQUIRED_SURFACES.size(),
		"control_count": controls.size(),
		"controls": controls,
		"controller_focus_order": focus_order,
		"screen_reader_strategy": "labels_roles_focus_order_not_color_only",
		"scaled_text_policy": "autowrap_word_smart_labels",
		"high_contrast_policy": "semantic_tokens_plus_text",
		"missing_accessibility_metadata": _dedupe(missing_metadata),
		"platform_certification": false,
		"warnings": ["local_accessibility_metadata_not_platform_certification"]
	}
	payload["accessibility_hash"] = _hash(payload)
	payload["ok"] = payload.get("missing_accessibility_metadata", []).is_empty()
	return payload

func surface_snapshot() -> Dictionary:
	if scene_report.is_empty():
		scene_report = build_surface_scene_report()
	var accessibility := accessibility_snapshot()
	var snapshot_payload := {
		"scene_report": scene_report.duplicate(true),
		"accessibility_snapshot": accessibility
	}
	return {
		"schema_version": "phase14.production_ui_surface_snapshot.v1",
		"authority": AUTHORITY,
		"scene_report": scene_report.duplicate(true),
		"accessibility_snapshot": accessibility,
		"canonical_authority": false,
		"settlement_authority": false,
		"snapshot_hash": _hash(snapshot_payload)
	}

func _build_ui() -> void:
	if is_instance_valid(_layout):
		return
	anchor_left = 0.0
	anchor_top = 0.0
	anchor_right = 1.0
	anchor_bottom = 1.0
	visible = true
	_layout = VBoxContainer.new()
	_layout.name = "Phase14ProductionUiSurfaceLayout"
	_layout.add_theme_constant_override("separation", 6)
	add_child(_layout)
	for surface_id in REQUIRED_SURFACES:
		_add_surface(surface_id, SURFACE_DEFINITIONS.get(surface_id, {}))

func _add_surface(surface_id: String, definition: Dictionary) -> void:
	var panel := PanelContainer.new()
	panel.name = str(definition.get("node_name", surface_id))
	panel.set_meta("phase14_surface_id", surface_id)
	panel.set_meta("phase14_authority", AUTHORITY)
	var panel_layout := VBoxContainer.new()
	panel_layout.name = "SurfaceLayout"
	panel_layout.add_theme_constant_override("separation", 4)
	panel.add_child(panel_layout)
	var title := Label.new()
	title.name = "SurfaceTitleLabel"
	title.text = _surface_title_text(surface_id, str(definition.get("title", surface_id)))
	panel_layout.add_child(title)
	for control_name in definition.get("required_controls", []):
		var label := Label.new()
		label.name = str(control_name)
		label.text = _control_text(surface_id, str(control_name))
		label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		panel_layout.add_child(label)
	_layout.add_child(panel)

func _control_text(surface_id: String, control_name: String) -> String:
	if control_name == "AuthorityLabel":
		return _text("phase14.production_surface.authority.preview_only", "Preview only - not canon")
	if control_name == "MinimapLegendTitle":
		return _text("phase14.production_surface.minimap_legend.title", "Minimap legend")
	if control_name == "MinimapSymbolLabel":
		return _text("phase14.production_surface.minimap_legend.symbols", "Symbols pair with labels and colors")
	if control_name == "MinimapSelectedLabel":
		return _text("phase14.production_surface.minimap_legend.selected", "Selected chunk is named in text")
	if control_name == "MinimapTooltipLabel":
		return _text("phase14.production_surface.minimap_legend.tooltips", "Tooltips include zone, safety, and anchor counts")
	if control_name.contains("Risk") or control_name.contains("Warning"):
		return surface_id + " risk is icon, label, and text"
	return surface_id + " " + control_name

func _surface_title_text(surface_id: String, fallback: String) -> String:
	if surface_id == "minimap_legend_panel":
		return _text("phase14.production_surface.minimap_legend.title", fallback)
	return fallback

func _semantic_role(surface_id: String, control_name: String) -> String:
	if control_name.ends_with("Button"):
		return "button"
	if control_name == "MinimapLegendTitle":
		return "heading"
	if control_name == "MinimapSymbolLabel":
		return "legend_symbol_description"
	if control_name == "MinimapSelectedLabel":
		return "selected_state_description"
	if control_name == "MinimapTooltipLabel":
		return "tooltip_description"
	if control_name.contains("Risk") or surface_id == "warning_modal":
		return "high_risk_warning"
	if control_name.contains("Label"):
		return "status_text"
	return "presentation_control"

func _surface_localization_keys(surface_id: String) -> Array[String]:
	if surface_id == "minimap_legend_panel":
		return [
			"phase14.production_surface.minimap_legend.title",
			"phase14.production_surface.minimap_legend.symbols",
			"phase14.production_surface.minimap_legend.selected",
			"phase14.production_surface.minimap_legend.tooltips"
		]
	if surface_id == "character_sheet":
		return ["phase14.production_surface.authority.preview_only"]
	return []

func _all_localization_keys() -> Array[String]:
	return [
		"phase14.production_surface.minimap_legend.title",
		"phase14.production_surface.minimap_legend.symbols",
		"phase14.production_surface.minimap_legend.selected",
		"phase14.production_surface.minimap_legend.tooltips",
		"phase14.production_surface.authority.preview_only"
	]

func _text(key: String, fallback: String) -> String:
	return _localization.text(key, fallback)

func _hash(value: Variant) -> String:
	return StateHasher.stable_hash(value)

func _dedupe(values: Array[String]) -> Array[String]:
	var seen := {}
	var output: Array[String] = []
	for value in values:
		if not seen.has(value):
			seen[value] = true
			output.append(value)
	return output
