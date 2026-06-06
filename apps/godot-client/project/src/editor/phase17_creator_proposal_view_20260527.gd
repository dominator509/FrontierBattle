extends Control
class_name Phase17CreatorProposalView20260527

const Phase21RepoLocalization = preload("res://src/runtime/Phase21RepoLocalization.gd")

const NON_CANON_WARNING := "LOCAL / NON-CANONICAL CONTENT"
const REQUIRED_CAPABILITIES := ["content_validator", "proposal_packager"]
const REQUIRED_REQUIREMENTS := [
	"schema_validation",
	"asset_reference_validation",
	"canon_boundary_validation",
	"governance_review_before_activation"
]

const DEFAULT_CONTENT_PACK := {
	"schema_version": "phase17_20260521",
	"content_pack_id": "dev-local-content-pack-phase17",
	"content_pack_version": "0.0.1-dev",
	"creator_id": "dev_creator_identity_placeholder",
	"content_mode": "local_playtest_mod",
	"required_capabilities": ["local_mod_loader", "content_validator", "proposal_packager"],
	"canon_status": "local",
	"declares_no_canonical_effect": true,
	"manifest_hash": "sha256:7777777777777777777777777777777777777777777777777777777777777777",
	"asset_manifest_hash": "sha256:8888888888888888888888888888888888888888888888888888888888888888",
	"content_modules": [
		{"module_type": "map", "module_id": "dev-private-test-map", "content_hash": "sha256:9999999999999999999999999999999999999999999999999999999999999999"},
		{"module_type": "quest", "module_id": "dev-private-test-quest", "content_hash": "sha256:aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"}
	],
	"validation_requirements": REQUIRED_REQUIREMENTS,
	"warnings": [
		NON_CANON_WARNING,
		"No official XP, loot, ownership, bounty, hardcore, governance, or economy settlement will occur."
	],
	"governance_proposal_target": "",
	"activation_status": "not_submitted"
}

const DEFAULT_VALIDATION_REPORT := {
	"schema_version": "phase17_20260521",
	"content_pack_id": "dev-local-content-pack-phase17",
	"content_hash": "sha256:bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb",
	"asset_package_hash": "sha256:cccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccc",
	"can_submit_proposal": false,
	"canonical_activation_allowed": false,
	"findings": [
		{"severity": "info", "code": "LOCAL_CONTENT_NON_CANONICAL", "message": "Dev fixture remains local/private content and cannot activate canon."}
	],
	"governance_proposal_target": "",
	"validation_report_hash": "sha256:dddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddd"
}

var content_pack: Dictionary = {}
var validation_report: Dictionary = {}
var readiness_report: Dictionary = {}
var proposal_preview: Dictionary = {}
var _localization := Phase21RepoLocalization.new()

var _layout: VBoxContainer
var _title_label: Label
var _status_label: Label
var _module_label: Label
var _warning_label: Label
var _blocker_label: Label
var _proposal_label: Label

func _ready() -> void:
	_build_ui()
	load_content_pack(DEFAULT_CONTENT_PACK, DEFAULT_VALIDATION_REPORT)

func load_content_pack(next_content_pack: Dictionary, next_validation_report: Dictionary = {}) -> Dictionary:
	_build_ui()
	content_pack = next_content_pack.duplicate(true)
	validation_report = next_validation_report.duplicate(true)
	readiness_report = evaluate_readiness()
	proposal_preview = {}
	_redraw()
	return readiness_report.duplicate(true)

func evaluate_readiness() -> Dictionary:
	var checks: Array[String] = []
	var warnings: Array[String] = ["creator_tooling_is_not_canonical_activation"]
	var blockers: Array[String] = []

	if content_pack.get("schema_version", "") == "phase17_20260521" and str(content_pack.get("content_pack_id", "")) != "" and content_pack.get("content_modules", []).size() > 0:
		checks.append("creator_content_pack_shape_valid")
	else:
		blockers.append("creator_content_pack_shape_invalid")

	for capability in REQUIRED_CAPABILITIES:
		if not content_pack.get("required_capabilities", []).has(capability):
			blockers.append("missing_required_creator_capability:" + capability)
	if _has_all(content_pack.get("required_capabilities", []), REQUIRED_CAPABILITIES):
		checks.append("creator_required_capabilities_present")

	for requirement in REQUIRED_REQUIREMENTS:
		if not content_pack.get("validation_requirements", []).has(requirement):
			blockers.append("missing_validation_requirement:" + requirement)
	if _has_all(content_pack.get("validation_requirements", []), REQUIRED_REQUIREMENTS):
		checks.append("creator_validation_requirements_present")

	if bool(content_pack.get("declares_no_canonical_effect", false)) and content_pack.get("warnings", []).has(NON_CANON_WARNING):
		checks.append("creator_canon_boundary_declared")
	else:
		blockers.append("creator_non_canonical_warning_missing")

	if content_pack.get("canon_status", "") == "active" or content_pack.get("activation_status", "") == "active":
		blockers.append("creator_pack_must_not_self_activate_canon")

	var module_ids := {}
	var modules_ok := true
	for module in content_pack.get("content_modules", []):
		var module_id := str(module.get("module_id", ""))
		if module_id == "" or str(module.get("module_type", "")) == "" or not str(module.get("content_hash", "")).begins_with("sha256:"):
			blockers.append("creator_module_shape_invalid:" + (module_id if module_id != "" else "unknown"))
			modules_ok = false
		if module_ids.has(module_id):
			blockers.append("creator_duplicate_module_id:" + module_id)
			modules_ok = false
		module_ids[module_id] = true
	if modules_ok:
		checks.append("creator_content_modules_reference_hashes")

	if validation_report.is_empty():
		blockers.append("creator_validation_report_missing")
	elif validation_report.get("content_pack_id", "") != content_pack.get("content_pack_id", ""):
		blockers.append("creator_validation_report_pack_id_mismatch")
	elif bool(validation_report.get("canonical_activation_allowed", false)):
		blockers.append("creator_validation_report_must_not_allow_canonical_activation")
	else:
		checks.append("creator_validation_report_preserves_non_canonical_boundary")

	if content_pack.get("canon_status", "") != "submitted":
		warnings.append("creator_pack_status_not_submitted:" + str(content_pack.get("canon_status", "")))

	var can_submit: bool = blockers.is_empty() and content_pack.get("canon_status", "") == "submitted" and bool(validation_report.get("can_submit_proposal", false))
	return {
		"schema_version": "phase17.creator_proposal_view.v1",
		"authority": "CLIENT_EDITOR_NOT_CANONICAL",
		"status": "ready_for_proposal_review" if blockers.is_empty() else "blocked",
		"content_pack_id": content_pack.get("content_pack_id", ""),
		"checks": checks,
		"warnings": warnings,
		"blockers": _dedupe(blockers),
		"can_submit_proposal": can_submit,
		"canonical_activation_allowed": false,
		"settlement_authority": false
	}

