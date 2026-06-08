extends RefCounted
class_name Phase18CrashHookSmoke20260606

const SCHEMA_VERSION := "phase18.godot_crash_hook_smoke.v1"
const CHUNK_STRESS_SCHEMA_VERSION := "phase18.chunk_streaming_stress_telemetry.v1"
const MINIMAP_RENDER_SCHEMA_VERSION := "phase18.minimap_render_telemetry.v1"
const VISUAL_SURFACE_SCHEMA_VERSION := "phase18.visual_surface_telemetry.v1"
const ORIGIN_RENDERER_SCHEMA_VERSION := "phase18.origin_renderer_telemetry.v1"
const AUTHORITY := "local_godot_crash_hook_smoke_not_deployed_telemetry"
const CHUNK_STRESS_AUTHORITY := "local_chunk_streaming_stress_telemetry_not_deployed"
const MINIMAP_RENDER_AUTHORITY := "local_minimap_render_telemetry_not_deployed"
const VISUAL_SURFACE_AUTHORITY := "local_visual_surface_telemetry_not_deployed"
const ORIGIN_RENDERER_AUTHORITY := "local_origin_renderer_telemetry_not_deployed"
const TELEMETRY_SCHEMA_VERSION := "phase18_20260521"
const REDACTED := "[REDACTED_SECRET]"

func build_crash_hook_payload(
	classification: String,
	severity: String,
	message: String,
	context_overrides: Dictionary = {},
	stack_frames: Array = []
) -> Dictionary:
	var context := _default_context()
	for key in context_overrides.keys():
		if _is_sensitive_key(str(key)):
			context[key] = REDACTED
		else:
			context[key] = _redact_value(context_overrides[key])
	var safe_stack := []
	for frame in stack_frames:
		safe_stack.append(_redact_string(str(frame)).left(160))
	context["normalized_stack"] = "\n".join(safe_stack)
	var telemetry_report := {
		"schema_version": TELEMETRY_SCHEMA_VERSION,
		"classification": classification,
		"severity": severity,
		"message": _redact_string(message),
		"repro_steps": "",
		"context": context,
		"attachments": [],
	}
	var payload := {
		"schema_version": SCHEMA_VERSION,
		"authority": AUTHORITY,
		"canonical_authority": false,
		"settlement_authority": false,
		"source_map_evidence_required": true,
		"symbol_artifact_required": true,
		"telemetry_report": telemetry_report,
		"stack_frame_count": safe_stack.size(),
		"normalized_stack": "\n".join(safe_stack),
		"warnings": [
			"crash_hook_smoke_is_local_only",
			"source_map_symbol_upload_required_for_production",
		],
	}
	payload["crash_hook_hash"] = _stable_hash(payload)
	return payload

func build_chunk_streaming_stress_payload(stress_snapshot: Dictionary, context_overrides: Dictionary = {}) -> Dictionary:
	var context := _default_context()
	context["world_checkpoint"] = "phase12_chunk_streaming_stress"
	context["last_zone_id"] = _redact_string(str(stress_snapshot.get("origin_chunk_key", "unknown")))
	context["last_chunk_id"] = _redact_string(str(stress_snapshot.get("origin_chunk_key", "unknown")))
	for key in context_overrides.keys():
		if _is_sensitive_key(str(key)):
			context[key] = REDACTED
		else:
			context[key] = _redact_value(context_overrides[key])
	var blockers := _string_array(stress_snapshot.get("blockers", []))
	var severity := "info"
	if not blockers.is_empty():
		severity = "warning"
	var chunk_summary := {
		"source_schema_version": str(stress_snapshot.get("schema_version", "")),
		"source_stress_hash": str(stress_snapshot.get("stress_hash", "")),
		"origin_chunk_key": _redact_string(str(stress_snapshot.get("origin_chunk_key", ""))),
		"loaded_chunk_count": int(stress_snapshot.get("loaded_chunk_count", 0)),
		"tile_count": int(stress_snapshot.get("tile_count", 0)),
		"anchor_count": int(stress_snapshot.get("anchor_count", 0)),
		"minimap_cell_count": int(stress_snapshot.get("minimap_cell_count", 0)),
		"estimated_bytes": int(stress_snapshot.get("estimated_bytes", 0)),
		"max_loaded_chunks": int(stress_snapshot.get("max_loaded_chunks", 0)),
		"max_estimated_bytes": int(stress_snapshot.get("max_estimated_bytes", 0)),
		"max_minimap_cells": int(stress_snapshot.get("max_minimap_cells", 0)),
		"ok": bool(stress_snapshot.get("ok", false)),
		"blockers": blockers,
		"checks": _string_array(stress_snapshot.get("checks", [])),
	}
	var telemetry_report := {
		"schema_version": TELEMETRY_SCHEMA_VERSION,
		"classification": "phase12_chunk_streaming_stress",
		"severity": severity,
		"message": "Phase 12 chunk streaming stress snapshot captured for local diagnostics",
		"repro_steps": "",
		"context": context,
		"attachments": [],
	}
	var payload := {
		"schema_version": CHUNK_STRESS_SCHEMA_VERSION,
		"authority": CHUNK_STRESS_AUTHORITY,
		"canonical_authority": false,
		"settlement_authority": false,
		"telemetry_report": telemetry_report,
		"chunk_streaming_stress": chunk_summary,
		"can_apply_rewards": false,
		"can_settle_location": false,
		"can_upload_to_production": false,
		"warnings": [
			"chunk_streaming_stress_telemetry_is_local_diagnostic_only",
			"loaded_chunks_are_client_cache_not_canonical_world_state",
			"production_telemetry_upload_requires_deployed_privacy_approval"
		],
	}
	payload["chunk_streaming_stress_telemetry_hash"] = _stable_hash(payload)
	return payload

