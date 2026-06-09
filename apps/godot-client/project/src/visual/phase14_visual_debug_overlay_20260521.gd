extends Control
class_name Phase14VisualDebugOverlay20260521

const Phase21RepoLocalization = preload("res://src/runtime/Phase21RepoLocalization.gd")

const DEFAULT_VISUAL_MANIFEST := {
	"manifest_version": "phase14-20260521-dev",
	"manifest_id": "dev_visual_identity_phase14",
	"phase": "14",
	"authority_boundary": {
		"presentation_only": true,
		"cannot_control": [
			"xp",
			"loot",
			"ownership",
			"combat_results",
			"canon_activation",
			"governance_outcomes",
			"item_minting",
			"randomness"
		]
	},
	"style_tokens": {
		"theme_family": "original-retro-tactical-science-fantasy",
		"semantic_colors": [
			"safe",
			"frontier",
			"hostile",
			"hardcore",
			"bounty",
			"contraband",
			"canonical",
			"proposal",
			"warning",
			"danger",
			"success",
			"neutral"
		],
		"rarity_tokens": ["common", "uncommon", "rare", "epic", "legendary", "relic"],
		"typography_tokens": ["ui_body", "ui_title", "numeric_log", "warning_header"]
	},
	"warning_states": [
		"hostile_zone",
		"hardcore_zone",
		"lootable_arena",
		"bounty_marked",
		"contraband",
		"at_risk_inventory",
		"corpse_escrow",
		"ghost_guardian",
		"proposal_non_canon",
		"canon_activation"
	],
	"ui_surfaces": [
		"tactical_combat",
		"universe_map",
		"character_sheet",
		"inventory_storage",
		"governance",
		"warning_modal"
	],
	"asset_packs": [
		{
			"pack_id": "dev_ui_icons_phase14",
			"status": "local_native_review_asset",
			"content_hash": "sha256:d745e2d95c98555fda647a50c85120e6c7ba247877f5df40af6a55c129146a3e"
		},
		{
			"pack_id": "dev_warning_frames_phase14",
			"status": "local_native_review_asset",
			"content_hash": "sha256:fb1a5b6d452695c8df5f263b9b4527e0abd3f19ab00e0471acf4df5f90d58ef6"
		}
	],
	"accessibility": {
		"color_only_indicators_allowed": false,
		"supports_reduced_motion": true,
		"supports_high_contrast": true,
		"supports_scalable_text": true
	}
}

const REQUIRED_WARNING_STATES := [
	"hostile_zone",
	"hardcore_zone",
	"lootable_arena",
	"bounty_marked",
	"contraband",
	"at_risk_inventory",
	"corpse_escrow",
	"ghost_guardian",
	"proposal_non_canon",
	"canon_activation"
]

const AUTHORITY_PROHIBITIONS := [
	"xp",
	"loot",
	"ownership",
	"combat_results",
	"canon_activation",
	"governance_outcomes"
]

var visual_state_summary: Dictionary = {}
var visual_manifest: Dictionary = {}
var last_warning_payload: Dictionary = {}
var theme_resource_report: Dictionary = {}
var _localization := Phase21RepoLocalization.new()

var _layout: VBoxContainer
var _title_label: Label
var _authority_label: Label
var _warning_label: Label
var _accessibility_label: Label
var _asset_label: Label

func _ready() -> void:
	_build_ui()
	load_visual_manifest(DEFAULT_VISUAL_MANIFEST)

func set_visual_state_summary(summary: Dictionary) -> void:
	visual_state_summary = summary.duplicate(true)
	if summary.has("manifest"):
		load_visual_manifest(summary.get("manifest", {}))
	else:
		_redraw()