func build_proposal_preview(proposal_type: String, target_scope: Dictionary) -> Dictionary:
	if readiness_report.is_empty():
		readiness_report = evaluate_readiness()
	proposal_preview = {
		"schema_version": "phase13.20260521",
		"proposal_id": "preview_" + str(content_pack.get("content_pack_id", "unknown")),
		"proposal_type": proposal_type,
		"title": str(content_pack.get("content_pack_id", "")),
		"summary": "Creator proposal preview generated by local editor tooling.",
		"proposer_wallet": "wallet_placeholder_required_before_submission",
		"target_scope": target_scope.duplicate(true),
		"content_package_hash": content_pack.get("manifest_hash", ""),
		"manifest_hashes": [content_pack.get("manifest_hash", ""), content_pack.get("asset_manifest_hash", "")],
		"validation_reports": [validation_report.get("validation_report_hash", "")],
		"risk_disclosures": content_pack.get("warnings", []).duplicate(true),
		"rollout_plan": ["preview_only", "test_realm"],
		"rollback_plan": ["pause", "deprecate", "supersede"],
		"status": "packaged" if readiness_report.get("can_submit_proposal", false) else "draft",
		"canonical_activation_allowed": false,
		"authority": "PROPOSAL_PREVIEW_NOT_CANONICAL"
	}
	_redraw()
	return proposal_preview.duplicate(true)

func creator_snapshot() -> Dictionary:
	return {
		"content_pack": content_pack.duplicate(true),
		"validation_report": validation_report.duplicate(true),
		"readiness_report": readiness_report.duplicate(true),
		"proposal_preview": proposal_preview.duplicate(true),
		"authority": "CLIENT_EDITOR_NOT_CANONICAL"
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
	_layout.name = "CreatorProposalLayout"
	_layout.add_theme_constant_override("separation", 8)
	add_child(_layout)
	_title_label = Label.new()
	_layout.add_child(_title_label)
	_status_label = Label.new()
	_layout.add_child(_status_label)
	_module_label = Label.new()
	_layout.add_child(_module_label)
	_warning_label = Label.new()
	_layout.add_child(_warning_label)
	_blocker_label = Label.new()
	_layout.add_child(_blocker_label)
	_proposal_label = Label.new()
	_layout.add_child(_proposal_label)

func _redraw() -> void:
	if not is_instance_valid(_layout):
		return
	_title_label.text = "%s: %s" % [_localized("phase17.creator.title", "Creator proposal preview"), content_pack.get("content_pack_id", "unloaded")]
	_status_label.text = "%s: %s | Submit: %s" % [_localized("phase17.creator.readiness", "Content readiness"), readiness_report.get("status", "unchecked"), str(readiness_report.get("can_submit_proposal", false))]
	_module_label.text = "%s: %d" % [_localized("phase17.creator.validation", "Validation report"), content_pack.get("content_modules", []).size()]
	_warning_label.text = "Warnings: %d" % readiness_report.get("warnings", []).size()
	_blocker_label.text = "Blockers: %d" % readiness_report.get("blockers", []).size()
	_proposal_label.text = "%s: %s | %s" % [_localized("phase17.creator.proposal", "Proposal preview"), proposal_preview.get("status", "not_built"), _localized("phase17.creator.authority", "Creator content is local until approved")]

func _localized(key: String, fallback: String = "") -> String:
	return _localization.text(key, fallback)

func _has_all(values: Array, required_values: Array) -> bool:
	for required in required_values:
		if not values.has(required):
			return false
	return true

func _dedupe(values: Array[String]) -> Array[String]:
	var seen := {}
	var output: Array[String] = []
	for value in values:
		if not seen.has(value):
			seen[value] = true
			output.append(value)
	return output
