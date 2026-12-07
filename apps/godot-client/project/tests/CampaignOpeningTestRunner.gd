extends SceneTree

const Campaign = preload("res://src/runtime/LocalCampaignOpening.gd")
const OpeningView = preload("res://src/runtime/CampaignOpeningView.gd")
const ProgressionView = preload("res://src/rpg/phase11_progression_view_20260527.gd")
const Encounter = preload("res://src/combat/EkurArchiveEncounter.gd")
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
const ROUTE := [Vector2i(1, 4), Vector2i(1, 3), Vector2i(2, 3), Vector2i(3, 3), Vector2i(4, 3), Vector2i(5, 3), Vector2i(5, 2)]

var _failures: Array[String] = []
var _checks := 0

func _init() -> void:
	call_deferred("_run")

func _run() -> void:
	_test_starter_build_matrix()
	_test_local_campaign_opening()
	await _test_campaign_opening_controls()
	for failure in _failures:
		push_error(failure)
	if _failures.is_empty():
		print("Godot campaign opening tests passed: %d checks" % _checks)
	quit(0 if _failures.is_empty() else 1)

func _expect(condition: bool, message: String) -> void:
	_checks += 1
	if not condition:
		_failures.append(message)

func _test_starter_build_matrix() -> void:
	var progression := ProgressionView.new()
	progression._ready()
	_expect(progression.get_available_species_ids().size() == 18 and progression.get_available_class_ids().size() == 8, "The combat profile check covers the entire starter catalog")
	for species in progression.get_available_species_ids():
		var physical := "human_terran" if species == "starseed" else ""
		for character_class in progression.get_available_class_ids():
			var build := progression.preview_build_stat_allocation(character_class, species, Campaign.STARTER_STATS, Campaign.STARTER_POINTS, physical)
			_expect(build.get("valid", false) and build.get("points_spent") == Campaign.STARTER_POINTS, "%s and %s receive the same starter budget" % [species, character_class])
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
	mentor_tile.pressed.emit()
	_expect(not mentor.disabled and blocked_tile.disabled, "Origin movement reaches the mentor and cannot enter blocked cells")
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
	_expect(resumed_return_tile.text == "●" and resumed_briefing.text.contains("return anchor is marked"), "Resume restores the party position and marked route")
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
	hero_move.pressed.emit()
	var campaign := preload("res://src/runtime/LocalCampaignOpening.gd").new(progression, path)
	var moving := campaign.load_checkpoint()
	var hero_stats: Dictionary = moving["conflict"]["party_stats"]["hero"]
	var ally_stats: Dictionary = moving["conflict"]["party_stats"]["companion"]
	var hero: Dictionary = moving["encounter"]["units"]["hero"]
	var ally_unit: Dictionary = moving["encounter"]["units"]["companion"]
	_expect(hero_stats != ally_stats and hero["max_hp"] > ally_unit["max_hp"] and hero["attack"] > ally_unit["attack"], "Selected warrior and engineer builds produce different live combat stats")
	_expect(moving["encounter"]["units"]["hero"]["x"] == 2 and moving["encounter"]["moves"].is_empty(), "A move persists immediately and uses the hero's movement for the turn")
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
	guard.pressed.emit()
	_expect(campaign.load_checkpoint()["encounter"]["units"]["hero"]["hp"] == hero["max_hp"] - 1 - maxi(1, 4 - hero["defense"]), "The practice vest reduces the agent's unguarded damage after resume")
	_expect(strike.text == "Disarm the agent" and not strike.disabled, "The second strike presents the authored nonlethal finish")
	_expect(not campaign.combat_command("hero", "strike").get("ok", true), "The opening does not permit a lethal finishing command")
	_expect(DirAccess.make_dir_absolute(path + ".tmp") == OK, "The test can make the temporary checkpoint path unwritable")
	strike.pressed.emit()
	var uncommitted := campaign.load_checkpoint()
	_expect(uncommitted["encounter"]["status"] == "active" and uncommitted["progression"]["xp_per_member"] == 0, "An unsaved finishing action preserves the fight and awards no XP")
	_expect(DirAccess.remove_absolute(path + ".tmp") == OK, "The checkpoint path is writable again")
	strike.pressed.emit()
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
	guard.pressed.emit()
	_expect(strike.text == "Disable the Ledger Warden" and not strike.disabled, "A weakened construct can be disabled")
	strike.pressed.emit()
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
	_expect(_button(canal, "CampaignTile2_2").text == "●" and _button(canal, "CampaignTile3_2").text == "B", "The Canal Rings map restores the party at the bridge approach")
	await _test_canal_bridge(canal, progression, campaign, path)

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
	_expect(journal.text.contains("suspended bridge clearance") and _button(regrouped, "CampaignTile0_2").text == "●", "Resume restores the suspended audit and retreat position")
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
	_button(regrouped, "ArchiveStrike").pressed.emit()
	_button(regrouped, "ArchiveGuard").pressed.emit()
	var halfway := campaign.load_checkpoint()
	regrouped.free()

	var resumed := _resume_campaign(progression, path)
	var roster := resumed.find_child("ArchiveRoster", true, false) as Label
	_expect(roster.text.contains("Bridge ambusher") and campaign.load_checkpoint()["encounter"] == halfway["encounter"], "Resume restores the active ambush, turn, position, and health")
	var strike := _button(resumed, "ArchiveStrike")
	_expect(not strike.disabled and strike.text.begins_with("Strike"), "Resuming the flank restores the legal strike")
	strike.pressed.emit()
	_button(resumed, "ArchiveGuard").pressed.emit()
	_expect(strike.text == "Subdue the ambusher" and not strike.disabled, "A final strike subdues the ambusher")
	_expect(DirAccess.make_dir_absolute(path + ".tmp") == OK, "The test can interrupt the ambush victory save")
	strike.pressed.emit()
	var uncommitted := campaign.load_checkpoint()
	_expect(Campaign.ambush_status(uncommitted) == "active" and uncommitted["progression"] == audited["progression"], "An unsaved victory gives no new XP and leaves the crossing unresolved")
	_expect(DirAccess.remove_absolute(path + ".tmp") == OK, "The ambush checkpoint path is writable again")
	strike.pressed.emit()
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
	_expect(campaign.load_checkpoint()["zone"] == "origin" and _button(far_bank, "CampaignTile5_0").text == "●", "The lower stair returns the party to the archive with the quest intact")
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
	_expect(regrouped_journal.text.contains("drove the party back") and _button(regrouped, "CampaignTile4_2").text == "●", "Resume restores the steam incident and retreat position")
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
	_expect(warning.visible and warning.dialog_text.contains("hostile") and warning.dialog_text.contains("unstable"), "The engine lift presents the Summit hazard warning")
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
	_expect(_button(summit, "CampaignTile2_2").text == "●" and _button(summit, "CampaignTile4_2").text == "E", "The Summit map shows the party and Celestial Engine approach")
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
	_expect(_button(returned, "CampaignTile4_5").text == "●" and _button(returned, "CampaignEngineLift").visible, "Resume after descending restores the Canal Rings lift")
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
	_expect(warning.visible and warning.dialog_text.contains(WaterWrit.DESTINATIONS[route]), "The confirmation names the actual passage destination")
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
	_expect(warning.visible and warning.dialog_text.contains("three tiles") and warning.dialog_text.contains("entrance"), "The warning explains the attack range and retreat consequence")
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
	_expect(warning.visible and warning.dialog_text.contains(WaterWrit.DESTINATIONS[route]), "The sailing warning names the return stop")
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
	_expect(warning.visible and warning.dialog_text.contains("cargo stacks"), "The warning explains the terrain and retreat")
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
	_expect(warning.visible and warning.dialog_text.contains("war zone") and warning.dialog_text.contains("regroups"), "The crossing warning explains the zone and retreat consequence")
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
	_expect(warning.visible and warning.dialog_text.contains("collapsed") and warning.dialog_text.contains("regroups"), "The warning explains the gallery and retreat")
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
	_expect(warning.visible and warning.dialog_text.contains("hostile") and warning.dialog_text.contains("paired relay"), "The nexus warning explains the destination and the return")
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
	_expect(warning.visible and warning.dialog_text.contains("anchored") and warning.dialog_text.contains("return anchor"), "The warning explains where the party wakes")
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
	_expect(warning.visible and warning.dialog_text.contains("surge"), "The warning describes the surge consequence")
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
	_expect(warning.visible and warning.dialog_text.contains("recall") and campaign.load_checkpoint() == departure, "The warning names the recall control and return location")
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
	_expect(confirmation.visible and confirmation.dialog_text.contains("Home Order standing"), "The public index confirmation explains standing")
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
	_expect(confirmation.visible and confirmation.dialog_text.contains("Pressure Front standing") and confirmation.dialog_text.contains("patrol"), "The household confirmation explains standing and patrol passage")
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
	_expect(warning.visible and warning.dialog_text.contains("tide") and campaign.load_checkpoint() == previous, "The harbor warning describes the tide before moving the party")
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