func load_visual_manifest(manifest: Dictionary) -> Dictionary:
	_build_ui()
	visual_manifest = manifest.duplicate(true)
	visual_state_summary = _build_summary(visual_manifest)
	theme_resource_report = build_theme_resource_report(visual_manifest)
	if visual_state_summary.get("missing_warning_states", []).is_empty():
		last_warning_payload = build_warning_payload("hostile_zone", ["equipped_field_tool"], visual_manifest.get("manifest_version", "unknown"))
	_redraw()
	return visual_state_summary.duplicate(true)

func build_theme_resource_report(manifest: Dictionary) -> Dictionary:
	var style_tokens: Dictionary = manifest.get("style_tokens", {})
	var accessibility: Dictionary = manifest.get("accessibility", {})
	var semantic_colors: Array = style_tokens.get("semantic_colors", [])
	var rarity_tokens: Array = style_tokens.get("rarity_tokens", [])
	var typography_tokens: Array = style_tokens.get("typography_tokens", [])
	var blockers: Array[String] = []
	var warnings: Array[String] = []
	for required_color in ["safe", "hostile", "hardcore", "bounty", "contraband", "warning", "danger", "success", "neutral"]:
		if not semantic_colors.has(required_color):
			blockers.append("theme_missing_semantic_color:" + required_color)
	for required_type in ["ui_body", "ui_title", "numeric_log", "warning_header"]:
		if not typography_tokens.has(required_type):
			blockers.append("theme_missing_typography_token:" + required_type)
	if rarity_tokens.size() < 6:
		blockers.append("theme_missing_rarity_tiers")
	if accessibility.get("color_only_indicators_allowed", true) != false:
		blockers.append("theme_allows_color_only_risk")
	if accessibility.get("supports_high_contrast", false) != true:
		blockers.append("theme_missing_high_contrast_support")
	if accessibility.get("supports_scalable_text", false) != true:
		blockers.append("theme_missing_scalable_text_support")
	var asset_statuses: Array[String] = []
	for pack in manifest.get("asset_packs", []):
		var status := str(pack.get("status", ""))
		asset_statuses.append(status)
		if status == "" or status == "placeholder":
			blockers.append("theme_asset_pack_not_reviewable:" + str(pack.get("pack_id", "unknown")))
		elif status != "local_native_review_asset" and status != "externally_approved_production_asset":
			warnings.append("theme_asset_pack_status_unrecognized:" + str(pack.get("pack_id", "unknown")))
	var report := {
		"schema_version": "phase14.godot_theme_resource_report.v1",
		"authority": "LOCAL_THEME_RESOURCE_EVIDENCE_NOT_FINAL_ART",
		"theme_family": style_tokens.get("theme_family", ""),
		"semantic_color_count": semantic_colors.size(),
		"rarity_token_count": rarity_tokens.size(),
		"typography_token_count": typography_tokens.size(),
		"asset_pack_statuses": asset_statuses,
		"high_contrast_supported": accessibility.get("supports_high_contrast", false),
		"scalable_text_supported": accessibility.get("supports_scalable_text", false),
		"color_only_indicators_allowed": accessibility.get("color_only_indicators_allowed", true),
		"canonical_authority": false,
		"settlement_authority": false,
		"final_art_approval": false,
		"blockers": _dedupe(blockers),
		"warnings": _dedupe(warnings)
	}
	report["theme_resource_hash"] = _stable_hash(report)
	report["ok"] = report.get("blockers", []).is_empty()
	return report

func build_warning_payload(state: String, risk_items: Array = [], ruleset_version: String = "unknown") -> Dictionary:
	return {
		"state": state,
		"headline": _headline_for_state(state),
		"risk_items": risk_items.duplicate(true),
		"ruleset_version": ruleset_version,
		"requires_confirmation": state in ["hostile_zone", "hardcore_zone", "lootable_arena", "contraband"],
		"display_rule": "icon_plus_label_plus_text_not_color_only",
		"presentation_only": true,
		"canonical_authority": false
	}

