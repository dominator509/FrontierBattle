extends SceneTree

const Campaign = preload("res://src/runtime/LocalCampaignOpening.gd")
const OpeningView = preload("res://src/runtime/CampaignOpeningView.gd")
const ProgressionView = preload("res://src/rpg/phase11_progression_view_20260527.gd")
const Iltara = preload("res://src/runtime/IltaraHarborCourt.gd")
const RiftVision = preload("res://src/runtime/IltaraRiftVision.gd")
const Anchorhouse = preload("res://src/runtime/IltaraMeridianAnchorhouse.gd")
const Calibration = preload("res://src/runtime/CampaignColliderCalibration.gd")
const Sink = preload("res://src/runtime/EkurSink.gd")

var _failures: Array[String] = []
var _checks := 0

func _init() -> void:
	call_deferred("_run")

func _expect(condition: bool, message: String) -> void:
	_checks += 1
	if not condition:
		_failures.append(message)

func _tile(view: Control, cell: Vector2i) -> Button:
	return view.find_child("CampaignTile%d_%d" % [cell.x, cell.y], true, false) as Button

func _party_marked(tile: Button) -> bool:
	return tile.has_theme_stylebox_override("normal") and tile.has_theme_stylebox_override("disabled")

func _no_glyphs(view: Control, label: String) -> void:
	var bad := 0
	for node in view.find_children("CampaignTile*", "Button", true, false):
		if (node as Button).text == "●":
			bad += 1
	_expect(bad == 0, "%s leaves no missing-glyph party markers (%d found)" % [label, bad])

func _capture(label: String) -> void:
	if DisplayServer.get_name() == "headless":
		return
	await process_frame
	await process_frame
	var image := root.get_texture().get_image()
	image.save_png("/downloads/frontier-markerfix-state-%s.png" % label)

func _run() -> void:
	var progression := ProgressionView.new()
	progression._ready()
	var path := "user://marker-states-test-%s.json" % OS.get_process_id()
	var campaign := Campaign.new(progression, path)
	var hero := {"name": "Iri", "species_id": "anunnaki", "class_id": "warrior", "origin_selection": {}}
	var ally := {"name": "Tess", "species_id": "human_terran", "class_id": "engineer", "origin_selection": {}}
	_expect(campaign.start(hero, ally).get("ok", false), "A fresh campaign starts for the marker states")
	var view := OpeningView.new()
	view.configure(progression, path)
	root.size = Vector2i(1280, 900)
	root.add_child(view)
	view._arrive(view._checkpoint)

	# State A: returned origin with warden / trial / stair marks
	var origin_map: Dictionary = view._origin_map
	var conflict_cell := Vector2i(origin_map["spawn_anchors"]["first_conflict"]["x"], origin_map["spawn_anchors"]["first_conflict"]["y"])
	view._checkpoint["conflict"]["returned"] = true
	view._checkpoint["travel"]["cell"] = {"x": 1, "y": 1}
	view._refresh_opening()
	_expect(_tile(view, conflict_cell).text == "W", "Returned origin marks the warden checkpoint with W")
	_expect(_tile(view, Campaign.TRIAL_CELL).text == "T", "Returned origin marks the practice court with T")
	_expect(_tile(view, Campaign.STAIR_CELL).text == "S", "Returned origin marks the canal stair with S")
	_expect(_tile(view, Sink.EXTERIOR).text == "S", "Returned origin marks the Sink stair with S")
	_no_glyphs(view, "Returned origin")
	await _capture("origin-returned")
	view._checkpoint["travel"]["cell"] = {"x": conflict_cell.x, "y": conflict_cell.y}
	view._refresh_opening()
	var party_tile := _tile(view, conflict_cell)
	_expect(party_tile.text == str(party_tile.get_meta("caption")) and party_tile.text != "W", "Party on the warden cell keeps its caption instead of W")
	_expect(_party_marked(party_tile), "Party on the warden cell carries the stylebox highlight")
	_no_glyphs(view, "Returned origin with party on warden cell")

	# State B: Iltara harbor court with the rift at the overlook
	view._checkpoint["travel"]["cell"] = {"x": 1, "y": 1}
	view._checkpoint["zone"] = Iltara.ZONE
	view._checkpoint["iltara_register_filed"] = true
	view._checkpoint["iltara_vision"] = RiftVision.UNSEEN
	view._refresh_opening()
	_expect(_tile(view, Iltara.OVERLOOK).text == "!", "Iltara overlook warns with ! before the party arrives")
	_no_glyphs(view, "Iltara harbor")
	await _capture("iltara-overlook")
	view._checkpoint["travel"]["cell"] = {"x": Iltara.OVERLOOK.x, "y": Iltara.OVERLOOK.y}
	view._refresh_opening()
	party_tile = _tile(view, Iltara.OVERLOOK)
	_expect(party_tile.text == str(party_tile.get_meta("caption")) and party_tile.text != "!", "Party on the overlook keeps its caption instead of !")
	_expect(_party_marked(party_tile), "Party on the overlook carries the stylebox highlight")
	_no_glyphs(view, "Iltara harbor with party on overlook")

	# State C: Anchorhouse calibration tuning with named relays
	view._checkpoint["zone"] = Anchorhouse.ZONE
	view._checkpoint["collider_calibration"]["stage"] = Calibration.TUNING
	view._checkpoint["travel"]["cell"] = {"x": Anchorhouse.CRADLE.x, "y": Anchorhouse.CRADLE.y}
	view._refresh_opening()
	_expect(_tile(view, Calibration.ASTERION_RELAY).text == "As", "Asterion relay shows its two-letter name")
	_expect(_tile(view, Calibration.STONEBRIAR_RELAY).text == "St", "Stonebriar relay shows its two-letter name")
	_expect(_tile(view, Calibration.VEILCOURT_RELAY).text == "Ve", "Veilcourt relay shows its two-letter name")
	_expect(_tile(view, Calibration.ASTERION_RELAY).tooltip_text.contains("calibration relay"), "Relay tiles keep their calibration tooltips")
	_no_glyphs(view, "Anchorhouse tuning")
	await _capture("anchorhouse-tuning")
	view._checkpoint["travel"]["cell"] = {"x": Calibration.ASTERION_RELAY.x, "y": Calibration.ASTERION_RELAY.y}
	view._refresh_opening()
	party_tile = _tile(view, Calibration.ASTERION_RELAY)
	_expect(party_tile.text == str(party_tile.get_meta("caption")) and party_tile.text != "As", "Party on a relay keeps its caption instead of the relay name")
	_expect(_party_marked(party_tile), "Party on a relay carries the stylebox highlight")
	var cradle_tile := _tile(view, Anchorhouse.CRADLE)
	_expect(not cradle_tile.has_theme_stylebox_override("normal"), "Leaving the cradle clears the highlight")
	_no_glyphs(view, "Anchorhouse tuning with party on relay")
	await _capture("anchorhouse-relay")

	view.free()
	progression.free()
	for failure in _failures:
		push_error(failure)
	if _failures.is_empty():
		print("Marker state tests passed: %d checks" % _checks)
	quit(0 if _failures.is_empty() else 1)
