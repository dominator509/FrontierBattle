extends VBoxContainer

signal command_requested(actor: String, action: String, destination: Vector2i)
signal inset_focus_requested

const Encounter = preload("res://src/combat/EkurArchiveEncounter.gd")
const Equipment = preload("res://src/runtime/CampaignEquipment.gd")
const Wilderness = preload("res://src/runtime/EkurCedarWilderness.gd")
const OPPONENT_DISPLAY := {
	Encounter.OPPONENT: ["P", "Pressure Agent", "Disarm the agent"],
	Encounter.TRIAL_OPPONENT: ["L", "Ledger Warden", "Disable the Ledger Warden"],
	Encounter.AMBUSH_OPPONENT: ["A", "Bridge ambusher", "Subdue the ambusher"],
	Encounter.CUSTODIAN_OPPONENT: ["C", "Gantry Custodian", "Disable the Custodian"],
	Encounter.SEAL_BAILIFF: ["B", "Seal Bailiff", "Disable the Bailiff"],
	Encounter.QUAY_OPPONENT: ["P", "Quay Pressure Agent", "Subdue the agent"],
	Encounter.MARAUDER_OPPONENT: ["M", "Cedar Camp Marauder", "Subdue"],
	Encounter.ASH_BOUND_OPPONENT: ["A", "Ash-Bound House", "Disperse"],
	Encounter.BREAKWATER_OPPONENT: ["B", "Breakwater Sentry", "Disable sentry"],
	Encounter.MERIDIAN_SEALKEEPER: ["S", "Meridian Sealkeeper", "Disable keeper"],
	Encounter.CALITHA_ARRAY_GUARD: ["A", "Calitha Array Guard", "Disable the Array Guard"],
	Encounter.CAUSEWAY_ECHO: ["E", "Causeway Echo", "Dispel echo"],
	Encounter.STONEBRIAR_TOLL_RAIDER: ["T", "Toll Raider", "Disarm the toll raider"],
	Wilderness.GROVE_OPPONENT: ["M", "Cedar Grove Marauder", "Subdue the grove marauder"],
	Wilderness.PATROL_OPPONENT: ["P", "Pressure Front Patroller", "Subdue the patroller"]
}

const OpeningIsometricBoard = preload("res://src/visual/ArchivePaintBoard.gd")
const OpeningIsometricTile = preload("res://src/visual/ArchivePaintTile.gd")
var _board: Control = GridContainer.new()
var _board_width := 0
var _board_height := 0
var _turn := Label.new()
var _roster := Label.new()
var _details_toggle := Button.new()
var _motion_toggle := Button.new()
# -1 follows the system; 0/1 are an explicit session-only choice.
var _motion_choice := -1
var _events := Label.new()
var _strike := Button.new()
const FIELD_AID_HELP := "Use Field Aid once per fight to heal yourself or an adjacent party member, including a downed ally on an empty tile. Special Power determines how much HP it restores."
const ENGINEER_REROUTE_HELP := "Engineers can reroute a shield relay from up to two tiles away in a clear row or column."
const SCOUT_MARK_HELP := "Once per fight, mark an exposed enemy up to three tiles away in a clear row or column. The next party attack gains power and hit chance, then spends the mark."
const COMMANDER_RALLY_HELP := "Once per fight, rally an adjacent living ally. Their next attack gains 2 power, even if it misses."
const WITCH_RITUAL_HELP := "Witches and Warlocks add 1 power to their special attack."
const PSYCHIC_GUARD_HELP := "Mediums and Psychics gain 1 Resistance against special attacks while guarding."
const WARRIOR_GUARD_HELP := "Warriors gain one additional physical Defense while guarding."
const STARTER_CLASS_HELP := {
	Encounter.WARRIOR_CLASS_ID: WARRIOR_GUARD_HELP,
	Encounter.MEDIC_CLASS_ID: FIELD_AID_HELP,
	Encounter.ENGINEER_CLASS_ID: ENGINEER_REROUTE_HELP,
	Encounter.SCOUT_CLASS_ID: SCOUT_MARK_HELP,
	Encounter.COMMANDER_CLASS_ID: COMMANDER_RALLY_HELP,
	Encounter.WITCH_CLASS_ID: WITCH_RITUAL_HELP,
	Encounter.PSYCHIC_CLASS_ID: PSYCHIC_GUARD_HELP
}

var _special_attack := Button.new()
var _mark_target := Button.new()
var _rally := Button.new()
var _field_aid_buttons: Dictionary = {}
var _field_aid_targets: Dictionary = {}
var _reroute := Button.new()
var _clear_rubble := Button.new()
var _guard := Button.new()
var _actor := ""
var _action := ""
var _end_action := "guard"
var _tiles: Dictionary = {}

