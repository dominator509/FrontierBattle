extends Control
class_name Phase12WorldMapView20260527

const Phase21RepoLocalization = preload("res://src/runtime/Phase21RepoLocalization.gd")

const DEFAULT_REGION := {
	"schema_version": "phase12.20260521",
	"manifest_type": "world_region",
	"universe_id": "dev_universe",
	"sector_id": "dev_sector",
	"world_id": "dev_world",
	"region_id": "dev_frontier_region",
	"authority_class": "canon_manifest_required",
	"zones": [
		{"zone_id": "settlement", "safety": "safe", "warning_template_id": ""},
		{"zone_id": "frontier_pass", "safety": "frontier", "warning_template_id": "frontier_warning"},
		{"zone_id": "hardcore_ruins", "safety": "hardcore", "warning_template_id": "hardcore_warning"}
	],
	"chunks": [
		{
			"chunk_key": "dev_universe/dev_world/dev_frontier_region/settlement/0/0/surface",
			"zone_id": "settlement",
			"coordinate": {"chunk_x": 0, "chunk_y": 0, "layer": "surface"},
			"width": 3,
			"height": 3,
			"safety": "safe",
			"neighbor_chunks": ["dev_universe/dev_world/dev_frontier_region/frontier_pass/1/0/surface"],
			"tiles": [
				{"x": 0, "y": 0, "terrain": "road", "movement_cost": 1, "blocked": false, "hazard": "none", "interaction": "gate"},
				{"x": 1, "y": 0, "terrain": "plaza", "movement_cost": 1, "blocked": false, "hazard": "none", "interaction": "poi"},
				{"x": 2, "y": 0, "terrain": "wall", "movement_cost": -1, "blocked": true, "hazard": "none", "interaction": "none"},
				{"x": 0, "y": 1, "terrain": "road", "movement_cost": 1, "blocked": false, "hazard": "none", "interaction": "none"},
				{"x": 1, "y": 1, "terrain": "market", "movement_cost": 1, "blocked": false, "hazard": "none", "interaction": "poi"},
				{"x": 2, "y": 1, "terrain": "wall", "movement_cost": -1, "blocked": true, "hazard": "none", "interaction": "none"},
				{"x": 0, "y": 2, "terrain": "road", "movement_cost": 1, "blocked": false, "hazard": "none", "interaction": "route"},
				{"x": 1, "y": 2, "terrain": "grass", "movement_cost": 2, "blocked": false, "hazard": "none", "interaction": "none"},
				{"x": 2, "y": 2, "terrain": "gate", "movement_cost": 1, "blocked": false, "hazard": "none", "interaction": "travel"}
			],
			"poi_anchors": [{"poi_id": "market", "x": 1, "y": 1}],
			"encounter_anchors": []
		},
		{
			"chunk_key": "dev_universe/dev_world/dev_frontier_region/frontier_pass/1/0/surface",
			"zone_id": "frontier_pass",
			"coordinate": {"chunk_x": 1, "chunk_y": 0, "layer": "surface"},
			"width": 3,
			"height": 3,
			"safety": "frontier",
			"neighbor_chunks": ["dev_universe/dev_world/dev_frontier_region/settlement/0/0/surface"],
			"tiles": [
				{"x": 0, "y": 0, "terrain": "trail", "movement_cost": 1, "blocked": false, "hazard": "none", "interaction": "route"},
				{"x": 1, "y": 0, "terrain": "brush", "movement_cost": 2, "blocked": false, "hazard": "none", "interaction": "none"},
				{"x": 2, "y": 0, "terrain": "ridge", "movement_cost": 2, "blocked": false, "hazard": "none", "interaction": "encounter"},
				{"x": 0, "y": 1, "terrain": "trail", "movement_cost": 1, "blocked": false, "hazard": "none", "interaction": "travel"},
				{"x": 1, "y": 1, "terrain": "rock", "movement_cost": -1, "blocked": true, "hazard": "none", "interaction": "none"},
				{"x": 2, "y": 1, "terrain": "ruins", "movement_cost": 2, "blocked": false, "hazard": "unstable", "interaction": "poi"},
				{"x": 0, "y": 2, "terrain": "trail", "movement_cost": 1, "blocked": false, "hazard": "none", "interaction": "route"},
				{"x": 1, "y": 2, "terrain": "brush", "movement_cost": 2, "blocked": false, "hazard": "none", "interaction": "none"},
				{"x": 2, "y": 2, "terrain": "ruins", "movement_cost": 2, "blocked": false, "hazard": "unstable", "interaction": "encounter"}
			],
			"poi_anchors": [{"poi_id": "old_relay", "x": 2, "y": 1}],
			"encounter_anchors": [
				{"encounter_id": "frontier_patrol", "anchor_id": "frontier_patrol_a", "zone_id": "frontier_pass", "combat_board_ref": "phase10_frontier_board", "reward_authority_class": "session_verified"}
			]
		}
	]
}

