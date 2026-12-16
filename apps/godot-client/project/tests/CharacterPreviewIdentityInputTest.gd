extends SceneTree

const Progression = preload("res://src/rpg/phase11_progression_view_20260527.gd")
var failed := 0

func _init() -> void:
	call_deferred("run_checks")

func run_checks() -> void:
	var view := Progression.new()
	var cases := [
		{"species_id": 7, "class_id": "engineer"},
		{"species_id": "human_terran", "class_id": {"unexpected": 1}},
		{"species_id": [], "class_id": null},
	]
	for input in cases:
		var character: Dictionary = Progression.DEFAULT_CHARACTER.duplicate(true)
		character.merge(input, true)
		character["available_stat_points"] = 5
		var before := character.duplicate(true)
		view.load_character(character)
		var preview: Dictionary = view.last_character_spec_preview
		var allocation: Dictionary = preview.get("stat_allocation_preview", {})
		if not preview.has("stat_allocation_preview") or allocation.get("valid", true) or not allocation.get("allocation", {"missing": true}).is_empty() or character != before:
			failed += 1
			printerr("FAIL malformed character input did not return a stable rejected preview")
	if failed == 0:
		print("Character preview identity input: 3/3 checks passed")
	view.free()
	quit(1 if failed > 0 else 0)