func _ready() -> void:
	add_theme_constant_override("separation", 8)
	_turn.name = "ArchiveTurn"
	_roster.name = "ArchiveRoster"
	_events.name = "ArchiveEvents"
	for label in [_turn, _roster, _events]:
		label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	add_child(_turn)
	add_child(_roster)
	_board.add_theme_constant_override("h_separation", 4)
	_board.add_theme_constant_override("v_separation", 4)
	add_child(_board)
	_details_toggle.name = "ArchiveUnitDetailsToggle"
	_details_toggle.text = "Show unit details"
	_details_toggle.accessibility_name = _details_toggle.text
	_details_toggle.custom_minimum_size.y = 44
	_details_toggle.hide()
	_details_toggle.pressed.connect(_toggle_unit_details)
	add_child(_details_toggle)
	_motion_toggle.name = "ArchiveMotionToggle"
	_motion_toggle.custom_minimum_size.y = 44
	_motion_toggle.pressed.connect(_toggle_motion)
	_motion_toggle.hide()
	add_child(_motion_toggle)
	add_child(_events)
	_strike.name = "ArchiveStrike"
	_strike.custom_minimum_size.y = 44
	_strike.pressed.connect(func(): command_requested.emit(_actor, _action, Vector2i(-1, -1)))
	add_child(_strike)
	_special_attack.name = "ArchiveSpecialAttack"
	_special_attack.custom_minimum_size.y = 44
	_special_attack.tooltip_text = "Use once per fight within %d tiles in a clear row or column. Resistance reduces damage. A miss still spends the charge." % Encounter.SPECIAL_REACH
	_special_attack.hide()
	_special_attack.pressed.connect(func(): command_requested.emit(_actor, Encounter.SPECIAL_ATTACK, Vector2i(-1, -1)))
	add_child(_special_attack)
	_mark_target.name = "ArchiveMarkTarget"
	_mark_target.custom_minimum_size.y = 44
	_mark_target.tooltip_text = SCOUT_MARK_HELP
	_mark_target.pressed.connect(func(): command_requested.emit(_actor, Encounter.MARK_TARGET, Vector2i(-1, -1)))
	_mark_target.hide()
	add_child(_mark_target)
	_rally.name = "ArchiveRally"
	_rally.custom_minimum_size.y = 44
	_rally.tooltip_text = COMMANDER_RALLY_HELP
	_rally.pressed.connect(func(): command_requested.emit(_actor, Encounter.RALLY, Vector2i(-1, -1)))
	_rally.hide()
	add_child(_rally)
	for member: String in Encounter.PARTY:
		var aid := Button.new()
		aid.name = "ArchiveFieldAid%s" % member.capitalize()
		aid.custom_minimum_size.y = 44
		aid.tooltip_text = FIELD_AID_HELP
		aid.pressed.connect(_request_field_aid.bind(member))
		aid.hide()
		_field_aid_buttons[member] = aid
		add_child(aid)
	_reroute.name = "ArchiveReroutePower"
	_reroute.custom_minimum_size.y = 44
	_reroute.text = "Reroute backup power and end turn"
	_reroute.hide()
	_reroute.pressed.connect(func(): command_requested.emit(_actor, Encounter.RESTORE_GRID, Vector2i(-1, -1)))
	add_child(_reroute)
	_clear_rubble.name = "CampaignClearQuarryRubble"
	_clear_rubble.custom_minimum_size.y = 44
	_clear_rubble.text = "Clear the quarry rubble and end turn"
	_clear_rubble.hide()
	_clear_rubble.pressed.connect(func(): command_requested.emit(_actor, Encounter.CLEAR_RUBBLE, Vector2i(-1, -1)))
	add_child(_clear_rubble)
	_guard.name = "ArchiveGuard"
	_guard.custom_minimum_size.y = 44
	_guard.text = "Guard and end turn"
	_guard.pressed.connect(func(): command_requested.emit(_actor, _end_action, Vector2i(-1, -1)))
	_guard.focus_entered.connect(func(): inset_focus_requested.emit())
	add_child(_guard)

func _toggle_unit_details() -> void:
	_roster.visible = not _roster.visible
	_details_toggle.text = "Hide unit details" if _roster.visible else "Show unit details"
	_details_toggle.accessibility_name = _details_toggle.text

func set_narrow_layout(narrow: bool) -> void:
	_special_attack.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART if narrow else TextServer.AUTOWRAP_OFF

func focused_inset_action() -> Control:
	if _special_attack.autowrap_mode == TextServer.AUTOWRAP_OFF:
		return null
	if _special_attack.has_focus():
		return _special_attack
	if _reroute.has_focus():
		return _reroute
	if _guard.has_focus():
		return _guard
	return null