func build_minimap_render_payload(minimap_snapshot: Dictionary, context_overrides: Dictionary = {}) -> Dictionary:
	var context := _default_context()
	context["world_checkpoint"] = "phase12_minimap_render"
	context["last_chunk_id"] = _redact_string(str(minimap_snapshot.get("selected_chunk_key", "unknown")))
	for key in context_overrides.keys():
		if _is_sensitive_key(str(key)):
			context[key] = REDACTED
		else:
			context[key] = _redact_value(context_overrides[key])
	var cells := []
	for cell in minimap_snapshot.get("cells", []):
		if cell is Dictionary:
			cells.append({
				"chunk_key": _redact_string(str(cell.get("chunk_key", ""))),
				"zone_id": _redact_string(str(cell.get("zone_id", ""))),
				"safety": str(cell.get("safety", "unknown")),
				"symbol": str(cell.get("symbol", "?")),
				"color_token": str(cell.get("color_token", "unknown")),
				"selected": bool(cell.get("selected", false)),
				"semantic_label": _redact_string(str(cell.get("semantic_label", ""))),
				"poi_count": int(cell.get("poi_count", 0)),
				"encounter_count": int(cell.get("encounter_count", 0)),
				"hidden_content_omitted": bool(cell.get("hidden_content_omitted", true)),
			})
	var severity := "info"
	if int(minimap_snapshot.get("cell_count", 0)) <= 0:
		severity = "warning"
	var minimap_summary := {
		"source_schema_version": str(minimap_snapshot.get("schema_version", "")),
		"source_minimap_render_hash": str(minimap_snapshot.get("minimap_render_hash", "")),
		"source_legend_hash": str(minimap_snapshot.get("legend_hash", "")),
		"selected_chunk_key": _redact_string(str(minimap_snapshot.get("selected_chunk_key", ""))),
		"selected_cell_label": _redact_string(str(minimap_snapshot.get("selected_cell_label", ""))),
		"cell_count": int(minimap_snapshot.get("cell_count", 0)),
		"bounds": minimap_snapshot.get("bounds", {}).duplicate(true) if minimap_snapshot.get("bounds", {}) is Dictionary else {},
		"safety_counts": minimap_snapshot.get("safety_counts", {}).duplicate(true) if minimap_snapshot.get("safety_counts", {}) is Dictionary else {},
		"legend": minimap_snapshot.get("legend", []).duplicate(true) if minimap_snapshot.get("legend", []) is Array else [],
		"cells": cells,
		"visual_rule": str(minimap_snapshot.get("visual_rule", "")),
		"accessibility_rule": str(minimap_snapshot.get("accessibility_rule", "")),
		"semantic_rule": str(minimap_snapshot.get("semantic_rule", "")),
	}
	var telemetry_report := {
		"schema_version": TELEMETRY_SCHEMA_VERSION,
		"classification": "phase12_minimap_render",
		"severity": severity,
		"message": "Phase 12 minimap render snapshot captured for local diagnostics",
		"repro_steps": "",
		"context": context,
		"attachments": [],
	}
	var payload := {
		"schema_version": MINIMAP_RENDER_SCHEMA_VERSION,
		"authority": MINIMAP_RENDER_AUTHORITY,
		"canonical_authority": false,
		"settlement_authority": false,
		"telemetry_report": telemetry_report,
		"minimap_render": minimap_summary,
		"can_settle_location": false,
		"can_reveal_hidden_content": false,
		"can_upload_to_production": false,
		"warnings": [
			"minimap_render_telemetry_is_local_diagnostic_only",
			"minimap_cells_are_client_cache_not_canonical_world_state",
			"production_telemetry_upload_requires_deployed_privacy_approval"
		],
	}
	payload["minimap_render_telemetry_hash"] = _stable_hash(payload)
	return payload