var region_manifest: Dictionary = {}
var loaded_chunks: Dictionary = {}
var selected_chunk_key := ""
var selected_encounter_anchor: Dictionary = {}
var last_travel_preview: Dictionary = {}
var minimap_summaries: Array[Dictionary] = []
var minimap_render_cells: Array[Dictionary] = []
var verified_asset_packages: Dictionary = {}
var active_combat_session: Dictionary = {}
var last_combat_return: Dictionary = {}
var _localization := Phase21RepoLocalization.new()

var _layout: VBoxContainer
var _title_label: Label
var _zone_label: Label
var _chunk_strip: HBoxContainer
var _tile_grid: GridContainer
var _minimap_label: Label
var _minimap_legend_label: Label
var _minimap_grid: GridContainer
var _warning_label: Label
var _encounter_label: Label

func _ready() -> void:
	_build_ui()
	load_region_manifest(DEFAULT_REGION)

func load_region_manifest(next_manifest: Dictionary) -> Dictionary:
	_build_ui()
	var validation := _validate_region_manifest(next_manifest)
	if not validation.get("ok", false):
		region_manifest = {}
		loaded_chunks = {}
		selected_chunk_key = ""
		verified_asset_packages = {}
		_redraw()
		return validation
	region_manifest = next_manifest.duplicate(true)
	loaded_chunks = {}
	minimap_summaries = []
	minimap_render_cells = []
	verified_asset_packages = {}
	for chunk in region_manifest.get("chunks", []):
		var chunk_key := str(chunk.get("chunk_key", ""))
		loaded_chunks[chunk_key] = chunk.duplicate(true)
		minimap_summaries.append(_project_minimap_summary(chunk))
		minimap_render_cells.append(_build_minimap_cell(chunk))
	if not loaded_chunks.is_empty():
		selected_chunk_key = str(loaded_chunks.keys()[0])
	_refresh_encounter_selection()
	_redraw()
	return validation

func select_chunk(chunk_key: String) -> bool:
	if not loaded_chunks.has(chunk_key):
		return false
	selected_chunk_key = chunk_key
	_refresh_encounter_selection()
	_redraw()
	return true

func loaded_chunk_keys() -> Array:
	var keys := loaded_chunks.keys()
	keys.sort()
	return keys

func current_chunk() -> Dictionary:
	return loaded_chunks.get(selected_chunk_key, {})

func current_walkable_tiles() -> Array:
	var output := []
	for tile in current_chunk().get("tiles", []):
		if not bool(tile.get("blocked", false)) and int(tile.get("movement_cost", 1)) >= 0:
			output.append(_normalize_tile(tile))
	return output

func evaluate_travel_to_zone(zone_id: String) -> Dictionary:
	var zone := _zone_by_id(zone_id)
	if zone.is_empty():
		last_travel_preview = {"allowed_preview": false, "warnings": ["unknown_zone"], "zone_id": zone_id}
		return last_travel_preview
	var safety := str(zone.get("safety", "unknown"))
	var warnings: Array[String] = []
	if safety == "hostile" or safety == "war" or safety == "frontier":
		warnings.append("hostile_zone_warning_required")
	if safety == "hardcore":
		warnings.append("hardcore_zone_warning_required")
	if bool(zone.get("lootable", false)):
		warnings.append("inventory_at_risk_warning_required")
	if str(zone.get("tech_policy_id", "")) != "":
		warnings.append("tech_policy_warning_required")
	last_travel_preview = {
		"allowed_preview": true,
		"zone_id": zone_id,
		"safety": safety,
		"warnings": warnings,
		"authority": "LOCAL_PREVIEW_NOT_CANONICAL"
	}
	_redraw()
	return last_travel_preview

func select_first_encounter_anchor() -> Dictionary:
	_refresh_encounter_selection()
	_redraw()
	return selected_encounter_anchor.duplicate(true)