const OpeningBoardArtSlots = preload("res://src/visual/OpeningBoardArtSlots.gd")
const BattleFacing = preload("res://src/visual/BattleFacing.gd")
const BattleVisualPath = preload("res://src/visual/BattleVisualPath.gd")
const AnunnakiMotion = preload("res://src/visual/AnunnakiAvatarMotion.gd")
const PressureAgentSheet = preload("res://assets/opening_preview/pressure_agent_motion_sheet.png")
var _visual_units: Dictionary = {}
var _visual_events: Array = []
var _visual_walk_paths: Dictionary = {}
var _visual_blockers: Array = []

func show_turn(checkpoint: Dictionary) -> void:
	_guard.disabled = false
	_details_toggle.disabled = false
	var state: Dictionary = checkpoint["encounter"]
	# Capture in-flight visual walks before the per-tile slots are reassigned.
	var previous_walks := {}
	var previous_facing := {}
	for id in _visual_units:
		var unit: Dictionary = _visual_units[id]
		var old_cell := Vector2i(int(unit.get("x", -1)), int(unit.get("y", -1)))
		if _tiles.has(old_cell):
			var old_slot := (_tiles[old_cell] as Button).get_node_or_null("ArtSpriteSlot")
			var old_motion: Node = old_slot.get_node_or_null("AnunnakiMotion") if old_slot != null else null
			if old_slot != null:
				previous_facing[id] = old_slot.get_meta("motion_render_direction", old_slot.get_meta("battle_facing", ""))
			if old_motion != null:
				var snapshot: Dictionary = old_motion.walk_snapshot()
				if not snapshot.is_empty():
					snapshot["cell"] = old_cell
					previous_walks[id] = snapshot
	var motion_triggers := _visual_motion_triggers(state)
	var opponent: String = state["opponent"]
	var display: Array = OPPONENT_DISPLAY[opponent]
	var captions := {"hero": "1", "companion": "2", opponent: display[0]}
	var names := {
		"hero": checkpoint["hero"]["name"],
		"companion": checkpoint["companion"]["name"],
		opponent: display[1]
	}
	_actor = state["active_unit"]
	_turn.text = "%s’s turn. Strike or guard." % names[_actor]
	if not state["moves"].is_empty():
		_turn.text = "%s’s turn. Move up to %d tiles once, then strike or guard." % [names[_actor], state["units"][_actor]["movement"]]
	var budget: Dictionary = state.get("action_budget", {})
	var cost: int = budget.get("major_cost", 0)
	var short_on_points := not budget.is_empty() and int(budget["remaining"]) < cost
	_end_action = Encounter.END_TURN if short_on_points else "guard"
	_guard.text = "End turn" if short_on_points else "Guard and end turn"
	if short_on_points:
		_guard.tooltip_text = "End this turn without guarding."
	elif state.get("guard_interception", false):
		_guard.tooltip_text = "Guard increases Defense until your next turn. Intercept one legal enemy attack aimed at an adjacent ally, spending guard even if the attack misses."
	else:
		_guard.tooltip_text = "Guard increases Defense until your next turn."
	if not budget.is_empty():
		_turn.text = "%s’s turn · %d/%d AP. First move is free. Extra moves cost %d AP." % [
			names[_actor], budget["remaining"], state["units"][_actor]["action_capacity"], Encounter.EXTRA_MOVE_COST
		]
		if not short_on_points:
			_guard.text += " (%d AP)" % cost
		_reroute.text = "Reroute backup power (%d AP)" % cost
		_clear_rubble.text = "Clear the quarry rubble (%d AP)" % cost
	else:
		_reroute.text = "Reroute backup power and end turn"
		_clear_rubble.text = "Clear the quarry rubble and end turn"
	var tide: Dictionary = state.get("tide", {})
	var tide_damage: Dictionary = tide.get("damage_by_unit", {})
	var active_tide_damage: int = tide_damage.get(_actor, tide.get("damage", 0))
	if not tide.is_empty():
		if tide["surges_next"]:
			_turn.text += " If %s stays in a channel, the next surge deals %d damage." % [names[_actor], active_tide_damage]
		else:
			_turn.text += " Channels recede when the sentry acts."
	var grid: Dictionary = state.get("grid", {})
	var shielded: bool = not grid.is_empty() and not grid["restored"]
	_reroute.visible = shielded
	_reroute.disabled = not grid.get("can_restore", false)
	if shielded:
		_turn.text += " The %s is shielded." % display[1]
		if grid.has("remote_reach"):
			_turn.text += " Reach the relay or line up within %d tiles to reroute remotely." % grid["remote_reach"]
			_reroute.tooltip_text = ENGINEER_REROUTE_HELP
			if grid["remote"]:
				_reroute.text = "Remote reroute (%d AP)" % cost
		else:
			_turn.text += " Reroute backup power from the relay tile."
			_reroute.tooltip_text = "Stand on the marked relay to reroute backup power."
	var anchors: Dictionary = state.get("causeway_anchors", {})
	var remaining_anchors: Array = anchors.get("remaining", [])
	if not anchors.is_empty():
		var required: int = anchors["required"]
		_turn.text += " Anchors secured %d/%d." % [required - remaining_anchors.size(), required]
		if not remaining_anchors.is_empty():
			_turn.text += " End a move on each marked anchor before the final strike."
	var rubble: Dictionary = state.get("rubble", {})
	_clear_rubble.visible = rubble.get("present", false)
	_clear_rubble.disabled = not rubble.get("can_clear", false)
	var overload: Dictionary = state.get("overload", {})
	var radiant_resistance: Dictionary = overload.get("resistance", {})
	var fear: Dictionary = state.get("fear", {})
	var shaken: Dictionary = fear.get("shaken", {})
	var fear_protection: Dictionary = fear.get("protection", {})
	if fear.get("ready", false):
		_turn.text += " The House can shake party members within %d tiles when it acts." % fear["range"]
	var marked: bool = state.get("opponent_marked", false)
	if marked:
		_turn.text += " The next attack on the marked target gains %d power and %d percentage points to hit." % [
			Encounter.MARK_POWER_BONUS, Encounter.MARK_HIT_BONUS
		]
	var roster := PackedStringArray()
	var occupied := {}
	for id in captions:
		var unit: Dictionary = state["units"][id]
		var health := "%d/%d HP" % [unit["hp"], unit["max_hp"]] if unit["hp"] > 0 else "Downed"
		if unit["guarding"] and unit["hp"] > 0:
			health += ", guarding"
		if id == opponent and marked:
			health += ", marked"
		roster.append("%s  %s (%s)" % [captions[id], names[id], health])
		if id in Encounter.PARTY:
			for item in checkpoint["equipment"]:
				if checkpoint["equipment"][item] == id:
					roster.append("    %s" % Equipment.ITEMS[item]["name"])
			roster.append("    Strike %d · Defense %d · Move %d · Initiative %d" % [unit["attack"], unit["defense"], unit["movement"], unit["initiative"]])
			if unit.has("guard_bonus"):
				roster.append("    Guard +%d physical Defense" % unit["guard_bonus"])
		elif unit.get("reach", 1) > 1:
			roster.append("    Gantry sweep · Reach %d in a straight line" % unit["reach"])
		if tide_damage.has(id) and tide_damage[id] < tide["damage"]:
			roster.append("    Pressure resistance · %d damage per surge" % tide_damage[id])
		if radiant_resistance.get(id, false):
			roster.append("    Radiant overload resistance")
		elif overload.get("target") == id:
			var timing := "this turn" if overload["active"] else "next turn"
			roster.append("    Dazzled · −%d percentage points to hit %s" % [overload["hit_penalty"], timing])
		match fear_protection.get(id, ""):
			"species":
				roster.append("    Fear pressure resistance")
			"focus":
				roster.append("    Focus resists fear pressure")
		if shaken.has(id):
			var timing := "this turn" if shaken[id] == "active" else "next turn"
			roster.append("    Shaken · Move %d %s" % [maxi(1, int(unit["movement"]) - 1), timing])
		if unit.has("resistance"):
			var stats := "    Resistance %d" % unit["resistance"]
			if unit.has("evasion"):
				stats += " · Accuracy %d · Evasion %d" % [unit["accuracy"], unit["evasion"]]
			if unit["special_ready"] and id == opponent:
				stats += " · Radiant overload ready" if not overload.is_empty() else " · Special attack ready"
			roster.append(stats)
		if state.get("rallied", {}).has(id):
			roster.append("    Rallied · +2 power on next attack")
		if unit.has("psychic_guard_bonus"):
			roster.append("    Psychic Guard · +%d Resistance while guarding" % unit["psychic_guard_bonus"])
		if unit.has("ritual_bonus"):
			roster.append("    Ritual Focus · +%d special attack power" % unit["ritual_bonus"])
		if unit.has("field_aid_ready"):
			roster.append("    Field Aid ready" if unit["field_aid_ready"] else "    Field Aid used")
		if unit["hp"] > 0:
			occupied[Vector2i(unit["x"], unit["y"])] = id
	_roster.text = "\n".join(roster)
	var events := PackedStringArray()
	for hit in state["events"]:
		if hit.has("intercepted_for"):
			events.append("%s intercepted the attack for %s." % [names[hit["defender"]], names[hit["intercepted_for"]]])
		if hit.has("rallied_by"):
			events.append("%s rallied %s." % [names[hit["rallied_by"]], names[hit["rallied"]]])
		elif hit.has("marked_by"):
			events.append("%s marked %s." % [names[hit["marked_by"]], names[opponent]])
		elif hit.has("healer"):
			events.append("%s treated %s and restored %d HP." % [names[hit["healer"]], names[hit["healed"]], hit["healing"]])
		elif hit.has("grid_restored"):
			if hit.has("remote_reroute_by"):
				events.append("%s rerouted backup power remotely and dropped the shield." % names[hit["remote_reroute_by"]])
			else:
				events.append("Backup power drops the shield around %s." % display[1])
		elif hit.has("secured_anchor_by"):
			events.append("%s secured a causeway anchor." % names[hit["secured_anchor_by"]])
		elif hit.has("cleared_rubble_by"):
			events.append("%s cleared the quarry rubble." % names[hit["cleared_rubble_by"]])
		elif hit.has("fear_target"):
			var target: String = names[hit["fear_target"]]
			match hit["protection"]:
				"species":
					events.append("%s resisted the fear pulse." % target)
				"focus":
					events.append("%s kept their composure through the fear pulse." % target)
				_:
					events.append("The fear pulse shook %s for their next turn." % target)
		elif hit.has("tide_target"):
			var target: String = names[hit["tide_target"]]
			if hit.get("pressure_resisted", false):
				events.append("%s resisted the tide pressure and took %d damage." % [target, hit["damage"]])
			else:
				events.append("The tide hit %s for %d." % [target, hit["damage"]])
		elif hit.get("missed", false):
			var attack := "special attack" if hit.get("special", false) else "strike"
			events.append("%s missed %s with a %s." % [names[hit["attacker"]], names[hit["defender"]], attack])
		elif hit.get("special", false):
			var target: String = names[hit["defender"]]
			events.append("%s hit %s with a special attack for %d." % [names[hit["attacker"]], target, hit["damage"]])
			if hit.get("dazzled", false):
				events.append("%s is dazzled for their next turn." % target)
			elif hit.get("overload_resisted", false):
				events.append("%s resisted the radiant overload." % target)
		else:
			events.append("%s hit %s for %d." % [names[hit["attacker"]], names[hit["defender"]], hit["damage"]])
		if hit.get("mark_spent", false):
			events.append("The attack spent the mark.")
	_events.text = " ".join(events)
	_events.visible = not events.is_empty()
	var projected: bool = state.get("id", "") == Encounter.ID
	_motion_toggle.visible = projected
	_update_motion_toggle()
	if projected != (_board is OpeningIsometricBoard):
		var index := _board.get_index()
		_board.free()
		_board = OpeningIsometricBoard.new() if projected else GridContainer.new()
		add_child(_board)
		move_child(_board, index)
		_details_toggle.visible = projected
		_roster.visible = not projected
		_details_toggle.text = "Show unit details"
		_details_toggle.accessibility_name = _details_toggle.text
		if projected:
			move_child(_roster, _details_toggle.get_index())
		else:
			move_child(_roster, _board.get_index())
		_tiles.clear()
		_board_width = 0
		_board_height = 0
	if _board_width != int(state["width"]) or _board_height != int(state["height"]) or _tiles.size() != state["width"] * state["height"]:
		for tile in _board.get_children():
			tile.free()
		_tiles.clear()
		_build_board(state["width"], state["height"])
	var first_move: Button
	for cell in _tiles:
		var tile: Button = _tiles[cell]
		tile.set_meta("visual_defeat_shadow", false)
		var coordinate := {"x": cell.x, "y": cell.y}
		var id: String = occupied.get(cell, "")
		var blocked: bool = state["blocked_cells"].has(coordinate)
		tile.disabled = not state["moves"].has(coordinate)
		tile.focus_mode = Control.FOCUS_NONE if tile.disabled else Control.FOCUS_ALL
		tile.text = "×" if blocked else captions.get(id, "·")
		tile.tooltip_text = names.get(id, "Crates" if blocked else "Tile %d, %d" % [cell.x + 1, cell.y + 1])
		if tide.get("cells", []).has(coordinate):
			var surge: bool = tide["surges_next"]
			if id.is_empty():
				tile.text = "!" if surge else "~"
			if surge:
				tile.tooltip_text += " · Tide channel. Surge deals %d damage to %s on the next sentry turn." % [active_tide_damage, names[_actor]]
			else:
				tile.tooltip_text += " · Tide channel. Water recedes on the next sentry turn."
		if coordinate == grid.get("relay"):
			if id.is_empty():
				tile.text = "R"
			tile.tooltip_text = "Backup relay · Shield active" if shielded else "Backup relay · Power rerouted"
		if remaining_anchors.has(coordinate):
			if id.is_empty():
				tile.text = "A"
			tile.tooltip_text += " · Causeway anchor. End a move here to secure."
		if _clear_rubble.visible and coordinate == rubble["cell"]:
			tile.text = "R"
			tile.tooltip_text = "Quarry rubble. Clear it from an adjacent tile."
		if not tile.disabled:
			if fear.get("ready", false):
				var source: Dictionary = state["units"][opponent]
				if absi(cell.x - int(source["x"])) + absi(cell.y - int(source["y"])) <= int(fear["range"]):
					tile.tooltip_text += " · Within fear pulse range"
			if not budget.is_empty():
				tile.tooltip_text += " · %d AP" % budget["move_cost"]
			if first_move == null:
				first_move = tile
		if state.get("id", "") == Encounter.ID:
			var art_sprite := id if id in ["hero", "companion"] else ("enemy" if id == opponent else "")
			var art_highlight := "target" if id == opponent and state["strike_damage"] > 0 else ("move" if not tile.disabled else "")
			OpeningBoardArtSlots.assign(tile, "blocker" if blocked else "floor", art_sprite, art_highlight, cell.x + 2 * cell.y)
			if art_sprite.is_empty():
				var empty_slot := tile.get_node("ArtSpriteSlot") as TextureRect
				var old_motion := empty_slot.get_node_or_null("AnunnakiMotion")
				if old_motion != null:
					old_motion.stop()
				# A defeated character may briefly remain as a visual-only reaction;
				# the existing tile's availability and accessible name stay unchanged.
				if not _reduce_motion():
					for fallen in ["hero", "companion", opponent]:
						var unit: Dictionary = state["units"].get(fallen, {})
						var character: Dictionary = checkpoint.get(fallen, {})
						if "defeat" in str(motion_triggers.get(fallen, "")).split("|") and (fallen == opponent or fallen == "companion" or str(character.get("species_id", "")).to_lower() == "anunnaki") and Vector2i(unit.get("x", -1), unit.get("y", -1)) == cell:
							if old_motion == null:
								old_motion = AnunnakiMotion.new()
								old_motion.name = "AnunnakiMotion"
								empty_slot.add_child(old_motion)
							empty_slot.show()
							tile.set_meta("visual_defeat_shadow", true)
							tile.queue_redraw()
							old_motion.configure(empty_slot, BattleFacing.direction(state, fallen), motion_triggers[fallen], false, true, PressureAgentSheet if fallen == opponent else (AnunnakiMotion.COMPANION_SHEET if fallen == "companion" else AnunnakiMotion.SHEET))
			if not art_sprite.is_empty():
				var facing: String = BattleFacing.direction(state, id)
				var slot := tile.get_node("ArtSpriteSlot") as TextureRect
				slot.set_meta("battle_facing", facing)
				slot.flip_h = facing.ends_with("left")
				var motion := slot.get_node_or_null("AnunnakiMotion")
				var character: Dictionary = checkpoint.get(id, {}) if id in ["hero", "companion"] else {}
				if id == opponent or id == "companion" or str(character.get("species_id", "")).to_lower() == "anunnaki":
					if motion == null:
						motion = AnunnakiMotion.new()
						motion.name = "AnunnakiMotion"
						slot.add_child(motion)
					motion.configure(slot, facing, motion_triggers.get(id, ""), _reduce_motion(), false, PressureAgentSheet if id == opponent else (AnunnakiMotion.COMPANION_SHEET if id == "companion" else AnunnakiMotion.SHEET))
				elif motion != null:
					motion.stop()

		else:
			OpeningBoardArtSlots.clear(tile)
	if _board is OpeningIsometricBoard:
		_board.call("update_focus", _tiles)
		for cell in _tiles:
			var actor_id: String = occupied.get(cell, "")
			var slot := (_tiles[cell] as Button).get_node("ArtSpriteSlot") as TextureRect
			var animator := slot.get_node_or_null("AnunnakiMotion")
			if animator != null:
				animator.sync_layout()
				if _visual_walk_paths.has(actor_id):
					var points: Array[Vector2] = []
					for point in _visual_walk_paths[actor_id]:
						points.append((_board.call("cell_position", point) - _board.call("cell_position", cell)) / _board.call("board_scale"))
					var elapsed := 0.0
					var initial_facing := str(previous_facing.get(actor_id, ""))
					if previous_walks.has(actor_id):
						var previous: Dictionary = previous_walks[actor_id]
						var shift: Vector2 = (_board.call("cell_position", previous["cell"]) - _board.call("cell_position", cell)) / _board.call("board_scale")
						var combined: Array[Vector2] = []
						for point in previous["points"]:
							combined.append(point + shift)
						for i in range(1, points.size()):
							combined.append(points[i])
						points = combined
						elapsed = float(previous["elapsed"])
						initial_facing = str(previous["initial_facing"])
					animator.start_walk(points, elapsed, initial_facing)
	_action = "finish" if state["can_finish"] else "strike"
	_strike.disabled = state["strike_damage"] == 0
	if state["can_finish"]:
		_strike.text = display[2]
	elif shielded:
		_strike.text = "Strike (shield active)"
	elif not remaining_anchors.is_empty() and state["units"][opponent]["hp"] == 1:
		_strike.text = "Strike (secure both anchors)"
	elif short_on_points:
		_strike.text = "Strike (needs %d AP)" % cost
	elif _strike.disabled:
		_strike.text = "Strike (move adjacent first)"
	else:
		_strike.text = "Strike (%d damage)" % state["strike_damage"]
	if not _strike.disabled and state.has("strike_hit_chance"):
		if state["can_finish"]:
			_strike.text = "%s (%d%% to hit)" % [display[2], state["strike_hit_chance"]]
		else:
			_strike.text = "Strike (%d damage · %d%% to hit)" % [state["strike_damage"], state["strike_hit_chance"]]
	if not _strike.disabled and not budget.is_empty():
		_strike.text += " · %d AP" % cost
	var special: Dictionary = state.get("special_attack", {})
	_special_attack.visible = not special.is_empty()
	var special_damage: int = special.get("damage", 0)
	_special_attack.disabled = special_damage == 0
	if special_damage > 0:
		var name := "Finish with special attack" if special["can_finish"] else "Special attack"
		var prediction := "%d damage" % special_damage
		if special.has("hit_chance"):
			prediction += " · %d%% to hit" % special["hit_chance"]
		_special_attack.text = "%s (%s)" % [name, prediction]
		if not budget.is_empty():
			_special_attack.text += " · %d AP" % cost
	elif special.get("ready", false):
		_special_attack.text = "Special attack (needs %d AP)" % cost if short_on_points else "Special attack (needs a clear target)"
	else:
		_special_attack.text = "Special attack used"
	var rally: Dictionary = state.get("rally", {})
	_rally.visible = not rally.is_empty()
	_rally.disabled = rally.get("target", "").is_empty()
	if not rally.get("ready", false):
		_rally.text = "Rally used"
	elif _rally.disabled:
		_rally.text = "Rally (needs an adjacent ally and %d AP)" % cost
	else:
		_rally.text = "Rally %s (+2 attack power · %d AP)" % [names[rally["target"]], cost]
	_show_scout_mark(state.get("scout_mark", {}), marked, shielded, cost)
	var first_aid := _show_field_aid(state.get("field_aid", {}), names, short_on_points, cost)
	show()
	if not _strike.disabled:
		_strike.grab_focus()
	elif _reroute.visible and not _reroute.disabled:
		_reroute.grab_focus()
	elif _clear_rubble.visible and not _clear_rubble.disabled:
		_clear_rubble.grab_focus()
	elif _special_attack.visible and not _special_attack.disabled:
		_special_attack.grab_focus()
	elif _rally.visible and not _rally.disabled:
		_rally.grab_focus()
	elif _mark_target.visible and not _mark_target.disabled:
		_mark_target.grab_focus()
	elif first_aid != null:
		first_aid.grab_focus()
	elif first_move != null:
		first_move.grab_focus()
	else:
		_guard.grab_focus()

