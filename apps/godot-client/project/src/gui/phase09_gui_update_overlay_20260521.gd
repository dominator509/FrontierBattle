extends Control
class_name Phase09GuiUpdateOverlay20260521

const BLOCKING_STATES := {
	"MINIMUM_CLIENT_VERSION_UNSUPPORTED": true,
	"CACHE_REPAIR_REQUIRED": true,
	"MANIFEST_VERIFICATION_FAILED": true,
	"PLATFORM_CAPABILITY_MISSING": true,
	"CONTENT_PACKAGE_UNAVAILABLE": true
}

const OFFLINE_STATES := {
	"OFFLINE_LIMITED_MODE": true
}

var current_warning: Dictionary = {}
var last_state_family: String = ""
var high_risk_gameplay_blocked := false
var offline_limited_mode := false

var _panel: PanelContainer
var _title_label: Label
var _body_label: Label
var _status_label: Label
var _primary_button: Button
var _secondary_button: Button

func _ready() -> void:
	_build_ui()
	clear_warning()

func show_warning(warning_state: Dictionary, localization: Dictionary = {}) -> void:
	_build_ui()
	current_warning = warning_state.duplicate(true)
	last_state_family = str(warning_state.get("state_family", warning_state.get("warning_type", "UNKNOWN")))
	high_risk_gameplay_blocked = _should_block_high_risk_gameplay(last_state_family)
	offline_limited_mode = OFFLINE_STATES.has(last_state_family)

	var title_key := str(warning_state.get("title_key", last_state_family.to_lower() + "_title"))
	var body_key := str(warning_state.get("body_key", last_state_family.to_lower() + "_body"))
	var title := str(localization.get(title_key, warning_state.get("title", title_key)))
	var body := str(localization.get(body_key, warning_state.get("body", body_key)))

	_title_label.text = title
	_body_label.text = body
	_status_label.text = _status_text(last_state_family)
	_primary_button.text = str(warning_state.get("primary_action", "Review"))
	_secondary_button.text = str(warning_state.get("secondary_action", "Dismiss"))
	_primary_button.visible = _primary_button.text.length() > 0
	_secondary_button.visible = _secondary_button.text.length() > 0
	visible = true

func apply_sync_status(sync_response: Dictionary, localization: Dictionary = {}) -> void:
	var warnings: Array = sync_response.get("warnings", [])
	if sync_response.get("staleClient", false):
		show_warning({
			"state_family": "STALE_CLIENT",
			"title": "Client update recommended",
			"body": "This client is behind the current canon sync version. High-risk gameplay is blocked until sync is healthy.",
			"primary_action": "Update",
			"secondary_action": "Offline"
		}, localization)
		return
	var diff: Dictionary = sync_response.get("diff", {})
	if diff.get("repairRequired", false):
		show_warning({
			"state_family": "CACHE_REPAIR_REQUIRED",
			"title": "Cache repair required",
			"body": "Verified canon cache repair is required before canonical gameplay can continue.",
			"primary_action": "Repair",
			"secondary_action": "Quit"
		}, localization)
		return
	if not sync_response.get("ok", false):
		show_warning({
			"state_family": "CONTENT_PACKAGE_UNAVAILABLE",
			"title": "Canon sync unavailable",
			"body": "The verified canon package is unavailable. Offline low-risk navigation may continue from cached data.",
			"primary_action": "Retry",
			"secondary_action": "Offline"
		}, localization)
		return
	if warnings.has("offline_limited_mode"):
		show_warning({
			"state_family": "OFFLINE_LIMITED_MODE",
			"title": "Offline limited mode",
			"body": "Fresh canon state is unavailable. High-risk actions are disabled while cached UI remains available.",
			"primary_action": "Retry Sync",
			"secondary_action": "Continue"
		}, localization)
		return
	clear_warning()

func clear_warning() -> void:
	_build_ui()
	current_warning = {}
	last_state_family = ""
	high_risk_gameplay_blocked = false
	offline_limited_mode = false
	_title_label.text = ""
	_body_label.text = ""
	_status_label.text = "Canon sync healthy"
	_primary_button.visible = false
	_secondary_button.visible = false
	visible = false

func can_enter_high_risk_gameplay() -> bool:
	return not high_risk_gameplay_blocked

func status_summary() -> Dictionary:
	return {
		"visible": visible,
		"state_family": last_state_family,
		"title": _title_label.text,
		"body": _body_label.text,
		"status": _status_label.text,
		"high_risk_gameplay_blocked": high_risk_gameplay_blocked,
		"offline_limited_mode": offline_limited_mode,
		"primary_action": _primary_button.text if _primary_button.visible else "",
		"secondary_action": _secondary_button.text if _secondary_button.visible else ""
	}

func _build_ui() -> void:
	if is_instance_valid(_panel):
		return
	anchor_left = 0.0
	anchor_top = 0.0
	anchor_right = 1.0
	anchor_bottom = 0.0
	offset_left = 16.0
	offset_top = 16.0
	offset_right = -16.0
	offset_bottom = 160.0
	mouse_filter = Control.MOUSE_FILTER_STOP

	_panel = PanelContainer.new()
	_panel.name = "Phase09WarningPanel"
	_panel.anchor_left = 0.0
	_panel.anchor_top = 0.0
	_panel.anchor_right = 1.0
	_panel.anchor_bottom = 1.0
	add_child(_panel)

	var layout := VBoxContainer.new()
	layout.name = "WarningLayout"
	layout.add_theme_constant_override("separation", 8)
	_panel.add_child(layout)

	_title_label = Label.new()
	_title_label.name = "TitleLabel"
	_title_label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	layout.add_child(_title_label)

	_body_label = Label.new()
	_body_label.name = "BodyLabel"
	_body_label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	layout.add_child(_body_label)

	_status_label = Label.new()
	_status_label.name = "StatusLabel"
	_status_label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	layout.add_child(_status_label)

	var button_row := HBoxContainer.new()
	button_row.name = "ActionRow"
	button_row.add_theme_constant_override("separation", 8)
	layout.add_child(button_row)

	_primary_button = Button.new()
	_primary_button.name = "PrimaryAction"
	button_row.add_child(_primary_button)

	_secondary_button = Button.new()
	_secondary_button.name = "SecondaryAction"
	button_row.add_child(_secondary_button)

func _should_block_high_risk_gameplay(state_family: String) -> bool:
	if BLOCKING_STATES.has(state_family):
		return true
	if OFFLINE_STATES.has(state_family):
		return true
	return state_family.ends_with("_WARNING") or state_family.find("LOOTABLE") >= 0 or state_family.find("HARDCORE") >= 0

func _status_text(state_family: String) -> String:
	if BLOCKING_STATES.has(state_family):
		return "Canonical gameplay blocked until this issue is resolved."
	if OFFLINE_STATES.has(state_family):
		return "Offline limited mode: cached UI only, high-risk actions disabled."
	if state_family == "STALE_CLIENT":
		return "Client is stale: update before high-risk gameplay."
	return "Review required before continuing."
