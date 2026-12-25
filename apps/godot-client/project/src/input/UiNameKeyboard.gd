extends GridContainer
## Controller text entry for a LineEdit. A on the field opens it, B or OK returns
## to the field. Physical keyboard and pointer entry are unchanged.

const COLUMNS := 7
const DELETE := "Del"
const SPACE := "Sp"
const DONE := "OK"
const KEYS: Array[String] = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L", "M", "N", "O", "P", "Q", "R", "S", "T", "U", "V", "W", "X", "Y", "Z", "-", "'", SPACE, DELETE, DONE]

var _field: LineEdit

func attach(field: LineEdit) -> void:
	_field = field
	name = "CampaignNameKeyboard"
	columns = COLUMNS
	add_theme_constant_override("h_separation", 4)
	add_theme_constant_override("v_separation", 4)
	for key in KEYS:
		var button := Button.new()
		button.name = "NameKey%d" % get_child_count()
		button.text = key
		button.custom_minimum_size = Vector2(38, 40)
		button.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		button.pressed.connect(_type.bind(key))
		add_child(button)
	_wrap_focus()
	hide()
	_field.gui_input.connect(_on_field_input)

func open() -> void:
	show()
	(get_child(0) as Button).grab_focus()

func close(restore_focus: bool) -> void:
	if not visible:
		return
	hide()
	if restore_focus and _field.is_visible_in_tree():
		_field.grab_focus()

func _on_field_input(event: InputEvent) -> void:
	if event is InputEventJoypadButton and event.button_index == JOY_BUTTON_A and event.pressed:
		_field.accept_event()
		open()

func _input(event: InputEvent) -> void:
	if is_visible_in_tree() and event is InputEventJoypadButton and event.is_action_pressed("ui_cancel"):
		close(true)
		get_viewport().set_input_as_handled()

func _type(key: String) -> void:
	if key == DONE:
		close(true)
		return
	var value := _field.text
	if key == DELETE:
		value = value.left(-1)
	elif _field.max_length == 0 or value.length() < _field.max_length:
		if key == SPACE:
			value += " "
		elif value.is_empty() or value.ends_with(" ") or value.ends_with("-"):
			value += key
		else:
			value += key.to_lower()
	if value == _field.text:
		return
	_field.text = value
	_field.caret_column = value.length()
	_field.text_changed.emit(value)

# Keep the D-pad inside the letter grid while it is open.
func _wrap_focus() -> void:
	var count := get_child_count()
	for index in range(count):
		var row := index / COLUMNS
		var column := index % COLUMNS
		var row_start := row * COLUMNS
		var row_size := mini(COLUMNS, count - row_start)
		var above := index - COLUMNS
		if above < 0:
			above = column + ((count - 1 - column) / COLUMNS) * COLUMNS
		var below := index + COLUMNS
		if below >= count:
			below = column
		var button := get_child(index) as Control
		button.focus_neighbor_left = button.get_path_to(get_child(row_start + posmod(column - 1, row_size)))
		button.focus_neighbor_right = button.get_path_to(get_child(row_start + posmod(column + 1, row_size)))
		button.focus_neighbor_top = button.get_path_to(get_child(above))
		button.focus_neighbor_bottom = button.get_path_to(get_child(below))