# An unknown system preference defaults to reduced motion until the player opts in.
func _system_motion_preference() -> int:
	return int(DisplayServer.call("accessibility_should_reduce_animation")) if DisplayServer.has_method("accessibility_should_reduce_animation") else -1

func _reduce_motion() -> bool:
	var system := _system_motion_preference()
	if system == 1:
		return true
	return _motion_choice == 1 if _motion_choice >= 0 else system != 0

func _update_motion_toggle() -> void:
	var locked := _system_motion_preference() == 1
	_motion_toggle.disabled = locked
	_motion_toggle.text = "Motion reduced by system" if locked else ("Enable motion" if _reduce_motion() else "Reduce motion")
	_motion_toggle.accessibility_name = _motion_toggle.text
	_motion_toggle.tooltip_text = "Motion is reduced when the system requests it. Otherwise this choice lasts for this session."

func _toggle_motion() -> void:
	if _system_motion_preference() == 1:
		return
	_motion_choice = 0 if _reduce_motion() else 1
	_update_motion_toggle()
	for tile in _tiles.values():
		var slot := tile.get_node_or_null("ArtSpriteSlot") as TextureRect
		if slot == null or not slot.visible or not slot.texture is AtlasTexture:
			continue
		var animator := slot.get_node_or_null("AnunnakiMotion")
		if animator != null:
			animator.configure(slot, str(slot.get_meta("battle_facing", "")), "", _reduce_motion(), false, animator.source_sheet())
			animator.sync_layout()

