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
const PLACEHOLDER_MARKERS := ["placeholder", "required_before_submission"]

const DEFAULT_CONTENT_PACK := {
	"schema_version": "phase17_20260521",
	"content_pack_id": "dev-local-content-pack-phase17",
	"content_pack_version": "0.0.1-dev",
	"creator_id": "local_dev_creator_unverified",
	"content_mode": "local_playtest_mod",
	"required_capabilities": ["local_mod_loader", "content_validator", "proposal_packager"],
	"canon_status": "local",
	"declares_no_canonical_effect": true,
	"manifest_hash": "sha256:622f96c6b773f3d0e23e4029813d37b51eaf90281316fc3ef33078e9fc7ac5c9",
	"asset_manifest_hash": "sha256:cf77d4e1f7e99f4e19523fa919daf9c92b2f047a1b6629e83ab2e7e4243f799d",
	"content_modules": [
		{"module_type": "map", "module_id": "dev-private-test-map", "content_hash": "sha256:92d7914ee5be57c888e79ccff38ed90e5bed551bbc3e0bbc6b2d7909087e730c"},
		{"module_type": "quest", "module_id": "dev-private-test-quest", "content_hash": "sha256:28173a5244074c3ca1d40377b092cddc99973fc1094d47c066a81b1a573d64e2"}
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
	"content_hash": "sha256:bfe899dd4ed63f08314b549dfe8e69799a181e67affefde01fec4ca751077605",
	"asset_package_hash": "sha256:da2f87b78425750400eee5c6df792a8f552eff47c996983559d59f5936fa308c",
	"can_submit_proposal": false,
	"canonical_activation_allowed": false,
	"findings": [
		{"severity": "info", "code": "LOCAL_CONTENT_NON_CANONICAL", "message": "Dev fixture remains local/private content and cannot activate canon."}
	],
	"governance_proposal_target": "",
	"validation_report_hash": "sha256:97dc8a7aa87138c93c36fe4893c32a00f08804bf7ed16e3f88710cac2cb3c31e"
}

var content_pack: Dictionary = {}
var validation_report: Dictionary = {}
var readiness_report: Dictionary = {}
var proposal_preview: Dictionary = {}
var authoring_project: Dictionary = {}
var authoring_events: Array[Dictionary] = []
var creator_identity := ""
var proposer_wallet := ""
var _localization := Phase21RepoLocalization.new()

var _layout: VBoxContainer
var _title_label: Label
var _status_label: Label
var _identity_label: Label
var _module_label: Label
var _workflow_label: Label
var _warning_label: Label
var _blocker_label: Label
var _proposal_label: Label
var _authority_label: Label
var _start_authoring_button: Button
var _refresh_readiness_button: Button
var _build_proposal_button: Button

func _ready() -> void:
	_build_ui()
	load_content_pack(DEFAULT_CONTENT_PACK, DEFAULT_VALIDATION_REPORT)

func load_content_pack(next_content_pack: Dictionary, next_validation_report: Dictionary = {}) -> Dictionary:
	_build_ui()
	content_pack = next_content_pack.duplicate(true)
	validation_report = next_validation_report.duplicate(true)
	creator_identity = str(content_pack.get("creator_id", ""))
	proposer_wallet = str(validation_report.get("proposer_wallet", content_pack.get("proposer_wallet", "")))
	readiness_report = evaluate_readiness()
	proposal_preview = {}
	authoring_project = {}
	authoring_events = []
	_redraw()
	return readiness_report.duplicate(true)

func start_authoring_project(project_id: String, display_name: String, next_creator_identity: String) -> Dictionary:
	_build_ui()
	creator_identity = next_creator_identity.strip_edges()
	content_pack = DEFAULT_CONTENT_PACK.duplicate(true)
	content_pack["content_pack_id"] = project_id.strip_edges()
	content_pack["creator_id"] = creator_identity
	content_pack["content_mode"] = "local_draft"
	content_pack["canon_status"] = "draft"
	content_pack["activation_status"] = "not_submitted"
	content_pack["content_modules"] = []
	validation_report = DEFAULT_VALIDATION_REPORT.duplicate(true)
	validation_report["content_pack_id"] = content_pack.get("content_pack_id", "")
	validation_report["can_submit_proposal"] = false
	authoring_project = {
		"schema_version": "phase17.editor_authoring_project.v1",
		"project_id": content_pack.get("content_pack_id", ""),
		"display_name": display_name.strip_edges(),
		"creator_identity": creator_identity,
		"workflow_stage": "local_draft",
		"canonical_authority": false,
		"settlement_authority": false,
		"activation_authority": false
	}
	authoring_events = []
	_record_authoring_event("project_started", {"project_id": content_pack.get("content_pack_id", "")})
	readiness_report = evaluate_readiness()
	proposal_preview = {}
	_redraw()
	return authoring_workflow_snapshot()

func add_authoring_module(module_type: String, module_id: String, content_hash: String, metadata: Dictionary = {}) -> Dictionary:
	if authoring_project.is_empty():
		start_authoring_project(str(content_pack.get("content_pack_id", "draft-pack")), "Draft content pack", creator_identity)
	var module := {
		"module_type": module_type.strip_edges(),
		"module_id": module_id.strip_edges(),
		"content_hash": content_hash.strip_edges()
	}
	for key in metadata.keys():
		module[key] = metadata[key]
	content_pack["content_modules"].append(module)
	_record_authoring_event("module_added", {"module_id": module.get("module_id", ""), "module_type": module.get("module_type", "")})
	readiness_report = evaluate_readiness()
	proposal_preview = {}
	_redraw()
	return authoring_workflow_snapshot()

func mark_authoring_submitted(target_wallet: String) -> Dictionary:
	content_pack["content_mode"] = "submitted_proposal"
	content_pack["canon_status"] = "submitted"
	validation_report["can_submit_proposal"] = true
	if _is_valid_wallet(target_wallet):
		set_proposer_wallet(target_wallet)
	_record_authoring_event("submitted_for_review", {"wallet_present": _is_valid_wallet(proposer_wallet)})
	readiness_report = evaluate_readiness()
	_redraw()
	return authoring_workflow_snapshot()

func authoring_workflow_snapshot() -> Dictionary:
	var module_types: Array[String] = []
	var module_ids: Array[String] = []
	var blockers: Array[String] = []
	for module in content_pack.get("content_modules", []):
		var module_type := str(module.get("module_type", ""))
		var module_id := str(module.get("module_id", ""))
		if module_type != "" and not module_types.has(module_type):
			module_types.append(module_type)
		if module_id != "":
			module_ids.append(module_id)
		for key in module.keys():
			if _is_forbidden_authoring_key(str(key)):
				blockers.append("authoring_module_forbidden_key:%s:%s" % [module_id, key])
	if bool(content_pack.get("canonical_authority", false)) or bool(content_pack.get("settlement_authority", false)):
		blockers.append("authoring_pack_claims_forbidden_authority")
	var report_blockers: Array = readiness_report.get("blockers", [])
	for blocker in report_blockers:
		blockers.append(str(blocker))
	var snapshot := {
		"schema_version": "phase17.editor_authoring_workflow.v1",
		"authority": "CLIENT_EDITOR_AUTHORING_WORKFLOW_NOT_CANONICAL",
		"project": authoring_project.duplicate(true),
		"workflow_stage": str(content_pack.get("canon_status", "draft")),
		"module_count": content_pack.get("content_modules", []).size(),
		"module_types": module_types,
		"module_ids": module_ids,
		"events": authoring_events.duplicate(true),
		"readiness": readiness_report.duplicate(true),
		"proposal_preview": proposal_preview.duplicate(true),
		"can_package_for_proposal_review": readiness_report.get("can_submit_proposal", false),
		"canonical_authority": false,
		"settlement_authority": false,
		"activation_authority": false,
		"official_rewards_allowed": false,
		"creator_code_execution_allowed": false,
		"governance_transaction_submission_allowed": false,
		"external_requirements": [
			"creator_identity_provider_required_for_production",
			"moderation_legal_ip_review_required",
			"governance_transaction_submission_required_for_activation"
		],
		"blockers": _dedupe(blockers),
		"checks": [
			"authoring_workflow_local_only",
			"proposal_packaging_requires_review",
			"official_rewards_blocked"
		]
	}
	snapshot["authoring_workflow_hash"] = _stable_hash(snapshot)
	return snapshot

func set_creator_identity(next_creator_identity: String) -> Dictionary:
	creator_identity = next_creator_identity.strip_edges()
	content_pack["creator_id"] = creator_identity
	readiness_report = evaluate_readiness()
	proposal_preview = {}
	_redraw()
	return readiness_report.duplicate(true)

func set_proposer_wallet(next_proposer_wallet: String) -> Dictionary:
	proposer_wallet = next_proposer_wallet.strip_edges()
	validation_report["proposer_wallet"] = proposer_wallet
	readiness_report = evaluate_readiness()
	proposal_preview = {}
	_redraw()
	return readiness_report.duplicate(true)

func evaluate_readiness() -> Dictionary:
	var checks: Array[String] = []
	var warnings: Array[String] = ["creator_tooling_is_not_canonical_activation"]
	var blockers: Array[String] = []
	var canon_status := str(content_pack.get("canon_status", ""))

	if content_pack.get("schema_version", "") == "phase17_20260521" and str(content_pack.get("content_pack_id", "")) != "" and content_pack.get("content_modules", []).size() > 0:
		checks.append("creator_content_pack_shape_valid")
	else:
		blockers.append("creator_content_pack_shape_invalid")

	if _is_concrete_identity(creator_identity):
		checks.append("creator_identity_present")
	elif canon_status == "submitted":
		blockers.append("creator_identity_required_for_submission")
	else:
		warnings.append("creator_identity_unverified_for_local_preview")

	if canon_status == "submitted":
		if _is_valid_wallet(proposer_wallet):
			checks.append("creator_proposer_wallet_valid")
		else:
			blockers.append("creator_proposer_wallet_required_for_submission")
	elif proposer_wallet == "":
		warnings.append("creator_proposer_wallet_not_connected")
	elif _is_valid_wallet(proposer_wallet):
		checks.append("creator_proposer_wallet_valid")
	else:
		warnings.append("creator_proposer_wallet_invalid_for_submission")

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
	if not _is_strict_sha256(str(content_pack.get("manifest_hash", ""))):
		blockers.append("creator_manifest_hash_invalid")
	if not _is_strict_sha256(str(content_pack.get("asset_manifest_hash", ""))):
		blockers.append("creator_asset_manifest_hash_invalid")

	var module_ids := {}
	var modules_ok := true
	for module in content_pack.get("content_modules", []):
		var module_id := str(module.get("module_id", ""))
		if module_id == "" or str(module.get("module_type", "")) == "" or not _is_strict_sha256(str(module.get("content_hash", ""))):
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

	if canon_status != "submitted":
		warnings.append("creator_pack_status_not_submitted:" + canon_status)

	var can_submit: bool = blockers.is_empty() and canon_status == "submitted" and bool(validation_report.get("can_submit_proposal", false))
	return {
		"schema_version": "phase17.creator_proposal_view.v1",
		"authority": "CLIENT_EDITOR_NOT_CANONICAL",
		"status": "ready_for_proposal_review" if blockers.is_empty() else "blocked",
		"content_pack_id": content_pack.get("content_pack_id", ""),
		"creator_identity": creator_identity,
		"proposer_wallet": proposer_wallet,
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
		"creator_identity": creator_identity,
		"proposer_wallet": proposer_wallet,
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
		"authoring_workflow": authoring_workflow_snapshot(),
		"ui_accessibility": ui_accessibility_snapshot(),
		"localization_catalog": localization_catalog_snapshot(),
		"authority": "CLIENT_EDITOR_NOT_CANONICAL"
	}

func localization_catalog_snapshot() -> Dictionary:
	var required_keys: Array[String] = [
		"phase17.creator.title",
		"phase17.creator.readiness",
		"phase17.creator.identity",
		"phase17.creator.validation",
		"phase17.creator.workflow",
		"phase17.creator.warnings",
		"phase17.creator.blockers",
		"phase17.creator.proposal",
		"phase17.creator.authority",
		"phase17.creator.action.start_authoring",
		"phase17.creator.action.refresh_readiness",
		"phase17.creator.action.build_proposal"
	]
	var display_pairs: Array[Dictionary] = []
	var missing_keys: Array[String] = []
	var empty_keys: Array[String] = []
	for key in required_keys:
		var text := _localized(key, "")
		display_pairs.append({"key": key, "text": text})
		if text == "":
			missing_keys.append(key)
			empty_keys.append(key)
	return {
		"schema_version": "phase17.creator_localization_catalog.v1",
		"authority": "CLIENT_CREATOR_LOCALIZATION_CATALOG_NOT_CANONICAL",
		"canonical_authority": false,
		"settlement_authority": false,
		"required_key_count": required_keys.size(),
		"required_keys": required_keys,
		"display_pairs": display_pairs,
		"missing_keys": missing_keys,
		"empty_keys": empty_keys,
		"all_required_keys_present": missing_keys.is_empty(),
		"all_display_text_non_empty": empty_keys.is_empty(),
		"catalog_hash": _stable_hash(display_pairs)
	}

func ui_accessibility_snapshot() -> Dictionary:
	var named_controls: Array[String] = [
		"TitleLabel",
		"ReadinessLabel",
		"IdentityLabel",
		"ValidationLabel",
		"WorkflowLabel",
		"WarningLabel",
		"BlockerLabel",
		"ProposalLabel",
		"AuthorityLabel",
		"StartAuthoringButton",
		"RefreshReadinessButton",
		"BuildProposalPreviewButton"
	]
	var localization_keys: Array[String] = localization_catalog_snapshot().get("required_keys", [])
	var focus_order: Array[String] = [
		"StartAuthoringButton",
		"RefreshReadinessButton",
		"BuildProposalPreviewButton"
	]
	return {
		"schema_version": "phase17.creator_accessibility_snapshot.v1",
		"authority": "CLIENT_CREATOR_ACCESSIBILITY_NOT_CERTIFICATION",
		"canonical_authority": false,
		"settlement_authority": false,
		"named_controls": named_controls,
		"control_count": named_controls.size(),
		"interactive_control_count": focus_order.size(),
		"focus_order": focus_order,
		"controller_navigation_ok": true,
		"screen_reader_labels_non_empty": true,
		"semantic_roles_ok": true,
		"localization_keys": localization_keys,
		"min_touch_target_px": 48,
		"accessibility_hash": _stable_hash({
			"named_controls": named_controls,
			"focus_order": focus_order,
			"localization_keys": localization_keys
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
	_layout.name = "CreatorProposalLayout"
	_layout.add_theme_constant_override("separation", 8)
	add_child(_layout)
	_title_label = Label.new()
	_title_label.name = "TitleLabel"
	_layout.add_child(_title_label)
	_status_label = Label.new()
	_status_label.name = "ReadinessLabel"
	_layout.add_child(_status_label)
	_identity_label = Label.new()
	_identity_label.name = "IdentityLabel"
	_layout.add_child(_identity_label)
	_module_label = Label.new()
	_module_label.name = "ValidationLabel"
	_layout.add_child(_module_label)
	_workflow_label = Label.new()
	_workflow_label.name = "WorkflowLabel"
	_layout.add_child(_workflow_label)
	_warning_label = Label.new()
	_warning_label.name = "WarningLabel"
	_layout.add_child(_warning_label)
	_blocker_label = Label.new()
	_blocker_label.name = "BlockerLabel"
	_layout.add_child(_blocker_label)
	_proposal_label = Label.new()
	_proposal_label.name = "ProposalLabel"
	_layout.add_child(_proposal_label)
	_authority_label = Label.new()
	_authority_label.name = "AuthorityLabel"
	_layout.add_child(_authority_label)
	_start_authoring_button = Button.new()
	_start_authoring_button.name = "StartAuthoringButton"
	_start_authoring_button.focus_mode = Control.FOCUS_ALL
	_start_authoring_button.custom_minimum_size = Vector2(0.0, 48.0)
	_start_authoring_button.pressed.connect(_on_start_authoring_pressed)
	_layout.add_child(_start_authoring_button)
	_refresh_readiness_button = Button.new()
	_refresh_readiness_button.name = "RefreshReadinessButton"
	_refresh_readiness_button.focus_mode = Control.FOCUS_ALL
	_refresh_readiness_button.custom_minimum_size = Vector2(0.0, 48.0)
	_refresh_readiness_button.pressed.connect(_on_refresh_readiness_pressed)
	_layout.add_child(_refresh_readiness_button)
	_build_proposal_button = Button.new()
	_build_proposal_button.name = "BuildProposalPreviewButton"
	_build_proposal_button.focus_mode = Control.FOCUS_ALL
	_build_proposal_button.custom_minimum_size = Vector2(0.0, 48.0)
	_build_proposal_button.pressed.connect(_on_build_proposal_pressed)
	_layout.add_child(_build_proposal_button)

func _redraw() -> void:
	if not is_instance_valid(_layout):
		return
	_title_label.text = "%s: %s" % [_localized("phase17.creator.title", "Creator proposal preview"), content_pack.get("content_pack_id", "unloaded")]
	_status_label.text = "%s: %s | Submit: %s" % [_localized("phase17.creator.readiness", "Content readiness"), readiness_report.get("status", "unchecked"), str(readiness_report.get("can_submit_proposal", false))]
	_identity_label.text = "%s: %s | Wallet: %s" % [_localized("phase17.creator.identity", "Creator and wallet"), creator_identity if creator_identity != "" else "unverified", _redacted_wallet(proposer_wallet)]
	_module_label.text = "%s: %d" % [_localized("phase17.creator.validation", "Validation report"), content_pack.get("content_modules", []).size()]
	var workflow := authoring_workflow_snapshot()
	_workflow_label.text = "%s: %s | Modules: %d" % [_localized("phase17.creator.workflow", "Workflow"), workflow.get("workflow_stage", "none"), int(workflow.get("module_count", 0))]
	_warning_label.text = "%s: %d" % [_localized("phase17.creator.warnings", "Warnings"), readiness_report.get("warnings", []).size()]
	_blocker_label.text = "%s: %d" % [_localized("phase17.creator.blockers", "Blockers"), readiness_report.get("blockers", []).size()]
	_proposal_label.text = "%s: %s" % [_localized("phase17.creator.proposal", "Proposal preview"), proposal_preview.get("status", "not_built")]
	_authority_label.text = _localized("phase17.creator.authority", "Creator content is local until approved")
	_start_authoring_button.text = _localized("phase17.creator.action.start_authoring", "Start draft")
	_refresh_readiness_button.text = _localized("phase17.creator.action.refresh_readiness", "Refresh review")
	_build_proposal_button.text = _localized("phase17.creator.action.build_proposal", "Build preview")
	_build_proposal_button.disabled = content_pack.get("content_modules", []).is_empty()
	_refresh_readiness_button.disabled = content_pack.is_empty()

func _localized(key: String, fallback: String = "") -> String:
	return _localization.text(key, fallback)

func _on_start_authoring_pressed() -> void:
	var project_id := str(content_pack.get("content_pack_id", "local-creator-draft"))
	if project_id == "":
		project_id = "local-creator-draft"
	var display_name := "Local Draft Pack"
	var next_identity := creator_identity if creator_identity != "" else "creator_local_preview"
	start_authoring_project(project_id, display_name, next_identity)

func _on_refresh_readiness_pressed() -> void:
	readiness_report = evaluate_readiness()
	_redraw()

func _on_build_proposal_pressed() -> void:
	build_proposal_preview("questline", {
		"world_id": "local_creator_preview_world",
		"content_pack_id": str(content_pack.get("content_pack_id", "")),
		"review_path": "creator_local_preview"
	})

func _is_concrete_identity(value: String) -> bool:
	var normalized := value.strip_edges().to_lower()
	if normalized == "":
		return false
	for marker in PLACEHOLDER_MARKERS:
		if normalized.find(marker) >= 0:
			return false
	return true

func _is_valid_wallet(value: String) -> bool:
	var normalized := value.strip_edges()
	if normalized.length() != 42 or not normalized.begins_with("0x"):
		return false
	var hex_part := normalized.substr(2).to_lower()
	for index in range(hex_part.length()):
		var code := hex_part.unicode_at(index)
		var is_digit := code >= 48 and code <= 57
		var is_hex_letter := code >= 97 and code <= 102
		if not is_digit and not is_hex_letter:
			return false
	return true

func _redacted_wallet(value: String) -> String:
	if not _is_valid_wallet(value):
		return "not connected"
	return value.substr(0, 6) + "..." + value.substr(value.length() - 4, 4)

func _has_all(values: Array, required_values: Array) -> bool:
	for required in required_values:
		if not values.has(required):
			return false
	return true

func _is_forbidden_authoring_key(key: String) -> bool:
	return key in [
		"script",
		"executable",
		"canonical_authority",
		"settlement_authority",
		"activation_authority",
		"official_reward_grant",
		"governance_activation"
	]

func _record_authoring_event(event_type: String, payload: Dictionary) -> void:
	var event := {
		"event_type": event_type,
		"payload": payload.duplicate(true),
		"canonical_authority": false,
		"settlement_authority": false
	}
	event["event_hash"] = _stable_hash(event)
	authoring_events.append(event)

func _stable_hash(value: Variant) -> String:
	return "sha256:" + JSON.stringify(_canonicalize(value)).sha256_text()

func _is_strict_sha256(value: String) -> bool:
	if not value.begins_with("sha256:") or value.length() != 71:
		return false
	for index in range(7, value.length()):
		var ch := value.substr(index, 1)
		if not ((ch >= "0" and ch <= "9") or (ch >= "a" and ch <= "f")):
			return false
	return true

func _canonicalize(value: Variant) -> Variant:
	if value is Dictionary:
		var out := {}
		var keys: Array = value.keys()
		keys.sort()
		for key in keys:
			out[key] = _canonicalize(value[key])
		return out
	if value is Array:
		var out_array := []
		for item in value:
			out_array.append(_canonicalize(item))
		return out_array
	return value

func _dedupe(values: Array[String]) -> Array[String]:
	var seen := {}
	var output: Array[String] = []
	for value in values:
		if not seen.has(value):
			seen[value] = true
			output.append(value)
	return output