func verify_content_addressed_asset_package(package_manifest: Dictionary) -> Dictionary:
	var errors: Array[String] = []
	var package_id := str(package_manifest.get("package_id", ""))
	var package_hash := str(package_manifest.get("package_hash", ""))
	if package_id == "":
		errors.append("missing_package_id")
	if not _is_sha256_hash(package_hash):
		errors.append("invalid_package_hash")
	if bool(package_manifest.get("canonical_authority", false)):
		errors.append("asset_package_claims_canonical_authority")
	if bool(package_manifest.get("settlement_authority", false)):
		errors.append("asset_package_claims_settlement_authority")
	var checked_assets: Array[Dictionary] = []
	for asset in package_manifest.get("assets", []):
		var asset_path := str(asset.get("path", ""))
		var asset_hash := str(asset.get("hash", ""))
		var chunk_key := str(asset.get("chunk_key", ""))
		if asset_path == "" or asset_path.begins_with("/") or asset_path.contains(".."):
			errors.append("unsafe_asset_path:" + asset_path)
		if not _is_sha256_hash(asset_hash):
			errors.append("invalid_asset_hash:" + asset_path)
		if chunk_key != "" and not loaded_chunks.has(chunk_key):
			errors.append("asset_references_unloaded_chunk:" + chunk_key)
		checked_assets.append({
			"path": asset_path,
			"hash": asset_hash,
			"chunk_key": chunk_key,
			"verified_shape_only": _is_sha256_hash(asset_hash)
		})
	var ok := errors.is_empty()
	if ok:
		verified_asset_packages[package_id] = {
			"package_hash": package_hash,
			"asset_count": checked_assets.size(),
			"authority": "CLIENT_ASSET_CACHE_NOT_CANONICAL"
		}
	return {
		"ok": ok,
		"errors": errors,
		"package_id": package_id,
		"package_hash": package_hash,
		"asset_count": checked_assets.size(),
		"checked_assets": checked_assets,
		"canonical_authority": false,
		"settlement_authority": false,
		"authority": "CONTENT_ADDRESSED_ASSET_VERIFICATION_ONLY"
	}

func build_combat_session_handoff(anchor: Dictionary = {}) -> Dictionary:
	var selected_anchor := anchor
	if selected_anchor.is_empty():
		selected_anchor = selected_encounter_anchor
	if selected_anchor.is_empty():
		return {
			"ok": false,
			"errors": ["missing_encounter_anchor"],
			"canonical_authority": false,
			"settlement_authority": false,
			"authority": "COMBAT_HANDOFF_PREVIEW_ONLY"
		}
	var errors: Array[String] = []
	for key in ["encounter_id", "anchor_id", "zone_id", "combat_board_ref", "reward_authority_class"]:
		if str(selected_anchor.get(key, "")) == "":
			errors.append("missing_anchor_field:" + key)
	if selected_anchor.get("reward_authority_class", "") == "client_authoritative":
		errors.append("client_authoritative_rewards_forbidden")
	var zone := _zone_by_id(str(selected_anchor.get("zone_id", "")))
	var warnings: Array[String] = []
	if not zone.is_empty():
		warnings = evaluate_travel_to_zone(str(zone.get("zone_id", ""))).get("warnings", [])
	return {
		"ok": errors.is_empty(),
		"errors": errors,
		"schema_version": "phase12_combat_handoff_20260521",
		"encounter_id": selected_anchor.get("encounter_id", ""),
		"anchor_id": selected_anchor.get("anchor_id", ""),
		"zone_id": selected_anchor.get("zone_id", ""),
		"combat_board_ref": selected_anchor.get("combat_board_ref", ""),
		"phase10_result_schema": "phase10_20260521",
		"reward_authority_class": selected_anchor.get("reward_authority_class", ""),
		"requires_validator_review": true,
		"canonical_location_settlement": false,
		"canonical_authority": false,
		"settlement_authority": false,
		"warnings": warnings,
		"authority": "COMBAT_HANDOFF_PREVIEW_ONLY",
		"handoff_hash": _stable_hash({
			"anchor_id": selected_anchor.get("anchor_id", ""),
			"combat_board_ref": selected_anchor.get("combat_board_ref", ""),
			"encounter_id": selected_anchor.get("encounter_id", ""),
			"phase10_result_schema": "phase10_20260521",
			"reward_authority_class": selected_anchor.get("reward_authority_class", ""),
			"warnings": warnings,
			"zone_id": selected_anchor.get("zone_id", "")
		})
	}