func lock_outcome_controls() -> void:
	for tile in _tiles.values():
		tile.disabled = true
		tile.focus_mode = Control.FOCUS_NONE
	for button in [_strike, _special_attack, _mark_target, _rally, _reroute, _clear_rubble, _guard, _details_toggle, _motion_toggle] + _field_aid_buttons.values():
		button.disabled = true

func _visual_motion_triggers(state: Dictionary) -> Dictionary:
	var triggers := {}
	_visual_walk_paths.clear()
	var units: Dictionary = state.get("units", {})
	var events: Array = state.get("events", [])
	if not _visual_units.is_empty():
		for id in ["hero", "companion", str(state.get("opponent", ""))]:
			if units.has(id) and _visual_units.has(id):
				var now: Dictionary = units[id]
				var before: Dictionary = _visual_units[id]
				if now.get("x") != before.get("x") or now.get("y") != before.get("y"):
					var destination := Vector2i(int(now["x"]), int(now["y"]))
					var route := BattleVisualPath.path(int(state.get("width", 0)), int(state.get("height", 0)), _visual_blockers, _visual_units, id, destination)
					if route.size() >= 2:
						triggers[id] = "walk"
						_visual_walk_paths[id] = route
		if events != _visual_events:
			for event in events:
				var attacker: String = event.get("attacker", "")
				var defender: String = event.get("defender", "")
				if attacker in ["hero", "companion", str(state.get("opponent", ""))]:
					_append_motion(triggers, attacker, "action")
				if defender in ["hero", "companion", str(state.get("opponent", ""))] and not event.get("missed", false):
					_append_motion(triggers, defender, "defeat" if int(units.get(defender, {}).get("hp", 0)) <= 0 else "hit")
	_visual_units = units.duplicate(true)
	_visual_events = events.duplicate(true)
	_visual_blockers = state.get("blocked_cells", []).duplicate(true)
	return triggers