func build_visual_surface_payload(surface_payload: Dictionary, context_overrides: Dictionary = {}) -> Dictionary:
	var context := _default_context()
	context["world_checkpoint"] = "phase14_visual_surface"
	context["last_zone_id"] = _redact_string(str(surface_payload.get("selected_cell_label", "unknown")))
	for key in context_overrides.keys():
		if _is_sensitive_key(str(key)):
			context[key] = REDACTED
		else:
			context[key] = _redact_value(context_overrides[key])
	var legend := []
	if surface_payload.get("legend", []) is Array:
		for entry in surface_payload.get("legend", []):
			if entry is Dictionary:
				legend.append({
					"symbol": str(entry.get("symbol", "")),
					"label": _redact_string(str(entry.get("label", ""))),
				})
	var severity := "info"
	if str(surface_payload.get("display_rule", "")) != "symbol_label_tooltip_not_color_only":
		severity = "warning"
	var visual_summary := {
		"source_schema_version": str(surface_payload.get("schema_version", "")),
		"source_minimap_render_hash": str(surface_payload.get("source_minimap_render_hash", "")),
		"source_legend_hash": str(surface_payload.get("source_legend_hash", "")),
		"source_visual_surface_hash": str(surface_payload.get("minimap_legend_payload_hash", "")),
		"selected_cell_label": _redact_string(str(surface_payload.get("selected_cell_label", ""))),
		"display_rule": str(surface_payload.get("display_rule", "")),
		"hidden_content_omitted": bool(surface_payload.get("hidden_content_omitted", true)),
		"legend": legend,
	}
	var telemetry_report := {
		"schema_version": TELEMETRY_SCHEMA_VERSION,
		"classification": "phase14_visual_surface",
		"severity": severity,
		"message": "Phase 14 visual surface snapshot captured for local diagnostics",
		"repro_steps": "",
		"context": context,
		"attachments": [],
	}
	var payload := {
		"schema_version": VISUAL_SURFACE_SCHEMA_VERSION,
		"authority": VISUAL_SURFACE_AUTHORITY,
		"canonical_authority": false,
		"settlement_authority": false,
		"telemetry_report": telemetry_report,
		"visual_surface": visual_summary,
		"can_approve_final_art": false,
		"can_reveal_hidden_content": false,
		"can_upload_to_production": false,
		"warnings": [
			"visual_surface_telemetry_is_local_diagnostic_only",
			"phase14_visual_surface_is_presentation_evidence_not_final_art",
			"production_telemetry_upload_requires_deployed_privacy_approval"
		],
	}
	payload["visual_surface_telemetry_hash"] = _stable_hash(payload)
	return payload