func launch_combat_session(anchor: Dictionary = {}) -> Dictionary:
	var handoff := build_combat_session_handoff(anchor)
	if not handoff.get("ok", false):
		active_combat_session = {}
		return {
			"ok": false,
			"errors": handoff.get("errors", ["combat_handoff_not_ready"]),
			"schema_version": "phase12.combat_session_launch.v1",
			"authority": "CLIENT_COMBAT_SESSION_LAUNCH_NOT_CANONICAL",
			"canonical_authority": false,
			"settlement_authority": false,
			"can_apply_official_rewards": false,
			"can_settle_location": false
		}
	active_combat_session = {
		"schema_version": "phase12.combat_session_launch.v1",
		"authority": "CLIENT_COMBAT_SESSION_LAUNCH_NOT_CANONICAL",
		"canonical_authority": false,
		"settlement_authority": false,
		"session_state": "launched_preview",
		"encounter_id": handoff.get("encounter_id", ""),
		"anchor_id": handoff.get("anchor_id", ""),
		"zone_id": handoff.get("zone_id", ""),
		"source_chunk_key": selected_chunk_key,
		"combat_board_ref": handoff.get("combat_board_ref", ""),
		"phase10_result_schema": handoff.get("phase10_result_schema", "phase10_20260521"),
		"requires_validator_review": true,
		"requires_return_anchor": true,
		"return_anchor_chunk_key": selected_chunk_key,
		"warnings": handoff.get("warnings", []),
		"handoff_hash": handoff.get("handoff_hash", ""),
		"launch_hash": _stable_hash({
			"anchor_id": handoff.get("anchor_id", ""),
			"combat_board_ref": handoff.get("combat_board_ref", ""),
			"encounter_id": handoff.get("encounter_id", ""),
			"handoff_hash": handoff.get("handoff_hash", ""),
			"source_chunk_key": selected_chunk_key,
			"zone_id": handoff.get("zone_id", "")
		}),
		"can_apply_official_rewards": false,
		"can_settle_location": false
	}
	last_combat_return = {}
	return active_combat_session.duplicate(true)

func return_from_combat_session(combat_result: Dictionary = {}) -> Dictionary:
	if active_combat_session.is_empty():
		return {
			"ok": false,
			"errors": ["missing_active_combat_session"],
			"schema_version": "phase12.combat_session_return.v1",
			"authority": "CLIENT_COMBAT_SESSION_RETURN_NOT_CANONICAL",
			"canonical_authority": false,
			"settlement_authority": false,
			"can_apply_official_rewards": false,
			"can_settle_location": false
		}
	var errors: Array[String] = []
	var result_hash := str(combat_result.get("combat_result_hash", combat_result.get("result_hash", "")))
	if result_hash == "":
		result_hash = _stable_hash(combat_result)
	if not _is_sha256_hash(result_hash):
		errors.append("combat_result_hash_invalid")
	if str(combat_result.get("validation_status", "UNVALIDATED_CLIENT_SUMMARY")) != "UNVALIDATED_CLIENT_SUMMARY":
		errors.append("combat_result_must_remain_unvalidated_client_summary")
	if bool(combat_result.get("canonical_authority", false)):
		errors.append("combat_result_claims_canonical_authority")
	if bool(combat_result.get("settlement_authority", false)):
		errors.append("combat_result_claims_settlement_authority")
	last_combat_return = {
		"ok": errors.is_empty(),
		"errors": errors,
		"schema_version": "phase12.combat_session_return.v1",
		"authority": "CLIENT_COMBAT_SESSION_RETURN_NOT_CANONICAL",
		"canonical_authority": false,
		"settlement_authority": false,
		"session_state": "returned_pending_review",
		"encounter_id": active_combat_session.get("encounter_id", ""),
		"anchor_id": active_combat_session.get("anchor_id", ""),
		"return_anchor_chunk_key": active_combat_session.get("return_anchor_chunk_key", selected_chunk_key),
		"combat_result_hash": result_hash,
		"requires_validator_review": true,
		"requires_indexer_review": true,
		"requires_on_chain_settlement_before_rewards": true,
		"can_apply_official_rewards": false,
		"can_apply_progression": false,
		"can_settle_location": false,
		"review_targets": ["combat_result_review", "xp_award_review", "location_return_review"],
		"return_hash": _stable_hash({
			"combat_result_hash": result_hash,
			"encounter_id": active_combat_session.get("encounter_id", ""),
			"handoff_hash": active_combat_session.get("handoff_hash", ""),
			"return_anchor_chunk_key": active_combat_session.get("return_anchor_chunk_key", selected_chunk_key)
		})
	}
	active_combat_session = {}
	return last_combat_return.duplicate(true)

func combat_session_lifecycle_snapshot() -> Dictionary:
	return {
		"schema_version": "phase12.combat_session_lifecycle.v1",
		"authority": "CLIENT_COMBAT_SESSION_LIFECYCLE_NOT_CANONICAL",
		"canonical_authority": false,
		"settlement_authority": false,
		"active_session": active_combat_session.duplicate(true),
		"last_return": last_combat_return.duplicate(true),
		"has_active_session": not active_combat_session.is_empty(),
		"has_return_evidence": not last_combat_return.is_empty(),
		"can_apply_official_rewards": false,
		"can_settle_location": false,
		"lifecycle_hash": _stable_hash({
			"active_session": active_combat_session,
			"last_return": last_combat_return
		})
	}