func _append_motion(triggers: Dictionary, actor: String, mode: String) -> void:
	var previous: String = triggers.get(actor, "")
	triggers[actor] = previous + "|" + mode if not previous.is_empty() else mode

func _show_scout_mark(ability: Dictionary, marked: bool, shielded: bool, cost: int) -> void:
	_mark_target.visible = not ability.is_empty()
	_mark_target.disabled = not ability.get("can_mark", false)
	if not _mark_target.disabled:
		_mark_target.text = "Mark target (%d AP)" % cost
	elif not ability.get("ready", false):
		_mark_target.text = "Mark Target used"
	elif marked:
		_mark_target.text = "Target already marked"
	elif shielded:
		_mark_target.text = "Mark target (shield active)"
	else:
		_mark_target.text = "Mark target (clear line within %d tiles · %d AP)" % [Encounter.MARK_REACH, cost]

func _show_field_aid(ability: Dictionary, names: Dictionary, short_on_points: bool, cost: int) -> Button:
	_field_aid_targets = ability.get("targets", {})
	var first: Button
	for member: String in Encounter.PARTY:
		var button: Button = _field_aid_buttons[member]
		var target: Dictionary = _field_aid_targets.get(member, {})
		button.visible = not target.is_empty()
		button.disabled = target.is_empty()
		if button.visible:
			var verb := "Revive" if target.get("revive", false) else "Field Aid"
			button.text = "%s · %s (+%d HP) · %d AP" % [verb, names[member], target["healing"], cost]
			if first == null:
				first = button
	if first == null and not ability.is_empty():
		var status: Button = _field_aid_buttons[_actor]
		status.show()
		if not ability["ready"]:
			status.text = "Field Aid used"
		elif short_on_points:
			status.text = "Field Aid (needs %d AP)" % cost
		else:
			status.text = "Field Aid (needs an injured target in reach)"
	return first