func _fight_toward_opponent(view: OpeningView, campaign: Campaign) -> void:
	var strike := _button(view, "ArchiveStrike")
	for turn in range(24):
		var battle: Dictionary = campaign.load_checkpoint()["encounter"]
		if battle["status"] != "active":
			break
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
		if strike.disabled:
			_button(view, "ArchiveGuard").pressed.emit()
		else:
			strike.pressed.emit()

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
	_expect(_button(retry, "CampaignTile0_2").text == "●", "Resume restores the retreat position")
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
	_button(resumed, "ArchiveGuard").pressed.emit()
	_expect(strike.text == "Disable the Custodian" and not strike.disabled, "The damaged Custodian can be disabled")
	_expect(DirAccess.make_dir_absolute(path + ".tmp") == OK, "The test can interrupt the victory save")
	strike.pressed.emit()
	_expect(campaign.load_checkpoint()["progression"]["xp_per_member"] == 700 and campaign.load_checkpoint()["encounter"]["status"] == "active", "A failed victory write leaves the fight and rewards pending")
	_expect(DirAccess.remove_absolute(path + ".tmp") == OK, "The Custodian checkpoint path is writable again")
	strike.pressed.emit()
	var victory := campaign.load_checkpoint()
	_expect(Campaign.encounter_status(victory, Encounter.CUSTODIAN_ID) == "won" and victory["progression"]["xp_per_member"] == 900 and victory["progression"]["level"] == 3, "Disabling the Custodian awards 200 local XP and reaches level three")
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
	_expect(warning.visible and warning.dialog_text.contains("back to the Summit landing") and FileAccess.get_file_as_string(path) == current, "The warning explains the retreat before any state changes")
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
	_expect((retry.find_child("CampaignMentorBriefing", true, false) as Label).text.contains("engine surged") and _button(retry, "CampaignTile0_2").text == "●", "Resume restores the surge and landing checkpoint")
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
