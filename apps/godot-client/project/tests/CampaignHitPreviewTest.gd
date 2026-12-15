extends SceneTree

const Progression = preload("res://src/rpg/phase11_progression_view_20260527.gd")
const Encounter = preload("res://src/combat/EkurArchiveEncounter.gd")
const Stats = preload("res://src/exported_runtime/phase11_stat_block_20260521.gd")

var failures: Array[String] = []
var checks := 0

func expect(condition: bool, message: String) -> void:
	checks += 1
	if not condition:
		failures.append(message)

func _init() -> void:
	call_deferred("run_checks")

func run_checks() -> void:
	var view := Progression.new()
	var cases := [[0, 0, 90], [1, 0, 92], [0, 1, 88], [100, 0, 95], [0, 100, 5], [7, 7, 90]]
	for values in cases:
		var attacker := {"accuracy": values[0]}
		var target := {"evasion": values[1]}
		var preview: Dictionary = view.preview_campaign_hit_chance(attacker, target)
		var battle = Encounter.new(Encounter.ID, "", {}, -1, Encounter.RULES_VERSION)
		battle._units["hero"]["accuracy"] = values[0]
		battle._units[Encounter.OPPONENT]["evasion"] = values[1]
		battle._units[Encounter.OPPONENT]["x"] = 1
		var forecast: Dictionary = battle._forecast("hero", Encounter.OPPONENT)
		expect(preview.get("valid", false) and preview.get("hit_chance_percent") == values[2], "Expected campaign percentage for %s" % [values])
		expect(forecast.get("hit_chance") == preview.get("hit_chance_percent"), "Preview matches unmodified encounter for %s" % [values])
		expect(not preview.get("temporary_encounter_effects_included", true), "Temporary effects remain encounter-only")
	var marked_battle = Encounter.new(Encounter.ID, "", {}, -1, Encounter.RULES_VERSION)
	marked_battle._units[Encounter.OPPONENT]["x"] = 1
	marked_battle._units["hero"]["accuracy"] = 0
	marked_battle._units[Encounter.OPPONENT]["evasion"] = 5
	marked_battle._opponent_marked = true
	var marked_forecast: Dictionary = marked_battle._forecast("hero", Encounter.OPPONENT)
	var unmodified: Dictionary = view.preview_campaign_hit_chance({"accuracy": 0}, {"evasion": 5})
	expect(unmodified.get("hit_chance_percent") == 80 and marked_forecast.get("hit_chance") == 90, "Mark affects the encounter, not the build preview")
	var character: Dictionary = Progression.DEFAULT_CHARACTER.duplicate(true)
	var original := character.duplicate(true)
	var build: Dictionary = view._build_character_spec_preview(character)
	expect(build.get("campaign_hit_preview", {}).get("hit_chance_percent") == 92, "Character build includes the separate campaign preview")
	expect(character == original, "Character build preview leaves the character unchanged")
	character["stat_block"] = []
	build = view._build_character_spec_preview(character)
	expect(not build.get("campaign_hit_preview", {}).get("valid", true), "Malformed build stat block does not produce a hit preview")
	var default_target: Dictionary = view.preview_campaign_hit_chance({"accuracy": 0})
	expect(default_target.get("hit_chance_percent") == 90 and default_target.get("target_evasion") == 0, "Default target evasion is explicit")
	var baseline: Dictionary = view.preview_derived_stats(Stats.DEFAULT_STATS.duplicate(true), {"evasion": 0})
	expect(baseline.get("derived_stats", {}).get("hit_chance_percent") == 50, "Existing provisional preview remains unchanged")
	for invalid in [-1, 1.5, "2", true, null, [], {}]:
		var attacker := {"accuracy": invalid}
		var target := {"evasion": 2}
		var before_attacker := attacker.duplicate(true)
		var before_target := target.duplicate(true)
		var result: Dictionary = view.preview_campaign_hit_chance(attacker, target)
		expect(not result.get("valid", true) and not result.has("hit_chance_percent") and not result.get("errors", []).is_empty(), "Invalid attacker is rejected")
		expect(attacker == before_attacker and target == before_target, "Invalid preview does not mutate inputs")
		result = view.preview_campaign_hit_chance({"accuracy": 2}, {"evasion": invalid})
		expect(not result.get("valid", true) and not result.has("hit_chance_percent"), "Invalid target is rejected")
	view.free()
	if failures.is_empty():
		print("Campaign hit preview passed: %d checks" % checks)
		quit(0)
	else:
		for failure in failures:
			printerr("FAIL: " + failure)
		quit(1)