func build_origin_renderer_payload(renderer_snapshot: Dictionary, context_overrides: Dictionary = {}) -> Dictionary:
	var context := _default_context()
	context["world_checkpoint"] = "phase21_origin_start_renderer"
	context["last_zone_id"] = _redact_string(str(renderer_snapshot.get("area_id", "unknown")))
	context["last_chunk_id"] = _redact_string(str(renderer_snapshot.get("starting_area_id", renderer_snapshot.get("area_id", "unknown"))))
	for key in context_overrides.keys():
		if _is_sensitive_key(str(key)):
			context[key] = REDACTED
		else:
			context[key] = _redact_value(context_overrides[key])
	var pending_steps := _string_array(renderer_snapshot.get("pending_step_ids", []))
	var warning_actions := _string_array(renderer_snapshot.get("warning_actions_previewed", []))
	var severity := "info"
	if not bool(renderer_snapshot.get("ok", false)) or not pending_steps.is_empty():
		severity = "warning"
	var origin_summary := {
		"source_schema_version": str(renderer_snapshot.get("schema_version", "")),
		"source_origin_start_renderer_hash": str(renderer_snapshot.get("origin_start_renderer_hash", "")),
		"area_id": _redact_string(str(renderer_snapshot.get("area_id", ""))),
		"world_id": _redact_string(str(renderer_snapshot.get("world_id", ""))),
		"rendered_by_reusable_scene": bool(renderer_snapshot.get("rendered_by_reusable_scene", false)),
		"all_renderer_controls_present": bool(renderer_snapshot.get("all_renderer_controls_present", false)),
		"completed_step_count": int(renderer_snapshot.get("completed_step_ids", []).size()) if renderer_snapshot.get("completed_step_ids", []) is Array else 0,
		"pending_step_ids": pending_steps,
		"encounter_ready": bool(renderer_snapshot.get("encounter_ready", false)),
		"encounter_resolved_preview": bool(renderer_snapshot.get("encounter_resolved_preview", false)),
		"warning_actions_previewed": warning_actions,
		"high_risk_confirmation_required": bool(renderer_snapshot.get("high_risk_confirmation_required", false)),
		"requires_validator_review_for_official_completion": bool(renderer_snapshot.get("requires_validator_review_for_official_completion", true)),
	}
	var telemetry_report := {
		"schema_version": TELEMETRY_SCHEMA_VERSION,
		"classification": "phase21_origin_renderer",
		"severity": severity,
		"message": "Phase 21 origin renderer snapshot captured for local diagnostics",
		"repro_steps": "",
		"context": context,
		"attachments": [],
	}
	var payload := {
		"schema_version": ORIGIN_RENDERER_SCHEMA_VERSION,
		"authority": ORIGIN_RENDERER_AUTHORITY,
		"canonical_authority": false,
		"settlement_authority": false,
		"telemetry_report": telemetry_report,
		"origin_renderer": origin_summary,
		"can_apply_origin_completion": false,
		"can_apply_rewards": false,
		"can_apply_reputation": false,
		"can_upload_to_production": false,
		"warnings": [
			"origin_renderer_telemetry_is_local_diagnostic_only",
			"origin_tutorial_progress_is_preview_not_canonical_state",
			"production_telemetry_upload_requires_deployed_privacy_approval"
		],
	}
	payload["origin_renderer_telemetry_hash"] = _stable_hash(payload)
	return payload

func _default_context() -> Dictionary:
	return {
		"app_version": "0.0.0-phase21",
		"engine_version": "Godot 4.x scaffold",
		"protocol_version": "phase21",
		"build_channel": "dev",
		"chain_network": "not_connected",
		"canon_manifest_hash": "unknown",
		"gui_manifest_hash": "unknown",
		"world_checkpoint": "unknown",
		"last_zone_id": "unknown",
		"last_chunk_id": "unknown",
		"content_pack_status": "unknown",
		"on_chain": false,
		"attachment_consent": false,
		"recent_log_buffer": [],
	}

func _redact_value(value: Variant) -> Variant:
	if typeof(value) == TYPE_STRING:
		return _redact_string(value)
	if typeof(value) == TYPE_ARRAY:
		var redacted_array := []
		for item in value:
			redacted_array.append(_redact_value(item))
		return redacted_array
	if typeof(value) == TYPE_DICTIONARY:
		var redacted_dict := {}
		for key in value.keys():
			var lowered_key := str(key).to_lower()
			if _is_sensitive_key(lowered_key):
				redacted_dict[key] = REDACTED
			else:
				redacted_dict[key] = _redact_value(value[key])
		return redacted_dict
	return value

func _redact_string(value: String) -> String:
	var lowered := value.to_lower()
	for marker in _secret_markers():
		if lowered.find(marker) >= 0:
			return REDACTED
	return value

func _string_array(value: Variant) -> Array[String]:
	var output: Array[String] = []
	if value is Array:
		for item in value:
			output.append(_redact_string(str(item)))
	return output

func _is_sensitive_key(key: String) -> bool:
	var lowered := key.to_lower()
	return lowered.find("private") >= 0 or lowered.find("seed") >= 0 or lowered.find("token") >= 0

func _secret_markers() -> Array:
	return [
		"private" + "_key",
		"private" + " key",
		"seed" + " phrase",
		"seed" + "_phrase",
		"mnemo" + "nic",
		"author" + "ization:",
		"bea" + "rer ",
		"auth" + "_token",
		"access" + "_token",
		"session" + "_cookie",
		"x-api" + "-key",
		"wallet" + " secret",
	]

func _stable_hash(value: Variant) -> String:
	return "sha256:" + JSON.stringify(_canonicalize(value)).sha256_text()

func _canonicalize(value: Variant) -> Variant:
	if typeof(value) == TYPE_DICTIONARY:
		var result := {}
		var keys: Array = value.keys()
		keys.sort()
		for key in keys:
			result[key] = _canonicalize(value[key])
		return result
	if typeof(value) == TYPE_ARRAY:
		var result_array := []
		for item in value:
			result_array.append(_canonicalize(item))
		return result_array
	return value