func visual_snapshot() -> Dictionary:
	return {
		"manifest": visual_manifest.duplicate(true),
		"summary": visual_state_summary.duplicate(true),
		"theme_resource_report": theme_resource_report.duplicate(true),
		"last_warning_payload": last_warning_payload.duplicate(true),
		"authority": "PRESENTATION_ONLY_NOT_CANONICAL",
		"canonical_authority": false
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
	_layout.name = "VisualDebugLayout"
	_layout.add_theme_constant_override("separation", 6)
	add_child(_layout)
	_title_label = Label.new()
	_title_label.name = "TitleLabel"
	_layout.add_child(_title_label)
	_authority_label = Label.new()
	_authority_label.name = "AuthorityLabel"
	_layout.add_child(_authority_label)
	_warning_label = Label.new()
	_warning_label.name = "WarningLabel"
	_layout.add_child(_warning_label)
	_accessibility_label = Label.new()
	_accessibility_label.name = "AccessibilityLabel"
	_layout.add_child(_accessibility_label)
	_asset_label = Label.new()
	_asset_label.name = "AssetLabel"
	_layout.add_child(_asset_label)

func _build_summary(manifest: Dictionary) -> Dictionary:
	var errors: Array[String] = []
	var missing_warning_states: Array[String] = []
	var boundary: Dictionary = manifest.get("authority_boundary", {})
	var cannot_control: Array = boundary.get("cannot_control", [])
	if manifest.get("phase", "") != "14":
		errors.append("phase14_visual_manifest_phase_mismatch")
	if boundary.get("presentation_only", false) != true:
		errors.append("phase14_visual_manifest_not_presentation_only")
	for field in AUTHORITY_PROHIBITIONS:
		if not cannot_control.has(field):
			errors.append("phase14_visual_manifest_missing_authority_boundary:" + field)
	for state in REQUIRED_WARNING_STATES:
		if not manifest.get("warning_states", []).has(state):
			missing_warning_states.append(state)
	var accessibility: Dictionary = manifest.get("accessibility", {})
	if accessibility.get("color_only_indicators_allowed", true) != false:
		errors.append("phase14_visual_manifest_allows_color_only_risk")
	for flag in ["supports_reduced_motion", "supports_high_contrast", "supports_scalable_text"]:
		if accessibility.get(flag, false) != true:
			errors.append("phase14_visual_manifest_missing_accessibility:" + flag)
	for pack in manifest.get("asset_packs", []):
		if not _is_sha256(str(pack.get("content_hash", ""))):
			errors.append("phase14_visual_asset_pack_hash_invalid:" + str(pack.get("pack_id", "unknown")))
	var trusted_record_report := _verify_local_trusted_record(manifest)
	if trusted_record_report.get("ok", false) != true:
		errors.append("phase14_visual_manifest_trusted_record_invalid")
	return {
		"schema_version": "phase14.visual_runtime_summary.v1",
		"manifest_id": manifest.get("manifest_id", ""),
		"theme_family": manifest.get("style_tokens", {}).get("theme_family", ""),
		"presentation_only": boundary.get("presentation_only", false),
		"trusted_record": trusted_record_report,
		"canonical_authority": false,
		"warning_state_count": manifest.get("warning_states", []).size(),
		"missing_warning_states": missing_warning_states,
		"ui_surface_count": manifest.get("ui_surfaces", []).size(),
		"asset_pack_count": manifest.get("asset_packs", []).size(),
		"reviewable_asset_pack_count": _reviewable_asset_pack_count(manifest.get("asset_packs", [])),
		"accessibility": accessibility.duplicate(true),
		"errors": errors,
		"ok": errors.is_empty() and missing_warning_states.is_empty()
	}

func _verify_local_trusted_record(manifest: Dictionary) -> Dictionary:
	var errors: Array[String] = []
	var record: Variant = manifest.get("trusted_record", manifest.get("trustedRecord", null))
	if typeof(record) != TYPE_DICTIONARY:
		record = {}
		return {
			"schema_version": "phase14.local_visual_manifest_trusted_record_check.v1",
			"authority": "LOCAL_VISUAL_MANIFEST_TRUSTED_RECORD_CHECK_NOT_CANONICAL",
			"canonical_authority": false,
			"settlement_authority": false,
			"ok": true,
			"errors": [],
			"warnings": ["trusted_record_missing_or_non_dict"],
			"trust_root_id": "",
			"algorithm": "",
			"signature_scope": "",
			"signed_payload_hash": "",
			"computed_payload_hash": _visual_manifest_payload_hash(manifest),
			"public_key": "",
			"signature": "",
			"local_fixture_only": true,
		}
	record = Dictionary(record)
	var schema_version: String = _record_value(record, ["schema_version", "schemaVersion"])
	var trust_root_id: String = _record_value(record, ["trust_root_id", "trustRootId"])
	var algorithm: String = _record_value(record, ["algorithm"])
	var signature_scope: String = _record_value(record, ["signature_scope", "signatureScope"])
	var signed_payload_hash: String = _record_value(record, ["signed_payload_hash", "signedPayloadHash"])
	var public_key: String = _record_value(record, ["public_key", "public_key_id", "publicKey", "publicKeyId"])
	var signature: String = _record_value(record, ["signature", "signature_base64"])
	var local_fixture_only: bool = record.get("local_fixture_only", record.get("localFixtureOnly", false))
	var canonical_authority: bool = _record_value(record, ["canonical_authority", "canonicalAuthority"], true)
	var settlement_authority: bool = _record_value(record, ["settlement_authority", "settlementAuthority"], true)
	if schema_version != "phase21.local_manifest_trusted_record.v1":
		errors.append("trusted_record_schema_invalid")
	if trust_root_id != "local_non_production_test_root":
		errors.append("trusted_record_root_not_local_test")
	if algorithm != "ed25519_test_fixture" and algorithm != "ed25519-test-fixture":
		errors.append("trusted_record_algorithm_not_test_fixture")
	if signature_scope != "manifest_without_trusted_record" and signature_scope != "manifest_payload":
		errors.append("trusted_record_scope_invalid")
	if local_fixture_only != true:
		errors.append("trusted_record_not_marked_local_fixture")
	if canonical_authority != false:
		errors.append("trusted_record_claims_canonical_authority")
	if settlement_authority != false:
		errors.append("trusted_record_claims_settlement_authority")
	var payload_hash := _visual_manifest_payload_hash(manifest)
	var normalized_signed_payload_hash := _normalize_sha256(signed_payload_hash)
	if normalized_signed_payload_hash != "" and normalized_signed_payload_hash != payload_hash:
		errors.append("trusted_record_payload_hash_mismatch")
	if str(public_key).strip_edges() == "":
		errors.append("trusted_record_public_key_missing")
	if str(signature).strip_edges().length() < 32:
		errors.append("trusted_record_signature_missing")
	return {
		"schema_version": "phase14.local_visual_manifest_trusted_record_check.v1",
		"authority": "LOCAL_VISUAL_MANIFEST_TRUSTED_RECORD_CHECK_NOT_CANONICAL",
		"canonical_authority": false,
		"settlement_authority": false,
		"ok": errors.is_empty(),
		"errors": errors,
		"trust_root_id": trust_root_id,
		"algorithm": algorithm,
		"signature_scope": signature_scope,
		"signed_payload_hash": signed_payload_hash,
		"computed_payload_hash": payload_hash,
		"public_key": public_key,
	}

func _visual_manifest_payload_hash(manifest: Dictionary) -> String:
	var payload := manifest.duplicate(true)
	payload.erase("trusted_record")
	payload.erase("trustedRecord")
	return _stable_hash(payload)

func _redraw() -> void:
	if not is_instance_valid(_layout):
		return
	_title_label.text = "%s: %s" % [_localized("phase14.visual.title", "Visual Manifest"), visual_state_summary.get("manifest_id", "unloaded")]
	_authority_label.text = "%s: %s | Canon: %s" % [_localized("phase14.visual.authority", "Presentation only"), str(visual_state_summary.get("presentation_only", false)), str(visual_state_summary.get("canonical_authority", true))]
	_warning_label.text = "%s: %d | Missing: %d" % [_localized("phase14.visual.warning_states", "Warning states"), int(visual_state_summary.get("warning_state_count", 0)), visual_state_summary.get("missing_warning_states", []).size()]
	_accessibility_label.text = "%s: contrast=%s scale=%s reduced_motion=%s" % [
		_localized("phase14.visual.accessibility", "Accessibility"),
		str(visual_state_summary.get("accessibility", {}).get("supports_high_contrast", false)),
		str(visual_state_summary.get("accessibility", {}).get("supports_scalable_text", false)),
		str(visual_state_summary.get("accessibility", {}).get("supports_reduced_motion", false))
	]
	_asset_label.text = "%s: %d | Reviewable: %d | Theme: %s" % [
		_localized("phase14.visual.asset_packs", "Asset packs"),
		int(visual_state_summary.get("asset_pack_count", 0)),
		int(visual_state_summary.get("reviewable_asset_pack_count", 0)),
		"ready" if theme_resource_report.get("ok", false) else "blocked"
	]

func _headline_for_state(state: String) -> String:
	match state:
		"hostile_zone": return "Hostile Lootable PvP Area"
		"hardcore_zone": return "Hardcore Consequence Area"
		"lootable_arena": return "Consensual Lootable Arena Ruleset"
		"bounty_marked": return "Bounty Status Active"
		"contraband": return "Restricted Item / Local Law Warning"
		"at_risk_inventory": return "Inventory At Risk"
		"corpse_escrow": return "Corpse Escrow Active"
		"ghost_guardian": return "Ghost Guardian Protecting Loot"
		"proposal_non_canon": return "Proposal Preview - Not Canon"
		"canon_activation": return "Canon Activation Record"
		_: return "Universe Warning"

func _localized(key: String, fallback: String = "") -> String:
	return _localization.text(key, fallback)

func _is_sha256(value: String) -> bool:
	if not value.begins_with("sha256:"):
		return false
	var body := value.substr(7)
	if body.length() != 64:
		return false
	for i in range(body.length()):
		if not body.substr(i, 1).to_lower() in "0123456789abcdef":
			return false
	return true

func _reviewable_asset_pack_count(asset_packs: Array) -> int:
	var count := 0
	for pack in asset_packs:
		var status := str(pack.get("status", ""))
		if status == "local_native_review_asset" or status == "externally_approved_production_asset":
			count += 1
	return count

func _record_value(record: Dictionary, aliases: Array, fallback_boolean := false):
	for alias in aliases:
		if not record.has(alias):
			continue
		var value = record.get(alias)
		if value == null:
			continue
		if typeof(value) == TYPE_BOOL:
			if fallback_boolean:
				return value
			continue
		var text := str(value).strip_edges()
		if text != "":
			return text
	return true if fallback_boolean else ""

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

func _stable_hash(value: Variant) -> String:
	return "sha256:" + JSON.stringify(_canonicalize(value)).sha256_text()

func _canonicalize(value: Variant) -> Variant:
	if typeof(value) == TYPE_DICTIONARY:
		var keys: Array = value.keys()
		keys.sort()
		var output: Dictionary = {}
		for key in keys:
			output[str(key)] = _canonicalize(value[key])
		return output
	if typeof(value) == TYPE_ARRAY:
		var output_array: Array = []
		for item in value:
			output_array.append(_canonicalize(item))
		return output_array
	return value

func _dedupe(values: Array[String]) -> Array[String]:
	var seen := {}
	var output: Array[String] = []
	for value in values:
		if not seen.has(value):
			seen[value] = true
			output.append(value)
	return output
