extends VBoxContainer

signal transfer_requested(action: String, item: String)

const Campaign = preload("res://src/runtime/LocalCampaignOpening.gd")
const Storage = preload("res://src/runtime/CampaignStorage.gd")
const Equipment = preload("res://src/runtime/CampaignEquipment.gd")

var _toggle: Button
var _body: VBoxContainer
var _notice: Label
var _rows: Dictionary = {}

func _ready() -> void:
	_toggle = Button.new()
	_toggle.name = "CampaignSecureStorage"
	_toggle.text = "Secure storage"
	_toggle.custom_minimum_size.y = 44
	_toggle.toggle_mode = true
	add_child(_toggle)
	_body = VBoxContainer.new()
	_body.hide()
	add_child(_body)
	_toggle.toggled.connect(_set_open)
	for item in Equipment.ITEMS:
		_add_item(item, Equipment.ITEMS[item]["name"])
	for item in Storage.MATERIALS:
		_add_item(item, Storage.MATERIALS[item])
	_notice = Label.new()
	_notice.name = "CampaignStorageNotice"
	_notice.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_notice.hide()
	_body.add_child(_notice)

func show_storage(campaign: Campaign, checkpoint: Dictionary) -> void:
	_notice.hide()
	visible = campaign.at_canal_shop(checkpoint) and checkpoint["encounter"].get("status") != "active"
	if not visible:
		_toggle.set_pressed_no_signal(false)
		_body.hide()
		return
	var carried := Campaign.material_counts(checkpoint)
	for item in Campaign.pack_equipment(checkpoint):
		carried[item] = 1
	for item in _rows:
		var row: Dictionary = _rows[item]
		var pack_count: int = carried.get(item, 0)
		var stored_count: int = checkpoint["secure_storage"].get(item, 0)
		row["container"].visible = pack_count > 0 or stored_count > 0
		row["details"].text = "%s\nPack %d · Stored %d" % [row["name"], pack_count, stored_count]
		row["deposit"].text = "Unequip and store" if checkpoint["equipment"].has(item) else "Deposit"
		row["deposit"].disabled = pack_count == 0
		row["withdraw"].disabled = stored_count == 0

func show_notice(message: String) -> void:
	_notice.text = message
	_notice.show()

func _set_open(expanded: bool) -> void:
	_body.visible = expanded

func _add_item(item: String, item_name: String) -> void:
	var container := VBoxContainer.new()
	_body.add_child(container)
	var details := Label.new()
	details.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	container.add_child(details)
	var actions := HBoxContainer.new()
	container.add_child(actions)
	var deposit := _transfer_button(actions, "Deposit", Storage.DEPOSIT, item)
	var withdraw := _transfer_button(actions, "Withdraw", Storage.WITHDRAW, item)
	_rows[item] = {"container": container, "name": item_name, "details": details, "deposit": deposit, "withdraw": withdraw}

func _transfer_button(parent: HBoxContainer, caption: String, action: String, item: String) -> Button:
	var button := Button.new()
	button.name = "CampaignStorage_%s_%s" % [action, item]
	button.text = caption
	button.custom_minimum_size.y = 44
	button.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	button.pressed.connect(func(): transfer_requested.emit(action, item))
	parent.add_child(button)
	return button
