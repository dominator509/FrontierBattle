# Phase 09 version 20260521. Scaffold runtime covered by the Godot headless phase runner.

extends RefCounted
class_name Phase09PlatformCapabilityDetector20260521

const AUTHORITY := "CLIENT_PLATFORM_CAPABILITY_DETECTION_NOT_CERTIFICATION"

const BASE_CAPABILITIES := [
	"manifest_hash_verification_v1",
	"warning_templates_v1",
	"offline_cached_gui_v1",
	"localization_v1",
	"controller_navigation_v1",
	"screen_reader_labels_v1",
	"scaled_text_v1",
	"high_contrast_v1"
]

const PLATFORM_CAPABILITIES := {
	"desktop": ["keyboard_mouse", "controller", "windowed_layout", "safe_area_layout"],
	"windows": ["keyboard_mouse", "controller", "windowed_layout", "safe_area_layout"],
	"linux": ["keyboard_mouse", "controller", "windowed_layout", "safe_area_layout"],
	"macos": ["keyboard_mouse", "controller", "windowed_layout", "safe_area_layout"],
	"web": ["keyboard_mouse", "touch_controls", "controller", "safe_area_layout", "coop_coep_web_smoke_v1"],
	"android": ["touch_controls", "controller", "safe_area_layout", "mobile_layout"],
	"ios": ["touch_controls", "controller", "safe_area_layout", "mobile_layout"]
}

func detect_capabilities(platform_id: String = "") -> Array[String]:
	return platform_capability_snapshot(platform_id).get("capabilities", [])

func has_required_capabilities(required: Array, available: Array) -> Dictionary:
	var missing: Array[String] = []
	for cap in required:
		if not available.has(str(cap)):
			missing.append(str(cap))
	return {
		"schema_version": "phase09.platform_capability_check.v1",
		"authority": AUTHORITY,
		"ok": missing.is_empty(),
		"missing": missing,
		"canonical_authority": false,
		"settlement_authority": false,
		"certification_authority": false
	}

func platform_capability_snapshot(platform_id: String = "") -> Dictionary:
	var normalized_platform := normalize_platform_id(platform_id)
	var caps: Array[String] = []
	for cap in BASE_CAPABILITIES:
		caps.append(str(cap))
	for cap in PLATFORM_CAPABILITIES.get(normalized_platform, PLATFORM_CAPABILITIES["desktop"]):
		if not caps.has(str(cap)):
			caps.append(str(cap))
	caps.sort()
	return {
		"schema_version": "phase09.platform_capability_snapshot.v1",
		"authority": AUTHORITY,
		"platform_id": normalized_platform,
		"capabilities": caps,
		"capability_count": caps.size(),
		"source": "godot_runtime_platform_profile",
		"canonical_authority": false,
		"settlement_authority": false,
		"certification_authority": false,
		"warnings": [
			"platform_capability_snapshot_is_local_runtime_evidence_not_store_certification",
			"platform_capability_snapshot_does_not_approve_manifest"
		]
	}

func manifest_support_report(manifest: Dictionary, platform_id: String = "") -> Dictionary:
	var snapshot := platform_capability_snapshot(platform_id)
	var required: Array = []
	for capability in manifest.get("required_capabilities", []):
		required.append(capability)
	var capability_check := has_required_capabilities(required, snapshot.get("capabilities", []))
	var allowed_platforms: Array = []
	for platform in manifest.get("platforms", []):
		allowed_platforms.append(normalize_platform_id(str(platform)))
	var platform_supported := allowed_platforms.is_empty() or allowed_platforms.has(str(snapshot.get("platform_id", "")))
	var blockers: Array[String] = []
	if not capability_check.get("ok", false):
		for missing_capability in capability_check.get("missing", []):
			blockers.append("missing_capability:%s" % str(missing_capability))
	if not platform_supported:
		blockers.append("platform_not_allowed:%s" % str(snapshot.get("platform_id", "")))
	if bool(manifest.get("canonical_authority", false)):
		blockers.append("manifest_claims_canonical_authority")
	if bool(manifest.get("settlement_authority", false)):
		blockers.append("manifest_claims_settlement_authority")
	return {
		"schema_version": "phase09.platform_manifest_support.v1",
		"authority": AUTHORITY,
		"platform_id": snapshot.get("platform_id", ""),
		"manifest_id": manifest.get("manifest_id", ""),
		"ok": blockers.is_empty(),
		"platform_supported": platform_supported,
		"capability_check": capability_check,
		"snapshot": snapshot,
		"blockers": blockers,
		"checks": _support_checks(blockers, platform_supported),
		"canonical_authority": false,
		"settlement_authority": false,
		"certification_authority": false
	}

func normalize_platform_id(platform_id: String) -> String:
	var normalized := platform_id.strip_edges().to_lower()
	if normalized == "":
		normalized = OS.get_name().strip_edges().to_lower()
	if normalized == "windows":
		return "windows"
	if normalized == "macos" or normalized == "mac os" or normalized == "macosx":
		return "macos"
	if normalized == "linux" or normalized == "freebsd" or normalized == "netbsd" or normalized == "openbsd":
		return "linux"
	if normalized == "html5" or normalized == "web":
		return "web"
	if normalized == "android":
		return "android"
	if normalized == "ios":
		return "ios"
	if normalized == "desktop":
		return "desktop"
	return "desktop"

func _support_checks(blockers: Array[String], platform_supported: bool) -> Array[String]:
	var checks: Array[String] = []
	if blockers.is_empty():
		checks.append("phase09_manifest_platform_supported")
		checks.append("phase09_manifest_required_capabilities_available")
	if platform_supported:
		checks.append("phase09_manifest_platform_allowed")
	checks.append("phase09_platform_capability_detection_preserves_non_canonical_boundary")
	return checks