func estimate_streaming_memory_budget(platform_profile: Dictionary = {}) -> Dictionary:
	var bytes_per_tile := int(platform_profile.get("bytes_per_tile", 96))
	var bytes_per_anchor := int(platform_profile.get("bytes_per_anchor", 256))
	var budget_bytes := int(platform_profile.get("budget_bytes", 1024 * 1024))
	var tile_count := 0
	var anchor_count := 0
	for chunk in loaded_chunks.values():
		tile_count += chunk.get("tiles", []).size()
		anchor_count += chunk.get("poi_anchors", []).size()
		anchor_count += chunk.get("encounter_anchors", []).size()
		anchor_count += chunk.get("event_anchors", []).size()
	var estimated_bytes := (tile_count * bytes_per_tile) + (anchor_count * bytes_per_anchor)
	return {
		"ok": estimated_bytes <= budget_bytes,
		"estimated_bytes": estimated_bytes,
		"budget_bytes": budget_bytes,
		"tile_count": tile_count,
		"anchor_count": anchor_count,
		"loaded_chunk_count": loaded_chunks.size(),
		"authority": "LOCAL_MEMORY_BUDGET_ESTIMATE_ONLY"
	}

func world_snapshot() -> Dictionary:
	return {
		"schema_version": region_manifest.get("schema_version", ""),
		"region_id": region_manifest.get("region_id", ""),
		"selected_chunk_key": selected_chunk_key,
		"loaded_chunk_count": loaded_chunks.size(),
		"walkable_tile_count": current_walkable_tiles().size(),
		"minimap_summaries": minimap_summaries.duplicate(true),
		"minimap_render": minimap_render_snapshot(),
		"last_travel_preview": last_travel_preview.duplicate(true),
		"selected_encounter_anchor": selected_encounter_anchor.duplicate(true),
		"combat_session_lifecycle": combat_session_lifecycle_snapshot(),
		"verified_asset_packages": verified_asset_packages.duplicate(true),
		"authority": "CLIENT_CACHE_NOT_CANONICAL"
	}

