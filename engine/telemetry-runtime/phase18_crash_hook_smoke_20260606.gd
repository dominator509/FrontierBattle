extends RefCounted
class_name Phase18CrashHookSmoke20260606

const SCHEMA_VERSION := "phase18.godot_crash_hook_smoke.v1"
const AUTHORITY := "local_godot_crash_hook_smoke_not_deployed_telemetry"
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