func _request_field_aid(member: String) -> void:
	var target: Dictionary = _field_aid_targets.get(member, {})
	if not target.is_empty():
		var cell: Dictionary = target["to"]
		command_requested.emit(_actor, Encounter.FIELD_AID, Vector2i(cell["x"], cell["y"]))

func _build_board(width: int, height: int) -> void:
	_board_width = width
	_board_height = height
	if _board is GridContainer:
		(_board as GridContainer).columns = width
		_board.add_theme_constant_override("h_separation", 4)
		_board.add_theme_constant_override("v_separation", 4)
	else:
		_board.call("configure", width, height)
	for y in range(height):
		for x in range(width):
			var cell := Vector2i(x, y)
			var tile: Button = OpeningIsometricTile.new() if _board is OpeningIsometricBoard else Button.new()
			tile.name = "ArchiveTile%d_%d" % [x, y]
			tile.custom_minimum_size = Vector2(44, 44)
			if _board is OpeningIsometricBoard:
				tile.call("configure_depth", x + y)
				tile.scale = Vector2.ONE * float(_board.call("board_scale"))
				tile.position = _board.call("cell_position", cell)
			tile.pressed.connect(_request_move.bind(cell))
			_tiles[cell] = tile
			_board.add_child(tile)

func _request_move(cell: Vector2i) -> void:
	command_requested.emit(_actor, "move", cell)