func minimap_render_snapshot() -> Dictionary:
	var selected_cell := ""
	var safety_counts: Dictionary = {}
	for cell in minimap_render_cells:
		var safety := str(cell.get("safety", "unknown"))
		safety_counts[safety] = int(safety_counts.get(safety, 0)) + 1
		if cell.get("selected", false):
			selected_cell = str(cell.get("chunk_key", ""))
	var legend := _minimap_legend(safety_counts)
	var bounds := _minimap_bounds()
	return {
		"schema_version": "phase12.minimap_render.v1",
		"authority": "CLIENT_MINIMAP_RENDER_NOT_CANONICAL",
		"canonical_authority": false,
		"settlement_authority": false,
		"cell_count": minimap_render_cells.size(),
		"selected_chunk_key": selected_cell,
		"selected_cell_label": _minimap_selected_label(selected_cell),
		"bounds": bounds,
		"safety_counts": safety_counts,
		"legend": legend,
		"cells": minimap_render_cells.duplicate(true),
		"visual_rule": "native_color_token_plus_text_symbol",
		"accessibility_rule": "symbol_and_tooltip_not_color_only",
		"semantic_rule": "legend_plus_selected_state_plus_tooltips",
		"legend_hash": _stable_hash(legend),
		"minimap_render_hash": _stable_hash({
			"bounds": bounds,
			"cells": minimap_render_cells,
			"legend": legend,
			"safety_counts": safety_counts,
			"selected_chunk_key": selected_cell
		})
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
	_layout.name = "WorldMapLayout"
	_layout.add_theme_constant_override("separation", 8)
	add_child(_layout)
	_title_label = Label.new()
	_title_label.name = "TitleLabel"
	_layout.add_child(_title_label)
	_zone_label = Label.new()
	_zone_label.name = "ZoneLabel"
	_layout.add_child(_zone_label)
	_chunk_strip = HBoxContainer.new()
	_chunk_strip.name = "ChunkStrip"
	_layout.add_child(_chunk_strip)
	_tile_grid = GridContainer.new()
	_tile_grid.name = "TileGrid"
	_layout.add_child(_tile_grid)
	_minimap_label = Label.new()
	_minimap_label.name = "MinimapLabel"
	_layout.add_child(_minimap_label)
	_minimap_legend_label = Label.new()
	_minimap_legend_label.name = "MinimapLegendLabel"
	_minimap_legend_label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_layout.add_child(_minimap_legend_label)
	_minimap_grid = GridContainer.new()
	_minimap_grid.name = "MinimapGrid"
	_minimap_grid.columns = 1
	_layout.add_child(_minimap_grid)
	_warning_label = Label.new()
	_warning_label.name = "WarningLabel"
	_layout.add_child(_warning_label)
	_encounter_label = Label.new()
	_encounter_label.name = "EncounterLabel"
	_layout.add_child(_encounter_label)

func _redraw() -> void:
	if not is_instance_valid(_layout):
		return
	_title_label.text = "%s: %s" % [_localized("phase12.world.title", "Region"), region_manifest.get("region_id", "unloaded")]
	var chunk := current_chunk()
	_zone_label.text = "%s: %s | %s | %s" % [_localized("phase12.world.chunk_zone_safety", "Chunk, zone, and safety"), selected_chunk_key, chunk.get("zone_id", ""), chunk.get("safety", "unknown")]
	for child in _chunk_strip.get_children():
		child.free()
	for chunk_key in loaded_chunk_keys():
		var button := Button.new()
		button.custom_minimum_size = Vector2(104, 32)
		button.text = str(loaded_chunks[chunk_key].get("zone_id", "chunk"))
		button.disabled = chunk_key == selected_chunk_key
		_chunk_strip.add_child(button)
	_tile_grid.columns = max(1, int(chunk.get("width", 1)))
	for child in _tile_grid.get_children():
		child.free()
	for tile in chunk.get("tiles", []):
		var button := Button.new()
		button.custom_minimum_size = Vector2(64, 44)
		button.text = _tile_text(tile)
		button.disabled = bool(tile.get("blocked", false))
		_tile_grid.add_child(button)
	_minimap_label.text = "%s: %d" % [_localized("phase12.world.minimap", "Minimap chunks"), minimap_summaries.size()]
	_redraw_minimap_grid()
	if is_instance_valid(_minimap_legend_label):
		_minimap_legend_label.text = _minimap_legend_text(_minimap_legend(minimap_render_snapshot().get("safety_counts", {})))
	_warning_label.text = "%s: %s" % [_localized("phase12.world.travel_warnings", "Travel warnings"), ",".join(last_travel_preview.get("warnings", []))]
	_encounter_label.text = "%s: %s" % [_localized("phase12.world.encounter", "Encounter"), selected_encounter_anchor.get("encounter_id", "")]

func _redraw_minimap_grid() -> void:
	if not is_instance_valid(_minimap_grid):
		return
	for child in _minimap_grid.get_children():
		child.free()
	minimap_render_cells = []
	var bounds := _minimap_bounds()
	_minimap_grid.columns = max(1, int(bounds.get("width", 1)))
	for chunk in _sorted_chunks_for_minimap():
		var cell := _build_minimap_cell(chunk)
		minimap_render_cells.append(cell)
		var button := Button.new()
		button.name = "MinimapCell_%s_%s" % [cell.get("chunk_x", 0), cell.get("chunk_y", 0)]
		button.custom_minimum_size = Vector2(42, 34)
		button.text = str(cell.get("symbol", "?"))
		button.tooltip_text = str(cell.get("semantic_label", ""))
		button.disabled = bool(cell.get("selected", false))
		button.modulate = _minimap_color(str(cell.get("safety", "unknown")))
		_minimap_grid.add_child(button)

func _validate_region_manifest(manifest: Dictionary) -> Dictionary:
	var errors: Array[String] = []
	if manifest.get("schema_version", "") != "phase12.20260521":
		errors.append("Unsupported region manifest schema_version")
	for key in ["manifest_type", "universe_id", "world_id", "region_id", "zones", "chunks"]:
		if not manifest.has(key):
			errors.append("Missing required region manifest field: %s" % key)
	if manifest.get("manifest_type", "") != "world_region":
		errors.append("manifest_type must be world_region")
	for chunk in manifest.get("chunks", []):
		for chunk_key in ["chunk_key", "zone_id", "width", "height", "tiles"]:
			if not chunk.has(chunk_key):
				errors.append("Missing required chunk field: %s" % chunk_key)
		for anchor in chunk.get("encounter_anchors", []):
			for anchor_key in ["encounter_id", "anchor_id", "zone_id", "combat_board_ref", "reward_authority_class"]:
				if not anchor.has(anchor_key):
					errors.append("Missing encounter anchor field: %s" % anchor_key)
			if anchor.get("reward_authority_class", "") == "client_authoritative":
				errors.append("Encounter anchors cannot be client_authoritative for rewards")
		if chunk.has("content_hash") and not _is_sha256_hash(str(chunk.get("content_hash", ""))):
			errors.append("Chunk content_hash must be sha256:<64 hex>")
	return {"ok": errors.is_empty(), "errors": errors, "authority": "REGION_MANIFEST_REQUIRES_CANON_VERIFICATION"}

func _normalize_tile(tile: Dictionary) -> Dictionary:
	return {
		"x": int(tile.get("x", 0)),
		"y": int(tile.get("y", 0)),
		"terrain": str(tile.get("terrain", "unknown")),
		"movement_cost": int(tile.get("movement_cost", 1)),
		"blocked": bool(tile.get("blocked", false)),
		"hazard": str(tile.get("hazard", "none")),
		"interaction": str(tile.get("interaction", "none"))
	}

func _project_minimap_summary(chunk: Dictionary) -> Dictionary:
	return {
		"chunk_key": chunk.get("chunk_key", ""),
		"zone_id": chunk.get("zone_id", ""),
		"safety": chunk.get("safety", "unknown"),
		"poi_count": chunk.get("poi_anchors", []).size(),
		"encounter_count": chunk.get("encounter_anchors", []).size(),
		"hidden_content_omitted": true
	}

func _build_minimap_cell(chunk: Dictionary) -> Dictionary:
	var coordinate: Dictionary = chunk.get("coordinate", {})
	var chunk_key := str(chunk.get("chunk_key", ""))
	var safety := str(chunk.get("safety", "unknown"))
	var poi_count := int(chunk.get("poi_anchors", []).size())
	var encounter_count := int(chunk.get("encounter_anchors", []).size())
	return {
		"chunk_key": chunk_key,
		"zone_id": str(chunk.get("zone_id", "")),
		"safety": safety,
		"chunk_x": int(coordinate.get("chunk_x", 0)),
		"chunk_y": int(coordinate.get("chunk_y", 0)),
		"selected": chunk_key == selected_chunk_key,
		"symbol": _minimap_symbol(safety, poi_count, encounter_count),
		"color_token": _minimap_color_token(safety),
		"poi_count": poi_count,
		"encounter_count": encounter_count,
		"hidden_content_omitted": true,
		"semantic_label": _minimap_cell_label(chunk_key, str(chunk.get("zone_id", "")), safety, poi_count, encounter_count, chunk_key == selected_chunk_key)
	}

func _sorted_chunks_for_minimap() -> Array:
	var chunks := []
	for chunk in loaded_chunks.values():
		chunks.append(chunk)
	chunks.sort_custom(func(left: Dictionary, right: Dictionary) -> bool:
		var left_coord: Dictionary = left.get("coordinate", {})
		var right_coord: Dictionary = right.get("coordinate", {})
		var left_y := int(left_coord.get("chunk_y", 0))
		var right_y := int(right_coord.get("chunk_y", 0))
		if left_y == right_y:
			return int(left_coord.get("chunk_x", 0)) < int(right_coord.get("chunk_x", 0))
		return left_y < right_y
	)
	return chunks

func _minimap_bounds() -> Dictionary:
	if loaded_chunks.is_empty():
		return {"width": 1, "height": 1}
	var min_x := 0
	var max_x := 0
	var min_y := 0
	var max_y := 0
	var first := true
	for chunk in loaded_chunks.values():
		var coordinate: Dictionary = chunk.get("coordinate", {})
		var chunk_x := int(coordinate.get("chunk_x", 0))
		var chunk_y := int(coordinate.get("chunk_y", 0))
		if first:
			min_x = chunk_x
			max_x = chunk_x
			min_y = chunk_y
			max_y = chunk_y
			first = false
			continue
		min_x = min(min_x, chunk_x)
		max_x = max(max_x, chunk_x)
		min_y = min(min_y, chunk_y)
		max_y = max(max_y, chunk_y)
	return {"width": max_x - min_x + 1, "height": max_y - min_y + 1}

func _minimap_symbol(safety: String, poi_count: int, encounter_count: int) -> String:
	if encounter_count > 0:
		return "!"
	if poi_count > 0:
		return "+"
	if safety == "hardcore":
		return "H"
	if safety == "hostile" or safety == "war":
		return "W"
	if safety == "frontier":
		return "F"
	return "."

func _minimap_color_token(safety: String) -> String:
	if safety == "safe":
		return "safe_green"
	if safety == "frontier":
		return "frontier_gold"
	if safety == "hostile" or safety == "war":
		return "hostile_red"
	if safety == "hardcore":
		return "hardcore_violet"
	return "unknown_gray"

func _minimap_color(safety: String) -> Color:
	if safety == "safe":
		return Color(0.72, 0.92, 0.72)
	if safety == "frontier":
		return Color(0.96, 0.78, 0.38)
	if safety == "hostile" or safety == "war":
		return Color(0.95, 0.45, 0.42)
	if safety == "hardcore":
		return Color(0.74, 0.55, 0.95)
	return Color(0.82, 0.82, 0.82)

func _minimap_legend(safety_counts: Dictionary) -> Array[Dictionary]:
	return [
		_minimap_legend_entry("encounter", "!", "encounter_marker", "encounter_anchor_present", _has_minimap_encounters()),
		_minimap_legend_entry("poi", "+", "poi_marker", "point_of_interest_present", _has_minimap_pois()),
		_minimap_legend_entry("safe", ".", "safe_green", "safe_chunk", int(safety_counts.get("safe", 0)) > 0),
		_minimap_legend_entry("frontier", "F", "frontier_gold", "frontier_warning_chunk", int(safety_counts.get("frontier", 0)) > 0),
		_minimap_legend_entry("hostile", "W", "hostile_red", "hostile_or_war_chunk", int(safety_counts.get("hostile", 0)) > 0 or int(safety_counts.get("war", 0)) > 0),
		_minimap_legend_entry("hardcore", "H", "hardcore_violet", "hardcore_chunk", int(safety_counts.get("hardcore", 0)) > 0)
	]

func _minimap_legend_entry(kind: String, symbol: String, color_token: String, meaning: String, present: bool) -> Dictionary:
	return {
		"kind": kind,
		"symbol": symbol,
		"color_token": color_token,
		"meaning": meaning,
		"present_in_loaded_chunks": present
	}

func _minimap_legend_text(legend: Array) -> String:
	var parts: Array[String] = []
	for entry in legend:
		if entry is Dictionary:
			parts.append("%s %s" % [entry.get("symbol", "?"), entry.get("meaning", "unknown")])
	return " | ".join(parts)

func _minimap_cell_label(chunk_key: String, zone_id: String, safety: String, poi_count: int, encounter_count: int, selected: bool) -> String:
	var selected_text := "selected" if selected else "available"
	return "%s chunk %s in %s safety %s, %d points of interest, %d encounter anchors" % [selected_text, chunk_key, zone_id, safety, poi_count, encounter_count]

func _minimap_selected_label(selected_chunk: String) -> String:
	if selected_chunk.is_empty():
		return "no selected minimap chunk"
	return "selected minimap chunk: %s" % selected_chunk

func _has_minimap_encounters() -> bool:
	for cell in minimap_render_cells:
		if int(cell.get("encounter_count", 0)) > 0:
			return true
	return false

func _has_minimap_pois() -> bool:
	for cell in minimap_render_cells:
		if int(cell.get("poi_count", 0)) > 0:
			return true
	return false

func _refresh_encounter_selection() -> void:
	selected_encounter_anchor = {}
	for anchor in current_chunk().get("encounter_anchors", []):
		selected_encounter_anchor = anchor.duplicate(true)
		return

func _zone_by_id(zone_id: String) -> Dictionary:
	for zone in region_manifest.get("zones", []):
		if str(zone.get("zone_id", "")) == zone_id:
			return zone
	return {}

func _tile_text(tile: Dictionary) -> String:
	if bool(tile.get("blocked", false)):
		return "#"
	var terrain := str(tile.get("terrain", "?"))
	var interaction := str(tile.get("interaction", "none"))
	if interaction == "encounter":
		return "!"
	if interaction == "poi":
		return "+"
	if interaction == "travel" or interaction == "route":
		return ">"
	return terrain.substr(0, min(3, terrain.length()))

func _localized(key: String, fallback: String = "") -> String:
	return _localization.text(key, fallback)

func _is_sha256_hash(value: String) -> bool:
	if not value.begins_with("sha256:"):
		return false
	if value.length() != 71:
		return false
	for index in range(7, value.length()):
		var code := value.unicode_at(index)
		var is_digit := code >= 48 and code <= 57
		var is_lower_hex := code >= 97 and code <= 102
		var is_upper_hex := code >= 65 and code <= 70
		if not (is_digit or is_lower_hex or is_upper_hex):
			return false
	return true

func _stable_hash(value: Variant) -> String:
	var context := HashingContext.new()
	context.start(HashingContext.HASH_SHA256)
	context.update(JSON.stringify(value).to_utf8_buffer())
	return "sha256:" + context.finish().hex_encode()
