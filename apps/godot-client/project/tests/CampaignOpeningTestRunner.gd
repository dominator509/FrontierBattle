extends SceneTree

const Campaign = preload("res://src/runtime/LocalCampaignOpening.gd")
const OpeningView = preload("res://src/runtime/CampaignOpeningView.gd")
const ProgressionView = preload("res://src/rpg/phase11_progression_view_20260527.gd")
const Encounter = preload("res://src/combat/EkurArchiveEncounter.gd")
const Equipment = preload("res://src/runtime/CampaignEquipment.gd")
const BuildValidator = preload("res://src/exported_runtime/phase11_build_validator_20260521.gd")
const SkillTreeModel = preload("res://src/exported_runtime/phase11_skill_tree_model_20260521.gd")
const SlotValidator = preload("res://src/exported_runtime/phase11_equipment_slot_model_20260521.gd")
const StatBlock = preload("res://src/exported_runtime/phase11_stat_block_20260521.gd")
const Crafting = preload("res://src/runtime/CampaignCrafting.gd")
const Shop = preload("res://src/runtime/CampaignShop.gd")
const Storage = preload("res://src/runtime/CampaignStorage.gd")
const SummitRoute = preload("res://src/runtime/EkurSummitRoute.gd")
const ReturnCurrent = preload("res://src/runtime/EkurReturnCurrent.gd")
const Lockkeeper = preload("res://src/runtime/EkurMissingLockkeeper.gd")
const WaterWrit = preload("res://src/runtime/EkurWaterWrit.gd")
const Counterseal = preload("res://src/runtime/EkurCounterseal.gd")
const CanalDispatch = preload("res://src/runtime/EkurCanalDispatch.gd")
const DryQuays = preload("res://src/runtime/EkurDryQuays.gd")
const CedarSpine = preload("res://src/runtime/EkurCedarSpine.gd")
const Wilderness = preload("res://src/runtime/EkurCedarWilderness.gd")
const Sink = preload("res://src/runtime/EkurSink.gd")
const Nexus = preload("res://src/runtime/EkurDryQuaysNexus.gd")
const Iltara = preload("res://src/runtime/IltaraHarborCourt.gd")
const RiftVision = preload("res://src/runtime/IltaraRiftVision.gd")
const StarEngine = preload("res://src/runtime/EkurStarEngineVault.gd")
const ConvergenceTrial = preload("res://src/runtime/EkurConvergenceTrial.gd")
const ArchiveAccord = preload("res://src/runtime/EkurArchiveAccord.gd")
const ActTwoSignal = preload("res://src/runtime/EkurActTwoSignal.gd")
const Breakwater = preload("res://src/runtime/IltaraBreakwater.gd")
const Aqueduct = preload("res://src/runtime/IltaraReturnAqueduct.gd")
const SurveyStation = preload("res://src/runtime/IltaraSurveyStation.gd")
const Observatory = preload("res://src/runtime/IltaraUplandObservatory.gd")
const MeridianVault = preload("res://src/runtime/IltaraMeridianVault.gd")
const NorthRelay = preload("res://src/runtime/IltaraNorthMeridianRelay.gd")
const Riftwatch = preload("res://src/runtime/IltaraRiftwatchOutpost.gd")
const Causeway = preload("res://src/runtime/IltaraFracturedCauseway.gd")
const Anchorhouse = preload("res://src/runtime/IltaraMeridianAnchorhouse.gd")
const Comparison = preload("res://src/runtime/EkurConvergenceComparison.gd")
const Review = preload("res://src/runtime/EkurConvergenceReview.gd")
const Expedition = preload("res://src/runtime/CampaignColliderExpedition.gd")
const Calibration = preload("res://src/runtime/CampaignColliderCalibration.gd")
const Aurelion = preload("res://src/runtime/AurelionReturningLight.gd")
const Varrak = preload("res://src/runtime/VarrakFurnaceWatch.gd")
const Calitha = preload("res://src/runtime/CalithaQuietSignal.gd")
const CampaignXp = preload("res://src/runtime/EkurCampaignXp.gd")
const Waybill = preload("res://src/runtime/StonebriarWaybill.gd")
const Procession = preload("res://src/runtime/AsterionProcession.gd")
const Petition = preload("res://src/runtime/VeilcourtPetition.gd")
const Court = preload("res://src/runtime/AstralReflectionCourt.gd")
const Accord = preload("res://src/runtime/EkurHomewardAccord.gd")
const Dispatch = preload("res://src/runtime/CalibratedFirstDispatch.gd")
const EchoDispatch = preload("res://src/runtime/CalibratedEchoDispatch.gd")
const Circuit = preload("res://src/runtime/CalibratedAccordCircuit.gd")
const Relief = preload("res://src/runtime/CalithaReliefRun.gd")
const SpareArray = preload("res://src/runtime/CalithaSpareArray.gd")
const Therapy = preload("res://src/runtime/CalithaTherapyWards.gd")
const ROUTE := [Vector2i(1, 4), Vector2i(1, 3), Vector2i(2, 3), Vector2i(3, 3), Vector2i(4, 3), Vector2i(5, 3), Vector2i(5, 2)]

var _failures: Array[String] = []
var _checks := 0

func _init() -> void:
	call_deferred("_run")

func _run() -> void:
	_test_invalid_stat_inputs()
	_test_stat_allocation_atomicity()
	_test_build_identity_validation()
	_test_build_entry_validation()
	_test_skill_tree_gating()
	_test_build_slot_occupancy()
	_test_build_preview_identities()
	_test_starter_build_matrix()
	_test_all_build_combat_replay()
	_test_all_build_attack_replay()
	_test_body_equipment_matrix()
	_test_equipment_stat_matrix()
	_test_starter_allocation_controls()
	_test_field_aid_rules()
	_test_medic_revive()
	_test_revive_campaign_checkpoint()
	_test_field_aid_campaign()
	_test_engineer_relay_rules()
	_test_guard_interception()
	_test_warrior_guard()
	_test_guard_intercepts_special()
	_test_intercepted_radiant_status()
	_test_interception_miss()
	_test_psychic_guard()
	_test_psychic_guard_damage_types()
	_test_psychic_guard_campaign()
	_test_witch_ritual_focus()
	_test_ritual_attack_interactions()
	_test_witch_ritual_campaign()
	_test_commander_rally()
	_test_commander_rally_edge_cases()
	_test_commander_rally_campaign()
	_test_scout_mark_rules()
	_test_scout_mark_campaign()
	_test_special_attack_rules()
	_test_hit_chance_rules()
	_test_radiant_overload_rules()
	_test_fear_pressure_rules()
	_test_action_capacity_rules()
	_test_action_capacity_campaign()
	_test_special_attack_campaign()
	_test_origin_choice_validation()
	_test_starseed_companion_validation()
	_test_mixed_case_class_replay()
	_test_local_campaign_opening()
	await _test_campaign_opening_controls()
	for failure in _failures:
		push_error(failure)
	if _failures.is_empty():
		print("Godot campaign opening tests passed: %d checks" % _checks)
	quit(0 if _failures.is_empty() else 1)

func _party_marked(tile: Button) -> bool:
	return tile != null and tile.has_theme_stylebox_override("normal")


func _expect(condition: bool, message: String) -> void:
	_checks += 1
	if not condition:
		_failures.append(message)

func _test_invalid_stat_inputs() -> void:
	for invalid in [{"bad": true}, [1], "ten", true, INF, NAN, 2147483648.0, 1.5]:
		var normalized: Dictionary = StatBlock.normalize_checked({"health": invalid, "focus": 4})
		_expect(not normalized["valid"] and not normalized["errors"].is_empty() and normalized["stats"]["health"] == 10 and normalized["stats"]["focus"] == 4, "Malformed stat values are rejected with safe defaults: " + str(invalid))
		var applied: Dictionary = StatBlock.apply_delta_checked({"health": invalid}, {"focus": 1})
		_expect(not applied["valid"] and applied["stats"]["health"] == 10, "Invalid base values cannot crash a stat delta: " + str(invalid))
		var allocation: Dictionary = StatBlock.allocate_points({"health": 10}, {"health": invalid}, 3)
		_expect(not allocation["valid"] and allocation["stats"]["health"] == 10 and allocation["points_spent"] == 0, "Invalid allocation values cannot spend points: " + str(invalid))
	for invalid_key in [12, true, Vector2i(1, 2)]:
		var bad_stats := {invalid_key: 3, "focus": 4}
		var normalized: Dictionary = StatBlock.normalize_checked(bad_stats)
		_expect(not normalized["valid"] and normalized["errors"].has("stat_id_not_string") and normalized["stats"]["focus"] == 4, "A non-string base stat identifier is rejected safely: " + str(invalid_key))
		var allocation: Dictionary = StatBlock.allocate_points({"health": 10}, {invalid_key: -1}, 3)
		_expect(not allocation["valid"] and allocation["errors"].has("stat_id_not_string") and allocation["points_spent"] == 0 and allocation["stats"]["health"] == 10, "A non-string allocation identifier cannot spend points: " + str(invalid_key))
		var suggested: Dictionary = StatBlock.suggest_point_allocation({"health": 10}, {invalid_key: 2}, 3)
		_expect(not suggested["valid"] and suggested["errors"].has("stat_id_not_string") and suggested["allocation"].is_empty(), "A non-string tendency identifier cannot produce a recommendation: " + str(invalid_key))
	var named_key: Dictionary = StatBlock.allocate_points({"health": 10}, {&"health": 1}, 3)
	_expect(named_key["valid"] and named_key["stats"]["health"] == 11, "Valid StringName stat identifiers still work")
	var valid: Dictionary = StatBlock.allocate_points({"health": 10}, {"health": 2.0}, 3)
	_expect(valid["valid"] and valid["stats"]["health"] == 12 and valid["points_remaining"] == 1, "Valid integral stat inputs retain their existing behavior")

func _test_stat_allocation_atomicity() -> void:
	var base := {"health": 2147483647, "focus": 4}
	var original := base.duplicate(true)
	var failed: Dictionary = StatBlock.allocate_points(base, {"health": 1, "focus": 1}, 2)
	_expect(not failed["valid"] and failed["errors"].has("stat_value_not_integer:health") and failed["stats"]["health"] == base["health"] and failed["stats"]["focus"] == base["focus"], "An overflowing allocation leaves every stat unchanged")
	_expect(failed["points_spent"] == 0 and failed["points_remaining"] == 2 and base == original, "An overflowing allocation spends no points or mutates its input")
	var over_budget: Dictionary = StatBlock.allocate_points({"health": 10, "focus": 4}, {"health": 2, "focus": 1}, 2)
	_expect(not over_budget["valid"] and over_budget["errors"].has("stat_point_budget_exceeded") and over_budget["stats"]["health"] == 10 and over_budget["stats"]["focus"] == 4 and over_budget["points_spent"] == 0 and over_budget["points_remaining"] == 2, "An over-budget allocation spends no points or changes stats")
	var below_minimum: Dictionary = StatBlock.apply_delta_checked({"health": 1, "focus": 4}, {"health": -1, "focus": 1})
	_expect(not below_minimum["valid"] and below_minimum["errors"].has("stat_below_minimum:health") and below_minimum["stats"]["health"] == 1 and below_minimum["stats"]["focus"] == 4, "A delta below a stat minimum leaves the whole block unchanged")
	var suggestion: Dictionary = StatBlock.suggest_point_allocation(base, {"health": 1}, 2)
	_expect(not suggestion["valid"] and suggestion["stats"]["health"] == base["health"] and suggestion["points_spent"] == 0 and suggestion["points_remaining"] == 2, "An invalid recommendation cannot consume points or change stats")
	var valid: Dictionary = StatBlock.allocate_points({"health": 2147483646, "focus": 4}, {"health": 1, "focus": 1}, 2)
	_expect(valid["valid"] and valid["stats"]["health"] == 2147483647 and valid["stats"]["focus"] == 5 and valid["points_spent"] == 2 and valid["points_remaining"] == 0, "A valid allocation at the stat boundary still applies in full")

func _test_build_identity_validation() -> void:
	var empty: Dictionary = BuildValidator.validate_build({}, {}, {}, [], [])
	_expect(not empty["legal"] and empty["errors"].has("species_id_required") and empty["errors"].has("species_definition_id_required") and empty["errors"].has("class_id_required") and empty["errors"].has("class_definition_id_required") and not empty["official_rewards_allowed"], "A build without species or class identities is not legal")
	var character := {"species_id": "human_terran", "class_id": "engineer", "level": 2}
	var class_spec := {"class_id": "engineer", "minimum_level": 2}
	var species_spec := {"species_id": "human_terran"}
	var valid: Dictionary = BuildValidator.validate_build(character, class_spec, species_spec, [], [])
	_expect(valid["legal"] and valid["class_level_ok"], "A matching build at the class minimum remains legal")
	var below := character.duplicate(true)
	below["level"] = 1
	var denied: Dictionary = BuildValidator.validate_build(below, class_spec, species_spec, [], [])
	_expect(not denied["legal"] and not denied["class_level_ok"] and denied["errors"].has("class_level_requirement_not_met"), "A build below its class minimum remains rejected")
	for bad in [12, true, [], {}, null]:
		var bad_species := character.duplicate(true)
		bad_species["species_id"] = bad
		var species_result: Dictionary = BuildValidator.validate_build(bad_species, class_spec, species_spec, [], [])
		_expect(not species_result["legal"] and species_result["errors"].has("species_id_required"), "A non-text species identity is rejected safely: " + str(bad))
		var bad_class := character.duplicate(true)
		bad_class["class_id"] = bad
		var class_result: Dictionary = BuildValidator.validate_build(bad_class, class_spec, species_spec, [], [])
		_expect(not class_result["legal"] and class_result["errors"].has("class_id_required"), "A non-text class identity is rejected safely: " + str(bad))
		var bad_species_spec := species_spec.duplicate(true)
		bad_species_spec["species_id"] = bad
		var species_spec_result: Dictionary = BuildValidator.validate_build(character, class_spec, bad_species_spec, [], [])
		_expect(not species_spec_result["legal"] and species_spec_result["errors"].has("species_definition_id_required"), "A non-text species definition identity is rejected safely: " + str(bad))
		var bad_class_spec := class_spec.duplicate(true)
		bad_class_spec["class_id"] = bad
		var class_spec_result: Dictionary = BuildValidator.validate_build(character, bad_class_spec, species_spec, [], [])
		_expect(not class_spec_result["legal"] and class_spec_result["errors"].has("class_definition_id_required"), "A non-text class definition identity is rejected safely: " + str(bad))
	for bad in [0, -1, 1.5, "2", true, [], {}, null, INF, NAN, 2147483648.0]:
		var bad_character := character.duplicate(true)
		bad_character["level"] = bad
		var level_result: Dictionary = BuildValidator.validate_build(bad_character, class_spec, species_spec, [], [])
		_expect(not level_result["legal"] and not level_result["class_level_ok"] and level_result["errors"].has("character_level_invalid"), "Malformed character level is rejected safely: " + str(bad))
		var bad_minimum := class_spec.duplicate(true)
		bad_minimum["minimum_level"] = bad
		var minimum_result: Dictionary = BuildValidator.validate_build(character, bad_minimum, species_spec, [], [])
		_expect(not minimum_result["legal"] and not minimum_result["class_level_ok"] and minimum_result["errors"].has("class_minimum_level_invalid"), "Malformed class minimum is rejected safely: " + str(bad))
	var integral_float := character.duplicate(true)
	integral_float["level"] = 2.0
	_expect(BuildValidator.validate_build(integral_float, class_spec, species_spec, [], [])["legal"], "An integral level restored from JSON remains legal")

func _test_build_preview_identities() -> void:
	var progression := ProgressionView.new()
	progression._ready()
	var base := {"species_id": "human_terran", "class_id": "engineer", "level": 1}
	var valid := progression.preview_character_build(base)
	_expect(valid.get("legal", false) and not valid.get("official_rewards_allowed", true), "A valid character preview remains legal and local")
	for bad in [12, true, [], {}, null]:
		for species_key in ["species_id", "speciesId"]:
			var character := {"class_id": "engineer", species_key: bad}
			var result := progression.preview_character_build(character)
			_expect(not result.get("legal", true) and result.get("errors", []).has("species_id_required") and not result.get("official_rewards_allowed", true), "A malformed species identity reaches validation: " + species_key + " / " + str(bad))
		for class_key in ["class_id", "classId"]:
			var character := {"species_id": "human_terran", class_key: bad}
			var result := progression.preview_character_build(character)
			_expect(not result.get("legal", true) and result.get("errors", []).has("class_id_required") and not result.get("official_rewards_allowed", true), "A malformed class identity reaches validation: " + class_key + " / " + str(bad))
		for physical_key in ["physical_species_id", "physicalSpeciesId"]:
			var top_level := {"species_id": "starseed", "class_id": "engineer", physical_key: bad}
			var top_result := progression.preview_character_build(top_level)
			_expect(not top_result.get("legal", true) and top_result.get("errors", []).has("physical_species_required_for_starseed_overlay"), "A malformed top-level body is rejected: " + physical_key + " / " + str(bad))
			var nested := {"species_id": "starseed", "class_id": "engineer", "origin_selection": {physical_key: bad}}
			var nested_result := progression.preview_character_build(nested)
			_expect(not nested_result.get("legal", true) and nested_result.get("errors", []).has("physical_species_required_for_starseed_overlay"), "A malformed nested body is rejected: " + physical_key + " / " + str(bad))
	var overlay := {"speciesId": "StarSeed", "classId": "Engineer", "originSelection": {"physicalSpeciesId": "Human_Terran"}}
	var overlay_result := progression.preview_character_build(overlay)
	_expect(overlay_result.get("legal", false) and not overlay_result.get("official_rewards_allowed", true), "Valid mixed-case camel-case Starseed previews still work")
	overlay["originSelection"]["physicalSpeciesId"] = "human_terran_baseline"
	_expect(progression.preview_character_build(overlay).get("legal", false), "The legacy human body alias resolves to the canonical species")
	var overlay_spec := progression.get_species_spec("starseed")
	var class_spec := progression.get_class_spec("engineer")
	var wrong_body := progression.get_species_spec("sirian")
	var mismatch: Dictionary = BuildValidator.validate_build({"species_id": "starseed", "class_id": "engineer", "physical_species_id": "Human_Terran"}, class_spec, overlay_spec, [], [], true, wrong_body)
	_expect(not mismatch.get("legal", true) and mismatch.get("errors", []).has("physical_species_definition_mismatch"), "Canonicalization cannot hide a different physical species")
	progression.free()

func _test_build_entry_validation() -> void:
	var character := {"species_id": "human_terran", "class_id": "engineer", "level": 2}
	var class_spec := {"class_id": "engineer", "equipment_slot_permissions": ["primary"], "allowed_skill_trees": ["systems"]}
	var species_spec := {"species_id": "human_terran", "equipment_compatibility": {"allowed_slots": ["primary"]}}
	var valid: Dictionary = BuildValidator.validate_build(character, class_spec, species_spec, [{"slot": "primary"}], [{"tree_id": "systems"}])
	_expect(valid["legal"], "A valid equipment slot and skill tree remain legal")
	_expect(BuildValidator.validate_build(character, class_spec, species_spec, [], [ProgressionView.DEFAULT_SKILL])["legal"], "The built-in Engineer skill declares its allowed Systems tree")
	_expect(BuildValidator.validate_build(character, class_spec, species_spec, [{"slot_id": "primary"}], ["systems"])["legal"], "The slot_id alias and string skill trees remain legal")
	_expect(BuildValidator.validate_build(character, class_spec, {"species_id": "human_terran"}, ["standard_weapon"], [])["legal"], "Tag-only equipment entries remain supported")
	for bad in [12, true, [], null]:
		var equipment: Dictionary = BuildValidator.validate_build(character, class_spec, species_spec, [bad], [])
		_expect(not equipment["legal"] and equipment["errors"].has("equipment_entry_invalid"), "Malformed equipment cannot be silently accepted: " + str(bad))
		var skill: Dictionary = BuildValidator.validate_build(character, class_spec, species_spec, [], [bad])
		_expect(not skill["legal"] and skill["errors"].has("skill_entry_invalid"), "Malformed skills cannot be silently accepted: " + str(bad))
		var slot: Dictionary = BuildValidator.validate_build(character, class_spec, species_spec, [{"slot": bad}], [])
		_expect(not slot["legal"] and slot["errors"].has("equipment_slot_not_string"), "A non-text equipment slot is rejected safely: " + str(bad))
		var direct: Dictionary = SlotValidator.validate_equipment_slot({"slot": bad}, ["primary"])
		_expect(not direct["valid"] and direct["errors"].has("slot_not_string"), "The slot model rejects non-text slots without runtime errors: " + str(bad))
		var tree: Dictionary = BuildValidator.validate_build(character, class_spec, species_spec, [], [{"tree_id": bad}])
		_expect(not tree["legal"] and tree["errors"].has("skill_tree_id_required"), "A non-text skill tree is rejected: " + str(bad))
	for bad_tags in [12, [true], [""], {}]:
		var tagged: Dictionary = BuildValidator.validate_build(character, class_spec, species_spec, [{"slot": "primary", "equipment_tags": bad_tags}], [])
		_expect(not tagged["legal"] and tagged["errors"].has("equipment_tags_invalid"), "Malformed equipment tags cannot bypass restrictions: " + str(bad_tags))
	var malformed_state := character.duplicate(true)
	malformed_state["equipment_tags"] = [true]
	_expect(BuildValidator.validate_build(malformed_state, class_spec, species_spec, [], [])["errors"].has("equipment_tags_invalid"), "Malformed character-level equipment tags are rejected")
	var nested: Dictionary = BuildValidator.validate_build(character, class_spec, species_spec, [{"slot": "primary", "item_definition": {"equipment_tags": [true]}}], [])
	_expect(not nested["legal"] and nested["errors"].has("equipment_tags_invalid"), "Malformed nested item tags cannot bypass restrictions")
	var single: Dictionary = BuildValidator.validate_build(character, class_spec, species_spec, [{"slot": "primary", "tag": 12}], [])
	_expect(not single["legal"] and single["errors"].has("equipment_tags_invalid"), "A non-text single equipment tag is rejected")
	var bare_slot: Dictionary = BuildValidator.validate_build(character, {"class_id": "engineer"}, {"species_id": "human_terran"}, [{"slot": "helmet"}], [])
	_expect(not bare_slot["legal"] and bare_slot["errors"].has("equipment_slot_invalid:helmet"), "Unknown slots are rejected even without declared restrictions")
	var blank: Dictionary = BuildValidator.validate_build(character, class_spec, species_spec, [""], [" "])
	_expect(not blank["legal"] and blank["errors"].has("equipment_tag_empty") and blank["errors"].has("skill_tree_id_required"), "Empty tag and tree entries are rejected")
	var missing: Dictionary = BuildValidator.validate_build(character, class_spec, species_spec, [{}], [{}])
	_expect(not missing["legal"] and missing["errors"].has("equipment_slot_missing") and missing["errors"].has("skill_tree_id_required"), "Equipment and skills require their slot and tree identifiers")
	var denied: Dictionary = BuildValidator.validate_build(character, class_spec, species_spec, [{"slot": "body"}], ["ritual"])
	_expect(not denied["legal"] and denied["errors"].has("class_equipment_slot_not_allowed:body") and denied["errors"].has("skill_tree_not_allowed:ritual"), "Known forbidden slots and trees remain rejected")

func _test_build_slot_occupancy() -> void:
	var character := {"species_id": "human_terran", "class_id": "engineer", "level": 2}
	var slots := ["primary", "secondary", "body", "utility", "accessory"]
	var class_spec := {"class_id": "engineer", "equipment_slot_permissions": slots}
	var species_spec := {"species_id": "human_terran", "equipment_compatibility": {"allowed_slots": slots}}
	for slot in slots:
		for alias_key in ["slot", "slotId", "slot_id"]:
			var duplicate: Dictionary = BuildValidator.validate_build(character, class_spec, species_spec, [{"slot": slot}, {alias_key: slot}], [])
			_expect(not duplicate["legal"] and duplicate["errors"].has("equipment_slot_occupied:" + slot), "Two items cannot occupy the same slot: " + slot + " / " + alias_key)
	var distinct: Dictionary = BuildValidator.validate_build(character, class_spec, species_spec, [{"slot": "primary"}, {"slotId": "body"}, {"slot_id": "accessory"}], [])
	_expect(distinct["legal"], "Different permitted slots remain legal")
	var tag_only: Dictionary = BuildValidator.validate_build(character, class_spec, {"species_id": "human_terran"}, ["standard_weapon", {"slot": "primary"}], [])
	_expect(tag_only["legal"], "A tag-only equipment entry does not occupy a slot")
	var progression := ProgressionView.new()
	progression._ready()
	var species_ids := progression.get_available_species_ids()
	for species in species_ids:
		var bodies := species_ids.duplicate() if species == "starseed" else [""]
		bodies.erase("starseed")
		for physical in bodies:
			for class_id in progression.get_available_class_ids():
				var build := {"species_id": species, "class_id": class_id, "level": 1}
				if species == "starseed":
					build["physical_species_id"] = physical
				var result := progression.preview_character_build(build, [{"slot": "body"}, {"slotId": "body"}])
				_expect(not result.get("legal", true) and result.get("errors", []).has("equipment_slot_occupied:body"), "Duplicate body slots are rejected for the starter build: " + species + " / " + physical + " / " + class_id)
	progression.free()

func _test_skill_tree_gating() -> void:
	var progression := ProgressionView.new()
	progression._ready()
	for class_id in progression.get_available_class_ids():
		var spec := progression.get_class_spec(class_id)
		var state := {"level": 2, "skill_points": 3, "class_id": class_id, "class_definition": spec}
		var missing: Dictionary = SkillTreeModel.can_unlock_skill({"skill_id": "test_skill"}, state)
		_expect(not missing["can_unlock"] and not missing["tree_compatibility_ok"] and missing["errors"].has("skill_tree_required") and missing["skill_points_remaining_candidate"] == 3, "A declared class restriction requires a skill tree: " + class_id)
		var denied: Dictionary = SkillTreeModel.can_unlock_skill({"skill_id": "test_skill", "tree_id": "unknown_tree"}, state)
		_expect(not denied["can_unlock"] and denied["errors"].has("skill_tree_not_allowed:unknown_tree") and denied["skill_points_remaining_candidate"] == 3, "A class cannot unlock an undeclared tree: " + class_id)
		for tree in spec.get("allowed_skill_trees", []):
			var allowed: Dictionary = SkillTreeModel.can_unlock_skill({"skill_id": "test_skill", "tree_id": tree}, state)
			_expect(allowed["can_unlock"] and allowed["tree_compatibility_ok"] and allowed["skill_points_remaining_candidate"] == 2, "An allowed tree remains available: " + class_id + " / " + tree)
	var restricted := {"level": 2, "skill_points": 3, "allowed_skill_trees": ["systems"]}
	for key in ["tree_id", "treeId"]:
		for bad in [12, true, [], {}, null]:
			var invalid: Dictionary = SkillTreeModel.can_unlock_skill({"skill_id": "test_skill", key: bad}, restricted)
			_expect(not invalid["can_unlock"] and not invalid["tree_compatibility_ok"] and invalid["errors"].has("skill_tree_id_invalid") and invalid["skill_points_remaining_candidate"] == 3, "A non-text tree is rejected without spending points: " + key + " / " + str(bad))
	var whitespace: Dictionary = SkillTreeModel.can_unlock_skill({"skill_id": "test_skill", "tree_id": " "}, restricted)
	_expect(not whitespace["can_unlock"] and whitespace["errors"].has("skill_tree_required"), "An empty tree cannot bypass a restriction")
	var legacy: Dictionary = SkillTreeModel.can_unlock_skill({"skill_id": "legacy_skill"}, {"level": 2, "skill_points": 3})
	_expect(legacy["can_unlock"] and legacy["skill_points_remaining_candidate"] == 2, "Legacy previews with no declared tree restriction remain supported")
	var named: Dictionary = SkillTreeModel.can_unlock_skill({"skill_id": "test_skill", "treeId": &"systems"}, restricted)
	_expect(named["can_unlock"] and named["tree_compatibility_ok"], "A valid StringName camel-case tree remains supported")
	progression.free()

func _test_starter_build_matrix() -> void:
	var progression := ProgressionView.new()
	progression._ready()
	_expect(progression.get_available_species_ids().size() == 18 and progression.get_available_class_ids().size() == 8, "The combat profile check covers the entire starter catalog")
	var species_ids := progression.get_available_species_ids()
	for species in species_ids:
		var bodies := species_ids.duplicate() if species == "starseed" else [""]
		bodies.erase("starseed")
		for physical in bodies:
			for character_class in progression.get_available_class_ids():
				var build := progression.preview_build_stat_allocation(character_class, species, Campaign.STARTER_STATS, Campaign.STARTER_POINTS, physical)
				_expect(build.get("valid", false) and build.get("points_spent") == Campaign.STARTER_POINTS, "%s, %s, and body %s use the same starter budget" % [species, character_class, physical])
	var human_warrior := progression.preview_build_stat_allocation("warrior", "human_terran", Campaign.STARTER_STATS, Campaign.STARTER_POINTS)
	var anunnaki_warrior := progression.preview_build_stat_allocation("warrior", "anunnaki", Campaign.STARTER_STATS, Campaign.STARTER_POINTS)
	var human_scout := progression.preview_build_stat_allocation("scout", "human_terran", Campaign.STARTER_STATS, Campaign.STARTER_POINTS)
	var ward := Encounter.new(Encounter.TRIAL_ID, "", {"hero": anunnaki_warrior["stats"], "companion": human_warrior["stats"]}).snapshot()
	_expect(ward["units"]["hero"]["attack"] != ward["units"]["companion"]["attack"], "Changing only species affects a live strike stat")
	var scout := Encounter.new(Encounter.TRIAL_ID, "", {"hero": human_warrior["stats"], "companion": human_scout["stats"]}).snapshot()
	_expect(scout["active_unit"] == "companion" and scout["units"]["companion"]["movement"] > scout["units"]["hero"]["movement"], "Changing only class affects live initiative and movement")
	var starseed_human := progression.preview_build_stat_allocation("engineer", "starseed", Campaign.STARTER_STATS, Campaign.STARTER_POINTS, "human_terran")
	var starseed_anunnaki := progression.preview_build_stat_allocation("engineer", "starseed", Campaign.STARTER_STATS, Campaign.STARTER_POINTS, "anunnaki")
	_expect(starseed_human["stats"] != starseed_anunnaki["stats"], "A Starseed's chosen physical body contributes to the combat profile")
	progression.free()

func _test_all_build_combat_replay() -> void:
	var progression := ProgressionView.new()
	progression._ready()
	var species_ids := progression.get_available_species_ids()
	for species in species_ids:
		var bodies := species_ids.duplicate() if species == "starseed" else [""]
		bodies.erase("starseed")
		for physical in bodies:
			for character_class in progression.get_available_class_ids():
				var label := "%s / %s / %s" % [species, physical, character_class]
				var build := progression.preview_build_stat_allocation(character_class, species, Campaign.STARTER_STATS, Campaign.STARTER_POINTS, physical)
				if not build.get("valid", false):
					_expect(false, "A replay profile must be valid: " + label)
					continue
				var stats: Dictionary = build["stats"]
				var party := {"hero": stats}
				var classes := {"hero": character_class}
				var first := Encounter.new(Encounter.ID, "", party, -1, Encounter.RULES_VERSION, {}, classes)
				var replay := Encounter.new(Encounter.ID, "", party, -1, Encounter.RULES_VERSION, {}, classes)
				var unit: Dictionary = first.snapshot()["units"]["hero"]
				_expect(unit["hp"] == stats["health"] and unit["attack"] == maxi(stats["physical_power"], stats["special_power"]) and unit["defense"] == stats["defense"] and unit["movement"] == stats["movement_capacity"] and unit["initiative"] == stats["initiative"] and unit["accuracy"] == stats["accuracy"] and unit["evasion"] == stats["evasion"] and unit["resistance"] == stats["resistance"] and unit["special_power"] == stats["special_power"] and unit["action_capacity"] == stats["action_capacity"], "Live combat receives the complete starter profile: " + label)
				for step in range(4):
					var actor: String = first.snapshot()["active_unit"]
					var command := {"actor": actor, "action": Encounter.END_TURN}
					_expect(first.apply(command) and replay.apply(command), "Both battles accept the same recorded command: " + label)
					_expect(first.snapshot() == replay.snapshot(), "Recorded commands replay identically for " + label)
	progression.free()

func _test_all_build_attack_replay() -> void:
	var progression := ProgressionView.new()
	progression._ready()
	var species_ids := progression.get_available_species_ids()
	for species in species_ids:
		var bodies := species_ids.duplicate() if species == "starseed" else [""]
		bodies.erase("starseed")
		for physical in bodies:
			for character_class in progression.get_available_class_ids():
				var label := "%s / %s / %s" % [species, physical, character_class]
				var build := progression.preview_build_stat_allocation(character_class, species, Campaign.STARTER_STATS, Campaign.STARTER_POINTS, physical)
				if not build.get("valid", false):
					_expect(false, "Attack replay requires a valid build: " + label)
					continue
				var companion := Campaign.STARTER_STATS.duplicate()
				companion["initiative"] = 0
				var party := {"hero": build["stats"], "companion": companion}
				var classes := {"hero": character_class}
				for special in [false, true]:
					var first := Encounter.new(Encounter.ID, "", party, -1, Encounter.RULES_VERSION, {}, classes)
					var replay := Encounter.new(Encounter.ID, "", party, -1, Encounter.RULES_VERSION, {}, classes)
					var destination := {"x": 1 if special else 2, "y": 1}
					var move := {"actor": "hero", "action": "move", "to": destination}
					_expect(first.snapshot()["active_unit"] == "hero" and first.apply(move) and replay.apply(move), "The build reaches attack range: " + label)
					var before := first.snapshot()
					var forecast: Dictionary = before["special_attack"] if special else {"damage": before["strike_damage"]}
					var action: String = Encounter.SPECIAL_ATTACK if special else ("finish" if before["can_finish"] else "strike")
					var command := {"actor": "hero", "action": action}
					_expect(first.apply(command) and replay.apply(command), "The build performs its attack: " + label)
					var after := first.snapshot()
					_expect(after == replay.snapshot(), "The attack replays identically: " + label)
					var event: Dictionary = after["events"][0]
					var expected: int = 0 if event.get("missed", false) else forecast["damage"]
					_expect(event.get("attacker") == "hero" and event["damage"] == expected and event.get("special", false) == special, "The resolved attack follows its forecast: " + label)
					if special:
						_expect(not after["units"]["hero"]["special_ready"], "Special attacks spend their charge even on a miss: " + label)
	progression.free()

func _test_body_equipment_matrix() -> void:
	var progression := ProgressionView.new()
	progression._ready()
	var campaign := Campaign.new(progression, "user://unused-equipment-matrix.json")
	var species_ids := progression.get_available_species_ids()
	for species in species_ids:
		var bodies := species_ids.duplicate() if species == "starseed" else [""]
		bodies.erase("starseed")
		for physical in bodies:
			for character_class in progression.get_available_class_ids():
				var label := "%s / %s / %s" % [species, physical, character_class]
				var selection := {} if physical.is_empty() else {"physical_species_id": physical}
				var character := {"name": "Iri", "species_id": species, "class_id": character_class, "origin_selection": selection}
				var state := {"hero": character, "companion": character.duplicate(true)}
				var vest := campaign.equipment_fits(state, Equipment.PRACTICE_VEST, "hero")
				var coat := campaign.equipment_fits(state, Equipment.CANAL_WORK_COAT, "hero")
				var reinforced := campaign.equipment_fits(state, Equipment.REINFORCED_VEST, "hero")
				_expect(vest == coat and coat == reinforced, "Body equipment follows the same species and class slot rules: " + label)
				if vest and coat:
					_expect(not campaign._valid_equipment(state, {Equipment.PRACTICE_VEST: "hero", Equipment.CANAL_WORK_COAT: "hero"}), "Two body items cannot occupy the same character slot: " + label)
					_expect(campaign._valid_equipment(state, {Equipment.PRACTICE_VEST: "hero", Equipment.CANAL_WORK_COAT: "companion"}), "Different party members can each use their own body slot: " + label)
				if species == "starseed":
					var body := character.duplicate(true)
					body["species_id"] = physical
					body["origin_selection"] = {}
					var body_state := {"hero": body, "companion": body}
					_expect(vest == campaign.equipment_fits(body_state, Equipment.PRACTICE_VEST, "hero"), "A Starseed's physical species controls body-slot restrictions: " + label)
	progression.free()

func _test_equipment_stat_matrix() -> void:
	var progression := ProgressionView.new()
	progression._ready()
	var campaign := Campaign.new(progression, "user://unused-equipment-stat-matrix.json")
	var species_ids := progression.get_available_species_ids()
	for species in species_ids:
		var bodies := species_ids.duplicate() if species == "starseed" else [""]
		bodies.erase("starseed")
		for physical in bodies:
			for character_class in progression.get_available_class_ids():
				var label := "%s / %s / %s" % [species, physical, character_class]
				var selection := {} if physical.is_empty() else {"physical_species_id": physical}
				var character := {"name": "Iri", "species_id": species, "class_id": character_class, "origin_selection": selection, "starter_allocation": {"health": 8}}
				var state := {"hero": character, "companion": character.duplicate(true), "equipment": {}, "level_allocations": {"hero": {"defense": 1}, "companion": {}}}
				var base := campaign.party_member_stats(state, "hero")
				var other := campaign.party_member_stats(state, "companion")
				for item in Equipment.ITEMS:
					if not campaign.equipment_fits(state, item, "hero"):
						continue
					state["equipment"] = {item: "hero"}
					var actual := campaign.party_member_stats(state, "hero")
					var unaffected := campaign.party_member_stats(state, "companion")
					var bonuses: Dictionary = Equipment.ITEMS[item]["bonuses"]
					for stat in Campaign.STARTER_STATS:
						_expect(actual[stat] == base[stat] + bonuses.get(stat, 0), "Equipment applies only its specified stat bonus: " + label + " / " + item + " / " + stat)
						_expect(unaffected[stat] == other[stat], "Equipment does not change the other member: " + label + " / " + item + " / " + stat)
	progression.free()

func _test_starter_allocation_controls() -> void:
	var progression := ProgressionView.new()
	progression._ready()
	var path := "user://starter-allocation-test-%s-%s.json" % [OS.get_process_id(), Time.get_ticks_usec()]
	var campaign := Campaign.new(progression, path)
	var hero := {"name": "Iri", "species_id": "anunnaki", "class_id": "warrior", "origin_selection": {}}
	var ally := {"name": "Tess", "species_id": "human_terran", "class_id": "engineer", "origin_selection": {}}
	for allocation in [{"health": 9}, {"health": 7}, {"health": 8.5}, {"health": 9, "focus": -1}, {"unknown": 8}, {"health": "8"}, [8]]:
		var invalid_hero := hero.duplicate()
		invalid_hero["starter_allocation"] = allocation
		_expect(campaign.start(invalid_hero, ally).get("errors", []).has("campaign_starter_allocation_invalid"), "Start rejects an invalid custom allocation")
	_expect(not FileAccess.file_exists(path), "Invalid builds leave the save slot empty")

	var view := OpeningView.new()
	view.configure(progression, path)
	root.add_child(view)
	var name_input := view.find_child("CampaignCharacterName", true, false) as LineEdit
	var species := view.find_child("CampaignSpecies", true, false) as OptionButton
	var character_class := view.find_child("CampaignClass", true, false) as OptionButton
	var confirm := _button(view, "CampaignContinue")
	var recommended: Dictionary = campaign.recommended_starter_build(hero)["stats"]
	name_input.text = "Iri"
	name_input.text_changed.emit(name_input.text)
	var adjust := _button(view, "StarterStatsAdjust")
	var physical := view.find_child("CampaignPhysicalSpecies", true, false) as OptionButton
	var summary := view.find_child("StarterStatsSummary", true, false) as Label
	_select_option(species, "starseed")
	_select_option(character_class, "engineer")
	_expect(not adjust.is_visible_in_tree() and confirm.disabled, "Starseed needs a physical species before the starter profile is ready")
	_select_option(physical, "human_terran")
	var human_profile := summary.text
	_select_option(physical, "anunnaki")
	_expect(adjust.is_visible_in_tree() and not confirm.disabled and summary.text != human_profile, "Selecting a Starseed body refreshes the starter preview")
	_select_option(species, "anunnaki")
	_select_option(character_class, "warrior")
	adjust.button_pressed = true
	var decrease := _button(view, "StarterStats_physical_power_decrease")
	var increase := _button(view, "StarterStats_health_increase")
	_expect(decrease.visible and not decrease.disabled and increase.disabled, "The editor starts with the species and class recommendation fully spent")
	decrease.pressed.emit()
	_expect(confirm.disabled and not increase.disabled, "Creation waits while an unassigned starter point is available")
	confirm.pressed.emit()
	_expect(not _button(view, "CampaignBackToHero").is_visible_in_tree(), "An incomplete build cannot advance to companion creation")
	increase.pressed.emit()
	_expect(not confirm.disabled and increase.disabled, "Spending the transferred point fills the budget")
	confirm.pressed.emit()
	_button(view, "CampaignBackToHero").pressed.emit()
	adjust.button_pressed = true
	_expect(not _button(view, "StarterStats_health_decrease").disabled, "Returning to the hero keeps the edited allocation")
	confirm.pressed.emit()

	_select_option(species, "human_terran")
	_select_option(character_class, "engineer")
	name_input.text = "Tess"
	name_input.text_changed.emit(name_input.text)
	adjust.button_pressed = true
	var ally_decrease := _button(view, "StarterStats_accuracy_decrease")
	_expect(not ally_decrease.disabled, "The editor exposes points from the recommendation’s additional RPG stats")
	ally_decrease.pressed.emit()
	_expect(confirm.disabled, "The companion has an independent starter budget")
	_button(view, "StarterStatsReset").pressed.emit()
	_expect(not confirm.disabled, "The companion can restore the class and species recommendation")
	confirm.pressed.emit()
	view.free()

	var restored := Campaign.new(progression, path).load_checkpoint()
	var custom := Campaign.evaluate_starter_allocation(restored["hero"]["starter_allocation"])
	_expect(custom["stats"]["health"] == recommended["health"] + 1 and custom["stats"]["physical_power"] == recommended["physical_power"] - 1, "The hero's edited stats survive party formation and reload")
	_expect(campaign.party_member_stats(restored, "companion") == campaign.recommended_starter_build(ally)["stats"], "The companion's recommendation survives reload independently")
	var saved: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(path))
	var previous := saved.duplicate(true)
	previous["hero"].erase("starter_allocation")
	previous["companion"].erase("starter_allocation")
	_write_test_save(path, previous)
	var migrated := campaign.load_checkpoint()
	_expect(campaign.party_member_stats(migrated, "hero") == recommended, "An older character without a starting allocation keeps its recommendation")
	var invalid_save := saved.duplicate(true)
	invalid_save["hero"]["starter_allocation"] = {"health": 9}
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(invalid_save))
	_expect(campaign.load_checkpoint().get("errors", []).has("campaign_starter_allocation_invalid"), "Resume rejects an out-of-budget allocation")
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(saved))

	campaign.move_to(Vector2i(1, 2))
	campaign.meet_mentor()
	for cell in [Vector2i(0, 2), Vector2i(0, 3), Vector2i(0, 4)]:
		campaign.move_to(cell)
	campaign.mark_safe_return()
	for cell in ROUTE:
		campaign.move_to(cell)
	var battle := campaign.enter_archive_conflict()
	_expect(battle["conflict"]["party_stats"]["hero"] == custom["stats"] and battle["encounter"]["units"]["hero"]["max_hp"] == custom["stats"]["health"], "The first tactical encounter uses the saved custom stats")
	var active_save: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(path))
	var mismatched := active_save.duplicate(true)
	mismatched["hero"]["starter_allocation"] = {"defense": Campaign.STARTER_POINTS}
	_write_test_save(path, mismatched)
	_expect(campaign.load_checkpoint().get("errors", []).has("archive_checkpoint_invalid"), "A saved build must match the stats locked into an active fight")
	_write_test_save(path, active_save)
	var next := campaign.combat_command(battle["encounter"]["active_unit"], "guard")
	_expect(next["encounter"] == Campaign.new(progression, path).load_checkpoint()["encounter"], "The custom encounter and command replay survive reload")
	DirAccess.remove_absolute(path)
	progression.free()

func _test_field_aid_rules() -> void:
	var hero_cell := {"x": 2, "y": 1}
	for power in [2, 5]:
		var medic := Campaign.STARTER_STATS.duplicate()
		medic["initiative"] = 8
		medic["action_capacity"] = 3
		medic["special_power"] = power
		var battle := Encounter.new(Encounter.ID, "", {"hero": medic}, -1, Encounter.RULES_VERSION, {}, {"hero": Encounter.MEDIC_CLASS_ID})
		_expect(battle.snapshot()["field_aid"]["targets"].is_empty(), "Field Aid cannot target a healthy party member")
		_expect(battle.apply({"actor": "hero", "action": "move", "to": hero_cell}), "The medic can step into an attack")
		_expect(not battle.apply({"actor": "hero", "action": Encounter.FIELD_AID, "to": {"x": 3, "y": 1}}), "Field Aid cannot target an enemy")
		_expect(battle.apply({"actor": "hero", "action": Encounter.END_TURN}) and battle.apply({"actor": "companion", "action": "guard"}), "The enemy damages the unguarded medic")
		var wounded := battle.snapshot()
		var expected := mini(power, 3)
		_expect(wounded["field_aid"]["targets"]["hero"]["healing"] == expected, "The self-heal forecast uses Special Power and missing health")
		_expect(battle.apply({"actor": "hero", "action": Encounter.FIELD_AID, "to": hero_cell}), "The medic can treat themself")
		var treated := battle.snapshot()
		_expect(treated["units"]["hero"]["hp"] == 5 + expected and treated["action_budget"]["remaining"] == 1, "Field Aid heals by the forecast and spends two action points")
		_expect(not treated["field_aid"]["ready"] and not battle.apply({"actor": "hero", "action": Encounter.FIELD_AID, "to": hero_cell}) and battle.snapshot() == treated, "Repeating Field Aid cannot consume another charge or change the turn")

	var fragile := Campaign.STARTER_STATS.duplicate()
	fragile["health"] = 1
	fragile["initiative"] = 8
	var rescue := Encounter.new(Encounter.ID, "", {"hero": fragile}, -1, Encounter.WARRIOR_GUARD_RULES_VERSION, {}, {"companion": Encounter.MEDIC_CLASS_ID})
	_expect(rescue.apply({"actor": "hero", "action": "move", "to": hero_cell}) and rescue.apply({"actor": "hero", "action": Encounter.END_TURN}) and rescue.apply({"actor": "companion", "action": "guard"}), "The enemy can down a party member")
	_expect(rescue.snapshot()["units"]["hero"]["hp"] == 0 and rescue.apply({"actor": "companion", "action": "move", "to": {"x": 1, "y": 1}}), "The surviving medic reaches the downed ally")
	_expect(not rescue.apply({"actor": "companion", "action": Encounter.FIELD_AID, "to": hero_cell}) and rescue.snapshot()["field_aid"]["ready"], "Field Aid cannot revive a downed party member")

func _test_medic_revive() -> void:
	var fragile := Campaign.STARTER_STATS.duplicate()
	fragile["health"] = 1
	fragile["initiative"] = 8
	var medic := Campaign.STARTER_STATS.duplicate()
	medic["action_capacity"] = 3
	medic["special_power"] = 5
	var args := {"hero": fragile, "companion": medic}
	var classes := {"companion": Encounter.MEDIC_CLASS_ID}
	var battle := Encounter.new(Encounter.ID, "", args, -1, Encounter.RULES_VERSION, {}, classes)
	var commands := [
		{"actor": "hero", "action": "move", "to": {"x": 2, "y": 1}},
		{"actor": "hero", "action": Encounter.END_TURN},
		{"actor": "companion", "action": "guard"},
		{"actor": "companion", "action": "move", "to": {"x": 1, "y": 1}}
	]
	for command in commands:
		_expect(battle.apply(command), "The medic can reach the downed hero")
	var before := battle.snapshot()
	_expect(before["units"]["hero"]["hp"] == 0 and before["field_aid"]["targets"]["hero"].get("revive", false), "Field Aid offers to revive an adjacent downed ally")
	var action := {"actor": "companion", "action": Encounter.FIELD_AID, "to": {"x": 2, "y": 1}}
	_expect(battle.apply(action), "Field Aid revives the downed ally")
	commands.append(action)
	var after := battle.snapshot()
	_expect(after["units"]["hero"]["hp"] == 1 and after["action_budget"]["remaining"] == 1 and not after["field_aid"]["ready"], "Revival respects maximum health and spends the action and charge")
	_expect(not battle.apply(action) and battle.snapshot() == after, "A spent revival cannot change the battle twice")
	var resumed := Encounter.new(Encounter.ID, "", args, -1, Encounter.RULES_VERSION, {}, classes)
	for command in commands:
		_expect(resumed.apply(command), "Recorded revival commands replay")
	_expect(resumed.snapshot() == after, "Replaying a saved battle restores revival, charge, and action points")
	_expect(not resumed.apply({"actor": "companion", "action": "move", "to": {"x": 2, "y": 1}}), "The revived ally occupies the tile")

	var blocked := Encounter.new(Encounter.ID, "", args, -1, Encounter.RULES_VERSION, {}, classes)
	for index in range(4):
		_expect(blocked.apply(commands[index]), "The occupied-tile scenario reaches the downed hero")
	_expect(blocked._board.place_unit("other_unit", {"x": 2, "y": 1}), "A downed unit leaves its tile available")
	var occupied := blocked.snapshot()
	_expect(not occupied["field_aid"]["targets"].has("hero") and not blocked.apply(action) and blocked.snapshot() == occupied, "Revival rejects an occupied tile without spending the charge")

func _test_revive_campaign_checkpoint() -> void:
	var progression := ProgressionView.new()
	progression._ready()
	var path := "user://campaign-revive-test-%s-%s.json" % [OS.get_process_id(), Time.get_ticks_usec()]
	var campaign := Campaign.new(progression, path)
	var hero := {"name": "Iri", "species_id": "anunnaki", "class_id": "warrior", "origin_selection": {}, "starter_allocation": {"initiative": 8}}
	var ally := {"name": "Tess", "species_id": "human_terran", "class_id": Encounter.MEDIC_CLASS_ID, "origin_selection": {}, "starter_allocation": {"action_capacity": 1, "special_power": 3, "health": 4}}
	_expect(campaign.start(hero, ally).get("ok", false), "A medic party starts for revival checkpoint testing")
	campaign.move_to(Vector2i(1, 2))
	campaign.meet_mentor()
	for cell in [Vector2i(0, 2), Vector2i(0, 3), Vector2i(0, 4)]:
		campaign.move_to(cell)
	campaign.mark_safe_return()
	for cell in ROUTE:
		campaign.move_to(cell)
	campaign.enter_archive_conflict()
	_expect(campaign.combat_command("hero", "move", Vector2i(2, 1)).get("ok", false), "The hero can enter the enemy's reach")
	for round_index in range(20):
		var state: Dictionary = campaign.load_checkpoint()["encounter"]
		if state["units"]["hero"]["hp"] == 0:
			break
		_expect(state["active_unit"] == "hero" and campaign.combat_command("hero", Encounter.END_TURN).get("ok", false), "The hero ends their turn")
		_expect(campaign.combat_command("companion", "guard").get("ok", false), "The medic waits while the opponent attacks")
	var downed: Dictionary = campaign.load_checkpoint()["encounter"]
	_expect(downed["units"]["hero"]["hp"] == 0 and downed["active_unit"] == "companion", "The enemy can down the hero while the medic survives")
	if downed["units"]["hero"]["hp"] != 0 or downed["active_unit"] != "companion":
		DirAccess.remove_absolute(path)
		progression.free()
		return
	_expect(campaign.combat_command("companion", "move", Vector2i(1, 1)).get("ok", false), "The medic moves beside the downed hero")
	var view := _resume_campaign(progression, path)
	var aid := _button(view, "ArchiveFieldAidHero")
	_expect(aid.is_visible_in_tree() and not aid.disabled and aid.text.contains("Revive · Iri"), "The combat UI offers a revival")
	var before := FileAccess.get_file_as_string(path)
	_expect(DirAccess.make_dir_absolute(path + ".tmp") == OK, "The test can interrupt the revival checkpoint")
	aid.pressed.emit()
	_expect(FileAccess.get_file_as_string(path) == before and not aid.disabled, "A failed checkpoint does not spend the revival or change the save")
	_expect(DirAccess.remove_absolute(path + ".tmp") == OK, "The revival can be retried")
	aid.pressed.emit()
	var saved := campaign.load_checkpoint()
	_expect(saved.get("ok", false) and saved["encounter"]["units"]["hero"]["hp"] > 0 and not saved["encounter"]["field_aid"]["ready"], "Revival saves restored health and the spent charge")
	view.free()
	view = _resume_campaign(progression, path)
	_expect(campaign.load_checkpoint() == saved and _button(view, "ArchiveFieldAidCompanion").text == "Field Aid used", "Resume reconstructs the revived ally and spent charge")
	_expect(campaign.combat_command("companion", Encounter.FIELD_AID, Vector2i(2, 1)).get("errors", []).has("archive_command_illegal") and campaign.load_checkpoint() == saved, "A repeated revival cannot change the checkpoint")
	view.free()
	DirAccess.remove_absolute(path)
	progression.free()

func _test_field_aid_campaign() -> void:
	var progression := ProgressionView.new()
	progression._ready()
	var path := "user://campaign-field-aid-test-%s-%s.json" % [OS.get_process_id(), Time.get_ticks_usec()]
	var campaign := Campaign.new(progression, path)
	var creation := OpeningView.new()
	creation.configure(progression, path)
	root.add_child(creation)
	_select_option(creation.find_child("CampaignClass", true, false) as OptionButton, Encounter.MEDIC_CLASS_ID)
	_expect((creation.find_child("CampaignFeedback", true, false) as Label).text.contains("Field Aid"), "The Halls displays the Medic / Healer’s starter ability")
	creation.free()

	var hero := {"name": "Iri", "species_id": "anunnaki", "class_id": "warrior", "origin_selection": {}, "starter_allocation": {"initiative": 8}}
	var ally := {
		"name": "Tess", "species_id": "human_terran", "class_id": Encounter.MEDIC_CLASS_ID,
		"origin_selection": {}, "starter_allocation": {"action_capacity": 1, "special_power": 3, "health": 4}
	}
	_expect(campaign.start(hero, ally).get("ok", false), "A warrior and companion medic can start the campaign")
	campaign.move_to(Vector2i(1, 2))
	campaign.meet_mentor()
	for cell in [Vector2i(0, 2), Vector2i(0, 3), Vector2i(0, 4)]:
		campaign.move_to(cell)
	campaign.mark_safe_return()
	for cell in ROUTE:
		campaign.move_to(cell)
	var deployed := campaign.enter_archive_conflict()
	_expect(deployed["conflict"].get("party_classes") == {"hero": "warrior", "companion": Encounter.MEDIC_CLASS_ID}, "The fight records both starting classes")
	var view := _resume_campaign(progression, path)
	var aid := _button(view, "ArchiveFieldAidHero")
	_expect(not aid.is_visible_in_tree() and campaign.combat_command("hero", Encounter.FIELD_AID, Vector2i(0, 1)).get("errors", []).has("archive_command_illegal"), "A non-medic cannot use Field Aid")
	_button(view, "ArchiveTile2_1").pressed.emit()
	_button(view, "ArchiveGuard").pressed.emit()
	_button(view, "ArchiveGuard").pressed.emit()
	_button(view, "ArchiveGuard").pressed.emit()
	_expect(not aid.is_visible_in_tree() and campaign.combat_command("companion", Encounter.FIELD_AID, Vector2i(2, 1)).get("errors", []).has("archive_command_illegal"), "An injured ally outside touch range cannot be treated")
	_button(view, "ArchiveTile1_1").pressed.emit()
	var prepared := campaign.load_checkpoint()
	_expect(aid.is_visible_in_tree() and not aid.disabled and aid.text.contains("Iri (+1 HP) · 2 AP"), "The Medic can see the eligible ally and exact healing and cost")

	var original := FileAccess.get_file_as_string(path)
	var frozen: Dictionary = JSON.parse_string(original)
	var bad_class := frozen.duplicate(true)
	bad_class["conflict"]["party_classes"]["companion"] = "engineer"
	_write_test_save(path, bad_class)
	_expect(campaign.load_checkpoint().get("errors", []).has("archive_checkpoint_invalid"), "A mismatched saved class invalidates the fight")
	frozen["conflict"]["rules_version"] = Encounter.FEAR_PRESSURE_RULES_VERSION
	frozen["conflict"].erase("party_classes")
	_write_test_save(path, frozen)
	var older := campaign.load_checkpoint()
	_expect(older.get("ok", false) and not older["encounter"].has("field_aid") and older["encounter"]["action_budget"] == prepared["encounter"]["action_budget"], "Older fights replay their action budgets without gaining the new ability")
	_expect(campaign.combat_command("companion", Encounter.FIELD_AID, Vector2i(2, 1)).get("errors", []).has("archive_command_illegal"), "Older combat rules reject the Field Aid command")
	FileAccess.open(path, FileAccess.WRITE).store_string(original)

	_expect(DirAccess.make_dir_absolute(path + ".tmp") == OK, "The test can interrupt the healing checkpoint")
	aid.pressed.emit()
	_expect(FileAccess.get_file_as_string(path) == original and not aid.disabled, "An interrupted save keeps the original HP, action points, and charge")
	_expect(DirAccess.remove_absolute(path + ".tmp") == OK, "The treatment can be retried")
	aid.pressed.emit()
	var saved := campaign.load_checkpoint()
	var healed: Dictionary = saved["encounter"]["units"]["hero"]
	_expect(healed["hp"] == healed["max_hp"] and saved["encounter"]["action_budget"]["remaining"] == 1 and not saved["encounter"]["field_aid"]["ready"], "The treatment saves health, action points, and the spent charge together")
	view.free()
	view = _resume_campaign(progression, path)
	var events := view.find_child("ArchiveEvents", true, false) as Label
	_expect(campaign.load_checkpoint() == saved and events.text.contains("Tess treated Iri and restored 1 HP") and _button(view, "ArchiveFieldAidCompanion").text == "Field Aid used", "Resume restores the treatment feedback and spent charge")
	_expect(campaign.combat_command("companion", Encounter.FIELD_AID, Vector2i(2, 1)).get("errors", []).has("archive_command_illegal") and campaign.load_checkpoint() == saved, "A duplicate treatment cannot mutate the saved encounter")
	view.free()
	DirAccess.remove_absolute(path)
	progression.free()

func _test_engineer_relay_rules() -> void:
	var engineer := Campaign.STARTER_STATS.duplicate()
	engineer["initiative"] = 8
	engineer["action_capacity"] = 3
	var classes := {"hero": Encounter.ENGINEER_CLASS_ID}
	var engineer_stats := {"hero": engineer}
	var remote := Encounter.new(Encounter.MERIDIAN_SEALKEEPER_ID, "", engineer_stats, -1, Encounter.RULES_VERSION, {}, classes)
	_expect(remote.snapshot()["grid"]["remote"] and remote.snapshot()["strike_damage"] == 0, "An adjacent Engineer can reach the relay while the shield remains active")
	_expect(remote.apply({"actor": "hero", "action": "move", "to": {"x": 0, "y": 1}}) and remote.snapshot()["grid"]["remote"], "A clear two-tile link enables remote rerouting")
	_expect(remote.apply({"actor": "hero", "action": Encounter.RESTORE_GRID}), "The Engineer can reroute the Meridian relay remotely")
	var opened := remote.snapshot()
	_expect(opened["grid"]["restored"] and opened["action_budget"]["remaining"] == 1 and opened["events"].has({"grid_restored": true, "remote_reroute_by": "hero"}), "The remote action drops the shield, spends two points, and records its actor")
	_expect(not remote.apply({"actor": "hero", "action": Encounter.RESTORE_GRID}) and remote.snapshot() == opened, "The same relay cannot be triggered twice")

	for version in [Encounter.CLASS_ABILITY_RULES_VERSION, Encounter.RULES_VERSION]:
		var starting_classes := classes if version == Encounter.CLASS_ABILITY_RULES_VERSION else {"hero": "warrior"}
		var manual := Encounter.new(Encounter.MERIDIAN_SEALKEEPER_ID, "", engineer_stats, -1, version, {}, starting_classes)
		_expect(not manual.apply({"actor": "hero", "action": Encounter.RESTORE_GRID}), "Older fights and non-Engineers cannot reroute from an adjacent tile")
		_expect(manual.apply({"actor": "hero", "action": "move", "to": Encounter.MERIDIAN_RELAY}) and manual.apply({"actor": "hero", "action": Encounter.RESTORE_GRID}), "Either character can still use the relay from its tile")
		_expect(manual.snapshot()["events"].has({"grid_restored": true}), "Operating the relay on site records the ordinary action")

	engineer["action_capacity"] = 2
	var low_points := Encounter.new(Encounter.MERIDIAN_SEALKEEPER_ID, "", engineer_stats, -1, Encounter.RULES_VERSION, {}, classes)
	_expect(low_points.apply({"actor": "hero", "action": "move", "to": {"x": 0, "y": 1}}) and low_points.apply({"actor": "hero", "action": "move", "to": {"x": 1, "y": 1}}), "A second move can leave the Engineer with one action point")
	_expect(not low_points.snapshot()["grid"]["can_restore"] and not low_points.apply({"actor": "hero", "action": Encounter.RESTORE_GRID}), "An unobstructed signal still requires the full action cost")

	engineer["movement_capacity"] = 8
	engineer["health"] = 25
	var obstructed := Encounter.new(Encounter.CALITHA_ARRAY_GUARD_ID, "", engineer_stats, -1, Encounter.RULES_VERSION, {}, classes)
	_expect(not obstructed.snapshot()["grid"]["remote"] and not obstructed.apply({"actor": "hero", "action": Encounter.RESTORE_GRID}), "The Calitha relay cannot be reached diagonally")
	for turn in range(3):
		_expect(obstructed.apply({"actor": "hero", "action": "guard"}) and obstructed.apply({"actor": "companion", "action": "guard"}), "The party lets the Array Guard approach")
	_expect(obstructed.apply({"actor": "hero", "action": "move", "to": {"x": 1, "y": 0}}), "The Engineer steps aside to draw the Guard off the corridor")
	_expect(obstructed.apply({"actor": "hero", "action": "guard"}) and obstructed.apply({"actor": "companion", "action": "guard"}), "The Guard advances past the corridor")
	_expect(obstructed.apply({"actor": "hero", "action": "move", "to": {"x": 4, "y": 0}}), "The Engineer reaches the other side of the crate")
	_expect(not obstructed.snapshot()["grid"]["can_restore"] and not obstructed.apply({"actor": "hero", "action": Encounter.RESTORE_GRID}), "The crate blocks remote rerouting across a two-tile row")

func _test_guard_interception() -> void:
	for version in [Encounter.SCOUT_MARK_RULES_VERSION, Encounter.RULES_VERSION]:
		var hero := Campaign.STARTER_STATS.duplicate()
		hero["initiative"] = 8
		var ally := Campaign.STARTER_STATS.duplicate()
		ally["initiative"] = 7
		var fight := Encounter.new(Encounter.CUSTODIAN_ID, "", {"hero": hero, "companion": ally}, -1, version)
		_expect(fight.apply({"actor": "hero", "action": "move", "to": {"x": 3, "y": 1}}), "The hero approaches the enemy")
		_expect(fight.apply({"actor": "hero", "action": Encounter.END_TURN}), "The exposed hero ends the turn")
		_expect(fight.apply({"actor": "companion", "action": "move", "to": {"x": 2, "y": 1}}), "The companion reaches the hero")
		_expect(fight.apply({"actor": "companion", "action": "guard"}), "The companion guards")
		var state := fight.snapshot()
		var event: Dictionary = state["events"].back()
		if version == Encounter.RULES_VERSION:
			_expect(event.get("defender") == "companion" and event.get("intercepted_for") == "hero", "The guardian intercepts the attack")
			_expect(not state["units"]["companion"]["guarding"], "Interception consumes guard")
		else:
			_expect(event.get("defender") == "hero" and not event.has("intercepted_for"), "Older fights keep their original target")

func _test_warrior_guard() -> void:
	for version in [Encounter.GUARD_INTERCEPT_RULES_VERSION, Encounter.RULES_VERSION]:
		for focus in [0, 4]:
			var hero := Campaign.STARTER_STATS.duplicate()
			hero["initiative"] = 8
			hero["focus"] = focus
			var battle := Encounter.new(Encounter.CUSTODIAN_ID, "", {"hero": hero}, -1, version, {}, {"hero": Encounter.WARRIOR_CLASS_ID})
			var bonus: int = battle.snapshot()["units"]["hero"]["guard_bonus"]
			_expect(bonus == (3 if focus == 4 else 2) + (1 if version == Encounter.RULES_VERSION else 0), "Warrior Guard adds to the Focus-based bonus only under the new rules")
			_expect(battle.apply({"actor": "hero", "action": "move", "to": {"x": 2, "y": 1}}) and battle.apply({"actor": "hero", "action": "guard"}) and battle.apply({"actor": "companion", "action": "guard"}), "The Custodian attacks the guarding Warrior")
			var damage: int = battle.snapshot()["events"].back()["damage"]
			_expect(damage == maxi(1, 4 - hero["defense"] - bonus), "Guard uses the displayed physical Defense bonus")

func _test_guard_intercepts_special() -> void:
	for resistance in [0, 3]:
		var hero := Campaign.STARTER_STATS.duplicate()
		hero["initiative"] = 8
		var companion := Campaign.STARTER_STATS.duplicate()
		companion["initiative"] = 7
		companion["movement_capacity"] = 3
		companion["resistance"] = resistance
		var guard := Encounter.new(Encounter.CALITHA_ARRAY_GUARD_ID, "", {"hero": hero, "companion": companion}, -1, Encounter.RULES_VERSION, {"hero": false, "companion": false})
		_expect(guard.apply({"actor": "hero", "action": "move", "to": {"x": 3, "y": 1}}) and guard.apply({"actor": "hero", "action": Encounter.END_TURN}), "The hero enters the Guard’s range")
		_expect(guard.apply({"actor": "companion", "action": "move", "to": {"x": 2, "y": 1}}) and guard.apply({"actor": "companion", "action": "guard"}), "The companion guards beside the hero")
		var state := guard.snapshot()
		var event: Dictionary = state["events"].back()
		_expect(event.get("intercepted_for") == "hero" and event.get("defender") == "companion" and event.get("special", false), "The guardian intercepts the special attack")
		_expect(event.get("damage") == Encounter.CALITHA_ARRAY_SPECIAL_POWER - resistance and state["units"]["hero"]["hp"] == hero["health"], "The guardian’s Resistance controls special damage and protects the hero")

func _test_intercepted_radiant_status() -> void:
	for protected in [false, true]:
		var hero := Campaign.STARTER_STATS.duplicate()
		hero["initiative"] = 8
		var companion := Campaign.STARTER_STATS.duplicate()
		companion["initiative"] = 7
		var battle := Encounter.new(
			Encounter.CALITHA_ARRAY_GUARD_ID, "", {"hero": hero, "companion": companion},
			-1, Encounter.RULES_VERSION, {"hero": false, "companion": protected}
		)
		_expect(battle.apply({"actor": "hero", "action": "move", "to": {"x": 3, "y": 1}}) and battle.apply({"actor": "hero", "action": Encounter.END_TURN}), "The hero enters the radiant attack range")
		_expect(battle.apply({"actor": "companion", "action": "move", "to": {"x": 2, "y": 1}}) and battle.apply({"actor": "companion", "action": "guard"}), "The companion guards beside the hero")
		var state := battle.snapshot()
		var hit: Dictionary = state["events"].back()
		_expect(hit.get("intercepted_for") == "hero" and hit.get("defender") == "companion" and hit.get("overload_resisted", false) == protected, "The special attack checks the guardian’s radiant protection")
		_expect(state["overload"]["target"] == ("" if protected else "companion") and state["units"]["hero"]["hp"] == hero["health"], "Only an unprotected guardian is queued for Dazzled")

func _test_interception_miss() -> void:
	var hero := Campaign.STARTER_STATS.duplicate()
	hero["initiative"] = 8
	var companion := Campaign.STARTER_STATS.duplicate()
	companion["initiative"] = 7
	companion["evasion"] = 50
	var fight := Encounter.new(Encounter.CUSTODIAN_ID, "", {"hero": hero, "companion": companion}, -1, Encounter.RULES_VERSION)
	_expect(fight.apply({"actor": "hero", "action": "move", "to": {"x": 3, "y": 1}}) and fight.apply({"actor": "hero", "action": Encounter.END_TURN}), "The hero approaches the Custodian")
	_expect(fight.apply({"actor": "companion", "action": "move", "to": {"x": 2, "y": 1}}) and fight.apply({"actor": "companion", "action": "guard"}), "The companion guards beside the hero")
	var outcome := fight.snapshot()
	var hit: Dictionary = outcome["events"].back()
	_expect(hit.get("intercepted_for") == "hero" and hit.get("missed", false) and hit["damage"] == 0, "The guardian’s Evasion applies to the intercepted attack")
	_expect(not outcome["units"]["companion"]["guarding"] and outcome["units"]["hero"]["hp"] == hero["health"] and outcome["units"]["companion"]["hp"] == companion["health"], "A missed interception still consumes guard without damage")

func _test_psychic_guard() -> void:
	var hero := Campaign.STARTER_STATS.duplicate()
	hero["initiative"] = 8
	var companion := Campaign.STARTER_STATS.duplicate()
	companion["initiative"] = 7
	companion["resistance"] = 1
	var party := {"hero": hero, "companion": companion}
	var classes := {"companion": Encounter.PSYCHIC_CLASS_ID}
	var commands := [
		{"actor": "hero", "action": "move", "to": {"x": 3, "y": 1}},
		{"actor": "hero", "action": Encounter.END_TURN},
		{"actor": "companion", "action": "move", "to": {"x": 2, "y": 1}},
		{"actor": "companion", "action": "guard"}
	]
	for version in [Encounter.WITCH_RITUAL_RULES_VERSION, Encounter.RULES_VERSION]:
		var battle := Encounter.new(Encounter.CALITHA_ARRAY_GUARD_ID, "", party, -1, version, {"hero": false, "companion": false}, classes)
		for command in commands:
			_expect(battle.apply(command), "The Psychic guards beside the hero")
		var state := battle.snapshot()
		var hit: Dictionary = state["events"].back()
		var bonus := 1 if version == Encounter.RULES_VERSION else 0
		_expect(hit.get("intercepted_for") == "hero" and hit.get("special", false) and hit["damage"] == Encounter.CALITHA_ARRAY_SPECIAL_POWER - companion["resistance"] - bonus, "Psychic Guard reduces intercepted special damage only in version nineteen")
		_expect(state["overload"]["target"] == "companion" and state["units"]["hero"]["hp"] == hero["health"], "The guard protects the ally without preventing Dazzled")
		var replay := Encounter.new(Encounter.CALITHA_ARRAY_GUARD_ID, "", party, -1, version, {"hero": false, "companion": false}, classes)
		for command in commands:
			_expect(replay.apply(command), "Psychic Guard commands replay")
		_expect(replay.snapshot() == state, "Replay restores the guarded special attack")
	var unguarded := Encounter.new(Encounter.CALITHA_ARRAY_GUARD_ID, "", party, -1, Encounter.RULES_VERSION, {}, classes)
	var defender: Dictionary = unguarded._units["companion"]
	unguarded._board.remove_unit("companion")
	defender["x"] = 3
	defender["y"] = 1
	unguarded._board.place_unit("companion", {"x": 3, "y": 1})
	var normal := unguarded._forecast(unguarded._opponent, "companion", true)
	defender["guarding"] = true
	var guarded := unguarded._forecast(unguarded._opponent, "companion", true)
	_expect(not normal.is_empty() and guarded["damage"] == normal["damage"] - 1, "The special Resistance bonus requires Guard")

func _test_psychic_guard_damage_types() -> void:
	var hero := Campaign.STARTER_STATS.duplicate()
	hero["initiative"] = 8
	var ally := Campaign.STARTER_STATS.duplicate()
	ally["initiative"] = 7
	ally["resistance"] = 1
	var party := {"hero": hero, "companion": ally}
	var physical_damage: Array[int] = []
	for class_id in [Encounter.PSYCHIC_CLASS_ID, Encounter.ENGINEER_CLASS_ID]:
		var battle := Encounter.new(Encounter.CUSTODIAN_ID, "", party, -1, Encounter.RULES_VERSION, {}, {"companion": class_id})
		var commands := [
			{"actor": "hero", "action": "move", "to": {"x": 3, "y": 1}},
			{"actor": "hero", "action": Encounter.END_TURN},
			{"actor": "companion", "action": "move", "to": {"x": 2, "y": 1}},
			{"actor": "companion", "action": "guard"}
		]
		for command in commands:
			_expect(battle.apply(command), "The defender can intercept a physical attack")
		var state := battle.snapshot()
		var event: Dictionary = state["events"].back()
		_expect(event.get("intercepted_for") == "hero" and not event.get("special", false), "The guardian intercepts physical damage")
		physical_damage.append(event["damage"])
	_expect(physical_damage[0] == physical_damage[1], "Psychic Guard does not alter physical damage for identical stats")

	var special_damage: Array[int] = []
	for class_id in [Encounter.PSYCHIC_CLASS_ID, Encounter.ENGINEER_CLASS_ID]:
		var defender := Encounter.new(Encounter.CALITHA_ARRAY_GUARD_ID, "", party, -1, Encounter.RULES_VERSION, {}, {"hero": class_id})
		_expect(defender.apply({"actor": "hero", "action": "move", "to": {"x": 3, "y": 1}}) and defender.apply({"actor": "hero", "action": "guard"}) and defender.apply({"actor": "companion", "action": "guard"}), "The hero can guard against a direct special attack")
		var event: Dictionary = defender.snapshot()["events"].back()
		_expect(event.get("defender") == "hero" and event.get("special", false) and not event.get("missed", false), "The special attack hits the guarding hero directly")
		special_damage.append(event["damage"])
	_expect(special_damage[0] == special_damage[1] - Encounter.PSYCHIC_GUARD_BONUS, "Psychic Guard reduces direct special damage as well as intercepted damage")

func _test_psychic_guard_campaign() -> void:
	var progression := ProgressionView.new()
	progression._ready()
	var path := "user://campaign-psychic-guard-test-%s-%s.json" % [OS.get_process_id(), Time.get_ticks_usec()]
	var campaign := Campaign.new(progression, path)
	var hero := {"name": "Iri", "species_id": "anunnaki", "class_id": Encounter.PSYCHIC_CLASS_ID, "origin_selection": {}, "starter_allocation": {"initiative": 8}}
	var ally := {"name": "Tess", "species_id": "human_terran", "class_id": "warrior", "origin_selection": {}}
	_expect(campaign.start(hero, ally).get("ok", false), "A Psychic can start the campaign")
	campaign.move_to(Vector2i(1, 2))
	campaign.meet_mentor()
	for cell in [Vector2i(0, 2), Vector2i(0, 3), Vector2i(0, 4)]:
		campaign.move_to(cell)
	campaign.mark_safe_return()
	for cell in ROUTE:
		campaign.move_to(cell)
	campaign.enter_archive_conflict()
	var view := _resume_campaign(progression, path)
	var roster := view.find_child("ArchiveRoster", true, false) as Label
	_expect(roster.text.contains("Psychic Guard"), "The combat roster explains Psychic Guard")
	var original := FileAccess.get_file_as_string(path)
	var older: Dictionary = JSON.parse_string(original)
	older["conflict"]["rules_version"] = Encounter.WITCH_RITUAL_RULES_VERSION
	_write_test_save(path, older)
	var loaded := campaign.load_checkpoint()
	_expect(loaded.get("ok", false) and not loaded["encounter"]["units"]["hero"].has("psychic_guard_bonus"), "Version eighteen saves resume without Psychic Guard")
	FileAccess.open(path, FileAccess.WRITE).store_string(original)
	_button(view, "ArchiveGuard").pressed.emit()
	var saved := campaign.load_checkpoint()
	_expect(saved.get("ok", false) and saved["encounter"]["units"]["hero"]["guarding"], "The guard action is saved")
	view.free()
	view = _resume_campaign(progression, path)
	_expect(campaign.load_checkpoint() == saved, "Resume restores the guarded Psychic")
	view.free()
	DirAccess.remove_absolute(path)
	progression.free()

func _test_witch_ritual_focus() -> void:
	var stats := Campaign.STARTER_STATS.duplicate()
	stats["initiative"] = 8
	stats["action_capacity"] = 3
	var party := {"hero": stats}
	var witch := {"hero": Encounter.WITCH_CLASS_ID}
	var fighter := {"hero": Encounter.WARRIOR_CLASS_ID}
	var active := Encounter.new(Encounter.ID, "", party, -1, Encounter.RULES_VERSION, {}, witch)
	var ordinary := Encounter.new(Encounter.ID, "", party, -1, Encounter.RULES_VERSION, {}, fighter)
	var legacy := Encounter.new(Encounter.ID, "", party, -1, Encounter.COMMANDER_RALLY_RULES_VERSION, {}, witch)
	var move := {"actor": "hero", "action": "move", "to": {"x": 1, "y": 1}}
	_expect(active.apply(move) and ordinary.apply(move) and legacy.apply(move), "All builds can reach special attack range")
	_expect(active.snapshot()["special_attack"]["damage"] == ordinary.snapshot()["special_attack"]["damage"] + 1, "Ritual Focus increases special damage for identical stats")
	_expect(legacy.snapshot()["special_attack"]["damage"] == ordinary.snapshot()["special_attack"]["damage"] and not legacy.snapshot()["units"]["hero"].has("ritual_bonus"), "Version seventeen retains the original special damage")
	var attack := {"actor": "hero", "action": Encounter.SPECIAL_ATTACK}
	_expect(active.apply(attack), "The Witch can use the special attack")
	var after := active.snapshot()
	_expect(not after["units"]["hero"]["special_ready"], "Ritual Focus does not grant another special charge")
	var replay := Encounter.new(Encounter.ID, "", party, -1, Encounter.RULES_VERSION, {}, witch)
	_expect(replay.apply(move) and replay.apply(attack) and replay.snapshot() == after, "Ritual Focus replays deterministically")
	var basic_witch := Encounter.new(Encounter.ID, "", party, -1, Encounter.RULES_VERSION, {}, witch)
	var basic_fighter := Encounter.new(Encounter.ID, "", party, -1, Encounter.RULES_VERSION, {}, fighter)
	var approach := {"actor": "hero", "action": "move", "to": {"x": 2, "y": 1}}
	_expect(basic_witch.apply(approach) and basic_fighter.apply(approach) and basic_witch.snapshot()["strike_damage"] == basic_fighter.snapshot()["strike_damage"], "Ritual Focus does not change basic strikes")

func _test_ritual_attack_interactions() -> void:
	var build := Campaign.STARTER_STATS.duplicate()
	build["initiative"] = 8
	build["action_capacity"] = 3
	build["special_power"] = 4
	var classes := {"hero": Encounter.WITCH_CLASS_ID}
	var results: Array[int] = []
	for resistance in [0, 2]:
		var battle := Encounter.new(Encounter.ID, "", {"hero": build}, -1, Encounter.RULES_VERSION, {}, classes)
		battle._units[Encounter.OPPONENT]["resistance"] = resistance
		_expect(battle.apply({"actor": "hero", "action": "move", "to": {"x": 1, "y": 1}}), "The Witch reaches special attack range")
		var forecast: Dictionary = battle.snapshot()["special_attack"]
		_expect(battle.apply({"actor": "hero", "action": Encounter.SPECIAL_ATTACK}), "The ritual attack resolves")
		var hit: Dictionary = battle.snapshot()["events"][0]
		_expect(not hit.get("missed", false) and hit["damage"] == forecast["damage"], "Ritual attack damage matches the forecast after Resistance")
		results.append(hit["damage"])
	_expect(results[0] - results[1] == 2, "Resistance still reduces Ritual Focus special damage")
	var shield := Encounter.new(Encounter.CALITHA_ARRAY_GUARD_ID, "", {"hero": build}, -1, Encounter.RULES_VERSION, {}, classes)
	_expect(shield.apply({"actor": "hero", "action": "move", "to": {"x": 2, "y": 1}}), "The Witch reaches the Array Guard")
	var blocked := shield.snapshot()
	_expect(blocked["special_attack"]["damage"] == 0 and not shield.apply({"actor": "hero", "action": Encounter.SPECIAL_ATTACK}) and shield.snapshot() == blocked, "Ritual Focus cannot bypass a shield or spend its charge on a rejected attack")
	build["special_power"] = 32
	var causeway := Encounter.new(Encounter.CAUSEWAY_ECHO_ID, "", {"hero": build}, -1, Encounter.RULES_VERSION, {}, classes)
	_expect(causeway.apply({"actor": "hero", "action": "move", "to": {"x": 3, "y": 1}}), "The Witch reaches the Causeway Echo")
	var forecast: Dictionary = causeway.snapshot()["special_attack"]
	_expect(not forecast["can_finish"] and forecast["damage"] == causeway.snapshot()["units"][Encounter.CAUSEWAY_ECHO]["hp"] - 1, "The ritual forecast respects the unsecured anchors")
	_expect(causeway.apply({"actor": "hero", "action": Encounter.SPECIAL_ATTACK}) and causeway.snapshot()["units"][Encounter.CAUSEWAY_ECHO]["hp"] == 1 and causeway.snapshot()["status"] == "active", "Ritual Focus cannot bypass the Causeway objective")

func _test_witch_ritual_campaign() -> void:
	var progression := ProgressionView.new()
	progression._ready()
	var path := "user://campaign-ritual-test-%s-%s.json" % [OS.get_process_id(), Time.get_ticks_usec()]
	var campaign := Campaign.new(progression, path)
	var hero := {"name": "Iri", "species_id": "anunnaki", "class_id": Encounter.WITCH_CLASS_ID, "origin_selection": {}, "starter_allocation": {"initiative": 4, "action_capacity": 3, "special_power": 1}}
	var ally := {"name": "Tess", "species_id": "human_terran", "class_id": "warrior", "origin_selection": {}}
	_expect(campaign.start(hero, ally).get("ok", false), "A Witch can start the campaign")
	campaign.move_to(Vector2i(1, 2))
	campaign.meet_mentor()
	for cell in [Vector2i(0, 2), Vector2i(0, 3), Vector2i(0, 4)]:
		campaign.move_to(cell)
	campaign.mark_safe_return()
	for cell in ROUTE:
		campaign.move_to(cell)
	campaign.enter_archive_conflict()
	var view := _resume_campaign(progression, path)
	var roster := view.find_child("ArchiveRoster", true, false) as Label
	_expect(roster.text.contains("Ritual Focus"), "The combat roster explains Ritual Focus")
	var original := FileAccess.get_file_as_string(path)
	var older: Dictionary = JSON.parse_string(original)
	older["conflict"]["rules_version"] = Encounter.COMMANDER_RALLY_RULES_VERSION
	_write_test_save(path, older)
	var loaded := campaign.load_checkpoint()
	_expect(loaded.get("ok", false) and not loaded["encounter"]["units"]["hero"].has("ritual_bonus"), "Version seventeen checkpoints resume without the new bonus")
	FileAccess.open(path, FileAccess.WRITE).store_string(original)
	_button(view, "ArchiveTile1_1").pressed.emit()
	var before := campaign.load_checkpoint()
	_expect(before["encounter"]["special_attack"]["damage"] > 0, "The player sees the ritual attack forecast")
	_button(view, "ArchiveSpecialAttack").pressed.emit()
	var after := campaign.load_checkpoint()
	_expect(after.get("ok", false) and not after["encounter"]["units"]["hero"]["special_ready"], "The attack saves its spent charge")
	view.free()
	view = _resume_campaign(progression, path)
	_expect(campaign.load_checkpoint() == after, "Resume restores the ritual attack and spent charge")
	view.free()
	DirAccess.remove_absolute(path)
	progression.free()

func _test_commander_rally() -> void:
	var commander := Campaign.STARTER_STATS.duplicate()
	commander["initiative"] = 8
	commander["action_capacity"] = 3
	var stats := {"hero": commander}
	var classes := {"hero": Encounter.COMMANDER_CLASS_ID}
	var battle := Encounter.new(Encounter.ID, "", stats, -1, Encounter.RULES_VERSION, {}, classes)
	var legacy := Encounter.new(Encounter.ID, "", stats, -1, Encounter.MEDIC_REVIVE_RULES_VERSION, {}, classes)
	_expect(not legacy.apply({"actor": "hero", "action": Encounter.RALLY}), "Version sixteen fights do not gain Commander Rally")
	_expect(battle.snapshot()["rally"]["target"] == "companion", "The Commander can rally an adjacent ally")
	var commands := [
		{"actor": "hero", "action": Encounter.RALLY},
		{"actor": "hero", "action": Encounter.END_TURN},
		{"actor": "companion", "action": "move", "to": {"x": 1, "y": 1}}
	]
	_expect(battle.apply(commands[0]), "Rally succeeds")
	var prepared := battle.snapshot()
	_expect(prepared["rallied"].has("companion") and not prepared["rally"]["ready"] and prepared["action_budget"]["remaining"] == 1, "Rally saves the target, charge and cost")
	_expect(not battle.apply(commands[0]) and battle.snapshot() == prepared, "A repeated Rally changes nothing")
	for index in [1, 2]:
		_expect(battle.apply(commands[index]), "The rallied ally can move into attack range")
	var base := Encounter.new(Encounter.ID, "", stats, -1, Encounter.RULES_VERSION, {}, classes)
	_expect(base.apply(commands[1]) and base.apply(commands[2]), "The baseline ally can reach the same position")
	_expect(battle.snapshot()["special_attack"]["damage"] == base.snapshot()["special_attack"]["damage"] + Encounter.RALLY_POWER_BONUS, "Rally increases special attack damage")
	var attack := {"actor": "companion", "action": Encounter.SPECIAL_ATTACK}
	_expect(battle.apply(attack), "The rallied ally can use a special attack")
	commands.append(attack)
	var after := battle.snapshot()
	_expect(not after.get("rallied", {}).has("companion") and after["events"][0].get("rally_spent", false), "The attack spends the Rally bonus")
	var replay := Encounter.new(Encounter.ID, "", stats, -1, Encounter.RULES_VERSION, {}, classes)
	for command in commands:
		_expect(replay.apply(command), "The recorded Rally command replays")
	_expect(replay.snapshot() == after, "Replay restores the same combat outcome")

func _test_commander_rally_edge_cases() -> void:
	var commander := Campaign.STARTER_STATS.duplicate()
	commander["initiative"] = 8
	commander["action_capacity"] = 3
	var companion := Campaign.STARTER_STATS.duplicate()
	companion["accuracy"] = -100
	companion["action_capacity"] = 3
	var party := {"hero": commander, "companion": companion}
	var classes := {"hero": Encounter.COMMANDER_CLASS_ID}
	var distant := Encounter.new(Encounter.ID, "", party, -1, Encounter.RULES_VERSION, {}, classes)
	_expect(distant.apply({"actor": "hero", "action": "move", "to": {"x": 2, "y": 1}}), "The Commander can move away from the ally")
	var far := distant.snapshot()
	_expect(far["rally"]["target"].is_empty() and not distant.apply({"actor": "hero", "action": Encounter.RALLY}) and distant.snapshot() == far, "Rally rejects an out-of-range ally without consuming its charge")
	var downed := Encounter.new(Encounter.ID, "", party, -1, Encounter.RULES_VERSION, {}, classes)
	downed._set_health("companion", 0)
	var dead := downed.snapshot()
	_expect(dead["rally"]["target"].is_empty() and not downed.apply({"actor": "hero", "action": Encounter.RALLY}) and downed.snapshot() == dead, "Rally cannot target a downed ally")
	for special in [false, true]:
		var battle := Encounter.new(Encounter.ID, "", party, -1, Encounter.RULES_VERSION, {}, classes)
		_expect(battle.apply({"actor": "hero", "action": Encounter.RALLY}) and battle.apply({"actor": "hero", "action": Encounter.END_TURN}), "The Commander rallies before the ally's turn")
		_expect(battle.apply({"actor": "companion", "action": "move", "to": {"x": 1, "y": 1}}), "The rallied ally approaches the opponent")
		if not special:
			_expect(battle.apply({"actor": "companion", "action": "move", "to": {"x": 2, "y": 1}}), "The rallied ally reaches basic attack range")
		var ordinal := 0
		while ("%s:companion:%d" % [battle._hit_seed, ordinal]).sha256_text().substr(0, 8).hex_to_int() % 100 + 1 <= 5:
			ordinal += 1
		battle._attack_attempts["companion"] = ordinal
		var action: String = Encounter.SPECIAL_ATTACK if special else ("finish" if battle.snapshot()["can_finish"] else "strike")
		_expect(battle.apply({"actor": "companion", "action": action}), "A rallied attack resolves")
		var state := battle.snapshot()
		_expect(state["events"][0].get("missed", false) and state["events"][0].get("rally_spent", false) and not state.get("rallied", {}).has("companion"), "A missed basic or special attack consumes Rally")
	var fallen := Encounter.new(Encounter.ID, "", party, -1, Encounter.RULES_VERSION, {}, classes)
	_expect(fallen.apply({"actor": "hero", "action": Encounter.RALLY}), "The ally can be rallied before falling")
	fallen._set_health("companion", 0)
	_expect(not fallen.snapshot().get("rallied", {}).has("companion"), "A downed ally loses the Rally bonus")

func _test_commander_rally_campaign() -> void:
	var progression := ProgressionView.new()
	progression._ready()
	var path := "user://campaign-rally-test-%s-%s.json" % [OS.get_process_id(), Time.get_ticks_usec()]
	var campaign := Campaign.new(progression, path)
	var hero := {"name": "Iri", "species_id": "anunnaki", "class_id": Encounter.COMMANDER_CLASS_ID, "origin_selection": {}, "starter_allocation": {"initiative": 4, "action_capacity": 3, "health": 1}}
	var ally := {"name": "Tess", "species_id": "human_terran", "class_id": "warrior", "origin_selection": {}}
	_expect(campaign.start(hero, ally).get("ok", false), "A Commander can start the campaign")
	campaign.move_to(Vector2i(1, 2))
	campaign.meet_mentor()
	for cell in [Vector2i(0, 2), Vector2i(0, 3), Vector2i(0, 4)]:
		campaign.move_to(cell)
	campaign.mark_safe_return()
	for cell in ROUTE:
		campaign.move_to(cell)
	campaign.enter_archive_conflict()
	var view := _resume_campaign(progression, path)
	var rally := _button(view, "ArchiveRally")
	_expect(rally.is_visible_in_tree() and not rally.disabled and rally.text.contains("Tess"), "The player can rally the nearby ally")
	var original := FileAccess.get_file_as_string(path)
	var legacy: Dictionary = JSON.parse_string(original)
	legacy["conflict"]["rules_version"] = Encounter.MEDIC_REVIVE_RULES_VERSION
	_write_test_save(path, legacy)
	_expect(campaign.load_checkpoint().get("ok", false) and not campaign.load_checkpoint()["encounter"].has("rally"), "Version sixteen checkpoints resume without Rally")
	FileAccess.open(path, FileAccess.WRITE).store_string(original)
	_expect(DirAccess.make_dir_absolute(path + ".tmp") == OK, "The Rally save can be interrupted")
	rally.pressed.emit()
	_expect(FileAccess.get_file_as_string(path) == original and not rally.disabled, "A failed save preserves the Rally charge")
	_expect(DirAccess.remove_absolute(path + ".tmp") == OK, "Rally can be retried")
	rally.pressed.emit()
	var saved := campaign.load_checkpoint()
	_expect(saved.get("ok", false) and saved["encounter"]["rallied"].has("companion") and not saved["encounter"]["rally"]["ready"], "Rally and its spent charge save together")
	view.free()
	view = _resume_campaign(progression, path)
	var events := view.find_child("ArchiveEvents", true, false) as Label
	var roster := view.find_child("ArchiveRoster", true, false) as Label
	_expect(campaign.load_checkpoint() == saved and events.text.contains("Iri rallied Tess") and roster.text.contains("Rallied"), "Resume restores Rally and its player feedback")
	view.free()
	DirAccess.remove_absolute(path)
	progression.free()

func _test_scout_mark_rules() -> void:
	var scout := Campaign.STARTER_STATS.duplicate()
	scout["initiative"] = 8
	var stats := {"hero": scout}
	var classes := {"hero": Encounter.SCOUT_CLASS_ID, "companion": Encounter.SCOUT_CLASS_ID}
	var team := Encounter.new(Encounter.ID, "", stats, -1, Encounter.RULES_VERSION, {}, classes)
	_expect(team.apply({"actor": "hero", "action": Encounter.MARK_TARGET}), "The Scout can mark an exposed enemy from three tiles away")
	_expect(team.snapshot()["active_unit"] == "companion" and team.snapshot().get("opponent_marked", false), "The mark remains in place for the teammate’s turn")
	_expect(team.apply({"actor": "companion", "action": "move", "to": {"x": 1, "y": 1}}), "The teammate moves into special attack reach")
	_expect(not team.apply({"actor": "companion", "action": Encounter.MARK_TARGET}) and team.snapshot()["scout_mark"]["ready"], "A second Scout cannot stack another mark or lose a charge trying")
	var forecast: Dictionary = team.snapshot()["special_attack"]
	_expect(forecast["damage"] == 4 and forecast["hit_chance"] == 95, "The teammate’s special attack gains power and capped hit chance")
	_expect(team.apply({"actor": "companion", "action": Encounter.SPECIAL_ATTACK}), "The teammate can attack the marked enemy")
	var hit := team.snapshot()
	_expect(hit["units"][Encounter.OPPONENT]["hp"] == 2 and not hit.get("opponent_marked", false) and hit["events"][0].get("mark_spent", false), "A hit uses the mark and applies the forecast damage before the enemy acts")

	scout["action_capacity"] = 5
	var ambush := Encounter.new(Encounter.AMBUSH_ID, "", stats, -1, Encounter.RULES_VERSION, {}, classes)
	_expect(ambush.apply({"actor": "hero", "action": Encounter.MARK_TARGET}) and ambush.apply({"actor": "hero", "action": "move", "to": {"x": 3, "y": 1}}), "The Scout can line up their own marked strike")
	_expect(ambush.apply({"actor": "hero", "action": "strike"}), "The marked strike still resolves a hit roll")
	var missed := ambush.snapshot()
	_expect(missed["events"][0].get("missed", false) and missed["events"][0].get("mark_spent", false) and not missed.get("opponent_marked", false), "The mark is spent even when a strike misses")

	var cover := Encounter.new(Encounter.TRIAL_ID, "", stats, -1, Encounter.RULES_VERSION, {}, classes)
	_expect(not cover.apply({"actor": "hero", "action": Encounter.MARK_TARGET}), "Mark Target rejects an opponent beyond three tiles")
	_expect(cover.apply({"actor": "hero", "action": "move", "to": {"x": 2, "y": 1}}) and not cover.apply({"actor": "hero", "action": Encounter.MARK_TARGET}), "The trial crate blocks a mark even within range")
	var shield := Encounter.new(Encounter.MERIDIAN_SEALKEEPER_ID, "", stats, -1, Encounter.RULES_VERSION, {}, classes)
	_expect(not shield.apply({"actor": "hero", "action": Encounter.MARK_TARGET}), "The relay shield prevents a mark")
	_expect(shield.apply({"actor": "hero", "action": "move", "to": Encounter.MERIDIAN_RELAY}) and shield.apply({"actor": "hero", "action": Encounter.RESTORE_GRID}) and shield.apply({"actor": "hero", "action": Encounter.MARK_TARGET}), "Removing the shield enables Mark Target at the next major action cost")

	scout["physical_power"] = 25
	var causeway := Encounter.new(Encounter.CAUSEWAY_ECHO_ID, "", stats, -1, Encounter.RULES_VERSION, {}, classes)
	_expect(causeway.apply({"actor": "hero", "action": Encounter.MARK_TARGET}) and causeway.apply({"actor": "hero", "action": "move", "to": {"x": 3, "y": 1}}), "The Scout reaches the marked Causeway Echo")
	var anchored := causeway.snapshot()
	_expect(anchored["strike_damage"] == anchored["units"][Encounter.CAUSEWAY_ECHO]["hp"] - 1 and not anchored["can_finish"], "Extra attack power cannot bypass the Causeway anchors")
	_expect(not causeway.apply({"actor": "hero", "action": "finish"}) and causeway.snapshot() == anchored, "An invalid finishing attempt leaves the mark and points intact")

func _test_scout_mark_campaign() -> void:
	var progression := ProgressionView.new()
	progression._ready()
	var path := "user://campaign-scout-mark-test-%s-%s.json" % [OS.get_process_id(), Time.get_ticks_usec()]
	var campaign := Campaign.new(progression, path)
	var creation := OpeningView.new()
	creation.configure(progression, path)
	root.add_child(creation)
	_select_option(creation.find_child("CampaignClass", true, false) as OptionButton, Encounter.SCOUT_CLASS_ID)
	_expect((creation.find_child("CampaignFeedback", true, false) as Label).text.contains("mark an exposed enemy"), "The Halls explains Mark Target when the Scout is selected")
	creation.free()

	var hero := {
		"name": "Iri", "species_id": "anunnaki", "class_id": Encounter.SCOUT_CLASS_ID,
		"origin_selection": {}, "starter_allocation": {"initiative": 4, "action_capacity": 3, "health": 1}
	}
	var ally := {"name": "Tess", "species_id": "human_terran", "class_id": "warrior", "origin_selection": {}}
	_expect(campaign.start(hero, ally).get("ok", false), "A Scout can start the campaign")
	campaign.move_to(Vector2i(1, 2))
	campaign.meet_mentor()
	for cell in [Vector2i(0, 2), Vector2i(0, 3), Vector2i(0, 4)]:
		campaign.move_to(cell)
	campaign.mark_safe_return()
	for cell in ROUTE:
		campaign.move_to(cell)
	var deployed := campaign.enter_archive_conflict()
	_expect(deployed["conflict"]["party_classes"]["hero"] == Encounter.SCOUT_CLASS_ID and deployed["encounter"]["active_unit"] == "hero", "The fight locks the main character’s Scout class")
	var view := _resume_campaign(progression, path)
	var mark := _button(view, "ArchiveMarkTarget")
	_expect(mark.is_visible_in_tree() and not mark.disabled and mark.text == "Mark target (2 AP)", "The input shows the in-range mark and its action cost")

	var original := FileAccess.get_file_as_string(path)
	var legacy: Dictionary = JSON.parse_string(original)
	legacy["conflict"]["rules_version"] = Encounter.ENGINEER_REROUTE_RULES_VERSION
	_write_test_save(path, legacy)
	var older := campaign.load_checkpoint()
	_expect(older.get("ok", false) and not older["encounter"].has("scout_mark") and campaign.combat_command("hero", Encounter.MARK_TARGET).get("errors", []).has("archive_command_illegal"), "An older Scout fight replays without acquiring the mark")
	FileAccess.open(path, FileAccess.WRITE).store_string(original)

	_expect(DirAccess.make_dir_absolute(path + ".tmp") == OK, "The test can interrupt the mark checkpoint")
	mark.pressed.emit()
	_expect(FileAccess.get_file_as_string(path) == original and not mark.disabled, "An interrupted write preserves the turn and available charge")
	_expect(DirAccess.remove_absolute(path + ".tmp") == OK, "The mark can be retried")
	mark.pressed.emit()
	var marked := campaign.load_checkpoint()
	_expect(marked["encounter"].get("opponent_marked", false) and not marked["encounter"]["scout_mark"]["ready"] and marked["encounter"]["action_budget"]["remaining"] == 3, "The mark, its charge, and its cost save together")
	view.free()
	view = _resume_campaign(progression, path)
	var events := view.find_child("ArchiveEvents", true, false) as Label
	_expect(campaign.load_checkpoint() == marked and events.text.contains("Iri marked"), "Resume restores the mark and its combat feedback")
	_button(view, "ArchiveTile2_1").pressed.emit()
	var strike := _button(view, "ArchiveStrike")
	_expect(not strike.disabled and strike.text.contains("4 damage · 95% to hit") and strike.text.contains("3 AP"), "The next strike forecast includes both mark bonuses and its action cost")
	strike.pressed.emit()
	var spent := campaign.load_checkpoint()
	_expect(spent["encounter"]["units"][Encounter.OPPONENT]["hp"] == 2 and not spent["encounter"].get("opponent_marked", false), "The strike applies the marked forecast and clears the target’s mark")
	_expect(Campaign.new(progression, path).load_checkpoint() == spent and not spent["encounter"]["units"]["hero"]["scout_mark_ready"], "Replay restores the spent mark and attack result")
	view.free()
	DirAccess.remove_absolute(path)
	progression.free()

func _test_special_attack_rules() -> void:
	# These fixed damage scenarios also pin the pre-accuracy rules.
	var version := Encounter.SPECIAL_RULES_VERSION
	var build := Campaign.STARTER_STATS.duplicate()
	build["initiative"] = 8
	build["special_power"] = 8
	var trial := Encounter.new(Encounter.TRIAL_ID, "", {"hero": build}, -1, version)
	_expect(trial.apply({"actor": "hero", "action": "move", "to": {"x": 2, "y": 1}}), "The hero reaches a position within special attack range")
	_expect(trial.snapshot()["special_attack"]["damage"] == 0 and not trial.apply({"actor": "hero", "action": Encounter.SPECIAL_ATTACK}), "A crate in the line of sight blocks the special attack")

	var lethal := Encounter.new(Encounter.ID, "", {"hero": build}, -1, version)
	_expect(lethal.apply({"actor": "hero", "action": "move", "to": {"x": 1, "y": 1}}) and lethal.snapshot()["special_attack"]["can_finish"], "The forecast identifies a lethal special attack")
	_expect(lethal.apply({"actor": "hero", "action": Encounter.SPECIAL_ATTACK}) and lethal.snapshot()["status"] == "won", "A lethal special attack resolves the encounter")

	build["special_power"] = 32
	var causeway := Encounter.new(Encounter.CAUSEWAY_ECHO_ID, "", {"hero": build}, -1, version)
	_expect(causeway.apply({"actor": "hero", "action": "move", "to": {"x": 3, "y": 1}}), "The hero can reach the causeway target")
	var echo := causeway.snapshot()
	_expect(not echo["special_attack"]["can_finish"] and echo["special_attack"]["damage"] == echo["units"][Encounter.CAUSEWAY_ECHO]["hp"] - 1, "Special damage respects the loose causeway anchors")
	_expect(causeway.apply({"actor": "hero", "action": Encounter.SPECIAL_ATTACK}) and causeway.snapshot()["units"][Encounter.CAUSEWAY_ECHO]["hp"] == 1, "The Echo stays active until the anchors are secure")

	var damage: Array[int] = []
	for resistance in [0, 2]:
		build["resistance"] = resistance
		var guard := Encounter.new(Encounter.CALITHA_ARRAY_GUARD_ID, "", {"hero": build}, -1, version)
		_expect(guard.apply({"actor": "hero", "action": "move", "to": {"x": 2, "y": 1}}), "The hero reaches the Array Guard’s special attack range")
		_expect(guard.snapshot()["special_attack"]["damage"] == 0 and not guard.apply({"actor": "hero", "action": Encounter.SPECIAL_ATTACK}), "The relay shield blocks both attacks")
		_expect(guard.apply({"actor": "hero", "action": "guard"}) and guard.apply({"actor": "companion", "action": "guard"}), "The Array Guard gets its turn")
		var outcome := guard.snapshot()
		var event: Dictionary = outcome["events"][0]
		_expect(event.get("special", false) and event.get("defender") == "hero" and not outcome["units"][Encounter.CALITHA_ARRAY_GUARD]["special_ready"], "The Array Guard uses its special attack once")
		damage.append(event["damage"])
	_expect(damage == [Encounter.CALITHA_ARRAY_SPECIAL_POWER, Encounter.CALITHA_ARRAY_SPECIAL_POWER - 2], "Resistance absorbs special damage even when both builds have the same Defense")

func _test_hit_chance_rules() -> void:
	for accuracy in [0, 2, 50]:
		var build := Campaign.STARTER_STATS.duplicate()
		build["initiative"] = 8
		build["physical_power"] = 20
		build["accuracy"] = accuracy
		var battle := Encounter.new(Encounter.AMBUSH_ID, "", {"hero": build}, -1, Encounter.RULES_VERSION)
		_expect(battle.apply({"actor": "hero", "action": "move", "to": {"x": 3, "y": 1}}), "A strike can reach the ambusher")
		var forecast := battle.snapshot()
		var expected := mini(95, 90 + accuracy * 2)
		_expect(forecast["can_finish"] and forecast["strike_hit_chance"] == expected and forecast["special_attack"]["hit_chance"] == expected, "Accuracy improves both forecasts up to 95%")
		_expect(not battle.apply({"actor": "hero", "action": "strike"}), "A rejected command leaves the roll sequence alone")
		_expect(battle.apply({"actor": "hero", "action": "finish"}), "A potentially finishing strike is accepted")
		var missed := battle.snapshot()
		_expect(missed["status"] == "active" and missed["active_unit"] == "companion" and missed["units"][Encounter.AMBUSH_OPPONENT]["hp"] == 11 and missed["events"][0].get("missed", false), "A missed finisher spends the turn without dealing damage or winning")

	var damage: Array[int] = []
	for evasion in [0, 50]:
		var build := Campaign.STARTER_STATS.duplicate()
		build["initiative"] = 8
		build["evasion"] = evasion
		var battle := Encounter.new(Encounter.AMBUSH_ID, "", {"hero": build}, -1, Encounter.RULES_VERSION)
		_expect(battle.apply({"actor": "hero", "action": Encounter.SPECIAL_ATTACK}), "The special attack is legal from two tiles away")
		_expect(battle.snapshot()["events"][0].get("missed", false) and not battle.snapshot()["units"]["hero"]["special_ready"], "A missed special attack still spends its charge")
		_expect(battle.apply({"actor": "companion", "action": "guard"}), "The ambusher responds on its automatic turn")
		var event: Dictionary = battle.snapshot()["events"].back()
		_expect(event.get("attacker") == Encounter.AMBUSH_OPPONENT and event.get("defender") == "hero", "The enemy attacks the same target with either build")
		damage.append(event["damage"])
	_expect(damage[0] > 0 and damage[1] == 0, "Evasion can turn the same automatic attack roll into a miss")

func _test_radiant_overload_rules() -> void:
	var hero := Campaign.STARTER_STATS.duplicate()
	hero["initiative"] = 8
	for evasion in [0, 50]:
		var companion := Campaign.STARTER_STATS.duplicate()
		companion["evasion"] = evasion
		var guard := Encounter.new(
			Encounter.CALITHA_ARRAY_GUARD_ID, "", {"hero": hero, "companion": companion},
			-1, Encounter.RULES_VERSION, {"hero": false, "companion": false}
		)
		_expect(guard.apply({"actor": "hero", "action": "move", "to": Encounter.CALITHA_ARRAY_RELAY}) and guard.apply({"actor": "hero", "action": Encounter.RESTORE_GRID}), "The first actor reroutes power")
		_expect(guard.apply({"actor": "companion", "action": "move", "to": {"x": 2, "y": 1}}) and guard.apply({"actor": "companion", "action": "guard"}), "The Guard takes its special attack on the exposed companion")
		var outcome := guard.snapshot()
		var event: Dictionary = outcome["events"][0]
		_expect(event.get("special", false) and event.get("defender") == "companion", "The attack targets the same companion in both cases")
		if evasion > 0:
			_expect(event.get("missed", false) and outcome["overload"]["target"].is_empty(), "A missed radiant attack cannot apply Dazzled")
			continue
		_expect(event.get("dazzled", false) and not outcome["overload"]["active"] and outcome["overload"]["target"] == "companion", "A hit queues Dazzled for the target’s own next turn")
		_expect(guard.apply({"actor": "hero", "action": "guard"}), "The other member acts before the affected turn")
		var dazzled := guard.snapshot()
		_expect(dazzled["active_unit"] == "companion" and dazzled["overload"]["active"] and dazzled["special_attack"]["hit_chance"] == 80, "The special forecast loses ten percentage points on the affected turn")
		_expect(guard.apply({"actor": "companion", "action": "move", "to": {"x": 3, "y": 1}}) and guard.snapshot()["strike_hit_chance"] == 80, "Movement within the affected turn preserves the penalty for strikes")
		_expect(guard.apply({"actor": "companion", "action": Encounter.END_TURN}) and guard.snapshot()["overload"]["target"].is_empty(), "Ending the affected turn clears the status")

func _test_fear_pressure_rules() -> void:
	var hero := Campaign.STARTER_STATS.duplicate()
	hero["initiative"] = 8
	hero["movement_capacity"] = 1
	var battle := Encounter.new(
		Encounter.ASH_BOUND_ID, "", {"hero": hero}, -1, Encounter.RULES_VERSION,
		{"hero": false, "companion": false}
	)
	_expect(battle.apply({"actor": "hero", "action": "guard"}) and battle.apply({"actor": "companion", "action": "guard"}), "The House gets an opening turn with the party out of range")
	_expect(battle.snapshot()["fear"]["ready"] and battle.snapshot()["fear"]["shaken"].is_empty(), "The pulse waits until the House starts a turn in range")
	_expect(battle.apply({"actor": "hero", "action": "move", "to": {"x": 2, "y": 1}}) and battle.apply({"actor": "hero", "action": "guard"}), "The hero approaches the House")
	_expect(battle.apply({"actor": "companion", "action": "move", "to": {"x": 1, "y": 1}}) and battle.apply({"actor": "companion", "action": "guard"}), "The companion enters the edge of the pulse")
	var exposed := battle.snapshot()
	_expect(not exposed["fear"]["ready"] and exposed["fear"]["shaken"] == {"hero": "active", "companion": "pending"}, "The pulse applies once and tracks each target’s own next turn")
	_expect(exposed["fear"]["movement"] == 1, "Shaken cannot reduce the movement budget below one, even when adjacent tiles are occupied")
	_expect(battle.apply({"actor": "hero", "action": Encounter.END_TURN}) and battle.snapshot()["fear"]["shaken"] == {"companion": "active"}, "Ending a turn clears only that actor’s status")
	_expect(battle.apply({"actor": "companion", "action": Encounter.END_TURN}) and battle.snapshot()["fear"]["shaken"].is_empty(), "The House cannot repeat the pulse after both statuses expire")

func _test_action_capacity_rules() -> void:
	var build := Campaign.STARTER_STATS.duplicate()
	build["initiative"] = 8
	build["action_capacity"] = 5
	var trial := Encounter.new(Encounter.ID, "", {"hero": build}, -1, Encounter.RULES_VERSION)
	_expect(trial.snapshot()["action_budget"] == {"remaining": 5, "major_cost": 2, "move_cost": 0}, "The active member starts with their full action budget")
	_expect(trial.apply({"actor": "hero", "action": "move", "to": {"x": 2, "y": 1}}), "The first move is legal")
	_expect(trial.snapshot()["action_budget"] == {"remaining": 5, "major_cost": 2, "move_cost": 1}, "Only the first move is free")
	_expect(trial.apply({"actor": "hero", "action": "strike"}), "A strike spends the first major action")
	var before_special := trial.snapshot()
	_expect(before_special["active_unit"] == "hero" and before_special["action_budget"]["remaining"] == 3 and before_special["action_budget"]["major_cost"] == 3, "Extra capacity retains initiative and the next major action costs one more")
	_expect(trial.apply({"actor": "hero", "action": Encounter.SPECIAL_ATTACK}), "The actor can spend the rest of the budget on a special attack")
	var exhausted := trial.snapshot()
	_expect(exhausted["events"][0].get("missed", false) and exhausted["units"][Encounter.OPPONENT]["hp"] == before_special["units"][Encounter.OPPONENT]["hp"], "The special attack misses without damage")
	_expect(exhausted["active_unit"] == "companion" and exhausted["action_budget"]["remaining"] == 2 and not exhausted["units"]["hero"]["special_ready"], "A missed attack still spends its cost and exhaustion starts the next member’s turn")

	build["action_capacity"] = 3
	var vault := Encounter.new(Encounter.MERIDIAN_SEALKEEPER_ID, "", {"hero": build}, -1, Encounter.RULES_VERSION)
	_expect(vault.apply({"actor": "hero", "action": "move", "to": Encounter.MERIDIAN_RELAY}), "The relay can be reached on the free move")
	_expect(vault.apply({"actor": "hero", "action": Encounter.RESTORE_GRID}), "A field interaction can spend action points")
	var exposed := vault.snapshot()
	_expect(exposed["grid"]["restored"] and exposed["action_budget"]["remaining"] == 1 and exposed["active_unit"] == "hero", "Rerouting saves the shield change and leaves the extra point available")
	_expect(not vault.apply({"actor": "hero", "action": "guard"}) and vault.snapshot() == exposed, "Guard cannot use more points than remain")

func _test_action_capacity_campaign() -> void:
	var progression := ProgressionView.new()
	progression._ready()
	var path := "user://campaign-action-capacity-test-%s-%s.json" % [OS.get_process_id(), Time.get_ticks_usec()]
	var campaign := Campaign.new(progression, path)
	var hero := {
		"name": "Iri", "species_id": "anunnaki", "class_id": "commander",
		"origin_selection": {}, "starter_allocation": {"initiative": 5, "action_capacity": 3}
	}
	var ally := {"name": "Tess", "species_id": "human_terran", "class_id": "engineer", "origin_selection": {}}
	_expect(campaign.start(hero, ally).get("ok", false), "The campaign accepts an edited Action Capacity build")
	campaign.move_to(Vector2i(1, 2))
	campaign.meet_mentor()
	for cell in [Vector2i(0, 2), Vector2i(0, 3), Vector2i(0, 4)]:
		campaign.move_to(cell)
	campaign.mark_safe_return()
	for cell in ROUTE:
		campaign.move_to(cell)

	var fresh := campaign.enter_archive_conflict()
	_expect(fresh["encounter"]["active_unit"] == "hero" and fresh["encounter"]["units"]["hero"]["action_capacity"] == 5, "The fight locks the chosen starter budget")
	var view := _resume_campaign(progression, path)
	var turn := view.find_child("ArchiveTurn", true, false) as Label
	var first_move := _button(view, "ArchiveTile1_1")
	_expect(turn.text.contains("5/5 AP") and first_move.tooltip_text.contains("0 AP"), "Combat shows the full budget and the first move’s cost")
	first_move.pressed.emit()
	_button(view, "ArchiveSpecialAttack").pressed.emit()
	var after_attack := campaign.load_checkpoint()
	_expect(after_attack["encounter"]["active_unit"] == "hero" and turn.text.contains("3/5 AP"), "The player can continue the turn after the attack")
	var save_before_move := FileAccess.get_file_as_string(path)
	var old_save: Dictionary = JSON.parse_string(save_before_move)
	old_save["conflict"]["rules_version"] = Encounter.ACCURACY_RULES_VERSION
	_write_test_save(path, old_save)
	var older := campaign.load_checkpoint()
	_expect(older["encounter"]["active_unit"] == "companion" and not older["encounter"].has("action_budget"), "A version-six checkpoint still ends a turn after one attack")
	_expect(older["encounter"]["units"][Encounter.OPPONENT]["hp"] == after_attack["encounter"]["units"][Encounter.OPPONENT]["hp"], "The version-six fight keeps the same deterministic attack outcome")
	_expect(campaign.combat_command("companion", Encounter.END_TURN).get("errors", []).has("archive_command_illegal"), "Older command logs reject the new turn command")
	FileAccess.open(path, FileAccess.WRITE).store_string(save_before_move)

	var extra_move := _button(view, "ArchiveTile2_1")
	_expect(not extra_move.disabled and extra_move.tooltip_text.contains("1 AP"), "The extra move has its action cost on the board")
	_expect(DirAccess.make_dir_absolute(path + ".tmp") == OK, "The test can interrupt the extra move save")
	extra_move.pressed.emit()
	_expect(FileAccess.get_file_as_string(path) == save_before_move and turn.text.contains("3/5 AP"), "An interrupted save keeps both the old position and action budget")
	_expect(DirAccess.remove_absolute(path + ".tmp") == OK, "The extra move can be retried")
	extra_move.pressed.emit()
	var spent := campaign.load_checkpoint()
	_expect(spent["encounter"]["units"]["hero"]["x"] == 2 and spent["encounter"]["action_budget"]["remaining"] == 2, "The move commits its position and cost together")
	var strike := _button(view, "ArchiveStrike")
	_expect(strike.disabled and strike.text.contains("needs 3 AP"), "A strike in range is unavailable when its action cost cannot be paid")
	var before_invalid := FileAccess.get_file_as_string(path)
	_expect(campaign.combat_command("hero", "strike").get("errors", []).has("archive_command_illegal") and FileAccess.get_file_as_string(path) == before_invalid, "An unaffordable attack cannot change the checkpoint")
	view.free()
	view = _resume_campaign(progression, path)
	_expect(campaign.load_checkpoint() == spent and _button(view, "ArchiveGuard").text == "End turn", "Resume restores the spent budget and offers to end the turn")
	_button(view, "ArchiveGuard").pressed.emit()
	var next := campaign.load_checkpoint()
	_expect(next["encounter"]["active_unit"] == "companion" and next["encounter"]["action_budget"]["remaining"] == next["encounter"]["units"]["companion"]["action_capacity"], "Ending the turn refreshes the next member’s own capacity")
	_button(view, "ArchiveGuard").pressed.emit()
	_expect(campaign.load_checkpoint()["encounter"]["action_budget"]["remaining"] == 5, "The original member receives a fresh budget on their next turn")
	view.free()
	DirAccess.remove_absolute(path)
	progression.free()

func _test_special_attack_campaign() -> void:
	var progression := ProgressionView.new()
	progression._ready()
	var path := "user://campaign-special-test-%s-%s.json" % [OS.get_process_id(), Time.get_ticks_usec()]
	var campaign := Campaign.new(progression, path)
	var hero := {"name": "Iri", "species_id": "anunnaki", "class_id": "warrior", "origin_selection": {}, "starter_allocation": {"initiative": 7, "special_power": 1}}
	var ally := {"name": "Tess", "species_id": "human_terran", "class_id": "engineer", "origin_selection": {}}
	_expect(campaign.start(hero, ally).get("ok", false), "The custom special attack build starts a campaign")
	campaign.move_to(Vector2i(1, 2))
	campaign.meet_mentor()
	for cell in [Vector2i(0, 2), Vector2i(0, 3), Vector2i(0, 4)]:
		campaign.move_to(cell)
	campaign.mark_safe_return()
	for cell in ROUTE:
		campaign.move_to(cell)
	var deployed := campaign.enter_archive_conflict()
	_expect(deployed["conflict"]["rules_version"] == Encounter.RULES_VERSION and deployed["encounter"]["active_unit"] == "hero", "A fresh fight locks the selected special attack rules and build")

	var view := _resume_campaign(progression, path)
	var special := _button(view, "ArchiveSpecialAttack")
	_expect(special.is_visible_in_tree() and special.disabled, "The attack control is visible and starts out of range")
	_button(view, "ArchiveTile1_1").pressed.emit()
	var prepared := campaign.load_checkpoint()
	_expect(_button(view, "ArchiveStrike").disabled and not special.disabled and special.text.contains("3 damage · 90% to hit"), "The attack offers its chance and damage one tile beyond normal strike reach")

	var before_special := FileAccess.get_file_as_string(path)
	var legacy: Dictionary = JSON.parse_string(before_special)
	legacy["conflict"]["rules_version"] = Encounter.EQUIPMENT_RULES_VERSION
	_write_test_save(path, legacy)
	var older := campaign.load_checkpoint()
	var old_view := _resume_campaign(progression, path)
	_expect(older["encounter"] == _legacy_combat_snapshot(prepared["encounter"]) and not _button(old_view, "ArchiveSpecialAttack").is_visible_in_tree(), "An older equipment fight replays its move without introducing a new attack")
	_expect(campaign.combat_command("hero", Encounter.SPECIAL_ATTACK).get("errors", []).has("archive_command_illegal"), "The earlier rules reject the new command")
	old_view.free()
	FileAccess.open(path, FileAccess.WRITE).store_string(before_special)

	_expect(DirAccess.make_dir_absolute(path + ".tmp") == OK, "The test can interrupt the special attack write")
	special.pressed.emit()
	_expect(FileAccess.get_file_as_string(path) == before_special and not special.disabled, "An interrupted write preserves the turn and special attack")
	_expect(DirAccess.remove_absolute(path + ".tmp") == OK, "The special attack can be retried")
	special.pressed.emit()
	var struck := campaign.load_checkpoint()
	_expect(struck["encounter"]["units"][Encounter.OPPONENT]["hp"] == 3 and not struck["encounter"]["units"]["hero"]["special_ready"] and struck["encounter"]["active_unit"] == "companion", "The attack applies Special Power minus Resistance and passes the turn")
	var events := view.find_child("ArchiveEvents", true, false) as Label
	_expect(events.text.contains("special attack for 3"), "The combat log identifies the special attack and its damage")
	view.free()
	var after_special := FileAccess.get_file_as_string(path)
	var version_five: Dictionary = JSON.parse_string(after_special)
	version_five["conflict"]["rules_version"] = Encounter.SPECIAL_RULES_VERSION
	_write_test_save(path, version_five)
	_expect(campaign.load_checkpoint()["encounter"] == _without_hit_chances(struck["encounter"]), "Version five saves keep their recorded special attack outcome")
	FileAccess.open(path, FileAccess.WRITE).store_string(after_special)
	view = _resume_campaign(progression, path)
	_expect(campaign.load_checkpoint() == struck, "Resume reconstructs special damage, charge, and the next actor")
	_button(view, "ArchiveGuard").pressed.emit()
	var next_turn := campaign.load_checkpoint()
	_expect(next_turn["encounter"]["active_unit"] == "hero" and _button(view, "ArchiveSpecialAttack").disabled, "The spent attack stays unavailable on the next turn")
	_expect(campaign.combat_command("hero", Encounter.SPECIAL_ATTACK).get("errors", []).has("archive_command_illegal"), "A spent attack command cannot be applied again")
	var strike := _button(view, "ArchiveStrike")
	_expect(strike.text.contains("90% to hit") and not strike.disabled, "A potentially finishing strike still shows its hit chance")
	strike.pressed.emit()
	var missed := campaign.load_checkpoint()
	events = view.find_child("ArchiveEvents", true, false) as Label
	_expect(missed["encounter"]["units"][Encounter.OPPONENT]["hp"] == 3 and missed["progression"]["xp_per_member"] == 0 and events.text.contains("missed"), "A missed finishing strike is explained and cannot grant campaign rewards")
	view.free()
	view = _resume_campaign(progression, path)
	_expect(campaign.load_checkpoint() == missed, "Resume replays the miss and its turn transition")
	_button(view, "ArchiveGuard").pressed.emit()
	_button(view, "ArchiveStrike").pressed.emit()
	_expect(campaign.load_checkpoint()["progression"]["xp_per_member"] == 180, "The next roll can win the First Oath and award XP")
	view.free()
	DirAccess.remove_absolute(path)
	progression.free()

func _without_hit_chances(snapshot: Dictionary) -> Dictionary:
	var legacy := snapshot.duplicate(true)
	legacy.erase("guard_interception")
	# These legacy comparisons use the campaign's Warrior hero.
	legacy["units"]["hero"]["guard_bonus"] -= Encounter.WARRIOR_GUARD_BONUS
	if legacy.get("action_budget", {}).get("move_cost", 0) > 0:
		legacy["moves"] = []
	legacy.erase("action_budget")
	legacy.erase("strike_hit_chance")
	if legacy.has("special_attack"):
		legacy["special_attack"].erase("hit_chance")
	for unit in legacy["units"].values():
		unit.erase("accuracy")
		unit.erase("evasion")
		unit.erase("action_capacity")
	return legacy

func _legacy_combat_snapshot(snapshot: Dictionary) -> Dictionary:
	var legacy := _without_hit_chances(snapshot)
	legacy.erase("special_attack")
	for unit in legacy["units"].values():
		for field in ["special_power", "resistance", "special_ready"]:
			unit.erase(field)
	return legacy

func _test_campaign_opening_controls() -> void:
	var progression := ProgressionView.new()
	progression._ready()
	var path := "user://campaign-controls-test-%s-%s.json" % [OS.get_process_id(), Time.get_ticks_usec()]
	var view_script := preload("res://src/runtime/CampaignOpeningView.gd")
	var view := view_script.new()
	view.configure(progression, path)
	root.add_child(view)
	var name_input := view.find_child("CampaignCharacterName", true, false) as LineEdit
	var species := view.find_child("CampaignSpecies", true, false) as OptionButton
	var character_class := view.find_child("CampaignClass", true, false) as OptionButton
	var confirm := view.find_child("CampaignContinue", true, false) as Button
	var heading := view.find_child("CampaignHeading", true, false) as Label
	_expect(heading.text == "Halls of The Creator" and confirm.disabled, "A fresh campaign opens in the Halls and requires a name")
	_select_option(species, "anunnaki")
	_select_option(character_class, "warrior")
	name_input.text = "Iri"
	name_input.text_changed.emit(name_input.text)
	_expect(not confirm.disabled, "Valid main character enables confirmation")
	confirm.pressed.emit()
	_expect(heading.text == "Choose a companion" and not FileAccess.file_exists(path), "Confirming the main character opens party formation")
	_select_option(species, "human_terran")
	_select_option(character_class, "engineer")
	name_input.text = "Tess"
	name_input.text_changed.emit(name_input.text)
	confirm.pressed.emit()
	_expect(heading.text == "Ekur-Nibiru" and FileAccess.file_exists(path), "Beginning the journey saves the party and opens its starting area")
	var mentor_tile := view.find_child("CampaignTile1_2", true, false) as Button
	var blocked_tile := view.find_child("CampaignTile2_2", true, false) as Button
	var mentor := view.find_child("CampaignMentor", true, false) as Button
	var briefing := view.find_child("CampaignMentorBriefing", true, false) as Label
	var vest := view.find_child("CampaignPracticeVest", true, false) as OptionButton
	_expect(not vest.visible, "The practice vest is issued by the mentor")
	_expect(mentor.disabled and not mentor_tile.disabled, "The party must walk to the mentor before speaking")
	var distant_tile := view.find_child("CampaignTile5_0", true, false) as Button
	_expect(mentor_tile.focus_mode == Control.FOCUS_ALL, "A reachable mentor tile is keyboard focusable")
	_expect(distant_tile.disabled and distant_tile.focus_mode == Control.FOCUS_NONE, "A non-adjacent tile does not get keyboard focus")
	mentor_tile.pressed.emit()
	_expect(not mentor.disabled and blocked_tile.disabled, "Origin movement reaches the mentor and cannot enter blocked cells")
	_expect(blocked_tile.focus_mode == Control.FOCUS_NONE, "An adjacent blocked tile does not get keyboard focus")
	_expect(mentor_tile.focus_mode == Control.FOCUS_NONE, "The occupied tile no longer gets keyboard focus after walking")
	mentor.pressed.emit()
	_expect(briefing.visible and briefing.text.contains("archive seals"), "Speaking to the mentor reveals the Ekur-Nibiru briefing")
	_expect(vest.visible and vest.item_count == 3 and vest.selected == 0, "The issued vest starts in the pack and can be assigned to either party member")
	vest.select(1)
	vest.item_selected.emit(1)
	var mark_route := view.find_child("CampaignMarkReturn", true, false) as Button
	_expect(mark_route.disabled, "The party must reach the return anchor to mark it")
	for step in ["CampaignTile0_2", "CampaignTile0_3", "CampaignTile0_4"]:
		var tile := view.find_child(step, true, false) as Button
		_expect(not tile.disabled, "The route back contains walkable adjacent steps")
		tile.pressed.emit()
	_expect(not mark_route.disabled, "The mentor briefing and return position unlock the route marker")
	mark_route.pressed.emit()
	_expect(briefing.text.contains("return anchor is marked"), "Marking the return path updates the briefing")
	view.free()
	var resumed := view_script.new()
	resumed.configure(progression, path)
	root.add_child(resumed)
	var resume_button := resumed.find_child("CampaignContinue", true, false) as Button
	_expect(resume_button.text == "Resume campaign", "A previously committed party offers resume")
	resume_button.pressed.emit()
	var resumed_heading := resumed.find_child("CampaignHeading", true, false) as Label
	_expect(resumed_heading.text == "Ekur-Nibiru", "Resume returns to the first origin")
	var resumed_return_tile := resumed.find_child("CampaignTile0_4", true, false) as Button
	var resumed_briefing := resumed.find_child("CampaignMentorBriefing", true, false) as Label
	_expect(_party_marked(resumed_return_tile) and resumed_briefing.text.contains("return anchor is marked"), "Resume restores the party position and marked route")
	_expect((resumed.find_child("CampaignPracticeVest", true, false) as OptionButton).selected == 1, "Resume restores the equipped vest")
	var engage := resumed.find_child("CampaignEngageArchive", true, false) as Button
	_expect(engage.visible and engage.disabled, "Marking the route opens the encounter at the conflict edge")
	var route := ROUTE.duplicate()
	_walk_campaign_tiles(resumed, route)
	_expect(not engage.disabled, "Walking to the conflict edge enables the authored encounter")
	engage.pressed.emit()
	_expect(resumed_heading.text == "The Archive Gate", "The encounter opens a tactical board from the origin map")
	var hero_move := resumed.find_child("ArchiveTile2_1", true, false) as Button
	var crate := resumed.find_child("ArchiveTile2_2", true, false) as Button
	var ally := resumed.find_child("ArchiveTile0_2", true, false) as Button
	_expect(not hero_move.disabled and crate.disabled and ally.disabled, "Movement shows reachable cells and excludes cover and occupied cells")
	_expect(hero_move.focus_mode == Control.FOCUS_ALL, "A reachable tactical tile receives keyboard focus")
	_expect(crate.focus_mode == Control.FOCUS_NONE and ally.focus_mode == Control.FOCUS_NONE, "Blocked and occupied tactical tiles are not keyboard stops")
	hero_move.pressed.emit()
	var campaign := preload("res://src/runtime/LocalCampaignOpening.gd").new(progression, path)
	var moving := campaign.load_checkpoint()
	_expect(hero_move.disabled and hero_move.focus_mode == Control.FOCUS_NONE, "The destination stops taking focus after the move occupies it")
	var hero_stats: Dictionary = moving["conflict"]["party_stats"]["hero"]
	var ally_stats: Dictionary = moving["conflict"]["party_stats"]["companion"]
	var hero: Dictionary = moving["encounter"]["units"]["hero"]
	var ally_unit: Dictionary = moving["encounter"]["units"]["companion"]
	_expect(hero_stats != ally_stats and hero["max_hp"] > ally_unit["max_hp"] and hero["attack"] > ally_unit["attack"], "Selected warrior and engineer builds produce different live combat stats")
	_expect(moving["encounter"]["units"]["hero"]["x"] == 2 and moving["encounter"]["action_budget"]["move_cost"] == 1, "A move persists immediately and uses the hero’s free move for the turn")
	_expect(not campaign.move_to(Vector2i(5, 3)).get("ok", true), "The party cannot leave the map while combat is active")
	_expect(not campaign.assign_practice_vest("companion").get("ok", true) and hero["defense"] == hero_stats["defense"] + 1, "Combat uses the equipped vest and locks the starting loadout")
	_expect(not campaign.combat_command("companion", "guard").get("ok", true), "A companion command cannot skip the active character")
	_expect(not campaign.combat_command("hero", "finish").get("ok", true), "The agent cannot be disarmed before they are weakened")
	_expect(campaign.load_checkpoint()["encounter"] == moving["encounter"], "Rejected actions leave the checkpoint intact")
	_check_legacy_archive_combat(campaign, path)
	resumed.free()

	var combat_resume := view_script.new()
	combat_resume.configure(progression, path)
	root.add_child(combat_resume)
	(combat_resume.find_child("CampaignContinue", true, false) as Button).pressed.emit()
	var occupied := combat_resume.find_child("ArchiveTile2_1", true, false) as Button
	var turn := combat_resume.find_child("ArchiveTurn", true, false) as Label
	var strike := combat_resume.find_child("ArchiveStrike", true, false) as Button
	var guard := combat_resume.find_child("ArchiveGuard", true, false) as Button
	_expect(occupied.text == "1" and occupied.disabled and turn.text.begins_with("Iri") and not strike.disabled, "Resume restores movement, turn, and the legal attack")
	guard.pressed.emit()
	_expect(turn.text.begins_with("Tess"), "Guard passes control to the companion")
	guard.pressed.emit()
	var guarded := campaign.load_checkpoint()
	_expect(guarded["encounter"]["units"]["hero"]["hp"] == hero["max_hp"] - 1, "Guarding reduces the damage from the agent's automatic turn")
	_expect(guarded["progression"]["xp_per_member"] == 0, "In-progress combat awards no XP")
	strike.pressed.emit()
	_end_retained_turn(combat_resume, campaign, "hero")
	guard.pressed.emit()
	_expect(campaign.load_checkpoint()["encounter"]["units"]["hero"]["hp"] == hero["max_hp"] - 1 - maxi(1, 4 - hero["defense"]), "The practice vest reduces the agent's unguarded damage after resume")
	_expect(strike.text.begins_with("Disarm the agent") and not strike.disabled, "The second strike presents the authored nonlethal finish")
	_expect(not campaign.combat_command("hero", "strike").get("ok", true), "The opening does not permit a lethal finishing command")
	_expect(DirAccess.make_dir_absolute(path + ".tmp") == OK, "The test can make the temporary checkpoint path unwritable")
	strike.pressed.emit()
	var uncommitted := campaign.load_checkpoint()
	_expect(uncommitted["encounter"]["status"] == "active" and uncommitted["progression"]["xp_per_member"] == 0, "An unsaved finishing action preserves the fight and awards no XP")
	_expect(DirAccess.remove_absolute(path + ".tmp") == OK, "The checkpoint path is writable again")
	strike.pressed.emit()
	_fight_toward_opponent(combat_resume, campaign)
	var victory := campaign.load_checkpoint()
	_expect(victory["encounter"]["status"] == "won" and victory["progression"]["xp_per_member"] == 180, "Nonlethal victory saves the reward with the combat outcome")
	_expect(victory["progression"]["level"] == 1 and victory["progression"]["next_level_xp"] == 400 and not victory["official_rewards_allowed"], "Victory uses the existing XP curve and the private reward policy")
	_expect(not campaign.enter_archive_conflict().get("ok", true) and not campaign.combat_command("hero", "finish").get("ok", true), "The encounter and final command cannot award a second reward")
	_expect(not campaign.confirm_archive_return().get("ok", true), "The party must walk back to close the oath")
	combat_resume.free()

	var victory_resume := view_script.new()
	victory_resume.configure(progression, path)
	root.add_child(victory_resume)
	(victory_resume.find_child("CampaignContinue", true, false) as Button).pressed.emit()
	var victory_briefing := victory_resume.find_child("CampaignMentorBriefing", true, false) as Label
	var confirm_return := victory_resume.find_child("CampaignMarkReturn", true, false) as Button
	_expect(victory_briefing.text.contains("180 XP") and confirm_return.disabled, "Resuming a victory restores the earned XP and unfinished return")
	var victory_vest := victory_resume.find_child("CampaignPracticeVest", true, false) as OptionButton
	victory_vest.select(2)
	victory_vest.item_selected.emit(2)
	var reassigned := campaign.load_checkpoint()
	_expect(reassigned["vest_wearer"] == "companion" and reassigned["encounter"] == victory["encounter"], "Reassigning the vest after battle does not change the replayed result")
	route.pop_back()
	route.reverse()
	route.append(Vector2i(0, 4))
	_walk_campaign_tiles(victory_resume, route)
	_expect(not confirm_return.disabled, "The return objective is available at the anchor after battle")
	confirm_return.pressed.emit()
	_expect(victory_briefing.text.contains("The court is safe") and confirm_return.disabled, "Closing the oath saves the debrief once")
	victory_resume.free()

	var completed := view_script.new()
	completed.configure(progression, path)
	root.add_child(completed)
	(completed.find_child("CampaignContinue", true, false) as Button).pressed.emit()
	var completed_briefing := completed.find_child("CampaignMentorBriefing", true, false) as Label
	_expect(completed_briefing.text.contains("The court is safe") and completed_briefing.text.contains("180 XP"), "A fresh client restores the completed journal and XP")
	_expect((completed.find_child("CampaignPracticeVest", true, false) as OptionButton).selected == 2, "A fresh client restores the reassigned equipment")
	_expect(campaign.confirm_archive_return()["progression"] == victory["progression"], "Repeating the debrief preserves progression")
	await _test_warden_checkpoint(completed, progression, campaign, path)
	DirAccess.remove_absolute(path)
	progression.free()

func _test_warden_checkpoint(view: Control, progression: ProgressionView, campaign: Campaign, path: String) -> void:
	var warden := _button(view, "CampaignWarden")
	var trial := _button(view, "CampaignWardenTrial")
	var stair := _button(view, "CampaignCanalStair")
	_expect(warden.visible and warden.disabled and not trial.visible and stair.disabled, "Closing the oath introduces the Warden and leaves the stair locked")
	_walk_campaign_tiles(view, ROUTE)
	_expect(not warden.disabled and not campaign.begin_warden_trial().get("ok", true), "The Warden briefs the party before admitting the trial")
	warden.pressed.emit()
	_walk_campaign_tiles(view, [Vector2i(5, 1), Vector2i(5, 0)])
	_expect(stair.disabled and campaign.use_canal_stair().get("errors", []).has("warden_permit_required"), "The Canal Rings stair rejects entry without the permit")
	_walk_campaign_tiles(view, [Vector2i(5, 1)])
	_expect(trial.visible and not trial.disabled, "The briefing opens the practice court")
	trial.pressed.emit()
	var started := campaign.load_checkpoint()
	_expect(started["encounter"]["id"] == Encounter.TRIAL_ID and started["encounter"]["opponent"] == Encounter.TRIAL_OPPONENT, "The trial targets a Ledger construct while the Warden remains a quest NPC")
	_expect(started["encounter"]["units"]["companion"]["defense"] == started["warden"]["trial"]["party_stats"]["companion"]["defense"] + 1, "The trial uses the current equipment and selected build")
	var guard := _button(view, "ArchiveGuard")
	var lost := started
	for _turn in range(48):
		if lost["encounter"]["status"] != "active":
			break
		guard.pressed.emit()
		lost = campaign.load_checkpoint()
	_expect(lost["encounter"]["status"] == "defeated" and lost["travel"]["cell"] == {"x": 5, "y": 2} and lost["progression"]["xp_per_member"] == 180, "Defeat returns the party to the Warden and preserves only First Oath XP")
	_walk_campaign_tiles(view, [Vector2i(5, 1)])
	_expect(trial.text == "Retry the checkpoint trial" and not trial.disabled, "The Warden offers a retry after defeat")
	trial.pressed.emit()
	var move_east := _button(view, "ArchiveTile2_1")
	_expect(not move_east.disabled and _button(view, "ArchiveTile3_1").disabled, "Movement extends from the selected stats and excludes the trial's different cover")
	move_east.pressed.emit()
	var before_resume := campaign.load_checkpoint()
	view.free()

	var resumed := _resume_campaign(progression, path)
	var resumed_heading := resumed.find_child("CampaignHeading", true, false) as Label
	var resumed_roster := resumed.find_child("ArchiveRoster", true, false) as Label
	_expect(resumed_heading.text == "Warden Checkpoint Trial" and resumed_roster.text.contains("Ledger Warden"), "Resume mounts the Warden trial instead of the tutorial board")
	_expect(campaign.load_checkpoint()["encounter"] == before_resume["encounter"], "Resume preserves the trial position, build, and turn")
	guard = _button(resumed, "ArchiveGuard")
	guard.pressed.emit()
	guard.pressed.emit()
	var flank := _button(resumed, "ArchiveTile3_0")
	_expect(not flank.disabled, "The party can flank the cover after the construct advances")
	flank.pressed.emit()
	var strike := _button(resumed, "ArchiveStrike")
	_expect(not strike.disabled and strike.text.begins_with("Strike"), "The warrior can strike the construct from the flank")
	strike.pressed.emit()
	_end_retained_turn(resumed, campaign, "hero")
	guard.pressed.emit()
	_expect(strike.text.begins_with("Disable the Ledger Warden") and not strike.disabled, "A weakened construct can be disabled")
	strike.pressed.emit()
	_fight_toward_opponent(resumed, campaign)
	var victory := campaign.load_checkpoint()
	_expect(victory["encounter"]["status"] == "won" and not victory["warden"]["trial"]["returned"] and victory["progression"]["xp_per_member"] == 180, "Winning saves the trial and keeps the permit and quest XP pending")
	_expect(not campaign.speak_to_warden().get("ok", true), "Turning in the quest requires walking back to the Warden")
	resumed.free()

	var turn_in := _resume_campaign(progression, path)
	stair = _button(turn_in, "CampaignCanalStair")
	_expect(stair.disabled, "Reloading the won trial leaves the stair locked until turn-in")
	_walk_campaign_tiles(turn_in, [Vector2i(5, 2)])
	warden = _button(turn_in, "CampaignWarden")
	_expect(not warden.disabled and warden.text.contains("receive the permit"), "The Warden can confirm the completed trial")
	_expect(DirAccess.make_dir_absolute(path + ".tmp") == OK, "The test can interrupt the permit save")
	warden.pressed.emit()
	var uncommitted := campaign.load_checkpoint()
	_expect(not uncommitted["warden"]["trial"]["returned"] and uncommitted["progression"]["xp_per_member"] == 180, "An interrupted turn-in saves neither the permit nor the quest XP")
	_expect(DirAccess.remove_absolute(path + ".tmp") == OK, "The quest checkpoint path is writable again")
	warden.pressed.emit()
	var permitted := campaign.load_checkpoint()
	_expect(permitted["warden"]["trial"]["returned"] and permitted["progression"]["xp_per_member"] == 400 and permitted["progression"]["level"] == 2, "The Warden issues the permit and records one 220 XP quest award")
	_expect(not permitted["official_rewards_allowed"] and campaign.speak_to_warden()["progression"] == permitted["progression"], "Repeating the debrief cannot duplicate the local reward")
	_walk_campaign_tiles(turn_in, [Vector2i(5, 1)])
	_expect(campaign.begin_warden_trial().get("errors", []).has("warden_trial_already_won"), "The cleared trial cannot be started for another award")
	_walk_campaign_tiles(turn_in, [Vector2i(5, 0)])
	_expect(not stair.disabled, "The permit unlocks the stair at its map anchor")
	stair.pressed.emit()
	_expect((turn_in.find_child("CampaignHeading", true, false) as Label).text == "Canal Rings", "The permit opens a playable Canal Rings entrance")
	_walk_campaign_tiles(turn_in, [Vector2i(1, 2), Vector2i(2, 2)])
	turn_in.free()

	var canal := _resume_campaign(progression, path)
	var canal_state := campaign.load_checkpoint()
	_expect(canal_state["zone"] == Campaign.CANAL_ZONE and canal_state["travel"]["cell"] == {"x": 2, "y": 2} and canal_state["progression"] == permitted["progression"], "A fresh client restores the entered district, permit, position, and level")
	_expect(_party_marked(_button(canal, "CampaignTile2_2")) and _button(canal, "CampaignTile3_2").text == "B", "The Canal Rings map restores the party at the bridge approach")
	_test_level_up_spending(progression, path)
	_test_party_inventory(progression, path)
	_test_crafting(progression, path)
	_test_trader_craft_credit(progression, path)
	_test_canal_shop(progression, path)
	_test_defense_training(progression, path)
	_test_secure_storage(progression, path)
	_test_rest_with_secure_storage(progression, path)
	_test_training_receipt_integrity(progression, path)
	_test_paid_rest(progression, path)
	_test_rest_retry_integrity(progression, path)
	_test_shop_no_arbitrage(progression, path)
	await _test_canal_bridge(canal, progression, campaign, path)

func _test_level_up_spending(progression: ProgressionView, path: String) -> void:
	var test_path := path + ".level-up"
	var snapshot: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(path))
	snapshot.erase("level_allocations")
	_use_legacy_vest(snapshot)
	_write_test_save(test_path, snapshot)

	var campaign := Campaign.new(progression, test_path)
	var legacy := campaign.load_checkpoint()
	_expect(legacy.get("ok", false) and legacy["progression"]["level"] == 2, "A pre-level-up checkpoint retains its earned level")
	_expect(Campaign.level_points_available(legacy, "hero") == 1 and Campaign.level_points_available(legacy, "companion") == 1, "The Warden milestone retroactively grants one independent point to each member")
	_expect(campaign.spend_level_point("other", "health").get("errors", []).has("campaign_level_stat_choice_invalid") and campaign.spend_level_point("hero", "unknown").get("errors", []).has("campaign_level_stat_choice_invalid"), "Only party members and opening combat stats can spend level points")
	var hero_stats := campaign.party_member_stats(legacy, "hero")
	var companion_stats := campaign.party_member_stats(legacy, "companion")
	var view := _resume_campaign(progression, test_path)
	var panel := _button(view, "CampaignPartyStats")
	_expect(panel.visible and panel.text.contains("2 points available"), "The resume screen offers both members' earned points")
	panel.button_pressed = true
	var accuracy := _button(view, "LevelUp_accuracy_spend")
	_expect(accuracy.visible and not accuracy.disabled, "The party stats panel offers Accuracy to a member with a point")
	_expect(DirAccess.make_dir_absolute(test_path + ".tmp") == OK, "The test can interrupt the level-up save")
	accuracy.pressed.emit()
	_expect(view.find_child("LevelUpError", true, false).visible and campaign.load_checkpoint() == legacy, "An interrupted stat save preserves the saved stats and point balance")
	_expect(DirAccess.remove_absolute(test_path + ".tmp") == OK, "The level-up checkpoint is writable again")
	accuracy.pressed.emit()

	var trained := campaign.load_checkpoint()
	var hero_after := campaign.party_member_stats(trained, "hero")
	_expect(hero_after["accuracy"] == hero_stats["accuracy"] + 1 and campaign.party_member_stats(trained, "companion") == companion_stats, "Spending increases only the chosen member's stat")
	_expect(trained["encounter"] == legacy["encounter"] and trained["progression"] == legacy["progression"], "Training preserves the earlier fight and its one-time rewards")
	_expect(accuracy.disabled and campaign.spend_level_point("hero", "defense").get("errors", []).has("campaign_level_points_unavailable"), "The exhausted budget rejects a second spend")
	view.free()

	view = _resume_campaign(progression, test_path)
	_button(view, "CampaignPartyStats").button_pressed = true
	var remaining := view.find_child("LevelUpRemaining", true, false) as Label
	var accuracy_value := view.find_child("LevelUp_accuracy_value", true, false) as Label
	_expect(remaining.text.begins_with("0 ") and int(accuracy_value.text) == hero_after["accuracy"], "Reload restores the upgraded Accuracy and exhausted budget")
	var members := view.find_child("LevelUpMember", true, false) as OptionButton
	_select_option(members, "companion")
	_expect(remaining.text.begins_with("1 ") and int(accuracy_value.text) == companion_stats["accuracy"], "The companion retains a separate point after reloading")

	var before_fight: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(test_path))
	var overspent := before_fight.duplicate(true)
	overspent["level_allocations"]["hero"]["accuracy"] = 2
	overspent["progression"] = {"level": 3, "xp_per_member": 900}
	_write_test_save(test_path, overspent)
	_expect(campaign.load_checkpoint().get("errors", []).has("campaign_level_allocations_invalid"), "Checkpoint XP fields cannot make an unearned level point valid")
	_write_test_save(test_path, before_fight)

	_button(view, "CampaignBridgeAudit").pressed.emit()
	_button(view, "CampaignTile3_2").pressed.emit()
	var battle := campaign.load_checkpoint()
	_expect(battle["encounter"]["units"]["hero"]["accuracy"] == hero_after["accuracy"] and battle["encounter"]["units"]["companion"]["accuracy"] == companion_stats["accuracy"], "A new encounter uses the committed level-up stats")
	_expect(not _button(view, "CampaignPartyStats").is_visible_in_tree() and campaign.spend_level_point("companion", "health").get("errors", []).has("campaign_encounter_active"), "Even an available point cannot be spent after combat starts")
	_button(view, "ArchiveGuard").pressed.emit()
	var replayed := Campaign.new(progression, test_path).load_checkpoint()
	view.free()
	view = _resume_campaign(progression, test_path)
	_expect(replayed["encounter"] != battle["encounter"] and replayed["canal"]["ambush"]["commands"].size() == 1 and _button(view, "ArchiveGuard").visible, "Mid-fight reload replays the turn with its locked allocation")
	var fight_save: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(test_path))
	var old_fight := fight_save.duplicate(true)
	_use_legacy_vest(old_fight)
	old_fight["canal"]["ambush"]["rules_version"] = Encounter.LEVEL_RULES_VERSION
	_use_legacy_vest(old_fight["canal"]["ambush"])
	_write_test_save(test_path, old_fight)
	_expect(campaign.load_checkpoint()["encounter"] == _legacy_combat_snapshot(replayed["encounter"]), "A version three active fight keeps its trained stats and locked vest")
	var changed_stats := fight_save.duplicate(true)
	changed_stats["level_allocations"]["companion"]["health"] = 1
	_write_test_save(test_path, changed_stats)
	_expect(campaign.load_checkpoint().get("errors", []).has("canal_checkpoint_invalid"), "An active checkpoint rejects a different current allocation even within the budget")
	_write_test_save(test_path, fight_save)

	var resolved := replayed
	for _turn in range(48):
		if resolved["encounter"]["status"] != "active":
			break
		resolved = campaign.combat_command(resolved["encounter"]["active_unit"], "guard")
	var later := campaign.spend_level_point("companion", "evasion")
	_expect(resolved["encounter"]["status"] in ["defeated", "withdrawn"] and later.get("ok", false), "The companion can spend its saved point on Evasion once combat ends")
	_expect(campaign.party_member_stats(campaign.load_checkpoint(), "companion")["evasion"] == companion_stats["evasion"] + 1, "The new Evasion persists after resume")
	_expect(campaign.load_checkpoint()["encounter"] == resolved["encounter"], "Spending after combat does not rewrite a completed upgraded battle")
	view.free()

	_write_test_save(test_path, before_fight)
	view = _resume_campaign(progression, test_path)
	_button(view, "CampaignPartyStats").button_pressed = true
	_select_option(view.find_child("LevelUpMember", true, false) as OptionButton, "companion")
	_button(view, "LevelUp_action_capacity_spend").pressed.emit()
	var upgraded := campaign.load_checkpoint()
	_expect(upgraded["level_allocations"]["companion"].get("action_capacity") == 1 and upgraded["encounter"] == legacy["encounter"], "A level-up point buys one more action point without altering earlier fights")
	_button(view, "CampaignBridgeAudit").pressed.emit()
	_button(view, "CampaignTile3_2").pressed.emit()
	var new_battle: Dictionary = campaign.load_checkpoint()["encounter"]
	_expect(new_battle["units"]["companion"]["action_capacity"] == companion_stats["action_capacity"] + 1, "The new battle uses the additional action point from level-up")
	view.free()
	DirAccess.remove_absolute(test_path)

func _test_party_inventory(progression: ProgressionView, path: String) -> void:
	var test_path := path + ".inventory"
	var snapshot: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(path))
	_use_legacy_vest(snapshot)
	_write_test_save(test_path, snapshot)
	var campaign := Campaign.new(progression, test_path)
	var migrated := campaign.load_checkpoint()
	_expect(migrated["equipment"] == {Equipment.PRACTICE_VEST: "companion"}, "An older save restores the equipped vest to its wearer")
	_expect(Campaign.owned_equipment(migrated) == [Equipment.PRACTICE_VEST, Equipment.WARDEN_BUCKLER], "Completed mentor and permit milestones each issue one item")
	_expect(campaign.equip_item(Equipment.CANAL_WORK_COAT, "hero").get("errors", []).has("campaign_equipment_unowned"), "The work coat cannot be equipped before its audit")
	_expect(campaign.equip_item("item_celestial_engine_shard", "hero").get("errors", []).has("campaign_equipment_unowned") and not migrated["official_rewards_allowed"], "The private pack cannot grant settlement loot")
	var unearned := snapshot.duplicate(true)
	unearned.erase("vest_wearer")
	unearned["equipment"] = {Equipment.CANAL_WORK_COAT: "hero"}
	_write_test_save(test_path, unearned)
	_expect(campaign.load_checkpoint().get("errors", []).has("campaign_loadout_invalid"), "An unearned equipped item is rejected on reload")
	_write_test_save(test_path, snapshot)

	var overlay := migrated.duplicate(true)
	overlay["companion"]["species_id"] = "starseed"
	overlay["companion"]["origin_selection"] = {"physical_species_id": "human_terran"}
	_expect(campaign.equipment_fits(overlay, Equipment.WARDEN_BUCKLER, "companion"), "A Starseed can use equipment allowed by its Human body")
	overlay["companion"]["origin_selection"]["physical_species_id"] = "grey_alien"
	_expect(not campaign.equipment_fits(overlay, Equipment.WARDEN_BUCKLER, "companion"), "The same Starseed inherits its Grey body's equipment restriction")

	var view := _resume_campaign(progression, test_path)
	var buckler := view.find_child("CampaignEquipment_warden_buckler", true, false) as OptionButton
	var coat := view.find_child("CampaignEquipment_canal_work_coat", true, false) as OptionButton
	var vest := view.find_child("CampaignPracticeVest", true, false) as OptionButton
	_expect(buckler.visible and not coat.visible and buckler.is_item_disabled(1) and not buckler.is_item_disabled(2), "The pack shows earned gear and disables the incompatible wearer")
	_expect(campaign.equip_item(Equipment.WARDEN_BUCKLER, "hero").get("errors", []).has("campaign_equipment_incompatible"), "The model also rejects an incompatible wearer")
	_select_option(buckler, "companion")
	var equipped := campaign.load_checkpoint()
	_expect(equipped["equipment"] == {Equipment.PRACTICE_VEST: "companion", Equipment.WARDEN_BUCKLER: "companion"}, "Body and secondary gear can be equipped together")

	_button(view, "CampaignBridgeAudit").pressed.emit()
	var audited := campaign.load_checkpoint()
	_expect(coat.visible and coat.selected == 0 and Campaign.owned_equipment(audited).size() == 3, "The first bridge audit puts one work coat in the pack")
	_expect(Campaign.owned_equipment(campaign.present_bridge_permit()) == Campaign.owned_equipment(audited), "Repeating the audit does not duplicate the grant")
	_expect(DirAccess.make_dir_absolute(test_path + ".tmp") == OK, "The test can interrupt the equipment swap")
	_select_option(coat, "companion")
	_expect(campaign.load_checkpoint()["equipment"] == equipped["equipment"] and coat.selected == 0, "A failed equipment save leaves both original slots intact")
	_expect(DirAccess.remove_absolute(test_path + ".tmp") == OK, "The loadout checkpoint is writable again")
	_select_option(coat, "companion")
	var replaced := campaign.load_checkpoint()
	_expect(replaced["equipment"] == {Equipment.WARDEN_BUCKLER: "companion", Equipment.CANAL_WORK_COAT: "companion"} and vest.selected == 0, "Equipping the coat stows the vest and preserves the buckler")

	var valid_save: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(test_path))
	var duplicate_slot := valid_save.duplicate(true)
	duplicate_slot["equipment"][Equipment.PRACTICE_VEST] = "companion"
	_write_test_save(test_path, duplicate_slot)
	_expect(campaign.load_checkpoint().get("errors", []).has("campaign_loadout_invalid"), "A checkpoint cannot equip two items in one slot")
	_write_test_save(test_path, valid_save)
	_select_option(coat, "hero")
	_select_option(vest, "companion")
	_select_option(vest, "")
	var transferred := campaign.load_checkpoint()
	_expect(transferred["equipment"] == {Equipment.WARDEN_BUCKLER: "companion", Equipment.CANAL_WORK_COAT: "hero"} and Campaign.owned_equipment(transferred).has(Equipment.PRACTICE_VEST), "Transferring and stowing preserves all three unique items")
	view.free()

	view = _resume_campaign(progression, test_path)
	coat = view.find_child("CampaignEquipment_canal_work_coat", true, false) as OptionButton
	buckler = view.find_child("CampaignEquipment_warden_buckler", true, false) as OptionButton
	_expect(coat.selected == 1 and buckler.selected == 2, "Resume restores each equipped piece to its wearer")
	_expect(campaign.party_member_stats(transferred, "hero")["health"] == campaign.party_member_stats(migrated, "hero")["health"] + 2 and campaign.party_member_stats(transferred, "companion")["defense"] == campaign.party_member_stats(migrated, "companion")["defense"], "The stat view shows the coat bonus and the buckler replacing the stowed vest")
	_button(view, "CampaignTile3_2").pressed.emit()
	var battle := campaign.load_checkpoint()
	var stats: Dictionary = battle["canal"]["ambush"]["party_stats"]
	_expect(battle["encounter"]["units"]["hero"]["max_hp"] == stats["hero"]["health"] + 2 and battle["encounter"]["units"]["companion"]["defense"] == stats["companion"]["defense"] + 1, "The ambush uses the equipped coat and buckler bonuses")
	_expect(not coat.is_visible_in_tree() and campaign.equip_item(Equipment.CANAL_WORK_COAT, "").get("errors", []).has("campaign_encounter_active"), "The loadout is locked while combat is active")
	_button(view, "ArchiveGuard").pressed.emit()
	var guarded := campaign.load_checkpoint()
	var during_fight: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(test_path))
	var changed_gear := during_fight.duplicate(true)
	changed_gear["equipment"].erase(Equipment.WARDEN_BUCKLER)
	_write_test_save(test_path, changed_gear)
	_expect(campaign.load_checkpoint().get("errors", []).has("canal_checkpoint_invalid"), "An active battle rejects gear that differs from its starting loadout")
	_write_test_save(test_path, during_fight)
	var resumed := Campaign.new(progression, test_path).load_checkpoint()
	_expect(resumed["encounter"] == guarded["encounter"] and resumed["canal"]["ambush"]["equipment"] == transferred["equipment"], "Mid-combat resume replays the command with the locked equipment")
	var resolved := resumed
	for _turn in range(48):
		if resolved["encounter"]["status"] != "active":
			break
		resolved = campaign.combat_command(resolved["encounter"]["active_unit"], "guard")
	var stowed := campaign.equip_item(Equipment.CANAL_WORK_COAT, "")
	_expect(resolved["encounter"]["status"] in ["defeated", "withdrawn"] and stowed.get("ok", false) and Campaign.owned_equipment(stowed).has(Equipment.CANAL_WORK_COAT), "The coat remains in the private pack and can be stowed after defeat")
	_expect(campaign.load_checkpoint()["encounter"] == resolved["encounter"], "Changing the loadout leaves the completed attempt unchanged")
	view.free()
	DirAccess.remove_absolute(test_path)

func _test_crafting(progression: ProgressionView, path: String) -> void:
	var test_path := path + ".crafting"
	var snapshot: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(path))
	snapshot.erase("crafting")
	_write_test_save(test_path, snapshot)
	var campaign := Campaign.new(progression, test_path)
	var legacy := campaign.load_checkpoint()
	_expect(legacy["crafting"] == Crafting.INITIAL_PROGRESS and Campaign.material_counts(legacy) == {Crafting.CANVAS: 1, Crafting.CORD: 0}, "Older permit saves receive their canvas and start with an unused supply and recipe")
	_expect(campaign.craft_reinforced_vest().get("errors", []).has("bridge_workbench_unavailable"), "The bridge audit unlocks the workbench")
	_expect(campaign.collect_spare_canvas().get("errors", []).has("canvas_supply_out_of_reach"), "Spare canvas can only be taken at the canal stair")
	var view := _resume_campaign(progression, test_path)
	_button(view, "CampaignBridgeAudit").pressed.emit()
	var audited := campaign.load_checkpoint()
	var craft := _button(view, "CampaignCraftVest")
	_expect(craft.visible and craft.disabled and Campaign.material_counts(audited) == {Crafting.CANVAS: 1, Crafting.CORD: 2}, "The audit issues a stack of cord and makes the recipe visible")
	var short_save := FileAccess.get_file_as_string(test_path)
	_expect(campaign.craft_reinforced_vest().get("errors", []).has("crafting_materials_insufficient") and FileAccess.get_file_as_string(test_path) == short_save, "Insufficient materials leave the checkpoint untouched")
	_expect(Campaign.material_counts(campaign.present_bridge_permit()) == Campaign.material_counts(audited), "Repeating the audit does not duplicate cord")
	var unsupported_craft: Dictionary = JSON.parse_string(short_save)
	unsupported_craft["crafting"]["vest_crafted"] = true
	_write_test_save(test_path, unsupported_craft)
	_expect(campaign.load_checkpoint().get("errors", []).has("campaign_crafting_invalid"), "Reload rejects a crafting receipt without earned ingredients")
	FileAccess.open(test_path, FileAccess.WRITE).store_string(short_save)

	_walk_campaign_tiles(view, [Vector2i(1, 2), Campaign.CANAL_ENTRY])
	var collect := _button(view, "CampaignCollectCanvas")
	_expect(collect.visible, "The canal stair offers the spare canvas")
	collect.pressed.emit()
	var supplied := campaign.load_checkpoint()
	_expect(Campaign.material_counts(supplied) == {Crafting.CANVAS: 3, Crafting.CORD: 2} and not collect.visible, "Picking up spare canvas stacks with the permit grant")
	_expect(campaign.collect_spare_canvas() == supplied, "The supply rack cannot grant canvas twice")
	view.free()

	view = _resume_campaign(progression, test_path)
	collect = _button(view, "CampaignCollectCanvas")
	var materials := view.find_child("CampaignMaterialStacks", true, false) as Label
	_expect(not collect.visible and materials.text.contains("Canvas offcuts  3"), "Resume restores the canvas stack and claimed rack")
	_walk_campaign_tiles(view, [Vector2i(1, 2), Campaign.BRIDGE_AUDIT_CELL])
	craft = _button(view, "CampaignCraftVest")
	_expect(craft.visible and not craft.disabled, "The gathered stacks enable the workbench recipe")
	var before := FileAccess.get_file_as_string(test_path)
	_expect(DirAccess.make_dir_absolute(test_path + ".tmp") == OK, "The test can interrupt the crafting checkpoint")
	craft.pressed.emit()
	var interrupted := campaign.load_checkpoint()
	var feedback := view.find_child("CampaignCraftingFeedback", true, false) as Label
	_expect(feedback.visible and FileAccess.get_file_as_string(test_path) == before and Campaign.material_counts(interrupted) == Campaign.material_counts(supplied) and Equipment.REINFORCED_VEST not in Campaign.owned_equipment(interrupted), "A failed crafting write neither consumes ingredients nor grants the vest")
	_expect(DirAccess.remove_absolute(test_path + ".tmp") == OK, "The crafting checkpoint is writable again")
	craft.pressed.emit()
	var crafted := campaign.load_checkpoint()
	var vest := view.find_child("CampaignEquipment_reinforced_vest", true, false) as OptionButton
	_expect(vest.visible and not craft.visible and crafted["crafting"]["vest_crafted"] and Campaign.material_counts(crafted) == {Crafting.CANVAS: 1, Crafting.CORD: 1}, "One successful craft grants the vest and consumes exactly two canvas and one cord")
	var after := FileAccess.get_file_as_string(test_path)
	_expect(campaign.craft_reinforced_vest().get("errors", []).has("reinforced_vest_already_crafted") and FileAccess.get_file_as_string(test_path) == after, "Retrying the unique recipe leaves the vest and remaining stacks unchanged")
	view.free()

	view = _resume_campaign(progression, test_path)
	vest = view.find_child("CampaignEquipment_reinforced_vest", true, false) as OptionButton
	materials = view.find_child("CampaignMaterialStacks", true, false) as Label
	_expect(vest.visible and vest.selected == 0 and materials.text.contains("Canvas offcuts  1") and materials.text.contains("Binding cord  1"), "Reload shows the crafted vest in the pack and the remaining materials")
	_select_option(vest, "hero")
	_button(view, "CampaignTile3_2").pressed.emit()
	var fight := campaign.load_checkpoint()
	var ambush: Dictionary = fight["canal"]["ambush"]
	_expect(ambush["equipment"].get(Equipment.REINFORCED_VEST) == "hero" and fight["encounter"]["units"]["hero"]["defense"] == ambush["party_stats"]["hero"]["defense"] + 2, "The crafted vest can be equipped and affects the next tactical fight")
	_expect(campaign.craft_reinforced_vest().get("errors", []).has("campaign_encounter_active"), "Crafting stays locked during combat")
	_button(view, "ArchiveGuard").pressed.emit()
	var guarded := campaign.load_checkpoint()
	view.free()
	view = _resume_campaign(progression, test_path)
	var resumed := campaign.load_checkpoint()
	_expect(_button(view, "ArchiveGuard").visible and resumed["encounter"] == guarded["encounter"] and Campaign.material_counts(resumed) == {Crafting.CANVAS: 1, Crafting.CORD: 1}, "Mid-fight resume preserves the crafted loadout, command log, and remaining materials")
	view.free()
	DirAccess.remove_absolute(test_path)

func _test_trader_craft_credit(progression: ProgressionView, path: String) -> void:
	var test_path := path + ".trader-craft"
	var snapshot: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(path))
	snapshot["companion"]["class_id"] = "  TrAdEr_CrAfTsMaN  "
	snapshot["conflict"]["party_classes"]["companion"] = Crafting.TRADER_CLASS_ID
	snapshot["warden"]["trial"]["party_classes"]["companion"] = Crafting.TRADER_CLASS_ID
	snapshot["crafting"] = {"canvas_collected": false, "vest_crafted": false}
	_write_test_save(test_path, snapshot)
	var campaign := Campaign.new(progression, test_path)
	_expect(Campaign.has_trader_craftsman({"hero": {"class_id": "  TRADER_CRAFTSMAN "}, "companion": {"class_id": "scout"}}) and not Campaign.has_trader_craftsman({"hero": {"class_id": "trader_craftsman_extra"}, "companion": {"class_id": "scout"}}), "Trader eligibility recognizes canonical class IDs without matching other classes")
	var old := campaign.load_checkpoint()
	_expect(old.get("ok", false) and not old["crafting"]["trader_credit"] and Campaign.credit_balance(old) == 12, "An older Trader save migrates without a credit")
	var view := _resume_campaign(progression, test_path)
	_button(view, "CampaignBridgeAudit").pressed.emit()
	_walk_campaign_tiles(view, [Vector2i(1, 2), Campaign.CANAL_ENTRY])
	_button(view, "CampaignCollectCanvas").pressed.emit()
	_walk_campaign_tiles(view, [Vector2i(1, 2), Campaign.BRIDGE_AUDIT_CELL])
	var recipe := view.find_child("CampaignVestRecipe", true, false) as Label
	_expect(recipe.text.contains("recovers 1 credit"), "The workbench explains the Trader benefit")
	var before := FileAccess.get_file_as_string(test_path)
	var balance := Campaign.credit_balance(campaign.load_checkpoint())
	_expect(DirAccess.make_dir_absolute(test_path + ".tmp") == OK, "The Trader recipe write can be interrupted")
	_button(view, "CampaignCraftVest").pressed.emit()
	_expect(FileAccess.get_file_as_string(test_path) == before and Campaign.credit_balance(campaign.load_checkpoint()) == balance, "A failed recipe grants no Trader credit")
	_expect(DirAccess.remove_absolute(test_path + ".tmp") == OK, "The Trader recipe can be retried")
	_button(view, "CampaignCraftVest").pressed.emit()
	var crafted := campaign.load_checkpoint()
	_expect(crafted.get("ok", false) and crafted["crafting"]["trader_credit"] and Campaign.credit_balance(crafted) == balance + 1 and Equipment.REINFORCED_VEST in Campaign.owned_equipment(crafted), "Crafting grants exactly one credit and the vest together")
	var saved := FileAccess.get_file_as_string(test_path)
	_expect(campaign.craft_reinforced_vest().get("errors", []).has("reinforced_vest_already_crafted") and FileAccess.get_file_as_string(test_path) == saved, "Repeating the recipe cannot duplicate the credit")
	view.free()
	view = _resume_campaign(progression, test_path)
	_expect(campaign.load_checkpoint() == crafted, "Resume restores the Trader credit and recipe")
	view.free()
	var legacy: Dictionary = JSON.parse_string(saved)
	legacy["crafting"].erase("trader_credit")
	_write_test_save(test_path, legacy)
	var old_receipt := campaign.load_checkpoint()
	_expect(old_receipt.get("ok", false) and Campaign.credit_balance(old_receipt) == balance and not old_receipt["crafting"]["trader_credit"], "Older completed recipes do not receive a retroactive credit")
	_expect(campaign.craft_reinforced_vest().get("errors", []).has("reinforced_vest_already_crafted") and Campaign.credit_balance(campaign.load_checkpoint()) == balance, "An older completed mixed-case Trader recipe cannot be retried for a credit")
	legacy["crafting"]["trader_credit"] = false
	_write_test_save(test_path, legacy)
	var old_explicit := campaign.load_checkpoint()
	_expect(old_explicit.get("ok", false) and Campaign.credit_balance(old_explicit) == balance and not old_explicit["crafting"]["trader_credit"], "An explicitly uncredited older receipt remains uncredited")
	var invalid: Dictionary = JSON.parse_string(saved)
	invalid["companion"]["class_id"] = "engineer"
	invalid["conflict"]["party_classes"]["companion"] = "engineer"
	invalid["warden"]["trial"]["party_classes"]["companion"] = "engineer"
	_write_test_save(test_path, invalid)
	_expect(campaign.load_checkpoint().get("errors", []).has("campaign_crafting_invalid"), "A non-Trader receipt cannot claim the class credit")
	DirAccess.remove_absolute(test_path)

func _test_canal_shop(progression: ProgressionView, path: String) -> void:
	var test_path := path + ".shop"
	var snapshot: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(path))
	snapshot.erase("shop_trades")
	_write_test_save(test_path, snapshot)
	var campaign := Campaign.new(progression, test_path)
	var migrated := campaign.load_checkpoint()
	_expect(migrated["shop_trades"] == Shop.INITIAL_TRADES and Campaign.credit_balance(migrated) == 12, "An older save reconstructs the First Oath and permit credits and starts with untouched stock")
	_expect(campaign.trade_material("buy", Crafting.CANVAS).get("errors", []).has("campaign_shop_out_of_reach"), "The provisioner trades only at the canal stair")
	_expect(campaign.trade_material("buy", "item_celestial_engine_shard").get("errors", []).has("campaign_shop_offer_invalid"), "The local shop cannot grant settlement loot")

	var view := _resume_campaign(progression, test_path)
	_walk_campaign_tiles(view, [Vector2i(1, 2), Campaign.CANAL_ENTRY])
	var buy_canvas := _button(view, "CampaignShop_buy_canvas_offcuts")
	var buy_cord := _button(view, "CampaignShop_buy_binding_cord")
	var sell_canvas := _button(view, "CampaignShop_sell_canvas_offcuts")
	var sell_cord := _button(view, "CampaignShop_sell_binding_cord")
	var credits := view.find_child("CampaignCreditBalance", true, false) as Label
	var notice := view.find_child("CampaignShopNotice", true, false) as Label
	_expect(buy_canvas.is_visible_in_tree() and not buy_canvas.disabled and credits.text == "Credits  12" and sell_cord.disabled, "The stall shows earned credits and its available offers")
	_expect(campaign.trade_material("sell", Crafting.CORD).get("errors", []).has("campaign_shop_material_unavailable"), "Selling an absent material is rejected")

	var before_buy := FileAccess.get_file_as_string(test_path)
	_expect(DirAccess.make_dir_absolute(test_path + ".tmp") == OK, "The test can interrupt the buy checkpoint")
	buy_canvas.pressed.emit()
	_expect(notice.is_visible_in_tree() and FileAccess.get_file_as_string(test_path) == before_buy, "A failed purchase leaves the currency, merchant stock, and pack unchanged")
	_expect(DirAccess.remove_absolute(test_path + ".tmp") == OK, "The purchase checkpoint becomes writable")
	buy_canvas.pressed.emit()
	var bought := campaign.load_checkpoint()
	_expect(Campaign.credit_balance(bought) == 6 and Campaign.material_counts(bought)[Crafting.CANVAS] == 2 and Shop.stock(bought["shop_trades"], Crafting.CANVAS) == 1, "One buy atomically debits six credits and moves one unit to the pack")
	_expect(buy_cord.disabled and campaign.trade_material("buy", Crafting.CORD).get("errors", []).has("campaign_shop_credits_insufficient"), "A purchase cannot overdraw the wallet")
	buy_canvas.pressed.emit()
	var sold_out := campaign.load_checkpoint()
	_expect(Campaign.credit_balance(sold_out) == 0 and Campaign.material_counts(sold_out)[Crafting.CANVAS] == 3 and buy_canvas.disabled, "The second purchase consumes the remaining credits and finite stock")
	_expect(campaign.trade_material("buy", Crafting.CANVAS).get("errors", []).has("campaign_shop_sold_out"), "The model refuses to sell an out-of-stock item")

	var before_sell := FileAccess.get_file_as_string(test_path)
	_expect(DirAccess.make_dir_absolute(test_path + ".tmp") == OK, "The test can interrupt the sell checkpoint")
	sell_canvas.pressed.emit()
	_expect(notice.is_visible_in_tree() and FileAccess.get_file_as_string(test_path) == before_sell, "A failed sale leaves the same saved balance, pack, and stock")
	_expect(DirAccess.remove_absolute(test_path + ".tmp") == OK, "The sale checkpoint becomes writable")
	sell_canvas.pressed.emit()
	var sold := campaign.load_checkpoint()
	_expect(Campaign.credit_balance(sold) == 2 and Campaign.material_counts(sold)[Crafting.CANVAS] == 2 and Shop.stock(sold["shop_trades"], Crafting.CANVAS) == 1, "A sale atomically adds two credits, removes the item, and restocks the shop")
	view.free()

	view = _resume_campaign(progression, test_path)
	credits = view.find_child("CampaignCreditBalance", true, false) as Label
	var materials := view.find_child("CampaignMaterialStacks", true, false) as Label
	_expect(credits.text == "Credits  2" and materials.text.contains("Canvas offcuts  2") and _button(view, "CampaignShop_buy_canvas_offcuts").disabled, "Resume restores the pack and visible credit balance after both trades")
	var invalid: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(test_path))
	invalid["shop_trades"][Crafting.CORD]["buy"] = 2
	_write_test_save(test_path, invalid)
	_expect(campaign.load_checkpoint().get("errors", []).has("campaign_shop_checkpoint_invalid"), "A checkpoint cannot overdraw merchant stock or create unfunded purchases")
	_write_test_save(test_path, JSON.parse_string(before_sell))
	_expect(campaign.trade_material("sell", Crafting.CANVAS) == sold, "Restoring the pre-sale checkpoint allows the same complete sale")

	_walk_campaign_tiles(view, [Vector2i(1, 2), Campaign.BRIDGE_AUDIT_CELL])
	_button(view, "CampaignBridgeAudit").pressed.emit()
	var audited := campaign.load_checkpoint()
	_expect(Campaign.credit_balance(audited) == 6 and Campaign.credit_balance(campaign.present_bridge_permit()) == 6, "The audit issues four earned credits once")
	_button(view, "CampaignCraftVest").pressed.emit()
	var crafted := campaign.load_checkpoint()
	_expect(Equipment.REINFORCED_VEST in Campaign.owned_equipment(crafted) and Campaign.material_counts(crafted) == {Crafting.CANVAS: 0, Crafting.CORD: 1}, "Bought materials fund the recipe and restore the crafted equipment without a rack claim")
	_walk_campaign_tiles(view, [Vector2i(1, 2), Campaign.CANAL_ENTRY])
	_button(view, "CampaignShop_sell_binding_cord").pressed.emit()
	var final := campaign.load_checkpoint()
	_expect(Campaign.credit_balance(final) == 10 and Campaign.material_counts(final)[Crafting.CORD] == 0 and Shop.stock(final["shop_trades"], Crafting.CORD) == 2 and Equipment.REINFORCED_VEST in Campaign.owned_equipment(final), "Selling the spare material preserves the crafted output on reload")
	view.free()
	DirAccess.remove_absolute(test_path)

func _test_shop_no_arbitrage(progression: ProgressionView, path: String) -> void:
	var test_path := path + ".shop-roundtrip"
	var snapshot: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(path))
	_write_test_save(test_path, snapshot)
	var campaign := Campaign.new(progression, test_path)
	var view := _resume_campaign(progression, test_path)
	_walk_campaign_tiles(view, [Vector2i(1, 2), Campaign.CANAL_ENTRY])
	view.free()
	var initial := campaign.load_checkpoint()
	var credits := Campaign.credit_balance(initial)
	var materials := Campaign.material_counts(initial)
	var stock := Shop.stock(initial["shop_trades"], Crafting.CANVAS)
	for step in range(2):
		var bought := campaign.trade_material("buy", Crafting.CANVAS)
		_expect(bought.get("ok", false), "A funded round-trip purchase succeeds")
		var sold := campaign.trade_material("sell", Crafting.CANVAS)
		_expect(sold.get("ok", false) and campaign.load_checkpoint() == sold, "The sale and its checkpoint commit together")
		credits -= Shop.OFFERS[Crafting.CANVAS]["buy"] - Shop.OFFERS[Crafting.CANVAS]["sell"]
		_expect(Campaign.credit_balance(sold) == credits and Campaign.material_counts(sold) == materials and Shop.stock(sold["shop_trades"], Crafting.CANVAS) == stock, "Each round trip loses the spread and restores pack and stock")
	var final := campaign.load_checkpoint()
	var before := FileAccess.get_file_as_string(test_path)
	_expect(credits == 4 and campaign.trade_material("buy", Crafting.CANVAS).get("errors", []).has("campaign_shop_credits_insufficient") and FileAccess.get_file_as_string(test_path) == before, "Round trips cannot create credits or mutate an unfunded checkpoint")
	_expect(final["shop_trades"][Crafting.CANVAS]["buy"] == 2 and final["shop_trades"][Crafting.CANVAS]["sell"] == 2, "Reload retains the complete trade counts")
	var malformed: Dictionary = JSON.parse_string(before)
	malformed["shop_trades"][Crafting.CANVAS]["buy"] = Shop.MAX_COUNT + 1
	_write_test_save(test_path, malformed)
	_expect(campaign.load_checkpoint().get("errors", []).has("campaign_shop_checkpoint_invalid"), "A trade count above the supported limit is rejected")
	DirAccess.remove_absolute(test_path)

func _test_defense_training(progression: ProgressionView, path: String) -> void:
	var test_path := path + ".training"
	var snapshot: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(path))
	snapshot.erase("training")
	_write_test_save(test_path, snapshot)
	var campaign := Campaign.new(progression, test_path)
	var old := campaign.load_checkpoint()
	_expect(old.get("ok", false) and old["training"].is_empty() and Campaign.credit_balance(old) == 12, "Older saves begin with no training and retain earned credits")
	_expect(campaign.train_defense("hero").get("errors", []).has("campaign_training_out_of_reach"), "Training is available only at the Canal provisioner")
	var invalid: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(test_path))
	invalid["training"] = {"hero": "true"}
	_write_test_save(test_path, invalid)
	_expect(campaign.load_checkpoint().get("errors", []).has("campaign_training_checkpoint_invalid"), "A malformed training receipt is rejected")
	_write_test_save(test_path, snapshot)
	var view := _resume_campaign(progression, test_path)
	_walk_campaign_tiles(view, [Vector2i(1, 2), Campaign.CANAL_ENTRY])
	var hero_button := _button(view, "CampaignTrainDefense_hero")
	var ally_button := _button(view, "CampaignTrainDefense_companion")
	_expect(hero_button.visible and not hero_button.disabled and hero_button.text.contains("+1 Defense"), "The provisioner offers defense training")
	var before := FileAccess.get_file_as_string(test_path)
	var original: int = campaign.party_member_stats(campaign.load_checkpoint(), "hero")["defense"]
	_expect(DirAccess.make_dir_absolute(test_path + ".tmp") == OK, "The training checkpoint can be interrupted")
	hero_button.pressed.emit()
	_expect(FileAccess.get_file_as_string(test_path) == before and not hero_button.disabled, "A failed save spends no credits and grants no training")
	_expect(DirAccess.remove_absolute(test_path + ".tmp") == OK, "Training can be retried")
	hero_button.pressed.emit()
	var trained := campaign.load_checkpoint()
	_expect(trained.get("ok", false) and trained["training"].has("hero") and Campaign.credit_balance(trained) == 7 and campaign.party_member_stats(trained, "hero")["defense"] == original + 1, "One training purchase saves its cost and Defense bonus together")
	_expect(campaign.train_defense("hero").get("errors", []).has("campaign_training_already_completed") and campaign.load_checkpoint() == trained, "Training cannot be bought twice for one member")
	ally_button.pressed.emit()
	var both := campaign.load_checkpoint()
	_expect(both["training"].size() == 2 and Campaign.credit_balance(both) == 2, "Each party member has an independent paid training receipt")
	view.free()
	view = _resume_campaign(progression, test_path)
	_expect(campaign.load_checkpoint() == both and _button(view, "CampaignTrainDefense_hero").disabled, "Resume restores training and the spent balance")
	var legacy: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(test_path))
	legacy["conflict"]["rules_version"] = Encounter.PSYCHIC_GUARD_RULES_VERSION
	_write_test_save(test_path, legacy)
	_expect(campaign.load_checkpoint().get("ok", false), "A version nineteen encounter continues to replay after training")
	_write_test_save(test_path, JSON.parse_string(FileAccess.get_file_as_string(test_path)))
	_walk_campaign_tiles(view, [Vector2i(1, 2), Campaign.BRIDGE_AUDIT_CELL])
	_button(view, "CampaignBridgeAudit").pressed.emit()
	_button(view, "CampaignTile3_2").pressed.emit()
	var fighting := campaign.load_checkpoint()
	var record: Dictionary = fighting["canal"]["ambush"]
	_expect(record["rules_version"] == Encounter.RULES_VERSION and record["training"] == both["training"] and fighting["encounter"]["units"]["hero"]["defense"] == campaign.party_member_stats(fighting, "hero")["defense"], "New fights lock the purchased Defense bonus")
	_expect(campaign.train_defense("hero").get("errors", []).has("campaign_encounter_active"), "Training is unavailable during combat")
	_button(view, "ArchiveGuard").pressed.emit()
	var guarded := campaign.load_checkpoint()
	view.free()
	view = _resume_campaign(progression, test_path)
	_expect(campaign.load_checkpoint() == guarded, "Mid-combat resume reconstructs the trained build and command log")
	view.free()
	DirAccess.remove_absolute(test_path)

func _test_training_receipt_integrity(progression: ProgressionView, path: String) -> void:
	var test_path := path + ".training-integrity"
	var snapshot: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(path))
	_write_test_save(test_path, snapshot)
	var campaign := Campaign.new(progression, test_path)
	var view := _resume_campaign(progression, test_path)
	_walk_campaign_tiles(view, [Vector2i(1, 2), Campaign.CANAL_ENTRY])
	_expect(campaign.trade_material("buy", Crafting.CANVAS).get("ok", false), "A material purchase can precede training")
	_expect(campaign.train_defense("hero").get("ok", false), "Remaining credits fund one training")
	var paid := campaign.load_checkpoint()
	var before := FileAccess.get_file_as_string(test_path)
	_expect(Campaign.credit_balance(paid) == 1 and campaign.train_defense("companion").get("errors", []).has("campaign_training_credits_insufficient") and FileAccess.get_file_as_string(test_path) == before, "Training cannot overdraw credits after a trade")
	_expect(paid["conflict"].get("training", {}).is_empty() and paid["warden"]["trial"].get("training", {}).is_empty(), "Earlier encounter snapshots do not inherit later training")
	_walk_campaign_tiles(view, [Vector2i(1, 2), Campaign.BRIDGE_AUDIT_CELL])
	_button(view, "CampaignBridgeAudit").pressed.emit()
	_button(view, "CampaignTile3_2").pressed.emit()
	var active := campaign.load_checkpoint()
	var valid := FileAccess.get_file_as_string(test_path)
	_expect(active.get("ok", false) and active["canal"]["ambush"]["training"] == {"hero": true}, "The active encounter locks the purchased training")
	var missing: Dictionary = JSON.parse_string(valid)
	missing["canal"]["ambush"].erase("training")
	_write_test_save(test_path, missing)
	_expect(campaign.load_checkpoint().get("errors", []).has("canal_checkpoint_invalid"), "A current encounter cannot omit its training snapshot")
	var extra: Dictionary = JSON.parse_string(valid)
	extra["canal"]["ambush"]["training"]["companion"] = true
	_write_test_save(test_path, extra)
	_expect(campaign.load_checkpoint().get("errors", []).has("canal_checkpoint_invalid"), "An encounter cannot add unpurchased training")
	var mismatch: Dictionary = JSON.parse_string(valid)
	mismatch["canal"]["ambush"]["training"] = {}
	_write_test_save(test_path, mismatch)
	_expect(campaign.load_checkpoint().get("errors", []).has("canal_checkpoint_invalid"), "An active encounter cannot drop a purchased training snapshot")
	FileAccess.open(test_path, FileAccess.WRITE).store_string(valid)
	_expect(campaign.load_checkpoint() == active, "Restoring the saved receipt restores the encounter")
	view.free()
	DirAccess.remove_absolute(test_path)

func _test_paid_rest(progression: ProgressionView, path: String) -> void:
	var test_path := path + ".rest"
	var snapshot: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(path))
	snapshot.erase("rest")
	_write_test_save(test_path, snapshot)
	var campaign := Campaign.new(progression, test_path)
	var old := campaign.load_checkpoint()
	_expect(old.get("ok", false) and old["rest"] == {"used": 0, "pending": false} and Campaign.credit_balance(old) == 12, "Older saves begin without a rest receipt")
	_expect(campaign.purchase_rest().get("errors", []).has("campaign_rest_out_of_reach"), "Rest is available only at the Canal provisioner")
	var invalid: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(test_path))
	invalid["rest"] = {"used": -1, "pending": false}
	_write_test_save(test_path, invalid)
	_expect(campaign.load_checkpoint().get("errors", []).has("campaign_rest_checkpoint_invalid"), "Invalid rest counts are rejected")
	_write_test_save(test_path, snapshot)
	var view := _resume_campaign(progression, test_path)
	_walk_campaign_tiles(view, [Vector2i(1, 2), Campaign.CANAL_ENTRY])
	var button := _button(view, "CampaignPurchaseRest")
	_expect(button.visible and not button.disabled and button.text.contains("+2 Health"), "The provisioner explains the next-encounter rest")
	var before := FileAccess.get_file_as_string(test_path)
	_expect(DirAccess.make_dir_absolute(test_path + ".tmp") == OK, "The rest purchase can be interrupted")
	button.pressed.emit()
	_expect(FileAccess.get_file_as_string(test_path) == before and not button.disabled, "An interrupted rest purchase spends nothing")
	_expect(DirAccess.remove_absolute(test_path + ".tmp") == OK, "The rest purchase can be retried")
	button.pressed.emit()
	var pending := campaign.load_checkpoint()
	_expect(pending.get("ok", false) and pending["rest"] == {"used": 0, "pending": true} and Campaign.credit_balance(pending) == 9 and button.disabled, "Rest and its cost save atomically")
	_expect(campaign.purchase_rest().get("errors", []).has("campaign_rest_already_pending") and campaign.load_checkpoint() == pending, "Pending rest cannot be bought twice")
	view.free()
	view = _resume_campaign(progression, test_path)
	_expect(campaign.load_checkpoint() == pending and _button(view, "CampaignPurchaseRest").disabled, "Resume retains the paid rest")
	_walk_campaign_tiles(view, [Vector2i(1, 2), Campaign.BRIDGE_AUDIT_CELL])
	_button(view, "CampaignBridgeAudit").pressed.emit()
	var before_encounter := FileAccess.get_file_as_string(test_path)
	_expect(DirAccess.make_dir_absolute(test_path + ".tmp") == OK, "Encounter creation can be interrupted")
	_button(view, "CampaignTile3_2").pressed.emit()
	_expect(FileAccess.get_file_as_string(test_path) == before_encounter and campaign.load_checkpoint()["rest"]["pending"], "An interrupted encounter does not consume rest")
	_expect(DirAccess.remove_absolute(test_path + ".tmp") == OK, "Encounter creation can be retried")
	_button(view, "CampaignTile3_2").pressed.emit()
	var fighting := campaign.load_checkpoint()
	var record: Dictionary = fighting["canal"]["ambush"]
	_expect(fighting.get("ok", false) and fighting["rest"] == {"used": 1, "pending": false} and record["rest_receipt"] == 1 and record["rules_version"] == Encounter.RULES_VERSION, "Starting the next encounter consumes one rest receipt")
	for member in Encounter.PARTY:
		_expect(fighting["encounter"]["units"][member]["max_hp"] == campaign.party_member_stats(fighting, member)["health"] + Shop.REST_HEALTH, "Rest increases each member's next-encounter Health")
	var restore_state := fighting.duplicate(true)
	restore_state["_rest_seen"] = {}
	_expect(campaign._restore_encounter(restore_state, record, Encounter.AMBUSH_ID, true) != null, "A valid rest receipt can be restored once")
	_expect(campaign._restore_encounter(restore_state, record, Encounter.AMBUSH_ID, true) == null, "A rest receipt cannot be reused by another saved encounter")
	var old_rest := record.duplicate(true)
	old_rest["rules_version"] = Encounter.REST_RULES_VERSION
	var old_rest_state := fighting.duplicate(true)
	old_rest_state["_rest_seen"] = {}
	var old_rest_encounter = campaign._restore_encounter(old_rest_state, old_rest, Encounter.AMBUSH_ID, true)
	_expect(old_rest_encounter != null and old_rest_encounter.snapshot()["units"]["hero"]["max_hp"] == fighting["encounter"]["units"]["hero"]["max_hp"], "Version 21 still restores its paid rest receipt and Health bonus")
	_expect(campaign.purchase_rest().get("errors", []).has("campaign_encounter_active"), "Rest cannot be purchased during combat")
	_button(view, "ArchiveGuard").pressed.emit()
	var guarded := campaign.load_checkpoint()
	view.free()
	view = _resume_campaign(progression, test_path)
	_expect(campaign.load_checkpoint() == guarded, "Mid-combat resume restores the consumed rest and battle")
	view.free()
	var tampered: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(test_path))
	tampered["canal"]["ambush"]["rules_version"] = "invalid"
	_write_test_save(test_path, tampered)
	_expect(campaign.load_checkpoint().get("errors", []).has("canal_checkpoint_invalid"), "A malformed encounter version is rejected without a runtime error")
	tampered["canal"]["ambush"]["rules_version"] = Encounter.REST_RULES_VERSION
	tampered["canal"]["ambush"]["rest_receipt"] = 2
	_write_test_save(test_path, tampered)
	_expect(campaign.load_checkpoint().get("errors", []).has("canal_checkpoint_invalid"), "An encounter cannot claim a future rest receipt")
	tampered["canal"]["ambush"]["rest_receipt"] = 1
	tampered["rest"]["pending"] = true
	_write_test_save(test_path, tampered)
	_expect(campaign.load_checkpoint().get("errors", []).has("canal_checkpoint_invalid"), "An active encounter cannot also keep a pending rest")
	DirAccess.remove_absolute(test_path)

func _test_secure_storage(progression: ProgressionView, path: String) -> void:
	var test_path := path + ".storage"
	var snapshot: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(path))
	snapshot.erase("secure_storage")
	_write_test_save(test_path, snapshot)
	var campaign := Campaign.new(progression, test_path)
	var migrated := campaign.load_checkpoint()
	_expect(migrated["secure_storage"].is_empty() and migrated["equipment"].get(Equipment.PRACTICE_VEST) == "companion" and Campaign.material_counts(migrated)[Crafting.CANVAS] == 1, "An older save opens with an empty locker and keeps its gear and materials")
	_expect(campaign.transfer_storage(Storage.DEPOSIT, Equipment.PRACTICE_VEST).get("errors", []).has("campaign_storage_out_of_reach"), "The locker can only be used at the Canal stair")
	_expect(campaign.transfer_storage(Storage.DEPOSIT, "item_celestial_engine_shard").get("errors", []).has("campaign_storage_transfer_invalid"), "The private locker accepts only local inventory items")

	var view := _resume_campaign(progression, test_path)
	_walk_campaign_tiles(view, [Vector2i(1, 2), Campaign.CANAL_ENTRY])
	var locker := _button(view, "CampaignSecureStorage")
	_expect(locker.is_visible_in_tree(), "The Canal stair exposes the secure locker")
	locker.button_pressed = true
	var deposit_gear := _button(view, "CampaignStorage_deposit_practice_vest")
	var withdraw_gear := _button(view, "CampaignStorage_withdraw_practice_vest")
	var deposit_canvas := _button(view, "CampaignStorage_deposit_canvas_offcuts")
	var notice := view.find_child("CampaignStorageNotice", true, false) as Label
	_expect(deposit_gear.is_visible_in_tree() and deposit_gear.text == "Unequip and store" and withdraw_gear.disabled, "The locker identifies equipped items and the effect of storing them")
	var before_gear := FileAccess.get_file_as_string(test_path)
	_expect(DirAccess.make_dir_absolute(test_path + ".tmp") == OK, "The test can interrupt the gear deposit checkpoint")
	deposit_gear.pressed.emit()
	_expect(notice.is_visible_in_tree() and FileAccess.get_file_as_string(test_path) == before_gear, "A failed gear deposit preserves the saved loadout and locker")
	_expect(DirAccess.remove_absolute(test_path + ".tmp") == OK, "The gear deposit checkpoint is writable again")
	deposit_gear.pressed.emit()
	var gear_stored := campaign.load_checkpoint()
	_expect(gear_stored["secure_storage"] == {Equipment.PRACTICE_VEST: 1} and not gear_stored["equipment"].has(Equipment.PRACTICE_VEST) and Equipment.PRACTICE_VEST in Campaign.owned_equipment(gear_stored), "One deposit unequips the vest and moves its unique copy into secure storage")
	_expect(gear_stored["encounter"] == migrated["encounter"] and Campaign.credit_balance(gear_stored) == Campaign.credit_balance(migrated), "Storing gear preserves past combat and the credit balance")
	_expect(not (view.find_child("CampaignPracticeVest", true, false) as OptionButton).is_visible_in_tree() and campaign.equip_item(Equipment.PRACTICE_VEST, "hero").get("errors", []).has("campaign_equipment_stored"), "Stored gear is excluded from the pack and cannot be equipped")
	_expect(campaign.transfer_storage(Storage.DEPOSIT, Equipment.PRACTICE_VEST).get("errors", []).has("campaign_storage_pack_insufficient"), "A stored piece cannot be deposited twice")

	_button(view, "CampaignCollectCanvas").pressed.emit()
	var before_canvas := FileAccess.get_file_as_string(test_path)
	_expect(DirAccess.make_dir_absolute(test_path + ".tmp") == OK, "The test can interrupt the material deposit checkpoint")
	deposit_canvas.pressed.emit()
	_expect(notice.is_visible_in_tree() and FileAccess.get_file_as_string(test_path) == before_canvas, "A failed material deposit preserves both stack locations")
	_expect(DirAccess.remove_absolute(test_path + ".tmp") == OK, "The material deposit checkpoint is writable again")
	deposit_canvas.pressed.emit()
	deposit_canvas.pressed.emit()
	var stored := campaign.load_checkpoint()
	_expect(stored["secure_storage"].get(Crafting.CANVAS) == 2 and Campaign.material_counts(stored)[Crafting.CANVAS] == 1, "Two deposits stack in storage and remove exactly two from the pack")
	_expect(campaign.transfer_storage(Storage.WITHDRAW, Crafting.CANVAS, 3).get("errors", []).has("campaign_storage_contents_insufficient"), "The locker rejects withdrawals above the stored amount")
	var saved := FileAccess.get_file_as_string(test_path)
	var invalid: Dictionary = JSON.parse_string(saved)
	invalid["equipment"][Equipment.PRACTICE_VEST] = "hero"
	_write_test_save(test_path, invalid)
	_expect(campaign.load_checkpoint().get("errors", []).has("campaign_storage_checkpoint_invalid"), "Reload rejects gear with both a wearer and a locker slot")
	invalid = JSON.parse_string(saved)
	invalid["secure_storage"][Crafting.CANVAS] = 4
	_write_test_save(test_path, invalid)
	_expect(campaign.load_checkpoint().get("errors", []).has("campaign_storage_checkpoint_invalid"), "Reload rejects stored material above the earned and traded supply")
	FileAccess.open(test_path, FileAccess.WRITE).store_string(saved)

	view.free()
	view = _resume_campaign(progression, test_path)
	_button(view, "CampaignSecureStorage").button_pressed = true
	_expect(not _button(view, "CampaignStorage_withdraw_canvas_offcuts").disabled and not _button(view, "CampaignStorage_withdraw_practice_vest").disabled and campaign.load_checkpoint()["secure_storage"] == stored["secure_storage"], "Reload restores both stored stacks and gear")
	_button(view, "CampaignShop_sell_canvas_offcuts").pressed.emit()
	var sold := campaign.load_checkpoint()
	_expect(Campaign.material_counts(sold)[Crafting.CANVAS] == 0 and sold["secure_storage"][Crafting.CANVAS] == 2 and campaign.trade_material("sell", Crafting.CANVAS).get("errors", []).has("campaign_shop_material_unavailable"), "The provisioner can buy the carried canvas while the stored stack remains protected")

	_walk_campaign_tiles(view, [Vector2i(1, 2), Campaign.BRIDGE_AUDIT_CELL])
	_button(view, "CampaignBridgeAudit").pressed.emit()
	_expect(_button(view, "CampaignCraftVest").disabled and campaign.craft_reinforced_vest().get("errors", []).has("crafting_materials_insufficient"), "The workbench cannot consume stored canvas")
	_button(view, "CampaignTile3_2").pressed.emit()
	var resolved := campaign.load_checkpoint()
	_expect(not resolved["canal"]["ambush"]["equipment"].has(Equipment.PRACTICE_VEST) and campaign.transfer_storage(Storage.WITHDRAW, Equipment.PRACTICE_VEST).get("errors", []).has("campaign_encounter_active"), "The next fight excludes stored gear and locks access to the locker")
	for _turn in range(48):
		if resolved["encounter"]["status"] != "active":
			break
		resolved = campaign.combat_command(resolved["encounter"]["active_unit"], "guard")
	view.free()
	_expect(resolved["encounter"]["status"] == "defeated" and resolved["secure_storage"] == stored["secure_storage"], "Returning from defeat preserves the locker contents")

	view = _resume_campaign(progression, test_path)
	_button(view, "CampaignSecureStorage").button_pressed = true
	withdraw_gear = _button(view, "CampaignStorage_withdraw_practice_vest")
	var withdraw_canvas := _button(view, "CampaignStorage_withdraw_canvas_offcuts")
	var before_withdrawal := FileAccess.get_file_as_string(test_path)
	_expect(DirAccess.make_dir_absolute(test_path + ".tmp") == OK, "The test can interrupt the withdrawal checkpoint")
	withdraw_gear.pressed.emit()
	withdraw_canvas.pressed.emit()
	_expect(FileAccess.get_file_as_string(test_path) == before_withdrawal, "Interrupted gear and material withdrawals preserve the locker and pack")
	_expect(DirAccess.remove_absolute(test_path + ".tmp") == OK, "The withdrawal checkpoint is writable again")
	withdraw_gear.pressed.emit()
	withdraw_canvas.pressed.emit()
	withdraw_canvas.pressed.emit()
	var withdrawn := Campaign.new(progression, test_path).load_checkpoint()
	var vest := view.find_child("CampaignPracticeVest", true, false) as OptionButton
	_expect(withdrawn["secure_storage"].is_empty() and vest.is_visible_in_tree() and vest.selected == 0 and Campaign.material_counts(withdrawn)[Crafting.CANVAS] == 2, "Withdrawals empty the locker and restore the stowed vest and material stack on reload")
	_expect(withdrawn["encounter"] == resolved["encounter"] and Campaign.credit_balance(withdrawn) == Campaign.credit_balance(resolved), "Withdrawals preserve the finished encounter and earned credits")
	_walk_campaign_tiles(view, [Vector2i(1, 2), Campaign.BRIDGE_AUDIT_CELL])
	var before_craft := FileAccess.get_file_as_string(test_path)
	_expect(DirAccess.make_dir_absolute(test_path + ".tmp") == OK, "The test can interrupt crafting after withdrawing materials")
	_expect(campaign.craft_reinforced_vest().get("errors", []).has("campaign_save_unavailable") and FileAccess.get_file_as_string(test_path) == before_craft, "Interrupted crafting keeps the withdrawn materials and does not grant gear")
	_expect(DirAccess.remove_absolute(test_path + ".tmp") == OK, "The crafting checkpoint is writable again")
	_button(view, "CampaignCraftVest").pressed.emit()
	var crafted := campaign.load_checkpoint()
	_expect(crafted.get("ok", false) and crafted["crafting"]["vest_crafted"] and Equipment.REINFORCED_VEST in Campaign.pack_equipment(crafted), "Withdrawn materials can be crafted into the reinforced vest")
	_expect(Campaign.material_counts(crafted)[Crafting.CANVAS] == 0 and Campaign.material_counts(crafted)[Crafting.CORD] == 1 and crafted["secure_storage"].is_empty(), "Crafting consumes only the recipe ingredients from the pack")
	view.free()
	view = _resume_campaign(progression, test_path)
	_expect(campaign.load_checkpoint() == crafted, "Resume preserves the crafted vest and consumed materials")
	_expect(campaign.craft_reinforced_vest().get("errors", []).has("reinforced_vest_already_crafted"), "A crafted vest cannot be claimed twice after resume")
	view.free()
	DirAccess.remove_absolute(test_path)

func _test_rest_with_secure_storage(progression: ProgressionView, path: String) -> void:
	var test_path := path + ".rest-storage"
	var snapshot: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(path))
	_write_test_save(test_path, snapshot)
	var campaign := Campaign.new(progression, test_path)
	var view := _resume_campaign(progression, test_path)
	_walk_campaign_tiles(view, [Vector2i(1, 2), Campaign.CANAL_ENTRY])
	_button(view, "CampaignPurchaseRest").pressed.emit()
	_button(view, "CampaignSecureStorage").button_pressed = true
	_button(view, "CampaignStorage_deposit_practice_vest").pressed.emit()
	var pending := campaign.load_checkpoint()
	_expect(pending.get("ok", false) and pending["rest"]["pending"] and pending["secure_storage"].get(Equipment.PRACTICE_VEST) == 1 and not pending["equipment"].has(Equipment.PRACTICE_VEST), "Storing equipped gear preserves the paid pending rest")
	view.free()
	view = _resume_campaign(progression, test_path)
	_expect(campaign.load_checkpoint() == pending, "Resume preserves rest and locker state together")
	_walk_campaign_tiles(view, [Vector2i(1, 2), Campaign.BRIDGE_AUDIT_CELL])
	_button(view, "CampaignBridgeAudit").pressed.emit()
	_button(view, "CampaignTile3_2").pressed.emit()
	var fight := campaign.load_checkpoint()
	_expect(fight.get("ok", false) and fight["canal"]["ambush"]["rest_receipt"] == 1 and fight["secure_storage"].get(Equipment.PRACTICE_VEST) == 1 and not fight["canal"]["ambush"]["equipment"].has(Equipment.PRACTICE_VEST), "The next fight consumes rest without equipping stored gear")
	for member in Encounter.PARTY:
		_expect(fight["encounter"]["units"][member]["max_hp"] == campaign.party_member_stats(fight, member)["health"] + Shop.REST_HEALTH, "The rest bonus survives the locker transfer")
	view.free()
	view = _resume_campaign(progression, test_path)
	_expect(campaign.load_checkpoint() == fight, "Mid-fight resume preserves both systems")
	view.free()
	DirAccess.remove_absolute(test_path)

func _test_rest_retry_integrity(progression: ProgressionView, path: String) -> void:
	var test_path := path + ".rest-retry"
	var snapshot: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(path))
	_write_test_save(test_path, snapshot)
	var campaign := Campaign.new(progression, test_path)
	var view := _resume_campaign(progression, test_path)
	_walk_campaign_tiles(view, [Vector2i(1, 2), Campaign.CANAL_ENTRY])
	_button(view, "CampaignPurchaseRest").pressed.emit()
	_walk_campaign_tiles(view, [Vector2i(1, 2), Campaign.BRIDGE_AUDIT_CELL])
	_button(view, "CampaignBridgeAudit").pressed.emit()
	_button(view, "CampaignTile3_2").pressed.emit()
	var fight := campaign.load_checkpoint()
	_expect(fight.get("ok", false) and fight["canal"]["ambush"]["rest_receipt"] == 1 and fight["rest"]["used"] == 1, "The first encounter consumes the first rest")
	for turn in range(48):
		if fight["encounter"]["status"] != "active":
			break
		fight = campaign.combat_command(fight["encounter"]["active_unit"], "guard")
	_expect(fight.get("ok", false) and fight["encounter"]["status"] == "defeated" and fight["rest"] == {"used": 1, "pending": false}, "Defeat preserves the consumed rest")
	view.free()
	view = _resume_campaign(progression, test_path)
	_walk_campaign_tiles(view, [Vector2i(1, 2), Campaign.BRIDGE_AUDIT_CELL])
	_button(view, "CampaignBridgeAudit").pressed.emit()
	_button(view, "CampaignTile3_2").pressed.emit()
	var retry := campaign.load_checkpoint()
	_expect(retry.get("ok", false) and retry["canal"]["ambush"]["rest_receipt"] == 0 and retry["rest"]["used"] == 1, "An unpaid retry does not reuse the old receipt")
	for member in Encounter.PARTY:
		_expect(retry["encounter"]["units"][member]["max_hp"] == campaign.party_member_stats(retry, member)["health"], "An unpaid retry has no rest Health bonus")
	for turn in range(48):
		if retry["encounter"]["status"] != "active":
			break
		retry = campaign.combat_command(retry["encounter"]["active_unit"], "guard")
	_expect(retry.get("ok", false) and retry["encounter"]["status"] == "defeated", "The party can regroup after another defeat")
	view.free()
	view = _resume_campaign(progression, test_path)
	_button(view, "CampaignPurchaseRest").pressed.emit()
	_walk_campaign_tiles(view, [Vector2i(1, 2), Campaign.BRIDGE_AUDIT_CELL])
	_button(view, "CampaignBridgeAudit").pressed.emit()
	_button(view, "CampaignTile3_2").pressed.emit()
	var rested_again := campaign.load_checkpoint()
	_expect(rested_again.get("ok", false) and rested_again["rest"] == {"used": 2, "pending": false} and rested_again["canal"]["ambush"]["rest_receipt"] == 2, "A second paid rest receives a new receipt")
	for member in Encounter.PARTY:
		_expect(rested_again["encounter"]["units"][member]["max_hp"] == campaign.party_member_stats(rested_again, member)["health"] + Shop.REST_HEALTH, "The new receipt grants the next-encounter Health bonus")
	view.free()
	view = _resume_campaign(progression, test_path)
	_expect(campaign.load_checkpoint() == rested_again, "Resume reconstructs the second rested encounter")
	view.free()
	DirAccess.remove_absolute(test_path)


func _use_legacy_vest(record: Dictionary) -> void:
	record["vest_wearer"] = record["equipment"].get(Equipment.PRACTICE_VEST, "")
	record.erase("equipment")

func _write_test_save(path: String, data: Dictionary) -> void:
	var file := FileAccess.open(path, FileAccess.WRITE)
	file.store_string(JSON.stringify(data))
	file.close()

func _test_canal_bridge(view: Control, progression: ProgressionView, campaign: Campaign, path: String) -> void:
	_check_legacy_canal_position(campaign, path)
	_expect(campaign.open_far_bank_lock().get("errors", []).has("lock_requires_bridge_victory"), "The lock gate requires a completed bridge ambush")
	var bridge := _button(view, "CampaignTile3_2")
	var audit := _button(view, "CampaignBridgeAudit")
	_expect(audit.visible and not audit.disabled and bridge.disabled, "The Ledger Warden audit gates the crossing")
	_expect(campaign.move_to(Campaign.BRIDGE_CELL).get("errors", []).has("bridge_audit_required"), "Moving directly cannot bypass the audit")
	_expect(DirAccess.make_dir_absolute(path + ".tmp") == OK, "The test can interrupt the audit save")
	audit.pressed.emit()
	var unaudited := campaign.load_checkpoint()
	_expect(not unaudited["canal"]["clearance"] and unaudited["progression"]["xp_per_member"] == 400 and bridge.disabled, "A failed audit save commits neither crossing clearance nor XP")
	_expect(DirAccess.remove_absolute(path + ".tmp") == OK, "The audit checkpoint path is writable again")
	audit.pressed.emit()
	var audited := campaign.load_checkpoint()
	_expect(audited["canal"]["clearance"] and audited["progression"]["xp_per_member"] == 460 and not bridge.disabled, "Presenting the tier permit earns local audit XP and opens the bridge")
	_expect(campaign.present_bridge_permit()["progression"] == audited["progression"], "Presenting the same permit again cannot repeat the audit award")
	view.free()

	var crossing := _resume_campaign(progression, path)
	var heading := crossing.find_child("CampaignHeading", true, false) as Label
	bridge = _button(crossing, "CampaignTile3_2")
	_expect(not bridge.disabled and bridge.tooltip_text.contains("Ambush risk"), "Resume restores clearance and warns about the crossing")
	_expect(DirAccess.make_dir_absolute(path + ".tmp") == OK, "The test can interrupt the transition onto the bridge")
	bridge.pressed.emit()
	var interrupted := campaign.load_checkpoint()
	_expect(heading.text == "Canal Rings" and interrupted["travel"]["cell"] == {"x": 2, "y": 2} and interrupted["canal"]["ambush"].is_empty(), "A failed crossing save leaves the party at the checkpoint with no active encounter")
	_expect(DirAccess.remove_absolute(path + ".tmp") == OK, "The bridge checkpoint path is writable again")
	bridge.pressed.emit()
	var started := campaign.load_checkpoint()
	_expect(heading.text == "Canal Bridge Ambush" and started["encounter"]["id"] == Encounter.AMBUSH_ID and started["travel"]["cell"] == {"x": 3, "y": 2}, "Crossing starts the authored ambush in the same save as the move")
	_expect(campaign.move_to(Vector2i(4, 2)).get("errors", []).has("campaign_encounter_active"), "The far bank is locked while the ambush is active")
	var guard := _button(crossing, "ArchiveGuard")
	var lost := started
	for _turn in range(48):
		if lost["encounter"]["status"] != "active":
			break
		guard.pressed.emit()
		lost = campaign.load_checkpoint()
	_expect(lost["encounter"]["status"] == "defeated" and lost["travel"]["cell"] == {"x": 0, "y": 2}, "Losing the ambush forces the party to regroup at the lower stair")
	_expect(lost["canal"]["failed_crossings"] == 1 and not lost["canal"]["clearance"] and lost["progression"] == audited["progression"], "Defeat records one failed crossing, suspends clearance, and keeps previously earned XP")
	crossing.free()

	var regrouped := _resume_campaign(progression, path)
	var journal := regrouped.find_child("CampaignMentorBriefing", true, false) as Label
	_expect(journal.text.contains("suspended bridge clearance") and _party_marked(_button(regrouped, "CampaignTile0_2")), "Resume restores the suspended audit and retreat position")
	_expect(campaign.present_bridge_permit().get("errors", []).has("bridge_audit_out_of_reach"), "Re-audit requires reaching the Ledger Warden")
	_walk_campaign_tiles(regrouped, [Vector2i(1, 2), Campaign.BRIDGE_AUDIT_CELL])
	audit = _button(regrouped, "CampaignBridgeAudit")
	_expect(not audit.disabled and audit.text == "Present the permit again" and _button(regrouped, "CampaignTile3_2").disabled, "The party must re-present the permit before retrying")
	audit.pressed.emit()
	_expect(campaign.load_checkpoint()["progression"] == audited["progression"], "Re-audit restores clearance without farming the first award")
	_button(regrouped, "CampaignTile3_2").pressed.emit()
	_expect(campaign.load_checkpoint()["canal"]["ambush"]["commands"].is_empty(), "Retry starts a fresh battle")
	var flank := _button(regrouped, "ArchiveTile3_1")
	_expect(not flank.disabled and _button(regrouped, "ArchiveTile3_2").disabled, "The bridge board exposes the flank and blocks the pier")
	flank.pressed.emit()
	var flanking_actor: String = campaign.load_checkpoint()["encounter"]["active_unit"]
	_button(regrouped, "ArchiveStrike").pressed.emit()
	_end_retained_turn(regrouped, campaign, flanking_actor)
	_button(regrouped, "ArchiveGuard").pressed.emit()
	var halfway := campaign.load_checkpoint()
	regrouped.free()

	var resumed := _resume_campaign(progression, path)
	var roster := resumed.find_child("ArchiveRoster", true, false) as Label
	_expect(roster.text.contains("Bridge ambusher") and campaign.load_checkpoint()["encounter"] == halfway["encounter"], "Resume restores the active ambush, turn, position, and health")
	var strike := _button(resumed, "ArchiveStrike")
	_expect(not strike.disabled and strike.text.begins_with("Strike"), "Resuming the flank restores the legal strike")
	_fight_toward_opponent(resumed, campaign, true)
	_expect(strike.text.begins_with("Subdue the ambusher") and not strike.disabled, "The strike forecast identifies a chance to subdue the ambusher")
	_expect(DirAccess.make_dir_absolute(path + ".tmp") == OK, "The test can interrupt the ambush victory save")
	strike.pressed.emit()
	var uncommitted := campaign.load_checkpoint()
	_expect(Campaign.ambush_status(uncommitted) == "active" and uncommitted["progression"] == audited["progression"], "An unsaved victory gives no new XP and leaves the crossing unresolved")
	_expect(DirAccess.remove_absolute(path + ".tmp") == OK, "The ambush checkpoint path is writable again")
	strike.pressed.emit()
	_fight_toward_opponent(resumed, campaign)
	var won := campaign.load_checkpoint()
	_expect(Campaign.ambush_status(won) == "won" and won["progression"]["xp_per_member"] == 700 and not won["official_rewards_allowed"], "Victory grants 240 local XP and keeps settlement rewards unavailable")
	_expect(not campaign.combat_command("hero", "finish").get("ok", true), "The final command cannot award XP twice")
	_walk_campaign_tiles(resumed, [Vector2i(4, 2)])
	resumed.free()

	var far_bank := _resume_campaign(progression, path)
	var completed := campaign.load_checkpoint()
	_expect(completed["travel"]["cell"] == {"x": 4, "y": 2} and completed["canal"]["failed_crossings"] == 1 and completed["progression"] == won["progression"], "Resume keeps the far-bank position, failed crossing, and rewards")
	_expect((far_bank.find_child("CampaignMentorBriefing", true, false) as Label).text.contains("far bank are open"), "The journal shows the bridge is clear")
	_walk_campaign_tiles(far_bank, [Campaign.BRIDGE_CELL, Campaign.BRIDGE_AUDIT_CELL, Vector2i(1, 2), Campaign.CANAL_ENTRY])
	_expect(Campaign.ambush_status(campaign.load_checkpoint()) == "won", "Returning across the bridge does not restart the ambush")
	_button(far_bank, "CampaignCanalStair").pressed.emit()
	_expect(campaign.load_checkpoint()["zone"] == "origin" and _party_marked(_button(far_bank, "CampaignTile5_0")), "The lower stair returns the party to the archive with the quest intact")
	_button(far_bank, "CampaignCanalStair").pressed.emit()
	_walk_campaign_tiles(far_bank, [Vector2i(1, 2), Campaign.BRIDGE_AUDIT_CELL, Campaign.BRIDGE_CELL, Vector2i(4, 2)])
	var revisited := campaign.load_checkpoint()
	_expect(Campaign.ambush_status(revisited) == "won" and revisited["progression"] == won["progression"], "Re-entering the district keeps the cleared passage and one-time rewards")
	await _test_summit_lift(far_bank, progression, campaign, path)

func _test_summit_lift(view: Control, progression: ProgressionView, campaign: Campaign, path: String) -> void:
	_check_legacy_summit_route(campaign, path)
	var before := campaign.load_checkpoint()
	var lock_gate := _button(view, "CampaignOpenLock")
	_expect(lock_gate.visible and not lock_gate.disabled, "The party can open the lock gate from the cleared far bank")
	_walk_campaign_tiles(view, [Vector2i(4, 3)])
	_expect(_button(view, "CampaignTile4_4").disabled and campaign.move_to(SummitRoute.VENT_CELL).get("errors", []).has("far_bank_lock_closed"), "The closed lock gate bars the gantry in the map and runtime")
	_expect(campaign.open_far_bank_lock().get("errors", []).has("far_bank_lock_out_of_reach"), "The gate action requires walking to its control")
	_walk_campaign_tiles(view, [SummitRoute.LOCK_CELL])
	_expect(DirAccess.make_dir_absolute(path + ".tmp") == OK, "The test can interrupt the lock gate save")
	lock_gate.pressed.emit()
	_expect(not campaign.load_checkpoint()["summit_route"]["lock_open"] and lock_gate.visible, "An interrupted gate save leaves the gate shut")
	_expect(DirAccess.remove_absolute(path + ".tmp") == OK, "The gate checkpoint path is writable again")
	lock_gate.pressed.emit()
	_expect(campaign.load_checkpoint()["summit_route"]["lock_open"] and not lock_gate.visible, "Opening the lock gate saves the route unlock")
	view.free()

	var gantry := _resume_campaign(progression, path)
	_walk_campaign_tiles(gantry, [Vector2i(4, 3), SummitRoute.VENT_CELL])
	var wheel := _button(gantry, "CampaignDivertSteam")
	var live_steam := _button(gantry, "CampaignTile4_5")
	_expect(not _button(gantry, "CampaignReturnCurrent").visible and campaign.use_return_current(ReturnCurrent.READ_PRESSURE).get("errors", []).has("return_current_action_unavailable"), "The pressure inspection requires Engine activation even from the wheel")
	var unpowered_save := FileAccess.get_file_as_string(path)
	var invalid: Dictionary = JSON.parse_string(unpowered_save)
	invalid["return_current"] = ReturnCurrent.FILED
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(invalid))
	_expect(campaign.load_checkpoint().get("errors", []).has("return_current_checkpoint_invalid"), "An unpowered checkpoint cannot claim a commissioned carriage")
	FileAccess.open(path, FileAccess.WRITE).store_string(unpowered_save)
	_expect(wheel.visible and live_steam.text == "!" and live_steam.tooltip_text.contains("Forced retreat"), "The gantry marks live steam and exposes a diversion control")
	_expect(campaign.use_engine_lift(true).get("errors", []).has("engine_lift_unavailable"), "The engine lift requires steam to be diverted")
	live_steam.pressed.emit()
	var retreated := campaign.load_checkpoint()
	_expect(retreated["travel"]["cell"] == {"x": 4, "y": 2} and retreated["summit_route"]["steam_incidents"] == 1 and not retreated["summit_route"]["steam_diverted"], "Crossing live steam records the incident and forces retreat to the gate")
	_expect(retreated["progression"] == before["progression"], "A steam incident preserves earlier quest progression")
	gantry.free()

	var regrouped := _resume_campaign(progression, path)
	var regrouped_journal := regrouped.find_child("CampaignMentorBriefing", true, false) as Label
	_expect(regrouped_journal.text.contains("drove the party back") and _party_marked(_button(regrouped, "CampaignTile4_2")), "Resume restores the steam incident and retreat position")
	_walk_campaign_tiles(regrouped, [Vector2i(4, 3), SummitRoute.VENT_CELL])
	_button(regrouped, "CampaignDivertSteam").pressed.emit()
	_expect(campaign.load_checkpoint()["summit_route"]["steam_diverted"] and not _button(regrouped, "CampaignDivertSteam").visible, "The pressure wheel diverts steam and saves the change")
	regrouped.free()

	var lift_side := _resume_campaign(progression, path)
	_expect(_button(lift_side, "CampaignTile4_5").text == "L" and campaign.load_checkpoint()["summit_route"]["steam_incidents"] == 1, "Resume restores the safe lift approach and incident record")
	_walk_campaign_tiles(lift_side, [SummitRoute.LIFT_CELL])
	_expect(campaign.use_engine_lift().get("errors", []).has("summit_warning_requires_confirmation"), "Ascending without accepting the hostile zone warning is rejected")
	var lift := _button(lift_side, "CampaignEngineLift")
	var warning := lift_side.find_child("CampaignSummitWarning", true, false) as ConfirmationDialog
	lift.pressed.emit()
	_expect(warning.visible and warning.dialog_text.replace("\n", " ").contains("hostile") and warning.dialog_text.replace("\n", " ").contains("unstable"), "The engine lift presents the Summit hazard warning")
	warning.get_cancel_button().pressed.emit()
	await process_frame
	_expect(not warning.visible, "Declining closes the Summit warning")
	_expect(campaign.load_checkpoint()["zone"] == Campaign.CANAL_ZONE, "Declining the warning leaves the party at the Canal Rings lift")
	_expect(DirAccess.make_dir_absolute(path + ".tmp") == OK, "The test can interrupt the Summit arrival save")
	lift.pressed.emit()
	warning.get_ok_button().pressed.emit()
	var interrupted := campaign.load_checkpoint()
	_expect(interrupted["zone"] == Campaign.CANAL_ZONE and interrupted["travel"]["cell"] == {"x": 4, "y": 5} and not interrupted["summit_route"]["summit_reached"], "An interrupted ascent commits neither Summit arrival nor discovery")
	_expect(DirAccess.remove_absolute(path + ".tmp") == OK, "The lift checkpoint path is writable again")
	lift.pressed.emit()
	warning.get_ok_button().pressed.emit()
	var arrived := campaign.load_checkpoint()
	_expect(arrived["zone"] == SummitRoute.ZONE and arrived["summit_route"]["summit_reached"] and arrived["travel"]["cell"] == {"x": 0, "y": 2}, "Confirming the ascent saves the Summit landing and discovery")
	_expect((lift_side.find_child("CampaignHeading", true, false) as Label).text == "Summit & Celestial Engine" and not _button(lift_side, "CampaignCanalStair").visible, "Arrival displays the Summit map and its own return route")
	_walk_campaign_tiles(lift_side, [Vector2i(1, 2), Vector2i(2, 2)])
	lift_side.free()

	var summit := _resume_campaign(progression, path)
	var resumed := campaign.load_checkpoint()
	_expect(resumed["zone"] == SummitRoute.ZONE and resumed["travel"]["cell"] == {"x": 2, "y": 2} and resumed["summit_route"] == arrived["summit_route"], "Resume restores the Summit location and all route consequences")
	_expect(_party_marked(_button(summit, "CampaignTile2_2")) and _button(summit, "CampaignTile4_2").text == "E", "The Summit map shows the party and Celestial Engine approach")
	_expect(campaign.use_engine_lift().get("errors", []).has("engine_lift_out_of_reach"), "The return lift requires reaching the landing")
	_expect(campaign.activate_celestial_engine().get("errors", []).has("engine_requires_custodian_victory"), "Activation requires the Custodian victory")
	summit = _test_gantry_custodian(summit, progression, campaign, path)
	summit = _test_engine_activation(summit, progression, campaign, path)
	var cleared := campaign.load_checkpoint()
	_button(summit, "CampaignEngineLift").pressed.emit()
	var descended := campaign.load_checkpoint()
	_expect(descended["zone"] == Campaign.CANAL_ZONE and descended["travel"]["cell"] == {"x": 4, "y": 5} and descended["summit_route"] == arrived["summit_route"], "Descending returns to the exact Canal Rings lift pad and keeps discovery")
	_expect(descended["progression"] == cleared["progression"] and descended["summit"]["engine"] == cleared["summit"]["engine"] and not descended["official_rewards_allowed"], "The return lift preserves activation, earned XP, and local authority")
	_expect(Campaign.ambush_status(descended) == "won" and Campaign.encounter_status(descended, Encounter.TRIAL_ID) == "won", "The Summit checkpoint keeps earlier encounter outcomes")
	summit.free()

	var returned := _resume_campaign(progression, path)
	_expect(_party_marked(_button(returned, "CampaignTile4_5")) and _button(returned, "CampaignEngineLift").visible, "Resume after descending restores the Canal Rings lift")
	_expect(campaign.use_engine_lift().get("errors", []).has("summit_warning_requires_confirmation"), "Each ascent requires fresh confirmation")
	returned.free()
	_test_return_current(progression, campaign, path)

func _test_return_current(progression: ProgressionView, campaign: Campaign, path: String) -> void:
	var legacy: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(path))
	legacy.erase("return_current")
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(legacy))
	var initial := campaign.load_checkpoint()
	var xp: int = initial["progression"]["xp_per_member"]
	_expect(initial["return_current"] == ReturnCurrent.UNREAD and initial["summit"]["engine"]["active"], "A pre-quest activation save opens the inspection with prior progress intact")

	var view := _resume_campaign(progression, path)
	var journal := view.find_child("CampaignMentorBriefing", true, false) as Label
	var current := _button(view, "CampaignReturnCurrent")
	_expect(journal.text.contains("The Return Current") and not current.visible and not campaign.use_return_current(ReturnCurrent.READ_PRESSURE).get("ok", true), "The journal directs the party to the wheel and the reading requires reaching it")
	_walk_campaign_tiles(view, [SummitRoute.VENT_CELL])
	_expect(current.visible and current.text == "Read the return pressure", "The powered wheel offers the pressure reading")
	current.pressed.emit()
	var measured := campaign.load_checkpoint()
	_expect(measured["return_current"] == ReturnCurrent.MEASURED and measured["progression"] == initial["progression"], "The measurement saves without paying the filing reward")
	_expect(Campaign.return_current_action(measured, Campaign.BRIDGE_AUDIT_CELL).is_empty(), "The Warden requires the lock test as well as the reading")
	view.free()

	view = _resume_campaign(progression, path)
	current = _button(view, "CampaignReturnCurrent")
	_expect(campaign.load_checkpoint() == measured, "The pressure reading survives resume")
	_walk_campaign_tiles(view, [Vector2i(4, 3), SummitRoute.LOCK_CELL])
	_expect(current.visible and current.text == "Test the powered lock", "The far-bank lock can be tested after measuring pressure")
	current.pressed.emit()
	_expect(campaign.load_checkpoint()["return_current"] == ReturnCurrent.TESTED, "The lock test saves the completed inspection")
	_walk_campaign_tiles(view, [Campaign.BRIDGE_CELL, Campaign.BRIDGE_AUDIT_CELL])
	_expect(current.visible and current.text == "File the return-current report" and not campaign.use_return_current(ReturnCurrent.RIDE_TO_WHEEL).get("ok", true), "The audit desk can file the inspection before the carriage starts")
	_expect(not _button(view, "CampaignMissingLockkeeper").visible and not campaign.use_missing_lockkeeper(Lockkeeper.ACCEPT).get("ok", true), "The rescue requires the commissioned carriage")

	var before_file := FileAccess.get_file_as_string(path)
	_expect(DirAccess.make_dir_absolute(path + ".tmp") == OK, "The test can interrupt reporting")
	current.pressed.emit()
	_expect(FileAccess.get_file_as_string(path) == before_file and current.text == "File the return-current report", "An interrupted filing leaves the reward and carriage pending")
	_expect(DirAccess.remove_absolute(path + ".tmp") == OK, "The report can be filed again")
	current.pressed.emit()
	var filed := campaign.load_checkpoint()
	_expect(filed["return_current"] == ReturnCurrent.FILED and filed["progression"]["xp_per_member"] == xp + ReturnCurrent.REPORT_XP and not filed["official_rewards_allowed"], "Filing grants the local reward and commissions the carriage together")
	_expect(not campaign.use_return_current(ReturnCurrent.FILE).get("ok", true) and not campaign.use_return_current(ReturnCurrent.RIDE_TO_DESK).get("ok", true), "The audit desk rejects a duplicate report or the wrong carriage direction")
	_expect(current.visible and current.text.contains("to the pressure wheel"), "The audit desk displays the eastbound carriage")
	var at_desk := FileAccess.get_file_as_string(path)
	_expect(DirAccess.make_dir_absolute(path + ".tmp") == OK, "The test can interrupt a carriage checkpoint")
	current.pressed.emit()
	_expect(FileAccess.get_file_as_string(path) == at_desk and current.text.contains("to the pressure wheel"), "An interrupted ride leaves the party at the original stop")
	_expect(DirAccess.remove_absolute(path + ".tmp") == OK, "The carriage can be ridden again")
	current.pressed.emit()
	var east := campaign.load_checkpoint()
	_expect(east["zone"] == Campaign.CANAL_ZONE and east["travel"]["cell"] == {"x": SummitRoute.VENT_CELL.x, "y": SummitRoute.VENT_CELL.y}, "The carriage takes the party directly to the pressure wheel")
	view.free()

	view = _resume_campaign(progression, path)
	current = _button(view, "CampaignReturnCurrent")
	_expect(campaign.load_checkpoint() == east and current.visible and current.text.contains("to the audit desk"), "Resuming at the wheel offers the westbound trip")
	current.pressed.emit()
	var west := campaign.load_checkpoint()
	_expect(west["travel"]["cell"] == filed["travel"]["cell"] and west["progression"] == filed["progression"] and west["summit"] == initial["summit"], "The westbound trip preserves the reward and Engine history")
	view.free()
	_test_missing_lockkeeper(progression, campaign, path)

func _test_missing_lockkeeper(progression: ProgressionView, campaign: Campaign, path: String) -> void:
	var legacy: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(path))
	legacy.erase("missing_lockkeeper")
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(legacy))
	var initial := campaign.load_checkpoint()
	var xp: int = initial["progression"]["xp_per_member"]
	_expect(initial["missing_lockkeeper"] == Lockkeeper.UNSTARTED and initial["return_current"] == ReturnCurrent.FILED, "A pre-rescue save retains the active carriage and opens the new job")

	var view := _resume_campaign(progression, path)
	var rescue := _button(view, "CampaignMissingLockkeeper")
	var carriage := _button(view, "CampaignReturnCurrent")
	_expect(rescue.visible and rescue.text == "Look for the missing lockkeeper", "The Warden offers the rescue at the audit desk")
	rescue.pressed.emit()
	carriage.pressed.emit()
	_expect(rescue.visible and rescue.text == "Enter the lower pump gallery", "The pressure wheel offers the commissioned hatch")
	rescue.pressed.emit()
	var gallery := campaign.load_checkpoint()
	var heading := view.find_child("CampaignHeading", true, false) as Label
	_expect(gallery["zone"] == Lockkeeper.ZONE and heading.text == "Lower Pump Gallery", "Entering switches to the pump gallery map")
	_walk_campaign_tiles(view, [Vector2i(1, 2)])
	_expect(_button(view, "CampaignTile2_2").disabled and campaign.move_to(Lockkeeper.FLOODED_AISLE).get("errors", []).has("pump_gallery_aisle_flooded"), "The flooded aisle blocks crossing in the map and campaign command")
	var before_drain := FileAccess.get_file_as_string(path)
	var flooded_save: Dictionary = JSON.parse_string(before_drain)
	flooded_save["travel"]["cell"] = {"x": 3, "y": 2}
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(flooded_save))
	_expect(campaign.load_checkpoint().get("errors", []).has("pump_gallery_checkpoint_invalid"), "A saved position beyond the flooded aisle requires draining it")
	FileAccess.open(path, FileAccess.WRITE).store_string(before_drain)

	_walk_campaign_tiles(view, [Lockkeeper.DRAIN_CONTROL])
	_expect(rescue.visible and rescue.text == "Open the drain bypass", "The intake control drains the blocked aisle")
	rescue.pressed.emit()
	_walk_campaign_tiles(view, [Vector2i(1, 2), Lockkeeper.FLOODED_AISLE, Vector2i(3, 2), Lockkeeper.WATCH_PLATFORM])
	_expect(rescue.visible and rescue.text == "Escort the lockkeeper", "Draining the aisle gives access to the stranded lockkeeper")
	rescue.pressed.emit()
	var escorting := campaign.load_checkpoint()
	_expect(escorting["missing_lockkeeper"] == Lockkeeper.ESCORTING and escorting["progression"] == initial["progression"], "Reaching the lockkeeper records the escort before the report reward")
	view.free()

	view = _resume_campaign(progression, path)
	rescue = _button(view, "CampaignMissingLockkeeper")
	carriage = _button(view, "CampaignReturnCurrent")
	var journal := view.find_child("CampaignMentorBriefing", true, false) as Label
	_expect(campaign.load_checkpoint() == escorting and journal.text.contains("The lockkeeper is with you"), "The escort and drained gallery survive resume")
	_walk_campaign_tiles(view, [Vector2i(3, 2), Lockkeeper.FLOODED_AISLE, Vector2i(1, 2), Lockkeeper.ENTRY])
	rescue.pressed.emit()
	var waiting := campaign.load_checkpoint()
	_expect(waiting["zone"] == Campaign.CANAL_ZONE and waiting["missing_lockkeeper"] == Lockkeeper.AT_CARRIAGE and waiting["travel"]["cell"] == {"x": 4, "y": 4}, "Leaving the gallery brings the lockkeeper to the pressure wheel")

	_walk_campaign_tiles(view, [Vector2i(4, 3), SummitRoute.LOCK_CELL, Campaign.BRIDGE_CELL, Campaign.BRIDGE_AUDIT_CELL])
	_expect(not rescue.visible and not campaign.use_missing_lockkeeper(Lockkeeper.FILE).get("ok", true), "Walking to the Warden alone cannot count as a safe handoff")
	carriage.pressed.emit()
	var before_ride := FileAccess.get_file_as_string(path)
	_expect(DirAccess.make_dir_absolute(path + ".tmp") == OK, "The test can interrupt the escorted carriage ride")
	carriage.pressed.emit()
	_expect(FileAccess.get_file_as_string(path) == before_ride and campaign.load_checkpoint() == waiting, "An interrupted carriage ride leaves both the party and lockkeeper at the wheel")
	_expect(DirAccess.remove_absolute(path + ".tmp") == OK, "The escorted ride can be retried")
	carriage.pressed.emit()
	var delivered := campaign.load_checkpoint()
	_expect(delivered["missing_lockkeeper"] == Lockkeeper.AT_DESK and delivered["travel"]["cell"] == initial["travel"]["cell"] and delivered["progression"] == initial["progression"], "The westbound carriage saves both arrivals before paying the report reward")
	view.free()

	view = _resume_campaign(progression, path)
	rescue = _button(view, "CampaignMissingLockkeeper")
	_expect(campaign.load_checkpoint() == delivered and rescue.visible and rescue.text == "Report the rescue", "The Warden's handoff survives resume at the audit desk")
	_expect(not _button(view, "CampaignWaterWrit").is_visible_in_tree() and not campaign.use_water_writ(WaterWrit.ENTER).get("ok", true), "The records office requires the filed rescue")
	rescue.pressed.emit()
	var filed_rescue := campaign.load_checkpoint()
	_expect(filed_rescue["missing_lockkeeper"] == Lockkeeper.FILED and filed_rescue["progression"]["xp_per_member"] == xp + Lockkeeper.REPORT_XP and not filed_rescue["official_rewards_allowed"], "Reporting remembers the rescue and adds local experience once")
	_expect(not campaign.use_missing_lockkeeper(Lockkeeper.FILE).get("ok", true) and _button(view, "CampaignReturnCurrent").visible, "A repeated report is rejected and the carriage remains available")
	view.free()
	_test_water_writ(progression, campaign, path)

func _test_water_writ(progression: ProgressionView, campaign: Campaign, path: String) -> void:
	var legacy: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(path))
	legacy.erase("water_writ")
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(legacy))
	var initial := campaign.load_checkpoint()
	_expect(initial["water_writ"] == WaterWrit.INITIAL_PROGRESS and initial["missing_lockkeeper"] == Lockkeeper.FILED, "A pre-writ save retains the rescue and unlocks the records office")

	var view := _resume_campaign(progression, path)
	var action := _button(view, "CampaignWaterWrit")
	var alternate := _button(view, "CampaignWaterWritAlternate")
	_expect(action.is_visible_in_tree() and action.text == "Enter the Canal Records Office", "The audit desk offers the records office after the rescue")
	action.pressed.emit()
	_expect(campaign.load_checkpoint()["zone"] == WaterWrit.ZONE, "Entering loads the Canal Records Office")
	_walk_campaign_tiles(view, [Vector2i(1, 2), WaterWrit.RELIEF_ROSTER])
	_expect(action.is_visible_in_tree() and action.text == "Read the relief roster", "The relief roster is readable from its desk")
	action.pressed.emit()
	_walk_campaign_tiles(view, [Vector2i(1, 2), WaterWrit.REVIEW_DESK])
	_expect(not action.is_visible_in_tree() and not campaign.use_water_writ(WaterWrit.RELIEF, true).get("ok", true), "Authorization requires the freight tally as well")
	_walk_campaign_tiles(view, [Vector2i(2, 3), WaterWrit.FREIGHT_TALLY])
	action.pressed.emit()
	_walk_campaign_tiles(view, [Vector2i(1, 2), WaterWrit.REVIEW_DESK])
	_expect(action.is_visible_in_tree() and alternate.is_visible_in_tree(), "Both authorizations are available after reading the claims")
	var before_choice := FileAccess.get_file_as_string(path)
	var unissued: Dictionary = JSON.parse_string(before_choice)
	unissued["travel"]["cell"] = {"x": 4, "y": 2}
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(unissued))
	_expect(campaign.load_checkpoint().get("errors", []).has("water_writ_gate_closed"), "A saved position beyond the gates requires an authorization")
	FileAccess.open(path, FileAccess.WRITE).store_string(before_choice)
	view.free()

	_test_water_writ_route(progression, campaign, path, WaterWrit.RELIEF)
	FileAccess.open(path, FileAccess.WRITE).store_string(before_choice)
	_test_water_writ_route(progression, campaign, path, WaterWrit.FREIGHT)
	_test_counterseal(progression, campaign, path)

func _test_water_writ_route(progression: ProgressionView, campaign: Campaign, path: String, route: String) -> void:
	var initial := campaign.load_checkpoint()
	var before_choice := FileAccess.get_file_as_string(path)
	var other := WaterWrit.FREIGHT if route == WaterWrit.RELIEF else WaterWrit.RELIEF
	var view := _resume_campaign(progression, path)
	var choice_button := _button(view, "CampaignWaterWrit" if route == WaterWrit.RELIEF else "CampaignWaterWritAlternate")
	var warning := view.find_child("CampaignWaterWritWarning", true, false) as ConfirmationDialog
	_expect(campaign.use_water_writ(route).get("errors", []).has("water_writ_choice_requires_confirmation"), "Issuing the writ requires explicit confirmation")
	choice_button.pressed.emit()
	_expect(warning.visible and warning.dialog_text.replace("\n", " ").contains(WaterWrit.DESTINATIONS[route]), "The confirmation names the actual passage destination")
	warning.get_cancel_button().pressed.emit()
	_expect(FileAccess.get_file_as_string(path) == before_choice, "Declining preserves both choices and the evidence")
	if route == WaterWrit.RELIEF:
		_expect(DirAccess.make_dir_absolute(path + ".tmp") == OK, "The test can interrupt authorization")
		choice_button.pressed.emit()
		warning.get_ok_button().pressed.emit()
		_expect(FileAccess.get_file_as_string(path) == before_choice and choice_button.is_visible_in_tree(), "An interrupted authorization preserves both choices")
		_expect(DirAccess.remove_absolute(path + ".tmp") == OK, "The authorization can be retried")
	choice_button.pressed.emit()
	warning.get_ok_button().pressed.emit()
	var issued := campaign.load_checkpoint()
	_expect(issued["water_writ"]["route"] == route and issued["progression"] == initial["progression"], "Authorizing the passage saves the route before its reward")
	_expect(not campaign.use_water_writ(other, true).get("ok", true) and Campaign.water_writ_actions(issued, WaterWrit.PASSAGE).is_empty(), "The authorization stays fixed and the exterior passage requires filing")
	view.free()

	view = _resume_campaign(progression, path)
	_expect(campaign.load_checkpoint() == issued, "The authorization and review position survive resume")
	var gate: Vector2i = WaterWrit.GATES[route]
	var closed_gate: Vector2i = WaterWrit.GATES[other]
	_walk_campaign_tiles(view, [Vector2i(2, closed_gate.y)])
	_expect(_button(view, "CampaignTile%d_%d" % [closed_gate.x, closed_gate.y]).disabled and campaign.move_to(closed_gate).get("errors", []).has("water_writ_gate_closed"), "The other gate stays closed under the issued authorization")
	_walk_campaign_tiles(view, [WaterWrit.REVIEW_DESK, Vector2i(2, gate.y), gate, Vector2i(4, gate.y), Vector2i(5, gate.y), WaterWrit.REGISTER])
	var action := _button(view, "CampaignWaterWrit")
	_expect(action.is_visible_in_tree() and action.text == "File the Water Writ", "The authorized gate leads to the passage register")
	_expect(not _button(view, "CampaignCounterseal").visible and not campaign.use_counterseal(Counterseal.ENTER).get("ok", true), "The Sealhouse requires a filed writ")
	action.pressed.emit()
	var filed := campaign.load_checkpoint()
	_expect(filed["water_writ"]["filed"] and filed["progression"]["xp_per_member"] == initial["progression"]["xp_per_member"] + WaterWrit.REPORT_XP and not filed["official_rewards_allowed"], "Filing opens the route and grants local XP once")
	_expect(not campaign.use_water_writ(WaterWrit.FILE).get("ok", true), "The same writ cannot be filed twice")
	_walk_campaign_tiles(view, [WaterWrit.PASSAGE])
	_expect(action.is_visible_in_tree() and action.text.contains(WaterWrit.DESTINATIONS[route]), "The office advertises the authorized passage")
	action.pressed.emit()

	var outside := campaign.load_checkpoint()
	var stop := Campaign.CANAL_ENTRY if route == WaterWrit.RELIEF else SummitRoute.LOCK_CELL
	var other_stop := SummitRoute.LOCK_CELL if route == WaterWrit.RELIEF else Campaign.CANAL_ENTRY
	_expect(outside["zone"] == Campaign.CANAL_ZONE and outside["travel"]["cell"] == {"x": stop.x, "y": stop.y}, "The chosen passage leads to its exact Canal Rings stop")
	_expect(Campaign.water_writ_actions(outside, other_stop).is_empty(), "The unused destination has no passage back to the office")
	view.free()

	view = _resume_campaign(progression, path)
	action = _button(view, "CampaignWaterWrit")
	_expect(campaign.load_checkpoint() == outside and action.is_visible_in_tree(), "The selected stop can reopen the passage after resume")
	action.pressed.emit()
	var reentered := campaign.load_checkpoint()
	_expect(reentered["zone"] == WaterWrit.ZONE and reentered["travel"]["cell"] == {"x": WaterWrit.PASSAGE.x, "y": WaterWrit.PASSAGE.y} and reentered["progression"] == filed["progression"], "The authorized passage works in both directions without repeating its reward")
	view.free()

func _test_counterseal(progression: ProgressionView, campaign: Campaign, path: String) -> void:
	var legacy: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(path))
	legacy.erase("counterseal")
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(legacy))
	var initial := campaign.load_checkpoint()
	var xp: int = initial["progression"]["xp_per_member"]
	_expect(initial["counterseal"] == Counterseal.INITIAL_PROGRESS and initial["water_writ"]["filed"], "An older filed writ opens the Sealhouse")

	var view := _resume_campaign(progression, path)
	_walk_campaign_tiles(view, [WaterWrit.REGISTER])
	var action := _button(view, "CampaignCounterseal")
	_expect(action.visible and action.text == "Enter the Sealhouse", "The passage register offers Sealhouse access")
	action.pressed.emit()
	var approach := [Vector2i(1, 2), Counterseal.BAILIFF_POST]
	_expect(campaign.load_checkpoint()["zone"] == Counterseal.ZONE, "Entering loads the Sealhouse")
	_walk_campaign_tiles(view, approach)
	_expect(_button(view, "CampaignTile3_2").disabled and campaign.move_to(Counterseal.PRESS_GATE).get("errors", []).has("sealhouse_press_gate_closed"), "The Bailiff blocks the press gate")
	var before_battle := FileAccess.get_file_as_string(path)
	_expect(campaign.use_counterseal(Counterseal.CHALLENGE).get("errors", []).has("counterseal_challenge_requires_confirmation"), "Challenging the Bailiff requires consent")
	action.pressed.emit()
	var warning := view.find_child("CampaignSealBailiffWarning", true, false) as ConfirmationDialog
	_expect(warning.visible and warning.dialog_text.replace("\n", " ").contains("three tiles") and warning.dialog_text.replace("\n", " ").contains("entrance"), "The warning explains the attack range and retreat consequence")
	warning.get_cancel_button().pressed.emit()
	_expect(FileAccess.get_file_as_string(path) == before_battle, "Declining leaves the party at the post")
	action.pressed.emit()
	warning.get_ok_button().pressed.emit()
	var battle: Dictionary = campaign.load_checkpoint()["encounter"]
	_expect(battle["id"] == Encounter.SEAL_BAILIFF_ID and battle["units"][battle["opponent"]]["reach"] == 3 and battle["blocked_cells"] == Encounter.SEALHOUSE_BLOCKERS, "The Sealhouse board loads its Bailiff and cover")
	_button(view, "ArchiveGuard").pressed.emit()
	var mid_fight := campaign.load_checkpoint()
	var fight_save := FileAccess.get_file_as_string(path)
	var misplaced: Dictionary = JSON.parse_string(fight_save)
	misplaced["travel"]["cell"] = {"x": 1, "y": 2}
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(misplaced))
	_expect(campaign.load_checkpoint().get("errors", []).has("counterseal_checkpoint_invalid"), "An active Bailiff fight must resume at the post")
	FileAccess.open(path, FileAccess.WRITE).store_string(fight_save)
	view.free()

	view = _resume_campaign(progression, path)
	_expect(campaign.load_checkpoint() == mid_fight, "The Bailiff's active tactical turn and party stats survive resume")
	battle = mid_fight["encounter"]
	for turn in range(48):
		if battle["status"] != "active":
			break
		_button(view, "ArchiveGuard").pressed.emit()
		battle = campaign.load_checkpoint()["encounter"]
	var defeated := campaign.load_checkpoint()
	_expect(battle["status"] in ["defeated", "withdrawn"] and defeated["travel"]["cell"] == {"x": Counterseal.ENTRY.x, "y": Counterseal.ENTRY.y} and defeated["progression"] == initial["progression"], "Losing returns the party to the entrance without a reward")
	_walk_campaign_tiles(view, approach)
	action = _button(view, "CampaignCounterseal")
	warning = view.find_child("CampaignSealBailiffWarning", true, false) as ConfirmationDialog
	_expect(action.visible and action.text == "Retry the Seal Bailiff", "The Bailiff can be retried")
	action.pressed.emit()
	warning.get_ok_button().pressed.emit()

	_fight_toward_opponent(view, campaign)
	var won := campaign.load_checkpoint()
	_expect(Campaign.encounter_status(won, Encounter.SEAL_BAILIFF_ID) == "won" and not _button(view, "CampaignTile3_2").disabled and won["progression"] == initial["progression"], "Victory opens the press gate while the report reward stays pending")
	_walk_campaign_tiles(view, [Counterseal.PRESS_GATE, Vector2i(4, 2), Counterseal.PRESS])
	_expect(action.visible and action.text == "Take the counterseal impression", "The recovered press can make the impression")
	action.pressed.emit()
	_walk_campaign_tiles(view, [Vector2i(4, 2), Counterseal.PRESS_GATE, Counterseal.BAILIFF_POST, Vector2i(1, 2), Counterseal.ENTRY])
	action.pressed.emit()
	var recovered := campaign.load_checkpoint()
	_expect(recovered["zone"] == WaterWrit.ZONE and recovered["counterseal"]["impression"] and recovered["progression"] == initial["progression"], "Returning to the passage register preserves the impression before filing")
	view.free()

	view = _resume_campaign(progression, path)
	action = _button(view, "CampaignCounterseal")
	_expect(campaign.load_checkpoint() == recovered and action.visible and action.text == "File the counterseal", "The recovered impression survives resume")
	_expect(not _button(view, "CampaignCanalDispatch").visible and not campaign.use_canal_dispatch(CanalDispatch.COLLECT).get("ok", true), "The register requires the filed counterseal before issuing a dispatch")
	var before_file := FileAccess.get_file_as_string(path)
	_expect(DirAccess.make_dir_absolute(path + ".tmp") == OK, "The test can interrupt counterseal filing")
	action.pressed.emit()
	_expect(FileAccess.get_file_as_string(path) == before_file and action.text == "File the counterseal", "An interrupted filing preserves the impression and pending reward")
	_expect(DirAccess.remove_absolute(path + ".tmp") == OK, "Counterseal filing can be retried")
	action.pressed.emit()
	var filed := campaign.load_checkpoint()
	_expect(Counterseal.filed(filed["counterseal"]) and filed["progression"]["xp_per_member"] == xp + Counterseal.REPORT_XP and not filed["official_rewards_allowed"], "Filing grants the local counterseal reward once")
	_expect(not campaign.use_counterseal(Counterseal.FILE).get("ok", true) and filed["water_writ"] == initial["water_writ"] and action.text == "Enter the Sealhouse", "The filed choice and cleared Sealhouse remain available")
	view.free()
	_test_canal_dispatch(progression, campaign, path)

func _test_canal_dispatch(progression: ProgressionView, campaign: Campaign, path: String) -> void:
	var legacy: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(path))
	legacy.erase("canal_dispatch")
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(legacy))
	var initial := campaign.load_checkpoint()
	_expect(initial["canal_dispatch"] == CanalDispatch.UNISSUED and Counterseal.filed(initial["counterseal"]), "An older filed counterseal can start the dispatch")
	_test_canal_dispatch_route(progression, campaign, path)

	# Use the same completed Counterseal checkpoint with the other valid writ outcome.
	legacy["water_writ"]["route"] = WaterWrit.RELIEF if initial["water_writ"]["route"] == WaterWrit.FREIGHT else WaterWrit.FREIGHT
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(legacy))
	_test_canal_dispatch_route(progression, campaign, path)
	_test_dry_quays_manifest(progression, campaign, path)

func _test_canal_dispatch_route(progression: ProgressionView, campaign: Campaign, path: String) -> void:
	var initial := campaign.load_checkpoint()
	var route: String = initial["water_writ"]["route"]
	var stop := Campaign.CANAL_ENTRY if route == WaterWrit.RELIEF else SummitRoute.LOCK_CELL
	var other_stop := SummitRoute.LOCK_CELL if route == WaterWrit.RELIEF else Campaign.CANAL_ENTRY
	var stop_position := {"x": stop.x, "y": stop.y}
	var desk: Vector2i = CanalDispatch.DESKS[route]
	var other_desk := CanalDispatch.FREIGHT_DESK if route == WaterWrit.RELIEF else CanalDispatch.RELIEF_DESK
	var view := _resume_campaign(progression, path)
	var action := _button(view, "CampaignCanalDispatch")
	_expect(action.visible and action.text == "Collect the sealed dispatch", "The passage register issues the packet")
	action.pressed.emit()
	var issued := campaign.load_checkpoint()
	_expect(issued["canal_dispatch"] == CanalDispatch.ISSUED and issued["progression"] == initial["progression"], "Collecting the packet saves the objective without a delivery reward")

	_walk_campaign_tiles(view, [WaterWrit.PASSAGE])
	_button(view, "CampaignWaterWrit").pressed.emit()
	var departure := campaign.load_checkpoint()
	_expect(departure["travel"]["cell"] == stop_position and action.visible and Campaign.canal_dispatch_action(departure, other_stop).is_empty(), "Only the authorized Canal Rings stop offers the skiff")
	_expect(campaign.use_canal_dispatch(CanalDispatch.DEPART).get("errors", []).has("canal_dispatch_departure_requires_confirmation"), "The skiff departure requires confirmation")
	var before_departure := FileAccess.get_file_as_string(path)
	action.pressed.emit()
	var warning := view.find_child("CampaignCanalDispatchWarning", true, false) as ConfirmationDialog
	_expect(warning.visible and warning.dialog_text.replace("\n", " ").contains(WaterWrit.DESTINATIONS[route]), "The sailing warning names the return stop")
	warning.get_cancel_button().pressed.emit()
	_expect(FileAccess.get_file_as_string(path) == before_departure, "Canceling keeps the party and packet at the stop")
	action.pressed.emit()
	warning.get_ok_button().pressed.emit()
	var landed := campaign.load_checkpoint()
	var heading := view.find_child("CampaignHeading", true, false) as Label
	_expect(landed["zone"] == CanalDispatch.ZONE and heading.text == CanalDispatch.TITLE and landed["canal_dispatch"] == CanalDispatch.ISSUED, "The skiff lands at the depot with the packet")
	if route == WaterWrit.FREIGHT:
		action.pressed.emit()
		_expect(campaign.load_checkpoint() == departure, "Early recall returns to the exact stop with the packet intact")
		action.pressed.emit()
		warning.get_ok_button().pressed.emit()

	_walk_campaign_tiles(view, [Vector2i(1, 2), Vector2i(2, 2)])
	_expect(_button(view, "CampaignTile3_2").disabled and campaign.move_to(CanalDispatch.SWING_GATE).get("errors", []).has("outer_sluice_gate_closed"), "Receiving desks require the berth signal")
	_walk_campaign_tiles(view, [CanalDispatch.SIGNAL_POST])
	_expect(action.visible and action.text == "Raise the berth signal", "The berth post controls the swing gate")
	action.pressed.emit()
	var signalled := campaign.load_checkpoint()
	view.free()

	view = _resume_campaign(progression, path)
	action = _button(view, "CampaignCanalDispatch")
	_expect(campaign.load_checkpoint() == signalled and signalled["canal_dispatch"] == CanalDispatch.SIGNALLED, "The packet and open gate survive resume at the signal post")
	_walk_campaign_tiles(view, [Vector2i(2, 2), CanalDispatch.SWING_GATE, DryQuays.DEPOT_WALKWAY])
	_expect(not _button(view, "CampaignDryQuays").visible and not campaign.use_dry_quays(DryQuays.ENTER).get("ok", true), "The walkway requires dispatch delivery")
	_walk_campaign_tiles(view, [Vector2i(5, 2), other_desk])
	_expect(not action.visible and not campaign.use_canal_dispatch(CanalDispatch.DELIVER).get("ok", true), "The other receiving desk cannot claim the packet")
	_walk_campaign_tiles(view, [Vector2i(5, 2), desk])
	_expect(action.visible and action.text == "Deliver the dispatch", "The receiving clerk named by the writ accepts the packet")
	if route == WaterWrit.RELIEF:
		var before_delivery := FileAccess.get_file_as_string(path)
		_expect(DirAccess.make_dir_absolute(path + ".tmp") == OK, "The test can interrupt dispatch handoff")
		action.pressed.emit()
		_expect(FileAccess.get_file_as_string(path) == before_delivery and action.visible, "Interrupted delivery preserves both the packet and its pending reward")
		_expect(DirAccess.remove_absolute(path + ".tmp") == OK, "The dispatch handoff can be retried")
	action.pressed.emit()

	var delivered := campaign.load_checkpoint()
	_expect(delivered["canal_dispatch"] == CanalDispatch.DELIVERED and delivered["progression"]["xp_per_member"] == initial["progression"]["xp_per_member"] + CanalDispatch.REPORT_XP and not delivered["official_rewards_allowed"], "Delivery saves the receipt and awards local XP once")
	_expect(not campaign.use_canal_dispatch(CanalDispatch.DELIVER).get("ok", true), "The packet cannot earn a second reward")
	_walk_campaign_tiles(view, [Vector2i(5, 2), Vector2i(4, 2), CanalDispatch.SWING_GATE, Vector2i(2, 2), Vector2i(1, 2), CanalDispatch.LANDING])
	action.pressed.emit()
	var returned := campaign.load_checkpoint()
	view.free()

	view = _resume_campaign(progression, path)
	action = _button(view, "CampaignCanalDispatch")
	_expect(campaign.load_checkpoint() == returned and returned["travel"]["cell"] == stop_position and returned["progression"] == delivered["progression"] and action.visible, "The return stop and continuing skiff service survive delivery and resume")
	view.free()

func _test_dry_quays_manifest(progression: ProgressionView, campaign: Campaign, path: String) -> void:
	var legacy: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(path))
	legacy.erase("dry_quays")
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(legacy))
	var initial := campaign.load_checkpoint()
	var xp: int = initial["progression"]["xp_per_member"]
	_expect(initial["dry_quays"] == DryQuays.INITIAL_PROGRESS and initial["canal_dispatch"] == CanalDispatch.DELIVERED, "An older delivered dispatch opens the Dry Quays route")

	var view := _resume_campaign(progression, path)
	_button(view, "CampaignCanalDispatch").pressed.emit()
	var departure := view.find_child("CampaignCanalDispatchWarning", true, false) as ConfirmationDialog
	departure.get_ok_button().pressed.emit()
	_walk_campaign_tiles(view, [Vector2i(1, 2), Vector2i(2, 2), CanalDispatch.SWING_GATE, DryQuays.DEPOT_WALKWAY])
	var action := _button(view, "CampaignDryQuays")
	_expect(action.visible and action.text == "Continue to Dry Quays", "The depot walkway opens after either dispatch is delivered")
	action.pressed.emit()
	var heading := view.find_child("CampaignHeading", true, false) as Label
	_expect(campaign.load_checkpoint()["zone"] == DryQuays.ZONE and heading.text == "Dry Quays" and action.text == "Return to Outer Sluice Depot", "The quay loads at the marked return walkway")
	_walk_campaign_tiles(view, [DryQuays.FACTOR])
	_expect(action.visible and action.text == "Speak with the quay factor", "The factor commissions the manifest recovery")
	action.pressed.emit()
	var approach := [DryQuays.FACTOR, Vector2i(2, 2), DryQuays.MUSTER_GATE]
	_walk_campaign_tiles(view, approach.slice(1))
	_expect(_button(view, "CampaignTile4_2").disabled and campaign.move_to(Vector2i(4, 2)).get("errors", []).has("dry_quays_muster_gate_closed"), "The Pressure Agent blocks access to the loading table")
	var before_fight := FileAccess.get_file_as_string(path)
	_expect(campaign.use_dry_quays(DryQuays.CONFRONT).get("errors", []).has("dry_quays_confront_requires_confirmation"), "The fight requires confirmation at the gate")
	action.pressed.emit()
	var warning := view.find_child("CampaignDryQuaysWarning", true, false) as ConfirmationDialog
	_expect(warning.visible and warning.dialog_text.replace("\n", " ").contains("cargo stacks"), "The warning explains the terrain and retreat")
	warning.get_cancel_button().pressed.emit()
	_expect(FileAccess.get_file_as_string(path) == before_fight, "Canceling preserves the checkpoint at the gate")
	action.pressed.emit()
	warning.get_ok_button().pressed.emit()

	var battle: Dictionary = campaign.load_checkpoint()["encounter"]
	_expect(battle["id"] == Encounter.QUAY_ID and battle["blocked_cells"] == Encounter.QUAY_BLOCKERS, "The Quay Pressure Agent loads its cargo-stack board")
	_button(view, "ArchiveGuard").pressed.emit()
	var paused := campaign.load_checkpoint()
	view.free()
	view = _resume_campaign(progression, path)
	_expect(campaign.load_checkpoint() == paused, "The active quay encounter and tactics survive resume")
	battle = paused["encounter"]
	for turn in range(48):
		if battle["status"] != "active":
			break
		_button(view, "ArchiveGuard").pressed.emit()
		battle = campaign.load_checkpoint()["encounter"]
	var retreated := campaign.load_checkpoint()
	_expect(battle["status"] in ["defeated", "withdrawn"] and retreated["travel"]["cell"] == {"x": DryQuays.ENTRY.x, "y": DryQuays.ENTRY.y} and retreated["progression"] == initial["progression"], "Defeat leaves the dock accessible and preserves prior XP")

	_walk_campaign_tiles(view, approach)
	action = _button(view, "CampaignDryQuays")
	_expect(action.text == "Retry the Quay Pressure Agent", "The guard remains challengeable after retreat")
	action.pressed.emit()
	warning = view.find_child("CampaignDryQuaysWarning", true, false) as ConfirmationDialog
	warning.get_ok_button().pressed.emit()
	_fight_toward_opponent(view, campaign)
	var won := campaign.load_checkpoint()
	_expect(Campaign.encounter_status(won, Encounter.QUAY_ID) == "won" and not _button(view, "CampaignTile4_2").disabled and won["progression"] == initial["progression"], "Victory opens the loading table before any manifest reward")
	_walk_campaign_tiles(view, [Vector2i(4, 2), DryQuays.MANIFEST])
	_expect(action.visible and action.text == "Copy the cargo manifest", "The manifest is available at the cleared loading table")
	action.pressed.emit()
	_walk_campaign_tiles(view, [Vector2i(4, 2), DryQuays.MUSTER_GATE, Vector2i(2, 2), DryQuays.FACTOR])
	var copied := campaign.load_checkpoint()
	view.free()

	view = _resume_campaign(progression, path)
	action = _button(view, "CampaignDryQuays")
	_expect(campaign.load_checkpoint() == copied and action.visible and action.text == "Report the cargo manifest", "The manifest and report location survive resume")
	_expect(Campaign.cedar_spine_action(copied, DryQuays.CEDAR_GATE).is_empty(), "The frontier gate requires the filed manifest")
	var before_report := FileAccess.get_file_as_string(path)
	_expect(DirAccess.make_dir_absolute(path + ".tmp") == OK, "The test can interrupt the manifest handoff")
	action.pressed.emit()
	_expect(FileAccess.get_file_as_string(path) == before_report and action.visible, "An interrupted handoff preserves the manifest and pending reward")
	_expect(DirAccess.remove_absolute(path + ".tmp") == OK, "The handoff can be retried")
	action.pressed.emit()
	var filed := campaign.load_checkpoint()
	var journal := view.find_child("CampaignMentorBriefing", true, false) as Label
	_expect(filed["dry_quays"]["manifest_reported"] and filed["progression"]["xp_per_member"] == xp + DryQuays.REPORT_XP and journal.text.contains("Cedar Spine"), "Reporting grants XP once and identifies the next lead")
	_expect(not campaign.use_dry_quays(DryQuays.REPORT_MANIFEST).get("ok", true) and not filed["official_rewards_allowed"], "The same dispatch cannot earn another report reward")
	_walk_campaign_tiles(view, [DryQuays.ENTRY])
	action.pressed.emit()
	var returned := campaign.load_checkpoint()
	_expect(returned["zone"] == CanalDispatch.ZONE and returned["travel"]["cell"] == {"x": DryQuays.DEPOT_WALKWAY.x, "y": DryQuays.DEPOT_WALKWAY.y} and returned["dry_quays"] == filed["dry_quays"], "The return walkway preserves the filed cargo record")
	view.free()
	_test_cedar_spine(progression, campaign, path)

func _test_cedar_spine(progression: ProgressionView, campaign: Campaign, path: String) -> void:
	var legacy: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(path))
	legacy.erase("cedar_spine")
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(legacy))
	var initial := campaign.load_checkpoint()
	var xp: int = initial["progression"]["xp_per_member"]
	_expect(initial["dry_quays"]["manifest_reported"] and initial["cedar_spine"] == CedarSpine.INITIAL_PROGRESS, "An older filed manifest opens the Cedar Spine expedition")

	var view := _resume_campaign(progression, path)
	_button(view, "CampaignDryQuays").pressed.emit()
	_walk_campaign_tiles(view, [DryQuays.FACTOR, Vector2i(2, 2), DryQuays.MUSTER_GATE, Vector2i(4, 2), DryQuays.MANIFEST, Vector2i(5, 1), DryQuays.CEDAR_GATE])
	var action := _button(view, "CampaignCedarSpine")
	_expect(action.visible and action.text == "Enter Cedar Spine", "The filed manifest opens the frontier gate beyond the loading table")
	_expect(campaign.use_cedar_spine(CedarSpine.ENTER).get("errors", []).has("cedar_spine_requires_confirmation"), "Crossing the frontier requires consent")
	var before_crossing := FileAccess.get_file_as_string(path)
	action.pressed.emit()
	var warning := view.find_child("CampaignCedarWarning", true, false) as ConfirmationDialog
	_expect(warning.visible and warning.dialog_text.replace("\n", " ").contains("war zone") and warning.dialog_text.replace("\n", " ").contains("regroups"), "The crossing warning explains the zone and retreat consequence")
	warning.get_cancel_button().pressed.emit()
	_expect(FileAccess.get_file_as_string(path) == before_crossing, "Declining keeps the party at the Dry Quays gate")
	action.pressed.emit()
	warning.get_ok_button().pressed.emit()
	var heading := view.find_child("CampaignHeading", true, false) as Label
	_expect(campaign.load_checkpoint()["zone"] == CedarSpine.ZONE and heading.text == "Cedar Spine" and action.text == "Return to Dry Quays", "The expedition lands at a usable return gate")

	_walk_campaign_tiles(view, [Vector2i(1, 2), Vector2i(2, 2)])
	_expect(_button(view, "CampaignTile3_2").disabled and campaign.move_to(CedarSpine.CAMP).get("errors", []).has("cedar_spine_trail_closed"), "The camp approach requires a charted trail")
	_walk_campaign_tiles(view, [CedarSpine.LOOKOUT])
	_expect(action.visible and action.text == "Chart the caravan trail", "The ridge lookout can chart the route")
	action.pressed.emit()
	_walk_campaign_tiles(view, [Vector2i(2, 2), CedarSpine.CAMP])
	_expect(action.visible and action.text == "Confront the Cedar Marauder" and _button(view, "CampaignTile4_2").disabled, "The chart opens the camp while the marauder holds the landing trail")
	action.pressed.emit()
	var battle: Dictionary = campaign.load_checkpoint()["encounter"]
	_expect(battle["id"] == Encounter.MARAUDER_ID and battle["blocked_cells"] == Encounter.MARAUDER_BLOCKERS, "The camp loads the marauder and fallen timber")
	_button(view, "ArchiveGuard").pressed.emit()
	var paused := campaign.load_checkpoint()
	view.free()

	view = _resume_campaign(progression, path)
	_expect(campaign.load_checkpoint() == paused, "The chart and mid-fight tactical checkpoint survive resume")
	battle = paused["encounter"]
	for turn in range(48):
		if battle["status"] != "active":
			break
		_button(view, "ArchiveGuard").pressed.emit()
		battle = campaign.load_checkpoint()["encounter"]
	var retreated := campaign.load_checkpoint()
	_expect(battle["status"] in ["defeated", "withdrawn"] and retreated["travel"]["cell"] == {"x": CedarSpine.ENTRY.x, "y": CedarSpine.ENTRY.y} and retreated["cedar_spine"]["trail_charted"] and retreated["progression"] == initial["progression"], "Defeat regroups at the gate with the chart and prior progress")
	_walk_campaign_tiles(view, [Vector2i(1, 2), Vector2i(2, 2), CedarSpine.CAMP])
	action = _button(view, "CampaignCedarSpine")
	_expect(action.visible and action.text == "Retry the marauder camp encounter", "The camp can be retried after regrouping")
	action.pressed.emit()
	_fight_toward_opponent(view, campaign)
	var won := campaign.load_checkpoint()
	_expect(Campaign.encounter_status(won, Encounter.MARAUDER_ID) == "won" and not _button(view, "CampaignTile4_2").disabled, "Victory opens the landing trail")
	_walk_campaign_tiles(view, [Vector2i(4, 2), Vector2i(5, 2), CedarSpine.LANDING])
	_expect(action.visible and action.text == "Speak with the relocated households", "The delegates are reachable at the landing")
	action.pressed.emit()
	var found := campaign.load_checkpoint()
	_expect(found["cedar_spine"]["houses_found"] and found["progression"] == initial["progression"], "Speaking with the delegates records their account before the reward")
	_expect(Campaign.cedar_spine_action(found, Wilderness.PATROL_CELL).is_empty(), "The optional detours require the filed expedition")
	_walk_campaign_tiles(view, [Vector2i(5, 2), Vector2i(4, 2), CedarSpine.CAMP, Vector2i(2, 2), Vector2i(1, 2), CedarSpine.ENTRY])
	action.pressed.emit()
	var returned := campaign.load_checkpoint()
	_expect(returned["zone"] == DryQuays.ZONE and returned["travel"]["cell"] == {"x": DryQuays.CEDAR_GATE.x, "y": DryQuays.CEDAR_GATE.y} and returned["cedar_spine"]["houses_found"], "Returning to Dry Quays preserves the signed account")
	_walk_campaign_tiles(view, [Vector2i(5, 1), DryQuays.MANIFEST, Vector2i(4, 2), DryQuays.MUSTER_GATE, Vector2i(2, 2), DryQuays.FACTOR])
	var at_factor := campaign.load_checkpoint()
	view.free()

	view = _resume_campaign(progression, path)
	action = _button(view, "CampaignCedarSpine")
	_expect(campaign.load_checkpoint() == at_factor and action.visible and action.text == "Report the Cedar Spine expedition", "The account and filing location survive resume")
	var before_clearance := at_factor.duplicate()
	before_clearance["zone"] = "origin"
	_expect(Campaign.sink_action(before_clearance, Sink.EXTERIOR).is_empty(), "The Sink stair requires the filed Cedar Spine report")
	var before_report := FileAccess.get_file_as_string(path)
	_expect(DirAccess.make_dir_absolute(path + ".tmp") == OK, "The test can interrupt expedition filing")
	action.pressed.emit()
	_expect(FileAccess.get_file_as_string(path) == before_report and action.visible, "A failed filing leaves the account and reward pending")
	_expect(DirAccess.remove_absolute(path + ".tmp") == OK, "Expedition filing can be retried")
	action.pressed.emit()
	var filed := campaign.load_checkpoint()
	_expect(filed["cedar_spine"]["reported"] and filed["progression"]["xp_per_member"] == xp + CedarSpine.REPORT_XP and filed["dry_quays"] == initial["dry_quays"], "Filing adds one reward and preserves the earlier manifest")
	_expect(not campaign.use_cedar_spine(CedarSpine.REPORT).get("ok", true) and not filed["official_rewards_allowed"], "The report cannot repeat its local reward")
	view.free()
	_test_cedar_wilderness(progression, campaign, path)

func _test_cedar_wilderness(progression: ProgressionView, campaign: Campaign, path: String) -> void:
	var legacy: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(path))
	legacy.erase("cedar_wilderness")
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(legacy))
	var initial := campaign.load_checkpoint()
	_expect(initial["cedar_spine"]["reported"] and initial["cedar_wilderness"] == Wilderness.INITIAL_PROGRESS, "Older filed expeditions open both unvisited detours")
	_expect(not campaign.use_cedar_spine(Wilderness.CONFRONT).get("ok", true), "The private encounter can only begin at a Cedar detour")

	var view := _resume_campaign(progression, path)
	_walk_campaign_tiles(view, [Vector2i(2, 2), DryQuays.MUSTER_GATE, Vector2i(4, 2), DryQuays.MANIFEST, Vector2i(5, 1), DryQuays.CEDAR_GATE])
	var action := _button(view, "CampaignCedarSpine")
	action.pressed.emit()
	var warning := view.find_child("CampaignCedarWarning", true, false) as ConfirmationDialog
	warning.get_ok_button().pressed.emit()
	_walk_campaign_tiles(view, [Vector2i(1, 2)])
	var before_step := FileAccess.get_file_as_string(path)
	_expect(DirAccess.make_dir_absolute(path + ".tmp") == OK, "The test can interrupt travel to the first detour")
	_button(view, "CampaignTile1_1").pressed.emit()
	_expect(FileAccess.get_file_as_string(path) == before_step, "An interrupted step commits neither position nor travel time")
	_expect(DirAccess.remove_absolute(path + ".tmp") == OK, "Travel can be retried")
	_walk_campaign_tiles(view, [Wilderness.GROVE_CELL])
	var grove := campaign.load_checkpoint()
	var bucket := Wilderness.bucket(grove["cedar_wilderness"]["travel_ticks"])
	_expect(grove["cedar_wilderness"]["travel_ticks"] == 2 and action.visible and action.text == "Confront the grove marauder", "Only committed Cedar steps count and the grove has an optional challenge")
	action.pressed.emit()
	var fight := campaign.load_checkpoint()
	var profile := Wilderness.board_profile(Wilderness.GROVE_ID, bucket)
	_expect(fight["encounter"]["id"] == Wilderness.GROVE_ID and fight["encounter"]["blocked_cells"] == profile["blockers"] and fight["encounter"]["opponent"] == Wilderness.GROVE_OPPONENT, "The grove generates its terrain and opponent from its saved seed")
	_expect(Wilderness.board_profile(Wilderness.GROVE_ID, bucket) == profile, "An identical detour and interval reproduce the same board")
	var committed_fight := FileAccess.get_file_as_string(path)
	var future: Dictionary = JSON.parse_string(committed_fight)
	future["cedar_wilderness"]["encounters"][Wilderness.GROVE_ID]["spawn_bucket"] = bucket + 1
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(future))
	_expect(campaign.load_checkpoint().get("errors", []).has("cedar_wilderness_checkpoint_invalid"), "A saved fight cannot use a future travel interval")
	FileAccess.open(path, FileAccess.WRITE).store_string(committed_fight)
	_button(view, "ArchiveGuard").pressed.emit()
	var mid_fight := campaign.load_checkpoint()
	view.free()

	view = _resume_campaign(progression, path)
	action = _button(view, "CampaignCedarSpine")
	_expect(campaign.load_checkpoint() == mid_fight and not campaign.use_cedar_spine(Wilderness.CONFRONT).get("ok", true), "Resume keeps the generated board and exact tactical turn")
	_fight_toward_opponent(view, campaign)
	var cleared := campaign.load_checkpoint()
	_expect(Campaign.encounter_status(cleared, Wilderness.GROVE_ID) == "won" and Campaign.cedar_wilderness_status(cleared, Wilderness.GROVE_ID) == Wilderness.QUIET and cleared["progression"] == initial["progression"], "Victory clears the detour for this interval and preserves the campaign reward ledger")
	_walk_campaign_tiles(view, [Vector2i(1, 2), Wilderness.GROVE_CELL])
	_expect(not action.visible and not campaign.use_cedar_spine(Wilderness.CONFRONT).get("ok", true), "Walking back within the interval leaves the grove quiet")
	view.free()

	view = _resume_campaign(progression, path)
	action = _button(view, "CampaignCedarSpine")
	_expect(not action.visible and Campaign.cedar_wilderness_status(campaign.load_checkpoint(), Wilderness.GROVE_ID) == Wilderness.QUIET, "Resume preserves a quiet detour")
	_walk_campaign_tiles(view, [Vector2i(2, 1), Vector2i(2, 2), Vector2i(1, 2), Wilderness.GROVE_CELL])
	var revisited := campaign.load_checkpoint()
	var next_bucket := Wilderness.bucket(revisited["cedar_wilderness"]["travel_ticks"])
	_expect(next_bucket == bucket + 1 and action.visible, "Eight committed Cedar steps expose the next travel interval")
	var next_profile := Wilderness.board_profile(Wilderness.GROVE_ID, next_bucket)
	_expect(next_profile != profile, "The next interval can change the grove's terrain or opponent")
	var before_revisit := FileAccess.get_file_as_string(path)
	action.pressed.emit()
	var renewed := campaign.load_checkpoint()
	_expect(renewed["cedar_wilderness"]["encounters"][Wilderness.GROVE_ID]["spawn_bucket"] == next_bucket and renewed["encounter"]["blocked_cells"] == next_profile["blockers"], "A new challenge replaces the earlier generation with the scheduled board")
	view.free()

	FileAccess.open(path, FileAccess.WRITE).store_string(before_revisit)
	view = _resume_campaign(progression, path)
	_walk_campaign_tiles(view, [Vector2i(1, 2), Vector2i(2, 2), CedarSpine.CAMP, Vector2i(4, 2), Vector2i(5, 2), Wilderness.PATROL_CELL])
	action = _button(view, "CampaignCedarSpine")
	_expect(action.visible and action.text == "Confront the Pressure Front patrol", "The ridge offers its own optional patrol")
	action.pressed.emit()
	var patrol := campaign.load_checkpoint()
	_expect(patrol["encounter"]["id"] == Wilderness.PATROL_ID and patrol["encounter"]["opponent"] == Wilderness.PATROL_OPPONENT, "The ridge patrol uses a distinct generated encounter")
	for turn in range(48):
		if patrol["encounter"].get("status") != "active":
			break
		_button(view, "ArchiveGuard").pressed.emit()
		patrol = campaign.load_checkpoint()
	_expect(Campaign.encounter_status(patrol, Wilderness.PATROL_ID) in ["defeated", "withdrawn"] and patrol["travel"]["cell"] == {"x": CedarSpine.ENTRY.x, "y": CedarSpine.ENTRY.y}, "A lost patrol fight sends the party back to the frontier gate")
	_expect(patrol["cedar_wilderness"]["encounters"].size() == 2 and patrol["cedar_spine"] == initial["cedar_spine"] and patrol["progression"] == initial["progression"] and not patrol["official_rewards_allowed"], "Patrol defeat preserves the grove record and the completed expedition")
	view.free()
	_test_sink(progression, campaign, path)

func _test_sink_species_fear(progression: ProgressionView, path: String) -> void:
	var before_fight: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(path))
	var test_path := path + ".fear"
	for profile in [
		["human_terran", "", 0, ""], ["human_terran", "", 4, "focus"],
		["pleiadian", "", 0, "species"], ["starseed", "mantid", 0, "species"], ["StarSeed", "Mantid", 0, "species"]
	]:
		var draft := before_fight.duplicate(true)
		draft["hero"]["starter_allocation"] = {"initiative": 6, "health": 2}
		var companion: Dictionary = draft["companion"]
		var focus: int = profile[2]
		var protection: String = profile[3]
		companion["species_id"] = profile[0]
		companion["origin_selection"] = {} if profile[1].is_empty() else {"physical_species_id": profile[1]}
		companion["starter_allocation"] = {"initiative": 2, "focus": focus, "health": 6 - focus}
		_write_test_save(test_path, draft)
		var campaign := Campaign.new(progression, test_path)
		var view := _resume_campaign(progression, test_path)
		_button(view, "CampaignSink").pressed.emit()
		var started := campaign.load_checkpoint()
		var battle: Dictionary = started.get("encounter", {})
		_expect(battle.get("id") == Encounter.ASH_BOUND_ID and battle.get("active_unit") == "hero", "The alternate build starts a new Sink encounter")
		if battle.get("id") != Encounter.ASH_BOUND_ID:
			view.free()
			continue
		_expect(started["sink"]["ash_bound_house"].get("fear_resistance") == {"hero": false, "companion": protection == "species"}, "The record locks species resistance separately from Focus")
		var leading := _button(view, "ArchiveTile3_1")
		_expect(not leading.disabled and leading.tooltip_text.contains("Within fear pulse range"), "The board identifies movement into the pulse’s reach")
		leading.pressed.emit()
		_button(view, "ArchiveGuard").pressed.emit()
		_button(view, "ArchiveTile2_1").pressed.emit()
		_button(view, "ArchiveGuard").pressed.emit()

		var exposed := campaign.load_checkpoint()
		var after: Dictionary = exposed["encounter"]
		_expect(after["fear"]["movement"] == 1 and after["fear"]["shaken"].get("hero") == "active" and not after["fear"]["ready"], "The unprotected hero loses one tile of movement for one turn")
		_expect(after["moves"].has({"x": 3, "y": 0}) and not after["moves"].has({"x": 4, "y": 0}), "Shaken keeps a clear adjacent tile legal and removes a clear tile two steps away")
		_expect(after["events"].has({"fear_target": "companion", "protection": protection}) and after["fear"]["shaken"].has("companion") == protection.is_empty(), "Focus and catalogued species resistance independently prevent Shaken")
		view.free()
		view = _resume_campaign(progression, test_path)
		var roster := view.find_child("ArchiveRoster", true, false) as Label
		_expect(campaign.load_checkpoint() == exposed and roster.text.contains("Shaken · Move 1 this turn"), "Resume restores the pulse, status, and movement forecast")
		_button(view, "ArchiveGuard").pressed.emit()
		var next: Dictionary = campaign.load_checkpoint()["encounter"]
		_expect(next["active_unit"] == "companion" and next["fear"]["movement"] == (1 if protection.is_empty() else 2), "The companion’s own turn uses the correct protected or reduced movement")
		view.free()
		if focus == 0 and protection.is_empty():
			var older: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(test_path))
			older["sink"]["ash_bound_house"]["rules_version"] = Encounter.RADIANT_OVERLOAD_RULES_VERSION
			older["sink"]["ash_bound_house"].erase("fear_resistance")
			_write_test_save(test_path, older)
			var previous: Dictionary = campaign.load_checkpoint()["encounter"]
			_expect(not previous.has("fear") and previous["units"]["companion"]["movement"] == 2 and previous["action_budget"] == next["action_budget"], "An older fight keeps its original movement and action budget")

	DirAccess.remove_absolute(test_path)

func _test_sink(progression: ProgressionView, campaign: Campaign, path: String) -> void:
	var legacy: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(path))
	legacy.erase("sink")
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(legacy))
	var initial := campaign.load_checkpoint()
	var xp: int = initial["progression"]["xp_per_member"]
	_expect(initial["cedar_spine"]["reported"] and initial["sink"] == Sink.INITIAL_PROGRESS, "Older expeditions open the Sink with its gallery still flooded")

	var view := _resume_campaign(progression, path)
	_button(view, "CampaignCedarSpine").pressed.emit()
	_walk_campaign_tiles(view, [Vector2i(5, 1), DryQuays.MANIFEST, Vector2i(4, 2), DryQuays.MUSTER_GATE, Vector2i(2, 2), DryQuays.FACTOR, DryQuays.ENTRY])
	_button(view, "CampaignDryQuays").pressed.emit()
	_walk_campaign_tiles(view, [CanalDispatch.SWING_GATE, Vector2i(2, 2), Vector2i(1, 2), CanalDispatch.LANDING])
	_button(view, "CampaignCanalDispatch").pressed.emit()
	if initial["water_writ"]["route"] == WaterWrit.FREIGHT:
		_walk_campaign_tiles(view, [Campaign.BRIDGE_CELL, Campaign.BRIDGE_AUDIT_CELL, Vector2i(1, 2), Campaign.CANAL_ENTRY])
	_button(view, "CampaignCanalStair").pressed.emit()
	var to_sink := [Campaign.STAIR_CELL, Vector2i(5, 1), Vector2i(5, 2), Vector2i(5, 3), Vector2i(4, 3), Vector2i(3, 3), Vector2i(2, 3), Vector2i(1, 3), Sink.EXTERIOR]
	_walk_campaign_tiles(view, to_sink.slice(1))
	var action := _button(view, "CampaignSink")
	_expect(action.visible and action.text == "Descend into the Sink", "The Lower Archive stair opens after the Cedar Spine report")
	_expect(campaign.use_sink(Sink.ENTER).get("errors", []).has("sink_warning_requires_confirmation"), "Descending the stair requires confirmation")
	var before_descent := FileAccess.get_file_as_string(path)
	action.pressed.emit()
	var warning := view.find_child("CampaignSinkWarning", true, false) as ConfirmationDialog
	_expect(warning.visible and warning.dialog_text.replace("\n", " ").contains("Part of the Lower Archive fell") and warning.dialog_text.replace("\n", " ").contains("A loss sends you back to the stair"), "The warning explains the gallery and retreat")
	warning.get_cancel_button().pressed.emit()
	_expect(FileAccess.get_file_as_string(path) == before_descent, "Canceling leaves the party beside the stair")
	action.pressed.emit()
	warning.get_ok_button().pressed.emit()
	var heading := view.find_child("CampaignHeading", true, false) as Label
	_expect(campaign.load_checkpoint()["zone"] == Sink.ZONE and heading.text == "The Sink" and action.text == "Climb back to the Lower Archive", "The Sink opens at its return stair")

	_walk_campaign_tiles(view, [Vector2i(1, 2)])
	_expect(_button(view, "CampaignTile2_2").disabled and campaign.move_to(Sink.GALLERY).get("errors", []).has("sink_pass_closed"), "Flooded water blocks the gallery")
	_walk_campaign_tiles(view, [Sink.DRAIN_WHEEL])
	_expect(action.visible and action.text == "Open the gallery drain", "The upper wheel can drain the gallery")
	action.pressed.emit()
	var approach := [Vector2i(1, 2), Sink.GALLERY, Sink.WARD]
	_walk_campaign_tiles(view, approach)
	_expect(action.visible and action.text == "Confront the Ash-Bound House" and _button(view, "CampaignTile4_2").disabled, "The drained gallery reaches the ward while the Ash-Bound House holds the vault")
	_test_sink_species_fear(progression, path)
	action.pressed.emit()
	var battle: Dictionary = campaign.load_checkpoint()["encounter"]
	_expect(battle["id"] == Encounter.ASH_BOUND_ID and battle["blocked_cells"] == Encounter.ASH_BOUND_BLOCKERS, "The encounter uses the existing Ash-Bound House and collapsed shelves")
	_button(view, "ArchiveGuard").pressed.emit()
	var paused := campaign.load_checkpoint()
	view.free()

	view = _resume_campaign(progression, path)
	action = _button(view, "CampaignSink")
	_expect(campaign.load_checkpoint() == paused, "The drained gallery and the tactical turn survive resume")
	battle = paused["encounter"]
	for turn in range(48):
		if battle["status"] != "active":
			break
		_button(view, "ArchiveGuard").pressed.emit()
		battle = campaign.load_checkpoint()["encounter"]
	var retreated := campaign.load_checkpoint()
	_expect(battle["status"] in ["defeated", "withdrawn"] and retreated["travel"]["cell"] == {"x": Sink.ENTRY.x, "y": Sink.ENTRY.y} and retreated["sink"]["gallery_drained"], "Defeat returns to the stair and retains the open drain")
	_walk_campaign_tiles(view, approach)
	_expect(action.visible and action.text == "Retry the Ash-Bound House encounter", "The party can retry the ward")
	action.pressed.emit()
	_fight_toward_opponent(view, campaign)
	var won := campaign.load_checkpoint()
	_expect(Campaign.encounter_status(won, Encounter.ASH_BOUND_ID) == "won" and not _button(view, "CampaignTile4_2").disabled and won["progression"] == initial["progression"], "Victory opens the vault before the filing reward")
	_walk_campaign_tiles(view, [Vector2i(4, 2), Sink.REGISTER])
	_expect(action.visible and action.text == "Copy the flooded register", "The flooded register can be copied in the vault")
	action.pressed.emit()
	_walk_campaign_tiles(view, [Vector2i(4, 2), Sink.WARD, Sink.GALLERY, Vector2i(1, 2), Sink.ENTRY])
	action.pressed.emit()
	var surfaced := campaign.load_checkpoint()
	_expect(surfaced["zone"] == "origin" and surfaced["travel"]["cell"] == {"x": Sink.EXTERIOR.x, "y": Sink.EXTERIOR.y} and surfaced["sink"]["register_copied"], "The return stair preserves the register copy")

	to_sink.reverse()
	_walk_campaign_tiles(view, to_sink.slice(1))
	_button(view, "CampaignCanalStair").pressed.emit()
	_walk_campaign_tiles(view, [Vector2i(1, 2), Campaign.BRIDGE_AUDIT_CELL])
	_button(view, "CampaignWaterWrit").pressed.emit()
	var gate: Vector2i = WaterWrit.GATES[initial["water_writ"]["route"]]
	_walk_campaign_tiles(view, [Vector2i(1, 2), WaterWrit.REVIEW_DESK, Vector2i(2, gate.y), gate, Vector2i(4, gate.y), Vector2i(5, gate.y), WaterWrit.REGISTER])
	var at_registrar := campaign.load_checkpoint()
	view.free()

	view = _resume_campaign(progression, path)
	action = _button(view, "CampaignSink")
	_expect(campaign.load_checkpoint() == at_registrar and action.visible and action.text == "File the flooded register", "The recovered copy is ready at the registrar after resume")
	var waiting_at_temple := at_registrar.duplicate()
	waiting_at_temple["zone"] = SummitRoute.ZONE
	_expect(Campaign.dry_quays_nexus_actions(waiting_at_temple, SummitRoute.TEMPLE_CELL).is_empty(), "A copied register does not yet authorize signal recording")
	var before_file := FileAccess.get_file_as_string(path)
	var premature: Dictionary = JSON.parse_string(before_file)
	premature["dry_quays_nexus"] = Nexus.ATTUNED
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(premature))
	_expect(campaign.load_checkpoint().get("errors", []).has("dry_quays_nexus_checkpoint_invalid"), "A saved attunement requires the filed register")
	FileAccess.open(path, FileAccess.WRITE).store_string(before_file)
	_expect(DirAccess.make_dir_absolute(path + ".tmp") == OK, "The test can interrupt the register filing")
	action.pressed.emit()
	_expect(FileAccess.get_file_as_string(path) == before_file and action.visible, "A failed filing leaves the copy and reward pending")
	_expect(DirAccess.remove_absolute(path + ".tmp") == OK, "Register filing can be retried")
	action.pressed.emit()
	var filed := campaign.load_checkpoint()
	_expect(filed["sink"]["register_filed"] and filed["progression"]["xp_per_member"] == xp + Sink.REPORT_XP and filed["cedar_wilderness"] == initial["cedar_wilderness"], "Filing grants the local reward once and preserves the wilderness record")
	_expect(not campaign.use_sink(Sink.REPORT).get("ok", true) and not filed["official_rewards_allowed"], "The register cannot grant another reward")
	view.free()
	_test_dry_quays_nexus(progression, campaign, path)

func _test_dry_quays_nexus(progression: ProgressionView, campaign: Campaign, path: String) -> void:
	var legacy: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(path))
	legacy.erase("dry_quays_nexus")
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(legacy))
	var initial := campaign.load_checkpoint()
	_expect(initial["dry_quays_nexus"] == Nexus.DORMANT and initial["sink"]["register_filed"], "Older filed registers open the dormant nexus objective")

	var view := _resume_campaign(progression, path)
	_walk_campaign_tiles(view, [WaterWrit.PASSAGE])
	_button(view, "CampaignWaterWrit").pressed.emit()
	var relief_route: bool = initial["water_writ"]["route"] == WaterWrit.RELIEF
	if relief_route:
		_walk_campaign_tiles(view, [Vector2i(1, 2), Campaign.BRIDGE_AUDIT_CELL, Campaign.BRIDGE_CELL, SummitRoute.LOCK_CELL])
	_walk_campaign_tiles(view, [Vector2i(4, 3), SummitRoute.VENT_CELL, SummitRoute.LIFT_CELL])
	_button(view, "CampaignEngineLift").pressed.emit()
	var lift_warning := view.find_child("CampaignSummitWarning", true, false) as ConfirmationDialog
	lift_warning.get_ok_button().pressed.emit()
	var action := _button(view, "CampaignDryQuaysNexus")
	_expect(not action.is_visible_in_tree() and not campaign.use_dry_quays_nexus(Nexus.RECORD_SIGNAL).get("ok", true), "The Summit landing cannot record the temple signal")
	var temple_path := [Vector2i(1, 2), Vector2i(2, 2), Vector2i(2, 1), SummitRoute.TEMPLE_CELL]
	_walk_campaign_tiles(view, temple_path)
	_expect(action.is_visible_in_tree() and action.text == "Record the Summit return signal", "The temple records the signal after filing")
	action.pressed.emit()
	var recorded := campaign.load_checkpoint()
	_expect(recorded["dry_quays_nexus"] == Nexus.SIGNAL_RECORDED and recorded["progression"] == initial["progression"], "Recording the signal saves it for the Dry Quays relay")
	view.free()

	view = _resume_campaign(progression, path)
	_expect(campaign.load_checkpoint() == recorded, "The recorded signal survives resume at the temple")
	_walk_campaign_tiles(view, [Vector2i(2, 1), Vector2i(2, 2), Vector2i(1, 2), SummitRoute.LANDING_CELL])
	_button(view, "CampaignEngineLift").pressed.emit()
	_walk_campaign_tiles(view, [SummitRoute.VENT_CELL, Vector2i(4, 3), SummitRoute.LOCK_CELL])
	if relief_route:
		_walk_campaign_tiles(view, [Campaign.BRIDGE_CELL, Campaign.BRIDGE_AUDIT_CELL, Vector2i(1, 2), Campaign.CANAL_ENTRY])
	_button(view, "CampaignCanalDispatch").pressed.emit()
	var skiff_warning := view.find_child("CampaignCanalDispatchWarning", true, false) as ConfirmationDialog
	skiff_warning.get_ok_button().pressed.emit()
	_walk_campaign_tiles(view, [Vector2i(1, 2), Vector2i(2, 2), CanalDispatch.SWING_GATE, DryQuays.DEPOT_WALKWAY])
	_button(view, "CampaignDryQuays").pressed.emit()
	_walk_campaign_tiles(view, [DryQuays.FACTOR, Vector2i(2, 2), DryQuays.NEXUS_CELL])
	action = _button(view, "CampaignDryQuaysNexus")
	_expect(action.is_visible_in_tree() and action.text == "Attune the Dry Quays nexus" and not campaign.use_dry_quays_nexus(Nexus.TO_SUMMIT, true).get("ok", true), "The quay relay requires attunement before travel")
	_expect(not _button(view, "CampaignNexusToIltara").is_visible_in_tree() and not campaign.use_dry_quays_nexus(Nexus.TO_ILTARA).get("ok", true), "Iltara requires the attuned relay")
	var before_attune := FileAccess.get_file_as_string(path)
	var premature_iltara: Dictionary = JSON.parse_string(before_attune)
	premature_iltara["zone"] = Iltara.ZONE
	premature_iltara["travel"]["cell"] = {"x": Iltara.ARRIVAL.x, "y": Iltara.ARRIVAL.y}
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(premature_iltara))
	_expect(campaign.load_checkpoint().get("errors", []).has("iltara_checkpoint_invalid"), "A checkpoint in Iltara requires relay attunement")
	FileAccess.open(path, FileAccess.WRITE).store_string(before_attune)
	_expect(DirAccess.make_dir_absolute(path + ".tmp") == OK, "The test can interrupt attunement")
	action.pressed.emit()
	_expect(FileAccess.get_file_as_string(path) == before_attune and action.text == "Attune the Dry Quays nexus", "A failed save leaves the signal ready to attune")
	_expect(DirAccess.remove_absolute(path + ".tmp") == OK, "Attunement can be retried")
	action.pressed.emit()
	var attuned := campaign.load_checkpoint()
	_expect(attuned["dry_quays_nexus"] == Nexus.ATTUNED and action.text == "Travel to the Summit temple", "Attunement commissions the paired relay")
	_expect(not campaign.use_dry_quays_nexus(Nexus.ATTUNE).get("ok", true) and campaign.use_dry_quays_nexus(Nexus.TO_SUMMIT).get("errors", []).has("dry_quays_nexus_warning_requires_confirmation"), "The attuned relay requires consent for hostile entry")

	var before_departure := FileAccess.get_file_as_string(path)
	action.pressed.emit()
	var warning := view.find_child("CampaignDryQuaysNexusWarning", true, false) as ConfirmationDialog
	_expect(warning.visible and warning.dialog_text.replace("\n", " ").contains("hostile") and warning.dialog_text.replace("\n", " ").contains("paired relay"), "The nexus warning explains the destination and the return")
	warning.get_cancel_button().pressed.emit()
	_expect(FileAccess.get_file_as_string(path) == before_departure, "Canceling remains at the quay relay")
	_expect(DirAccess.make_dir_absolute(path + ".tmp") == OK, "The test can interrupt nexus travel")
	action.pressed.emit()
	warning.get_ok_button().pressed.emit()
	_expect(FileAccess.get_file_as_string(path) == before_departure and action.text == "Travel to the Summit temple", "An interrupted crossing keeps the same departure and attunement")
	_expect(DirAccess.remove_absolute(path + ".tmp") == OK, "Nexus travel can be retried")
	action.pressed.emit()
	warning.get_ok_button().pressed.emit()
	var arrived := campaign.load_checkpoint()
	_expect(arrived["zone"] == SummitRoute.ZONE and arrived["travel"]["cell"] == {"x": SummitRoute.TEMPLE_CELL.x, "y": SummitRoute.TEMPLE_CELL.y} and action.text == "Return to the Dry Quays nexus", "Confirmed crossing lands at the return relay in the Summit temple")
	view.free()

	view = _resume_campaign(progression, path)
	action = _button(view, "CampaignDryQuaysNexus")
	_expect(campaign.load_checkpoint() == arrived and action.is_visible_in_tree(), "The Summit relay and arrival survive resume")
	action.pressed.emit()
	var returned := campaign.load_checkpoint()
	_expect(returned == attuned and returned["progression"] == initial["progression"] and not returned["official_rewards_allowed"], "The paired relay returns to the quay with the same quest progress")
	view.free()
	_test_iltara_nexus(progression, campaign, path)

func _test_iltara_nexus(progression: ProgressionView, campaign: Campaign, path: String) -> void:
	var legacy: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(path))
	legacy.erase("iltara_register_filed")
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(legacy))
	var initial := campaign.load_checkpoint()
	_expect(initial["dry_quays_nexus"] == Nexus.ATTUNED and not initial["iltara_register_filed"], "An older attuned relay can open an unfiled visit to Iltara")

	var view := _resume_campaign(progression, path)
	var travel := _button(view, "CampaignNexusToIltara")
	var main_action := _button(view, "CampaignDryQuaysNexus")
	_expect(travel.is_visible_in_tree() and main_action.is_visible_in_tree() and main_action.text == "Travel to the Summit temple", "Dry Quays offers both attuned routes")
	var before_crossing := FileAccess.get_file_as_string(path)
	_expect(DirAccess.make_dir_absolute(path + ".tmp") == OK, "The test can interrupt the Iltara crossing")
	travel.pressed.emit()
	_expect(FileAccess.get_file_as_string(path) == before_crossing and travel.is_visible_in_tree(), "An interrupted crossing preserves the quay arrival")
	_expect(DirAccess.remove_absolute(path + ".tmp") == OK, "The Iltara crossing can be retried")
	travel.pressed.emit()
	var arrived := campaign.load_checkpoint()
	var heading := view.find_child("CampaignHeading", true, false) as Label
	_expect(arrived["zone"] == Iltara.ZONE and arrived["travel"]["cell"] == {"x": Iltara.ARRIVAL.x, "y": Iltara.ARRIVAL.y} and heading.text == "Iltara Harbor Court", "The crossing lands at the harbor nexus and changes the map")
	_expect(main_action.is_visible_in_tree() and main_action.text == "Return to the Dry Quays nexus" and not arrived["iltara_register_filed"], "The return nexus is available before filing")
	_expect(Campaign.iltara_vision_action(arrived, Iltara.OVERLOOK).is_empty(), "The vision requires the filed harbor register")
	main_action.pressed.emit()
	_expect(campaign.load_checkpoint() == initial and travel.is_visible_in_tree(), "An early return restores the same quay state")
	travel.pressed.emit()
	view.free()

	view = _resume_campaign(progression, path)
	main_action = _button(view, "CampaignDryQuaysNexus")
	_expect(campaign.load_checkpoint() == arrived and main_action.is_visible_in_tree(), "Resume restores the harbor arrival and return")
	_walk_campaign_tiles(view, [Vector2i(1, 2), Vector2i(2, 2), Iltara.REGISTRAR])
	_expect(main_action.is_visible_in_tree() and main_action.text == "File the register with the harbor clerk" and not campaign.use_dry_quays_nexus(Nexus.TO_QUAYS).get("ok", true), "The clerk handles filing and the return requires the nexus")
	var before_file := FileAccess.get_file_as_string(path)
	_expect(DirAccess.make_dir_absolute(path + ".tmp") == OK, "The test can interrupt harbor filing")
	main_action.pressed.emit()
	_expect(FileAccess.get_file_as_string(path) == before_file and main_action.is_visible_in_tree(), "An interrupted filing leaves the register pending")
	_expect(DirAccess.remove_absolute(path + ".tmp") == OK, "Harbor filing can be retried")
	main_action.pressed.emit()
	var filed := campaign.load_checkpoint()
	_expect(filed["iltara_register_filed"] and filed["progression"] == initial["progression"] and not campaign.use_dry_quays_nexus(Nexus.FILE_ILTARA_REGISTER).get("ok", true), "The clerk records the household names once")
	view.free()

	view = _resume_campaign(progression, path)
	main_action = _button(view, "CampaignDryQuaysNexus")
	var journal := view.find_child("CampaignMentorBriefing", true, false) as Label
	_expect(campaign.load_checkpoint() == filed and journal.text.contains("shipping register") and not main_action.is_visible_in_tree(), "The filed register and clerk location survive resume")
	_walk_campaign_tiles(view, [Vector2i(2, 2), Vector2i(1, 2), Iltara.ARRIVAL])
	main_action.pressed.emit()
	var returned := campaign.load_checkpoint()
	_expect(returned["zone"] == DryQuays.ZONE and returned["travel"]["cell"] == initial["travel"]["cell"] and returned["iltara_register_filed"] and returned["dry_quays_nexus"] == Nexus.ATTUNED and not returned["official_rewards_allowed"], "Returning preserves the harbor filing and relay")
	view.free()
	_test_iltara_vision(progression, campaign, path)

func _test_iltara_vision(progression: ProgressionView, campaign: Campaign, path: String) -> void:
	var legacy: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(path))
	legacy.erase("iltara_vision")
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(legacy))

	var view := _resume_campaign(progression, path)
	var initial := campaign.load_checkpoint()
	_expect(initial["iltara_register_filed"] and initial["iltara_vision"] == RiftVision.UNSEEN, "An older filed register opens a fresh vision")
	_button(view, "CampaignNexusToIltara").pressed.emit()
	_walk_campaign_tiles(view, [Vector2i(1, 2), Vector2i(2, 2), Vector2i(3, 2), Iltara.OVERLOOK])
	var action := _button(view, "CampaignIltaraVision")
	var warning := view.find_child("CampaignIltaraVisionWarning", true, false) as ConfirmationDialog
	var overlook := campaign.load_checkpoint()
	var before_entry := FileAccess.get_file_as_string(path)
	_expect(action.is_visible_in_tree() and action.text == "Enter the rift vision", "The filed register opens the vision at the overlook")
	_expect(campaign.use_iltara_vision(RiftVision.ENTER).get("errors") == ["iltara_vision_requires_confirmation"], "Vision entry requires consent")
	action.pressed.emit()
	_expect(warning.visible and warning.dialog_text.replace("\n", " ").contains("stays tied to the overlook") and warning.dialog_text.replace("\n", " ").contains("return anchor"), "The warning explains where the party wakes")
	warning.get_cancel_button().pressed.emit()
	_expect(FileAccess.get_file_as_string(path) == before_entry, "Declining preserves the harbor checkpoint")
	action.pressed.emit()
	warning.get_ok_button().pressed.emit()
	var heading := view.find_child("CampaignHeading", true, false) as Label
	_expect(campaign.load_checkpoint()["zone"] == RiftVision.ZONE and heading.text == "Vision of the Buried Engine", "Entering loads the vision map")
	action.pressed.emit()
	_expect(campaign.load_checkpoint() == overlook, "Waking before tracing restores the overlook")
	action.pressed.emit()
	warning.get_ok_button().pressed.emit()

	_walk_campaign_tiles(view, [Vector2i(1, 2)])
	_expect(_button(view, "CampaignTile2_2").disabled and campaign.move_to(RiftVision.CROSSING).get("errors") == ["iltara_vision_crossing_closed"], "The crossing stays closed until the return signal is traced")
	var before_trace := FileAccess.get_file_as_string(path)
	var invalid: Dictionary = JSON.parse_string(before_trace)
	invalid["travel"]["cell"] = {"x": RiftVision.CROSSING.x, "y": RiftVision.CROSSING.y}
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(invalid))
	_expect(campaign.load_checkpoint().get("errors") == ["iltara_vision_checkpoint_invalid"], "A checkpoint beyond an untraced crossing is rejected")
	FileAccess.open(path, FileAccess.WRITE).store_string(before_trace)

	_walk_campaign_tiles(view, [RiftVision.TRACE_CELL])
	_expect(action.is_visible_in_tree() and action.text == "Trace the return signal", "The vision marks the return signal as an action")
	action.pressed.emit()
	var traced := campaign.load_checkpoint()
	_expect(traced["iltara_vision"] == RiftVision.SIGNAL_TRACED, "Tracing records the signal")
	view.free()
	view = _resume_campaign(progression, path)
	action = _button(view, "CampaignIltaraVision")
	warning = view.find_child("CampaignIltaraVisionWarning", true, false) as ConfirmationDialog
	_expect(campaign.load_checkpoint() == traced, "Resuming restores the traced signal and position in the vision")
	_walk_campaign_tiles(view, [Vector2i(1, 2), RiftVision.ENTRY])
	action.pressed.emit()
	var woke := campaign.load_checkpoint()
	_expect(woke["zone"] == Iltara.ZONE and woke["travel"] == overlook["travel"] and woke["iltara_vision"] == RiftVision.SIGNAL_TRACED, "Waking preserves the trace and returns to the overlook")
	action.pressed.emit()
	warning.get_ok_button().pressed.emit()
	_walk_campaign_tiles(view, [Vector2i(1, 2), RiftVision.CROSSING, Vector2i(3, 2), RiftVision.ENGINE_IMPRINT])
	_expect(action.is_visible_in_tree() and action.text == "Read the star-engine imprint", "The traced crossing lets the party reach the imprint")
	action.pressed.emit()
	_expect(campaign.load_checkpoint()["iltara_vision"] == RiftVision.WITNESSED and not campaign.use_iltara_vision(RiftVision.REPORT).get("ok", true), "Reading the imprint records the clue and reporting requires waking")
	_walk_campaign_tiles(view, [Vector2i(3, 2), RiftVision.CROSSING, Vector2i(1, 2), RiftVision.ENTRY])
	action.pressed.emit()
	_walk_campaign_tiles(view, [Vector2i(3, 2), Vector2i(2, 2), Iltara.REGISTRAR])
	view.free()

	view = _resume_campaign(progression, path)
	action = _button(view, "CampaignIltaraVision")
	_expect(action.is_visible_in_tree() and action.text == "Report the vision to the harbor clerk", "Resuming at the clerk preserves the unreported clue")
	var before_report := FileAccess.get_file_as_string(path)
	_expect(DirAccess.make_dir_absolute(path + ".tmp") == OK, "The test can interrupt filing the vision")
	action.pressed.emit()
	_expect(FileAccess.get_file_as_string(path) == before_report and action.is_visible_in_tree(), "An interrupted report preserves the checkpoint and remains available")
	_expect(DirAccess.remove_absolute(path + ".tmp") == OK, "The report can be retried")
	action.pressed.emit()
	var reported := campaign.load_checkpoint()
	_expect(reported["iltara_vision"] == RiftVision.REPORTED and reported["progression"] == initial["progression"] and reported["cedar_spine"] == initial["cedar_spine"], "Reporting records the clue and preserves progression and wilderness state")
	_expect(not action.is_visible_in_tree() and not reported["official_rewards_allowed"] and not campaign.use_iltara_vision(RiftVision.REPORT).get("ok", true), "The report is filed once in the local campaign")
	view.free()

	view = _resume_campaign(progression, path)
	var journal := view.find_child("CampaignMentorBriefing", true, false) as Label
	_expect(campaign.load_checkpoint() == reported and journal.text.contains("filed your account"), "Resume restores the filed vision report and journal")
	view.free()
	_test_star_engine_survey(progression, campaign, path)

func _test_star_engine_survey(progression: ProgressionView, campaign: Campaign, path: String) -> void:
	var view := _resume_campaign(progression, path)
	_walk_campaign_tiles(view, [Vector2i(2, 2), Vector2i(1, 2), Iltara.ARRIVAL])
	_button(view, "CampaignDryQuaysNexus").pressed.emit()
	_walk_campaign_tiles(view, [Vector2i(2, 2), DryQuays.FACTOR, DryQuays.ENTRY])
	_button(view, "CampaignDryQuays").pressed.emit()
	_walk_campaign_tiles(view, [CanalDispatch.SWING_GATE, Vector2i(2, 2), Vector2i(1, 2), CanalDispatch.LANDING])
	_button(view, "CampaignCanalDispatch").pressed.emit()
	if campaign.load_checkpoint()["water_writ"]["route"] == WaterWrit.FREIGHT:
		_walk_campaign_tiles(view, [Campaign.BRIDGE_CELL, Campaign.BRIDGE_AUDIT_CELL, Vector2i(1, 2), Campaign.CANAL_ENTRY])
	_button(view, "CampaignCanalStair").pressed.emit()
	var to_sink := [Campaign.STAIR_CELL, Vector2i(5, 1), Vector2i(5, 2), Vector2i(5, 3), Vector2i(4, 3), Vector2i(3, 3), Vector2i(2, 3), Vector2i(1, 3), Sink.EXTERIOR]
	_walk_campaign_tiles(view, to_sink.slice(1))
	_button(view, "CampaignSink").pressed.emit()
	(view.find_child("CampaignSinkWarning", true, false) as ConfirmationDialog).get_ok_button().pressed.emit()
	_walk_campaign_tiles(view, [Vector2i(1, 2), Sink.GALLERY, Sink.WARD, Vector2i(4, 2), Sink.REGISTER, Sink.STAR_ENGINE_HATCH])
	view.free()

	var legacy: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(path))
	legacy.erase("star_engine")
	var unfiled := legacy.duplicate(true)
	unfiled["iltara_vision"] = RiftVision.WITNESSED
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(unfiled))
	view = _resume_campaign(progression, path)
	_expect(not _button(view, "CampaignStarEngine").is_visible_in_tree() and campaign.use_star_engine(StarEngine.ENTER, true).get("errors") == ["star_engine_action_unavailable"], "The hatch requires the filed Iltara vision")
	view.free()

	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(legacy))
	var hatch := campaign.load_checkpoint()
	_expect(hatch["star_engine"] == StarEngine.INITIAL_PROGRESS and hatch["iltara_vision"] == RiftVision.REPORTED, "An older save retains the vision report and starts with an unsurveyed vault")
	view = _resume_campaign(progression, path)
	var control := _button(view, "CampaignStarEngine")
	var warning := view.find_child("CampaignStarEngineWarning", true, false) as ConfirmationDialog
	_expect(control.is_visible_in_tree() and campaign.use_star_engine(StarEngine.ENTER).get("errors") == ["star_engine_requires_confirmation"], "The visible hatch requires consent before descending")
	control.pressed.emit()
	_expect(warning.visible and warning.dialog_text.replace("\n", " ").contains("surge"), "The warning describes the surge consequence")
	warning.get_cancel_button().pressed.emit()
	_expect(campaign.load_checkpoint() == hatch, "Declining leaves the party in the Sink")
	control.pressed.emit()
	warning.get_ok_button().pressed.emit()
	var heading := view.find_child("CampaignHeading", true, false) as Label
	_expect(campaign.load_checkpoint()["zone"] == StarEngine.ZONE and heading.text == "Buried Star-Engine", "The hatch opens the buried vault map")

	_walk_campaign_tiles(view, [Vector2i(1, 2)])
	_expect(_button(view, "CampaignTile2_2").disabled and campaign.move_to(StarEngine.CROSSING).get("errors") == ["star_engine_feed_unavailable"], "The gantry requires a stable auxiliary feed")
	_walk_campaign_tiles(view, [StarEngine.FEED_CELL])
	_expect(control.is_visible_in_tree() and control.text == "Test the auxiliary feed", "The south switch offers the feed test")
	var before_trip := FileAccess.get_file_as_string(path)
	_expect(DirAccess.make_dir_absolute(path + ".tmp") == OK, "The test can interrupt the surge checkpoint")
	control.pressed.emit()
	_expect(FileAccess.get_file_as_string(path) == before_trip and control.text == "Test the auxiliary feed", "An interrupted surge preserves the position and interlock")
	_expect(DirAccess.remove_absolute(path + ".tmp") == OK, "The surge checkpoint can be retried")
	control.pressed.emit()
	var tripped := campaign.load_checkpoint()
	_expect(tripped["star_engine"] == {"stage": StarEngine.UNSURVEYED, "feed_tripped": true} and tripped["travel"]["cell"] == {"x": StarEngine.ENTRY.x, "y": StarEngine.ENTRY.y}, "Testing before grounding trips the breaker and returns the party to the hatch")
	view.free()

	view = _resume_campaign(progression, path)
	control = _button(view, "CampaignStarEngine")
	var journal := view.find_child("CampaignMentorBriefing", true, false) as Label
	_expect(campaign.load_checkpoint() == tripped and journal.text.contains("breaker tripped"), "Resume restores the retreat and recovery instructions")
	_walk_campaign_tiles(view, [Vector2i(1, 2), Vector2i(1, 1), StarEngine.GROUND_CELL])
	_expect(control.is_visible_in_tree() and control.text == "Ground the return conduit", "The return conduit can be grounded at the north ledge")
	control.pressed.emit()
	var grounded := campaign.load_checkpoint()
	_expect(grounded["star_engine"] == {"stage": StarEngine.GROUNDED, "feed_tripped": true}, "Grounding saves the interlock and retains the surge history")
	view.free()

	view = _resume_campaign(progression, path)
	_expect(campaign.load_checkpoint() == grounded, "The grounded feed survives resume")
	_walk_campaign_tiles(view, [Vector2i(1, 1), Vector2i(1, 2), StarEngine.FEED_CELL])
	control = _button(view, "CampaignStarEngine")
	control.pressed.emit()
	var live := campaign.load_checkpoint()
	_expect(live["star_engine"]["stage"] == StarEngine.AUXILIARY_LIVE and live["travel"]["cell"] == {"x": StarEngine.FEED_CELL.x, "y": StarEngine.FEED_CELL.y}, "A grounded feed powers the gantry without a retreat")
	_walk_campaign_tiles(view, [Vector2i(1, 2), StarEngine.CROSSING, Vector2i(3, 2), Vector2i(4, 2), StarEngine.SURVEY_CELL])
	_expect(control.is_visible_in_tree() and control.text == "Record the star-engine survey", "The live gantry reaches the survey station")
	control.pressed.emit()
	var surveyed := campaign.load_checkpoint()
	_expect(surveyed["star_engine"]["stage"] == StarEngine.SURVEYED and surveyed["progression"] == hatch["progression"], "Surveying records the clue and leaves the filing award pending")
	view.free()

	var survey_save := FileAccess.get_file_as_string(path)
	var invalid: Dictionary = JSON.parse_string(survey_save)
	invalid["star_engine"]["stage"] = StarEngine.GROUNDED
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(invalid))
	_expect(campaign.load_checkpoint().get("errors") == ["star_engine_feed_unavailable"], "Resuming across the gantry requires a powered feed")
	FileAccess.open(path, FileAccess.WRITE).store_string(survey_save)
	view = _resume_campaign(progression, path)
	_expect(campaign.load_checkpoint() == surveyed, "Resume restores the survey and position at the aperture")
	_walk_campaign_tiles(view, [Vector2i(4, 2), Vector2i(3, 2), StarEngine.CROSSING, Vector2i(1, 2), StarEngine.ENTRY])
	_button(view, "CampaignStarEngine").pressed.emit()
	var returned := campaign.load_checkpoint()
	_expect(returned["zone"] == Sink.ZONE and returned["travel"]["cell"] == hatch["travel"]["cell"], "Leaving the vault restores the exact hatch position")
	_walk_campaign_tiles(view, [Sink.REGISTER, Vector2i(4, 2), Sink.WARD, Sink.GALLERY, Vector2i(1, 2), Sink.ENTRY])
	_button(view, "CampaignSink").pressed.emit()
	to_sink.reverse()
	_walk_campaign_tiles(view, to_sink.slice(1))
	_button(view, "CampaignCanalStair").pressed.emit()
	_walk_campaign_tiles(view, [Vector2i(1, 2), Campaign.BRIDGE_AUDIT_CELL])
	_button(view, "CampaignWaterWrit").pressed.emit()
	var gate: Vector2i = WaterWrit.GATES[hatch["water_writ"]["route"]]
	_walk_campaign_tiles(view, [Vector2i(1, 2), WaterWrit.REVIEW_DESK, Vector2i(2, gate.y), gate, Vector2i(4, gate.y), Vector2i(5, gate.y), WaterWrit.REGISTER])
	control = _button(view, "CampaignStarEngine")
	_expect(control.is_visible_in_tree() and control.text == "File the star-engine survey", "The Canal Records Office accepts the survey")
	var before_report := FileAccess.get_file_as_string(path)
	_expect(DirAccess.make_dir_absolute(path + ".tmp") == OK, "The test can interrupt filing the survey")
	control.pressed.emit()
	_expect(FileAccess.get_file_as_string(path) == before_report and control.is_visible_in_tree() and campaign.load_checkpoint()["progression"] == hatch["progression"], "An interrupted filing leaves the survey and XP pending")
	_expect(DirAccess.remove_absolute(path + ".tmp") == OK, "The survey filing can be retried")
	control.pressed.emit()
	var filed := campaign.load_checkpoint()
	var xp: int = hatch["progression"]["xp_per_member"]
	_expect(filed["star_engine"] == {"stage": StarEngine.FILED, "feed_tripped": true} and filed["progression"]["xp_per_member"] == xp + StarEngine.REPORT_XP, "Filing records the survey and awards local XP once")
	_expect(filed["origin"] == hatch["origin"] and filed["sink"] == hatch["sink"] and not filed["official_rewards_allowed"] and not campaign.use_star_engine(StarEngine.FILE).get("ok", true), "Filing preserves prior progress and stays local")
	view.free()

	view = _resume_campaign(progression, path)
	journal = view.find_child("CampaignMentorBriefing", true, false) as Label
	_expect(campaign.load_checkpoint() == filed and journal.text.contains("The Convergence Equation"), "Resume restores the filed survey, XP, and lead")
	view.free()
	_test_convergence_return_trial(progression, campaign, path)

func _test_convergence_return_trial(progression: ProgressionView, campaign: Campaign, path: String) -> void:
	var view := _resume_campaign(progression, path)
	var starting := campaign.load_checkpoint()
	var gate: Vector2i = WaterWrit.GATES[starting["water_writ"]["route"]]
	var to_registrar := [WaterWrit.ENTRY, Vector2i(1, 2), WaterWrit.REVIEW_DESK, Vector2i(2, gate.y), gate, Vector2i(4, gate.y), Vector2i(5, gate.y), WaterWrit.REGISTER]
	var from_registrar := to_registrar.duplicate()
	from_registrar.reverse()
	_walk_campaign_tiles(view, from_registrar.slice(1))
	_button(view, "CampaignWaterWrit").pressed.emit()
	_walk_campaign_tiles(view, [Vector2i(1, 2), Campaign.CANAL_ENTRY])
	_button(view, "CampaignCanalStair").pressed.emit()
	var to_sink := [Campaign.STAIR_CELL, Vector2i(5, 1), Vector2i(5, 2), Vector2i(5, 3), Vector2i(4, 3), Vector2i(3, 3), Vector2i(2, 3), Vector2i(1, 3), Sink.EXTERIOR]
	_walk_campaign_tiles(view, to_sink.slice(1))
	_button(view, "CampaignSink").pressed.emit()
	(view.find_child("CampaignSinkWarning", true, false) as ConfirmationDialog).get_ok_button().pressed.emit()
	_walk_campaign_tiles(view, [Vector2i(1, 2), Sink.GALLERY, Sink.WARD, Vector2i(4, 2), Sink.REGISTER, Sink.STAR_ENGINE_HATCH])
	_button(view, "CampaignStarEngine").pressed.emit()
	(view.find_child("CampaignStarEngineWarning", true, false) as ConfirmationDialog).get_ok_button().pressed.emit()
	view.free()

	var legacy: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(path))
	legacy.erase("convergence_return")
	var unfiled := legacy.duplicate(true)
	unfiled["star_engine"]["stage"] = StarEngine.SURVEYED
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(unfiled))
	view = _resume_campaign(progression, path)
	_expect(not _button(view, "CampaignConvergenceTrial").is_visible_in_tree() and campaign.use_convergence_trial(ConvergenceTrial.BIND).get("errors", []).has("convergence_trial_action_unavailable"), "The return-anchor trial requires the filed star-engine survey")
	view.free()

	var unbound := legacy.duplicate(true)
	unbound["travel"]["cell"] = {"x": StarEngine.SURVEY_CELL.x, "y": StarEngine.SURVEY_CELL.y}
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(unbound))
	view = _resume_campaign(progression, path)
	_expect(not _button(view, "CampaignConvergenceTrial").is_visible_in_tree() and not campaign.use_convergence_trial(ConvergenceTrial.ENTER, true).get("ok", true), "The test aperture requires a bound return anchor")
	view.free()

	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(legacy))
	var initial := campaign.load_checkpoint()
	_expect(initial["convergence_return"] == ConvergenceTrial.UNBOUND and initial["star_engine"]["stage"] == StarEngine.FILED, "An older save preserves the survey and offers the return-anchor trial")
	view = _resume_campaign(progression, path)
	var control := _button(view, "CampaignConvergenceTrial")
	_expect(control.is_visible_in_tree() and control.text == "Bind the vault return anchor", "The party can bind the return anchor at the vault hatch")
	control.pressed.emit()
	var bound := campaign.load_checkpoint()
	_expect(bound["convergence_return"] == ConvergenceTrial.ANCHOR_BOUND and bound["travel"]["cell"] == initial["travel"]["cell"], "Binding saves the return anchor without moving the party")
	view.free()

	view = _resume_campaign(progression, path)
	_expect(campaign.load_checkpoint() == bound, "The bound anchor survives resume")
	var to_station := [Vector2i(1, 2), StarEngine.CROSSING, Vector2i(3, 2), Vector2i(4, 2), StarEngine.SURVEY_CELL]
	_walk_campaign_tiles(view, to_station)
	control = _button(view, "CampaignConvergenceTrial")
	var warning := view.find_child("CampaignConvergenceTrialWarning", true, false) as ConfirmationDialog
	_expect(control.is_visible_in_tree() and campaign.use_convergence_trial(ConvergenceTrial.ENTER).get("errors", []).has("convergence_trial_requires_confirmation"), "Entering the test aperture requires explicit consent")
	var departure := campaign.load_checkpoint()
	control.pressed.emit()
	_expect(warning.visible and warning.dialog_text.replace("\n", " ").contains("recall") and campaign.load_checkpoint() == departure, "The warning names the recall control and return location")
	warning.get_cancel_button().pressed.emit()
	_expect(campaign.load_checkpoint() == departure, "Cancelling keeps the party at the survey station")
	control.pressed.emit()
	warning.get_ok_button().pressed.emit()
	var entered := campaign.load_checkpoint()
	_expect(entered["zone"] == ConvergenceTrial.ZONE and entered["travel"]["cell"] == {"x": ConvergenceTrial.ENTRY.x, "y": ConvergenceTrial.ENTRY.y} and (view.find_child("CampaignHeading", true, false) as Label).text == "Return Calibration Chamber", "The test aperture opens a local calibration chamber at its recall plate")
	_expect(control.is_visible_in_tree() and control.text == "Recall to the vault hatch", "The party can recall before synchronizing the beacon")
	control.pressed.emit()
	var aborted := campaign.load_checkpoint()
	_expect(aborted["zone"] == StarEngine.ZONE and aborted["travel"]["cell"] == bound["travel"]["cell"] and aborted["convergence_return"] == ConvergenceTrial.ANCHOR_BOUND, "An early recall returns to the bound hatch without recording a proof")

	_walk_campaign_tiles(view, to_station)
	control.pressed.emit()
	warning.get_ok_button().pressed.emit()
	_walk_campaign_tiles(view, [Vector2i(1, 2), Vector2i(1, 3), Vector2i(2, 3), Vector2i(3, 3), Vector2i(3, 2), Vector2i(3, 1), ConvergenceTrial.BEACON])
	_expect(control.is_visible_in_tree() and control.text == "Synchronize the trial beacon" and not campaign.use_convergence_trial(ConvergenceTrial.RECALL).get("ok", true), "The far beacon verifies the test signal, and recall requires the arrival plate")
	control.pressed.emit()
	var synced := campaign.load_checkpoint()
	_expect(synced["convergence_return"] == ConvergenceTrial.BEACON_SYNCED and synced["zone"] == ConvergenceTrial.ZONE, "Synchronizing the beacon records the signal before the return leg")
	view.free()

	var trial_save := FileAccess.get_file_as_string(path)
	var invalid: Dictionary = JSON.parse_string(trial_save)
	invalid["zone"] = StarEngine.ZONE
	invalid["travel"]["cell"] = {"x": StarEngine.ENTRY.x, "y": StarEngine.ENTRY.y}
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(invalid))
	_expect(campaign.load_checkpoint().get("errors", []).has("convergence_trial_checkpoint_invalid"), "A synchronized beacon checkpoint requires the chamber until the party recalls")
	FileAccess.open(path, FileAccess.WRITE).store_string(trial_save)
	view = _resume_campaign(progression, path)
	_expect(campaign.load_checkpoint() == synced, "Resuming mid-trial preserves the synchronized beacon")
	_walk_campaign_tiles(view, [Vector2i(3, 1), Vector2i(3, 2), Vector2i(3, 3), Vector2i(2, 3), Vector2i(1, 3), Vector2i(1, 2), ConvergenceTrial.ENTRY])
	control = _button(view, "CampaignConvergenceTrial")
	var before_recall := FileAccess.get_file_as_string(path)
	_expect(DirAccess.make_dir_absolute(path + ".tmp") == OK, "The test can interrupt saving a successful recall")
	control.pressed.emit()
	_expect(FileAccess.get_file_as_string(path) == before_recall and control.is_visible_in_tree(), "Interrupted recall keeps the party at the plate with proof pending")
	_expect(DirAccess.remove_absolute(path + ".tmp") == OK, "The recall can be saved again")
	control.pressed.emit()
	var proven := campaign.load_checkpoint()
	_expect(proven["convergence_return"] == ConvergenceTrial.RETURN_PROVEN and proven["zone"] == StarEngine.ZONE and proven["travel"]["cell"] == bound["travel"]["cell"], "Successful recall commits the proof and the exact bound hatch position together")
	_button(view, "CampaignStarEngine").pressed.emit()
	_walk_campaign_tiles(view, [Sink.REGISTER, Vector2i(4, 2), Sink.WARD, Sink.GALLERY, Vector2i(1, 2), Sink.ENTRY])
	_button(view, "CampaignSink").pressed.emit()
	to_sink.reverse()
	_walk_campaign_tiles(view, to_sink.slice(1))
	_button(view, "CampaignCanalStair").pressed.emit()
	_walk_campaign_tiles(view, [Vector2i(1, 2), Campaign.BRIDGE_AUDIT_CELL])
	_button(view, "CampaignWaterWrit").pressed.emit()
	_walk_campaign_tiles(view, to_registrar.slice(1))
	var report := _button(view, "CampaignConvergenceTrial")
	_expect(report.is_visible_in_tree() and report.text == "File the tested return proof", "The registrar accepts proof after a verified recall")
	var before_file := FileAccess.get_file_as_string(path)
	_expect(DirAccess.make_dir_absolute(path + ".tmp") == OK, "The test can interrupt filing the return proof")
	report.pressed.emit()
	_expect(FileAccess.get_file_as_string(path) == before_file and report.is_visible_in_tree(), "Interrupted filing keeps the pending proof at the registrar")
	_expect(DirAccess.remove_absolute(path + ".tmp") == OK, "The proof can be filed again")
	report.pressed.emit()
	var filed := campaign.load_checkpoint()
	_expect(filed["convergence_return"] == ConvergenceTrial.FILED and filed["origin"] == initial["origin"] and filed["progression"] == initial["progression"] and not filed["official_rewards_allowed"], "Filing records the local Convergence proof with the campaign origin and progression intact")
	_expect(not campaign.use_convergence_trial(ConvergenceTrial.FILE).get("ok", true), "The return proof is filed once")
	view.free()

	view = _resume_campaign(progression, path)
	var journal := view.find_child("CampaignMentorBriefing", true, false) as Label
	_expect(campaign.load_checkpoint() == filed and journal.text.contains("tested return anchor"), "The Convergence return proof survives resume at the registrar")
	view.free()
	_test_archive_accord(progression, campaign, path)

func _test_archive_accord(progression: ProgressionView, campaign: Campaign, path: String) -> void:
	var legacy: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(path))
	legacy.erase("archive_accord")
	var unfiled := legacy.duplicate(true)
	unfiled["convergence_return"] = ConvergenceTrial.RETURN_PROVEN
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(unfiled))
	var view := _resume_campaign(progression, path)
	_expect(not _button(view, "CampaignAccordPublicIndex").is_visible_in_tree() and Campaign.archive_accord_actions(campaign.load_checkpoint(), WaterWrit.FREIGHT_TALLY).is_empty(), "The accord requires the filed return proof")
	view.free()

	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(legacy))
	var initial := campaign.load_checkpoint()
	_expect(initial["archive_accord"] == ArchiveAccord.INITIAL_PROGRESS and initial["convergence_return"] == ConvergenceTrial.FILED and not Campaign.ekur_act_i_complete(initial), "An older save keeps the return proof and opens the hearing")
	view = _resume_campaign(progression, path)
	var journal := view.find_child("CampaignMentorBriefing", true, false) as Label
	_expect(journal.text.contains("Hear both petitions") and not campaign.use_archive_accord(ArchiveAccord.PUBLIC_INDEX, true).get("ok", true), "The registrar requires both petitions before accepting a decision")
	var gate: Vector2i = WaterWrit.GATES[initial["water_writ"]["route"]]
	var to_review := [WaterWrit.REGISTER, Vector2i(5, gate.y), Vector2i(4, gate.y), gate, Vector2i(2, gate.y), WaterWrit.REVIEW_DESK]
	var from_review := to_review.duplicate()
	from_review.reverse()
	_walk_campaign_tiles(view, to_review.slice(1))
	_walk_campaign_tiles(view, [Vector2i(1, 2), WaterWrit.FREIGHT_TALLY])
	var hearing := _button(view, "CampaignAccordHearing")
	_expect(hearing.is_visible_in_tree() and hearing.text.contains("Home Order"), "The freight tally offers the Home Order petition")
	hearing.pressed.emit()
	var first_petition := campaign.load_checkpoint()
	_expect(first_petition["archive_accord"]["heard_home_order"] and not first_petition["archive_accord"]["heard_houses"] and journal.text.contains("city auditors"), "Hearing the Home Order records the proposal")
	view.free()

	view = _resume_campaign(progression, path)
	journal = view.find_child("CampaignMentorBriefing", true, false) as Label
	_expect(campaign.load_checkpoint() == first_petition and journal.text.contains("public index"), "Resume preserves the first petition and location")
	_walk_campaign_tiles(view, [Vector2i(1, 2), WaterWrit.REVIEW_DESK])
	_walk_campaign_tiles(view, from_review.slice(1))
	_expect(not _button(view, "CampaignAccordHouseCopies").is_visible_in_tree() and not campaign.use_archive_accord(ArchiveAccord.HOUSE_COPIES, true).get("ok", true), "One hearing leaves both decisions unavailable")
	_walk_campaign_tiles(view, to_review.slice(1))
	_walk_campaign_tiles(view, [Vector2i(1, 2), WaterWrit.RELIEF_ROSTER])
	hearing = _button(view, "CampaignAccordHearing")
	_expect(hearing.is_visible_in_tree() and hearing.text.contains("household delegates"), "The relief roster offers the household petition")
	hearing.pressed.emit()
	_expect(campaign.load_checkpoint()["archive_accord"]["heard_houses"] and journal.text.contains("certified copies"), "Hearing the delegates records their proposed safeguard")
	_walk_campaign_tiles(view, [Vector2i(1, 2), WaterWrit.REVIEW_DESK])
	_walk_campaign_tiles(view, from_review.slice(1))
	var public_index := _button(view, "CampaignAccordPublicIndex")
	var house_copies := _button(view, "CampaignAccordHouseCopies")
	var confirmation := view.find_child("CampaignAccordConfirmation", true, false) as ConfirmationDialog
	_expect(public_index.is_visible_in_tree() and house_copies.is_visible_in_tree() and campaign.use_archive_accord(ArchiveAccord.PUBLIC_INDEX).get("errors") == ["archive_accord_confirmation_required"], "Both decisions become available and require ratification")
	var before_choice := FileAccess.get_file_as_string(path)
	var invalid: Dictionary = JSON.parse_string(before_choice)
	invalid["archive_accord"]["heard_houses"] = false
	invalid["archive_accord"]["decision"] = ArchiveAccord.PUBLIC_INDEX
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(invalid))
	_expect(campaign.load_checkpoint().get("errors") == ["archive_accord_checkpoint_invalid"], "A saved decision requires both hearings")
	FileAccess.open(path, FileAccess.WRITE).store_string(before_choice)
	public_index.pressed.emit()
	_expect(confirmation.visible and confirmation.dialog_text.replace("\n", " ").contains("Home Order standing"), "The public index confirmation explains standing")
	confirmation.get_cancel_button().pressed.emit()
	_expect(FileAccess.get_file_as_string(path) == before_choice, "Canceling keeps both proposals available")
	public_index.pressed.emit()
	_expect(DirAccess.make_dir_absolute(path + ".tmp") == OK, "The test can interrupt ratification")
	confirmation.get_ok_button().pressed.emit()
	_expect(FileAccess.get_file_as_string(path) == before_choice and public_index.is_visible_in_tree() and not Campaign.ekur_act_i_complete(campaign.load_checkpoint()), "Interrupted ratification leaves the decision pending")
	_expect(DirAccess.remove_absolute(path + ".tmp") == OK, "Ratification can be retried")
	public_index.pressed.emit()
	confirmation.get_ok_button().pressed.emit()
	var public_filed := campaign.load_checkpoint()
	_expect(Campaign.ekur_act_i_complete(public_filed) and public_filed["archive_accord"]["decision"] == ArchiveAccord.PUBLIC_INDEX, "Publishing the index completes Ekur-Nibiru Act I")
	_expect(public_filed["progression"]["level"] == ActTwoSignal.REQUIRED_LEVEL and Campaign.ekur_act_ii_ready(public_filed), "The public accord reaches Act II without an optional encounter")
	_expect(Campaign.ekur_faction_standing(public_filed, ArchiveAccord.HOME_ORDER) == 1 and Campaign.ekur_faction_standing(public_filed, ArchiveAccord.PRESSURE_FRONT) == 0, "The public index grants Home Order standing")
	_expect(not campaign.use_archive_accord(ArchiveAccord.HOUSE_COPIES, true).get("ok", true), "A completed accord cannot be changed")
	view.free()

	view = _resume_campaign(progression, path)
	journal = view.find_child("CampaignMentorBriefing", true, false) as Label
	_expect(campaign.load_checkpoint() == public_filed and journal.text.contains("Ekur-Nibiru Act I complete"), "Resume restores the public accord and Act I completion")
	view.free()
	var public_patrol: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(path))
	public_patrol["zone"] = CedarSpine.ZONE
	public_patrol["travel"]["cell"] = {"x": Wilderness.PATROL_CELL.x, "y": Wilderness.PATROL_CELL.y}
	public_patrol["cedar_wilderness"]["travel_ticks"] += Wilderness.STEPS_PER_BUCKET
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(public_patrol))
	view = _resume_campaign(progression, path)
	_expect(Campaign.cedar_wilderness_status(campaign.load_checkpoint(), Wilderness.PATROL_ID) == Wilderness.READY and _button(view, "CampaignCedarSpine").is_visible_in_tree(), "The public index keeps the pending patrol encounter available")
	view.free()

	FileAccess.open(path, FileAccess.WRITE).store_string(before_choice)
	view = _resume_campaign(progression, path)
	house_copies = _button(view, "CampaignAccordHouseCopies")
	confirmation = view.find_child("CampaignAccordConfirmation", true, false) as ConfirmationDialog
	house_copies.pressed.emit()
	_expect(confirmation.visible and confirmation.dialog_text.replace("\n", " ").contains("Pressure Front standing") and confirmation.dialog_text.replace("\n", " ").contains("patrol"), "The household confirmation explains standing and patrol passage")
	confirmation.get_ok_button().pressed.emit()
	var house_filed := campaign.load_checkpoint()
	_expect(Campaign.ekur_act_i_complete(house_filed) and house_filed["archive_accord"]["decision"] == ArchiveAccord.HOUSE_COPIES and not house_filed["official_rewards_allowed"], "Certified copies complete the local Act I route")
	_expect(Campaign.ekur_faction_standing(house_filed, ArchiveAccord.HOME_ORDER) == 0 and Campaign.ekur_faction_standing(house_filed, ArchiveAccord.PRESSURE_FRONT) == 1, "Certified copies grant Pressure Front standing")
	_expect(house_filed["progression"] == public_filed["progression"] and Campaign.ekur_act_ii_ready(house_filed), "Both accord choices reach the same level-ten threshold")
	_expect(house_filed["convergence_return"] == initial["convergence_return"] and house_filed["cedar_wilderness"] == initial["cedar_wilderness"], "Ratification preserves the return proof and patrol history")
	view.free()

	var house_save := FileAccess.get_file_as_string(path)
	var house_patrol: Dictionary = JSON.parse_string(house_save)
	house_patrol["zone"] = public_patrol["zone"]
	house_patrol["travel"]["cell"] = public_patrol["travel"]["cell"]
	house_patrol["cedar_wilderness"]["travel_ticks"] = public_patrol["cedar_wilderness"]["travel_ticks"]
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(house_patrol))
	view = _resume_campaign(progression, path)
	journal = view.find_child("CampaignMentorBriefing", true, false) as Label
	_expect(Campaign.cedar_wilderness_status(campaign.load_checkpoint(), Wilderness.PATROL_ID) == Wilderness.FRIENDLY and not _button(view, "CampaignCedarSpine").is_visible_in_tree() and journal.text.contains("lets the party pass"), "The recorded household accord grants peaceful patrol passage")
	_expect(not campaign.use_cedar_spine(Wilderness.CONFRONT, true).get("ok", true), "A friendly patrol cannot be started as a hostile encounter")
	view.free()
	FileAccess.open(path, FileAccess.WRITE).store_string(house_save)
	view = _resume_campaign(progression, path)
	journal = view.find_child("CampaignMentorBriefing", true, false) as Label
	_expect(campaign.load_checkpoint() == house_filed and journal.text.contains("certified copies"), "Resume restores the household accord")
	view.free()
	_test_ekur_act_two_signal(progression, campaign, path)

func _test_ekur_act_two_signal(progression: ProgressionView, campaign: Campaign, path: String) -> void:
	var legacy: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(path))
	legacy.erase("act_two_signal")
	var invalid := legacy.duplicate(true)
	invalid["archive_accord"]["decision"] = ""
	invalid["act_two_signal"] = ActTwoSignal.BRIEFED
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(invalid))
	_expect(campaign.load_checkpoint().get("errors") == ["act_two_signal_checkpoint_invalid"], "An Act II checkpoint requires the ratified accord")
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(legacy))
	var ready := campaign.load_checkpoint()
	_expect(ready["act_two_signal"] == ActTwoSignal.UNSTARTED and ready["progression"]["xp_per_member"] == 10000 and Campaign.ekur_act_ii_ready(ready), "An older signed accord unlocks Act II at level ten")
	var below_level := ready.duplicate(true)
	below_level["progression"]["level"] = ActTwoSignal.REQUIRED_LEVEL - 1
	_expect(not Campaign.ekur_act_ii_ready(below_level) and Campaign.act_two_signal_action(below_level, WaterWrit.REGISTER).is_empty(), "The briefing requires the level threshold even after the accord")

	var view := _resume_campaign(progression, path)
	var control := _button(view, "CampaignActTwoSignal")
	_expect(control.is_visible_in_tree() and control.text == "Begin Act II · The Stray Signal", "The passage registrar offers The Stray Signal")
	control.pressed.emit()
	var briefed := campaign.load_checkpoint()
	_expect(briefed["act_two_signal"] == ActTwoSignal.BRIEFED and briefed["progression"] == ready["progression"], "Accepting records the Iltara objective without awarding XP")
	_expect(not campaign.act_on_stray_signal(ActTwoSignal.BEGIN).get("ok", true), "The briefing can be accepted once")
	view.free()

	view = _resume_campaign(progression, path)
	var journal := view.find_child("CampaignMentorBriefing", true, false) as Label
	_expect(campaign.load_checkpoint() == briefed and journal.text.contains("record the return signal"), "Resume restores the Act II briefing")
	_walk_campaign_tiles(view, [WaterWrit.PASSAGE])
	_button(view, "CampaignWaterWrit").pressed.emit()
	_button(view, "CampaignCanalDispatch").pressed.emit()
	(view.find_child("CampaignCanalDispatchWarning", true, false) as ConfirmationDialog).get_ok_button().pressed.emit()
	_walk_campaign_tiles(view, [Vector2i(1, 2), Vector2i(2, 2), CanalDispatch.SWING_GATE, DryQuays.DEPOT_WALKWAY])
	_button(view, "CampaignDryQuays").pressed.emit()
	_walk_campaign_tiles(view, [DryQuays.FACTOR, Vector2i(2, 2), DryQuays.NEXUS_CELL])
	_button(view, "CampaignNexusToIltara").pressed.emit()
	control = _button(view, "CampaignActTwoSignal")
	_expect(control.is_visible_in_tree() and control.text.contains("nexus return signal") and not campaign.act_on_stray_signal(ActTwoSignal.MEASURE_OVERLOOK).get("ok", true), "The nexus reading must come first")
	control.pressed.emit()
	var measured := campaign.load_checkpoint()
	_expect(measured["act_two_signal"] == ActTwoSignal.NEXUS_MEASURED and measured["zone"] == Iltara.ZONE, "Recording the nexus signal saves the first reading")
	view.free()

	view = _resume_campaign(progression, path)
	journal = view.find_child("CampaignMentorBriefing", true, false) as Label
	_expect(campaign.load_checkpoint() == measured and journal.text.contains("harbor overlook"), "Resume restores the first reading at the landing")
	_walk_campaign_tiles(view, [Vector2i(1, 2), Vector2i(2, 2), Vector2i(3, 2), Iltara.OVERLOOK])
	control = _button(view, "CampaignActTwoSignal")
	_expect(control.is_visible_in_tree() and control.text == "Record the stray signal", "The overlook offers the second reading")
	control.pressed.emit()
	var readings := campaign.load_checkpoint()
	_expect(readings["act_two_signal"] == ActTwoSignal.OVERLOOK_MEASURED and readings["progression"] == ready["progression"] and not campaign.act_on_stray_signal(ActTwoSignal.REPORT).get("ok", true), "The second reading saves the evidence and the report requires the clerk")
	_walk_campaign_tiles(view, [Vector2i(3, 2), Vector2i(2, 2), Iltara.REGISTRAR])
	_expect(control.is_visible_in_tree() and control.text.contains("harbor clerk"), "The harbor clerk accepts both readings")
	var before_report := FileAccess.get_file_as_string(path)
	_expect(DirAccess.make_dir_absolute(path + ".tmp") == OK, "The test can interrupt filing the signal report")
	control.pressed.emit()
	_expect(FileAccess.get_file_as_string(path) == before_report and control.is_visible_in_tree() and campaign.load_checkpoint()["progression"] == ready["progression"], "An interrupted signal report leaves both readings and XP pending")
	_expect(DirAccess.remove_absolute(path + ".tmp") == OK, "The report can be retried")
	control.pressed.emit()
	var filed := campaign.load_checkpoint()
	_expect(filed["act_two_signal"] == ActTwoSignal.REPORTED and filed["progression"]["xp_per_member"] == ready["progression"]["xp_per_member"] + ActTwoSignal.REPORT_XP and not filed["official_rewards_allowed"], "Reporting saves the evidence and one-time local XP")
	_expect(not campaign.act_on_stray_signal(ActTwoSignal.REPORT).get("ok", true), "The signal report cannot award XP twice")
	_expect(filed["archive_accord"] == ready["archive_accord"] and filed["cedar_wilderness"] == ready["cedar_wilderness"], "The report preserves the accord and patrol history")
	view.free()

	view = _resume_campaign(progression, path)
	journal = view.find_child("CampaignMentorBriefing", true, false) as Label
	_expect(campaign.load_checkpoint() == filed and journal.text.contains("charted the source"), "Resume restores the completed report, breakwater lead, and reward")
	view.free()
	_test_iltara_breakwater(progression, campaign, path)

func _test_breakwater_species_pressure(progression: ProgressionView, path: String) -> void:
	var before_fight: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(path))
	var test_path := path + ".pressure"
	for profile in [["sirian", "", true], ["starseed", "sirian", true], ["starseed", "human_terran", false], ["StarSeed", "Sirian", true], ["StarSeed", "Human_Terran", false]]:
		var draft := before_fight.duplicate(true)
		var companion: Dictionary = draft["companion"]
		companion["species_id"] = profile[0]
		companion["origin_selection"] = {} if profile[1].is_empty() else {"physical_species_id": profile[1]}
		companion["starter_allocation"] = {"initiative": Campaign.STARTER_POINTS}
		_write_test_save(test_path, draft)
		var campaign := Campaign.new(progression, test_path)
		var view := _resume_campaign(progression, test_path)
		_button(view, "CampaignBreakwater").pressed.emit()
		var started := campaign.load_checkpoint()
		var battle: Dictionary = started.get("encounter", {})
		var resistant: bool = profile[2]
		var expected := 1 if resistant else 2
		_expect(battle.get("id") == Encounter.BREAKWATER_ID and battle.get("active_unit") == "companion", "The alternate species build reaches the Breakwater and acts first")
		if battle.get("id") != Encounter.BREAKWATER_ID:
			view.free()
			continue
		_expect(started["breakwater"]["sentry"].get("tide_resistance") == {"hero": false, "companion": resistant}, "The deployed encounter locks the physical species’ pressure resistance")
		if profile[0] == "StarSeed" and profile[1] == "Sirian":
			var fresh: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(test_path))
			var version_twenty_two := fresh.duplicate(true)
			version_twenty_two["breakwater"]["sentry"]["rules_version"] = Encounter.CANONICAL_SPECIES_HAZARD_RULES_VERSION
			_write_test_save(test_path, version_twenty_two)
			var v22_resumed := campaign.load_checkpoint()
			_expect(v22_resumed.get("ok", false) and v22_resumed["encounter"]["tide"]["damage_by_unit"]["companion"] == 1, "Version 22 retains canonical Starseed hazard protection after the class rules upgrade")
			var old_fight := fresh.duplicate(true)
			old_fight["breakwater"]["sentry"]["rules_version"] = Encounter.REST_RULES_VERSION
			old_fight["breakwater"]["sentry"]["tide_resistance"]["companion"] = false
			_write_test_save(test_path, old_fight)
			var old_loaded := campaign.load_checkpoint()
			_expect(old_loaded.get("ok", false) and old_loaded["encounter"]["tide"]["damage_by_unit"]["companion"] == 2, "Version 21 mixed-case Starseed replays its original unprotected surge")
			old_fight["breakwater"]["sentry"]["rules_version"] = Encounter.RULES_VERSION
			_write_test_save(test_path, old_fight)
			_expect(campaign.load_checkpoint().get("errors", []).has("breakwater_checkpoint_invalid"), "Version 22 rejects a forged legacy resistance result")
			_write_test_save(test_path, fresh)
			_expect(campaign.load_checkpoint() == started, "The corrected encounter resumes with its physical resistance")
		_expect(battle["tide"]["damage_by_unit"] == {"hero": 2, "companion": expected, Encounter.BREAKWATER_OPPONENT: 2}, "The tide forecast is specific to the party member")
		var channel := _button(view, "ArchiveTile2_2")
		var roster := view.find_child("ArchiveRoster", true, false) as Label
		_expect(not channel.disabled and channel.tooltip_text.contains("%d damage" % expected) and roster.text.contains("Pressure resistance") == resistant, "The board and roster explain who resists the surge")
		channel.pressed.emit()
		_button(view, "ArchiveGuard").pressed.emit()
		_button(view, "ArchiveGuard").pressed.emit()
		var wet := campaign.load_checkpoint()
		var tide_event := {"tide_target": "companion", "damage": expected}
		if resistant:
			tide_event["pressure_resisted"] = true
		_expect(wet["encounter"]["events"].has(tide_event) and not wet["encounter"]["tide"]["surges_next"], "The surge applies the locked species result before receding")
		view.free()

		view = _resume_campaign(progression, test_path)
		var events := view.find_child("ArchiveEvents", true, false) as Label
		var log_text := "resisted the tide pressure and took 1 damage" if resistant else "The tide hit"
		_expect(campaign.load_checkpoint() == wet and events.text.contains(log_text), "Resume restores the same health, tide phase, and event text")
		view.free()
		if profile[0] == "StarSeed" and profile[1] == "Sirian":
			var old_surge: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(test_path))
			old_surge["breakwater"]["sentry"]["rules_version"] = Encounter.REST_RULES_VERSION
			old_surge["breakwater"]["sentry"]["tide_resistance"]["companion"] = false
			_write_test_save(test_path, old_surge)
			var old_resumed := campaign.load_checkpoint()
			_expect(old_resumed.get("ok", false) and old_resumed["encounter"]["events"].has({"tide_target": "companion", "damage": 2}) and campaign.load_checkpoint() == old_resumed, "Version 21 replays recorded commands with its original mixed-case surge outcome")
		if profile[1] == "sirian":
			var saved: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(test_path))
			var forged := saved.duplicate(true)
			forged["breakwater"]["sentry"]["tide_resistance"]["companion"] = false
			_write_test_save(test_path, forged)
			_expect(campaign.load_checkpoint().get("errors", []).has("breakwater_checkpoint_invalid"), "Resume rejects a resistance value that disagrees with the saved species")
			var older := saved.duplicate(true)
			older["breakwater"]["sentry"]["rules_version"] = Encounter.ACTION_CAPACITY_RULES_VERSION
			older["breakwater"]["sentry"].erase("tide_resistance")
			_write_test_save(test_path, older)
			var old_battle: Dictionary = campaign.load_checkpoint()["encounter"]
			_expect(old_battle.has("action_budget") and not old_battle["tide"].has("damage_by_unit") and old_battle["events"].has({"tide_target": "companion", "damage": 2}), "A version-seven fight retains both its turn budget and its original surge damage")

	DirAccess.remove_absolute(test_path)

func _test_iltara_breakwater(progression: ProgressionView, campaign: Campaign, path: String) -> void:
	var view := _resume_campaign(progression, path)
	_walk_campaign_tiles(view, [Vector2i(2, 2), Vector2i(3, 2), Iltara.OVERLOOK, Iltara.BREAKWATER_STEPS])
	view.free()

	var legacy: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(path))
	legacy.erase("breakwater")
	var unfiled := legacy.duplicate(true)
	unfiled["act_two_signal"] = ActTwoSignal.OVERLOOK_MEASURED
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(unfiled))
	view = _resume_campaign(progression, path)
	_expect(not _button(view, "CampaignBreakwater").is_visible_in_tree() and not campaign.use_breakwater(Breakwater.ENTER, true).get("ok", true), "The breakwater opens after filing both readings from The Stray Signal")
	view.free()

	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(legacy))
	var previous := campaign.load_checkpoint()
	_expect(previous["breakwater"] == Breakwater.INITIAL_PROGRESS and previous["act_two_signal"] == ActTwoSignal.REPORTED, "Older Iltara saves keep their filed readings and initialize the breakwater expedition")
	view = _resume_campaign(progression, path)
	var control := _button(view, "CampaignBreakwater")
	var warning := view.find_child("CampaignBreakwaterWarning", true, false) as ConfirmationDialog
	_expect(control.is_visible_in_tree() and campaign.use_breakwater(Breakwater.ENTER).get("errors", []).has("breakwater_requires_confirmation"), "The harbor steps require breakwater risk confirmation")
	control.pressed.emit()
	_expect(warning.visible and warning.dialog_text.replace("\n", " ").contains("tide") and campaign.load_checkpoint() == previous, "The harbor warning describes the tide before moving the party")
	warning.get_cancel_button().pressed.emit()
	_expect(campaign.load_checkpoint() == previous, "Cancelling the crossing keeps the party at the harbor steps")
	var before_crossing := FileAccess.get_file_as_string(path)
	_expect(DirAccess.make_dir_absolute(path + ".tmp") == OK, "The test can interrupt crossing to the breakwater")
	control.pressed.emit()
	warning.get_ok_button().pressed.emit()
	_expect(FileAccess.get_file_as_string(path) == before_crossing, "Interrupted travel keeps the original harbor checkpoint")
	_expect(DirAccess.remove_absolute(path + ".tmp") == OK, "Breakwater travel can be saved again")
	control.pressed.emit()
	warning.get_ok_button().pressed.emit()
	var entered := campaign.load_checkpoint()
	_expect(entered["zone"] == Breakwater.ZONE and (view.find_child("CampaignHeading", true, false) as Label).text == "Iltara Breakwater", "The harbor steps open the new breakwater map")

	_walk_campaign_tiles(view, [Vector2i(1, 2), Vector2i(2, 2), Breakwater.SENTRY_CELL])
	_expect(_button(view, "CampaignTile4_2").disabled and campaign.move_to(Vector2i(4, 2)).get("errors", []).has("breakwater_sentry_blocks_relay"), "The sentry blocks passage to the east relay")
	_test_breakwater_species_pressure(progression, path)
	control.pressed.emit()
	var fight := campaign.load_checkpoint()
	_expect(fight["encounter"]["id"] == Encounter.BREAKWATER_ID and fight["encounter"]["opponent"] == Encounter.BREAKWATER_OPPONENT and fight["encounter"]["tide"]["cells"] == Encounter.BREAKWATER_TIDE_CELLS, "The sentry encounter loads the authored seawall and tide channels")
	for turn in range(48):
		if fight["encounter"]["status"] != "active":
			break
		_button(view, "ArchiveGuard").pressed.emit()
		fight = campaign.load_checkpoint()
	_expect(fight["encounter"]["status"] == "defeated" and fight["zone"] == Breakwater.ZONE and fight["travel"]["cell"] == {"x": Breakwater.ENTRY.x, "y": Breakwater.ENTRY.y}, "A loss returns the party to the harbor steps")
	_walk_campaign_tiles(view, [Vector2i(1, 2), Vector2i(2, 2), Breakwater.SENTRY_CELL])
	_expect(control.is_visible_in_tree() and control.text.begins_with("Retry"), "The party can retry the sentry after regrouping")
	control.pressed.emit()

	var fresh: Dictionary = campaign.load_checkpoint()["encounter"]
	var tide_target: String = fresh["active_unit"]
	var channel := _button(view, "ArchiveTile2_2")
	_expect(not channel.disabled and channel.tooltip_text.contains("Surge"), "The tactical UI marks the channel and its impending surge")
	channel.pressed.emit()
	_button(view, "ArchiveGuard").pressed.emit()
	_button(view, "ArchiveGuard").pressed.emit()
	var wet := campaign.load_checkpoint()
	_expect(wet["encounter"]["events"].has({"tide_target": tide_target, "damage": 2}) and not wet["encounter"]["tide"]["surges_next"], "The tide hits the unit in the flooded channel and then recedes")
	view.free()

	view = _resume_campaign(progression, path)
	var events := view.find_child("ArchiveEvents", true, false) as Label
	_expect(campaign.load_checkpoint() == wet and events.text.contains("The tide hit"), "Resume preserves the surge damage and phase without applying the surge twice")
	var strike := _button(view, "ArchiveStrike")
	for turn in range(24):
		var combat: Dictionary = campaign.load_checkpoint()["encounter"]
		if combat["status"] != "active":
			break
		var unit: Dictionary = combat["units"][combat["active_unit"]]
		var enemy: Dictionary = combat["units"][combat["opponent"]]
		var distance: int = absi(unit["x"] - enemy["x"]) + absi(unit["y"] - enemy["y"])
		var channel_underfoot: bool = combat["tide"]["cells"].has({"x": unit["x"], "y": unit["y"]})
		var move := {}
		var best_distance := distance if not channel_underfoot else 20
		for tile in combat["moves"]:
			var tile_distance: int = absi(tile["x"] - enemy["x"]) + absi(tile["y"] - enemy["y"])
			if tile_distance < best_distance and not combat["tide"]["cells"].has(tile):
				move = tile
				best_distance = tile_distance
		if not move.is_empty():
			_button(view, "ArchiveTile%d_%d" % [move["x"], move["y"]]).pressed.emit()
		if strike.disabled:
			_button(view, "ArchiveGuard").pressed.emit()
		else:
			strike.pressed.emit()
	var won := campaign.load_checkpoint()
	_expect(Campaign.encounter_status(won, Encounter.BREAKWATER_ID) == "won" and not _button(view, "CampaignTile4_2").disabled, "Closing on dry tiles and trading strikes disables the sentry and opens the east crossing")
	_walk_campaign_tiles(view, [Vector2i(4, 2), Vector2i(5, 2), Breakwater.RELAY_CELL])
	control = _button(view, "CampaignBreakwater")
	_expect(control.is_visible_in_tree() and control.text == "Sample the relay pulse", "The cleared breakwater exposes the source of the stray signal")
	control.pressed.emit()
	var sampled := campaign.load_checkpoint()
	_expect(sampled["breakwater"]["relay_sampled"] and not sampled["breakwater"]["reported"] and sampled["progression"] == previous["progression"], "Sampling the relay records the evidence before any XP award")
	view.free()

	var relay_save := FileAccess.get_file_as_string(path)
	var invalid: Dictionary = JSON.parse_string(relay_save)
	invalid["breakwater"]["sentry"] = {}
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(invalid))
	_expect(campaign.load_checkpoint().get("errors") == ["breakwater_checkpoint_invalid"], "A saved relay sample requires defeating the sentry")
	FileAccess.open(path, FileAccess.WRITE).store_string(relay_save)
	view = _resume_campaign(progression, path)
	_expect(campaign.load_checkpoint() == sampled, "The relay sample and cleared sentry survive reopen")
	_walk_campaign_tiles(view, [Vector2i(5, 2), Vector2i(4, 2), Breakwater.SENTRY_CELL, Vector2i(2, 2), Vector2i(1, 2), Breakwater.ENTRY])
	_button(view, "CampaignBreakwater").pressed.emit()
	var returned := campaign.load_checkpoint()
	_expect(returned["zone"] == Iltara.ZONE and returned["travel"]["cell"] == previous["travel"]["cell"], "Returning from the breakwater restores the exact harbor steps")
	_walk_campaign_tiles(view, [Iltara.OVERLOOK, Vector2i(3, 2), Vector2i(2, 2), Iltara.REGISTRAR])
	var report := _button(view, "CampaignBreakwater")
	_expect(report.is_visible_in_tree() and report.text == "File the breakwater findings", "The harbor clerk accepts the relay sample")
	var before_report := FileAccess.get_file_as_string(path)
	_expect(DirAccess.make_dir_absolute(path + ".tmp") == OK, "The test can interrupt filing the breakwater findings")
	report.pressed.emit()
	_expect(FileAccess.get_file_as_string(path) == before_report and report.is_visible_in_tree(), "An interrupted breakwater report leaves the sample and its XP pending")
	_expect(DirAccess.remove_absolute(path + ".tmp") == OK, "The breakwater report can be saved again")
	report.pressed.emit()
	var filed := campaign.load_checkpoint()
	_expect(filed["breakwater"]["reported"] and filed["progression"]["xp_per_member"] == previous["progression"]["xp_per_member"] + Breakwater.REPORT_XP and filed["progression"]["level"] == 11 and not filed["official_rewards_allowed"], "Filing the relay findings awards local XP once and reaches level eleven")
	_expect(not campaign.use_breakwater(Breakwater.REPORT).get("ok", true), "The harbor clerk cannot award the breakwater XP twice")
	view.free()

	view = _resume_campaign(progression, path)
	var journal := view.find_child("CampaignMentorBriefing", true, false) as Label
	_expect(campaign.load_checkpoint() == filed and journal.text.contains("inland return address"), "The filed relay findings and next lead survive resume")
	view.free()
	_test_iltara_aqueduct(progression, campaign, path)

func _test_iltara_aqueduct(progression: ProgressionView, campaign: Campaign, path: String) -> void:
	var legacy: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(path))
	legacy.erase("iltara_aqueduct")
	var unfiled := legacy.duplicate(true)
	unfiled["breakwater"]["reported"] = false
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(unfiled))
	var view := _resume_campaign(progression, path)
	var to_gate := [Vector2i(2, 2), Vector2i(1, 2), Iltara.AQUEDUCT_GATE]
	_walk_campaign_tiles(view, to_gate)
	var action := _button(view, "CampaignAqueduct")
	_expect(not action.is_visible_in_tree() and not campaign.use_iltara_aqueduct(Aqueduct.ENTER).get("ok", true), "The aqueduct intake requires a filed breakwater report")
	view.free()

	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(legacy))
	var previous := campaign.load_checkpoint()
	_expect(previous["iltara_aqueduct"] == Aqueduct.UNTRACED and previous["breakwater"]["reported"], "Earlier breakwater saves initialize the aqueduct without losing the filed reward")
	view = _resume_campaign(progression, path)
	_walk_campaign_tiles(view, to_gate)
	action = _button(view, "CampaignAqueduct")
	_expect(action.is_visible_in_tree() and action.text == "Enter the return aqueduct", "The filed return address opens the aqueduct from Iltara")
	action.pressed.emit()
	_expect(campaign.load_checkpoint()["zone"] == Aqueduct.ZONE, "The intake opens the aqueduct exploration map")
	_walk_campaign_tiles(view, [Vector2i(1, 2), Aqueduct.APERTURE])
	_expect(not action.is_visible_in_tree() and not campaign.move_to(Vector2i(3, 2)).get("ok", true), "Walking through the collapsed channel or crossing an unaligned rift is blocked")
	_walk_campaign_tiles(view, [Vector2i(1, 2), Aqueduct.GAUGE])
	action.pressed.emit()
	var journal := view.find_child("CampaignMentorBriefing", true, false) as Label
	_expect(campaign.load_checkpoint()["iltara_aqueduct"] == Aqueduct.TRACED and journal.text.contains("Ebb at low water"), "The tide gauge gives the clue for matching the relay pulse")
	_walk_campaign_tiles(view, [Vector2i(1, 2), Aqueduct.COIL])
	var alternative := _button(view, "CampaignAqueductAlternate")
	_expect(action.text == "Set the coil to Rise" and alternative.is_visible_in_tree() and alternative.text == "Set the coil to Ebb", "The coil offers both settings")
	action.pressed.emit()
	var tripped := campaign.load_checkpoint()
	_expect(tripped["iltara_aqueduct"] == Aqueduct.TRIPPED and tripped["travel"]["cell"] == {"x": Aqueduct.INTAKE.x, "y": Aqueduct.INTAKE.y}, "The mismatched coil discharges and returns the party to the intake")
	view.free()

	view = _resume_campaign(progression, path)
	_expect(campaign.load_checkpoint() == tripped, "Resuming preserves the discharged coil and intake position")
	_walk_campaign_tiles(view, [Vector2i(1, 2), Aqueduct.COIL])
	_button(view, "CampaignAqueductAlternate").pressed.emit()
	_expect(campaign.load_checkpoint()["iltara_aqueduct"] == Aqueduct.ALIGNED, "Matching the ebb pulse aligns the rift")
	_walk_campaign_tiles(view, [Vector2i(1, 2), Aqueduct.APERTURE])
	var before_crossing := FileAccess.get_file_as_string(path)
	var warning := view.find_child("CampaignAqueductWarning", true, false) as ConfirmationDialog
	action = _button(view, "CampaignAqueduct")
	_expect(campaign.use_iltara_aqueduct(Aqueduct.CROSS).get("errors", []).has("aqueduct_crossing_requires_confirmation"), "The crossing requires explicit confirmation")
	action.pressed.emit()
	_expect(warning.visible and warning.dialog_text.replace("\n", " ").contains("return anchor"), "The crossing disclosure names the route back")
	warning.get_cancel_button().pressed.emit()
	_expect(FileAccess.get_file_as_string(path) == before_crossing, "Cancelling the rift crossing leaves the aligned checkpoint intact")
	_expect(DirAccess.make_dir_absolute(path + ".tmp") == OK, "The test can interrupt the rift crossing")
	action.pressed.emit()
	warning.get_ok_button().pressed.emit()
	_expect(FileAccess.get_file_as_string(path) == before_crossing, "An interrupted crossing persists neither the far-side anchor nor its receipt")
	_expect(DirAccess.remove_absolute(path + ".tmp") == OK, "Rift travel can be saved again")
	action.pressed.emit()
	warning.get_ok_button().pressed.emit()
	var crossed := campaign.load_checkpoint()
	_expect(crossed["iltara_aqueduct"] == Aqueduct.CROSSED and crossed["travel"]["cell"] == {"x": Aqueduct.RETURN_ANCHOR.x, "y": Aqueduct.RETURN_ANCHOR.y}, "The scripted rift lands at the chamber return anchor")
	view.free()

	var crossing_save := FileAccess.get_file_as_string(path)
	var invalid: Dictionary = JSON.parse_string(crossing_save)
	invalid["iltara_aqueduct"] = Aqueduct.ALIGNED
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(invalid))
	_expect(campaign.load_checkpoint().get("errors", []).has("aqueduct_checkpoint_invalid"), "A chamber checkpoint requires a completed crossing")
	FileAccess.open(path, FileAccess.WRITE).store_string(crossing_save)
	view = _resume_campaign(progression, path)
	_expect(campaign.load_checkpoint() == crossed, "The party resumes next to the chamber return anchor")
	action = _button(view, "CampaignAqueduct")
	action.pressed.emit()
	var recalled := campaign.load_checkpoint()
	_expect(recalled["iltara_aqueduct"] == Aqueduct.CROSSED and recalled["travel"]["cell"] == {"x": Aqueduct.APERTURE.x, "y": Aqueduct.APERTURE.y} and recalled["progression"] == previous["progression"], "An early recall preserves the open rift and pending survey")
	action.pressed.emit()
	warning = view.find_child("CampaignAqueductWarning", true, false) as ConfirmationDialog
	warning.get_ok_button().pressed.emit()
	_expect(campaign.load_checkpoint() == crossed, "The aligned rift can be crossed again")
	_walk_campaign_tiles(view, [Vector2i(5, 2), Vector2i(5, 1), Aqueduct.SURVEY_PLATE])
	action = _button(view, "CampaignAqueduct")
	_expect(action.is_visible_in_tree() and action.text == "Copy the survey plate", "The survey plate can be copied after the crossing")
	action.pressed.emit()
	var recorded := campaign.load_checkpoint()
	_expect(recorded["iltara_aqueduct"] == Aqueduct.RECORDED and recorded["progression"] == previous["progression"], "Copying the survey plate records the lead without awarding XP")
	view.free()

	view = _resume_campaign(progression, path)
	_expect(campaign.load_checkpoint() == recorded, "The copied survey plate survives a restart away from the return anchor")
	_walk_campaign_tiles(view, [Vector2i(5, 1), Vector2i(5, 2), Aqueduct.RETURN_ANCHOR])
	action = _button(view, "CampaignAqueduct")
	action.pressed.emit()
	_expect(campaign.load_checkpoint()["travel"]["cell"] == {"x": Aqueduct.APERTURE.x, "y": Aqueduct.APERTURE.y}, "The return anchor brings the party back to the intake side")
	_walk_campaign_tiles(view, [Vector2i(1, 2), Aqueduct.INTAKE])
	action.pressed.emit()
	var returned := campaign.load_checkpoint()
	_expect(returned["zone"] == Iltara.ZONE and returned["travel"]["cell"] == {"x": Iltara.AQUEDUCT_GATE.x, "y": Iltara.AQUEDUCT_GATE.y}, "Leaving the aqueduct restores the Iltara gate anchor")
	_walk_campaign_tiles(view, [Vector2i(1, 2), Vector2i(2, 2), Iltara.REGISTRAR])
	_expect(action.is_visible_in_tree() and action.text == "File the aqueduct survey", "The harbor clerk accepts the copied survey plate")
	var before_report := FileAccess.get_file_as_string(path)
	_expect(DirAccess.make_dir_absolute(path + ".tmp") == OK, "The test can interrupt filing the aqueduct report")
	action.pressed.emit()
	_expect(FileAccess.get_file_as_string(path) == before_report and action.is_visible_in_tree() and campaign.load_checkpoint()["progression"] == previous["progression"], "An interrupted filing leaves both the report and XP pending")
	_expect(DirAccess.remove_absolute(path + ".tmp") == OK, "Filing the aqueduct report can be retried")
	action.pressed.emit()
	var filed := campaign.load_checkpoint()
	_expect(filed["iltara_aqueduct"] == Aqueduct.FILED and filed["progression"]["xp_per_member"] == previous["progression"]["xp_per_member"] + Aqueduct.REPORT_XP and filed["progression"]["level"] == 12 and not filed["official_rewards_allowed"], "Filing the aqueduct survey awards local XP and reaches party level twelve")
	_expect(not campaign.use_iltara_aqueduct(Aqueduct.FILE).get("ok", true), "The aqueduct survey cannot award XP twice")
	view.free()

	view = _resume_campaign(progression, path)
	journal = view.find_child("CampaignMentorBriefing", true, false) as Label
	_expect(campaign.load_checkpoint() == filed and journal.text.contains("survey station"), "The filed XP and upstream lead survive resume")
	view.free()
	_test_iltara_survey_station(progression, campaign, path)

func _test_iltara_survey_station(progression: ProgressionView, campaign: Campaign, path: String) -> void:
	var legacy: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(path))
	legacy.erase("iltara_survey_station")
	var unfiled := legacy.duplicate(true)
	unfiled["iltara_aqueduct"] = Aqueduct.RECORDED
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(unfiled))
	var view := _resume_campaign(progression, path)
	var to_jetty := [Vector2i(2, 2), Vector2i(1, 2), Iltara.AQUEDUCT_GATE, Iltara.SURVEY_JETTY]
	_walk_campaign_tiles(view, to_jetty)
	var action := _button(view, "CampaignSurveyStation")
	_expect(not action.is_visible_in_tree() and not campaign.use_iltara_survey_station(SurveyStation.ENTER).get("ok", true), "The survey jetty requires a filed aqueduct survey")
	view.free()

	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(legacy))
	var previous := campaign.load_checkpoint()
	_expect(previous["iltara_survey_station"] == SurveyStation.INITIAL_PROGRESS and previous["iltara_aqueduct"] == Aqueduct.FILED, "Older aqueduct checkpoints retain their filing and initialize the survey station")
	view = _resume_campaign(progression, path)
	_walk_campaign_tiles(view, to_jetty)
	action = _button(view, "CampaignSurveyStation")
	_expect(action.is_visible_in_tree() and action.text == "Take the survey boat upstream", "The filed survey opens the upstream boat from Iltara")
	action.pressed.emit()
	_expect(campaign.load_checkpoint()["zone"] == SurveyStation.ZONE, "The boat lands at the upstream survey station")

	_walk_campaign_tiles(view, [Vector2i(1, 2), SurveyStation.POWER_SWITCH])
	_expect(not action.is_visible_in_tree() and not campaign.use_iltara_survey_station(SurveyStation.POWER_BRIDGE, true).get("ok", true), "The power switch requires both receiver readings")
	_walk_campaign_tiles(view, [Vector2i(2, 1)])
	_expect(_button(view, "CampaignTile3_1").disabled and campaign.move_to(SurveyStation.SERVICE_BRIDGE).get("errors", []).has("survey_station_passage_closed"), "The weir cannot be crossed before routing power")
	_walk_campaign_tiles(view, [SurveyStation.HARBOR_RECEIVER])
	_expect(action.is_visible_in_tree() and action.text == "Record the harbor receiver", "The harbor receiver can be recorded in the field")
	action.pressed.emit()
	var single := campaign.load_checkpoint()
	_expect(single["iltara_survey_station"]["harbor_reading"] and not single["iltara_survey_station"]["upland_reading"], "Recording one receiver preserves which reading remains")
	_expect(Campaign.survey_station_actions(single, SurveyStation.POWER_SWITCH).is_empty(), "One receiver reading leaves both power options locked")
	view.free()

	view = _resume_campaign(progression, path)
	_expect(campaign.load_checkpoint() == single, "The receiver reading survives a restart")
	_walk_campaign_tiles(view, [Vector2i(1, 2), SurveyStation.UPLAND_RECEIVER])
	action = _button(view, "CampaignSurveyStation")
	action.pressed.emit()
	_walk_campaign_tiles(view, [Vector2i(1, 2), SurveyStation.POWER_SWITCH])
	var alternative := _button(view, "CampaignSurveyStationAlternate")
	var warning := view.find_child("CampaignSurveyStationWarning", true, false) as ConfirmationDialog
	var before_route := FileAccess.get_file_as_string(path)
	_expect(action.is_visible_in_tree() and alternative.is_visible_in_tree(), "Both receiver readings expose the two power routes")
	_expect(campaign.use_iltara_survey_station(SurveyStation.POWER_BRIDGE).get("errors", []).has("survey_station_route_requires_confirmation"), "The battery route requires explicit consent")
	action.pressed.emit()
	_expect(warning.visible and warning.dialog_text.replace("\n", " ").contains("stays submerged") and warning.dialog_text.replace("\n", " ").contains("permanent"), "The bridge disclosure explains what each passage loses or gains")
	warning.get_cancel_button().pressed.emit()
	_expect(FileAccess.get_file_as_string(path) == before_route, "Cancelling a route selection preserves both options")
	_expect(DirAccess.make_dir_absolute(path + ".tmp") == OK, "The test can interrupt committing battery power")
	action.pressed.emit()
	warning.get_ok_button().pressed.emit()
	_expect(FileAccess.get_file_as_string(path) == before_route and action.is_visible_in_tree(), "A failed write preserves the collected readings and both routes")
	_expect(DirAccess.remove_absolute(path + ".tmp") == OK, "The routing choice can be saved again")
	action.pressed.emit()
	warning.get_ok_button().pressed.emit()
	_expect(campaign.load_checkpoint()["iltara_survey_station"]["powered_route"] == SurveyStation.POWER_BRIDGE and not alternative.is_visible_in_tree(), "Committing power to the bridge removes the alternate choice")
	_expect(not campaign.use_iltara_survey_station(SurveyStation.POWER_STAIR, true).get("ok", true), "Battery power cannot be routed a second time")
	_walk_campaign_tiles(view, [Vector2i(2, 3)])
	_expect(_button(view, "CampaignTile3_3").disabled and not campaign.move_to(SurveyStation.MAINTENANCE_STAIR).get("ok", true), "The maintenance stair stays closed when the bridge is powered")
	_walk_campaign_tiles(view, [SurveyStation.POWER_SWITCH, Vector2i(2, 1), SurveyStation.SERVICE_BRIDGE, Vector2i(4, 1)])
	var east := campaign.load_checkpoint()
	view.free()

	view = _resume_campaign(progression, path)
	_expect(campaign.load_checkpoint() == east, "The powered service bridge and far-side position survive resume")
	var east_save := FileAccess.get_file_as_string(path)
	_walk_campaign_tiles(view, [Vector2i(4, 2), Vector2i(5, 2), SurveyStation.RECORDS])
	action = _button(view, "CampaignSurveyStation")
	_expect(action.is_visible_in_tree() and action.text == "Copy the station log", "The service bridge reaches the station log")
	action.pressed.emit()
	_expect(campaign.load_checkpoint()["iltara_survey_station"]["log_copied"], "The bridge route can record the upland lead")
	view.free()
	var invalid: Dictionary = JSON.parse_string(east_save)
	invalid["iltara_survey_station"]["harbor_reading"] = false
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(invalid))
	_expect(campaign.load_checkpoint().get("errors", []).has("survey_station_checkpoint_invalid"), "A saved route requires both receiver readings")
	invalid["iltara_survey_station"]["harbor_reading"] = true
	invalid["iltara_survey_station"]["powered_route"] = ""
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(invalid))
	_expect(campaign.load_checkpoint().get("errors", []).has("survey_station_passage_closed"), "A saved far-side position requires a powered passage")

	FileAccess.open(path, FileAccess.WRITE).store_string(before_route)
	view = _resume_campaign(progression, path)
	alternative = _button(view, "CampaignSurveyStationAlternate")
	warning = view.find_child("CampaignSurveyStationWarning", true, false) as ConfirmationDialog
	alternative.pressed.emit()
	_expect(warning.visible and warning.dialog_text.replace("\n", " ").contains("markers stay dark"), "The stair disclosure explains the alternate consequence")
	warning.get_ok_button().pressed.emit()
	_expect(campaign.load_checkpoint()["iltara_survey_station"]["powered_route"] == SurveyStation.POWER_STAIR, "The alternate choice powers the maintenance stair")
	_walk_campaign_tiles(view, [Vector2i(2, 1)])
	_expect(_button(view, "CampaignTile3_1").disabled and not campaign.move_to(SurveyStation.SERVICE_BRIDGE).get("ok", true), "The service bridge stays closed when the stair is powered")
	_walk_campaign_tiles(view, [SurveyStation.POWER_SWITCH, Vector2i(2, 3), SurveyStation.MAINTENANCE_STAIR, Vector2i(4, 3), Vector2i(5, 3), Vector2i(5, 2), SurveyStation.RECORDS])
	action = _button(view, "CampaignSurveyStation")
	_expect(action.is_visible_in_tree() and action.text == "Copy the station log", "The raised stair reaches the station records")
	action.pressed.emit()
	var copied := campaign.load_checkpoint()
	_expect(copied["iltara_survey_station"]["log_copied"] and not copied["iltara_survey_station"]["filed"] and copied["progression"] == previous["progression"], "The station log records the upland lead before any reward")
	view.free()

	view = _resume_campaign(progression, path)
	_expect(campaign.load_checkpoint() == copied, "The log and alternate power route survive resume together")
	_walk_campaign_tiles(view, [Vector2i(5, 2), Vector2i(5, 3), Vector2i(4, 3), SurveyStation.MAINTENANCE_STAIR, Vector2i(2, 3), Vector2i(1, 3), Vector2i(1, 2), SurveyStation.LANDING])
	action = _button(view, "CampaignSurveyStation")
	action.pressed.emit()
	var returned := campaign.load_checkpoint()
	_expect(returned["zone"] == Iltara.ZONE and returned["travel"]["cell"] == {"x": Iltara.SURVEY_JETTY.x, "y": Iltara.SURVEY_JETTY.y}, "The return boat lands at the exact Iltara jetty")
	_walk_campaign_tiles(view, [Iltara.AQUEDUCT_GATE, Vector2i(1, 2), Vector2i(2, 2), Iltara.REGISTRAR])
	_expect(action.is_visible_in_tree() and action.text == "File the station log", "The harbor clerk accepts the upstream station log")
	var before_filing := FileAccess.get_file_as_string(path)
	_expect(DirAccess.make_dir_absolute(path + ".tmp") == OK, "The test can interrupt filing the station log")
	action.pressed.emit()
	_expect(FileAccess.get_file_as_string(path) == before_filing and action.is_visible_in_tree() and campaign.load_checkpoint()["progression"] == previous["progression"], "Failed filing leaves the upstream report and its reward pending")
	_expect(DirAccess.remove_absolute(path + ".tmp") == OK, "The station filing can be retried")
	action.pressed.emit()
	var filed := campaign.load_checkpoint()
	_expect(filed["iltara_survey_station"]["filed"] and filed["progression"]["xp_per_member"] == previous["progression"]["xp_per_member"] + SurveyStation.REPORT_XP and filed["progression"]["level"] == 13 and not filed["official_rewards_allowed"], "Filing the station log awards local XP and reaches level thirteen")
	_expect(not campaign.use_iltara_survey_station(SurveyStation.FILE).get("ok", true), "The station log cannot award XP twice")
	view.free()

	view = _resume_campaign(progression, path)
	var journal := view.find_child("CampaignMentorBriefing", true, false) as Label
	_expect(campaign.load_checkpoint() == filed and journal.text.contains("upland observatory"), "The station route, report and observatory lead survive resume")
	view.free()
	_test_iltara_observatory(progression, campaign, path)

func _test_iltara_observatory(progression: ProgressionView, campaign: Campaign, path: String) -> void:
	var legacy: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(path))
	legacy.erase("iltara_observatory")
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(legacy))
	var previous := campaign.load_checkpoint()
	_expect(previous["iltara_observatory"] == Observatory.INITIAL_PROGRESS and previous["iltara_survey_station"]["filed"], "An older station save keeps its reward and initializes the observatory")
	var view := _resume_campaign(progression, path)
	_walk_campaign_tiles(view, [Vector2i(2, 2), Vector2i(1, 2), Iltara.AQUEDUCT_GATE, Iltara.SURVEY_JETTY])
	_button(view, "CampaignSurveyStation").pressed.emit()
	_walk_campaign_tiles(view, [Vector2i(1, 2), SurveyStation.UPLAND_RECEIVER, Vector2i(2, 3), SurveyStation.MAINTENANCE_STAIR, Vector2i(4, 3), Vector2i(5, 3), Vector2i(5, 2), SurveyStation.RECORDS])
	var at_ridge := FileAccess.get_file_as_string(path)
	view.free()

	var unfiled: Dictionary = JSON.parse_string(at_ridge)
	unfiled["iltara_survey_station"]["filed"] = false
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(unfiled))
	view = _resume_campaign(progression, path)
	var action := _button(view, "CampaignObservatory")
	_expect(not action.is_visible_in_tree() and not campaign.use_iltara_observatory(Observatory.ENTER).get("ok", true), "The records room alone cannot unlock the ridge path without the filed survey log")
	view.free()
	FileAccess.open(path, FileAccess.WRITE).store_string(at_ridge)
	view = _resume_campaign(progression, path)
	action = _button(view, "CampaignObservatory")
	_expect(action.is_visible_in_tree() and action.text.contains("ridge path"), "The filed survey log opens the observatory path from the station records room")
	action.pressed.emit()
	var arrived := campaign.load_checkpoint()
	_expect(arrived["zone"] == Observatory.ZONE and arrived["travel"]["cell"] == {"x": Observatory.ENTRY.x, "y": Observatory.ENTRY.y}, "The ridge path reaches the upland observatory")

	_walk_campaign_tiles(view, [Vector2i(1, 2), Vector2i(2, 2), Observatory.RING_SCOPE])
	action.pressed.emit()
	var partial := campaign.load_checkpoint()
	var journal := view.find_child("CampaignMentorBriefing", true, false) as Label
	_expect(partial["iltara_observatory"]["ring_read"] and not partial["iltara_observatory"]["band_read"] and journal.text.contains("inner ring"), "The ring scope narrows the bearing and shows which observation is missing")
	_walk_campaign_tiles(view, [Vector2i(2, 2), Observatory.CHART_DESK])
	_expect(not action.is_visible_in_tree() and not campaign.use_iltara_observatory(Observatory.PLOT_C).get("ok", true), "The chart options require both scope readings")
	_expect(_button(view, "CampaignTile4_2").disabled and campaign.move_to(Observatory.DOME_DOOR).get("errors", []).has("observatory_dome_closed"), "The dome remains inaccessible without a plotted bearing")
	var chart_partial := campaign.load_checkpoint()
	view.free()

	view = _resume_campaign(progression, path)
	_expect(campaign.load_checkpoint() == chart_partial, "An incomplete bearing survives save and resume")
	_walk_campaign_tiles(view, [Vector2i(2, 2), Vector2i(1, 2), Observatory.BAND_SCOPE])
	action = _button(view, "CampaignObservatory")
	action.pressed.emit()
	_walk_campaign_tiles(view, [Vector2i(1, 2), Vector2i(2, 2), Observatory.CHART_DESK])
	var second := _button(view, "CampaignObservatorySecond")
	var third := _button(view, "CampaignObservatoryThird")
	journal = view.find_child("CampaignMentorBriefing", true, false) as Label
	var feedback := view.find_child("CampaignFeedback", true, false) as Label
	var before_plot := FileAccess.get_file_as_string(path)
	_expect(journal.text.contains("upper band") and journal.text.contains("inner ring") and action.is_visible_in_tree() and second.is_visible_in_tree() and third.is_visible_in_tree(), "The chart desk presents the combined bearing and all three sectors")
	action.pressed.emit()
	_expect(feedback.text.contains("disagrees") and FileAccess.get_file_as_string(path) == before_plot, "The sector with the wrong ring is rejected without altering the checkpoint")
	second.pressed.emit()
	_expect(feedback.text.contains("disagrees") and FileAccess.get_file_as_string(path) == before_plot, "The sector with the wrong band is rejected without altering the checkpoint")
	_expect(third.text.contains("upper band, inner ring"), "Exactly one chart sector matches both observations")
	_expect(DirAccess.make_dir_absolute(path + ".tmp") == OK, "The test can interrupt the correct chart plot")
	third.pressed.emit()
	_expect(FileAccess.get_file_as_string(path) == before_plot and _button(view, "CampaignTile4_2").disabled, "An interrupted plot preserves both readings and keeps the shutter closed")
	_expect(DirAccess.remove_absolute(path + ".tmp") == OK, "The chart plot can be retried")
	third.pressed.emit()
	_expect(campaign.load_checkpoint()["iltara_observatory"]["chart_plotted"] and not _button(view, "CampaignTile4_2").disabled, "The matching sector opens the dome's shutter")
	_walk_campaign_tiles(view, [Observatory.DOME_DOOR, Vector2i(5, 2), Observatory.DOME_LENS])
	_expect(action.is_visible_in_tree() and action.text == "Record the echo through the dome lens", "The opened dome provides the scripted exposure")
	action.pressed.emit()
	var recorded := campaign.load_checkpoint()
	_expect(recorded["iltara_observatory"]["echo_recorded"] and recorded["progression"] == previous["progression"] and journal.text.contains("Meridian Vault"), "Capturing the echo reveals the Meridian Vault without granting a reward before filing")
	view.free()

	var lens_save := FileAccess.get_file_as_string(path)
	var invalid: Dictionary = JSON.parse_string(lens_save)
	invalid["iltara_observatory"]["ring_read"] = false
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(invalid))
	_expect(campaign.load_checkpoint().get("errors", []).has("observatory_checkpoint_invalid"), "A saved plot requires both recorded readings")
	invalid["iltara_observatory"] = Observatory.INITIAL_PROGRESS.duplicate()
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(invalid))
	_expect(campaign.load_checkpoint().get("errors", []).has("observatory_dome_closed"), "A dome checkpoint requires a plotted bearing")
	FileAccess.open(path, FileAccess.WRITE).store_string(lens_save)

	view = _resume_campaign(progression, path)
	_expect(campaign.load_checkpoint() == recorded, "The open dome and recorded echo survive resume")
	_walk_campaign_tiles(view, [Vector2i(5, 2), Observatory.DOME_DOOR, Observatory.CHART_DESK, Vector2i(2, 2), Vector2i(1, 2), Observatory.ENTRY])
	_button(view, "CampaignObservatory").pressed.emit()
	var returned := campaign.load_checkpoint()
	_expect(returned["zone"] == SurveyStation.ZONE and returned["travel"]["cell"] == {"x": SurveyStation.RECORDS.x, "y": SurveyStation.RECORDS.y}, "The ridge path returns to the original station anchor")
	_walk_campaign_tiles(view, [Vector2i(5, 2), Vector2i(5, 3), Vector2i(4, 3), SurveyStation.MAINTENANCE_STAIR, Vector2i(2, 3), SurveyStation.UPLAND_RECEIVER, Vector2i(1, 2), SurveyStation.LANDING])
	_button(view, "CampaignSurveyStation").pressed.emit()
	_walk_campaign_tiles(view, [Iltara.AQUEDUCT_GATE, Vector2i(1, 2), Vector2i(2, 2), Iltara.REGISTRAR])
	action = _button(view, "CampaignObservatory")
	_expect(action.is_visible_in_tree() and action.text == "File the observatory chart", "The harbor clerk accepts the observatory chart")
	var before_filing := FileAccess.get_file_as_string(path)
	_expect(DirAccess.make_dir_absolute(path + ".tmp") == OK, "The test can interrupt filing the observatory chart")
	action.pressed.emit()
	_expect(FileAccess.get_file_as_string(path) == before_filing and action.is_visible_in_tree() and campaign.load_checkpoint()["progression"] == previous["progression"], "An interrupted filing leaves the chart and XP pending")
	_expect(DirAccess.remove_absolute(path + ".tmp") == OK, "The observatory filing can be retried")
	action.pressed.emit()
	var filed := campaign.load_checkpoint()
	_expect(filed["iltara_observatory"]["filed"] and filed["progression"]["xp_per_member"] == previous["progression"]["xp_per_member"] + Observatory.REPORT_XP and filed["progression"]["level"] == 14 and not filed["official_rewards_allowed"], "Filing the chart awards local XP and reaches party level fourteen")
	_expect(not campaign.use_iltara_observatory(Observatory.FILE).get("ok", true), "The observatory chart cannot award XP twice")
	view.free()

	view = _resume_campaign(progression, path)
	journal = view.find_child("CampaignMentorBriefing", true, false) as Label
	_expect(campaign.load_checkpoint() == filed and journal.text.contains("Meridian Vault"), "The filed chart and vault lead survive resume")
	view.free()
	_test_meridian_vault(progression, campaign, path)

func _test_meridian_vault(progression: ProgressionView, campaign: Campaign, path: String) -> void:
	var legacy: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(path))
	legacy.erase("meridian_vault")
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(legacy))
	var previous := campaign.load_checkpoint()
	_expect(previous["meridian_vault"] == MeridianVault.INITIAL_PROGRESS and previous["iltara_observatory"]["filed"], "An older observatory save keeps its chart and initializes the Meridian Vault")
	var view := _resume_campaign(progression, path)
	_walk_campaign_tiles(view, [Vector2i(2, 2), Vector2i(1, 2), Iltara.AQUEDUCT_GATE, Iltara.SURVEY_JETTY])
	_button(view, "CampaignSurveyStation").pressed.emit()
	_walk_campaign_tiles(view, [Vector2i(1, 2), SurveyStation.UPLAND_RECEIVER, Vector2i(2, 3), SurveyStation.MAINTENANCE_STAIR, Vector2i(4, 3), Vector2i(5, 3), Vector2i(5, 2), SurveyStation.RECORDS])
	_button(view, "CampaignObservatory").pressed.emit()
	_walk_campaign_tiles(view, [Vector2i(1, 2), Vector2i(2, 2), Observatory.CHART_DESK, Observatory.DOME_DOOR, Vector2i(5, 2), Observatory.DOME_LENS])
	var hatch_save := FileAccess.get_file_as_string(path)
	view.free()

	var unfiled: Dictionary = JSON.parse_string(hatch_save)
	unfiled["iltara_observatory"]["filed"] = false
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(unfiled))
	view = _resume_campaign(progression, path)
	_expect(not _button(view, "CampaignMeridianVault").is_visible_in_tree() and not campaign.use_meridian_vault(MeridianVault.ENTER, true).get("ok", true), "The dome echo must be filed before the vault hatch opens")
	view.free()

	FileAccess.open(path, FileAccess.WRITE).store_string(hatch_save)
	view = _resume_campaign(progression, path)
	var action := _button(view, "CampaignMeridianVault")
	var warning := view.find_child("CampaignMeridianVaultWarning", true, false) as ConfirmationDialog
	_expect(action.is_visible_in_tree() and campaign.use_meridian_vault(MeridianVault.ENTER).get("errors", []).has("meridian_vault_requires_confirmation"), "A filed chart reveals the hatch and the crossing requires consent")
	action.pressed.emit()
	_expect(warning.visible and warning.dialog_text.replace("\n", " ").contains("backup relay") and warning.dialog_text.replace("\n", " ").contains("If you lose"), "The vault warning explains the shield and retreat consequence")
	warning.get_cancel_button().pressed.emit()
	_expect(FileAccess.get_file_as_string(path) == hatch_save, "Cancelling the hatch warning preserves the observatory checkpoint")
	action.pressed.emit()
	warning.get_ok_button().pressed.emit()
	_expect(campaign.load_checkpoint()["zone"] == MeridianVault.ZONE, "The hatch leads into the Meridian Vault")

	var approach := [Vector2i(1, 2), Vector2i(2, 2), MeridianVault.SEAL_DOOR]
	_walk_campaign_tiles(view, approach)
	_expect(_button(view, "CampaignTile4_2").disabled and campaign.move_to(Vector2i(4, 2)).get("errors", []).has("meridian_vault_seal_closed"), "The Sealkeeper blocks the dispatch room")
	action.pressed.emit()
	var active := campaign.load_checkpoint()
	var battle: Dictionary = active["encounter"]
	var relay := _button(view, "ArchiveReroutePower")
	_expect(battle["id"] == Encounter.MERIDIAN_SEALKEEPER_ID and battle["opponent"] == Encounter.MERIDIAN_SEALKEEPER and battle["grid"]["relay"] == Encounter.MERIDIAN_RELAY, "The Sealkeeper encounter loads the vault's authored relay")
	_expect(relay.visible and relay.disabled and not battle["grid"]["restored"], "The shield starts active and the starting actor cannot reach the relay")
	for turn in range(48):
		if battle["status"] != "active":
			break
		_button(view, "ArchiveGuard").pressed.emit()
		battle = campaign.load_checkpoint()["encounter"]
	var defeated := campaign.load_checkpoint()
	_expect(battle["status"] == "defeated" and defeated["travel"]["cell"] == {"x": MeridianVault.ENTRY.x, "y": MeridianVault.ENTRY.y} and defeated["progression"] == previous["progression"], "A lost battle returns to the hatch without opening the seal or awarding XP")
	_walk_campaign_tiles(view, approach)
	_expect(action.is_visible_in_tree() and action.text.contains("Retry"), "The party can regroup and retry the Sealkeeper")
	action.pressed.emit()
	battle = campaign.load_checkpoint()["encounter"]
	var strike := _button(view, "ArchiveStrike")
	_expect(not battle["grid"]["restored"] and strike.disabled, "A retried Sealkeeper starts shielded")
	var before_move := FileAccess.get_file_as_string(path)
	_expect(campaign.combat_command(battle["active_unit"], Encounter.RESTORE_GRID).get("errors") == ["archive_command_illegal"] and FileAccess.get_file_as_string(path) == before_move, "The current position cannot reach the relay")
	var relay_tile := _button(view, "ArchiveTile2_1")
	_expect(not relay_tile.disabled and relay_tile.tooltip_text.contains("relay"), "The combat board marks a reachable backup relay")
	relay_tile.pressed.emit()
	var at_relay := campaign.load_checkpoint()
	_expect(at_relay["encounter"]["grid"]["can_restore"] and not relay.disabled, "Moving onto the relay enables routing backup power")
	var before_relay := FileAccess.get_file_as_string(path)
	_expect(DirAccess.make_dir_absolute(path + ".tmp") == OK, "The test can interrupt the relay action")
	relay.pressed.emit()
	_expect(FileAccess.get_file_as_string(path) == before_relay and not relay.disabled, "An interrupted relay action leaves the shield and tactical turn intact")
	_expect(DirAccess.remove_absolute(path + ".tmp") == OK, "The relay action can be retried")
	relay.pressed.emit()
	var unshielded := campaign.load_checkpoint()
	_expect(unshielded["encounter"]["grid"]["restored"] and unshielded["encounter"]["events"].has({"grid_restored": true}), "Routing backup power drops the shield and records the action")
	view.free()

	view = _resume_campaign(progression, path)
	_expect(campaign.load_checkpoint() == unshielded and not _button(view, "ArchiveReroutePower").visible, "The shield and next tactical turn replay exactly after resuming")
	_fight_toward_opponent(view, campaign)
	var won := campaign.load_checkpoint()
	_expect(Campaign.encounter_status(won, Encounter.MERIDIAN_SEALKEEPER_ID) == "won" and not _button(view, "CampaignTile4_2").disabled, "Disabling the unshielded Sealkeeper opens the dispatch room")
	_walk_campaign_tiles(view, [Vector2i(4, 2), Vector2i(5, 2), MeridianVault.DISPATCH_CELL])
	action = _button(view, "CampaignMeridianVault")
	_expect(action.is_visible_in_tree() and action.text == "Read the sealed dispatch", "The dispatch terminal is available after the seal opens")
	action.pressed.emit()
	var read := campaign.load_checkpoint()
	_expect(read["meridian_vault"]["dispatch_read"] and read["progression"] == previous["progression"], "Reading the distress call records evidence before filing")
	view.free()

	var dispatch_save := FileAccess.get_file_as_string(path)
	var invalid: Dictionary = JSON.parse_string(dispatch_save)
	invalid["meridian_vault"]["sealkeeper"] = {}
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(invalid))
	_expect(campaign.load_checkpoint().get("errors", []).has("meridian_vault_checkpoint_invalid"), "A recorded dispatch requires a replayed Sealkeeper victory")
	FileAccess.open(path, FileAccess.WRITE).store_string(dispatch_save)
	view = _resume_campaign(progression, path)
	_expect(campaign.load_checkpoint() == read, "The cleared seal and recorded dispatch survive resume")
	_walk_campaign_tiles(view, [Vector2i(5, 2), Vector2i(4, 2), MeridianVault.SEAL_DOOR, Vector2i(2, 2), Vector2i(1, 2), MeridianVault.ENTRY])
	_button(view, "CampaignMeridianVault").pressed.emit()
	var returned := campaign.load_checkpoint()
	_expect(returned["zone"] == Observatory.ZONE and returned["travel"]["cell"] == {"x": Observatory.DOME_LENS.x, "y": Observatory.DOME_LENS.y}, "The vault hatch returns to the dome lens")
	_walk_campaign_tiles(view, [Vector2i(5, 2), Observatory.DOME_DOOR, Observatory.CHART_DESK, Vector2i(2, 2), Vector2i(1, 2), Observatory.ENTRY])
	_button(view, "CampaignObservatory").pressed.emit()
	_walk_campaign_tiles(view, [Vector2i(5, 2), Vector2i(5, 3), Vector2i(4, 3), SurveyStation.MAINTENANCE_STAIR, Vector2i(2, 3), SurveyStation.UPLAND_RECEIVER, Vector2i(1, 2), SurveyStation.LANDING])
	_button(view, "CampaignSurveyStation").pressed.emit()
	_walk_campaign_tiles(view, [Iltara.AQUEDUCT_GATE, Vector2i(1, 2), Vector2i(2, 2), Iltara.REGISTRAR])
	action = _button(view, "CampaignMeridianVault")
	_expect(action.is_visible_in_tree() and action.text == "File the Meridian dispatch", "The harbor clerk accepts the vault dispatch")
	var before_filing := FileAccess.get_file_as_string(path)
	_expect(DirAccess.make_dir_absolute(path + ".tmp") == OK, "The test can interrupt filing the dispatch")
	action.pressed.emit()
	_expect(FileAccess.get_file_as_string(path) == before_filing and action.is_visible_in_tree() and campaign.load_checkpoint()["progression"] == previous["progression"], "Interrupted filing leaves the dispatch and reward pending")
	_expect(DirAccess.remove_absolute(path + ".tmp") == OK, "The dispatch filing can be retried")
	action.pressed.emit()
	var filed := campaign.load_checkpoint()
	_expect(filed["meridian_vault"]["filed"] and filed["progression"]["xp_per_member"] == previous["progression"]["xp_per_member"] + MeridianVault.REPORT_XP and filed["progression"]["level"] == 15 and not filed["official_rewards_allowed"], "Filing the dispatch awards local XP and reaches party level fifteen")
	_expect(not campaign.use_meridian_vault(MeridianVault.FILE).get("ok", true), "The dispatch cannot award XP twice")
	view.free()

	view = _resume_campaign(progression, path)
	var journal := view.find_child("CampaignMentorBriefing", true, false) as Label
	_expect(campaign.load_checkpoint() == filed and journal.text.contains("North Meridian relay"), "The filed dispatch and the relay lead survive resume")
	view.free()
	_test_north_meridian_relay(progression, campaign, path)

func _test_north_meridian_relay(progression: ProgressionView, campaign: Campaign, path: String) -> void:
	var legacy: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(path))
	legacy.erase("north_meridian_relay")
	var unfiled := legacy.duplicate(true)
	unfiled["meridian_vault"]["filed"] = false
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(unfiled))
	var view := _resume_campaign(progression, path)
	_walk_campaign_tiles(view, [Iltara.NORTH_ROAD])
	var action := _button(view, "CampaignNorthRelay")
	_expect(not action.is_visible_in_tree() and not campaign.use_north_meridian_relay(NorthRelay.ENTER).get("ok", true), "The North Road requires the filed Meridian Vault dispatch")
	view.free()

	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(legacy))
	var previous := campaign.load_checkpoint()
	_expect(previous["north_meridian_relay"] == NorthRelay.INITIAL_PROGRESS and previous["meridian_vault"]["filed"], "An older vault checkpoint retains its dispatch and initializes the relay")
	view = _resume_campaign(progression, path)
	_walk_campaign_tiles(view, [Iltara.NORTH_ROAD])
	action = _button(view, "CampaignNorthRelay")
	_expect(action.is_visible_in_tree() and action.text.contains("North Road"), "The distress dispatch opens the relay road")
	action.pressed.emit()
	var arrived := campaign.load_checkpoint()
	_expect(arrived["zone"] == NorthRelay.ZONE and arrived["travel"]["cell"] == {"x": NorthRelay.LANDING.x, "y": NorthRelay.LANDING.y}, "The North Road takes the party to the relay landing")
	_walk_campaign_tiles(view, [Vector2i(1, 2), Vector2i(2, 2)])
	_expect(_button(view, "CampaignTile3_2").disabled and campaign.move_to(NorthRelay.GALLERY).get("errors", []).has("north_meridian_gallery_live"), "The damaged feed blocks passage to the survey shelter")
	_walk_campaign_tiles(view, [Vector2i(1, 2), NorthRelay.SWITCHBOARD])
	_expect(action.is_visible_in_tree() and action.text == "Isolate the damaged relay feed", "The switchboard offers isolation before crossing")
	action.pressed.emit()
	_expect(campaign.load_checkpoint()["north_meridian_relay"]["stage"] == NorthRelay.ISOLATED and not campaign.use_north_meridian_relay(NorthRelay.RESTORE).get("ok", true), "Isolation opens the gallery while the emergency circuit waits for evacuation")
	_walk_campaign_tiles(view, [Vector2i(1, 2), Vector2i(2, 2), NorthRelay.GALLERY, Vector2i(4, 2), Vector2i(5, 2), NorthRelay.SHELTER])
	_expect(action.is_visible_in_tree() and action.text == "Escort the survey crew", "The stranded crew can join the party at the shelter")
	action.pressed.emit()

	var before_step := FileAccess.get_file_as_string(path)
	_expect(DirAccess.make_dir_absolute(path + ".tmp") == OK, "The test can interrupt a step during the escort")
	_button(view, "CampaignTile5_2").pressed.emit()
	_expect(FileAccess.get_file_as_string(path) == before_step and _button(view, "CampaignTile6_2").tooltip_text.contains("survey crew"), "A failed escort step leaves both the party and the crew at the shelter")
	_expect(DirAccess.remove_absolute(path + ".tmp") == OK, "The escort step can be retried")
	_walk_campaign_tiles(view, [Vector2i(5, 2), Vector2i(4, 2)])
	var following := campaign.load_checkpoint()
	var crew_tile := _button(view, "CampaignTile5_2")
	_expect(following["north_meridian_relay"]["stage"] == NorthRelay.ESCORTING and following["north_meridian_relay"]["crew_cell"] == {"x": 5, "y": 2} and crew_tile.text == "C", "The crew follows exactly one tile behind and has a distinct map marker")
	view.free()

	var escort_save := FileAccess.get_file_as_string(path)
	var invalid: Dictionary = JSON.parse_string(escort_save)
	invalid["north_meridian_relay"]["crew_cell"] = {"x": 0, "y": 2}
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(invalid))
	_expect(campaign.load_checkpoint().get("errors") == ["north_meridian_checkpoint_invalid"], "A detached crew position is rejected on load")
	invalid["zone"] = Iltara.ZONE
	invalid["travel"]["cell"] = {"x": Iltara.NORTH_ROAD.x, "y": Iltara.NORTH_ROAD.y}
	invalid["north_meridian_relay"]["crew_cell"] = following["north_meridian_relay"]["crew_cell"]
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(invalid))
	_expect(campaign.load_checkpoint().get("errors") == ["north_meridian_checkpoint_invalid"], "An active escort cannot resume outside the relay")
	FileAccess.open(path, FileAccess.WRITE).store_string(escort_save)
	view = _resume_campaign(progression, path)
	_expect(campaign.load_checkpoint() == following and _button(view, "CampaignTile5_2").tooltip_text == "Escorted survey crew", "The party and visible crew resume in the same positions")

	_walk_campaign_tiles(view, [NorthRelay.GALLERY, Vector2i(2, 2), Vector2i(1, 2), Vector2i(1, 3), NorthRelay.LOADING_RAMP])
	action = _button(view, "CampaignNorthRelay")
	_expect(not action.is_visible_in_tree() and not campaign.use_north_meridian_relay(NorthRelay.EXTRACT).get("ok", true), "The ramp cannot evacuate the crew before they reach the landing")
	_walk_campaign_tiles(view, [NorthRelay.LANDING])
	_expect(not action.is_visible_in_tree() and not campaign.use_north_meridian_relay(NorthRelay.RETURN).get("ok", true), "The party cannot leave while escorting the crew")
	_walk_campaign_tiles(view, [NorthRelay.LOADING_RAMP])
	_expect(action.is_visible_in_tree() and action.text == "Evacuate the crew from the landing", "Stepping aside onto the ramp brings the crew onto the landing")
	action.pressed.emit()
	var evacuated := campaign.load_checkpoint()
	_expect(evacuated["north_meridian_relay"] == {"stage": NorthRelay.EVACUATED, "crew_cell": {}} and _button(view, "CampaignTile0_2").text == "L", "Evacuation removes the escort marker and records the rescue")
	view.free()

	view = _resume_campaign(progression, path)
	_expect(campaign.load_checkpoint() == evacuated, "The evacuated crew stays safe after a restart")
	_walk_campaign_tiles(view, [NorthRelay.LANDING])
	action = _button(view, "CampaignNorthRelay")
	action.pressed.emit()
	var returned := campaign.load_checkpoint()
	_expect(returned["zone"] == Iltara.ZONE and returned["travel"]["cell"] == {"x": Iltara.NORTH_ROAD.x, "y": Iltara.NORTH_ROAD.y}, "The relay landing returns to the exact North Road anchor")
	_walk_campaign_tiles(view, [Iltara.REGISTRAR])
	_expect(not action.is_visible_in_tree() and not campaign.use_north_meridian_relay(NorthRelay.FILE).get("ok", true), "The report requires both crew evacuation and a working relay")

	_walk_campaign_tiles(view, [Iltara.NORTH_ROAD])
	action.pressed.emit()
	_walk_campaign_tiles(view, [Vector2i(1, 2), NorthRelay.SWITCHBOARD])
	_expect(action.is_visible_in_tree() and action.text == "Start the emergency circuit", "The switchboard can restore communications after the crew is safe")
	action.pressed.emit()
	var restored := campaign.load_checkpoint()
	_expect(restored["north_meridian_relay"]["stage"] == NorthRelay.RESTORED and restored["progression"] == previous["progression"], "Restoration completes the rescue objectives before awarding XP")
	_walk_campaign_tiles(view, [Vector2i(1, 2), NorthRelay.LANDING])
	action.pressed.emit()
	_walk_campaign_tiles(view, [Iltara.REGISTRAR])
	_expect(action.is_visible_in_tree() and action.text == "File the rescue report", "The harbor clerk accepts the completed rescue report")
	var before_filing := FileAccess.get_file_as_string(path)
	_expect(DirAccess.make_dir_absolute(path + ".tmp") == OK, "The test can interrupt filing the rescue report")
	action.pressed.emit()
	_expect(FileAccess.get_file_as_string(path) == before_filing and action.is_visible_in_tree() and campaign.load_checkpoint()["progression"] == previous["progression"], "An interrupted report leaves the completion reward pending")
	_expect(DirAccess.remove_absolute(path + ".tmp") == OK, "The rescue report can be retried")
	action.pressed.emit()
	var filed := campaign.load_checkpoint()
	_expect(filed["north_meridian_relay"]["stage"] == NorthRelay.FILED and filed["progression"]["xp_per_member"] == previous["progression"]["xp_per_member"] + NorthRelay.REPORT_XP and filed["progression"]["level"] == 16 and not filed["official_rewards_allowed"], "Filing the rescue awards local XP and reaches party level sixteen")
	_expect(not campaign.use_north_meridian_relay(NorthRelay.FILE).get("ok", true), "The relay rescue cannot award XP twice")
	view.free()

	view = _resume_campaign(progression, path)
	var journal := view.find_child("CampaignMentorBriefing", true, false) as Label
	_expect(campaign.load_checkpoint() == filed and journal.text.contains("Riftwatch Outpost"), "The filed rescue and the outpost lead survive resuming")
	view.free()
	_test_riftwatch_outpost(progression, campaign, path)

func _test_riftwatch_outpost(progression: ProgressionView, campaign: Campaign, path: String) -> void:
	var legacy: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(path))
	legacy.erase("riftwatch_outpost")
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(legacy))
	var previous := campaign.load_checkpoint()
	_expect(previous["riftwatch_outpost"] == Riftwatch.INITIAL_PROGRESS and previous["north_meridian_relay"]["stage"] == NorthRelay.FILED, "An older relay save keeps its filed rescue and initializes Riftwatch")

	var view := _resume_campaign(progression, path)
	_walk_campaign_tiles(view, [Iltara.NORTH_ROAD])
	_button(view, "CampaignNorthRelay").pressed.emit()
	_walk_campaign_tiles(view, [Vector2i(1, 2), Vector2i(2, 2), NorthRelay.GALLERY, Vector2i(4, 2), Vector2i(5, 2), NorthRelay.SHELTER])
	var shelter_save := FileAccess.get_file_as_string(path)
	view.free()

	var unfiled: Dictionary = JSON.parse_string(shelter_save)
	unfiled["north_meridian_relay"]["stage"] = NorthRelay.RESTORED
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(unfiled))
	view = _resume_campaign(progression, path)
	_expect(not _button(view, "CampaignRiftwatch").is_visible_in_tree() and not campaign.use_riftwatch_outpost(Riftwatch.ENTER).get("ok", true), "The survey trail requires the filed relay rescue")
	view.free()
	FileAccess.open(path, FileAccess.WRITE).store_string(shelter_save)

	view = _resume_campaign(progression, path)
	var action := _button(view, "CampaignRiftwatch")
	_expect(action.is_visible_in_tree() and action.text.contains("survey trail"), "The filed rescue opens Riftwatch from the relay shelter")
	action.pressed.emit()
	var arrived := campaign.load_checkpoint()
	_expect(arrived["zone"] == Riftwatch.ZONE and arrived["travel"]["cell"] == {"x": Riftwatch.ENTRY.x, "y": Riftwatch.ENTRY.y}, "The survey trail reaches the outpost's near bank")
	_walk_campaign_tiles(view, [Vector2i(1, 2), Riftwatch.NEAR_PAD])
	_expect(not action.is_visible_in_tree() and not campaign.use_riftwatch_outpost(Riftwatch.CROSS).get("ok", true), "The rift crossing requires an installed tether")
	_expect(_button(view, "CampaignTile3_2").disabled and not campaign.move_to(Vector2i(3, 2)).get("ok", true), "The rift gap cannot be walked across")
	_walk_campaign_tiles(view, [Vector2i(1, 2), Riftwatch.TETHER])
	_expect(action.text == "Set the safety tether", "The tether can be set from the near bank")
	action.pressed.emit()
	_walk_campaign_tiles(view, [Vector2i(1, 2), Riftwatch.NEAR_PAD])
	var pulse := view.find_child("CampaignRiftwatchPulse", true, false) as Label
	_expect(pulse.text.begins_with("Surging") and action.text == "Wait for the surge to pass" and not campaign.use_riftwatch_outpost(Riftwatch.CROSS).get("ok", true), "The pad displays the surge and rejects an unsafe rift crossing")
	action.pressed.emit()
	var before_crossing := FileAccess.get_file_as_string(path)
	_expect(pulse.text.begins_with("Quiet") and action.text == "Cross the quiet rift", "Waiting at the pad creates a quiet crossing window")
	_expect(DirAccess.make_dir_absolute(path + ".tmp") == OK, "The test can interrupt a scripted rift crossing")
	action.pressed.emit()
	_expect(FileAccess.get_file_as_string(path) == before_crossing and action.text == "Cross the quiet rift", "An interrupted crossing preserves the near bank and quiet window")
	_expect(DirAccess.remove_absolute(path + ".tmp") == OK, "The quiet crossing can be retried")
	action.pressed.emit()
	var crossed := campaign.load_checkpoint()
	_expect(crossed["riftwatch_outpost"]["stage"] == Riftwatch.CROSSED and crossed["riftwatch_outpost"]["surging"] and crossed["travel"]["cell"] == {"x": Riftwatch.FAR_PAD.x, "y": Riftwatch.FAR_PAD.y}, "The crossing lands at the far pad and the rift surges behind the party")
	view.free()

	var crossing_save := FileAccess.get_file_as_string(path)
	var invalid: Dictionary = JSON.parse_string(crossing_save)
	invalid["riftwatch_outpost"]["stage"] = Riftwatch.ANCHORED
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(invalid))
	_expect(campaign.load_checkpoint().get("errors", []).has("riftwatch_checkpoint_invalid"), "A far-bank checkpoint requires a completed crossing")
	FileAccess.open(path, FileAccess.WRITE).store_string(crossing_save)
	view = _resume_campaign(progression, path)
	_expect(campaign.load_checkpoint() == crossed, "The far pad and surge phase survive resuming")
	_walk_campaign_tiles(view, [Vector2i(4, 1), Vector2i(5, 1)])
	_expect(_button(view, "CampaignTile5_2").tooltip_text.contains("pull you back"), "The exposed tile warns of a surge before entry")
	var before_recoil := FileAccess.get_file_as_string(path)
	_expect(DirAccess.make_dir_absolute(path + ".tmp") == OK, "The test can interrupt the recoil checkpoint")
	_button(view, "CampaignTile5_2").pressed.emit()
	_expect(FileAccess.get_file_as_string(path) == before_recoil and _button(view, "CampaignTile5_2").tooltip_text.contains("pull you back"), "An interrupted recoil keeps the previous position and surge")
	_expect(DirAccess.remove_absolute(path + ".tmp") == OK, "The recoil step can be retried")
	_walk_campaign_tiles(view, [Riftwatch.EXPOSED_TILE])
	var recoiled := campaign.load_checkpoint()
	pulse = view.find_child("CampaignRiftwatchPulse", true, false) as Label
	_expect(recoiled["travel"]["cell"] == crossed["travel"]["cell"] and recoiled["riftwatch_outpost"]["recoiled"] and not recoiled["riftwatch_outpost"]["surging"] and pulse.text.contains("back to the far pad"), "A step onto the surging walkway recoils to the safe far pad and advances the pulse")
	view.free()

	view = _resume_campaign(progression, path)
	_expect(campaign.load_checkpoint() == recoiled and _button(view, "CampaignTile5_2").tooltip_text.contains("Quiet"), "The surge setback and the quiet phase survive a restart")
	_walk_campaign_tiles(view, [Riftwatch.EXPOSED_TILE, Riftwatch.RECEIVER])
	action = _button(view, "CampaignRiftwatch")
	_expect(action.is_visible_in_tree() and action.text == "Record the far-bank receiver", "A quiet step reaches the receiver without another setback")
	action.pressed.emit()
	var sampled := campaign.load_checkpoint()
	_expect(sampled["riftwatch_outpost"]["stage"] == Riftwatch.SAMPLED and sampled["progression"] == previous["progression"], "Recording the pulse keeps the survey evidence before awarding XP")
	view.free()

	view = _resume_campaign(progression, path)
	_expect(campaign.load_checkpoint() == sampled, "The far-bank survey and pulse survive a restart together")
	_walk_campaign_tiles(view, [Riftwatch.EXPOSED_TILE, Riftwatch.FAR_PAD])
	action = _button(view, "CampaignRiftwatch")
	action.pressed.emit()
	var west := campaign.load_checkpoint()
	_expect(west["travel"]["cell"] == {"x": Riftwatch.NEAR_PAD.x, "y": Riftwatch.NEAR_PAD.y} and west["riftwatch_outpost"]["stage"] == Riftwatch.SAMPLED, "The same scripted route returns to the near pad with the survey")
	_walk_campaign_tiles(view, [Vector2i(1, 2), Riftwatch.ENTRY])
	action.pressed.emit()
	var returned := campaign.load_checkpoint()
	_expect(returned["zone"] == NorthRelay.ZONE and returned["travel"]["cell"] == {"x": NorthRelay.SHELTER.x, "y": NorthRelay.SHELTER.y}, "The outpost trail returns to the relay shelter")
	_walk_campaign_tiles(view, [Vector2i(5, 2), Vector2i(4, 2), NorthRelay.GALLERY, Vector2i(2, 2), Vector2i(1, 2), NorthRelay.LANDING])
	_button(view, "CampaignNorthRelay").pressed.emit()
	_walk_campaign_tiles(view, [Iltara.REGISTRAR])
	_expect(action.is_visible_in_tree() and action.text == "File the Riftwatch survey", "The harbor clerk accepts the outpost survey")
	var before_filing := FileAccess.get_file_as_string(path)
	_expect(DirAccess.make_dir_absolute(path + ".tmp") == OK, "The test can interrupt filing the Riftwatch survey")
	action.pressed.emit()
	_expect(FileAccess.get_file_as_string(path) == before_filing and action.is_visible_in_tree() and campaign.load_checkpoint()["progression"] == previous["progression"], "An interrupted filing leaves the Riftwatch survey and XP pending")
	_expect(DirAccess.remove_absolute(path + ".tmp") == OK, "The survey filing can be retried")
	action.pressed.emit()
	var filed := campaign.load_checkpoint()
	_expect(filed["riftwatch_outpost"]["stage"] == Riftwatch.FILED and filed["progression"]["xp_per_member"] == previous["progression"]["xp_per_member"] + Riftwatch.REPORT_XP and filed["progression"]["level"] == 17 and not filed["official_rewards_allowed"], "Filing the survey awards local XP and reaches party level seventeen")
	_expect(not campaign.use_riftwatch_outpost(Riftwatch.FILE).get("ok", true), "The Riftwatch survey cannot award XP twice")
	view.free()

	view = _resume_campaign(progression, path)
	var journal := view.find_child("CampaignMentorBriefing", true, false) as Label
	_expect(campaign.load_checkpoint() == filed and journal.text.contains("Fractured Causeway"), "The filed survey and causeway lead survive resuming")
	view.free()
	_test_fractured_causeway(progression, campaign, path)

func _test_causeway_echo_lethal_gate() -> void:
	var stats := {"health": 25, "physical_power": 50, "special_power": 1, "defense": 2, "initiative": 7, "movement_capacity": 3, "focus": 1}
	var encounter := Encounter.new(Encounter.CAUSEWAY_ECHO_ID, "", {"hero": stats})
	_expect(encounter.apply({"actor": "hero", "action": "move", "to": {"x": 3, "y": 1}}), "The Echo can be attacked while its anchors are loose")
	var shielded := encounter.snapshot()
	_expect(shielded["strike_damage"] == shielded["units"][Encounter.CAUSEWAY_ECHO]["hp"] - 1 and not shielded["can_finish"] and not encounter.apply({"actor": "hero", "action": "finish"}), "The loose anchors cap forecast damage and reject a finishing strike")
	_expect(encounter.apply({"actor": "hero", "action": "strike"}) and encounter.snapshot()["units"][Encounter.CAUSEWAY_ECHO]["hp"] == 1, "A potentially lethal strike leaves the Echo at one HP until both anchors are secured")

func _test_fractured_causeway(progression: ProgressionView, campaign: Campaign, path: String) -> void:
	_test_causeway_echo_lethal_gate()
	var legacy: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(path))
	legacy.erase("fractured_causeway")
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(legacy))
	var previous := campaign.load_checkpoint()
	_expect(previous["fractured_causeway"] == Causeway.INITIAL_PROGRESS and previous["riftwatch_outpost"]["stage"] == Riftwatch.FILED, "An older Riftwatch save keeps its filed survey and initializes the causeway")

	var view := _resume_campaign(progression, path)
	_walk_campaign_tiles(view, [Iltara.NORTH_ROAD])
	_button(view, "CampaignNorthRelay").pressed.emit()
	_walk_campaign_tiles(view, [Vector2i(1, 2), Vector2i(2, 2), NorthRelay.GALLERY, Vector2i(4, 2), Vector2i(5, 2), NorthRelay.SHELTER])
	_button(view, "CampaignRiftwatch").pressed.emit()
	_walk_campaign_tiles(view, [Vector2i(1, 2), Riftwatch.NEAR_PAD])
	var crossing := _button(view, "CampaignRiftwatch")
	if campaign.load_checkpoint()["riftwatch_outpost"]["surging"]:
		crossing.pressed.emit()
	crossing.pressed.emit()
	_walk_campaign_tiles(view, [Vector2i(4, 1), Vector2i(5, 1), Vector2i(6, 1), Riftwatch.RECEIVER])
	var trail_save := FileAccess.get_file_as_string(path)
	view.free()

	var unfiled: Dictionary = JSON.parse_string(trail_save)
	unfiled["riftwatch_outpost"]["stage"] = Riftwatch.SAMPLED
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(unfiled))
	view = _resume_campaign(progression, path)
	_expect(not _button(view, "CampaignCauseway").is_visible_in_tree() and not campaign.use_fractured_causeway(Causeway.ENTER, true).get("ok", true), "The far-bank trail requires the filed Riftwatch survey")
	view.free()
	FileAccess.open(path, FileAccess.WRITE).store_string(trail_save)

	view = _resume_campaign(progression, path)
	var action := _button(view, "CampaignCauseway")
	var warning := view.find_child("CampaignCausewayWarning", true, false) as ConfirmationDialog
	_expect(action.is_visible_in_tree() and campaign.use_fractured_causeway(Causeway.ENTER).get("errors", []).has("fractured_causeway_requires_confirmation"), "The survey opens the trail and entering the unstable causeway requires consent")
	action.pressed.emit()
	_expect(warning.visible and warning.dialog_text.replace("\n", " ").contains("each marked anchor") and warning.dialog_text.replace("\n", " ").contains("If you lose"), "The warning describes the encounter objective and retreat")
	warning.get_cancel_button().pressed.emit()
	_expect(FileAccess.get_file_as_string(path) == trail_save, "Cancelling the trail warning preserves the Riftwatch checkpoint")
	action.pressed.emit()
	warning.get_ok_button().pressed.emit()
	_expect(campaign.load_checkpoint()["zone"] == Causeway.ZONE, "The trail leads to the Fractured Causeway")

	var approach := [Vector2i(1, 2), Vector2i(2, 2), Causeway.BREAK_CELL]
	_walk_campaign_tiles(view, approach)
	_expect(_button(view, "CampaignTile4_2").disabled and campaign.move_to(Vector2i(4, 2)).get("errors", []).has("fractured_causeway_span_unstable"), "The Echo keeps the eastern span closed")
	action.pressed.emit()
	var fight: Dictionary = campaign.load_checkpoint()["encounter"]
	_expect(fight["id"] == Encounter.CAUSEWAY_ECHO_ID and fight["causeway_anchors"]["remaining"] == Encounter.CAUSEWAY_ANCHORS, "The tactical board starts with both anchors loose")
	for turn in range(48):
		if fight["status"] != "active":
			break
		_button(view, "ArchiveGuard").pressed.emit()
		fight = campaign.load_checkpoint()["encounter"]
	var lost := campaign.load_checkpoint()
	_expect(fight["status"] == "defeated" and lost["travel"]["cell"] == {"x": Causeway.ENTRY.x, "y": Causeway.ENTRY.y} and lost["progression"] == previous["progression"], "A lost fight returns to the survey cairn with the span still unstable")
	_walk_campaign_tiles(view, approach)
	_expect(action.is_visible_in_tree() and action.text.contains("Retry"), "The causeway encounter can be retried")
	action.pressed.emit()
	fight = campaign.load_checkpoint()["encounter"]
	var marker := {}
	for anchor in fight["causeway_anchors"]["remaining"]:
		if fight["moves"].has(anchor):
			marker = anchor
			break
	_expect(not marker.is_empty(), "The active party member can reach one marked anchor")
	var tile := _button(view, "ArchiveTile%d_%d" % [marker["x"], marker["y"]])
	_expect(tile.text == "A" and tile.tooltip_text.contains("Causeway anchor"), "The tactical board marks and explains anchors")
	var before_anchor := FileAccess.get_file_as_string(path)
	_expect(DirAccess.make_dir_absolute(path + ".tmp") == OK, "The test can interrupt an anchor move")
	tile.pressed.emit()
	_expect(FileAccess.get_file_as_string(path) == before_anchor and tile.text == "A", "An interrupted anchor move preserves the position and objective")
	_expect(DirAccess.remove_absolute(path + ".tmp") == OK, "The anchor move can be retried")
	tile.pressed.emit()
	var halfway := campaign.load_checkpoint()
	_expect(halfway["encounter"]["causeway_anchors"]["remaining"].size() == 1, "Landing on an anchor secures it once")
	view.free()

	view = _resume_campaign(progression, path)
	var turn_label := view.find_child("ArchiveTurn", true, false) as Label
	_expect(campaign.load_checkpoint() == halfway and turn_label.text.contains("Anchors secured 1/2"), "Resume preserves the first anchor and the exact tactical turn")
	_button(view, "ArchiveGuard").pressed.emit()
	fight = campaign.load_checkpoint()["encounter"]
	var remaining: Dictionary = fight["causeway_anchors"]["remaining"][0]
	_expect(fight["moves"].has(remaining), "The other party member can reach the second anchor")
	_button(view, "ArchiveTile%d_%d" % [remaining["x"], remaining["y"]]).pressed.emit()
	_expect(campaign.load_checkpoint()["encounter"]["causeway_anchors"]["remaining"].is_empty(), "Securing the second anchor frees the final strike")
	_fight_toward_opponent(view, campaign)
	var won := campaign.load_checkpoint()
	_expect(Campaign.encounter_status(won, Encounter.CAUSEWAY_ECHO_ID) == "won" and not _button(view, "CampaignTile4_2").disabled, "Dispelling the anchored Echo opens the eastern span")
	_walk_campaign_tiles(view, [Vector2i(4, 2), Vector2i(5, 2), Causeway.IMPRINT_CELL])
	action = _button(view, "CampaignCauseway")
	_expect(action.is_visible_in_tree() and action.text == "Copy the causeway imprint", "The stabilized span exposes the imprint")
	action.pressed.emit()
	var copied := campaign.load_checkpoint()
	_expect(copied["fractured_causeway"]["imprint_copied"] and copied["progression"] == previous["progression"], "The imprint is recorded before the report awards XP")
	view.free()

	var imprint_save := FileAccess.get_file_as_string(path)
	var invalid: Dictionary = JSON.parse_string(imprint_save)
	invalid["fractured_causeway"]["echo"] = {}
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(invalid))
	_expect(campaign.load_checkpoint().get("errors", []).has("fractured_causeway_checkpoint_invalid"), "A copied imprint requires an Echo victory proved by the command log")
	FileAccess.open(path, FileAccess.WRITE).store_string(imprint_save)

	view = _resume_campaign(progression, path)
	_expect(campaign.load_checkpoint() == copied, "The imprint and cleared span survive resume")
	_walk_campaign_tiles(view, [Vector2i(5, 2), Vector2i(4, 2), Causeway.BREAK_CELL, Vector2i(2, 2), Vector2i(1, 2), Causeway.ENTRY])
	_button(view, "CampaignCauseway").pressed.emit()
	var returned := campaign.load_checkpoint()
	_expect(returned["zone"] == Riftwatch.ZONE and returned["travel"]["cell"] == {"x": Riftwatch.RECEIVER.x, "y": Riftwatch.RECEIVER.y}, "The causeway trail returns to the far-bank receiver")

	_walk_campaign_tiles(view, [Vector2i(6, 1), Vector2i(5, 1), Vector2i(4, 1), Riftwatch.FAR_PAD])
	crossing = _button(view, "CampaignRiftwatch")
	if campaign.load_checkpoint()["riftwatch_outpost"]["surging"]:
		crossing.pressed.emit()
	crossing.pressed.emit()
	_walk_campaign_tiles(view, [Vector2i(1, 2), Riftwatch.ENTRY])
	crossing.pressed.emit()
	_walk_campaign_tiles(view, [Vector2i(5, 2), Vector2i(4, 2), NorthRelay.GALLERY, Vector2i(2, 2), Vector2i(1, 2), NorthRelay.LANDING])
	_button(view, "CampaignNorthRelay").pressed.emit()
	_walk_campaign_tiles(view, [Iltara.REGISTRAR])
	action = _button(view, "CampaignCauseway")
	_expect(action.is_visible_in_tree() and action.text == "File the causeway imprint", "Iltara accepts the stabilized causeway's imprint")
	var before_report := FileAccess.get_file_as_string(path)
	_expect(DirAccess.make_dir_absolute(path + ".tmp") == OK, "The test can interrupt the causeway report")
	action.pressed.emit()
	_expect(FileAccess.get_file_as_string(path) == before_report and action.is_visible_in_tree() and campaign.load_checkpoint()["progression"] == previous["progression"], "An interrupted report leaves the imprint and XP pending")
	_expect(DirAccess.remove_absolute(path + ".tmp") == OK, "The causeway report can be retried")
	action.pressed.emit()
	var filed := campaign.load_checkpoint()
	_expect(filed["fractured_causeway"]["filed"] and filed["progression"]["xp_per_member"] == previous["progression"]["xp_per_member"] + Causeway.REPORT_XP and filed["progression"]["level"] == 18 and not filed["official_rewards_allowed"], "The filed imprint awards local XP and reaches level eighteen")
	_expect(not campaign.use_fractured_causeway(Causeway.FILE).get("ok", true), "The imprint cannot award XP twice")
	view.free()

	view = _resume_campaign(progression, path)
	var journal := view.find_child("CampaignMentorBriefing", true, false) as Label
	_expect(campaign.load_checkpoint() == filed and journal.text.contains("Meridian Anchorhouse"), "The filed imprint and Anchorhouse lead survive resume")
	view.free()
	_test_meridian_anchorhouse(progression, campaign, path)

func _test_meridian_anchorhouse(progression: ProgressionView, campaign: Campaign, path: String) -> void:
	var legacy: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(path))
	legacy.erase("meridian_anchorhouse")
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(legacy))
	var previous := campaign.load_checkpoint()
	_expect(previous["meridian_anchorhouse"] == Anchorhouse.UNBOUND and previous["fractured_causeway"]["filed"], "Older causeway checkpoints retain their filed imprint and initialize the Anchorhouse")

	var view := _resume_campaign(progression, path)
	_walk_campaign_tiles(view, [Iltara.ANCHORHOUSE_LIFT])
	var action := _button(view, "CampaignAnchorhouse")
	_expect(not action.is_visible_in_tree() and not campaign.use_meridian_anchorhouse(Anchorhouse.USE_LIFT).get("ok", true), "The Iltara lift cannot bypass the Anchorhouse test")
	_walk_campaign_tiles(view, [Iltara.REGISTRAR, Iltara.NORTH_ROAD])
	_button(view, "CampaignNorthRelay").pressed.emit()
	_walk_campaign_tiles(view, [Vector2i(1, 2), Vector2i(2, 2), NorthRelay.GALLERY, Vector2i(4, 2), Vector2i(5, 2), NorthRelay.SHELTER])
	_button(view, "CampaignRiftwatch").pressed.emit()
	_walk_campaign_tiles(view, [Vector2i(1, 2), Riftwatch.NEAR_PAD])
	var crossing := _button(view, "CampaignRiftwatch")
	if campaign.load_checkpoint()["riftwatch_outpost"]["surging"]:
		crossing.pressed.emit()
	crossing.pressed.emit()
	_walk_campaign_tiles(view, [Vector2i(4, 1), Vector2i(5, 1), Vector2i(6, 1), Riftwatch.RECEIVER])
	_button(view, "CampaignCauseway").pressed.emit()
	_walk_campaign_tiles(view, [Vector2i(1, 2), Vector2i(2, 2), Causeway.BREAK_CELL, Vector2i(4, 2), Vector2i(5, 2), Causeway.IMPRINT_CELL])
	var marker_save := FileAccess.get_file_as_string(path)
	view.free()

	var unfiled: Dictionary = JSON.parse_string(marker_save)
	unfiled["fractured_causeway"]["filed"] = false
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(unfiled))
	view = _resume_campaign(progression, path)
	_expect(not _button(view, "CampaignAnchorhouse").is_visible_in_tree() and not campaign.use_meridian_anchorhouse(Anchorhouse.ENTER).get("ok", true), "The eastern marker requires a filed causeway imprint")
	view.free()
	FileAccess.open(path, FileAccess.WRITE).store_string(marker_save)

	view = _resume_campaign(progression, path)
	action = _button(view, "CampaignAnchorhouse")
	_expect(action.is_visible_in_tree() and action.text.contains("Meridian Anchorhouse"), "The filed imprint opens the trail from the causeway")
	action.pressed.emit()
	var arrived := campaign.load_checkpoint()
	_expect(arrived["zone"] == Anchorhouse.ZONE and arrived["travel"]["cell"] == {"x": Anchorhouse.ENTRY.x, "y": Anchorhouse.ENTRY.y}, "The trail reaches the Anchorhouse foyer")
	action.pressed.emit()
	var returned := campaign.load_checkpoint()
	_expect(returned["zone"] == Causeway.ZONE and returned["travel"]["cell"] == {"x": Causeway.IMPRINT_CELL.x, "y": Causeway.IMPRINT_CELL.y}, "Leaving by the foyer returns to the exact causeway marker")
	action.pressed.emit()
	_walk_campaign_tiles(view, [Vector2i(1, 2), Anchorhouse.TEST_PAD])
	_expect(not action.is_visible_in_tree() and not campaign.use_meridian_anchorhouse(Anchorhouse.SEND_TEST).get("ok", true), "The outbound test needs a bound home anchor")
	_expect(_button(view, "CampaignTile3_2").disabled, "The two halves of the test chamber are separated by the sealed partition")
	_walk_campaign_tiles(view, [Vector2i(1, 2), Anchorhouse.HOME_ANCHOR])
	_expect(action.is_visible_in_tree() and action.text == "Bind the home anchor", "The party can bind the foyer anchor")
	action.pressed.emit()
	_walk_campaign_tiles(view, [Vector2i(1, 2), Anchorhouse.TEST_PAD])

	var before_transfer := FileAccess.get_file_as_string(path)
	_expect(DirAccess.make_dir_absolute(path + ".tmp") == OK, "The test can interrupt the outbound transfer")
	action.pressed.emit()
	_expect(FileAccess.get_file_as_string(path) == before_transfer and action.text == "Begin the outbound anchor test", "An interrupted transfer preserves both the foyer position and bound anchor")
	_expect(DirAccess.remove_absolute(path + ".tmp") == OK, "The transfer can be retried")
	action.pressed.emit()
	var outbound := campaign.load_checkpoint()
	_expect(outbound["meridian_anchorhouse"] == Anchorhouse.OUTBOUND and outbound["travel"]["cell"] == {"x": Anchorhouse.CRADLE.x, "y": Anchorhouse.CRADLE.y}, "The outbound test transfers the party to the isolated cradle")
	_expect(action.text == "Use emergency recall" and not campaign.use_meridian_anchorhouse(Anchorhouse.RETURN_TEST).get("ok", true), "The unstamped token cannot complete a return test")
	action.pressed.emit()
	var recalled := campaign.load_checkpoint()
	_expect(recalled["meridian_anchorhouse"] == Anchorhouse.BOUND and recalled["travel"]["cell"] == {"x": Anchorhouse.HOME_ANCHOR.x, "y": Anchorhouse.HOME_ANCHOR.y}, "Emergency recall returns safely without crediting a round trip")

	_walk_campaign_tiles(view, [Vector2i(1, 2), Anchorhouse.TEST_PAD])
	action.pressed.emit()
	_walk_campaign_tiles(view, [Vector2i(5, 2), Vector2i(5, 1), Anchorhouse.STAMPING_PLATE])
	_expect(action.is_visible_in_tree() and action.text == "Stamp the far-anchor test token", "The isolated plate records proof of arrival")
	action.pressed.emit()
	var stamped := campaign.load_checkpoint()
	_expect(stamped["meridian_anchorhouse"] == Anchorhouse.STAMPED and stamped["progression"] == previous["progression"], "Stamping records the outbound trip without awarding XP")
	view.free()

	var far_save := FileAccess.get_file_as_string(path)
	var invalid: Dictionary = JSON.parse_string(far_save)
	invalid["meridian_anchorhouse"] = Anchorhouse.BOUND
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(invalid))
	_expect(campaign.load_checkpoint().get("errors", []).has("meridian_anchorhouse_checkpoint_invalid"), "A far-chamber checkpoint requires an in-flight test")
	invalid = JSON.parse_string(far_save)
	invalid["travel"]["cell"] = {"x": Anchorhouse.TEST_PAD.x, "y": Anchorhouse.TEST_PAD.y}
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(invalid))
	_expect(campaign.load_checkpoint().get("errors", []).has("meridian_anchorhouse_checkpoint_invalid"), "A stamped token cannot appear in the foyer before completing the return test")
	FileAccess.open(path, FileAccess.WRITE).store_string(far_save)

	view = _resume_campaign(progression, path)
	_expect(campaign.load_checkpoint() == stamped, "The stamped token and far anchor location survive resume")
	_walk_campaign_tiles(view, [Vector2i(5, 1), Vector2i(5, 2), Anchorhouse.CRADLE])
	action = _button(view, "CampaignAnchorhouse")
	_expect(action.is_visible_in_tree() and action.text == "Test the return link", "The far cradle now offers the stamped return test")
	action.pressed.emit()
	var tested := campaign.load_checkpoint()
	_expect(tested["meridian_anchorhouse"] == Anchorhouse.RETURNED and tested["travel"]["cell"] == {"x": Anchorhouse.TEST_PAD.x, "y": Anchorhouse.TEST_PAD.y}, "The stamped return lands on the original test pad")
	_walk_campaign_tiles(view, [Vector2i(1, 2), Anchorhouse.ENTRY, Anchorhouse.LIFT])
	_expect(not action.is_visible_in_tree() and not campaign.use_meridian_anchorhouse(Anchorhouse.USE_LIFT).get("ok", true), "The service lift waits for a verified round-trip trace")
	_walk_campaign_tiles(view, [Anchorhouse.ENTRY, Vector2i(1, 2), Anchorhouse.HOME_ANCHOR])
	_expect(action.is_visible_in_tree() and action.text == "Verify the round-trip trace", "The home anchor can verify both legs of the calibration")
	action.pressed.emit()
	var verified := campaign.load_checkpoint()
	_expect(verified["meridian_anchorhouse"] == Anchorhouse.VERIFIED and verified["progression"] == previous["progression"], "Verification unlocks the lift before the calibration award is filed")
	_walk_campaign_tiles(view, [Vector2i(1, 2), Anchorhouse.ENTRY, Anchorhouse.LIFT])
	_expect(action.is_visible_in_tree() and action.text == "Take the service lift to Iltara", "The verified trace opens the service lift")
	var before_lift := FileAccess.get_file_as_string(path)
	_expect(DirAccess.make_dir_absolute(path + ".tmp") == OK, "The test can interrupt the service lift")
	action.pressed.emit()
	_expect(FileAccess.get_file_as_string(path) == before_lift and action.text == "Take the service lift to Iltara", "An interrupted lift leaves the party at its departure")
	_expect(DirAccess.remove_absolute(path + ".tmp") == OK, "The lift can be retried")
	action.pressed.emit()
	var harbor := campaign.load_checkpoint()
	_expect(harbor["zone"] == Iltara.ZONE and harbor["travel"]["cell"] == {"x": Iltara.ANCHORHOUSE_LIFT.x, "y": Iltara.ANCHORHOUSE_LIFT.y}, "The lift arrives at the exact Iltara landing")
	view.free()

	view = _resume_campaign(progression, path)
	_expect(campaign.load_checkpoint() == harbor, "The unlocked lift and harbor landing survive resume")
	action = _button(view, "CampaignAnchorhouse")
	_expect(action.is_visible_in_tree() and action.text == "Take the service lift to the Anchorhouse", "The lift is usable in both directions")
	action.pressed.emit()
	var back := campaign.load_checkpoint()
	_expect(back["zone"] == Anchorhouse.ZONE and back["travel"]["cell"] == {"x": Anchorhouse.LIFT.x, "y": Anchorhouse.LIFT.y}, "The Iltara lift returns to its Anchorhouse landing")
	action.pressed.emit()
	_walk_campaign_tiles(view, [Iltara.REGISTRAR])
	_expect(action.is_visible_in_tree() and action.text == "File the anchor calibration", "The harbor clerk accepts the verified calibration")
	var before_report := FileAccess.get_file_as_string(path)
	_expect(DirAccess.make_dir_absolute(path + ".tmp") == OK, "The test can interrupt filing the calibration")
	action.pressed.emit()
	_expect(FileAccess.get_file_as_string(path) == before_report and action.is_visible_in_tree() and campaign.load_checkpoint()["progression"] == previous["progression"], "An interrupted filing leaves the verified trace and XP pending")
	_expect(DirAccess.remove_absolute(path + ".tmp") == OK, "The report can be retried")
	action.pressed.emit()
	var filed := campaign.load_checkpoint()
	_expect(filed["meridian_anchorhouse"] == Anchorhouse.FILED and filed["progression"]["xp_per_member"] == previous["progression"]["xp_per_member"] + Anchorhouse.REPORT_XP and filed["progression"]["level"] == 19 and not filed["official_rewards_allowed"], "Filing awards local XP once and reaches party level nineteen")
	_expect(not campaign.use_meridian_anchorhouse(Anchorhouse.FILE).get("ok", true), "The calibration cannot award XP twice")
	view.free()

	view = _resume_campaign(progression, path)
	var journal := view.find_child("CampaignMentorBriefing", true, false) as Label
	_expect(campaign.load_checkpoint() == filed and journal.text.contains("Convergence Equation"), "The filed calibration and comparison lead survive resume")
	view.free()
	_test_convergence_comparison(progression, campaign, path)

func _test_convergence_comparison(progression: ProgressionView, campaign: Campaign, path: String) -> void:
	var legacy: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(path))
	legacy.erase("convergence_comparison")
	var unfiled := legacy.duplicate(true)
	unfiled["meridian_anchorhouse"] = Anchorhouse.VERIFIED
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(unfiled))
	var view := _resume_campaign(progression, path)
	var primary := _button(view, "CampaignConvergenceComparison")
	_expect(not primary.is_visible_in_tree() and not campaign.use_convergence_comparison(Comparison.BEGIN).get("ok", true), "The final comparison requires a filed Anchorhouse calibration")
	view.free()

	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(legacy))
	var previous := campaign.load_checkpoint()
	_expect(previous["convergence_comparison"] == Comparison.INITIAL_PROGRESS and previous["meridian_anchorhouse"] == Anchorhouse.FILED, "An older Anchorhouse save preserves the report and initializes the comparison")
	view = _resume_campaign(progression, path)
	primary = _button(view, "CampaignConvergenceComparison")
	_expect(primary.is_visible_in_tree() and primary.text == "Begin the final Convergence comparison", "The harbor clerk can begin the final comparison")
	primary.pressed.emit()
	_expect(not primary.is_visible_in_tree() and not campaign.use_convergence_comparison(Comparison.OUTBOUND_ONLY).get("ok", true), "The comparison requires all three records before testing a correction")
	_walk_campaign_tiles(view, [Iltara.ANCHORHOUSE_LIFT])
	_expect(primary.is_visible_in_tree() and primary.text == "Read the stamped Anchorhouse trace" and _button(view, "CampaignAnchorhouse").is_visible_in_tree(), "The lift office supplies the stamped trace and keeps the service lift accessible")
	primary.pressed.emit()
	var partial := campaign.load_checkpoint()
	var records := view.find_child("CampaignConvergenceComparisonRecords", true, false) as Label
	_expect(partial["convergence_comparison"]["records"] == [Comparison.READ_CALIBRATION] and records.text.contains("3 beats outward and 2 home") and records.text.contains("baseline unread"), "The record displays the actual trace and which evidence remains")
	_expect(not campaign.use_convergence_comparison(Comparison.READ_CALIBRATION).get("ok", true), "The same record cannot count twice")
	view.free()

	view = _resume_campaign(progression, path)
	_expect(campaign.load_checkpoint() == partial, "The records reviewed so far survive resume")
	_walk_campaign_tiles(view, [Iltara.REGISTRAR, Vector2i(2, 2), Vector2i(1, 2), Iltara.ARRIVAL])
	primary = _button(view, "CampaignConvergenceComparison")
	_expect(primary.is_visible_in_tree() and primary.text == "Read the harbor nexus baseline", "The nexus supplies the baseline measurement")
	primary.pressed.emit()
	_walk_campaign_tiles(view, [Vector2i(1, 2), Vector2i(2, 2), Vector2i(3, 2), Iltara.OVERLOOK])
	_expect(primary.is_visible_in_tree() and primary.text == "Read the Riftwatch field survey", "The overlook supplies the field measurement")
	primary.pressed.emit()
	_walk_campaign_tiles(view, [Vector2i(3, 2), Vector2i(2, 2), Iltara.REGISTRAR])

	var all_records := campaign.load_checkpoint()
	var second := _button(view, "CampaignConvergenceComparisonSecond")
	var third := _button(view, "CampaignConvergenceComparisonThird")
	var fourth := _button(view, "CampaignConvergenceComparisonFourth")
	_expect(all_records["convergence_comparison"]["records"].size() == 3 and primary.is_visible_in_tree() and second.is_visible_in_tree() and third.is_visible_in_tree() and fourth.is_visible_in_tree(), "All reviewed records expose the four directional hypotheses at the clerk")
	var before_match := FileAccess.get_file_as_string(path)
	var invalid: Dictionary = JSON.parse_string(before_match)
	invalid["convergence_comparison"]["stage"] = Comparison.MATCHED
	invalid["convergence_comparison"]["records"] = [Comparison.READ_BASELINE, Comparison.READ_BASELINE, Comparison.READ_CALIBRATION]
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(invalid))
	_expect(campaign.load_checkpoint().get("errors", []).has("convergence_comparison_checkpoint_invalid"), "A matched checkpoint requires three distinct records")
	FileAccess.open(path, FileAccess.WRITE).store_string(before_match)

	var feedback := view.find_child("CampaignFeedback", true, false) as Label
	primary.pressed.emit()
	_expect(feedback.visible and feedback.text.contains("2 beats outward and 2 home") and FileAccess.get_file_as_string(path) == before_match, "Ignoring the field correction misses the outward delay")
	second.pressed.emit()
	_expect(feedback.text.contains("2 beats outward and 3 home") and FileAccess.get_file_as_string(path) == before_match, "Matching only the total cannot substitute for matching both directions")
	third.pressed.emit()
	_expect(feedback.text.contains("3 beats outward and 3 home") and FileAccess.get_file_as_string(path) == before_match, "Applying the correction to both legs also leaves the checkpoint unchanged")
	_expect(DirAccess.make_dir_absolute(path + ".tmp") == OK, "The test can interrupt matching the correct trace")
	fourth.pressed.emit()
	_expect(FileAccess.get_file_as_string(path) == before_match and fourth.is_visible_in_tree(), "An interrupted match preserves the evidence and the hypothesis controls")
	_expect(DirAccess.remove_absolute(path + ".tmp") == OK, "The comparison can be retried")
	fourth.pressed.emit()
	var matched := campaign.load_checkpoint()
	_expect(matched["convergence_comparison"]["stage"] == Comparison.MATCHED and matched["progression"] == previous["progression"] and not Campaign.ekur_act_ii_complete(matched), "The matched trace is ready to file before story completion or XP")
	var only_level := matched.duplicate(true)
	only_level["progression"]["level"] = Comparison.ACT_III_LEVEL
	_expect(not Campaign.ekur_act_iii_ready(only_level), "Reaching level twenty alone does not make the party ready for Act III")
	view.free()

	view = _resume_campaign(progression, path)
	primary = _button(view, "CampaignConvergenceComparison")
	_expect(campaign.load_checkpoint() == matched and primary.is_visible_in_tree() and primary.text == "File the final comparison", "The matched comparison and filing action survive resume")
	var before_filing := FileAccess.get_file_as_string(path)
	_expect(DirAccess.make_dir_absolute(path + ".tmp") == OK, "The test can interrupt the final filing")
	primary.pressed.emit()
	_expect(FileAccess.get_file_as_string(path) == before_filing and not Campaign.ekur_act_ii_complete(campaign.load_checkpoint()) and campaign.load_checkpoint()["progression"] == previous["progression"], "A failed write leaves Act II completion and XP pending")
	_expect(DirAccess.remove_absolute(path + ".tmp") == OK, "The final comparison can be filed again")
	primary.pressed.emit()
	var filed := campaign.load_checkpoint()
	_expect(filed["progression"]["xp_per_member"] == previous["progression"]["xp_per_member"] + Comparison.REPORT_XP and filed["progression"]["level"] == Comparison.ACT_III_LEVEL, "The final comparison awards local XP and reaches party level twenty")
	_expect(Campaign.ekur_act_ii_complete(filed) and Campaign.ekur_act_iii_ready(filed) and not filed["official_rewards_allowed"], "Story and level meet the local Act III readiness gate")
	var only_story := filed.duplicate(true)
	only_story["progression"]["level"] = Comparison.ACT_III_LEVEL - 1
	_expect(Campaign.ekur_act_ii_complete(only_story) and not Campaign.ekur_act_iii_ready(only_story), "Story completion alone does not bypass the level threshold")
	_expect(not campaign.use_convergence_comparison(Comparison.FILE).get("ok", true), "The final comparison cannot award XP twice")
	view.free()

	view = _resume_campaign(progression, path)
	var journal := view.find_child("CampaignMentorBriefing", true, false) as Label
	_expect(campaign.load_checkpoint() == filed and journal.text.contains("Act II complete") and journal.text.contains("Act III Convergence review"), "The Act II completion and Act III readiness survive resume")
	view.free()
	_test_act_iii_convergence_review(progression, campaign, path)
	_test_collider_expedition(progression, campaign, path)

func _test_act_iii_convergence_review(progression: ProgressionView, campaign: Campaign, path: String) -> void:
	var legacy: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(path))
	legacy.erase("convergence_review")
	var unfiled := legacy.duplicate(true)
	unfiled["convergence_comparison"]["stage"] = Comparison.MATCHED
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(unfiled))
	var view := _resume_campaign(progression, path)
	var action := _button(view, "CampaignConvergenceReview")
	_expect(not action.is_visible_in_tree() and not campaign.use_convergence_review(Review.BEGIN).get("ok", true), "The Act III review requires a filed final comparison")
	view.free()

	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(legacy))
	var previous := campaign.load_checkpoint()
	_expect(previous["convergence_review"] == Review.INITIAL_PROGRESS and Campaign.ekur_act_iii_ready(previous), "An older level-twenty save retains Act II completion and initializes the Act III review")
	var underleveled := previous.duplicate(true)
	underleveled["progression"]["level"] = Comparison.ACT_III_LEVEL - 1
	_expect(campaign.convergence_review_actions(underleveled, Iltara.REGISTRAR).is_empty(), "A completed origin story cannot bypass the review's level gate")
	view = _resume_campaign(progression, path)
	action = _button(view, "CampaignConvergenceReview")
	_expect(action.is_visible_in_tree() and action.text == "Begin the Act III Convergence review", "The harbor clerk opens the review after both gates pass")
	action.pressed.emit()
	var options := view.find_child("CampaignConvergenceReviewRoute", true, false) as OptionButton
	_expect(not options.is_visible_in_tree() and not campaign.use_convergence_review(Review.SELECT_ROUTE, "orbus_media").get("ok", true), "Choosing a route requires the warning and tested return point")

	_walk_campaign_tiles(view, [Vector2i(2, 2), Vector2i(3, 2), Iltara.OVERLOOK])
	_expect(action.is_visible_in_tree() and action.text == "Review the departure warning", "The overlook offers the departure warning")
	_expect(campaign.use_convergence_review(Review.ACKNOWLEDGE).get("errors", []).has("convergence_review_requires_confirmation"), "The warning requires explicit acknowledgement")
	var warning := view.find_child("CampaignConvergenceReviewWarning", true, false) as ConfirmationDialog
	var before_warning := FileAccess.get_file_as_string(path)
	action.pressed.emit()
	_expect(warning.visible and warning.dialog_text.replace("\n", " ").contains("hostile") and warning.dialog_text.replace("\n", " ").contains("return to the Meridian Anchorhouse"), "The warning explains arrival and return risks")
	warning.get_cancel_button().pressed.emit()
	_expect(FileAccess.get_file_as_string(path) == before_warning, "Cancelling does not acknowledge the departure risk")
	_expect(DirAccess.make_dir_absolute(path + ".tmp") == OK, "The test can interrupt the warning acknowledgement")
	action.pressed.emit()
	warning.get_ok_button().pressed.emit()
	_expect(FileAccess.get_file_as_string(path) == before_warning and action.is_visible_in_tree(), "An interrupted acknowledgement leaves the warning pending")
	_expect(DirAccess.remove_absolute(path + ".tmp") == OK, "The warning acknowledgement can be retried")
	action.pressed.emit()
	warning.get_ok_button().pressed.emit()
	var warning_read := campaign.load_checkpoint()
	_expect(warning_read["convergence_review"]["danger_acknowledged"] and not warning_read["convergence_review"]["return_confirmed"], "The acknowledgement records only the reviewed warning")
	view.free()

	view = _resume_campaign(progression, path)
	_expect(campaign.load_checkpoint() == warning_read, "The danger acknowledgement survives resume")
	_walk_campaign_tiles(view, [Vector2i(3, 2), Vector2i(2, 2), Iltara.REGISTRAR])
	_expect(not (view.find_child("CampaignConvergenceReviewRoute", true, false) as OptionButton).is_visible_in_tree(), "The reviewed warning alone leaves route selection locked")
	_walk_campaign_tiles(view, [Iltara.ANCHORHOUSE_LIFT])
	var lift := _button(view, "CampaignAnchorhouse")
	lift.pressed.emit()
	_expect(not campaign.use_convergence_review(Review.CONFIRM_ANCHOR).get("ok", true), "Only the tested home anchor can confirm the return point")
	_walk_campaign_tiles(view, [Anchorhouse.ENTRY, Vector2i(1, 2), Anchorhouse.HOME_ANCHOR])
	action = _button(view, "CampaignConvergenceReview")
	_expect(action.is_visible_in_tree() and action.text == "Confirm the return point", "The home anchor offers the round-trip return point")
	action.pressed.emit()
	var confirmed := campaign.load_checkpoint()
	_expect(confirmed["convergence_review"]["return_confirmed"] and confirmed["convergence_review"]["danger_acknowledged"], "The review records the verified return point alongside the warning")
	view.free()

	view = _resume_campaign(progression, path)
	_expect(campaign.load_checkpoint() == confirmed, "The confirmed return anchor survives resume")
	_walk_campaign_tiles(view, [Vector2i(1, 2), Anchorhouse.ENTRY, Anchorhouse.LIFT])
	_button(view, "CampaignAnchorhouse").pressed.emit()
	_walk_campaign_tiles(view, [Iltara.REGISTRAR])
	options = view.find_child("CampaignConvergenceReviewRoute", true, false) as OptionButton
	action = _button(view, "CampaignConvergenceReview")
	var catalog := campaign.convergence_review_routes()
	_expect(options.is_visible_in_tree() and options.item_count == 4 and catalog.keys() == ["orbus_media", "earth_ancient_greece", "astral_plane"], "The review exposes the three packaged approvals for Nibiru")
	_expect(options.get_item_text(1).contains("Stonebriar Freehold") and options.get_item_text(2).contains("Asterion Polis") and options.get_item_text(3).contains("Veilcourt"), "Each approved route identifies its arrival")
	_expect(not action.is_visible_in_tree() and not campaign.use_convergence_review(Review.FILE).get("ok", true), "The clerk cannot file a review without a selected route")
	_expect(campaign.use_convergence_review(Review.SELECT_ROUTE, "alpha_primus").get("errors", []).has("convergence_review_destination_unapproved"), "A globally listed route outside Nibiru's approvals is rejected")

	options.item_selected.emit(1)
	var first_draft := campaign.load_checkpoint()
	_expect(first_draft["convergence_review"]["destination_id"] == "orbus_media" and first_draft["convergence_review"]["arrival_id"] == "orbus_media_stonebriar_freehold", "Selecting Orbus Media binds the exact packaged arrival")
	var before_change := FileAccess.get_file_as_string(path)
	_expect(DirAccess.make_dir_absolute(path + ".tmp") == OK, "The test can interrupt the route change")
	options.item_selected.emit(2)
	_expect(FileAccess.get_file_as_string(path) == before_change and options.selected == 1, "A failed route change preserves the previous route and dropdown")
	_expect(DirAccess.remove_absolute(path + ".tmp") == OK, "The review can save the alternate route again")
	options.item_selected.emit(2)
	var greek_draft := campaign.load_checkpoint()
	_expect(greek_draft["convergence_review"]["destination_id"] == "earth_ancient_greece" and greek_draft["convergence_review"]["arrival_id"] == "earth_ancient_greece_asterion_polis", "Asterion Polis is the exact approved arrival for Ancient Greece")
	options.item_selected.emit(3)
	var draft := campaign.load_checkpoint()
	_expect(draft["convergence_review"]["destination_id"] == "astral_plane" and draft["convergence_review"]["arrival_id"] == "astral_plane_veilcourt" and not draft["convergence_review"]["filed"], "The draft may be changed before filing")
	view.free()

	var draft_save := FileAccess.get_file_as_string(path)
	var invalid: Dictionary = JSON.parse_string(draft_save)
	invalid["convergence_review"]["arrival_id"] = "earth_ancient_greece_asterion_polis"
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(invalid))
	_expect(campaign.load_checkpoint().get("errors", []).has("convergence_review_checkpoint_invalid"), "A reviewed route cannot substitute a different canonical arrival")
	invalid = JSON.parse_string(draft_save)
	invalid["convergence_review"]["return_confirmed"] = false
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(invalid))
	_expect(campaign.load_checkpoint().get("errors", []).has("convergence_review_checkpoint_invalid"), "A review with a selected route requires a confirmed return point")
	FileAccess.open(path, FileAccess.WRITE).store_string(draft_save)

	view = _resume_campaign(progression, path)
	options = view.find_child("CampaignConvergenceReviewRoute", true, false) as OptionButton
	action = _button(view, "CampaignConvergenceReview")
	_expect(campaign.load_checkpoint() == draft and options.selected == 3 and action.text == "File the expedition review", "Resume restores the selected route and filing control")
	_expect(DirAccess.make_dir_absolute(path + ".tmp") == OK, "The test can interrupt filing the review")
	action.pressed.emit()
	_expect(FileAccess.get_file_as_string(path) == draft_save and action.is_visible_in_tree(), "An interrupted filing leaves the docket in draft")
	_expect(DirAccess.remove_absolute(path + ".tmp") == OK, "The review can be filed again")
	action.pressed.emit()
	var filed := campaign.load_checkpoint()
	_expect(filed["convergence_review"]["filed"] and filed["convergence_review"]["destination_id"] == "astral_plane" and not options.is_visible_in_tree(), "Filing fixes the chosen expedition route")
	_expect(filed["zone"] == draft["zone"] and filed["travel"]["cell"] == draft["travel"]["cell"] and filed["progression"] == previous["progression"] and not filed["official_rewards_allowed"], "Review filing leaves the party at the clerk with a local expedition docket")
	_expect(not campaign.use_convergence_review(Review.FILE).get("ok", true) and not campaign.use_convergence_review(Review.SELECT_ROUTE, "orbus_media").get("ok", true), "A filed docket cannot be filed again or edited")
	view.free()

	view = _resume_campaign(progression, path)
	var journal := view.find_child("CampaignMentorBriefing", true, false) as Label
	var arrival := view.find_child("CampaignConvergenceReviewArrival", true, false) as Label
	_expect(campaign.load_checkpoint() == filed and journal.text.contains("filed the Act III") and arrival.text.contains("The Veilcourt"), "The filed review and exact arrival survive resume")
	view.free()

func _walk_from_harbor_to_collider_pad(view: OpeningView) -> void:
	_walk_campaign_tiles(view, [Iltara.ANCHORHOUSE_LIFT])
	_button(view, "CampaignAnchorhouse").pressed.emit()
	_walk_campaign_tiles(view, [Anchorhouse.ENTRY, Vector2i(1, 2), Anchorhouse.TEST_PAD])

func _test_collider_expedition(progression: ProgressionView, campaign: Campaign, path: String) -> void:
	var survey_walk := [Vector2i(1, 2), Vector2i(1, 3), Vector2i(2, 3), Vector2i(3, 3), Vector2i(4, 3), Vector2i(5, 3), Vector2i(5, 2)]
	var beacon_walk := [Vector2i(5, 3), Vector2i(4, 3), Vector2i(3, 3), Vector2i(2, 3), Vector2i(1, 3), Vector2i(0, 3), Vector2i(0, 4)]
	var legacy: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(path))
	legacy.erase("collider_expedition")
	var draft := legacy.duplicate(true)
	draft["convergence_review"]["filed"] = false
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(draft))
	var view := _resume_campaign(progression, path)
	_walk_from_harbor_to_collider_pad(view)
	_expect(not _button(view, "CampaignColliderExpedition").is_visible_in_tree() and not campaign.use_collider_expedition(Expedition.DEPART, true).get("ok", true), "A draft review cannot authorize local departure")
	view.free()

	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(legacy))
	var previous := campaign.load_checkpoint()
	_expect(previous["collider_expedition"] == Expedition.INITIAL_PROGRESS and previous["convergence_review"]["filed"], "An older filed review initializes the first trip without losing its docket")
	view = _resume_campaign(progression, path)
	_expect(not campaign.use_collider_expedition(Expedition.DEPART, true).get("ok", true), "The filed docket can only be used at the Anchorhouse pad")
	_walk_from_harbor_to_collider_pad(view)
	var action := _button(view, "CampaignColliderExpedition")
	var warning := view.find_child("CampaignColliderDepartureWarning", true, false) as ConfirmationDialog
	_expect(action.is_visible_in_tree() and action.text == "Depart for The Veilcourt", "The pad offers the exact reviewed arrival")
	var routes := view.find_child("CampaignColliderExpeditionRoute", true, false) as OptionButton
	_expect(not routes.is_visible_in_tree() and not campaign.select_collider_route(Waybill.ARRIVAL_ID).get("ok", true), "The filed first trip is locked until a survey and return")
	_expect(campaign.use_collider_expedition(Expedition.DEPART).get("errors", []).has("collider_departure_requires_confirmation"), "The departure requires trip-specific confirmation")
	var before_departure := FileAccess.get_file_as_string(path)
	action.pressed.emit()
	_expect(warning.visible and warning.dialog_text.replace("\n", " ").contains("The Veilcourt") and warning.dialog_text.replace("\n", " ").contains("marked beacon returns you"), "The departure warning names the arrival and the way home")
	warning.get_cancel_button().pressed.emit()
	_expect(FileAccess.get_file_as_string(path) == before_departure, "Cancelling leaves the party on the outbound pad")
	_expect(DirAccess.make_dir_absolute(path + ".tmp") == OK, "The test can interrupt departure")
	action.pressed.emit()
	warning.get_ok_button().pressed.emit()
	_expect(FileAccess.get_file_as_string(path) == before_departure and action.is_visible_in_tree(), "An interrupted departure keeps the pad position and filed docket")
	_expect(DirAccess.remove_absolute(path + ".tmp") == OK, "Departure can be retried")
	action.pressed.emit()
	warning.get_ok_button().pressed.emit()
	var arrived := campaign.load_checkpoint()
	var site := campaign.collider_destination_map(arrived)
	var heading := view.find_child("CampaignHeading", true, false) as Label
	_expect(arrived["zone"] == Expedition.ZONE and arrived["collider_expedition"]["active"] and site["area_id"] == "astral_plane_veilcourt" and heading.text == "The Veilcourt", "Departure loads the packaged Veilcourt map as a playable zone")
	var spawn: Dictionary = site["spawn_anchors"][Expedition.ARRIVAL_ANCHOR]
	_expect(arrived["travel"]["cell"] == {"x": int(spawn["x"]), "y": int(spawn["y"])}, "The party lands at the reviewed spawn tile")
	_expect(arrived["origin"] == previous["origin"] and arrived["hero"] == previous["hero"] and arrived["companion"] == previous["companion"], "Arrival keeps the original party and its home origin")
	_expect(not campaign.use_collider_expedition(Expedition.RETURN).get("ok", true), "The return action is tied to the marked destination beacon")

	_walk_campaign_tiles(view, [Vector2i(0, 3), Vector2i(0, 4)])
	_expect(action.is_visible_in_tree() and _button(view, "CampaignTile0_4").tooltip_text.contains("Return beacon"), "The return beacon is usable before the survey")
	action.pressed.emit()
	var recalled := campaign.load_checkpoint()
	_expect(recalled["zone"] == Anchorhouse.ZONE and recalled["travel"]["cell"] == {"x": Anchorhouse.HOME_ANCHOR.x, "y": Anchorhouse.HOME_ANCHOR.y} and recalled["collider_expedition"]["visits"] == {Petition.ARRIVAL_ID: Expedition.ARRIVED}, "An early return records the visit without verifying the survey")

	_walk_campaign_tiles(view, [Vector2i(1, 2), Anchorhouse.TEST_PAD])
	_expect(not routes.is_visible_in_tree(), "An early recall leaves other arrivals locked")
	action.pressed.emit()
	warning.get_ok_button().pressed.emit()
	_walk_campaign_tiles(view, [Vector2i(1, 2)])
	_expect(_button(view, "CampaignTile2_2").disabled and not campaign.move_to(Vector2i(2, 2)).get("ok", true), "Exploration uses the destination's packaged blocked cells")
	_walk_campaign_tiles(view, survey_walk.slice(1))
	_expect(action.is_visible_in_tree() and action.text == "Record the arrival survey", "The distant survey post is reachable through the destination map")
	action.pressed.emit()
	var surveyed := campaign.load_checkpoint()
	_expect(surveyed["collider_expedition"]["active"] and surveyed["collider_expedition"]["surveyed"] and surveyed["collider_expedition"]["visits"][Petition.ARRIVAL_ID] == Expedition.ARRIVED, "Surveying records the current excursion before returning")
	view.free()

	var away_save := FileAccess.get_file_as_string(path)
	var old_away: Dictionary = JSON.parse_string(away_save)
	old_away["collider_expedition"] = {"active": true, "surveyed": true, "verified_round_trip": false}
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(old_away))
	_expect(campaign.load_checkpoint() == surveyed, "An older in-progress survey migrates onto the first itinerary")
	var invalid: Dictionary = JSON.parse_string(away_save)
	invalid["collider_expedition"]["visits"].clear()
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(invalid))
	_expect(campaign.load_checkpoint().get("errors", []).has("collider_expedition_checkpoint_invalid"), "A new away checkpoint needs a visit for the selected route")
	invalid = JSON.parse_string(away_save)
	invalid["collider_expedition"]["active"] = false
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(invalid))
	_expect(campaign.load_checkpoint().get("errors", []).has("collider_expedition_checkpoint_invalid"), "An away checkpoint requires an active excursion")
	invalid = JSON.parse_string(away_save)
	invalid["convergence_review"]["filed"] = false
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(invalid))
	_expect(campaign.load_checkpoint().get("errors", []).has("collider_expedition_checkpoint_invalid"), "An away checkpoint requires its filed itinerary")
	FileAccess.open(path, FileAccess.WRITE).store_string(away_save)

	view = _resume_campaign(progression, path)
	var journal := view.find_child("CampaignMentorBriefing", true, false) as Label
	_expect(campaign.load_checkpoint() == surveyed and journal.text.contains("court prism"), "The surveyed arrival, position, and destination map survive resume")
	_walk_campaign_tiles(view, beacon_walk)
	action = _button(view, "CampaignColliderExpedition")
	var before_return := FileAccess.get_file_as_string(path)
	_expect(DirAccess.make_dir_absolute(path + ".tmp") == OK, "The test can interrupt returning")
	action.pressed.emit()
	_expect(FileAccess.get_file_as_string(path) == before_return and action.is_visible_in_tree(), "A failed return keeps the survey, location, and return action available")
	_expect(DirAccess.remove_absolute(path + ".tmp") == OK, "The return can be retried")
	action.pressed.emit()
	var home := campaign.load_checkpoint()
	_expect(home["zone"] == Anchorhouse.ZONE and home["travel"]["cell"] == {"x": Anchorhouse.HOME_ANCHOR.x, "y": Anchorhouse.HOME_ANCHOR.y}, "The surveyed return lands at the reviewed home anchor")
	_expect(home["collider_expedition"] == {"active": false, "surveyed": false, "selected_arrival_id": "", "visits": {Petition.ARRIVAL_ID: Expedition.VERIFIED}} and home["convergence_review"] == previous["convergence_review"] and home["progression"] == previous["progression"] and not home["official_rewards_allowed"], "The trip records local evidence without altering the docket or campaign rewards")
	_expect(not campaign.use_collider_expedition(Expedition.RETURN).get("ok", true), "A completed return cannot be repeated from home")
	view.free()
	var old_home: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(path))
	old_home["collider_expedition"] = {"active": false, "surveyed": false, "verified_round_trip": true}
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(old_home))
	_expect(campaign.load_checkpoint() == home, "An older verified home checkpoint unlocks the same circuit")

	view = _resume_campaign(progression, path)
	journal = view.find_child("CampaignMentorBriefing", true, false) as Label
	_expect(campaign.load_checkpoint() == home and journal.text.contains("Round trip verified at The Veilcourt"), "The first surveyed round trip survives resume")
	_expect(not _button(view, "CampaignColliderCalibration").is_visible_in_tree() and not campaign.use_collider_calibration(Calibration.BEGIN).get("ok", true), "One verified return is insufficient to begin calibration")
	view.free()
	_test_veilcourt_petition(progression, campaign, path)
	_test_collider_circuit(progression, campaign, path, survey_walk, beacon_walk)

func _test_collider_circuit(progression: ProgressionView, campaign: Campaign, path: String, survey_walk: Array, beacon_walk: Array) -> void:
	var first_home := campaign.load_checkpoint()
	var docket: Dictionary = first_home["convergence_review"]
	var home_cell: Dictionary = first_home["travel"]["cell"]
	var view := _resume_campaign(progression, path)
	for arrival_id in [Waybill.ARRIVAL_ID, Procession.ARRIVAL_ID]:
		_expect(not campaign.select_collider_route(arrival_id).get("ok", true), "Route selection is only available at the outbound pad")
		_walk_campaign_tiles(view, [Vector2i(1, 2), Anchorhouse.TEST_PAD])
		var options := view.find_child("CampaignColliderExpeditionRoute", true, false) as OptionButton
		_expect(options.is_visible_in_tree() and options.item_count == 3, "A verified first trip unlocks all three approved routes at the pad")
		_expect(not campaign.select_collider_route("unknown_arrival").get("ok", true), "The pad rejects an arrival outside the approved circuit")
		var next_index := _collider_route_index(options, arrival_id)
		var before_pick := FileAccess.get_file_as_string(path)
		var visits_before: Dictionary = campaign.load_checkpoint()["collider_expedition"]["visits"]
		var selected_index := options.selected
		_expect(DirAccess.make_dir_absolute(path + ".tmp") == OK, "The test can interrupt a route selection")
		options.item_selected.emit(next_index)
		_expect(options.selected == selected_index and FileAccess.get_file_as_string(path) == before_pick, "A failed route write preserves the checkpoint and displayed selection")
		_expect(DirAccess.remove_absolute(path + ".tmp") == OK, "Route selection can be retried")
		options.item_selected.emit(next_index)
		var selected := campaign.load_checkpoint()
		_expect(Campaign.collider_arrival_id(selected) == arrival_id and selected["convergence_review"] == docket and selected["collider_expedition"]["visits"] == visits_before, "Selecting a destination preserves the filed first itinerary")
		_expect(campaign.use_collider_expedition(Expedition.DEPART, true, Petition.ARRIVAL_ID).get("errors", []).has("collider_departure_route_changed"), "A departure confirmed for another destination is rejected")
		view.free()

		view = _resume_campaign(progression, path)
		options = view.find_child("CampaignColliderExpeditionRoute", true, false) as OptionButton
		var action := _button(view, "CampaignColliderExpedition")
		var site := campaign.collider_destination_map(selected)
		_expect(campaign.load_checkpoint() == selected and options.get_item_metadata(options.selected) == arrival_id and action.text == "Depart for %s" % site["display_name"], "The selected route and its departure action survive resume")
		action.pressed.emit()
		var warning := view.find_child("CampaignColliderDepartureWarning", true, false) as ConfirmationDialog
		_expect(warning.dialog_text.replace("\n", " ").contains(site["display_name"]), "The warning names the newly selected arrival")
		warning.get_ok_button().pressed.emit()
		var arrived := campaign.load_checkpoint()
		var spawn: Dictionary = site["spawn_anchors"][Expedition.ARRIVAL_ANCHOR]
		_expect(arrived["zone"] == Expedition.ZONE and arrived["travel"]["cell"] == {"x": int(spawn["x"]), "y": int(spawn["y"])} and arrived["collider_expedition"]["visits"][arrival_id] == Expedition.ARRIVED, "Departure records the visit at the selected arrival's packaged spawn")
		_expect(not campaign.select_collider_route(Petition.ARRIVAL_ID).get("ok", true) and arrived["veilcourt_petition"] == first_home["veilcourt_petition"], "The active leg locks the route and preserves the filed Veilcourt petition")
		if arrival_id == Waybill.ARRIVAL_ID:
			view = _test_stonebriar_waybill(progression, campaign, path, view)
			_walk_campaign_tiles(view, survey_walk)
			_button(view, "CampaignColliderExpedition").pressed.emit()
			_walk_campaign_tiles(view, beacon_walk)
		else:
			view = _test_asterion_procession(progression, campaign, path, view)
			_walk_campaign_tiles(view, [Vector2i(0, 3), Vector2i(0, 4)])
		_button(view, "CampaignColliderExpedition").pressed.emit()
		var returned := campaign.load_checkpoint()
		_expect(returned["zone"] == Anchorhouse.ZONE and returned["travel"]["cell"] == home_cell and returned["collider_expedition"]["visits"][arrival_id] == Expedition.VERIFIED, "The leg verifies on return and a later early return preserves that verification")

	var circuit := campaign.load_checkpoint()
	view.free()
	view = _resume_campaign(progression, path)
	var journal := view.find_child("CampaignMentorBriefing", true, false) as Label
	_expect(campaign.load_checkpoint() == circuit and journal.text.contains("3 of 3 approved arrivals verified"), "All three verified round trips survive resume")
	_expect(circuit["stonebriar_waybill"]["reported"] and circuit["asterion_procession"]["reported"] and circuit["veilcourt_petition"]["stage"] == Petition.FILED, "All three quest outcomes coexist on one checkpoint")
	var total_xp: int = first_home["progression"]["xp_per_member"] + Waybill.REPORT_XP + Procession.REPORT_XP
	_expect(circuit["progression"]["xp_per_member"] == total_xp and not circuit["official_rewards_allowed"], "The same save retains each one-time quest reward")
	_walk_campaign_tiles(view, [Vector2i(1, 2), Anchorhouse.TEST_PAD])
	var routes := view.find_child("CampaignColliderExpeditionRoute", true, false) as OptionButton
	routes.item_selected.emit(_collider_route_index(routes, Petition.ARRIVAL_ID))
	var revisiting := campaign.load_checkpoint()
	_expect(Campaign.collider_arrival_id(revisiting) == Petition.ARRIVAL_ID and revisiting["collider_expedition"]["visits"] == circuit["collider_expedition"]["visits"], "Selecting the first arrival again preserves all three records")
	view.free()
	_test_collider_calibration(progression, campaign, path)

func _test_collider_calibration(progression: ProgressionView, campaign: Campaign, path: String) -> void:
	var legacy: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(path))
	legacy.erase("collider_calibration")
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(legacy))
	var previous := campaign.load_checkpoint()
	_expect(previous["collider_calibration"] == Calibration.INITIAL_PROGRESS and Campaign.collider_calibration_ready(previous), "An older completed circuit can start calibration without losing its round trips")
	var previous_xp: int = previous["progression"]["xp_per_member"]
	var view := _resume_campaign(progression, path)
	_expect(not campaign.use_collider_calibration(Calibration.BEGIN).get("ok", true), "The outbound pad cannot brief the calibration")
	_walk_campaign_tiles(view, [Vector2i(1, 2), Anchorhouse.HOME_ANCHOR])
	var action := _button(view, "CampaignColliderCalibration")
	_expect(action.is_visible_in_tree() and action.text == "Begin the Return Chord calibration", "The home anchor offers calibration after the circuit")
	action.pressed.emit()
	_walk_campaign_tiles(view, [Vector2i(1, 2), Anchorhouse.TEST_PAD])
	var before_transfer := FileAccess.get_file_as_string(path)
	_expect(action.is_visible_in_tree() and action.text == "Transfer to the calibration relays", "The test pad offers the short trip to the far relays")
	_expect(DirAccess.make_dir_absolute(path + ".tmp") == OK, "The test can interrupt transfer to the relays")
	action.pressed.emit()
	_expect(FileAccess.get_file_as_string(path) == before_transfer and action.is_visible_in_tree(), "A failed transfer preserves the briefing and keeps the party at the pad")
	_expect(DirAccess.remove_absolute(path + ".tmp") == OK, "The relay transfer can be retried")
	action.pressed.emit()
	var tuning := campaign.load_checkpoint()
	_expect(tuning["zone"] == Anchorhouse.ZONE and tuning["collider_calibration"]["stage"] == Calibration.TUNING and tuning["travel"]["cell"] == {"x": Anchorhouse.CRADLE.x, "y": Anchorhouse.CRADLE.y}, "The party reaches the far cradle without opening another expedition")
	_walk_campaign_tiles(view, [Calibration.ASTERION_RELAY])
	var offsets := view.find_child("CampaignColliderCalibrationOffset", true, false) as OptionButton
	_expect(offsets.is_visible_in_tree() and action.text == "Set relay timing" and _button(view, "CampaignTile4_1").tooltip_text.contains("Asterion calibration relay"), "A marked relay exposes its correction selector")
	_expect(campaign.use_collider_calibration(Calibration.TUNE, 2).get("errors", []).has("collider_calibration_offset_invalid"), "The relay refuses a correction outside the instrument range")
	offsets.select(Calibration.OFFSETS.find(0))
	action.pressed.emit()
	_walk_campaign_tiles(view, [Anchorhouse.CRADLE])
	_expect(action.text == "Recall to the home anchor", "The cradle can recall the party during tuning")
	action.pressed.emit()
	var recalled := campaign.load_checkpoint()
	_expect(recalled["collider_calibration"] == {"stage": Calibration.BRIEFED, "offsets": {Procession.ARRIVAL_ID: 0}} and recalled["travel"]["cell"] == {"x": Anchorhouse.HOME_ANCHOR.x, "y": Anchorhouse.HOME_ANCHOR.y}, "Recall preserves the entered setting and returns the party safely")
	_walk_campaign_tiles(view, [Vector2i(1, 2), Anchorhouse.TEST_PAD])
	action.pressed.emit()
	_walk_campaign_tiles(view, [Calibration.STONEBRIAR_RELAY])
	offsets.select(Calibration.OFFSETS.find(0))
	action.pressed.emit()
	_walk_campaign_tiles(view, [Calibration.VEILCOURT_RELAY, Anchorhouse.STAMPING_PLATE])
	_expect(not action.is_visible_in_tree() and not campaign.use_collider_calibration(Calibration.TEST).get("ok", true), "The stamping plate requires an explicit setting on all three relays")
	_walk_campaign_tiles(view, [Calibration.VEILCOURT_RELAY])
	offsets.select(Calibration.OFFSETS.find(-1))
	action.pressed.emit()
	_walk_campaign_tiles(view, [Anchorhouse.STAMPING_PLATE])
	var before_mismatch := FileAccess.get_file_as_string(path)
	var drifting := campaign.load_checkpoint()
	var journal := view.find_child("CampaignMentorBriefing", true, false) as Label
	var feedback := view.find_child("CampaignFeedback", true, false) as Label
	_expect(action.is_visible_in_tree() and journal.text.contains("Asterion: 2 beats") and journal.text.contains("Veilcourt: 3 beats"), "The test bench displays each corrected signal before the run")
	action.pressed.emit()
	_expect(FileAccess.get_file_as_string(path) == before_mismatch and feedback.text.contains("pulses arrived apart") and campaign.load_checkpoint() == drifting and drifting["progression"]["xp_per_member"] == previous_xp, "A mismatched echo explains the failure and preserves the readings and XP")
	view.free()

	var invalid: Dictionary = JSON.parse_string(before_mismatch)
	invalid["travel"]["cell"] = {"x": Anchorhouse.HOME_ANCHOR.x, "y": Anchorhouse.HOME_ANCHOR.y}
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(invalid))
	_expect(campaign.load_checkpoint().get("errors", []).has("collider_calibration_checkpoint_invalid"), "An active relay test cannot resume on the home side")
	invalid = JSON.parse_string(before_mismatch)
	invalid["collider_expedition"]["visits"][Procession.ARRIVAL_ID] = Expedition.ARRIVED
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(invalid))
	_expect(campaign.load_checkpoint().get("errors", []).has("collider_calibration_checkpoint_invalid"), "A saved calibration requires all three verified round trips")
	invalid = JSON.parse_string(before_mismatch)
	invalid["collider_calibration"]["stage"] = Calibration.CALIBRATED
	invalid["travel"]["cell"] = recalled["travel"]["cell"]
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(invalid))
	_expect(campaign.load_checkpoint().get("errors", []).has("collider_calibration_checkpoint_invalid"), "A mismatched return trace cannot load as a completed calibration")
	FileAccess.open(path, FileAccess.WRITE).store_string(before_mismatch)

	view = _resume_campaign(progression, path)
	action = _button(view, "CampaignColliderCalibration")
	offsets = view.find_child("CampaignColliderCalibrationOffset", true, false) as OptionButton
	_expect(campaign.load_checkpoint() == drifting and action.is_visible_in_tree(), "Unfinished tuning resumes at the far stamping plate")
	_walk_campaign_tiles(view, [Calibration.VEILCOURT_RELAY, Calibration.ASTERION_RELAY])
	_expect(offsets.selected == Calibration.OFFSETS.find(0), "Resuming preserves the saved relay correction")
	offsets.select(Calibration.OFFSETS.find(1))
	action.pressed.emit()
	_walk_campaign_tiles(view, [Calibration.VEILCOURT_RELAY, Anchorhouse.STAMPING_PLATE])
	action.pressed.emit()
	var verified := campaign.load_checkpoint()
	_expect(verified["collider_calibration"]["stage"] == Calibration.VERIFIED and verified["travel"]["cell"] == recalled["travel"]["cell"] and verified["progression"]["xp_per_member"] == previous_xp, "Aligned relays send the party home with a verified trace before filing")
	view.free()

	view = _resume_campaign(progression, path)
	action = _button(view, "CampaignColliderCalibration")
	_expect(campaign.load_checkpoint() == verified and action.text == "File the trace and calibrate the Collider", "A verified test resumes with the filing action")
	var before_file := FileAccess.get_file_as_string(path)
	_expect(DirAccess.make_dir_absolute(path + ".tmp") == OK, "The test can interrupt calibration filing")
	action.pressed.emit()
	_expect(FileAccess.get_file_as_string(path) == before_file and campaign.load_checkpoint()["progression"]["xp_per_member"] == previous_xp and action.is_visible_in_tree(), "Interrupted filing preserves the trace without awarding XP")
	_expect(DirAccess.remove_absolute(path + ".tmp") == OK, "Filing can be retried")
	action.pressed.emit()
	var calibrated := campaign.load_checkpoint()
	_expect(calibrated["collider_calibration"]["stage"] == Calibration.CALIBRATED and calibrated["progression"]["xp_per_member"] == previous_xp + Calibration.REPORT_XP and not calibrated["official_rewards_allowed"], "Filing calibrates the Collider and awards one local reward")
	_expect(calibrated["collider_expedition"] == previous["collider_expedition"] and calibrated["convergence_review"] == previous["convergence_review"], "Calibration retains the verified routes and the filed Convergence review")
	_expect(not campaign.use_collider_calibration(Calibration.FILE).get("ok", true), "Filing cannot award XP twice")
	view.free()

	view = _resume_campaign(progression, path)
	journal = view.find_child("CampaignMentorBriefing", true, false) as Label
	_expect(campaign.load_checkpoint() == calibrated and journal.text.contains("Collider calibrated"), "The calibrated state and reward survive resume")
	view.free()
	_test_aurelion_route(progression, campaign, path)
func _test_aurelion_route(progression: ProgressionView, campaign: Campaign, path: String) -> void:
	_expect(CampaignXp.xp_required_for_level(20) == 40000 and CampaignXp.level_for_total_xp(52499) == 29 and CampaignXp.level_for_total_xp(52500) == 30, "The campaign extends the former curve to a reachable level thirty")
	var legacy: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(path))
	legacy.erase("aurelion_beacon")
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(legacy))
	var qualified := campaign.load_checkpoint()
	_expect(qualified["aurelion_beacon"] == Aurelion.UNSTARTED and Campaign.ekur_act_iv_ready(qualified) and qualified["progression"]["level"] == Expedition.ACT_IV_LEVEL, "An older completed calibration derives Act IV eligibility from earned progression")
	var xp: int = qualified["progression"]["xp_per_member"]
	var unfiled := qualified.duplicate(true)
	unfiled["collider_calibration"]["stage"] = Calibration.VERIFIED
	_expect(not Campaign.ekur_act_iv_ready(unfiled), "Earned level thirty still requires a filed calibration")

	var underleveled := legacy.duplicate(true)
	underleveled["asterion_procession"]["reported"] = false
	underleveled["progression"] = {"level": Expedition.ACT_IV_LEVEL, "xp_per_member": xp}
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(underleveled))
	var early := campaign.load_checkpoint()
	var view := _resume_campaign(progression, path)
	_walk_campaign_tiles(view, [Vector2i(1, 2), Anchorhouse.TEST_PAD])
	_expect(early["collider_calibration"]["stage"] == Calibration.CALIBRATED and early["progression"]["level"] < Expedition.ACT_IV_LEVEL, "An older save derives its earned level from quest XP")
	for id in [Aurelion.ARRIVAL_ID, Varrak.ARRIVAL_ID, Calitha.ARRIVAL_ID]:
		_expect(not campaign.select_collider_route(id).get("ok", true), "Selecting %s before earned level thirty is blocked" % id)
	view.free()
	var forged_selection := legacy.duplicate(true)
	forged_selection.erase("collider_calibration")
	forged_selection["collider_expedition"]["selected_arrival_id"] = Aurelion.ARRIVAL_ID
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(forged_selection))
	_expect(campaign.load_checkpoint().get("errors", []).has("aurelion_checkpoint_invalid"), "An Aurelion selection is invalid without a filed calibration")
	forged_selection["collider_expedition"]["selected_arrival_id"] = Varrak.ARRIVAL_ID
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(forged_selection))
	_expect(campaign.load_checkpoint().get("errors", []).has("varrak_checkpoint_invalid"), "A Varrak selection also needs filed calibration")
	forged_selection["collider_expedition"]["selected_arrival_id"] = Calitha.ARRIVAL_ID
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(forged_selection))
	_expect(campaign.load_checkpoint().get("errors", []).has("calitha_checkpoint_invalid"), "A Calitha selection also needs filed calibration")
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(legacy))

	view = _resume_campaign(progression, path)
	_walk_campaign_tiles(view, [Vector2i(1, 2), Anchorhouse.TEST_PAD])
	var options := view.find_child("CampaignColliderExpeditionRoute", true, false) as OptionButton
	_expect(options.is_visible_in_tree() and options.item_count == 6, "The calibrated level-thirty party sees three calibrated destinations alongside the circuit routes")
	var index := _collider_route_index(options, Aurelion.ARRIVAL_ID)
	options.item_selected.emit(index)
	var selected := campaign.load_checkpoint()
	_expect(Campaign.collider_arrival_id(selected) == Aurelion.ARRIVAL_ID and selected["convergence_review"] == qualified["convergence_review"], "Selecting Aurelion preserves the Act III docket")
	view.free()

	view = _resume_campaign(progression, path)
	var departure := _button(view, "CampaignColliderExpedition")
	departure.pressed.emit()
	var warning := view.find_child("CampaignColliderDepartureWarning", true, false) as ConfirmationDialog
	_expect(warning.dialog_text.replace("\n", " ").contains("Aurelion Gate") and warning.dialog_text.replace("\n", " ").contains("light bridge"), "The calibrated departure names the destination and bridge condition")
	warning.get_ok_button().pressed.emit()
	var arrived := campaign.load_checkpoint()
	var heading := view.find_child("CampaignHeading", true, false) as Label
	_expect(Campaign.at_aurelion_gate(arrived) and heading.text == "Aurelion Gate" and arrived["travel"]["cell"] == {"x": 0, "y": 2}, "The selected route resumes and lands at the packaged Aurelion arrival")
	_expect(arrived["origin"] == qualified["origin"] and arrived["hero"] == qualified["hero"] and arrived["companion"] == qualified["companion"], "The calibrated route preserves the original party")
	_expect(campaign.collider_expedition_action(arrived, Vector2i(0, 4)) == Expedition.RETURN, "The Aurelion return beacon is available before the quest")

	_walk_campaign_tiles(view, [Aurelion.KEEPER])
	var quest := _button(view, "CampaignAurelionReturningLight")
	_expect(quest.is_visible_in_tree() and quest.text == "Accept The Returning Light", "The Threshold Keeper commissions the beacon repair")
	quest.pressed.emit()
	_walk_campaign_tiles(view, [Vector2i(1, 3), Vector2i(2, 3), Vector2i(3, 3)])
	_expect(_button(view, "CampaignTile4_3").disabled and campaign.move_to(Aurelion.LIGHT_BRIDGE).get("errors", []).has("aurelion_light_bridge_dark"), "A dark bridge keeps the party off the survey terrace")
	var dark_save := FileAccess.get_file_as_string(path)
	var invalid: Dictionary = JSON.parse_string(dark_save)
	invalid["travel"]["cell"] = {"x": 5, "y": 3}
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(invalid))
	_expect(campaign.load_checkpoint().get("errors", []).has("aurelion_checkpoint_invalid"), "A checkpoint cannot bypass the dark bridge")
	FileAccess.open(path, FileAccess.WRITE).store_string(dark_save)
	_walk_campaign_tiles(view, [Vector2i(3, 2), Aurelion.LENS_CRADLE])
	_expect(quest.is_visible_in_tree() and quest.text == "Charge the wayfinding prism", "The lens cradle can charge the prism for the crossing")
	quest.pressed.emit()
	var charged := campaign.load_checkpoint()
	_expect(charged["aurelion_beacon"] == Aurelion.LENS_READY and charged["progression"]["xp_per_member"] == xp, "Charging the prism opens the bridge before any reward")
	view.free()

	view = _resume_campaign(progression, path)
	quest = _button(view, "CampaignAurelionReturningLight")
	_expect(campaign.load_checkpoint() == charged, "The prism and away position survive resume")
	_walk_campaign_tiles(view, [Vector2i(3, 2), Vector2i(3, 3), Aurelion.LIGHT_BRIDGE, Vector2i(5, 3), Vector2i(5, 2)])
	departure = _button(view, "CampaignColliderExpedition")
	_expect(quest.is_visible_in_tree() and not departure.is_visible_in_tree() and not campaign.use_collider_expedition(Expedition.SURVEY).get("ok", true), "The landing survey waits for a working beacon")
	quest.pressed.emit()
	var lit := campaign.load_checkpoint()
	_expect(lit["aurelion_beacon"] == Aurelion.LIT and departure.is_visible_in_tree() and departure.text == "Record the arrival survey", "Relighting the lantern opens the terrace survey")
	departure.pressed.emit()
	_walk_campaign_tiles(view, [Vector2i(5, 3), Aurelion.LIGHT_BRIDGE, Vector2i(3, 3), Vector2i(2, 3), Vector2i(1, 3), Vector2i(0, 3), Vector2i(0, 4)])
	departure.pressed.emit()
	var returned := campaign.load_checkpoint()
	_expect(returned["zone"] == Anchorhouse.ZONE and returned["collider_expedition"]["visits"][Aurelion.ARRIVAL_ID] == Expedition.VERIFIED and not returned["collider_expedition"]["active"], "The Aurelion survey returns safely and is recorded on its own route")
	_expect(quest.is_visible_in_tree() and returned["progression"]["xp_per_member"] == xp, "The home anchor offers filing after the verified return")
	var before_file := FileAccess.get_file_as_string(path)
	_expect(DirAccess.make_dir_absolute(path + ".tmp") == OK, "The test can interrupt Aurelion filing")
	quest.pressed.emit()
	_expect(FileAccess.get_file_as_string(path) == before_file and quest.is_visible_in_tree(), "An interrupted filing preserves the trace and keeps the XP pending")
	_expect(DirAccess.remove_absolute(path + ".tmp") == OK, "Aurelion filing can be retried")
	quest.pressed.emit()
	var filed := campaign.load_checkpoint()
	_expect(filed["convergence_review"] == qualified["convergence_review"] and filed["collider_calibration"] == qualified["collider_calibration"], "Aurelion keeps the filed itinerary and Return Chord trace intact")
	_expect(filed["aurelion_beacon"] == Aurelion.FILED and filed["progression"]["xp_per_member"] == xp + Aurelion.REPORT_XP, "Filing grants the local XP once")
	_expect(filed["progression"]["level"] > Expedition.ACT_IV_LEVEL and not filed["official_rewards_allowed"] and not campaign.use_aurelion_action(Aurelion.FILE).get("ok", true), "The route advances local progression without a repeat turn-in")
	view.free()

	view = _resume_campaign(progression, path)
	var journal := view.find_child("CampaignMentorBriefing", true, false) as Label
	_expect(campaign.load_checkpoint() == filed and journal.text.contains("bridge stays lit"), "The completed route, bridge outcome and reward survive resume")
	view.free()
	_test_varrak_route(progression, campaign, path)

func _test_varrak_route(progression: ProgressionView, campaign: Campaign, path: String) -> void:
	var legacy: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(path))
	legacy.erase("varrak_furnace_watch")
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(legacy))
	var previous := campaign.load_checkpoint()
	_expect(previous["varrak_furnace_watch"] == Varrak.INITIAL_PROGRESS and previous["aurelion_beacon"] == Aurelion.FILED, "An older Act IV save initializes Varrak and preserves Aurelion")
	var xp: int = previous["progression"]["xp_per_member"]

	var view := _resume_campaign(progression, path)
	_walk_campaign_tiles(view, [Vector2i(1, 2), Anchorhouse.TEST_PAD])
	var options := view.find_child("CampaignColliderExpeditionRoute", true, false) as OptionButton
	options.item_selected.emit(_collider_route_index(options, Varrak.ARRIVAL_ID))
	var selected := campaign.load_checkpoint()
	_expect(Campaign.collider_arrival_id(selected) == Varrak.ARRIVAL_ID and selected["convergence_review"] == previous["convergence_review"], "Varrak can be selected without rewriting the filed docket")
	view.free()

	view = _resume_campaign(progression, path)
	var departure := _button(view, "CampaignColliderExpedition")
	departure.pressed.emit()
	var warning := view.find_child("CampaignColliderDepartureWarning", true, false) as ConfirmationDialog
	_expect(warning.dialog_text.replace("\n", " ").contains("Varrak Crucible") and warning.dialog_text.replace("\n", " ").contains("quench"), "The confirmed arrival warns about the hot grates")
	warning.get_ok_button().pressed.emit()
	var arrived := campaign.load_checkpoint()
	var heading := view.find_child("CampaignHeading", true, false) as Label
	_expect(Campaign.at_varrak_crucible(arrived) and heading.text == "Varrak Crucible" and arrived["travel"]["cell"] == {"x": 0, "y": 2}, "The selected route resumes at the packaged Varrak arrival")
	_expect(arrived["origin"] == previous["origin"] and arrived["hero"] == previous["hero"] and arrived["companion"] == previous["companion"], "The expedition preserves the existing party")
	_expect(campaign.collider_expedition_action(arrived, Vector2i(0, 4)) == Expedition.RETURN, "The return beacon can recall the party before the furnace is stabilized")

	_walk_campaign_tiles(view, [Varrak.FOREMAN])
	var quest := _button(view, "CampaignVarrakFurnaceWatch")
	_expect(quest.is_visible_in_tree() and quest.text == "Accept The Furnace Watch", "The foreman offers the furnace crossing quest")
	quest.pressed.emit()
	_walk_campaign_tiles(view, [Vector2i(1, 3), Varrak.QUENCH_VENT])
	var near_grate := _button(view, "CampaignTile3_3")
	_expect(near_grate.disabled and campaign.move_to(Varrak.NEAR_GRATE).get("errors", []).has("varrak_grates_hot"), "The grates stay closed until the vent is open")
	_expect(quest.is_visible_in_tree() and quest.text == "Open the quench vent", "The near vent is reachable")
	quest.pressed.emit()
	var vented := campaign.load_checkpoint()
	_expect(vented["varrak_furnace_watch"]["moves_left"] == Varrak.QUENCH_MOVES and not near_grate.disabled, "Venting opens a two-step crossing")
	_walk_campaign_tiles(view, [Vector2i(1, 3), Varrak.QUENCH_VENT])
	_expect(campaign.load_checkpoint()["varrak_furnace_watch"]["moves_left"] == 0 and near_grate.disabled, "A detour spends the cooling window and leaves the vent reachable")
	quest.pressed.emit()
	var before_step := FileAccess.get_file_as_string(path)
	_expect(DirAccess.make_dir_absolute(path + ".tmp") == OK, "The test can interrupt a step onto the grate")
	near_grate.pressed.emit()
	_expect(FileAccess.get_file_as_string(path) == before_step and not near_grate.disabled, "A failed step saves neither movement nor spent cooling")
	_expect(DirAccess.remove_absolute(path + ".tmp") == OK, "The cooled step can be retried")
	_walk_campaign_tiles(view, [Varrak.NEAR_GRATE])
	var halfway := campaign.load_checkpoint()
	_expect(halfway["varrak_furnace_watch"]["moves_left"] == 1, "The first grate consumes exactly one cooled step")
	view.free()

	var halfway_save := FileAccess.get_file_as_string(path)
	var invalid: Dictionary = JSON.parse_string(halfway_save)
	invalid["varrak_furnace_watch"]["moves_left"] = Varrak.QUENCH_MOVES
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(invalid))
	_expect(campaign.load_checkpoint().get("errors", []).has("varrak_checkpoint_invalid"), "A resume point on the first grate cannot retain the full vent window")
	FileAccess.open(path, FileAccess.WRITE).store_string(halfway_save)
	view = _resume_campaign(progression, path)
	quest = _button(view, "CampaignVarrakFurnaceWatch")
	departure = _button(view, "CampaignColliderExpedition")
	var journal := view.find_child("CampaignMentorBriefing", true, false) as Label
	_expect(campaign.load_checkpoint() == halfway and journal.text.contains("Cooling steps left: 1"), "A mid-crossing resume preserves the cooling window")
	_walk_campaign_tiles(view, [Varrak.FAR_GRATE, Varrak.BYPASS_DAMPER, Vector2i(5, 2)])
	_expect(not departure.is_visible_in_tree() and not campaign.use_collider_expedition(Expedition.SURVEY).get("ok", true), "A spent vent cycle leaves a path to shelter but the survey still needs the bypass")
	_walk_campaign_tiles(view, [Varrak.BYPASS_DAMPER])
	_expect(quest.is_visible_in_tree() and quest.text == "Secure the bypass damper", "The far damper can keep the crossing cool")
	quest.pressed.emit()
	var secured := campaign.load_checkpoint()
	_expect(secured["varrak_furnace_watch"] == {"stage": Varrak.STABILIZED, "moves_left": 0} and secured["progression"]["xp_per_member"] == xp, "Securing the bypass holds the crossing open before any reward")
	_walk_campaign_tiles(view, [Vector2i(5, 2)])
	_expect(departure.is_visible_in_tree() and departure.text == "Record the arrival survey", "The bypass makes the calibrated survey available")
	departure.pressed.emit()
	_walk_campaign_tiles(view, [Varrak.BYPASS_DAMPER, Varrak.FAR_GRATE, Varrak.NEAR_GRATE, Varrak.QUENCH_VENT, Vector2i(1, 3), Vector2i(0, 3), Vector2i(0, 4)])
	departure.pressed.emit()
	var returned := campaign.load_checkpoint()
	_expect(returned["zone"] == Anchorhouse.ZONE and returned["collider_expedition"]["visits"][Varrak.ARRIVAL_ID] == Expedition.VERIFIED and returned["collider_expedition"]["visits"][Aurelion.ARRIVAL_ID] == Expedition.VERIFIED, "The Varrak return records its own survey alongside Aurelion")
	_expect(quest.is_visible_in_tree() and returned["progression"]["xp_per_member"] == xp, "Only a verified return opens filing at the home anchor")
	_expect(returned["collider_calibration"] == previous["collider_calibration"] and returned["convergence_review"] == previous["convergence_review"], "Varrak keeps calibration and the filed first itinerary intact")
	var before_file := FileAccess.get_file_as_string(path)
	_expect(DirAccess.make_dir_absolute(path + ".tmp") == OK, "The test can interrupt filing the Varrak trace")
	quest.pressed.emit()
	_expect(FileAccess.get_file_as_string(path) == before_file and quest.is_visible_in_tree(), "An interrupted filing leaves the verified trace and earned rewards pending")
	_expect(DirAccess.remove_absolute(path + ".tmp") == OK, "Varrak filing can be retried")
	quest.pressed.emit()
	var filed := campaign.load_checkpoint()
	_expect(filed["varrak_furnace_watch"]["stage"] == Varrak.FILED and filed["progression"]["xp_per_member"] == xp + Varrak.REPORT_XP, "Filing awards the Varrak XP once")
	_expect(not filed["official_rewards_allowed"] and not campaign.use_varrak_action(Varrak.FILE).get("ok", true), "The trace cannot be filed twice and its rewards stay local")
	view.free()

	view = _resume_campaign(progression, path)
	journal = view.find_child("CampaignMentorBriefing", true, false) as Label
	_expect(campaign.load_checkpoint() == filed and journal.text.contains("Crews can cross") and filed["aurelion_beacon"] == Aurelion.FILED, "The durable bypass, Varrak reward, and previous Aurelion outcome survive resume")
	view.free()
	_test_calitha_route(progression, campaign, path)

func _test_calitha_route(progression: ProgressionView, campaign: Campaign, path: String) -> void:
	var legacy: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(path))
	legacy.erase("calitha_quiet_signal")
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(legacy))
	var previous := campaign.load_checkpoint()
	_expect(previous["calitha_quiet_signal"] == Calitha.INITIAL_PROGRESS and previous["varrak_furnace_watch"]["stage"] == Varrak.FILED and previous["aurelion_beacon"] == Aurelion.FILED, "Older Act IV saves initialize Calitha while retaining both earlier routes")
	var xp: int = previous["progression"]["xp_per_member"]

	var view := _resume_campaign(progression, path)
	_walk_campaign_tiles(view, [Vector2i(1, 2), Anchorhouse.TEST_PAD])
	var options := view.find_child("CampaignColliderExpeditionRoute", true, false) as OptionButton
	options.item_selected.emit(_collider_route_index(options, Calitha.ARRIVAL_ID))
	var selected := campaign.load_checkpoint()
	_expect(Campaign.collider_arrival_id(selected) == Calitha.ARRIVAL_ID and selected["convergence_review"] == previous["convergence_review"], "Selecting Calitha preserves the filed Convergence docket")
	view.free()

	view = _resume_campaign(progression, path)
	var departure := _button(view, "CampaignColliderExpedition")
	departure.pressed.emit()
	var warning := view.find_child("CampaignColliderDepartureWarning", true, false) as ConfirmationDialog
	_expect(warning.dialog_text.replace("\n", " ").contains("Calitha Light Station") and warning.dialog_text.replace("\n", " ").contains("infirmary reserve"), "The Calitha departure identifies the station outage")
	warning.get_ok_button().pressed.emit()
	var arrived := campaign.load_checkpoint()
	var heading := view.find_child("CampaignHeading", true, false) as Label
	_expect(Campaign.at_calitha_station(arrived) and heading.text == "Calitha Light Station" and arrived["travel"]["cell"] == {"x": 0, "y": 2}, "The saved route lands at the packaged Calitha arrival")
	_expect(arrived["origin"] == previous["origin"] and arrived["hero"] == previous["hero"] and arrived["companion"] == previous["companion"], "The route preserves the originating party")
	_expect(campaign.collider_expedition_action(arrived, Vector2i(0, 4)) == Expedition.RETURN, "Early return remains available during the outage")

	_walk_campaign_tiles(view, [Calitha.TECHNICIAN])
	var quest := _button(view, "CampaignCalithaQuietSignal")
	_expect(quest.is_visible_in_tree() and quest.text == "Accept The Quiet Signal", "The station technician offers the restoration quest")
	quest.pressed.emit()
	_walk_campaign_tiles(view, [Vector2i(1, 3), Calitha.CONSOLE])
	var alternate := _button(view, "CampaignCalithaAlternate")
	_expect(quest.text == "Send power to the infirmary" and alternate.is_visible_in_tree() and alternate.text == "Send power to the rangefinder", "The backup console exposes both circuits")
	_expect(_button(view, "CampaignTile3_3").disabled and campaign.move_to(Calitha.ARRAY_SHUTTER).get("errors", []).has("calitha_shutter_unpowered"), "An unpowered observation shutter blocks entry")
	var before_switch := FileAccess.get_file_as_string(path)
	_expect(DirAccess.make_dir_absolute(path + ".tmp") == OK, "The test can interrupt a backup-feed switch")
	alternate.pressed.emit()
	_expect(FileAccess.get_file_as_string(path) == before_switch and _button(view, "CampaignTile3_3").disabled and alternate.is_visible_in_tree(), "A failed power switch keeps the old routing and shutter")
	_expect(DirAccess.remove_absolute(path + ".tmp") == OK, "The power switch can be retried")
	alternate.pressed.emit()
	_expect(_button(view, "CampaignTile3_1").disabled and not _button(view, "CampaignTile3_3").disabled, "Powering the deck leaves the infirmary shutter closed")
	_walk_campaign_tiles(view, [Calitha.ARRAY_SHUTTER, Vector2i(4, 3), Vector2i(5, 3), Vector2i(5, 2)])
	_expect(not quest.is_visible_in_tree() and not departure.is_visible_in_tree() and not campaign.use_calitha_action(Calitha.ALIGN).get("ok", true), "Opening the rangefinder alone allows inspection but cannot align or survey")
	_walk_campaign_tiles(view, [Vector2i(5, 3), Vector2i(4, 3), Calitha.ARRAY_SHUTTER, Calitha.CONSOLE])
	quest.pressed.emit()
	_expect(_button(view, "CampaignTile3_3").disabled, "Rerouting to the infirmary closes the observation shutter")
	_walk_campaign_tiles(view, [Vector2i(1, 3), Vector2i(1, 2), Vector2i(1, 1), Vector2i(2, 1), Calitha.INFIRMARY_SHUTTER, Vector2i(3, 0), Calitha.RESERVE_RACK])
	_expect(quest.is_visible_in_tree() and quest.text == "Charge the infirmary reserve", "The powered ward exposes its reserve rack")

	var before_reserve := FileAccess.get_file_as_string(path)
	var invalid: Dictionary = JSON.parse_string(before_reserve)
	invalid["calitha_quiet_signal"]["feed"] = Calitha.ARRAY_FEED
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(invalid))
	_expect(campaign.load_checkpoint().get("errors", []).has("calitha_checkpoint_invalid"), "A checkpoint cannot place the party beyond an unpowered ward shutter")
	FileAccess.open(path, FileAccess.WRITE).store_string(before_reserve)
	quest.pressed.emit()
	var reserved := campaign.load_checkpoint()
	_expect(reserved["calitha_quiet_signal"] == {"stage": Calitha.WARD_RESERVED, "feed": Calitha.WARD_FEED} and reserved["progression"]["xp_per_member"] == xp, "Charging the ward reserve records the independent supply before any reward")
	view.free()

	view = _resume_campaign(progression, path)
	quest = _button(view, "CampaignCalithaQuietSignal")
	departure = _button(view, "CampaignColliderExpedition")
	_expect(campaign.load_checkpoint() == reserved, "The independent ward reserve and rack position survive resume")
	_walk_campaign_tiles(view, [Vector2i(3, 0), Calitha.INFIRMARY_SHUTTER, Vector2i(2, 1), Vector2i(1, 1), Vector2i(1, 2), Vector2i(1, 3), Calitha.CONSOLE])
	_expect(quest.is_visible_in_tree() and quest.text == "Send power to the rangefinder", "The console can reroute the main feed once the reserve is charged")
	quest.pressed.emit()
	var supplied := campaign.load_checkpoint()
	_expect(supplied["calitha_quiet_signal"] == {"stage": Calitha.WARD_RESERVED, "feed": Calitha.ARRAY_FEED} and Calitha.step_allowed(supplied["calitha_quiet_signal"], Calitha.INFIRMARY_SHUTTER), "The reserve keeps the infirmary open after the feed changes")
	_walk_campaign_tiles(view, [Calitha.ARRAY_SHUTTER, Vector2i(4, 3), Vector2i(5, 3), Vector2i(5, 2)])
	_expect(quest.is_visible_in_tree() and quest.text == "Align the rangefinder" and not departure.is_visible_in_tree(), "The restored ward lets the party align the rangefinder before surveying")
	quest.pressed.emit()
	_expect(departure.is_visible_in_tree() and departure.text == "Record the arrival survey", "A stable bearing opens the Calitha survey")
	departure.pressed.emit()
	_walk_campaign_tiles(view, [Vector2i(5, 3), Vector2i(4, 3), Calitha.ARRAY_SHUTTER, Calitha.CONSOLE, Vector2i(1, 3), Vector2i(0, 3), Vector2i(0, 4)])
	departure.pressed.emit()
	var returned := campaign.load_checkpoint()
	var visits: Dictionary = returned["collider_expedition"]["visits"]
	_expect(returned["zone"] == Anchorhouse.ZONE and visits[Calitha.ARRIVAL_ID] == Expedition.VERIFIED and visits[Aurelion.ARRIVAL_ID] == Expedition.VERIFIED and visits[Varrak.ARRIVAL_ID] == Expedition.VERIFIED, "Calitha records a verified return without displacing earlier surveys")
	_expect(quest.is_visible_in_tree() and returned["progression"]["xp_per_member"] == xp, "The home anchor offers filing after the verified return")
	var before_file := FileAccess.get_file_as_string(path)
	invalid = JSON.parse_string(before_file)
	invalid["calitha_quiet_signal"]["stage"] = Calitha.FILED
	invalid["collider_expedition"]["visits"][Calitha.ARRIVAL_ID] = Expedition.ARRIVED
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(invalid))
	_expect(campaign.load_checkpoint().get("errors", []).has("calitha_checkpoint_invalid"), "A filed Calitha trace requires a verified return")
	FileAccess.open(path, FileAccess.WRITE).store_string(before_file)
	_expect(DirAccess.make_dir_absolute(path + ".tmp") == OK, "The test can interrupt Calitha filing")
	quest.pressed.emit()
	_expect(FileAccess.get_file_as_string(path) == before_file and quest.is_visible_in_tree(), "Interrupted filing keeps the verified trace and its reward pending")
	_expect(DirAccess.remove_absolute(path + ".tmp") == OK, "Calitha filing can be retried")
	quest.pressed.emit()
	var filed := campaign.load_checkpoint()
	_expect(filed["calitha_quiet_signal"]["stage"] == Calitha.FILED and filed["progression"]["xp_per_member"] == xp + Calitha.REPORT_XP, "Filing awards the local Calitha XP once")
	_expect(not filed["official_rewards_allowed"] and not campaign.use_calitha_action(Calitha.FILE).get("ok", true), "Filing completes the local trace once")
	view.free()

	view = _resume_campaign(progression, path)
	var journal := view.find_child("CampaignMentorBriefing", true, false) as Label
	_expect(campaign.load_checkpoint() == filed and journal.text.contains("The infirmary stays powered") and journal.text.contains("6 of 6 approved arrivals verified"), "Calitha resumes with its independent infirmary supply and completed trace")
	_walk_campaign_tiles(view, [Vector2i(1, 2), Anchorhouse.TEST_PAD])
	_button(view, "CampaignColliderExpedition").pressed.emit()
	warning = view.find_child("CampaignColliderDepartureWarning", true, false) as ConfirmationDialog
	warning.get_ok_button().pressed.emit()
	var revisited := campaign.load_checkpoint()
	_expect(Campaign.at_calitha_station(revisited) and Calitha.step_allowed(revisited["calitha_quiet_signal"], Calitha.INFIRMARY_SHUTTER) and Calitha.step_allowed(revisited["calitha_quiet_signal"], Calitha.ARRAY_SHUTTER), "Both station sections stay powered on a later visit")
	_walk_campaign_tiles(view, [Vector2i(0, 3), Vector2i(0, 4)])
	_button(view, "CampaignColliderExpedition").pressed.emit()
	_expect(campaign.load_checkpoint() == filed, "An early return after filing keeps the verified bearing and reward")
	view.free()
	_test_reflection_court(progression, campaign, path)

func _test_reflection_court(progression: ProgressionView, campaign: Campaign, path: String) -> void:
	var legacy: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(path))
	legacy.erase("astral_reflection_court")
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(legacy))
	var previous := campaign.load_checkpoint()
	_expect(previous["astral_reflection_court"] == Court.INITIAL_PROGRESS and Campaign.astral_route_ready(previous), "An older calibrated campaign initializes the court after the petition")
	_expect(Campaign.homeward_accord_actions(previous, Anchorhouse.HOME_ANCHOR).is_empty(), "The Accord cannot start before the reflected docket is filed")
	var no_petition := previous.duplicate(true)
	no_petition["veilcourt_petition"] = Petition.INITIAL_PROGRESS
	_expect(not Campaign.astral_route_ready(no_petition), "Calibration and level alone cannot open the court without a filed petition")
	var no_calibration := previous.duplicate(true)
	no_calibration["collider_calibration"]["stage"] = Calibration.VERIFIED
	_expect(not Campaign.astral_route_ready(no_calibration), "A filed petition and earned level thirty still require filed calibration")
	var xp: int = previous["progression"]["xp_per_member"]

	var view := _resume_campaign(progression, path)
	_walk_campaign_tiles(view, [Vector2i(1, 2), Anchorhouse.TEST_PAD])
	var routes := view.find_child("CampaignColliderExpeditionRoute", true, false) as OptionButton
	var veilcourt_index := _collider_route_index(routes, Petition.ARRIVAL_ID)
	_expect(routes.item_count == 6 and routes.get_item_text(veilcourt_index).contains("Court open"), "The calibrated court is announced on the existing Veilcourt route")
	routes.item_selected.emit(veilcourt_index)
	var departure := _button(view, "CampaignColliderExpedition")
	departure.pressed.emit()
	var warning := view.find_child("CampaignColliderDepartureWarning", true, false) as ConfirmationDialog
	_expect(warning.dialog_text.replace("\n", " ").contains("calibrated stair") and warning.dialog_text.replace("\n", " ").contains("to wake before leaving"), "The departure warning explains the layered crossing")
	warning.get_ok_button().pressed.emit()
	var arrived := campaign.load_checkpoint()
	_expect(Campaign.at_veilcourt_arrival(arrived) and arrived["hero"] == previous["hero"] and arrived["convergence_review"] == previous["convergence_review"], "The calibrated continuation uses the existing arrival and party")
	_expect(not campaign.use_astral_court_action(Court.ENTER).get("ok", true), "The arrival tile cannot skip the stair")
	_walk_campaign_tiles(view, [Petition.CLERK, Vector2i(1, 3), Vector2i(2, 3), Vector2i(3, 3), Vector2i(4, 3), Vector2i(5, 3), Vector2i(5, 2), Court.STAIR])
	var action := _button(view, "CampaignAstralCourt")
	_expect(action.is_visible_in_tree() and action.text == "Enter the Reflection Court", "The calibrated stair opens beyond the survey post")
	action.pressed.emit()
	var entered := campaign.load_checkpoint()
	var heading := view.find_child("CampaignHeading", true, false) as Label
	_expect(entered["zone"] == Court.ZONE and entered["collider_expedition"] == arrived["collider_expedition"] and heading.text == "Reflection Court", "The Court is a separate area within the active Veilcourt expedition")
	_expect(Campaign.astral_court_action(entered, Court.ASSESSOR).is_empty(), "The assessor requires both impressions")
	_walk_campaign_tiles(view, [Court.NEAR_MIRROR, Vector2i(2, 2)])
	_expect(_button(view, "CampaignTile3_2").disabled and campaign.move_to(Court.SPAN).get("errors", []).has("astral_layer_blocks_step"), "The span is absent in the waking court")
	_walk_campaign_tiles(view, [Court.COURT_SEAL])
	_expect(action.is_visible_in_tree() and action.text == "Copy the original court seal", "The original impression is visible in the waking layer")
	action.pressed.emit()
	_expect(not action.is_visible_in_tree() and not campaign.use_astral_court_action(Court.READ_ORIGINAL).get("ok", true), "The original seal is recorded once")
	_walk_campaign_tiles(view, [Vector2i(1, 1), Court.NEAR_MIRROR])
	_expect(action.is_visible_in_tree() and action.text == "Step into the reflection", "The near mirror shifts the party into the reflection")
	action.pressed.emit()
	_walk_campaign_tiles(view, [Court.ENTRY])
	_expect(not action.is_visible_in_tree() and not campaign.use_astral_court_action(Court.LEAVE).get("ok", true), "The stair only returns to The Veilcourt from the waking layer")
	_walk_campaign_tiles(view, [Court.NEAR_MIRROR, Vector2i(2, 2), Court.SPAN, Vector2i(4, 2), Court.ECHO_SEAL])
	_expect(action.is_visible_in_tree() and action.text == "Copy the echo seal", "The reflected span reaches the echo impression")
	action.pressed.emit()
	var traced := campaign.load_checkpoint()
	_expect(traced["astral_reflection_court"] == {"stage": Court.TRACING, "layer": Court.REFLECTED, "seals": Court.SEALS} and traced["progression"]["xp_per_member"] == xp, "Both impressions save in the reflected layer before any reward")
	view.free()

	var reflected_save := FileAccess.get_file_as_string(path)
	var invalid: Dictionary = JSON.parse_string(reflected_save)
	invalid["astral_reflection_court"]["layer"] = Court.WAKING
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(invalid))
	_expect(campaign.load_checkpoint().get("errors", []).has("astral_court_checkpoint_invalid"), "The echo seal position cannot resume in the waking layer")
	invalid = JSON.parse_string(reflected_save)
	invalid["astral_reflection_court"]["seals"].append(Court.ECHO_IMPRESSION)
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(invalid))
	_expect(campaign.load_checkpoint().get("errors", []).has("astral_court_checkpoint_invalid"), "A repeated imprint cannot substitute for a matched docket")
	invalid = JSON.parse_string(reflected_save)
	invalid["collider_expedition"]["selected_arrival_id"] = Calitha.ARRIVAL_ID
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(invalid))
	_expect(campaign.load_checkpoint().get("errors", []).has("astral_court_checkpoint_invalid"), "An active Reflection Court save requires the Veilcourt expedition")
	FileAccess.open(path, FileAccess.WRITE).store_string(reflected_save)
	view = _resume_campaign(progression, path)
	action = _button(view, "CampaignAstralCourt")
	var journal := view.find_child("CampaignMentorBriefing", true, false) as Label
	_expect(campaign.load_checkpoint() == traced and journal.text.begins_with("Reflection."), "The layer, both seals, and court position survive resume")
	_walk_campaign_tiles(view, [Vector2i(4, 2), Court.FAR_MIRROR])
	_expect(action.is_visible_in_tree() and action.text == "Return to the waking court", "The far mirror opens access to the assessor")
	action.pressed.emit()
	_walk_campaign_tiles(view, [Court.ASSESSOR])
	_expect(action.is_visible_in_tree() and action.text == "Reconcile the reflected docket", "Both impressions can now be filed with the assessor")
	action.pressed.emit()
	var matched := campaign.load_checkpoint()
	_expect(matched["astral_reflection_court"]["stage"] == Court.MATCHED and matched["astral_reflection_court"]["layer"] == Court.WAKING and matched["progression"]["xp_per_member"] == xp, "Reconciliation stabilizes the waking span and leaves the return reward pending")
	_walk_campaign_tiles(view, [Court.FAR_MIRROR, Vector2i(4, 2), Court.SPAN, Vector2i(2, 2), Court.NEAR_MIRROR, Court.ENTRY])
	action.pressed.emit()
	var back_at_stair := campaign.load_checkpoint()
	_expect(back_at_stair["zone"] == Expedition.ZONE and back_at_stair["travel"]["cell"] == {"x": Court.STAIR.x, "y": Court.STAIR.y} and back_at_stair["veilcourt_petition"] == previous["veilcourt_petition"], "The waking span returns to the same Veilcourt stair and preserves the original petition")
	_walk_campaign_tiles(view, [Vector2i(5, 2), Vector2i(5, 3), Vector2i(4, 3), Vector2i(3, 3), Vector2i(2, 3), Vector2i(1, 3), Vector2i(0, 3), Vector2i(0, 4)])
	departure = _button(view, "CampaignColliderExpedition")
	var before_return := FileAccess.get_file_as_string(path)
	_expect(DirAccess.make_dir_absolute(path + ".tmp") == OK, "The test can interrupt the calibrated return")
	departure.pressed.emit()
	_expect(FileAccess.get_file_as_string(path) == before_return and departure.is_visible_in_tree(), "A failed return leaves the matched docket and the return beacon available")
	_expect(DirAccess.remove_absolute(path + ".tmp") == OK, "The calibrated return can be retried")
	departure.pressed.emit()
	var returned := campaign.load_checkpoint()
	_expect(returned["zone"] == Anchorhouse.ZONE and returned["astral_reflection_court"]["stage"] == Court.RETURNED and returned["collider_expedition"]["visits"] == previous["collider_expedition"]["visits"], "The calibrated bearing returns home without overwriting earlier surveys")
	_expect(action.is_visible_in_tree() and action.text == "File the Astral return bearing", "The verified return opens filing at the home anchor")
	var before_file := FileAccess.get_file_as_string(path)
	invalid = JSON.parse_string(before_file)
	invalid["astral_reflection_court"]["stage"] = Court.MATCHED
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(invalid))
	_expect(campaign.load_checkpoint().get("errors", []).has("astral_court_checkpoint_invalid"), "A matched docket cannot appear home without its return")
	FileAccess.open(path, FileAccess.WRITE).store_string(before_file)
	_expect(DirAccess.make_dir_absolute(path + ".tmp") == OK, "The test can interrupt filing the reflected docket")
	action.pressed.emit()
	_expect(FileAccess.get_file_as_string(path) == before_file and action.is_visible_in_tree() and campaign.load_checkpoint()["progression"]["xp_per_member"] == xp, "An interrupted filing preserves the receipt and leaves XP pending")
	_expect(DirAccess.remove_absolute(path + ".tmp") == OK, "Astral filing can be retried")
	action.pressed.emit()
	var filed := campaign.load_checkpoint()
	_expect(filed["astral_reflection_court"]["stage"] == Court.FILED and filed["progression"]["xp_per_member"] == xp + Court.REPORT_XP, "Filing grants the reflected docket reward once")
	_expect(not filed["official_rewards_allowed"] and not campaign.use_astral_court_action(Court.FILE).get("ok", true), "The return bearing cannot grant official or duplicate rewards")
	view.free()

	view = _resume_campaign(progression, path)
	journal = view.find_child("CampaignMentorBriefing", true, false) as Label
	_expect(campaign.load_checkpoint() == filed and journal.text.contains("The hearing can proceed"), "The reconciled docket, return and one-time reward survive resume")
	view.free()
	_test_homeward_accord(progression, campaign, path)

func _test_homeward_accord(progression: ProgressionView, campaign: Campaign, path: String) -> void:
	var legacy: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(path))
	legacy.erase("homeward_accord")
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(legacy))
	var previous := campaign.load_checkpoint()
	_expect(previous["homeward_accord"] == Accord.INITIAL_PROGRESS and Campaign.homeward_accord_ready(previous), "An older completed route circuit opens the Accord without awarding it")
	var xp: int = previous["progression"]["xp_per_member"]
	var missing_receipt := legacy.duplicate(true)
	missing_receipt.erase("astral_reflection_court")
	missing_receipt["homeward_accord"] = {"stage": Accord.BRIEFED, "sequence": []}
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(missing_receipt))
	_expect(campaign.load_checkpoint().get("errors", []).has("homeward_accord_checkpoint_invalid"), "A started Accord checkpoint must retain all four filed bearings")
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(legacy))

	var view := _resume_campaign(progression, path)
	var action := _button(view, "CampaignHomewardAccord")
	_expect(action.is_visible_in_tree() and action.text == "Begin the Homeward Accord", "The home anchor offers the capstone after all four routes")
	action.pressed.emit()
	_walk_campaign_tiles(view, [Vector2i(1, 2), Anchorhouse.TEST_PAD])
	var bearings := view.find_child("CampaignHomewardBearing", true, false) as OptionButton
	var journal := view.find_child("CampaignMentorBriefing", true, false) as Label
	_expect(bearings.is_visible_in_tree() and bearings.item_count == 4 and journal.text.contains(Accord.SLOT_RULES), "The pad exposes all four bearings and the sequencing clues")
	_expect(not campaign.use_homeward_accord(Accord.TEST).get("ok", true) and not campaign.use_homeward_accord(Accord.QUEUE, "unreviewed").get("ok", true), "An incomplete or unreviewed bearing cannot be tested")
	for id in [Aurelion.ARRIVAL_ID, Varrak.ARRIVAL_ID, Calitha.ARRIVAL_ID, Court.ZONE]:
		_select_option(bearings, id)
		action.pressed.emit()
	var mismatched := FileAccess.get_file_as_string(path)
	_expect(action.text == "Test the return sequence", "A full queue makes the return test available")
	action.pressed.emit()
	var feedback := view.find_child("CampaignFeedback", true, false) as Label
	_expect(feedback.is_visible_in_tree() and feedback.text.contains("overlapped") and FileAccess.get_file_as_string(path) == mismatched, "An interfering sequence produces feedback without committing a verified trace")
	var invalid: Dictionary = JSON.parse_string(mismatched)
	invalid["homeward_accord"]["stage"] = Accord.VERIFIED
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(invalid))
	_expect(campaign.load_checkpoint().get("errors", []).has("homeward_accord_checkpoint_invalid"), "A saved verified trace must satisfy the slot rules")
	FileAccess.open(path, FileAccess.WRITE).store_string(mismatched)
	_button(view, "CampaignHomewardReset").pressed.emit()
	_expect(bearings.item_count == 4 and not feedback.text.contains("overlapped"), "Clearing the queue makes all bearings available again")
	_select_option(bearings, Varrak.ARRIVAL_ID)
	var before_queue := FileAccess.get_file_as_string(path)
	_expect(DirAccess.make_dir_absolute(path + ".tmp") == OK, "The test can interrupt a bearing being queued")
	action.pressed.emit()
	_expect(FileAccess.get_file_as_string(path) == before_queue and bearings.item_count == 4, "An interrupted queue write preserves the order and choices")
	_expect(DirAccess.remove_absolute(path + ".tmp") == OK, "Queuing can be retried")
	action.pressed.emit()
	var partial := campaign.load_checkpoint()
	_expect(partial["homeward_accord"]["sequence"] == [Varrak.ARRIVAL_ID] and not campaign.use_homeward_accord(Accord.QUEUE, Varrak.ARRIVAL_ID).get("ok", true), "A queued bearing cannot occupy a second slot")
	view.free()

	view = _resume_campaign(progression, path)
	action = _button(view, "CampaignHomewardAccord")
	bearings = view.find_child("CampaignHomewardBearing", true, false) as OptionButton
	_expect(campaign.load_checkpoint() == partial and bearings.item_count == 3, "The partial queue and remaining options survive resume")
	for id in [Aurelion.ARRIVAL_ID, Court.ZONE, Calitha.ARRIVAL_ID]:
		_select_option(bearings, id)
		action.pressed.emit()
	action.pressed.emit()
	var verified := campaign.load_checkpoint()
	_expect(verified["homeward_accord"] == {"stage": Accord.VERIFIED, "sequence": [Varrak.ARRIVAL_ID, Aurelion.ARRIVAL_ID, Court.ZONE, Calitha.ARRIVAL_ID]} and verified["progression"] == previous["progression"], "Testing locks the precise compatible sequence with the reward still pending")
	_expect(not campaign.use_homeward_accord(Accord.FILE).get("ok", true) and not campaign.use_homeward_accord(Accord.CLEAR).get("ok", true), "The outbound pad cannot file or change a verified Accord")

	_walk_campaign_tiles(view, [Vector2i(1, 2), Anchorhouse.ENTRY, Anchorhouse.LIFT])
	_button(view, "CampaignAnchorhouse").pressed.emit()
	_walk_campaign_tiles(view, [Iltara.REGISTRAR])
	_expect(action.is_visible_in_tree() and action.text == "File the Homeward Accord", "The harbor registrar receives the verified return trace")
	var before_file := FileAccess.get_file_as_string(path)
	_expect(DirAccess.make_dir_absolute(path + ".tmp") == OK, "The test can interrupt filing the Accord")
	action.pressed.emit()
	_expect(FileAccess.get_file_as_string(path) == before_file and action.is_visible_in_tree() and campaign.load_checkpoint()["progression"]["xp_per_member"] == xp, "A failed filing leaves the trace and rewards pending")
	_expect(DirAccess.remove_absolute(path + ".tmp") == OK, "Accord filing can be retried")
	action.pressed.emit()
	var filed := campaign.load_checkpoint()
	_expect(filed["homeward_accord"]["stage"] == Accord.FILED and filed["progression"]["xp_per_member"] == xp + Accord.REPORT_XP, "Filing records the Act IV conclusion and pays its one-time reward")
	_expect(filed["collider_expedition"] == previous["collider_expedition"] and filed["astral_reflection_court"] == previous["astral_reflection_court"] and filed["convergence_review"] == previous["convergence_review"], "The Accord preserves the existing itineraries and expedition outcomes")
	_expect(not filed["official_rewards_allowed"] and not campaign.use_homeward_accord(Accord.FILE).get("ok", true), "The Accord cannot grant a second or official reward")
	view.free()

	view = _resume_campaign(progression, path)
	journal = view.find_child("CampaignMentorBriefing", true, false) as Label
	_expect(campaign.load_checkpoint() == filed and journal.text.contains("Act IV complete"), "The conclusion and its reward survive resume at the harbor")
	view.free()
	_test_first_dispatch(progression, campaign, path)

func _test_first_dispatch(progression: ProgressionView, campaign: Campaign, path: String) -> void:
	var legacy: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(path))
	legacy.erase("first_dispatch")
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(legacy))
	var previous := campaign.load_checkpoint()
	_expect(previous["first_dispatch"] == Dispatch.UNSTARTED and campaign.first_dispatch_ready(previous), "Older Accord saves qualify for the new dispatch without earning its reward")
	_expect(not campaign.echo_dispatch_ready(previous), "The remaining pair requires the first filed dispatch")
	var xp: int = previous["progression"]["xp_per_member"]
	var unsigned := legacy.duplicate(true)
	unsigned["homeward_accord"]["stage"] = Accord.VERIFIED
	unsigned["first_dispatch"] = Dispatch.COMMISSIONED
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(unsigned))
	_expect(campaign.load_checkpoint().get("errors", []).has("first_dispatch_checkpoint_invalid"), "A dispatch checkpoint requires the filed Accord")
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(legacy))

	var view := _resume_campaign(progression, path)
	_walk_campaign_tiles(view, [Iltara.ANCHORHOUSE_LIFT])
	_button(view, "CampaignAnchorhouse").pressed.emit()
	_walk_campaign_tiles(view, [Anchorhouse.ENTRY, Vector2i(1, 2), Anchorhouse.HOME_ANCHOR])
	var action := _button(view, "CampaignFirstDispatch")
	_expect(action.is_visible_in_tree() and action.text == "Accept the First Dispatch", "The home anchor offers the field commission")
	action.pressed.emit()
	_walk_campaign_tiles(view, [Vector2i(1, 2), Anchorhouse.TEST_PAD])
	_expect(action.is_visible_in_tree() and action.text == "Launch the dispatch to Varrak", "The outbound pad launches the first Accord bearing")
	_expect(campaign.use_first_dispatch(Dispatch.LAUNCH).get("errors", []).has("first_dispatch_requires_confirmation"), "The launch requires confirmation")
	action.pressed.emit()
	var warning := view.find_child("CampaignFirstDispatchWarning", true, false) as ConfirmationDialog
	_expect(warning.visible and warning.dialog_text.replace("\n", " ").contains("Varrak Crucible"), "The launch warning names the first leg")
	var before_launch := FileAccess.get_file_as_string(path)
	warning.get_cancel_button().pressed.emit()
	_expect(FileAccess.get_file_as_string(path) == before_launch, "Cancelling the dispatch keeps the party at the pad")
	action.pressed.emit()
	warning.get_ok_button().pressed.emit()
	var first := campaign.load_checkpoint()
	_expect(first["first_dispatch"] == Dispatch.FIRST_LEG and Campaign.at_varrak_crucible(first) and not first["collider_expedition"]["surveyed"], "The dispatch starts a fresh Varrak survey")
	_walk_campaign_tiles(view, [Vector2i(0, 3), Vector2i(0, 4)])
	_expect(not action.is_visible_in_tree() and not campaign.use_first_dispatch(Dispatch.TRANSFER, true).get("ok", true), "A previous verified Varrak visit cannot replace this leg's survey")
	_button(view, "CampaignColliderExpedition").pressed.emit()
	var recalled := campaign.load_checkpoint()
	_expect(recalled["zone"] == Anchorhouse.ZONE and recalled["first_dispatch"] == Dispatch.COMMISSIONED and recalled["collider_expedition"]["visits"] == previous["collider_expedition"]["visits"], "Recalling before transfer restarts the dispatch and retains prior surveys")
	view.free()

	view = _resume_campaign(progression, path)
	_expect(campaign.load_checkpoint() == recalled, "The recalled dispatch resumes at home ready to relaunch")
	_walk_campaign_tiles(view, [Vector2i(1, 2), Anchorhouse.TEST_PAD])
	action = _button(view, "CampaignFirstDispatch")
	action.pressed.emit()
	warning = view.find_child("CampaignFirstDispatchWarning", true, false) as ConfirmationDialog
	warning.get_ok_button().pressed.emit()
	_expect(campaign.load_checkpoint() == first, "Relaunch returns to Varrak with a fresh survey")
	_walk_campaign_tiles(view, [Vector2i(0, 3), Vector2i(1, 3), Varrak.QUENCH_VENT, Varrak.NEAR_GRATE, Varrak.FAR_GRATE, Varrak.BYPASS_DAMPER, Vector2i(5, 2)])
	_button(view, "CampaignColliderExpedition").pressed.emit()
	_walk_campaign_tiles(view, [Varrak.BYPASS_DAMPER, Varrak.FAR_GRATE, Varrak.NEAR_GRATE, Varrak.QUENCH_VENT, Vector2i(1, 3), Vector2i(0, 3), Vector2i(0, 4)])
	_expect(action.is_visible_in_tree() and action.text == "Continue the dispatch to Aurelion", "A new Varrak survey unlocks the onward transfer at its beacon")
	_expect(campaign.use_first_dispatch(Dispatch.TRANSFER).get("errors", []).has("first_dispatch_requires_confirmation"), "The onward hop requires its own confirmation")
	var before_transfer := FileAccess.get_file_as_string(path)
	_expect(DirAccess.make_dir_absolute(path + ".tmp") == OK, "The test can interrupt the onward transfer")
	action.pressed.emit()
	warning = view.find_child("CampaignFirstDispatchWarning", true, false) as ConfirmationDialog
	_expect(warning.visible and warning.dialog_text.replace("\n", " ").contains("Aurelion Gate"), "The transfer warning names the second leg")
	warning.get_ok_button().pressed.emit()
	_expect(FileAccess.get_file_as_string(path) == before_transfer and action.is_visible_in_tree(), "A failed transfer preserves the Varrak survey and departure action")
	_expect(DirAccess.remove_absolute(path + ".tmp") == OK, "The transfer can be retried")
	action.pressed.emit()
	warning.get_ok_button().pressed.emit()
	var second := campaign.load_checkpoint()
	var heading := view.find_child("CampaignHeading", true, false) as Label
	_expect(second["first_dispatch"] == Dispatch.SECOND_LEG and Campaign.at_aurelion_gate(second) and heading.text == "Aurelion Gate", "Transfer lands at the packaged Aurelion arrival while the expedition stays active")
	_expect(not second["collider_expedition"]["surveyed"] and second["travel"]["cell"] == {"x": 0, "y": 2}, "The Aurelion leg starts with its own empty survey")
	_expect(_button(view, "CampaignTile4_3").tooltip_text == "Light bridge", "An onward transfer replaces the Varrak map without leaving the expedition zone")
	var second_save := FileAccess.get_file_as_string(path)
	var wrong_leg: Dictionary = JSON.parse_string(second_save)
	wrong_leg["first_dispatch"] = Dispatch.FIRST_LEG
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(wrong_leg))
	_expect(campaign.load_checkpoint().get("errors", []).has("first_dispatch_checkpoint_invalid"), "A dispatch checkpoint cannot resume at the wrong arrival")
	FileAccess.open(path, FileAccess.WRITE).store_string(second_save)
	_walk_campaign_tiles(view, [Vector2i(0, 3), Vector2i(0, 4)])
	_button(view, "CampaignColliderExpedition").pressed.emit()
	_expect(campaign.load_checkpoint()["first_dispatch"] == Dispatch.COMMISSIONED and campaign.load_checkpoint()["progression"]["xp_per_member"] == xp, "Calling back from an unsurveyed Aurelion leg cannot verify the dispatch")
	view.free()
	FileAccess.open(path, FileAccess.WRITE).store_string(second_save)

	view = _resume_campaign(progression, path)
	action = _button(view, "CampaignFirstDispatch")
	_expect(campaign.load_checkpoint() == second, "The onward destination, position and unsurveyed leg survive resume")
	_walk_campaign_tiles(view, [Vector2i(0, 3), Vector2i(1, 3), Vector2i(2, 3), Vector2i(3, 3), Aurelion.LIGHT_BRIDGE, Vector2i(5, 3), Vector2i(5, 2)])
	_button(view, "CampaignColliderExpedition").pressed.emit()
	_walk_campaign_tiles(view, [Vector2i(5, 3), Aurelion.LIGHT_BRIDGE, Vector2i(3, 3), Vector2i(2, 3), Vector2i(1, 3), Vector2i(0, 3), Vector2i(0, 4)])
	_button(view, "CampaignColliderExpedition").pressed.emit()
	var returned := campaign.load_checkpoint()
	_expect(returned["zone"] == Anchorhouse.ZONE and returned["first_dispatch"] == Dispatch.RETURNED and not returned["collider_expedition"]["active"], "Surveying both linked legs verifies the return at the shared anchor")
	_expect(returned["collider_expedition"]["visits"] == previous["collider_expedition"]["visits"] and returned["progression"]["xp_per_member"] == xp, "The return retains earlier surveys and keeps the dispatch reward pending")
	view.free()
	view = _resume_campaign(progression, path)
	action = _button(view, "CampaignFirstDispatch")
	_expect(campaign.load_checkpoint() == returned, "The linked trace and home position survive resume before filing")
	var before_file := FileAccess.get_file_as_string(path)
	_expect(action.is_visible_in_tree() and action.text == "File the dispatch trace", "The return trace can be filed at the home anchor")
	_expect(DirAccess.make_dir_absolute(path + ".tmp") == OK, "The test can interrupt dispatch filing")
	action.pressed.emit()
	_expect(FileAccess.get_file_as_string(path) == before_file and action.is_visible_in_tree(), "Interrupted filing preserves the verified trace")
	_expect(DirAccess.remove_absolute(path + ".tmp") == OK, "Dispatch filing can be retried")
	action.pressed.emit()
	var filed := campaign.load_checkpoint()
	_expect(filed["first_dispatch"] == Dispatch.FILED and filed["progression"]["xp_per_member"] == xp + Dispatch.REPORT_XP, "The first linked dispatch earns one local reward")
	_expect(not filed["official_rewards_allowed"] and not campaign.use_first_dispatch(Dispatch.FILE).get("ok", true) and filed["homeward_accord"] == previous["homeward_accord"], "Filing retains the Accord and cannot pay twice")
	view.free()

	view = _resume_campaign(progression, path)
	var journal := view.find_child("CampaignMentorBriefing", true, false) as Label
	_expect(campaign.load_checkpoint() == filed and journal.text.contains("first linked dispatch is verified"), "The verified dispatch and reward survive resume")
	view.free()
	_test_echo_dispatch(progression, campaign, path)
	_test_accord_circuit(progression, campaign, path)
	_test_calibrated_relays(progression, campaign, path)
	_test_calitha_relief(progression, campaign, path)
	_test_calitha_spare_array(progression, campaign, path)
	_test_calitha_therapy_wards(progression, campaign, path)

func _test_echo_dispatch(progression: ProgressionView, campaign: Campaign, path: String) -> void:
	var legacy: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(path))
	legacy.erase("echo_dispatch")
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(legacy))
	var previous := campaign.load_checkpoint()
	_expect(previous["echo_dispatch"] == Dispatch.UNSTARTED and campaign.echo_dispatch_ready(previous), "Older First Dispatch saves open the remaining pair without earning its reward")
	_expect(not campaign.accord_circuit_ready(previous), "The complete circuit still requires the Echo Dispatch")
	var xp: int = previous["progression"]["xp_per_member"]

	var view := _resume_campaign(progression, path)
	var quest := _button(view, "CampaignEchoDispatch")
	_expect(quest.is_visible_in_tree() and quest.text == "Accept the Echo Dispatch", "Filing the first trace makes the Echo Dispatch available at home")
	quest.pressed.emit()
	_walk_campaign_tiles(view, [Vector2i(1, 2), Anchorhouse.TEST_PAD])
	_expect(campaign.use_echo_dispatch(EchoDispatch.LAUNCH).get("errors", []).has("echo_dispatch_requires_confirmation"), "The Echo Dispatch launch requires confirmation")
	quest.pressed.emit()
	var warning := view.find_child("CampaignEchoDispatchWarning", true, false) as ConfirmationDialog
	_expect(warning.visible and warning.dialog_text.replace("\n", " ").contains("Reflection Court"), "The departure warning names the court objective")
	warning.get_ok_button().pressed.emit()
	var launched := campaign.load_checkpoint()
	_expect(launched["echo_dispatch"] == Dispatch.FIRST_LEG and Campaign.at_veilcourt_arrival(launched) and not launched["collider_expedition"]["surveyed"], "The Echo Dispatch starts a new Veilcourt leg")

	_walk_campaign_tiles(view, [Vector2i(0, 3), Vector2i(1, 3), Vector2i(2, 3), Vector2i(3, 3), Vector2i(4, 3), Vector2i(5, 3), Vector2i(5, 2)])
	_expect(not _button(view, "CampaignColliderExpedition").is_visible_in_tree() and not campaign.use_collider_expedition(Expedition.SURVEY).get("ok", true), "The ordinary arrival survey cannot substitute for a court reading")
	_walk_campaign_tiles(view, [Court.STAIR])
	var court := _button(view, "CampaignAstralCourt")
	court.pressed.emit()
	_walk_campaign_tiles(view, [Court.NEAR_MIRROR, Vector2i(2, 2), Court.SPAN, Vector2i(4, 2), Court.FAR_MIRROR, Court.ASSESSOR])
	_expect(quest.is_visible_in_tree() and quest.text == "Record the court bearing", "The reconciled court exposes a fresh reading at the assessor's table")
	quest.pressed.emit()
	var recorded := campaign.load_checkpoint()
	_expect(recorded["zone"] == Court.ZONE and recorded["collider_expedition"]["surveyed"] and recorded["astral_reflection_court"] == previous["astral_reflection_court"], "Recording the bearing preserves the filed Astral docket")
	_expect(not quest.is_visible_in_tree() and not campaign.use_echo_dispatch(EchoDispatch.RECORD).get("ok", true), "The court reading cannot be recorded twice")
	view.free()

	var court_save := FileAccess.get_file_as_string(path)
	var wrong_leg: Dictionary = JSON.parse_string(court_save)
	wrong_leg["echo_dispatch"] = Dispatch.SECOND_LEG
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(wrong_leg))
	_expect(campaign.load_checkpoint().get("errors", []).has("echo_dispatch_checkpoint_invalid"), "A Calitha leg cannot resume inside the Reflection Court")
	FileAccess.open(path, FileAccess.WRITE).store_string(court_save)

	view = _resume_campaign(progression, path)
	quest = _button(view, "CampaignEchoDispatch")
	_expect(campaign.load_checkpoint() == recorded, "The active court reading and assessor location survive resume")
	_walk_campaign_tiles(view, [Court.FAR_MIRROR, Vector2i(4, 2), Court.SPAN, Vector2i(2, 2), Court.NEAR_MIRROR, Court.ENTRY])
	_button(view, "CampaignAstralCourt").pressed.emit()
	_walk_campaign_tiles(view, [Vector2i(5, 2), Vector2i(5, 3), Vector2i(4, 3), Vector2i(3, 3), Vector2i(2, 3), Vector2i(1, 3), Vector2i(0, 3), Vector2i(0, 4)])
	_expect(quest.is_visible_in_tree() and quest.text == "Continue the dispatch to Calitha", "The recorded court bearing unlocks transfer from The Veilcourt beacon")
	var before_transfer := FileAccess.get_file_as_string(path)
	quest.pressed.emit()
	warning = view.find_child("CampaignEchoDispatchWarning", true, false) as ConfirmationDialog
	_expect(warning.visible and warning.dialog_text.replace("\n", " ").contains("Calitha Light Station"), "The onward confirmation names Calitha")
	warning.get_cancel_button().pressed.emit()
	_expect(FileAccess.get_file_as_string(path) == before_transfer, "Cancelling keeps the recorded bearing and Veilcourt location")
	_expect(campaign.use_echo_dispatch(EchoDispatch.TRANSFER).get("errors", []).has("echo_dispatch_requires_confirmation"), "The onward transfer requires its own confirmation")
	_expect(DirAccess.make_dir_absolute(path + ".tmp") == OK, "The test can interrupt the onward transfer")
	quest.pressed.emit()
	warning.get_ok_button().pressed.emit()
	_expect(FileAccess.get_file_as_string(path) == before_transfer and quest.is_visible_in_tree(), "An interrupted transfer preserves the reading and return beacon")
	_expect(DirAccess.remove_absolute(path + ".tmp") == OK, "The onward transfer can be retried")
	quest.pressed.emit()
	warning.get_ok_button().pressed.emit()
	var calitha := campaign.load_checkpoint()
	_expect(calitha["echo_dispatch"] == Dispatch.SECOND_LEG and Campaign.at_calitha_station(calitha) and not calitha["collider_expedition"]["surveyed"], "Calitha starts with its own survey while the dispatch remains active")
	_expect(_button(view, "CampaignTile2_3").tooltip_text == "Station feed console", "Transfer replaces the Veilcourt map immediately")
	var calitha_save := FileAccess.get_file_as_string(path)
	_walk_campaign_tiles(view, [Vector2i(0, 3), Vector2i(0, 4)])
	_button(view, "CampaignColliderExpedition").pressed.emit()
	var recalled := campaign.load_checkpoint()
	_expect(recalled["zone"] == Anchorhouse.ZONE and recalled["echo_dispatch"] == Dispatch.COMMISSIONED and recalled["progression"]["xp_per_member"] == xp, "An early Calitha recall safely restarts the Echo Dispatch")
	view.free()
	FileAccess.open(path, FileAccess.WRITE).store_string(calitha_save)

	view = _resume_campaign(progression, path)
	quest = _button(view, "CampaignEchoDispatch")
	_expect(campaign.load_checkpoint() == calitha, "Calitha resumes with the pending second survey")
	_walk_campaign_tiles(view, [Vector2i(0, 3), Vector2i(1, 3), Calitha.CONSOLE, Calitha.ARRAY_SHUTTER, Vector2i(4, 3), Vector2i(5, 3), Vector2i(5, 2)])
	_button(view, "CampaignColliderExpedition").pressed.emit()
	_walk_campaign_tiles(view, [Vector2i(5, 3), Vector2i(4, 3), Calitha.ARRAY_SHUTTER, Calitha.CONSOLE, Vector2i(1, 3), Vector2i(0, 3), Vector2i(0, 4)])
	_button(view, "CampaignColliderExpedition").pressed.emit()
	var returned := campaign.load_checkpoint()
	_expect(returned["zone"] == Anchorhouse.ZONE and returned["echo_dispatch"] == Dispatch.RETURNED and returned["collider_expedition"]["visits"] == previous["collider_expedition"]["visits"], "The linked pair verifies its return without overwriting existing surveys")
	view.free()
	view = _resume_campaign(progression, path)
	quest = _button(view, "CampaignEchoDispatch")
	_expect(campaign.load_checkpoint() == returned and quest.is_visible_in_tree() and quest.text == "File the echo dispatch trace" and returned["progression"]["xp_per_member"] == xp, "The verified return resumes with the reward pending at the home anchor")
	var before_file := FileAccess.get_file_as_string(path)
	_expect(DirAccess.make_dir_absolute(path + ".tmp") == OK, "The test can interrupt Echo Dispatch filing")
	quest.pressed.emit()
	_expect(FileAccess.get_file_as_string(path) == before_file and quest.is_visible_in_tree(), "An interrupted filing preserves the verified trace")
	_expect(DirAccess.remove_absolute(path + ".tmp") == OK, "The Echo Dispatch trace can be filed again")
	quest.pressed.emit()
	var filed := campaign.load_checkpoint()
	_expect(filed["echo_dispatch"] == Dispatch.FILED and filed["progression"]["xp_per_member"] == xp + EchoDispatch.REPORT_XP, "The Echo Dispatch reward is earned once")
	_expect(filed["first_dispatch"] == Dispatch.FILED and not filed["official_rewards_allowed"] and not campaign.use_echo_dispatch(EchoDispatch.FILE).get("ok", true), "The Echo Dispatch preserves the first filing and refuses a duplicate reward")
	view.free()

	view = _resume_campaign(progression, path)
	var journal := view.find_child("CampaignMentorBriefing", true, false) as Label
	_expect(campaign.load_checkpoint() == filed and journal.text.contains("Echo Dispatch is verified"), "The verified pair and its reward survive resume")
	view.free()

func _test_accord_circuit(progression: ProgressionView, campaign: Campaign, path: String) -> void:
	var legacy: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(path))
	legacy.erase("accord_circuit")
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(legacy))
	var previous := campaign.load_checkpoint()
	_expect(previous["accord_circuit"] == Circuit.INITIAL_PROGRESS and campaign.accord_circuit_ready(previous), "Older completed dispatch saves unlock the circuit")
	_expect(not Campaign.calitha_relief_ready(previous), "The reserve cell stays at the depot until the Accord Circuit is filed")
	var xp: int = previous["progression"]["xp_per_member"]
	var view := _resume_campaign(progression, path)
	var action := _button(view, "CampaignAccordCircuit")
	_expect(action.is_visible_in_tree() and action.text == "Accept the Accord Circuit", "The home anchor offers the full expedition")
	action.pressed.emit()
	_walk_campaign_tiles(view, [Vector2i(1, 2), Anchorhouse.TEST_PAD])
	_expect(campaign.use_accord_circuit(Circuit.LAUNCH).get("errors", []).has("accord_circuit_requires_confirmation"), "Launching the circuit requires confirmation")
	action.pressed.emit()
	var warning := view.find_child("CampaignAccordCircuitWarning", true, false) as ConfirmationDialog
	_expect(warning.visible and warning.dialog_text.replace("\n", " ").contains("Varrak Crucible"), "The launch confirmation names the first filed arrival")
	warning.get_ok_button().pressed.emit()
	var survey_route: Array[Vector2i] = [Vector2i(0, 3), Vector2i(1, 3), Vector2i(2, 3), Vector2i(3, 3), Vector2i(4, 3), Vector2i(5, 3), Vector2i(5, 2)]
	var beacon_route: Array[Vector2i] = [Vector2i(5, 3), Vector2i(4, 3), Vector2i(3, 3), Vector2i(2, 3), Vector2i(1, 3), Vector2i(0, 3), Vector2i(0, 4)]

	for leg in range(Circuit.ARRIVALS.size()):
		var arrival: String = Circuit.ARRIVALS[leg]
		var landed := campaign.load_checkpoint()
		_expect(landed["accord_circuit"] == {"stage": Circuit.UNDERWAY, "leg": leg} and Campaign.collider_arrival_id(landed) == arrival and not landed["collider_expedition"]["surveyed"], "The circuit arrives in filed order with a fresh survey on leg %d" % (leg + 1))
		if leg == 1:
			var leg_save := FileAccess.get_file_as_string(path)
			var wrong_leg: Dictionary = JSON.parse_string(leg_save)
			wrong_leg["accord_circuit"]["leg"] = 2
			FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(wrong_leg))
			_expect(campaign.load_checkpoint().get("errors", []).has("accord_circuit_checkpoint_invalid"), "A saved circuit leg must match the active arrival")
			FileAccess.open(path, FileAccess.WRITE).store_string(leg_save)
			_walk_campaign_tiles(view, [Vector2i(0, 3), Vector2i(0, 4)])
			_expect(not action.is_visible_in_tree(), "A previously surveyed arrival cannot transfer without a fresh reading")
			_button(view, "CampaignColliderExpedition").pressed.emit()
			var recalled := campaign.load_checkpoint()
			_expect(recalled["zone"] == Anchorhouse.ZONE and recalled["accord_circuit"] == {"stage": Circuit.COMMISSIONED, "leg": 0} and recalled["progression"]["xp_per_member"] == xp, "Early recall restarts the circuit without granting its reward")
			view.free()
			FileAccess.open(path, FileAccess.WRITE).store_string(leg_save)
			view = _resume_campaign(progression, path)
			action = _button(view, "CampaignAccordCircuit")
			_expect(campaign.load_checkpoint() == landed, "A checkpoint after the first transfer resumes at the second arrival")

		_walk_campaign_tiles(view, survey_route)
		if arrival == Petition.ARRIVAL_ID:
			_expect(not _button(view, "CampaignColliderExpedition").is_visible_in_tree() and not campaign.use_collider_expedition(Expedition.SURVEY).get("ok", true), "The circuit cannot use The Veilcourt's surface survey in place of the court bearing")
			_walk_campaign_tiles(view, [Court.STAIR])
			_button(view, "CampaignAstralCourt").pressed.emit()
			_walk_campaign_tiles(view, [Court.NEAR_MIRROR, Vector2i(2, 2), Court.SPAN, Vector2i(4, 2), Court.FAR_MIRROR, Court.ASSESSOR])
			_expect(action.is_visible_in_tree() and action.text == "Record the court bearing", "The third leg uses the Reflection Court assessor")
			action.pressed.emit()
			_walk_campaign_tiles(view, [Court.FAR_MIRROR, Vector2i(4, 2), Court.SPAN, Vector2i(2, 2), Court.NEAR_MIRROR, Court.ENTRY])
			_button(view, "CampaignAstralCourt").pressed.emit()
			_walk_campaign_tiles(view, [Vector2i(5, 2)])
		else:
			_button(view, "CampaignColliderExpedition").pressed.emit()
		_walk_campaign_tiles(view, beacon_route)
		if leg == 0:
			_expect(not _button(view, "CampaignColliderRelay").is_visible_in_tree() and campaign.use_collider_expedition(Expedition.RELAY, true, Circuit.ARRIVALS[1]).get("errors", []).has("collider_relay_unavailable"), "The trial transfers cannot unlock regular relays before filing")
		if leg == Circuit.ARRIVALS.size() - 1:
			_expect(not action.is_visible_in_tree(), "The fourth leg ends through the shared home return")
			_button(view, "CampaignColliderExpedition").pressed.emit()
			break

		var next: String = Circuit.ARRIVALS[leg + 1]
		_expect(campaign.use_accord_circuit(Circuit.TRANSFER, arrival).get("errors", []).has("accord_circuit_destination_changed"), "A confirmation for the wrong destination cannot move the party")
		var before_transfer := FileAccess.get_file_as_string(path)
		if leg == 1:
			_expect(DirAccess.make_dir_absolute(path + ".tmp") == OK, "The test can interrupt the link between the two original dispatches")
			action.pressed.emit()
			warning = view.find_child("CampaignAccordCircuitWarning", true, false) as ConfirmationDialog
			warning.get_ok_button().pressed.emit()
			_expect(FileAccess.get_file_as_string(path) == before_transfer and action.is_visible_in_tree(), "An interrupted transfer preserves the current leg and its survey")
			_expect(DirAccess.remove_absolute(path + ".tmp") == OK, "The transfer can be retried")
		action.pressed.emit()
		warning = view.find_child("CampaignAccordCircuitWarning", true, false) as ConfirmationDialog
		_expect(warning.visible and warning.dialog_text.replace("\n", " ").contains(campaign.collider_available_arrivals(landed)[next]), "Each hop requires confirmation of its exact next destination")
		if leg == 0:
			warning.get_cancel_button().pressed.emit()
			_expect(FileAccess.get_file_as_string(path) == before_transfer, "Cancelling the transfer preserves the current leg and its bearing")
			action.pressed.emit()
		warning.get_ok_button().pressed.emit()

	var returned := campaign.load_checkpoint()
	view.free()
	view = _resume_campaign(progression, path)
	action = _button(view, "CampaignAccordCircuit")
	_expect(campaign.load_checkpoint() == returned, "The completed route resumes with filing pending")
	_expect(returned["zone"] == Anchorhouse.ZONE and returned["accord_circuit"] == {"stage": Circuit.RETURNED, "leg": 4} and returned["collider_expedition"]["visits"] == previous["collider_expedition"]["visits"], "All four fresh bearings verify one return while preserving prior route visits")
	_expect(action.is_visible_in_tree() and action.text == "File the Accord Circuit" and returned["progression"]["xp_per_member"] == xp, "The verified return can be filed at home for its reward")
	var before_file := FileAccess.get_file_as_string(path)
	_expect(DirAccess.make_dir_absolute(path + ".tmp") == OK, "The test can interrupt circuit filing")
	action.pressed.emit()
	_expect(FileAccess.get_file_as_string(path) == before_file and action.is_visible_in_tree(), "A failed filing retains the returned circuit")
	_expect(DirAccess.remove_absolute(path + ".tmp") == OK, "The verified circuit can be filed again")
	action.pressed.emit()
	var filed := campaign.load_checkpoint()
	_expect(filed["accord_circuit"]["stage"] == Circuit.FILED and filed["progression"]["xp_per_member"] == xp + Circuit.REPORT_XP, "Filing awards the local circuit reward once")
	_expect(not filed["official_rewards_allowed"] and not campaign.use_accord_circuit(Circuit.FILE).get("ok", true) and filed["echo_dispatch"] == previous["echo_dispatch"] and filed["first_dispatch"] == previous["first_dispatch"], "Filing preserves both prior dispatches and rejects a duplicate reward")
	view.free()

	view = _resume_campaign(progression, path)
	var journal := view.find_child("CampaignMentorBriefing", true, false) as Label
	_expect(campaign.load_checkpoint() == filed and journal.text.contains("full Accord Circuit is verified"), "The filed circuit and reward survive resume")
	view.free()

func _test_calibrated_relays(progression: ProgressionView, campaign: Campaign, path: String) -> void:
	var filed := campaign.load_checkpoint()
	var arrivals := campaign.collider_available_arrivals(filed)
	var view := _resume_campaign(progression, path)
	_walk_campaign_tiles(view, [Vector2i(1, 2), Anchorhouse.TEST_PAD])
	var journal := view.find_child("CampaignMentorBriefing", true, false) as Label
	_expect(journal.text.contains("onward relays"), "A previously filed circuit advertises the permanent links without a new checkpoint field")
	var options := view.find_child("CampaignColliderExpeditionRoute", true, false) as OptionButton
	options.item_selected.emit(_collider_route_index(options, Circuit.ARRIVALS[0]))
	_button(view, "CampaignColliderExpedition").pressed.emit()
	var warning := view.find_child("CampaignColliderDepartureWarning", true, false) as ConfirmationDialog
	warning.get_ok_button().pressed.emit()

	for leg in range(Circuit.ARRIVALS.size()):
		var arrival: String = Circuit.ARRIVALS[leg]
		var landed := campaign.load_checkpoint()
		var heading := view.find_child("CampaignHeading", true, false) as Label
		var relay := _button(view, "CampaignColliderRelay")
		var home := _button(view, "CampaignColliderExpedition")
		_expect(Campaign.collider_arrival_id(landed) == arrival and heading.text == arrivals[arrival] and landed["travel"]["cell"] == {"x": 0, "y": 2} and not landed["collider_expedition"]["surveyed"], "Each relay lands on the selected map without recording a new survey")
		_expect(not relay.is_visible_in_tree() and campaign.use_collider_expedition(Expedition.RELAY, true, arrival).get("errors", []).has("collider_relay_unavailable"), "Relays are unavailable away from the marked beacon")
		_walk_campaign_tiles(view, [Vector2i(0, 3), Vector2i(0, 4)])
		_expect(home.is_visible_in_tree() and home.text == "Return to the Meridian Anchorhouse", "Every relay stop keeps the ordinary return available")
		if leg == Circuit.ARRIVALS.size() - 1:
			_expect(not relay.is_visible_in_tree() and campaign.use_collider_expedition(Expedition.RELAY, true, Circuit.ARRIVALS[0]).get("errors", []).has("collider_relay_unavailable"), "The last beacon does not loop the party back to the first arrival")
			home.pressed.emit()
			break

		var next: String = Circuit.ARRIVALS[leg + 1]
		var before_transfer := FileAccess.get_file_as_string(path)
		_expect(relay.is_visible_in_tree() and relay.text == "Relay to %s" % arrivals[next], "A filed beacon offers its exact onward destination")
		_expect(campaign.use_collider_expedition(Expedition.RELAY, true, arrival).get("errors", []).has("collider_relay_destination_changed"), "A confirmation for a different destination cannot move the party")
		if leg == 0:
			_expect(campaign.use_collider_expedition(Expedition.RELAY, false, next).get("errors", []).has("collider_relay_requires_confirmation"), "Knowing the destination does not replace consent")
			_expect(campaign.use_collider_expedition(Expedition.RELAY, true).get("errors", []).has("collider_relay_requires_confirmation"), "Consent must name the next arrival")
			relay.pressed.emit()
			warning = view.find_child("CampaignColliderDepartureWarning", true, false) as ConfirmationDialog
			warning.get_cancel_button().pressed.emit()
			_expect(FileAccess.get_file_as_string(path) == before_transfer, "Canceling the relay leaves the party at the beacon")
			_expect(DirAccess.make_dir_absolute(path + ".tmp") == OK, "The test can interrupt the relay checkpoint")
			relay.pressed.emit()
			warning.get_ok_button().pressed.emit()
			_expect(FileAccess.get_file_as_string(path) == before_transfer and relay.is_visible_in_tree(), "A failed relay checkpoint preserves both the saved location and the available action")
			_expect(DirAccess.remove_absolute(path + ".tmp") == OK, "The relay can be retried")

		relay.pressed.emit()
		warning = view.find_child("CampaignColliderDepartureWarning", true, false) as ConfirmationDialog
		_expect(warning.visible and warning.dialog_text.replace("\n", " ").contains(arrivals[next]), "The relay dialog confirms the named arrival")
		warning.get_ok_button().pressed.emit()
		if leg == 0:
			_expect(_button(view, "CampaignTile4_3").tooltip_text == "Light bridge", "An onward relay redraws the map even though the expedition stays active")
			var transferred := campaign.load_checkpoint()
			view.free()
			view = _resume_campaign(progression, path)
			_expect(campaign.load_checkpoint() == transferred, "A saved relay transfer resumes at its new arrival")

	var returned := campaign.load_checkpoint()
	_expect(returned["zone"] == Anchorhouse.ZONE and not returned["collider_expedition"]["active"], "The final beacon returns the party to the Anchorhouse")
	_expect(returned["collider_expedition"]["visits"] == filed["collider_expedition"]["visits"] and returned["accord_circuit"] == filed["accord_circuit"] and returned["progression"] == filed["progression"], "Regular transfers leave verified visits, the filed circuit, and experience intact")
	_expect(not returned["official_rewards_allowed"], "Relays preserve the local-only campaign authority")
	view.free()
	view = _resume_campaign(progression, path)
	_expect(campaign.load_checkpoint() == returned and not _button(view, "CampaignColliderRelay").is_visible_in_tree(), "The normal home return survives resume")
	view.free()

func _test_calitha_relief(progression: ProgressionView, campaign: Campaign, path: String) -> void:
	var legacy: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(path))
	legacy.erase("calitha_relief")
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(legacy))
	var initial := campaign.load_checkpoint()
	var xp: int = initial["progression"]["xp_per_member"]
	var view := _resume_campaign(progression, path)
	var journal := view.find_child("CampaignMentorBriefing", true, false) as Label
	_expect(initial["calitha_relief"] == Relief.AT_DEPOT and journal.is_visible_in_tree() and journal.text.contains("foreman at Varrak"), "A pre-relief save opens the shipment without granting it")

	var infirmary: Array[Vector2i] = [Calitha.TECHNICIAN, Vector2i(1, 1), Vector2i(2, 1), Calitha.INFIRMARY_SHUTTER, Vector2i(3, 0), Calitha.RESERVE_RACK]
	var to_beacon: Array[Vector2i] = [Vector2i(0, 3), Vector2i(0, 4)]
	_depart_collider_route(view, Calitha.ARRIVAL_ID)
	_walk_campaign_tiles(view, infirmary)
	_expect(not _button(view, "CampaignCalithaSpareArray").is_visible_in_tree() and not campaign.use_calitha_spare_array(SpareArray.ACCEPT).get("ok", true), "The repair requires the completed relief delivery")
	var relief := _button(view, "CampaignCalithaQuietSignal")
	_expect(not relief.is_visible_in_tree() and not campaign.use_calitha_action(Relief.DELIVER).get("ok", true), "A normal departure to Calitha cannot deliver the cell")
	_expect(_button(view, "CampaignTile4_0").tooltip_text.contains("Crew berths awaiting relief"), "Calitha shows that the crew berths still need the reserve cell")
	_walk_campaign_tiles(view, [Vector2i(3, 0), Calitha.INFIRMARY_SHUTTER, Vector2i(2, 1), Vector2i(1, 1), Calitha.TECHNICIAN, Vector2i(0, 2)])
	_walk_campaign_tiles(view, to_beacon)
	_button(view, "CampaignColliderExpedition").pressed.emit()

	_depart_collider_route(view, Varrak.ARRIVAL_ID)
	_walk_campaign_tiles(view, [Varrak.FOREMAN])
	_expect(relief.is_visible_in_tree() and relief.text == "Collect the infirmary reserve cell", "Varrak's foreman hands off the shipment")
	relief.pressed.emit()
	_expect(not relief.is_visible_in_tree() and not campaign.use_calitha_action(Relief.COLLECT).get("ok", true), "There is one cell in transit")
	_walk_campaign_tiles(view, [Vector2i(0, 2)])
	_walk_campaign_tiles(view, to_beacon)
	_confirm_collider_relay(view)
	_walk_campaign_tiles(view, to_beacon)
	_button(view, "CampaignColliderExpedition").pressed.emit()
	var recalled := campaign.load_checkpoint()
	_expect(recalled["zone"] == Anchorhouse.ZONE and recalled["calitha_relief"] == Relief.AT_DEPOT and recalled["progression"]["xp_per_member"] == xp, "An early recall returns the cell to the depot without paying the party")

	_depart_collider_route(view, Varrak.ARRIVAL_ID)
	_walk_campaign_tiles(view, [Varrak.FOREMAN])
	relief.pressed.emit()
	_walk_campaign_tiles(view, [Vector2i(0, 2)])
	for leg in range(Circuit.ARRIVALS.size() - 1):
		_walk_campaign_tiles(view, to_beacon)
		if leg == 0:
			var before_relay := FileAccess.get_file_as_string(path)
			_expect(DirAccess.make_dir_absolute(path + ".tmp") == OK, "The test can interrupt a loaded relay")
			_confirm_collider_relay(view)
			_expect(FileAccess.get_file_as_string(path) == before_relay, "An interrupted relay leaves the party and cell at Varrak’s beacon")
			_expect(DirAccess.remove_absolute(path + ".tmp") == OK, "The loaded relay can be retried")
		_confirm_collider_relay(view)
		var carried := campaign.load_checkpoint()
		_expect(carried["calitha_relief"] == Circuit.ARRIVALS[leg + 1] and not carried["collider_expedition"]["surveyed"], "Each confirmed relay moves the cell with the party without needing a survey")
		if leg == 0:
			var saved_leg := FileAccess.get_file_as_string(path)
			var wrong_leg: Dictionary = JSON.parse_string(saved_leg)
			wrong_leg["calitha_relief"] = Calitha.ARRIVAL_ID
			FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(wrong_leg))
			_expect(campaign.load_checkpoint().get("errors", []).has("calitha_relief_checkpoint_invalid"), "A carried cell must match the saved arrival")
			FileAccess.open(path, FileAccess.WRITE).store_string(saved_leg)
			view.free()
			view = _resume_campaign(progression, path)
			_expect(campaign.load_checkpoint() == carried, "Resuming between relays retains the cell")

	_walk_campaign_tiles(view, infirmary)
	relief = _button(view, "CampaignCalithaQuietSignal")
	_expect(relief.is_visible_in_tree() and relief.text == "Install the reserve cell", "The reserve rack accepts the cell after all three relays")
	var before_delivery := FileAccess.get_file_as_string(path)
	_expect(DirAccess.make_dir_absolute(path + ".tmp") == OK, "The test can interrupt the delivery checkpoint")
	relief.pressed.emit()
	_expect(FileAccess.get_file_as_string(path) == before_delivery and relief.is_visible_in_tree() and _button(view, "CampaignTile4_0").tooltip_text.contains("Crew berths awaiting relief"), "An interrupted delivery preserves the carried cell and the unpowered berths")
	_expect(DirAccess.remove_absolute(path + ".tmp") == OK, "The delivery can be retried")
	relief.pressed.emit()
	var delivered := campaign.load_checkpoint()
	_expect(delivered["calitha_relief"] == Relief.DELIVERED and delivered["progression"]["xp_per_member"] == xp + Relief.REPORT_XP, "Installation records the reserve upgrade and grants its rewards once")
	_expect(delivered["collider_expedition"]["visits"] == initial["collider_expedition"]["visits"] and not delivered["official_rewards_allowed"] and not campaign.use_calitha_action(Relief.DELIVER).get("ok", true), "Delivery preserves prior bearings and cannot duplicate rewards")
	_expect(_button(view, "CampaignTile4_0").tooltip_text.contains("Crew berths powered") and not relief.is_visible_in_tree(), "The reserve rack shows that the berths now have power")
	view.free()

	view = _resume_campaign(progression, path)
	journal = view.find_child("CampaignMentorBriefing", true, false) as Label
	_expect(campaign.load_checkpoint() == delivered and journal.text.contains("crew berths are powered"), "The installed cell and berth power survive resume")
	_walk_campaign_tiles(view, [Vector2i(3, 0), Calitha.INFIRMARY_SHUTTER, Vector2i(2, 1), Vector2i(1, 1), Calitha.TECHNICIAN, Vector2i(0, 2)])
	_walk_campaign_tiles(view, to_beacon)
	_button(view, "CampaignColliderExpedition").pressed.emit()
	var returned := campaign.load_checkpoint()
	view.free()
	view = _resume_campaign(progression, path)
	_expect(campaign.load_checkpoint() == returned and returned["zone"] == Anchorhouse.ZONE and returned["calitha_relief"] == Relief.DELIVERED, "Returning home and resuming preserves delivery")
	view.free()

func _test_calitha_species_overload(progression: ProgressionView, path: String) -> void:
	var before_fight: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(path))
	var test_path := path + ".overload"
	for profile in [["arcturian", "", true], ["starseed", "arcturian", true], ["starseed", "human_terran", false], ["StarSeed", "Arcturian", true]]:
		var draft := before_fight.duplicate(true)
		var companion: Dictionary = draft["companion"]
		companion["species_id"] = profile[0]
		companion["origin_selection"] = {} if profile[1].is_empty() else {"physical_species_id": profile[1]}
		companion["starter_allocation"] = {"initiative": Campaign.STARTER_POINTS}
		_write_test_save(test_path, draft)
		var campaign := Campaign.new(progression, test_path)
		var view := _resume_campaign(progression, test_path)
		_button(view, "CampaignCalithaSpareArray").pressed.emit()
		(view.find_child("CampaignCalithaSpareArrayWarning", true, false) as ConfirmationDialog).get_ok_button().pressed.emit()
		var started := campaign.load_checkpoint()
		var battle: Dictionary = started.get("encounter", {})
		var resistant: bool = profile[2]
		_expect(battle.get("id") == Encounter.CALITHA_ARRAY_GUARD_ID and battle.get("active_unit") == "companion", "The alternate species build starts the Array Guard encounter")
		if battle.get("id") != Encounter.CALITHA_ARRAY_GUARD_ID:
			view.free()
			continue
		_expect(started["calitha_spare_array"]["guard"].get("radiant_resistance") == {"hero": false, "companion": resistant}, "The encounter locks the companion’s physical species protection")
		_button(view, "ArchiveTile2_1").pressed.emit()
		_button(view, "ArchiveGuard").pressed.emit()
		_button(view, "ArchiveTile2_0").pressed.emit()
		_button(view, "ArchiveReroutePower").pressed.emit()
		_end_retained_turn(view, campaign, "hero")

		var hit := campaign.load_checkpoint()
		var outcome: Dictionary = hit["encounter"]
		var event: Dictionary = outcome["events"].back()
		_expect(event.get("special", false) and event.get("defender") == "companion" and event["damage"] > 0, "The species trait does not prevent the special attack’s HP damage")
		_expect(event.get("overload_resisted", false) == resistant and outcome["overload"]["active"] == not resistant, "Only the matching physical species prevents Dazzled")
		view.free()

		view = _resume_campaign(progression, test_path)
		var roster := view.find_child("ArchiveRoster", true, false) as Label
		var events := view.find_child("ArchiveEvents", true, false) as Label
		var expected_status := "Radiant overload resistance" if resistant else "Dazzled"
		var expected_event := "resisted the radiant overload" if resistant else "is dazzled"
		_expect(campaign.load_checkpoint() == hit and roster.text.contains(expected_status) and events.text.contains(expected_event), "Save and resume restore the status and its player-facing explanation")
		var special := _button(view, "ArchiveSpecialAttack")
		_expect(not special.disabled and special.text.contains("90% to hit" if resistant else "80% to hit"), "The action forecast reflects the active species status")
		view.free()
		if profile[1] == "human_terran":
			var older: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(test_path))
			older["calitha_spare_array"]["guard"]["rules_version"] = Encounter.SPECIES_HAZARD_RULES_VERSION
			older["calitha_spare_array"]["guard"].erase("radiant_resistance")
			_write_test_save(test_path, older)
			var old: Dictionary = campaign.load_checkpoint()["encounter"]
			_expect(not old.has("overload") and old["special_attack"]["hit_chance"] == 90 and old["units"]["companion"]["hp"] == outcome["units"]["companion"]["hp"], "Version-eight fights retain the same attack damage without the new status")

	DirAccess.remove_absolute(test_path)

func _test_engineer_relay_campaign(progression: ProgressionView, path: String) -> void:
	var before_fight: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(path))
	var test_path := path + ".remote-reroute"
	var creation := OpeningView.new()
	creation.configure(progression, test_path)
	root.add_child(creation)
	_select_option(creation.find_child("CampaignClass", true, false) as OptionButton, Encounter.ENGINEER_CLASS_ID)
	_expect((creation.find_child("CampaignFeedback", true, false) as Label).text.contains("reroute a shield relay"), "The Halls describes the Engineer’s relay ability")
	creation.free()

	before_fight["companion"]["starter_allocation"] = {"initiative": 6, "action_capacity": 1, "health": 1}
	_write_test_save(test_path, before_fight)
	var campaign := Campaign.new(progression, test_path)
	var view := _resume_campaign(progression, test_path)
	_button(view, "CampaignCalithaSpareArray").pressed.emit()
	(view.find_child("CampaignCalithaSpareArrayWarning", true, false) as ConfirmationDialog).get_ok_button().pressed.emit()
	var relay := _button(view, "ArchiveReroutePower")
	var started := campaign.load_checkpoint()
	_expect(started["encounter"]["active_unit"] == "companion" and relay.disabled, "The Engineer initially starts outside a clear link to the relay")
	_button(view, "ArchiveTile2_2").pressed.emit()
	var prepared := campaign.load_checkpoint()
	_expect(prepared["encounter"]["grid"]["remote"] and not relay.disabled and relay.text == "Remote reroute (2 AP)", "The clear two-tile link exposes the remote action and its price")

	var original := FileAccess.get_file_as_string(test_path)
	var earlier: Dictionary = JSON.parse_string(original)
	earlier["calitha_spare_array"]["guard"]["rules_version"] = Encounter.CLASS_ABILITY_RULES_VERSION
	_write_test_save(test_path, earlier)
	var legacy := campaign.load_checkpoint()
	_expect(legacy.get("ok", false) and not legacy["encounter"]["grid"]["can_restore"] and not legacy["encounter"]["grid"].has("remote"), "An older saved Engineer fight keeps its tile-only relay")
	_expect(campaign.combat_command("companion", Encounter.RESTORE_GRID).get("errors", []).has("archive_command_illegal"), "The older fight rejects the remote command")
	FileAccess.open(test_path, FileAccess.WRITE).store_string(original)

	_expect(DirAccess.make_dir_absolute(test_path + ".tmp") == OK, "The test can interrupt a remote reroute save")
	relay.pressed.emit()
	_expect(FileAccess.get_file_as_string(test_path) == original and not relay.disabled, "An interrupted save preserves the shield, action points, and remote action")
	_expect(DirAccess.remove_absolute(test_path + ".tmp") == OK, "Remote rerouting can be retried")
	relay.pressed.emit()
	var opened := campaign.load_checkpoint()
	_expect(opened["encounter"]["grid"]["restored"] and opened["encounter"]["action_budget"]["remaining"] == 1 and opened["encounter"]["units"]["companion"]["y"] == 2, "The action drops the shield and saves its cost without moving the Engineer")
	view.free()

	view = _resume_campaign(progression, test_path)
	var events := view.find_child("ArchiveEvents", true, false) as Label
	_expect(campaign.load_checkpoint() == opened and events.text.contains("Tess rerouted backup power remotely"), "Resume restores the unshielded board, the action points, and the combat log")
	_expect(not _button(view, "ArchiveReroutePower").is_visible_in_tree() and campaign.combat_command("companion", Encounter.RESTORE_GRID).get("errors", []).has("archive_command_illegal"), "Once restored, the relay cannot spend points again")
	view.free()
	DirAccess.remove_absolute(test_path)

func _test_calitha_spare_array(progression: ProgressionView, campaign: Campaign, path: String) -> void:
	var legacy: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(path))
	legacy.erase("calitha_spare_array")
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(legacy))
	var initial := campaign.load_checkpoint()
	var xp: int = initial["progression"]["xp_per_member"]
	_expect(initial["calitha_spare_array"] == SpareArray.INITIAL_PROGRESS and initial["calitha_relief"] == Relief.DELIVERED, "A pre-repair save retains the relief delivery and opens the repair")

	var view := _resume_campaign(progression, path)
	_depart_collider_route(view, Calitha.ARRIVAL_ID)
	_walk_campaign_tiles(view, [Calitha.TECHNICIAN])
	var action := _button(view, "CampaignCalithaSpareArray")
	_expect(action.is_visible_in_tree() and action.text == "Accept The Spare Array", "The technician commissions the spare array repair after relief")
	action.pressed.emit()
	var approach := [Vector2i(1, 3), Calitha.CONSOLE, Calitha.ARRAY_SHUTTER, Vector2i(4, 3)]
	_walk_campaign_tiles(view, approach)
	_expect(_button(view, "CampaignTile4_2").disabled and campaign.move_to(SpareArray.SERVICE_HATCH).get("errors", []).has("calitha_service_hatch_closed"), "The parallel route to the infirmary stays closed")
	_expect(not campaign.use_calitha_action(Therapy.ENTER).get("ok", true), "The Therapy Wards cannot be entered before certification")
	_walk_campaign_tiles(view, [SpareArray.DECK])
	var before_battle := FileAccess.get_file_as_string(path)
	_test_calitha_species_overload(progression, path)
	_test_engineer_relay_campaign(progression, path)
	_expect(action.is_visible_in_tree() and campaign.use_calitha_spare_array(SpareArray.START).get("errors", []).has("calitha_spare_array_requires_confirmation"), "The Array Guard requires fight confirmation")
	action.pressed.emit()
	var warning := view.find_child("CampaignCalithaSpareArrayWarning", true, false) as ConfirmationDialog
	_expect(warning.visible and warning.dialog_text.replace("\n", " ").contains("marked deck relay") and warning.dialog_text.replace("\n", " ").contains("regroup at the station technician"), "The warning explains the tactical relay and defeat consequence")
	warning.get_cancel_button().pressed.emit()
	_expect(FileAccess.get_file_as_string(path) == before_battle, "Canceling leaves the party on the observation deck")
	_expect(DirAccess.make_dir_absolute(path + ".tmp") == OK, "The test can interrupt the battle checkpoint")
	action.pressed.emit()
	warning.get_ok_button().pressed.emit()
	_expect(FileAccess.get_file_as_string(path) == before_battle and action.is_visible_in_tree(), "A failed battle start preserves the observation deck checkpoint")
	_expect(DirAccess.remove_absolute(path + ".tmp") == OK, "The fight can be retried")
	action.pressed.emit()
	warning.get_ok_button().pressed.emit()
	var deployed := campaign.load_checkpoint()
	var battle: Dictionary = deployed["encounter"]
	var hero_hp: int = deployed["calitha_spare_array"]["guard"]["party_stats"]["hero"]["health"]
	_expect(battle["id"] == Encounter.CALITHA_ARRAY_GUARD_ID and battle["units"]["hero"]["max_hp"] == hero_hp, "The new fight uses the locked party build")
	_expect(not battle["grid"]["restored"] and battle["grid"]["relay"] == Encounter.CALITHA_ARRAY_RELAY and _button(view, "ArchiveStrike").disabled, "The guard starts protected by the deck relay")
	_expect(campaign.combat_command(battle["active_unit"], Encounter.RESTORE_GRID).get("errors", []).has("archive_command_illegal"), "Backup power cannot be routed from the starting tile")
	var active_save := FileAccess.get_file_as_string(path)
	var invalid: Dictionary = JSON.parse_string(active_save)
	invalid["calitha_spare_array"]["guard"]["returned"] = true
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(invalid))
	_expect(campaign.load_checkpoint().get("errors", []).has("calitha_spare_array_checkpoint_invalid"), "Certification requires a replayed victory")
	FileAccess.open(path, FileAccess.WRITE).store_string(active_save)

	for turn in range(48):
		if battle["status"] != "active":
			break
		_button(view, "ArchiveGuard").pressed.emit()
		battle = campaign.load_checkpoint()["encounter"]
	var defeated := campaign.load_checkpoint()
	_expect(battle["status"] in ["defeated", "withdrawn"] and defeated["travel"]["cell"] == {"x": Calitha.TECHNICIAN.x, "y": Calitha.TECHNICIAN.y} and defeated["progression"]["xp_per_member"] == xp, "An unsuccessful fight regroups at the technician without paying out")

	_walk_campaign_tiles(view, approach)
	_walk_campaign_tiles(view, [SpareArray.DECK])
	_expect(action.text == "Retry the Array Guard", "The deck offers a retry")
	action.pressed.emit()
	warning.get_ok_button().pressed.emit()
	var retry := campaign.load_checkpoint()
	_expect(retry["encounter"]["units"]["hero"]["max_hp"] == hero_hp and not retry["encounter"]["grid"]["restored"], "A retry deploys the party against a freshly shielded guard")
	var relay_tile := _button(view, "ArchiveTile2_0")
	if relay_tile.disabled:
		_button(view, "ArchiveGuard").pressed.emit()
	_expect(not relay_tile.disabled and relay_tile.tooltip_text.contains("relay"), "The tactical board marks the reachable backup relay")
	relay_tile.pressed.emit()
	var relay_actor: String = campaign.load_checkpoint()["encounter"]["active_unit"]
	_button(view, "ArchiveReroutePower").pressed.emit()
	_end_retained_turn(view, campaign, relay_actor)
	var exposed := campaign.load_checkpoint()
	_expect(exposed["encounter"]["grid"]["restored"], "Routing backup power drops the Array Guard shield")
	view.free()
	view = _resume_campaign(progression, path)
	_expect(campaign.load_checkpoint() == exposed, "The unshielded guard and exact tactical turn survive resume")

	_fight_toward_opponent(view, campaign)
	var won := campaign.load_checkpoint()
	_expect(Campaign.encounter_status(won, Encounter.CALITHA_ARRAY_GUARD_ID) == "won" and _button(view, "CampaignTile4_2").disabled and won["progression"]["xp_per_member"] == xp, "Victory needs technician certification before opening the hatch or paying out")

	_walk_campaign_tiles(view, [Vector2i(4, 3), Calitha.ARRAY_SHUTTER, Calitha.CONSOLE, Vector2i(1, 3), Calitha.TECHNICIAN])
	action = _button(view, "CampaignCalithaSpareArray")
	_expect(action.is_visible_in_tree() and action.text == "Certify the spare array", "The technician can certify the replayed victory")
	var before_certification := FileAccess.get_file_as_string(path)
	_expect(DirAccess.make_dir_absolute(path + ".tmp") == OK, "The test can interrupt certification")
	action.pressed.emit()
	_expect(FileAccess.get_file_as_string(path) == before_certification and action.is_visible_in_tree(), "Interrupted certification leaves the reward and shortcut pending")
	_expect(DirAccess.remove_absolute(path + ".tmp") == OK, "Certification can be retried")
	action.pressed.emit()
	var certified := campaign.load_checkpoint()
	_expect(SpareArray.certified(certified["calitha_spare_array"]) and certified["progression"]["xp_per_member"] == xp + SpareArray.REPORT_XP, "Certification grants the local XP once")
	_expect(not certified["official_rewards_allowed"] and not campaign.use_calitha_spare_array(SpareArray.FILE).get("ok", true), "Certification cannot duplicate rewards")
	_walk_campaign_tiles(view, approach)
	_walk_campaign_tiles(view, [SpareArray.SERVICE_HATCH, SpareArray.SERVICE_CATWALK])
	var on_catwalk := campaign.load_checkpoint()
	view.free()
	view = _resume_campaign(progression, path)
	_expect(campaign.load_checkpoint() == on_catwalk, "The certified shortcut supports saving and resuming on the catwalk")
	_walk_campaign_tiles(view, [Calitha.RESERVE_RACK])
	_expect(campaign.load_checkpoint()["travel"]["cell"] == {"x": Calitha.RESERVE_RACK.x, "y": Calitha.RESERVE_RACK.y} and _button(view, "CampaignTile4_0").tooltip_text.contains("Crew berths powered"), "The shortcut connects directly to the powered crew berths")
	view.free()

func _test_calitha_therapy_wards(progression: ProgressionView, campaign: Campaign, path: String) -> void:
	var legacy: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(path))
	legacy.erase("calitha_therapy_wards")
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(legacy))
	var initial := campaign.load_checkpoint()
	var xp: int = initial["progression"]["xp_per_member"]
	_expect(initial["calitha_therapy_wards"] == Therapy.INITIAL_PROGRESS and SpareArray.certified(initial["calitha_spare_array"]), "A pre-ward save keeps the certified hatch and starts with isolated feeds")
	_expect(not campaign.use_calitha_action(Therapy.ENTER).get("ok", true), "Entering requires reaching the certified service hatch")
	var view := _resume_campaign(progression, path)
	var action := _button(view, "CampaignCalithaQuietSignal")
	_walk_campaign_tiles(view, [SpareArray.SERVICE_CATWALK, SpareArray.SERVICE_HATCH])
	_expect(action.is_visible_in_tree() and action.text == "Enter the Therapy Wards", "The repaired hatch offers the new zone")
	action.pressed.emit()
	var entered := campaign.load_checkpoint()
	var heading := view.find_child("CampaignHeading", true, false) as Label
	_expect(entered["zone"] == Therapy.ZONE and heading.text == "Therapy Wards" and entered["collider_expedition"] == initial["collider_expedition"], "The new ward map preserves the Calitha expedition")
	_expect(action.text == "Return to Calitha Light Station", "The safe return is available at the entry")
	_walk_campaign_tiles(view, [Therapy.SWITCHBOARD])
	_expect(not campaign.use_calitha_action(Therapy.BALANCE).get("ok", true) and _button(view, "CampaignTile2_1").disabled, "The isolation gate needs both readings and a balanced feed")
	_expect(not campaign.use_calitha_action(Therapy.LEAVE).get("ok", true), "Leaving requires reaching the return hatch")
	_walk_campaign_tiles(view, [Therapy.LIGHT_BATH])
	_expect(campaign.move_to(Therapy.THERAPY_GATE).get("errors", []).has("calitha_ward_passage_unpowered"), "Movement rejects an unpowered ward gate")
	_walk_campaign_tiles(view, [Therapy.SWITCHBOARD])
	var alternate := _button(view, "CampaignCalithaAlternate")
	_expect(action.text == "Power the therapy cell" and alternate.is_visible_in_tree() and alternate.text == "Power the records ward", "The switchboard offers either reading first")
	alternate.pressed.emit()
	_expect(_button(view, "CampaignTile2_0").disabled and not _button(view, "CampaignTile2_2").tooltip_text.contains("Route power"), "Power opens the selected branch only")
	_walk_campaign_tiles(view, [Vector2i(1, 2), Therapy.RECORDS_GATE, Therapy.RECORDS_WARD])
	_expect(action.text == "Log the records ward reading", "The powered records ward offers its reading")
	action.pressed.emit()
	var recorded := campaign.load_checkpoint()
	_expect(recorded["calitha_therapy_wards"]["records_read"] and not recorded["calitha_therapy_wards"]["therapy_read"] and recorded["progression"]["xp_per_member"] == xp, "A partial log is saved without awarding XP")
	var partial_save := FileAccess.get_file_as_string(path)
	var invalid: Dictionary = JSON.parse_string(partial_save)
	invalid["calitha_therapy_wards"]["feed"] = Therapy.THERAPY_FEED
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(invalid))
	_expect(campaign.load_checkpoint().get("errors", []).has("calitha_therapy_wards_checkpoint_invalid"), "A saved party cannot occupy a ward whose feed is closed")
	FileAccess.open(path, FileAccess.WRITE).store_string(partial_save)
	view.free()

	view = _resume_campaign(progression, path)
	action = _button(view, "CampaignCalithaQuietSignal")
	_expect(campaign.load_checkpoint() == recorded, "The partial reading, feed, and position survive resume")
	_walk_campaign_tiles(view, [Therapy.RECORDS_GATE, Vector2i(1, 2), Therapy.SWITCHBOARD, Therapy.ENTRY])
	action.pressed.emit()
	var returned := campaign.load_checkpoint()
	_expect(returned["zone"] == Expedition.ZONE and returned["travel"]["cell"] == {"x": SpareArray.SERVICE_HATCH.x, "y": SpareArray.SERVICE_HATCH.y} and returned["calitha_therapy_wards"] == recorded["calitha_therapy_wards"], "Safe return places the party at the hatch and preserves partial work")
	action.pressed.emit()
	_walk_campaign_tiles(view, [Therapy.SWITCHBOARD])
	_expect(action.text == "Power the therapy cell", "Reentering offers the remaining feed")
	action.pressed.emit()
	_walk_campaign_tiles(view, [Therapy.LIGHT_BATH, Therapy.THERAPY_GATE, Therapy.THERAPY_CELL])
	action.pressed.emit()
	_expect(campaign.load_checkpoint()["calitha_therapy_wards"]["therapy_read"] and _button(view, "CampaignTile2_1").disabled, "Both readings still need an explicit balance at the switchboard")
	_walk_campaign_tiles(view, [Therapy.THERAPY_GATE, Therapy.LIGHT_BATH, Therapy.SWITCHBOARD])
	_expect(action.text == "Balance the ward feeds", "The readings unlock balancing")
	action.pressed.emit()
	_walk_campaign_tiles(view, [Therapy.ISOLATION_GATE, Vector2i(3, 1), Vector2i(4, 1), Therapy.MONITOR])
	_expect(action.is_visible_in_tree() and action.text == "Recommission the Therapy Wards", "Balancing opens the isolation monitor")
	var before_commission := FileAccess.get_file_as_string(path)
	_expect(DirAccess.make_dir_absolute(path + ".tmp") == OK, "The test can interrupt recommissioning")
	action.pressed.emit()
	_expect(FileAccess.get_file_as_string(path) == before_commission and action.is_visible_in_tree(), "An interrupted write preserves the unclaimed reading and the action")
	_expect(DirAccess.remove_absolute(path + ".tmp") == OK, "Recommissioning can be retried")
	action.pressed.emit()
	var commissioned := campaign.load_checkpoint()
	_expect(commissioned["calitha_therapy_wards"]["commissioned"] and commissioned["progression"]["xp_per_member"] == xp + Therapy.REPORT_XP and not commissioned["official_rewards_allowed"], "The recommissioned wards grant the local reward once")
	_expect(not campaign.use_calitha_action(Therapy.COMMISSION).get("ok", true), "The monitor cannot grant a duplicate reward")
	view.free()

	view = _resume_campaign(progression, path)
	var journal := view.find_child("CampaignMentorBriefing", true, false) as Label
	_expect(campaign.load_checkpoint() == commissioned and journal.text.contains("back in service"), "Recommissioning and the open route survive resume")
	_walk_campaign_tiles(view, [Vector2i(4, 1), Vector2i(3, 1), Therapy.ISOLATION_GATE, Therapy.SWITCHBOARD, Therapy.ENTRY])
	_button(view, "CampaignCalithaQuietSignal").pressed.emit()
	var finished := campaign.load_checkpoint()
	_expect(finished["zone"] == Expedition.ZONE and finished["collider_expedition"] == initial["collider_expedition"] and finished["calitha_therapy_wards"] == commissioned["calitha_therapy_wards"], "Leaving the finished wards preserves the confirmed Calitha route and repair")
	view.free()

func _depart_collider_route(view: OpeningView, arrival_id: String) -> void:
	_walk_campaign_tiles(view, [Vector2i(1, 2), Anchorhouse.TEST_PAD])
	var options := view.find_child("CampaignColliderExpeditionRoute", true, false) as OptionButton
	options.item_selected.emit(_collider_route_index(options, arrival_id))
	_button(view, "CampaignColliderExpedition").pressed.emit()
	var warning := view.find_child("CampaignColliderDepartureWarning", true, false) as ConfirmationDialog
	warning.get_ok_button().pressed.emit()

func _confirm_collider_relay(view: OpeningView) -> void:
	_button(view, "CampaignColliderRelay").pressed.emit()
	var warning := view.find_child("CampaignColliderDepartureWarning", true, false) as ConfirmationDialog
	warning.get_ok_button().pressed.emit()

func _collider_route_index(options: OptionButton, arrival_id: String) -> int:
	for index in range(options.item_count):
		if options.get_item_metadata(index) == arrival_id:
			return index
	_expect(false, "The pad offers the approved route to %s" % arrival_id)
	return -1

func _test_stonebriar_waybill(progression: ProgressionView, campaign: Campaign, path: String, view: OpeningView) -> OpeningView:
	var legacy: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(path))
	legacy.erase("stonebriar_waybill")
	var legacy_cart := legacy.duplicate(true)
	legacy_cart["travel"]["cell"] = {"x": Waybill.FREIGHT_CART.x, "y": Waybill.FREIGHT_CART.y}
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(legacy_cart))
	_expect(campaign.load_checkpoint().get("ok", false) and not campaign.use_stonebriar_waybill(Waybill.RECOVER).get("ok", true), "An older save at the freight cart can resume with its cargo still guarded")
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(legacy))
	view.free()
	view = _resume_campaign(progression, path)
	var previous := campaign.load_checkpoint()
	var previous_xp: int = previous["progression"]["xp_per_member"]
	_expect(previous["stonebriar_waybill"] == Waybill.INITIAL_PROGRESS and Campaign.at_stonebriar_expedition(previous), "Older Stonebriar arrival saves initialize the waybill without changing the expedition")
	_expect(not campaign.use_stonebriar_waybill(Waybill.ACCEPT).get("ok", true), "Only the Freehold Warden offers the waybill")
	var approach := [Vector2i(1, 3), Vector2i(2, 3), Vector2i(3, 3), Waybill.ROADBLOCK]
	var return_road := [Vector2i(3, 3), Vector2i(2, 3), Vector2i(1, 3), Waybill.WARDEN]
	_walk_campaign_tiles(view, [Waybill.WARDEN])
	_walk_campaign_tiles(view, approach)
	_expect(not _button(view, "CampaignStonebriarWaybill").is_visible_in_tree() and not campaign.use_stonebriar_waybill(Waybill.CHALLENGE, true).get("ok", true), "The toll raider encounter requires the Warden's quest")
	_walk_campaign_tiles(view, return_road)
	var action := _button(view, "CampaignStonebriarWaybill")
	_expect(action.is_visible_in_tree() and action.text == "Accept the missing waybill quest", "The wayhouse offers Stonebriar's first expedition quest")
	action.pressed.emit()
	_walk_campaign_tiles(view, approach)
	_expect(campaign.use_stonebriar_waybill(Waybill.CHALLENGE).get("errors", []).has("stonebriar_road_requires_confirmation"), "The encounter discloses the risk before starting")
	var warning := view.find_child("CampaignStonebriarWaybillWarning", true, false) as ConfirmationDialog
	var before_warning := FileAccess.get_file_as_string(path)
	action.pressed.emit()
	_expect(warning.visible and warning.dialog_text.replace("\n", " ").contains("rubble") and warning.dialog_text.replace("\n", " ").contains("wayhouse"), "The breach warning explains terrain and retreat")
	warning.get_cancel_button().pressed.emit()
	_expect(FileAccess.get_file_as_string(path) == before_warning, "Cancelling keeps the accepted quest outside combat")
	action.pressed.emit()
	warning.get_ok_button().pressed.emit()

	var clear := _button(view, "CampaignClearQuarryRubble")
	if clear.disabled:
		_button(view, "ArchiveGuard").pressed.emit()
	var fight: Dictionary = campaign.load_checkpoint()["encounter"]
	_expect(fight["id"] == Encounter.STONEBRIAR_TOLL_RAIDER_ID and fight["rubble"]["present"] and not clear.disabled, "The active party member can clear the blocked lane")
	clear.pressed.emit()
	fight = campaign.load_checkpoint()["encounter"]
	for turn in range(48):
		if fight["status"] != "active":
			break
		_button(view, "ArchiveGuard").pressed.emit()
		fight = campaign.load_checkpoint()["encounter"]
	var lost := campaign.load_checkpoint()
	_expect(fight["status"] == "defeated" and lost["travel"]["cell"] == {"x": Waybill.WARDEN.x, "y": Waybill.WARDEN.y} and lost["progression"]["xp_per_member"] == previous_xp, "Defeat sends the party to the wayhouse without paying out")
	_walk_campaign_tiles(view, approach)
	_expect(action.is_visible_in_tree() and action.text.contains("Retry"), "The party can retry the toll raider")
	action.pressed.emit()
	warning.get_ok_button().pressed.emit()
	if clear.disabled:
		_button(view, "ArchiveGuard").pressed.emit()
	var before_clear := FileAccess.get_file_as_string(path)
	_expect(DirAccess.make_dir_absolute(path + ".tmp") == OK, "The test can interrupt clearing the rubble")
	clear.pressed.emit()
	_expect(FileAccess.get_file_as_string(path) == before_clear and clear.is_visible_in_tree(), "A failed clear preserves the tactical turn and rubble")
	_expect(DirAccess.remove_absolute(path + ".tmp") == OK, "The rubble clear can be retried")
	clear.pressed.emit()
	var opened := campaign.load_checkpoint()
	_expect(not opened["encounter"]["rubble"]["present"] and opened["encounter"]["events"].any(func(event): return event.has("cleared_rubble_by")), "Clearing the rubble opens the lane and advances the turn")
	view.free()

	view = _resume_campaign(progression, path)
	_expect(campaign.load_checkpoint() == opened and not _button(view, "CampaignClearQuarryRubble").visible, "The opened lane and tactical turn replay exactly after resume")
	_fight_toward_opponent(view, campaign)
	var won := campaign.load_checkpoint()
	_expect(Campaign.encounter_status(won, Encounter.STONEBRIAR_TOLL_RAIDER_ID) == "won" and won["progression"]["xp_per_member"] == previous_xp, "Defeating the raider clears the cart without granting the report reward")
	_walk_campaign_tiles(view, [Vector2i(5, 3), Waybill.FREIGHT_CART])
	action = _button(view, "CampaignStonebriarWaybill")
	_expect(action.is_visible_in_tree() and action.text == "Recover the freight waybill", "The cleared road exposes the cart's waybill")
	action.pressed.emit()
	var found := campaign.load_checkpoint()
	_expect(found["stonebriar_waybill"]["waybill_found"] and found["progression"]["xp_per_member"] == previous_xp, "Recovering the document leaves the reward pending")
	view.free()

	var found_save := FileAccess.get_file_as_string(path)
	var invalid: Dictionary = JSON.parse_string(found_save)
	invalid["stonebriar_waybill"]["toll_raider"] = {}
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(invalid))
	_expect(campaign.load_checkpoint().get("errors", []).has("stonebriar_waybill_checkpoint_invalid"), "The recovered waybill requires a replayed raider victory")
	FileAccess.open(path, FileAccess.WRITE).store_string(found_save)
	view = _resume_campaign(progression, path)
	_expect(campaign.load_checkpoint() == found, "The freight document and cleared lane survive resume")
	_walk_campaign_tiles(view, [Vector2i(5, 3), Waybill.ROADBLOCK])
	_walk_campaign_tiles(view, return_road)
	action = _button(view, "CampaignStonebriarWaybill")
	_expect(action.is_visible_in_tree() and action.text == "Return the waybill to the Warden", "The Warden accepts the freight receipt")
	var before_report := FileAccess.get_file_as_string(path)
	_expect(DirAccess.make_dir_absolute(path + ".tmp") == OK, "The test can interrupt reporting the waybill")
	action.pressed.emit()
	_expect(FileAccess.get_file_as_string(path) == before_report and action.is_visible_in_tree(), "An interrupted report pays nothing and remains available")
	_expect(DirAccess.remove_absolute(path + ".tmp") == OK, "The waybill report can be retried")
	action.pressed.emit()
	var reported := campaign.load_checkpoint()
	_expect(reported["stonebriar_waybill"]["reported"] and reported["progression"]["xp_per_member"] == previous_xp + Waybill.REPORT_XP and not reported["official_rewards_allowed"], "Returning the waybill grants the local XP once")
	_expect(not campaign.use_stonebriar_waybill(Waybill.REPORT).get("ok", true), "The Warden cannot pay twice for the waybill")

	_walk_campaign_tiles(view, [Vector2i(0, 2), Vector2i(0, 3), Vector2i(0, 4)])
	_button(view, "CampaignColliderExpedition").pressed.emit()
	var home := campaign.load_checkpoint()
	_expect(home["zone"] == Anchorhouse.ZONE and home["stonebriar_waybill"] == reported["stonebriar_waybill"], "Returning through the Collider preserves the quest receipt")
	view.free()

	view = _resume_campaign(progression, path)
	_expect(campaign.load_checkpoint() == home and home["progression"]["xp_per_member"] == previous_xp + Waybill.REPORT_XP, "The completed quest and XP survive a home checkpoint")
	_walk_campaign_tiles(view, [Vector2i(1, 2), Anchorhouse.TEST_PAD])
	_button(view, "CampaignColliderExpedition").pressed.emit()
	var departure := view.find_child("CampaignColliderDepartureWarning", true, false) as ConfirmationDialog
	departure.get_ok_button().pressed.emit()
	_walk_campaign_tiles(view, [Waybill.WARDEN])
	var journal := view.find_child("CampaignMentorBriefing", true, false) as Label
	_expect(journal.text.contains("The Warden released the caravan") and not _button(view, "CampaignStonebriarWaybill").is_visible_in_tree(), "Revisiting Stonebriar keeps the Warden's receipt filed")
	_walk_campaign_tiles(view, [Vector2i(0, 2)])
	return view

func _test_asterion_procession(progression: ProgressionView, campaign: Campaign, path: String, view: OpeningView) -> OpeningView:
	var legacy: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(path))
	legacy.erase("asterion_procession")
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(legacy))
	view.free()
	view = _resume_campaign(progression, path)
	var previous := campaign.load_checkpoint()
	var previous_xp: int = previous["progression"]["xp_per_member"]
	_expect(previous["asterion_procession"] == Procession.INITIAL_PROGRESS and Campaign.at_asterion_arrival(previous), "Older Asterion arrivals initialize the procession without changing the expedition")
	_expect(not campaign.use_asterion_procession(Procession.ACCEPT).get("ok", true), "Only the Oracle Keeper offers the procession quest")
	_walk_campaign_tiles(view, [Procession.KEEPER])
	_expect(not _button(view, "CampaignVeilcourtPetition").is_visible_in_tree() and not campaign.use_veilcourt_petition(Petition.ACCEPT).get("ok", true), "The same tile at another arrival cannot start the Veilcourt petition")
	_expect(not _button(view, "CampaignStonebriarWaybill").is_visible_in_tree() and not campaign.use_stonebriar_waybill(Waybill.ACCEPT).get("ok", true), "The Oracle Keeper cannot offer the Stonebriar quest")
	var action := _button(view, "CampaignAsterionProcession")
	_expect(action.is_visible_in_tree() and action.text == "Accept the Disputed Procession", "The Oracle Keeper offers the first Asterion Collider quest")
	action.pressed.emit()
	var trail := [Vector2i(1, 3), Vector2i(2, 3), Vector2i(3, 3), Vector2i(4, 3), Vector2i(5, 3), Vector2i(5, 2)]
	_walk_campaign_tiles(view, trail)
	var survey := _button(view, "CampaignColliderExpedition")
	_expect(survey.is_visible_in_tree() and action.text == "Enter the Oracle Precinct", "The new quest and the original arrival survey can both be played at the post")
	survey.pressed.emit()
	action.pressed.emit()
	var entered := campaign.load_checkpoint()
	_expect(entered["zone"] == Procession.ZONE and entered["collider_expedition"]["surveyed"], "The precinct is part of the active expedition and retains the arrival survey")
	_walk_campaign_tiles(view, [Vector2i(1, 2), Procession.STEWARD])
	_expect(not action.is_visible_in_tree() and not campaign.use_asterion_procession(Procession.REOPEN_PROCESSION, true).get("ok", true), "The steward requires both records before issuing a permit")
	_walk_campaign_tiles(view, [Vector2i(2, 1)])
	_expect(_button(view, "CampaignTile3_1").disabled and campaign.move_to(Procession.PROCESSION_GATE).get("errors", []).has("asterion_precinct_gate_closed"), "Neither lane can be used before the steward issues a permit")
	_walk_campaign_tiles(view, [Procession.STOA_LEDGER])
	_expect(action.is_visible_in_tree() and action.text == "Read the stoa ledger", "The stoa charter is readable on site")
	action.pressed.emit()
	var charter := campaign.load_checkpoint()
	_expect(charter["asterion_procession"]["ledger_read"] and not charter["asterion_procession"]["slate_read"], "The journal tracks the charter and watch evidence separately")
	view.free()

	view = _resume_campaign(progression, path)
	_expect(campaign.load_checkpoint() == charter, "The partial inquiry and precinct position survive resume")
	_walk_campaign_tiles(view, [Vector2i(1, 2), Procession.WATCH_SLATE])
	action = _button(view, "CampaignAsterionProcession")
	_expect(action.is_visible_in_tree() and action.text == "Read the watch slate", "The watch station supplies the current restrictions")
	action.pressed.emit()
	_walk_campaign_tiles(view, [Vector2i(1, 2), Procession.STEWARD])
	var alternate := _button(view, "CampaignAsterionProcessionAlternate")
	var warning := view.find_child("CampaignAsterionProcessionWarning", true, false) as ConfirmationDialog
	var before_choice := FileAccess.get_file_as_string(path)
	_expect(action.is_visible_in_tree() and alternate.is_visible_in_tree(), "The two records expose both lawful permits")
	_expect(campaign.use_asterion_procession(Procession.REOPEN_PROCESSION).get("errors", []).has("asterion_permit_requires_confirmation"), "The steward requires confirmation before issuing a binding permit")
	action.pressed.emit()
	_expect(warning.visible and warning.dialog_text.replace("\n", " ").contains("witness record") and warning.dialog_text.replace("\n", " ").contains("procession lane only"), "The processional permit explains its public record and effects on access")
	warning.get_cancel_button().pressed.emit()
	_expect(FileAccess.get_file_as_string(path) == before_choice, "Cancelling a permit keeps both options")
	_expect(DirAccess.make_dir_absolute(path + ".tmp") == OK, "The test can interrupt permit issuance")
	action.pressed.emit()
	warning.get_ok_button().pressed.emit()
	_expect(FileAccess.get_file_as_string(path) == before_choice and action.is_visible_in_tree() and alternate.is_visible_in_tree(), "A failed permit write preserves the evidence and both options")
	_expect(DirAccess.remove_absolute(path + ".tmp") == OK, "The steward can issue the permit again")
	action.pressed.emit()
	warning.get_ok_button().pressed.emit()
	_expect(campaign.load_checkpoint()["asterion_procession"]["decision"] == Procession.REOPEN_PROCESSION and not alternate.is_visible_in_tree() and not campaign.use_asterion_procession(Procession.USE_WATCH_DETOUR, true).get("ok", true), "The public permit binds the choice once")
	_walk_campaign_tiles(view, [Vector2i(2, 3)])
	_expect(_button(view, "CampaignTile3_3").disabled and not campaign.move_to(Procession.WATCH_GATE).get("ok", true), "The public permit keeps the watch gate closed")
	_walk_campaign_tiles(view, [Procession.STEWARD, Vector2i(2, 1), Procession.PROCESSION_GATE, Vector2i(4, 1)])
	var published := campaign.load_checkpoint()
	var published_save := FileAccess.get_file_as_string(path)
	view.free()

	view = _resume_campaign(progression, path)
	_expect(campaign.load_checkpoint() == published, "The public permit and far-side crossing survive resume")
	view.free()
	var invalid: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(path))
	invalid["asterion_procession"]["decision"] = ""
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(invalid))
	_expect(campaign.load_checkpoint().get("errors", []).has("asterion_precinct_gate_closed"), "A far-side checkpoint requires an issued permit")
	FileAccess.open(path, FileAccess.WRITE).store_string(published_save)
	view = _resume_campaign(progression, path)
	view = _finish_asterion_permit(progression, campaign, path, view, Procession.PROCESSION_GATE, previous_xp)
	view.free()

	FileAccess.open(path, FileAccess.WRITE).store_string(before_choice)
	view = _resume_campaign(progression, path)
	alternate = _button(view, "CampaignAsterionProcessionAlternate")
	warning = view.find_child("CampaignAsterionProcessionWarning", true, false) as ConfirmationDialog
	alternate.pressed.emit()
	_expect(warning.visible and warning.dialog_text.replace("\n", " ").contains("watch gate and ledger") and warning.dialog_text.replace("\n", " ").contains("public lane closed"), "The watch permit explains its different record and route")
	warning.get_ok_button().pressed.emit()
	_expect(campaign.load_checkpoint()["asterion_procession"]["decision"] == Procession.USE_WATCH_DETOUR, "The alternate issue opens the watch detour")
	_walk_campaign_tiles(view, [Vector2i(2, 1)])
	_expect(_button(view, "CampaignTile3_1").disabled and not campaign.move_to(Procession.PROCESSION_GATE).get("ok", true), "The watch permit keeps the public gate closed")
	_walk_campaign_tiles(view, [Procession.STEWARD, Vector2i(2, 3), Procession.WATCH_GATE, Vector2i(4, 3)])
	return _finish_asterion_permit(progression, campaign, path, view, Procession.WATCH_GATE, previous_xp)

func _finish_asterion_permit(progression: ProgressionView, campaign: Campaign, path: String, view: OpeningView, gate: Vector2i, previous_xp: int) -> OpeningView:
	var lane := gate.y
	_walk_campaign_tiles(view, [Vector2i(5, lane), Vector2i(5, 2), Procession.SHRINE_REGISTER])
	var action := _button(view, "CampaignAsterionProcession")
	_expect(action.is_visible_in_tree() and action.text == "Record the permit at the shrine", "The chosen gate reaches the shrine register")
	action.pressed.emit()
	var registered := campaign.load_checkpoint()
	_expect(registered["asterion_procession"]["permit_recorded"] and registered["progression"]["xp_per_member"] == previous_xp, "Stamping the permit leaves the reward pending")
	view.free()

	view = _resume_campaign(progression, path)
	_expect(campaign.load_checkpoint() == registered, "The stamped permit and chosen route survive resume")
	_walk_campaign_tiles(view, [Vector2i(5, 2), Vector2i(5, lane), Vector2i(4, lane), gate, Vector2i(2, lane), Vector2i(1, lane), Vector2i(1, 2), Procession.ENTRY])
	action = _button(view, "CampaignAsterionProcession")
	action.pressed.emit()
	var returned := campaign.load_checkpoint()
	_expect(Campaign.at_asterion_arrival(returned) and returned["travel"]["cell"] == {"x": 5, "y": 2} and returned["collider_expedition"]["surveyed"], "Leaving the precinct restores the survey post and active arrival proof")
	_walk_campaign_tiles(view, [Vector2i(5, 3), Vector2i(4, 3), Vector2i(3, 3), Vector2i(2, 3), Vector2i(1, 3), Procession.KEEPER])
	_expect(action.is_visible_in_tree() and action.text == "Give the permit to the Oracle Keeper", "The Keeper accepts the stamped permit")
	var before_report := FileAccess.get_file_as_string(path)
	_expect(DirAccess.make_dir_absolute(path + ".tmp") == OK, "The test can interrupt reporting the permit")
	action.pressed.emit()
	_expect(FileAccess.get_file_as_string(path) == before_report and action.is_visible_in_tree(), "An interrupted report keeps the permit and XP pending")
	_expect(DirAccess.remove_absolute(path + ".tmp") == OK, "The permit report can be retried")
	action.pressed.emit()
	var reported := campaign.load_checkpoint()
	_expect(reported["asterion_procession"]["reported"] and reported["progression"]["xp_per_member"] == previous_xp + Procession.REPORT_XP and not reported["official_rewards_allowed"], "The Keeper awards the local XP once")
	_expect(not campaign.use_asterion_procession(Procession.REPORT).get("ok", true), "The procession reward cannot be repeated")

	_walk_campaign_tiles(view, [Vector2i(0, 2), Vector2i(0, 3), Vector2i(0, 4)])
	_button(view, "CampaignColliderExpedition").pressed.emit()
	var home := campaign.load_checkpoint()
	_expect(home["zone"] == Anchorhouse.ZONE and home["collider_expedition"]["visits"][Procession.ARRIVAL_ID] == Expedition.VERIFIED and home["asterion_procession"] == reported["asterion_procession"], "The Collider return preserves the permit and surveyed round trip")
	view.free()

	view = _resume_campaign(progression, path)
	_expect(campaign.load_checkpoint() == home and home["progression"]["xp_per_member"] == previous_xp + Procession.REPORT_XP, "The filed permit and XP survive a home checkpoint")
	_walk_campaign_tiles(view, [Vector2i(1, 2), Anchorhouse.TEST_PAD])
	_button(view, "CampaignColliderExpedition").pressed.emit()
	var departure := view.find_child("CampaignColliderDepartureWarning", true, false) as ConfirmationDialog
	departure.get_ok_button().pressed.emit()
	_walk_campaign_tiles(view, [Procession.KEEPER])
	var journal := view.find_child("CampaignMentorBriefing", true, false) as Label
	var outcome := "witness record is posted" if gate == Procession.PROCESSION_GATE else "watch escorts the procession"
	_expect(journal.text.contains(outcome) and not _button(view, "CampaignAsterionProcession").is_visible_in_tree(), "The Keeper remembers the chosen permit on revisit")
	_walk_campaign_tiles(view, [Vector2i(0, 2)])
	return view

func _test_veilcourt_petition(progression: ProgressionView, campaign: Campaign, path: String) -> void:
	var legacy: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(path))
	legacy.erase("veilcourt_petition")
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(legacy))
	var previous := campaign.load_checkpoint()
	_expect(previous.get("ok", false) and previous["veilcourt_petition"] == Petition.INITIAL_PROGRESS, "Older Veilcourt round trips load with an unstarted petition")
	var previous_xp: int = previous["progression"]["xp_per_member"]

	var view := _resume_campaign(progression, path)
	_walk_campaign_tiles(view, [Vector2i(1, 2), Anchorhouse.TEST_PAD])
	_button(view, "CampaignColliderExpedition").pressed.emit()
	var warning := view.find_child("CampaignColliderDepartureWarning", true, false) as ConfirmationDialog
	warning.get_ok_button().pressed.emit()
	_walk_campaign_tiles(view, [Petition.CLERK])
	var action := _button(view, "CampaignVeilcourtPetition")
	_expect(action.is_visible_in_tree() and action.text == "Accept the Unheard Petition", "The Clerk of Petitions offers the quest at the approved Veilcourt arrival")
	_expect(not campaign.use_veilcourt_petition(Petition.ENTER).get("ok", true), "The gallery cannot be entered from the clerk's desk")
	action.pressed.emit()
	var survey_post := Vector2i(5, 2)
	_walk_campaign_tiles(view, [Vector2i(1, 3), Vector2i(2, 3), Vector2i(3, 3), Vector2i(4, 3), Vector2i(5, 3), survey_post])
	_button(view, "CampaignColliderExpedition").pressed.emit()
	_expect(action.is_visible_in_tree() and action.text == "Enter the Witness Gallery", "The survey post leads to the Witness Gallery")
	action.pressed.emit()
	var entered := campaign.load_checkpoint()
	_expect(entered["zone"] == Petition.ZONE and entered["collider_expedition"]["active"] and entered["collider_expedition"]["surveyed"], "The gallery retains the active surveyed expedition")
	_walk_campaign_tiles(view, [Vector2i(1, 2), Petition.NEAR_ARCH])
	_expect(_button(view, "CampaignTile3_2").disabled and not campaign.move_to(Vector2i(3, 2)).get("ok", true), "The veil divides the gallery so the party must use the arches")
	_expect(action.is_visible_in_tree() and action.text == "Cross the paired veil arch", "The near arch can take the party across")
	action.pressed.emit()
	_expect(campaign.load_checkpoint()["travel"]["cell"] == {"x": Petition.FAR_ARCH.x, "y": Petition.FAR_ARCH.y}, "The arch deposits the party on the far bank")
	_walk_campaign_tiles(view, [Vector2i(5, 2), Vector2i(5, 1), Petition.WITNESS_ALCOVE])
	_expect(action.is_visible_in_tree() and action.text == "Guide the stranded witness", "The party can lead the witness from the alcove")
	action.pressed.emit()
	_walk_campaign_tiles(view, [Vector2i(5, 1), Vector2i(5, 2), Vector2i(5, 3), Petition.HOLD_PLATE])
	_expect(not action.is_visible_in_tree() and not campaign.use_veilcourt_petition(Petition.GUIDE_ACROSS).get("ok", true), "The hold plate cannot guide the witness from a tile beside the far arch")
	_walk_campaign_tiles(view, [Petition.FAR_ARCH])
	_expect(not campaign.use_veilcourt_petition(Petition.CROSS).get("ok", true), "The solo crossing cannot leave the witness behind")
	_walk_campaign_tiles(view, [Petition.HOLD_PLATE])
	var at_plate := campaign.load_checkpoint()
	_expect(at_plate["veilcourt_petition"] == {"stage": Petition.ESCORTING_FAR, "witness_cell": {"x": Petition.FAR_ARCH.x, "y": Petition.FAR_ARCH.y}}, "Walking onto the plate leaves the witness one step behind on the far arch")
	view.free()

	var before_crossing := FileAccess.get_file_as_string(path)
	var invalid: Dictionary = JSON.parse_string(before_crossing)
	invalid["veilcourt_petition"]["witness_cell"] = {"x": Petition.WITNESS_ALCOVE.x, "y": Petition.WITNESS_ALCOVE.y}
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(invalid))
	_expect(campaign.load_checkpoint().get("errors", []).has("veilcourt_petition_checkpoint_invalid"), "An escort checkpoint rejects a witness detached from the party")
	FileAccess.open(path, FileAccess.WRITE).store_string(before_crossing)
	view = _resume_campaign(progression, path)
	action = _button(view, "CampaignVeilcourtPetition")
	_expect(campaign.load_checkpoint() == at_plate and _button(view, "CampaignTile4_2").text == "W", "The far-bank escort and witness marker survive resume")
	_expect(action.is_visible_in_tree() and action.text == "Hold the veil open for the witness", "The witness on the arch makes the paired crossing available")
	_expect(DirAccess.make_dir_absolute(path + ".tmp") == OK, "The test can interrupt the paired crossing")
	action.pressed.emit()
	_expect(FileAccess.get_file_as_string(path) == before_crossing and action.is_visible_in_tree(), "An interrupted crossing preserves both positions and the hold action")
	_expect(DirAccess.remove_absolute(path + ".tmp") == OK, "The paired crossing can be retried")
	action.pressed.emit()
	var crossed := campaign.load_checkpoint()
	_expect(crossed["veilcourt_petition"]["stage"] == Petition.ESCORTING_NEAR and crossed["travel"]["cell"] == {"x": Petition.NEAR_ARCH.x, "y": Petition.NEAR_ARCH.y} and crossed["veilcourt_petition"]["witness_cell"] == crossed["travel"]["cell"], "Holding the arch moves the party and witness together")
	_walk_campaign_tiles(view, [Vector2i(1, 2), Petition.ENTRY])
	_expect(not campaign.use_veilcourt_petition(Petition.LEAVE).get("ok", true), "The witness needs a hearing before the party can leave")
	_walk_campaign_tiles(view, [Vector2i(1, 2), Petition.HEARING_BENCH])
	_expect(action.is_visible_in_tree() and action.text == "Record the witness's testimony", "The hearing bench allows the rescued witness to testify")
	action.pressed.emit()
	var heard := campaign.load_checkpoint()
	_expect(heard["veilcourt_petition"] == {"stage": Petition.TESTIMONY_RECORDED, "witness_cell": {}} and heard["progression"]["xp_per_member"] == previous_xp, "Testimony clears the escort and XP waits for filing")
	view.free()

	view = _resume_campaign(progression, path)
	action = _button(view, "CampaignVeilcourtPetition")
	_expect(campaign.load_checkpoint() == heard, "Recorded testimony and the hearing bench position survive resume")
	_walk_campaign_tiles(view, [Vector2i(1, 2), Petition.ENTRY])
	action.pressed.emit()
	var returned := campaign.load_checkpoint()
	_expect(returned["zone"] == Expedition.ZONE and returned["travel"]["cell"] == {"x": survey_post.x, "y": survey_post.y} and returned["collider_expedition"] == entered["collider_expedition"], "The gallery returns to the surveyed arrival without ending the excursion")
	_walk_campaign_tiles(view, [Vector2i(5, 3), Vector2i(4, 3), Vector2i(3, 3), Vector2i(2, 3), Vector2i(1, 3), Petition.CLERK])
	var before_filing := FileAccess.get_file_as_string(path)
	_expect(action.is_visible_in_tree() and action.text == "File the heard petition", "The clerk can place the heard petition on the roll")
	_expect(DirAccess.make_dir_absolute(path + ".tmp") == OK, "The test can interrupt filing")
	action.pressed.emit()
	_expect(FileAccess.get_file_as_string(path) == before_filing and campaign.load_checkpoint()["progression"]["xp_per_member"] == previous_xp and action.is_visible_in_tree(), "A failed filing preserves testimony and leaves the XP pending")
	_expect(DirAccess.remove_absolute(path + ".tmp") == OK, "Filing can be retried")
	action.pressed.emit()
	var filed := campaign.load_checkpoint()
	var journal := view.find_child("CampaignMentorBriefing", true, false) as Label
	_expect(filed["veilcourt_petition"]["stage"] == Petition.FILED and journal.text.contains("hearing roll"), "Filing adds the petition to the hearing roll")
	_expect(filed["progression"]["xp_per_member"] == previous_xp + Petition.REPORT_XP and not filed["official_rewards_allowed"], "Filing awards the local XP once")
	_expect(not action.is_visible_in_tree() and not campaign.use_veilcourt_petition(Petition.FILE).get("ok", true), "Filed testimony cannot be rewarded again")
	_walk_campaign_tiles(view, [Vector2i(0, 2), Vector2i(0, 3), Vector2i(0, 4)])
	_button(view, "CampaignColliderExpedition").pressed.emit()
	var home := campaign.load_checkpoint()
	_expect(home["zone"] == Anchorhouse.ZONE and home["travel"]["cell"] == previous["travel"]["cell"] and home["convergence_review"] == previous["convergence_review"], "The completed quest keeps the reviewed Collider return route")
	view.free()

	view = _resume_campaign(progression, path)
	var resumed := campaign.load_checkpoint()
	_expect(resumed == home and resumed["veilcourt_petition"]["stage"] == Petition.FILED and resumed["progression"]["xp_per_member"] == previous_xp + Petition.REPORT_XP, "The petition's hearing roll and reward survive return and resume")
	var home_save := FileAccess.get_file_as_string(path)
	_walk_campaign_tiles(view, [Vector2i(1, 2), Anchorhouse.TEST_PAD])
	_button(view, "CampaignColliderExpedition").pressed.emit()
	warning = view.find_child("CampaignColliderDepartureWarning", true, false) as ConfirmationDialog
	warning.get_ok_button().pressed.emit()
	_walk_campaign_tiles(view, [Petition.CLERK])
	journal = view.find_child("CampaignMentorBriefing", true, false) as Label
	_expect(journal.text.contains("hearing roll") and not _button(view, "CampaignVeilcourtPetition").is_visible_in_tree(), "The clerk remembers the filed petition on a later visit")
	view.free()
	FileAccess.open(path, FileAccess.WRITE).store_string(home_save)

func _end_retained_turn(view: Control, campaign: Campaign, actor: String) -> void:
	var battle: Dictionary = campaign.load_checkpoint()["encounter"]
	if battle["status"] == "active" and battle["active_unit"] == actor:
		_button(view, "ArchiveGuard").pressed.emit()

func _fight_toward_opponent(view: OpeningView, campaign: Campaign, stop_at_finisher := false) -> void:
	var strike := _button(view, "ArchiveStrike")
	for turn in range(24):
		var battle: Dictionary = campaign.load_checkpoint()["encounter"]
		if battle["status"] != "active":
			break
		var budget: Dictionary = battle.get("action_budget", {})
		if budget.is_empty() or int(budget["remaining"]) >= int(budget["major_cost"]) + int(budget["move_cost"]):
			var ally: Dictionary = battle["units"][battle["active_unit"]]
			var enemy: Dictionary = battle["units"][battle["opponent"]]
			var distance := absi(ally["x"] - enemy["x"]) + absi(ally["y"] - enemy["y"])
			var move := {}
			for tile in battle["moves"]:
				var candidate := absi(tile["x"] - enemy["x"]) + absi(tile["y"] - enemy["y"])
				if candidate < distance:
					move = tile
					distance = candidate
			if not move.is_empty():
				_button(view, "ArchiveTile%d_%d" % [move["x"], move["y"]]).pressed.emit()
		if stop_at_finisher and campaign.load_checkpoint()["encounter"]["can_finish"]:
			return
		if strike.disabled:
			_button(view, "ArchiveGuard").pressed.emit()
		else:
			strike.pressed.emit()

func _test_interception_resume(progression: ProgressionView, path: String) -> void:
	var test_path := path + ".interception"
	var save: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(path))
	save["hero"]["starter_allocation"] = {"initiative": 8}
	save["companion"]["starter_allocation"] = {"initiative": 7, "health": 1}
	_write_test_save(test_path, save)
	var campaign := Campaign.new(progression, test_path)
	_expect(campaign.challenge_gantry_custodian().get("ok", false), "The isolated party can start the Custodian encounter")
	var active_save: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(test_path))
	var legacy := active_save.duplicate(true)
	legacy["summit"]["custodian"]["rules_version"] = Encounter.SCOUT_MARK_RULES_VERSION
	_write_test_save(test_path, legacy)
	var legacy_view := _resume_campaign(progression, test_path)
	_expect(not _button(legacy_view, "ArchiveGuard").tooltip_text.contains("Intercept"), "An older fight describes only its original Guard behavior")
	legacy_view.free()
	_write_test_save(test_path, active_save)
	var instructions := _resume_campaign(progression, test_path)
	_expect(_button(instructions, "ArchiveGuard").tooltip_text.contains("adjacent ally") and _button(instructions, "ArchiveGuard").tooltip_text.contains("even if the attack misses"), "Guard explains interception before the player commits")
	instructions.free()
	_expect(campaign.combat_command("hero", "move", Vector2i(3, 1)).get("ok", false), "The hero approaches the Custodian")
	_expect(campaign.combat_command("hero", Encounter.END_TURN).get("ok", false), "The hero ends their turn")
	_expect(campaign.combat_command("companion", "move", Vector2i(2, 1)).get("ok", false), "The companion moves beside the hero")
	var intercepted := campaign.combat_command("companion", "guard")
	var battle: Dictionary = intercepted.get("encounter", {})
	_expect(battle.get("events", []).any(func(event): return event.get("intercepted_for") == "hero" and event.get("defender") == "companion"), "The guarding companion intercepts the Custodian’s attack")
	var resumed := Campaign.new(progression, test_path).load_checkpoint()
	_expect(resumed == intercepted and resumed["encounter"]["active_unit"] == "hero" and not resumed["encounter"]["units"]["companion"]["guarding"], "A fresh campaign replays the intercept, damage, turn, and spent guard exactly")
	var view := _resume_campaign(progression, test_path)
	_expect((view.find_child("ArchiveEvents", true, false) as Label).text.contains("intercepted the attack"), "The resumed combat screen explains the interception")
	view.free()
	DirAccess.remove_absolute(test_path)

func _test_gantry_custodian(view: OpeningView, progression: ProgressionView, campaign: Campaign, path: String) -> OpeningView:
	var current := FileAccess.get_file_as_string(path)
	var older: Dictionary = JSON.parse_string(current)
	older.erase("summit")
	older["travel"]["cell"] = {"x": 4, "y": 2}
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(older))
	var migrated := campaign.load_checkpoint()
	_expect(migrated.get("ok", false) and migrated["travel"]["cell"] == {"x": 3, "y": 2} and migrated["progression"]["xp_per_member"] == 700, "An older engine-approach save moves to the Custodian checkpoint with its prior XP")
	FileAccess.open(path, FileAccess.WRITE).store_string(current)

	_expect(campaign.challenge_gantry_custodian().get("errors", []).has("custodian_out_of_reach"), "Starting the encounter requires reaching its checkpoint")
	_walk_campaign_tiles(view, [SummitRoute.CUSTODIAN_CELL])
	var challenge := _button(view, "CampaignChallengeCustodian")
	_expect(challenge.visible and _button(view, "CampaignTile4_2").disabled, "The Custodian blocks access to the engine")
	_expect(campaign.move_to(SummitRoute.ENGINE_CELL).get("errors", []).has("summit_custodian_blocks_engine"), "Movement cannot bypass the guardian")
	_test_interception_resume(progression, path)
	challenge.pressed.emit()
	var lost := campaign.load_checkpoint()
	_expect(lost["encounter"]["id"] == Encounter.CUSTODIAN_ID and lost["progression"]["xp_per_member"] == 700, "The new encounter preserves rewards from the bridge and earlier quests")
	for turn in range(48):
		if lost["encounter"]["status"] != "active":
			break
		_button(view, "ArchiveGuard").pressed.emit()
		lost = campaign.load_checkpoint()
	_expect(lost["encounter"]["status"] == "defeated" and lost["travel"]["cell"] == {"x": 0, "y": 2}, "Defeat returns the party to the Summit lift")
	_expect(lost["summit"]["retreats"] == 1 and lost["progression"]["xp_per_member"] == 700, "The checkpoint records defeat with earlier XP intact")
	view.free()

	var retry := _resume_campaign(progression, path)
	_expect(_party_marked(_button(retry, "CampaignTile0_2")), "Resume restores the retreat position")
	_walk_campaign_tiles(retry, [Vector2i(1, 2), Vector2i(2, 2), SummitRoute.CUSTODIAN_CELL])
	challenge = _button(retry, "CampaignChallengeCustodian")
	_expect(challenge.visible and challenge.text.begins_with("Retry"), "The party can retry from the gantry checkpoint")
	challenge.pressed.emit()
	_expect(_button(retry, "ArchiveTile3_2").disabled, "The arena's braces block movement")
	_button(retry, "ArchiveTile2_1").pressed.emit()
	_button(retry, "ArchiveGuard").pressed.emit()
	_button(retry, "ArchiveGuard").pressed.emit()
	var midfight := campaign.load_checkpoint()
	var hero: Dictionary = midfight["encounter"]["units"]["hero"]
	var enemy: Dictionary = midfight["encounter"]["units"][Encounter.CUSTODIAN_OPPONENT]
	_expect(enemy["x"] == 4 and hero["x"] == 2 and hero["hp"] == hero["max_hp"] - 1, "The Custodian hits at two tiles and guarding reduces the sweep")
	retry.free()

	var resumed := _resume_campaign(progression, path)
	_expect(campaign.load_checkpoint()["encounter"] == midfight["encounter"] and (resumed.find_child("ArchiveRoster", true, false) as Label).text.contains("Reach 2"), "Resume restores the Custodian board, sweep, health, and turn")
	_button(resumed, "ArchiveTile3_1").pressed.emit()
	var strike := _button(resumed, "ArchiveStrike")
	_expect(not strike.disabled and strike.text.begins_with("Strike"), "Closing the distance enables the party's strike")
	strike.pressed.emit()
	_end_retained_turn(resumed, campaign, "hero")
	_button(resumed, "ArchiveGuard").pressed.emit()
	_expect(strike.text.begins_with("Disable the Custodian") and not strike.disabled, "The damaged Custodian can be disabled")
	_expect(DirAccess.make_dir_absolute(path + ".tmp") == OK, "The test can interrupt the victory save")
	strike.pressed.emit()
	_expect(campaign.load_checkpoint()["progression"]["xp_per_member"] == 700 and campaign.load_checkpoint()["encounter"]["status"] == "active", "A failed victory write leaves the fight and rewards pending")
	_expect(DirAccess.remove_absolute(path + ".tmp") == OK, "The Custodian checkpoint path is writable again")
	strike.pressed.emit()
	_fight_toward_opponent(resumed, campaign)
	var victory := campaign.load_checkpoint()
	_expect(Campaign.encounter_status(victory, Encounter.CUSTODIAN_ID) == "won" and victory["progression"]["xp_per_member"] == 900 and victory["progression"]["level"] == 3, "Disabling the Custodian awards 200 local XP and reaches level three")
	_expect(Campaign.level_points_available(victory, "hero") == 2 and Campaign.level_points_available(victory, "companion") == 2, "Level three grants a second point per member without requiring the first point be spent")
	_expect(not victory["official_rewards_allowed"] and not campaign.challenge_gantry_custodian().get("ok", true), "The story encounter has a one-time local reward")
	resumed.free()

	var engine := _resume_campaign(progression, path)
	_expect(not _button(engine, "CampaignTile4_2").disabled and campaign.load_checkpoint()["summit"]["retreats"] == 1, "Resume restores the opened approach and the retreat history")
	_walk_campaign_tiles(engine, [SummitRoute.ENGINE_CELL])
	return engine

func _test_engine_activation(view: OpeningView, progression: ProgressionView, campaign: Campaign, path: String) -> OpeningView:
	var current := FileAccess.get_file_as_string(path)
	var older: Dictionary = JSON.parse_string(current)
	older["summit"].erase("engine")
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(older))
	var migrated := campaign.load_checkpoint()
	_expect(migrated.get("ok", false) and migrated["travel"]["cell"] == {"x": 4, "y": 2} and migrated["progression"]["xp_per_member"] == 900 and not migrated["summit"]["engine"]["active"], "A pre-activation Custodian victory retains the console position and prior XP")
	older["summit"]["engine"] = {"coolant_open": false, "active": true, "surges": 0}
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(older))
	_expect(campaign.load_checkpoint().get("errors", []).has("summit_checkpoint_invalid"), "A saved activation without coolant is rejected")
	FileAccess.open(path, FileAccess.WRITE).store_string(current)

	var activation := _button(view, "CampaignActivateEngine")
	_expect(activation.visible and activation.text.contains("surge risk"), "The console warns about attempting activation without coolant")
	_expect(not _button(view, "CampaignServicePlatform").visible and campaign.use_engine_service_platform().get("errors", []).has("engine_service_platform_unavailable"), "The service platform stays offline until activation")
	_expect(campaign.activate_celestial_engine().get("errors", []).has("engine_surge_requires_confirmation") and FileAccess.get_file_as_string(path) == current, "The campaign command requires consent before recording a surge")
	activation.pressed.emit()
	var warning := view.find_child("CampaignEngineSurgeWarning", true, false) as ConfirmationDialog
	_expect(warning.visible and warning.dialog_text.replace("\n", " ").contains("back to the Summit landing") and FileAccess.get_file_as_string(path) == current, "The warning explains the retreat before any state changes")
	warning.get_cancel_button().pressed.emit()
	_expect(FileAccess.get_file_as_string(path) == current and activation.visible, "Canceling leaves the party at the engine console")
	_expect(DirAccess.make_dir_absolute(path + ".tmp") == OK, "The test can interrupt the confirmed dry start")
	activation.pressed.emit()
	warning.get_ok_button().pressed.emit()
	_expect(FileAccess.get_file_as_string(path) == current and activation.visible, "An interrupted dry start keeps the retreat and surge counter unapplied")
	_expect(DirAccess.remove_absolute(path + ".tmp") == OK, "The dry start can be retried")
	activation.pressed.emit()
	warning.get_ok_button().pressed.emit()
	var surged := campaign.load_checkpoint()
	_expect(surged["travel"]["cell"] == {"x": 0, "y": 2} and surged["summit"]["engine"]["surges"] == 1 and not surged["summit"]["engine"]["active"], "A dry start records the surge and sends the party to the landing")
	_expect(surged["progression"]["xp_per_member"] == 900 and Campaign.encounter_status(surged, Encounter.CUSTODIAN_ID) == "won", "The surge preserves prior XP and the defeated Custodian")
	view.free()

	var retry := _resume_campaign(progression, path)
	_expect((retry.find_child("CampaignMentorBriefing", true, false) as Label).text.contains("engine surged") and _party_marked(_button(retry, "CampaignTile0_2")), "Resume restores the surge and landing checkpoint")
	_expect(campaign.open_engine_coolant().get("errors", []).has("coolant_control_out_of_reach"), "The coolant return requires reaching its control")
	_walk_campaign_tiles(retry, [Vector2i(1, 2), Vector2i(2, 2), SummitRoute.CUSTODIAN_CELL, SummitRoute.COOLANT_CELL])
	var coolant := _button(retry, "CampaignOpenCoolant")
	_expect(coolant.visible, "The gantry coolant return can be opened after the fight")
	coolant.pressed.emit()
	var cooled := campaign.load_checkpoint()
	_expect(cooled["summit"]["engine"]["coolant_open"] and not cooled["summit"]["engine"]["active"], "The coolant return saves before activation")
	retry.free()

	var ready := _resume_campaign(progression, path)
	_expect(campaign.load_checkpoint()["summit"]["engine"] == cooled["summit"]["engine"] and campaign.activate_celestial_engine().get("errors", []).has("engine_console_out_of_reach"), "Resume keeps coolant flowing and requires reaching the console")
	_walk_campaign_tiles(ready, [SummitRoute.CUSTODIAN_CELL, SummitRoute.ENGINE_CELL])
	activation = _button(ready, "CampaignActivateEngine")
	_expect(activation.visible and activation.text == "Activate the Celestial Engine", "The primed console offers safe activation")
	_expect(DirAccess.make_dir_absolute(path + ".tmp") == OK, "The test can interrupt the activation save")
	activation.pressed.emit()
	var interrupted := campaign.load_checkpoint()
	var safe_start_warning := ready.find_child("CampaignEngineSurgeWarning", true, false) as ConfirmationDialog
	_expect(not safe_start_warning.visible and not interrupted["summit"]["engine"]["active"] and interrupted["progression"] == cooled["progression"] and interrupted["travel"]["cell"] == {"x": 4, "y": 2}, "A cooled start bypasses the warning and an interrupted save preserves the checkpoint")
	_expect(DirAccess.remove_absolute(path + ".tmp") == OK, "The activation checkpoint path is writable again")
	activation.pressed.emit()
	var active := campaign.load_checkpoint()
	_expect(active["summit"]["engine"]["active"] and active["summit"]["engine"]["surges"] == 1 and active["progression"]["xp_per_member"] == 1200, "Activation records completion, preserves the surge history, and awards 300 local XP")
	_expect(campaign.activate_celestial_engine()["progression"] == active["progression"] and not active["official_rewards_allowed"], "Repeating activation preserves one-time local rewards")
	ready.free()

	var complete := _resume_campaign(progression, path)
	var service := _button(complete, "CampaignServicePlatform")
	_expect(service.visible and not _button(complete, "CampaignActivateEngine").visible and (complete.find_child("CampaignMentorBriefing", true, false) as Label).text.contains("opening complete"), "Resume restores activation and the powered return platform")
	service.pressed.emit()
	complete.free()

	var landing := _resume_campaign(progression, path)
	var returned := campaign.load_checkpoint()
	_expect(returned["zone"] == SummitRoute.ZONE and returned["travel"]["cell"] == {"x": 0, "y": 2} and returned["progression"] == active["progression"] and _button(landing, "CampaignEngineLift").visible, "The service platform saves the Summit landing and leaves the ordinary lift available")
	return landing

func _check_legacy_summit_route(campaign: Campaign, path: String) -> void:
	var current := FileAccess.get_file_as_string(path)
	var snapshot: Dictionary = JSON.parse_string(current)
	snapshot.erase("summit_route")
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(snapshot))
	var restored := campaign.load_checkpoint()
	_expect(restored.get("ok", false) and restored["travel"]["cell"] == {"x": 4, "y": 2} and not restored["summit_route"]["lock_open"] and Campaign.ambush_status(restored) == "won", "An older far-bank save retains victory and position with the newly introduced gate closed")
	FileAccess.open(path, FileAccess.WRITE).store_string(current)

func _check_legacy_canal_position(campaign: Campaign, path: String) -> void:
	var current := FileAccess.get_file_as_string(path)
	var snapshot: Dictionary = JSON.parse_string(current)
	snapshot.erase("canal")
	snapshot["travel"]["cell"] = {"x": 4, "y": 2}
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(snapshot))
	var migrated := campaign.load_checkpoint()
	_expect(migrated["ok"] and migrated["travel"]["cell"] == {"x": 2, "y": 2} and not migrated["canal"]["audited"] and migrated["progression"]["xp_per_member"] == 400, "A pre-audit save on the far bank resumes at the checkpoint with its prior XP")
	FileAccess.open(path, FileAccess.WRITE).store_string(current)

func _resume_campaign(progression: ProgressionView, path: String) -> OpeningView:
	var view := OpeningView.new()
	view.configure(progression, path)
	root.add_child(view)
	_button(view, "CampaignContinue").pressed.emit()
	return view

func _check_legacy_archive_combat(campaign: Campaign, path: String) -> void:
	var current := FileAccess.get_file_as_string(path)
	var snapshot: Dictionary = JSON.parse_string(current)
	var current_fight := campaign.load_checkpoint()["encounter"] as Dictionary
	_use_legacy_vest(snapshot)
	_use_legacy_vest(snapshot["conflict"])
	snapshot.erase("level_allocations")
	snapshot["conflict"].erase("level_allocations")
	snapshot["conflict"]["rules_version"] = Encounter.STARTER_RULES_VERSION
	_write_test_save(path, snapshot)
	_expect(campaign.load_checkpoint()["encounter"] == _legacy_combat_snapshot(current_fight), "A version two active fight replays with its saved starter stats")
	snapshot["conflict"]["rules_version"] = Encounter.LEGACY_RULES_VERSION
	snapshot["conflict"].erase("party_stats")
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify(snapshot))
	var replayed := campaign.load_checkpoint()
	var hero: Dictionary = replayed["encounter"]["units"]["hero"]
	_expect(hero["x"] == 2 and hero["max_hp"] == 8 and hero["attack"] == 4, "An in-progress First Oath save from the earlier rules retains its original balance")
	FileAccess.open(path, FileAccess.WRITE).store_string(current)

func _button(view: Control, name: String) -> Button:
	return view.find_child(name, true, false) as Button

func _select_option(option: OptionButton, value: String) -> void:
	for index in range(option.item_count):
		if option.get_item_metadata(index) == value:
			option.select(index)
			option.item_selected.emit(index)
			return
	_expect(false, "Character creation offers %s" % value)

func _walk_campaign_tiles(view: Control, route: Array) -> void:
	for cell in route:
		var tile := view.find_child("CampaignTile%d_%d" % [cell.x, cell.y], true, false) as Button
		_expect(not tile.disabled, "The archive route has a walkable step at %s" % str(cell))
		tile.pressed.emit()

func _test_mixed_case_class_replay() -> void:
	var progression := ProgressionView.new()
	progression._ready()
	var path := "user://class-replay-test-%s-%s.json" % [OS.get_process_id(), Time.get_ticks_usec()]
	var campaign := Campaign.new(progression, path)
	for class_id in progression.get_available_class_ids():
		var case_state := {"hero": {"class_id": " " + String(class_id).to_upper() + " "}, "companion": {"class_id": String(class_id).to_upper()}}
		var current := Campaign._party_classes(case_state, Encounter.RULES_VERSION)
		var previous := Campaign._party_classes(case_state, Encounter.CANONICAL_SPECIES_HAZARD_RULES_VERSION)
		_expect(current == {"hero": class_id, "companion": class_id} and previous["hero"] == case_state["hero"]["class_id"] and previous["companion"] == case_state["companion"]["class_id"], "Every starter class normalizes only in new encounter rules: " + String(class_id))
	var hero := {"name": "Iri", "species_id": "anunnaki", "class_id": " Warrior ", "origin_selection": {}}
	var companion := {"name": "Tess", "species_id": "human_terran", "class_id": "ScOuT", "origin_selection": {}}
	_expect(campaign.start(hero, companion).get("ok", false), "Mixed-case classes can start a campaign")
	_expect(campaign.move_to(Vector2i(1, 2)).get("ok", false) and campaign.meet_mentor().get("ok", false), "The party reaches the mentor")
	for cell in [Vector2i(0, 2), Vector2i(0, 3), Vector2i(0, 4)]:
		_expect(campaign.move_to(cell).get("ok", false), "The party reaches the return anchor")
	_expect(campaign.mark_safe_return().get("ok", false), "The party marks the return anchor")
	for cell in ROUTE:
		_expect(campaign.move_to(cell).get("ok", false), "The party reaches the archive encounter")
	var started := campaign.enter_archive_conflict()
	_expect(started.get("ok", false) and started["conflict"]["party_classes"] == {"hero": "warrior", "companion": "scout"} and started["encounter"]["units"]["companion"].get("scout_mark_ready", false), "New fights lock canonical classes and enable their abilities")
	var actor: String = started["encounter"]["active_unit"]
	var guarded := campaign.combat_command(actor, "guard")
	_expect(guarded.get("ok", false) and not guarded["conflict"]["commands"].is_empty(), "The encounter records a combat command")
	var resumed := Campaign.new(progression, path).load_checkpoint()
	_expect(resumed == guarded and resumed["encounter"]["units"]["companion"].get("scout_mark_ready", false), "Save and resume preserve the canonical class ability and commands")
	var saved: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(path))
	var legacy := saved.duplicate(true)
	legacy["conflict"]["rules_version"] = Encounter.CANONICAL_SPECIES_HAZARD_RULES_VERSION
	legacy["conflict"]["party_classes"] = {"hero": " Warrior ", "companion": "ScOuT"}
	_write_test_save(path, legacy)
	var old_replay := campaign.load_checkpoint()
	_expect(old_replay.get("ok", false) and old_replay["conflict"]["commands"] == guarded["conflict"]["commands"] and not old_replay["encounter"]["units"]["companion"].has("scout_mark_ready") and campaign.load_checkpoint() == old_replay, "Version 22 replays mixed-case classes with their original ability behavior")
	legacy["conflict"]["rules_version"] = Encounter.RULES_VERSION
	_write_test_save(path, legacy)
	_expect(campaign.load_checkpoint().get("errors", []).has("archive_checkpoint_invalid"), "The current rules reject a noncanonical locked class snapshot")
	DirAccess.remove_absolute(path)
	progression.free()

func _test_origin_choice_validation() -> void:
	var progression := ProgressionView.new()
	progression._ready()
	var path := "user://origin-choice-validation-%s-%s.json" % [OS.get_process_id(), Time.get_ticks_usec()]
	var campaign := Campaign.new(progression, path)
	var companion := {"name": "Tess", "species_id": "human_terran", "class_id": "scout", "origin_selection": {}}
	for entry in [["starseed", "physical_species_id"], ["starseed", "physicalSpeciesId"], ["pleiadian", "sub_origin_world_id"], ["pleiadian", "subOriginWorldId"], ["nephilim", "lineage_branch"], ["nephilim", "lineageBranch"]]:
		for bad in [12, true, [], {}, null]:
			var selection := {entry[1]: bad}
			var resolved := progression.preview_species_origin(entry[0], selection)
			_expect(not resolved.get("ok", true) and resolved.get("errors", []).has("origin_selection_not_string:" + entry[1]) and not resolved.get("official_rewards_allowed", false), "Malformed origin choice is rejected without authority: " + str(entry) + " / " + str(bad))
			var hero := {"name": "Iri", "species_id": entry[0], "class_id": "engineer", "origin_selection": selection}
			_expect(campaign.start(hero, companion).get("errors", []).has("origin_selection_not_string:" + entry[1]) and not FileAccess.file_exists(path), "Malformed origin choice cannot start a campaign: " + str(entry))
	var hero := {"name": "Iri", "species_id": "anunnaki", "class_id": "engineer", "origin_selection": {}}
	var started := campaign.start(hero, companion)
	_expect(started.get("ok", false), "A valid origin starts the campaign")
	if started.get("ok", false):
		_expect(Campaign.new(progression, path).load_checkpoint() == started, "A valid origin still resumes unchanged")
		var saved: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(path))
		saved["hero"]["origin_selection"] = {"lineage_branch": []}
		_write_test_save(path, saved)
		_expect(campaign.load_checkpoint().get("errors", []).has("origin_selection_not_string:lineage_branch"), "A malformed saved origin is rejected without a runtime error")
	DirAccess.remove_absolute(path)
	for entry in [["starseed", "physicalSpeciesId", "human_terran", "physical_species_id"], ["pleiadian", "subOriginWorldId", "pleiades_temmer", "sub_origin_world_id"], ["nephilim", "lineageBranch", "fallen", "lineage_branch"]]:
		var alternate_path: String = path + "." + String(entry[0])
		var alternate_campaign := Campaign.new(progression, alternate_path)
		var alternate_hero := {"name": "Iri", "species_id": entry[0], "class_id": "engineer", "origin_selection": {entry[1]: entry[2]}}
		var alternate_started := alternate_campaign.start(alternate_hero, companion)
		_expect(alternate_started.get("ok", false) and alternate_started.get("hero", {}).get("origin_selection", {}).get(entry[3]) == entry[2], "A valid camel-case hero choice is stored canonically: " + entry[0])
		if alternate_started.get("ok", false):
			_expect(Campaign.new(progression, alternate_path).load_checkpoint() == alternate_started, "A valid camel-case hero origin survives save and resume: " + entry[0])
			var old_save: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(alternate_path))
			old_save["hero"]["origin_selection"] = {entry[1]: entry[2]}
			_write_test_save(alternate_path, old_save)
			_expect(Campaign.new(progression, alternate_path).load_checkpoint() == alternate_started, "A legacy camel-case hero choice migrates on load: " + entry[0])
		DirAccess.remove_absolute(alternate_path)
	var companion_path := path + ".companion"
	var companion_campaign := Campaign.new(progression, companion_path)
	var overlay := {"name": "Tess", "species_id": "StarSeed", "class_id": "scout", "origin_selection": {"physicalSpeciesId": "human_terran"}}
	var companion_started := companion_campaign.start(hero, overlay)
	_expect(companion_started.get("ok", false) and companion_started.get("companion", {}).get("origin_selection", {}).get("physical_species_id") == "human_terran", "A valid camel-case companion body is stored canonically")
	if companion_started.get("ok", false):
		_expect(Campaign.new(progression, companion_path).load_checkpoint() == companion_started and not companion_campaign.party_member_stats(companion_started, "companion").is_empty(), "A camel-case companion body survives resume with usable stats")
		var old_companion: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(companion_path))
		old_companion["companion"]["origin_selection"] = {"physicalSpeciesId": "human_terran"}
		_write_test_save(companion_path, old_companion)
		_expect(Campaign.new(progression, companion_path).load_checkpoint() == companion_started, "A legacy camel-case companion body migrates on load")
	DirAccess.remove_absolute(companion_path)
	progression.free()

func _test_starseed_companion_validation() -> void:
	var progression := ProgressionView.new()
	progression._ready()
	var path := "user://starseed-companion-validation-%s-%s.json" % [OS.get_process_id(), Time.get_ticks_usec()]
	var campaign := Campaign.new(progression, path)
	var hero := {"name": "Iri", "species_id": "anunnaki", "class_id": "engineer", "origin_selection": {}}
	for species_id in ["starseed", "StarSeed"]:
		for selection in [{}, {"physical_species_id": ""}, {"physical_species_id": "StarSeed"}, {"physical_species_id": "unknown_species"}, {"physical_species_id": 12}]:
			var invalid := {"name": "Tess", "species_id": species_id, "class_id": "scout", "origin_selection": selection}
			var rejected := campaign.start(hero, invalid)
			_expect(rejected.get("errors", []).has("companion_physical_species_required") and not FileAccess.file_exists(path), "A Starseed companion requires an incarnated physical species: " + str(invalid))
	var companion := {"name": "Tess", "species_id": "StarSeed", "class_id": "scout", "origin_selection": {"physical_species_id": "Human_Terran"}}
	var started := campaign.start(hero, companion)
	_expect(started.get("ok", false), "A valid mixed-case Starseed companion starts the campaign")
	if started.get("ok", false):
		var stats := campaign.party_member_stats(started, "companion")
		var resumed := Campaign.new(progression, path).load_checkpoint()
		_expect(not stats.is_empty() and resumed.get("ok", false) and campaign.party_member_stats(resumed, "companion") == stats, "The physical body supplies usable starter stats after save and resume")
		var saved: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(path))
		saved["companion"]["origin_selection"] = {"physical_species_id": "StarSeed"}
		_write_test_save(path, saved)
		_expect(campaign.load_checkpoint().get("errors", []).has("companion_physical_species_required"), "Reload rejects a companion whose physical body is another Starseed")
	DirAccess.remove_absolute(path)
	progression.free()

func _test_local_campaign_opening() -> void:
	var progression := ProgressionView.new()
	progression._ready()
	var path := "user://campaign-opening-test-%s-%s.json" % [OS.get_process_id(), Time.get_ticks_usec()]
	var campaign_script := preload("res://src/runtime/LocalCampaignOpening.gd")
	var campaign := campaign_script.new(progression, path)
	_expect(campaign.load_checkpoint().get("errors", []).has("campaign_missing"), "Fresh campaign slot is empty")
	var hero := {
		"name": "Iri",
		"species_id": "anunnaki",
		"class_id": "engineer",
		"origin_selection": {}
	}
	var companion := {
		"name": "Tess",
		"species_id": "starseed",
		"class_id": "scout",
		"origin_selection": {"physical_species_id": "human_terran"}
	}
	var missing_body := hero.duplicate(true)
	missing_body["species_id"] = "starseed"
	_expect(not campaign.start(missing_body, companion).get("ok", true), "Starseed must choose a physical species before creating the campaign")
	_expect(not FileAccess.file_exists(path), "Rejected creation leaves the campaign slot empty")
	var started := campaign.start(hero, companion)
	_expect(started.get("ok", false), "Campaign starts after both characters are valid")
	_expect(campaign.spend_level_point("hero", "health").get("errors", []).has("campaign_level_points_unavailable"), "Level one grants no spendable level-up points")
	_expect(started.get("origin", {}).get("resolved_starting_area_id") == "nibiru_ekur_nibiru", "The main character sets the mixed party's first origin")
	_expect(started.get("authority_classification") == "local_only" and started.get("official_rewards_allowed") == false, "Opening save records private campaign progress")
	_expect(campaign.start(companion, hero).get("errors", []).has("campaign_already_exists"), "Starting again preserves the existing campaign")
	var resumed := campaign_script.new(progression, path).load_checkpoint()
	_expect(resumed == started, "A new campaign instance resumes the committed party and origin")
	_expect(not campaign.move_to(Vector2i(5, 2)).get("ok", true), "Campaign movement cannot jump across the map")
	_expect(not campaign.meet_mentor().get("ok", true), "Mentor contact requires the mentor tile")
	_expect(not campaign.mark_safe_return().get("ok", true), "Return anchor requires the briefing and a visit")
	_expect(not campaign.assign_practice_vest("hero").get("ok", true), "A party cannot equip the vest before meeting the mentor")
	_expect(not campaign.enter_archive_conflict().get("ok", true), "Opening combat requires preparation and reaching the conflict")
	_expect(campaign.move_to(Vector2i(1, 2)).get("ok", false), "Campaign accepts a single walkable step")
	_expect(not campaign.move_to(Vector2i(2, 2)).get("ok", true), "Campaign rejects a blocked tile")
	_expect(campaign.meet_mentor().get("ok", false), "Campaign persists mentor contact from the correct tile")
	var legacy: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(path))
	legacy.erase("conflict")
	legacy.erase("vest_wearer")
	legacy.erase("equipment")
	legacy.erase("warden")
	legacy.erase("zone")
	var legacy_file := FileAccess.open(path, FileAccess.WRITE)
	legacy_file.store_string(JSON.stringify(legacy))
	legacy_file.close()
	var legacy_resume := campaign.load_checkpoint()
	_expect(legacy_resume["travel"]["mentor_met"] and legacy_resume["encounter"].is_empty() and legacy_resume["progression"]["xp_per_member"] == 0, "The previous save shape resumes with its travel journal and no encounter history")
	_expect(legacy_resume["vest_wearer"] == "" and not campaign.assign_practice_vest("unknown").get("ok", true), "The previous save shape starts with a stowed vest and rejects other wearers")
	for cell in [Vector2i(0, 2), Vector2i(0, 3), Vector2i(0, 4)]:
		_expect(campaign.move_to(cell).get("ok", false), "The local campaign can reach the return anchor")
	_expect(campaign.mark_safe_return().get("ok", false), "The local campaign can mark the return anchor")
	var route := [Vector2i(1, 4), Vector2i(1, 3), Vector2i(2, 3), Vector2i(3, 3), Vector2i(4, 3), Vector2i(5, 3), Vector2i(5, 2)]
	for cell in route:
		_expect(campaign.move_to(cell).get("ok", false), "The local campaign can reach the archive")
	var battle := campaign.enter_archive_conflict()
	_expect(battle.get("ok", false), "The prepared party can engage")
	var expected := progression.preview_build_stat_allocation("scout", "starseed", Campaign.STARTER_STATS, Campaign.STARTER_POINTS, "human_terran")
	_expect(battle["conflict"]["party_stats"]["companion"] == expected["stats"] and battle["encounter"]["units"]["companion"]["movement"] == expected["stats"]["movement_capacity"], "A selected Starseed companion plays with its class, overlay, and physical body stats")
	for turn in range(48):
		if battle["encounter"]["status"] != "active":
			break
		battle = campaign.combat_command(battle["encounter"]["active_unit"], "guard")
	_expect(battle["encounter"]["status"] == "defeated", "The agent can defeat both party members")
	_expect(battle["travel"]["cell"] == {"x": 0, "y": 4} and battle["progression"]["xp_per_member"] == 0, "Defeat returns the party to safety with no reward")
	for cell in route:
		_expect(campaign.move_to(cell).get("ok", false), "The defeated party can walk back to try again")
	var retry := campaign.enter_archive_conflict()
	_expect(retry.get("ok", false) and retry["encounter"]["units"]["hero"]["hp"] == retry["encounter"]["units"]["hero"]["max_hp"] and retry["conflict"]["commands"].is_empty(), "Retry starts with fresh health and a fresh command history")
	var save_with_invalid_command: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(path))
	save_with_invalid_command["conflict"]["commands"].append({"actor": "hero", "action": "finish"})
	var invalid_file := FileAccess.open(path, FileAccess.WRITE)
	invalid_file.store_string(JSON.stringify(save_with_invalid_command))
	invalid_file.close()
	_expect(campaign.load_checkpoint().get("errors", []).has("archive_checkpoint_invalid"), "An illegal saved command cannot create a victory")
	var file := FileAccess.open(path, FileAccess.WRITE)
	if file != null:
		file.store_string(JSON.stringify({"schema_version": 1, "hero": hero, "companion": companion, "origin_world_id": "earth"}))
		file.close()
		_expect(campaign.load_checkpoint().get("errors", []).has("campaign_origin_changed"), "Resume rejects a checkpoint with an altered origin")
		DirAccess.remove_absolute(path)
	else:
		_expect(false, "Campaign test can exercise altered checkpoint handling")
	progression.free()
