extends SceneTree

const Progression = preload("res://src/rpg/phase11_progression_view_20260527.gd")
var failures: Array[String] = []
var checks := 0

func _init() -> void:
	call_deferred("run_checks")

func expect(condition: bool, message: String) -> void:
	checks += 1
	if not condition:
		failures.append(message)

func run_checks() -> void:
	var view := Progression.new()
	var base: Dictionary = Progression.DEFAULT_CHARACTER.duplicate(true)
	base["class_id"] = "engineer"
	base["species_id"] = "StarSeed"
	base["available_stat_points"] = 5
	var expected: Dictionary = {}
	for selection in [
		{"origin_selection": {"physical_species_id": "human_terran"}},
		{"originSelection": {"physicalSpeciesId": "Anunnaki"}},
		{"physical_species_id": "anunnaki"},
		{"physicalSpeciesId": "Human_Terran"},
		{"origin_selection": {"physicalSpeciesId": "human_terran"}, "physical_species_id": "anunnaki"},
	]:
		var character := base.duplicate(true)
		character.merge(selection)
		var before := character.duplicate(true)
		view.load_character(character)
		var preview: Dictionary = view.last_character_spec_preview
		var actual: Dictionary = preview["stat_allocation_preview"]
		var body: String = "human_terran" if (selection.has("origin_selection") or selection.has("physicalSpeciesId")) else "anunnaki"
		expected = view.preview_build_stat_allocation("engineer", "StarSeed", character["stat_block"], 5, body)
		expect(expected.get("valid", false), "Direct preview validates the selected body")
		expect(actual.get("valid", false) and actual.get("physical_species_id") == body and actual.get("allocation") == expected.get("allocation"), "View forwards the selected physical species and matches direct allocation: %s" % str(selection))
		expect(character == before, "Loading the preview does not mutate the caller's character")
	for selection in [{}, {"physical_species_id": "starseed"}, {"physical_species_id": "unknown_species"}, {"physical_species_id": 12}]:
		var character := base.duplicate(true)
		character.merge(selection)
		view.load_character(character)
		var actual: Dictionary = view.last_character_spec_preview["stat_allocation_preview"]
		expect(not actual.get("valid", true) and actual.get("allocation", {}).is_empty(), "Missing or invalid physical species cannot allocate points")
	var ordinary := base.duplicate(true)
	ordinary["species_id"] = "human_terran"
	view.load_character(ordinary)
	var actual: Dictionary = view.last_character_spec_preview["stat_allocation_preview"]
	expected = view.preview_build_stat_allocation("engineer", "human_terran", ordinary["stat_block"], 5)
	expect(actual.get("valid", false) and actual.get("allocation") == expected.get("allocation"), "Ordinary species retain the existing preview")
	expect(not actual.get("official_rewards_allowed", true), "The preview cannot grant progression rewards")
	view.free()
	if failures.is_empty():
		print("Starseed allocation preview passed: %d checks" % checks)
		quit(0)
	else:
		for failure in failures:
			printerr("FAIL: " + failure)
		quit(1)
