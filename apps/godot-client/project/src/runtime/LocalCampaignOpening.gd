extends RefCounted

const SCHEMA_VERSION := 1
const MAX_SAVE_BYTES := 32_768
const DEFAULT_PATH := "user://frontierbattle-campaign-opening.json"
const ProgressionView = preload("res://src/rpg/phase11_progression_view_20260527.gd")
const CanonMirrorLoader = preload("res://src/runtime/Phase21CanonPackageMirrorLoader.gd")
const ArchiveEncounter = preload("res://src/combat/EkurArchiveEncounter.gd")
const XpCurve = preload("res://src/runtime/EkurCampaignXp.gd")
const EquipmentModel = preload("res://src/exported_runtime/phase11_equipment_slot_model_20260521.gd")
const Equipment = preload("res://src/runtime/CampaignEquipment.gd")
const Crafting = preload("res://src/runtime/CampaignCrafting.gd")
const Shop = preload("res://src/runtime/CampaignShop.gd")
const Storage = preload("res://src/runtime/CampaignStorage.gd")
const SpeciesModel = preload("res://src/exported_runtime/phase11_species_trait_model_20260521.gd")
const StatModel = preload("res://src/exported_runtime/phase11_stat_block_20260521.gd")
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

const STARTER_POINTS := 8
const EMPTY_LEVEL_ALLOCATIONS := {"hero": {}, "companion": {}}
const COMBAT_STATS := {
	"health": "Health",
	"movement_capacity": "Movement",
	"action_capacity": "Action capacity",
	"physical_power": "Physical power",
	"special_power": "Special power",
	"defense": "Defense",
	"resistance": "Resistance",
	"accuracy": "Accuracy",
	"evasion": "Evasion",
	"initiative": "Initiative",
	"focus": "Focus"
}
const STARTER_STATS := {
	"health": 8, "action_capacity": 2, "movement_capacity": 2, "physical_power": 3, "special_power": 3,
	"defense": 1, "resistance": 0, "accuracy": 0, "evasion": 0, "initiative": 2, "focus": 0
}
const ENCOUNTER_HAZARDS := {
	ArchiveEncounter.BREAKWATER_ID: {
		"tag": ArchiveEncounter.BREAKWATER_PRESSURE_TAG, "field": "tide_resistance",
		"version": ArchiveEncounter.SPECIES_HAZARD_RULES_VERSION
	},
	ArchiveEncounter.CALITHA_ARRAY_GUARD_ID: {
		"tag": ArchiveEncounter.CALITHA_OVERLOAD_TAG, "field": "radiant_resistance",
		"version": ArchiveEncounter.RADIANT_OVERLOAD_RULES_VERSION
	},
	ArchiveEncounter.ASH_BOUND_ID: {
		"tag": ArchiveEncounter.ASH_BOUND_FEAR_TAG, "field": "fear_resistance",
		"version": ArchiveEncounter.FEAR_PRESSURE_RULES_VERSION
	}
}
const TRIAL_CELL := Vector2i(5, 1)
const STAIR_CELL := Vector2i(5, 0)
const CANAL_ZONE := "canal_rings"
const CANAL_ENTRY := Vector2i(0, 2)
const BRIDGE_AUDIT_ID := "ekur_bridge_audit"
const BRIDGE_AUDIT_CELL := Vector2i(2, 2)
const BRIDGE_CELL := Vector2i(3, 2)
const BRIDGE_AUDIT_XP := 60
const MAX_FAILED_CROSSINGS := 2_147_483_647
const PRE_AUDIT_CANAL_SIZE := Vector2i(5, 4)
const CANAL_MAP := {
	"area_id": CANAL_ZONE,
	"map_layout": {"width": 5, "height": 6, "blocked_cells": [
		{"x": 1, "y": 1}, {"x": 2, "y": 1}, {"x": 1, "y": 3}, {"x": 2, "y": 3},
		{"x": 3, "y": 0}, {"x": 3, "y": 1}, {"x": 3, "y": 3},
		{"x": 0, "y": 4}, {"x": 1, "y": 4}, {"x": 2, "y": 4}, {"x": 3, "y": 4},
		{"x": 0, "y": 5}, {"x": 1, "y": 5}, {"x": 2, "y": 5}, {"x": 3, "y": 5}
	]},
	"spawn_anchors": {
		"arrival": {"x": 0, "y": 2}, BRIDGE_AUDIT_ID: {"x": 2, "y": 2},
		"bridge": {"x": 3, "y": 2}, "lock_gate": {"x": 4, "y": 2},
		"engine_vent": {"x": 4, "y": 4}, "gantry_lift": {"x": 4, "y": 5}
	}
}

var _catalog: ProgressionView
var _save_path: String
var _maps: Dictionary = {}
var _convergence_review_routes: Dictionary
var _collider_sites: Dictionary = {}

func _init(catalog: ProgressionView, save_path: String = DEFAULT_PATH) -> void:
	_catalog = catalog
	_save_path = save_path
	var canon := CanonMirrorLoader.new().load_packaged_dev_seed()
	for map in canon.get("starting_area_maps", []):
		_maps[map["area_id"]] = map
	_convergence_review_routes = Review.routes_from_package(canon)
	var expeditions := _convergence_review_routes.values()
	for id in Expedition.calibrated_arrivals_from_package(canon):
		if _maps.get(id, {}).get("world_id") == Expedition.CALIBRATED_WORLDS[id]:
			expeditions.append({"arrival_id": id})
	for route in expeditions:
		var arrival_id: String = route["arrival_id"]
		var site := Expedition.site_from_arrival(_maps.get(arrival_id, {}))
		if site.is_empty():
			continue
		var anchors: Dictionary = site["spawn_anchors"]
		var walkable := true
		for anchor in anchors.values():
			if not _is_walkable(_cell(anchor), site):
				walkable = false
				break
		if walkable:
			_collider_sites[arrival_id] = site

func resolve_hero(hero: Dictionary) -> Dictionary:
	if not _character_is_valid(hero):
		return {"ok": false, "errors": ["character_invalid"]}
	var selection: Variant = hero.get("origin_selection", {})
	if not selection is Dictionary:
		return {"ok": false, "errors": ["origin_selection_invalid"]}
	return _catalog.preview_species_origin(hero["species_id"], selection)

func start(hero: Dictionary, companion: Dictionary) -> Dictionary:
	if FileAccess.file_exists(_save_path):
		return {"ok": false, "errors": ["campaign_already_exists"]}
	var state := _validate_campaign(hero, companion)
	if not state.get("ok", false):
		return state
	return _write_checkpoint(state)

func move_to(cell: Vector2i) -> Dictionary:
	var state := load_checkpoint()
	if not state.get("ok", false):
		return state
	if state["encounter"].get("status") == "active":
		return {"ok": false, "errors": ["campaign_encounter_active"]}
	var map := _travel_map(state)
	var current := _cell(state["travel"]["cell"])
	var distance := (current - cell).abs()
	if distance.x + distance.y != 1 or not _is_walkable(cell, map):
		return {"ok": false, "errors": ["campaign_move_not_allowed"]}
	if state["zone"] == SummitRoute.ZONE and not summit_step_allowed(state, cell):
		return {"ok": false, "errors": ["summit_custodian_blocks_engine"]}
	if state["zone"] == Lockkeeper.ZONE and not Lockkeeper.step_allowed(state["missing_lockkeeper"], cell):
		return {"ok": false, "errors": ["pump_gallery_aisle_flooded"]}
	if state["zone"] == WaterWrit.ZONE and not WaterWrit.step_allowed(state["water_writ"], cell):
		return {"ok": false, "errors": ["water_writ_gate_closed"]}
	if state["zone"] == Counterseal.ZONE and not counterseal_step_allowed(state, cell):
		return {"ok": false, "errors": ["sealhouse_press_gate_closed"]}
	if state["zone"] == CanalDispatch.ZONE and not CanalDispatch.step_allowed(state["canal_dispatch"], cell):
		return {"ok": false, "errors": ["outer_sluice_gate_closed"]}
	if state["zone"] == DryQuays.ZONE and not dry_quays_step_allowed(state, cell):
		return {"ok": false, "errors": ["dry_quays_muster_gate_closed"]}
	if state["zone"] == CedarSpine.ZONE and not cedar_spine_step_allowed(state, cell):
		return {"ok": false, "errors": ["cedar_spine_trail_closed"]}
	if state["zone"] == Sink.ZONE and not sink_step_allowed(state, cell):
		return {"ok": false, "errors": ["sink_pass_closed"]}
	if state["zone"] == RiftVision.ZONE and not iltara_vision_step_allowed(state, cell):
		return {"ok": false, "errors": ["iltara_vision_crossing_closed"]}
	if state["zone"] == StarEngine.ZONE and not star_engine_step_allowed(state, cell):
		return {"ok": false, "errors": ["star_engine_feed_unavailable"]}
	if state["zone"] == Breakwater.ZONE and not breakwater_step_allowed(state, cell):
		return {"ok": false, "errors": ["breakwater_sentry_blocks_relay"]}
	if state["zone"] == SurveyStation.ZONE and not SurveyStation.step_allowed(state["iltara_survey_station"], cell):
		return {"ok": false, "errors": ["survey_station_passage_closed"]}
	if state["zone"] == Observatory.ZONE and not Observatory.step_allowed(state["iltara_observatory"], cell):
		return {"ok": false, "errors": ["observatory_dome_closed"]}
	if state["zone"] == MeridianVault.ZONE and not meridian_vault_step_allowed(state, cell):
		return {"ok": false, "errors": ["meridian_vault_seal_closed"]}
	if state["zone"] == Causeway.ZONE and not fractured_causeway_step_allowed(state, cell):
		return {"ok": false, "errors": ["fractured_causeway_span_unstable"]}
	if at_aurelion_gate(state) and not Aurelion.step_allowed(state["aurelion_beacon"], cell):
		return {"ok": false, "errors": ["aurelion_light_bridge_dark"]}
	if at_varrak_crucible(state):
		var furnace: Dictionary = state["varrak_furnace_watch"]
		if not Varrak.step_allowed(furnace, cell):
			return {"ok": false, "errors": ["varrak_grates_hot"]}
		furnace["moves_left"] = maxi(0, furnace["moves_left"] - 1)
	if at_calitha_station(state):
		if not Calitha.step_allowed(state["calitha_quiet_signal"], cell):
			return {"ok": false, "errors": ["calitha_shutter_unpowered"]}
		if not calitha_shortcut_step_allowed(state, cell):
			return {"ok": false, "errors": ["calitha_service_hatch_closed"]}
	if state["zone"] == Therapy.ZONE and not Therapy.step_allowed(state["calitha_therapy_wards"], cell):
		return {"ok": false, "errors": ["calitha_ward_passage_unpowered"]}
	if state["zone"] == Procession.ZONE and not Procession.precinct_step_allowed(state["asterion_procession"], cell):
		return {"ok": false, "errors": ["asterion_precinct_gate_closed"]}
	if state["zone"] == Court.ZONE and not Court.step_allowed(state["astral_reflection_court"], cell):
		return {"ok": false, "errors": ["astral_layer_blocks_step"]}
	if state["zone"] == Petition.ZONE and Petition.escorting(state["veilcourt_petition"]["stage"]):
		state["veilcourt_petition"]["witness_cell"] = {"x": current.x, "y": current.y}
	if state["zone"] == NorthRelay.ZONE:
		var relay: Dictionary = state["north_meridian_relay"]
		if not NorthRelay.step_allowed(relay["stage"], cell):
			return {"ok": false, "errors": ["north_meridian_gallery_live"]}
		if relay["stage"] == NorthRelay.ESCORTING:
			relay["crew_cell"] = {"x": current.x, "y": current.y}
	if state["zone"] == Riftwatch.ZONE:
		var outpost: Dictionary = state["riftwatch_outpost"]
		if outpost["stage"] != Riftwatch.UNANCHORED:
			outpost["recoiled"] = outpost["surging"] and cell == Riftwatch.EXPOSED_TILE
			outpost["surging"] = not outpost["surging"]
			if outpost["recoiled"]:
				_set_cell(state, Riftwatch.FAR_PAD)
				return _write_checkpoint(state)
	if state["zone"] == CANAL_ZONE:
		if not canal_step_allowed(state, cell):
			return {"ok": false, "errors": ["bridge_audit_required"]}
		if cell.y >= SummitRoute.VENT_CELL.y and not state["summit_route"]["lock_open"]:
			return {"ok": false, "errors": ["far_bank_lock_closed"]}
		if cell == BRIDGE_CELL and ambush_status(state) != "won":
			_set_cell(state, cell)
			return _start_encounter(state, ArchiveEncounter.AMBUSH_ID)
		if cell == SummitRoute.LIFT_CELL and not state["summit_route"]["steam_diverted"]:
			var route: Dictionary = state["summit_route"]
			route["steam_incidents"] = mini(route["steam_incidents"] + 1, SummitRoute.MAX_STEAM_INCIDENTS)
			_set_cell(state, SummitRoute.LOCK_CELL)
			return _write_checkpoint(state)
	if state["zone"] == CedarSpine.ZONE and state["cedar_spine"]["reported"]:
		var wilderness: Dictionary = state["cedar_wilderness"]
		wilderness["travel_ticks"] = mini(wilderness["travel_ticks"] + 1, Wilderness.MAX_TRAVEL_TICKS)
	_set_cell(state, cell)
	return _write_checkpoint(state)

func meet_mentor() -> Dictionary:
	var state := load_checkpoint()
	if not state.get("ok", false):
		return state
	if not _at_anchor(state, "mentor"):
		return {"ok": false, "errors": ["mentor_out_of_reach"]}
	if state["travel"]["mentor_met"]:
		return state
	state["travel"]["mentor_met"] = true
	return _write_checkpoint(state)

func mark_safe_return() -> Dictionary:
	var state := load_checkpoint()
	if not state.get("ok", false):
		return state
	var travel: Dictionary = state["travel"]
	if not travel["mentor_met"] or not _at_anchor(state, "safe_return"):
		return {"ok": false, "errors": ["safe_return_not_ready"]}
	if travel["safe_return_marked"]:
		return state
	travel["safe_return_marked"] = true
	return _write_checkpoint(state)

func enter_archive_conflict() -> Dictionary:
	var state := load_checkpoint()
	if not state.get("ok", false):
		return state
	var status := encounter_status(state, ArchiveEncounter.ID)
	if state["origin"]["resolved_starting_area_id"] != ArchiveEncounter.AREA_ID or not _at_anchor(state, "first_conflict") or not state["travel"]["safe_return_marked"] or status in ["active", "won"]:
		return {"ok": false, "errors": ["archive_conflict_not_ready"]}
	return _start_encounter(state, ArchiveEncounter.ID)

func combat_command(actor: String, action: String, destination := Vector2i(-1, -1)) -> Dictionary:
	var state := load_checkpoint()
	if not state.get("ok", false):
		return state
	if state["encounter"].get("status") != "active":
		return {"ok": false, "errors": ["archive_conflict_inactive"]}
	var encounter_id: String = state["encounter"]["id"]
	var record := _encounter_record(state, encounter_id)
	var encounter := _replay_conflict(record, state["level_allocations"], state["equipment"])
	var command := {"actor": actor, "action": action}
	if action in ["move", ArchiveEncounter.FIELD_AID]:
		command["to"] = {"x": destination.x, "y": destination.y}
	if not encounter.apply(command):
		return {"ok": false, "errors": ["archive_command_illegal"]}
	record["commands"].append(command)
	_set_encounter(state, encounter)
	if state["encounter"]["status"] in ["defeated", "withdrawn"]:
		if encounter_id == ArchiveEncounter.CUSTODIAN_ID:
			var summit: Dictionary = state["summit"]
			summit["retreats"] = mini(summit["retreats"] + 1, SummitRoute.MAX_RETREATS)
			_set_cell(state, SummitRoute.LANDING_CELL)
		elif encounter_id == ArchiveEncounter.SEAL_BAILIFF_ID:
			_set_cell(state, Counterseal.ENTRY)
		elif encounter_id == ArchiveEncounter.QUAY_ID:
			_set_cell(state, DryQuays.ENTRY)
		elif encounter_id == ArchiveEncounter.MARAUDER_ID or Wilderness.ANCHORS.has(encounter_id):
			_set_cell(state, CedarSpine.ENTRY)
		elif encounter_id == ArchiveEncounter.ASH_BOUND_ID:
			_set_cell(state, Sink.ENTRY)
		elif encounter_id == ArchiveEncounter.BREAKWATER_ID:
			_set_cell(state, Breakwater.ENTRY)
		elif encounter_id == ArchiveEncounter.MERIDIAN_SEALKEEPER_ID:
			_set_cell(state, MeridianVault.ENTRY)
		elif encounter_id == ArchiveEncounter.CAUSEWAY_ECHO_ID:
			_set_cell(state, Causeway.ENTRY)
		elif encounter_id == ArchiveEncounter.STONEBRIAR_TOLL_RAIDER_ID:
			_set_cell(state, Waybill.WARDEN)
		elif encounter_id == ArchiveEncounter.CALITHA_ARRAY_GUARD_ID:
			_set_cell(state, Calitha.TECHNICIAN)
		elif encounter_id == ArchiveEncounter.AMBUSH_ID:
			state["canal"]["clearance"] = false
			state["canal"]["failed_crossings"] = mini(state["canal"]["failed_crossings"] + 1, MAX_FAILED_CROSSINGS)
			_set_cell(state, CANAL_ENTRY)
		else:
			var anchor := "first_conflict" if encounter_id == ArchiveEncounter.TRIAL_ID else "safe_return"
			_set_cell(state, _cell(_map(state)["spawn_anchors"][anchor]))
	return _write_checkpoint(state)

func confirm_archive_return() -> Dictionary:
	var state := load_checkpoint()
	if not state.get("ok", false):
		return state
	if encounter_status(state, ArchiveEncounter.ID) != "won" or not _at_anchor(state, "safe_return") or state["encounter"].get("status") == "active":
		return {"ok": false, "errors": ["archive_return_not_ready"]}
	if state["conflict"]["returned"]:
		return state
	state["conflict"]["returned"] = true
	return _write_checkpoint(state)

func speak_to_warden() -> Dictionary:
	var state := load_checkpoint()
	if not state.get("ok", false):
		return state
	if not state["conflict"].get("returned", false) or not _at_anchor(state, "first_conflict"):
		return {"ok": false, "errors": ["warden_not_available"]}
	var quest: Dictionary = state["warden"]
	if not quest["briefed"]:
		quest["briefed"] = true
	elif encounter_status(state, ArchiveEncounter.TRIAL_ID) == "won" and not quest["trial"]["returned"]:
		quest["trial"]["returned"] = true
		_update_progression(state)
	else:
		return state
	return _write_checkpoint(state)

func begin_warden_trial() -> Dictionary:
	var state := load_checkpoint()
	if not state.get("ok", false):
		return state
	var encounter: Dictionary = state["encounter"]
	if not state["warden"]["briefed"] or not _at_origin_cell(state, TRIAL_CELL) or encounter.get("status") == "active":
		return {"ok": false, "errors": ["warden_trial_not_ready"]}
	if encounter_status(state, ArchiveEncounter.TRIAL_ID) == "won":
		return {"ok": false, "errors": ["warden_trial_already_won"]}
	return _start_encounter(state, ArchiveEncounter.TRIAL_ID)

func use_canal_stair() -> Dictionary:
	var state := load_checkpoint()
	if not state.get("ok", false):
		return state
	if not state["warden"]["trial"].get("returned", false):
		return {"ok": false, "errors": ["warden_permit_required"]}
	if _at_origin_cell(state, STAIR_CELL):
		state["zone"] = CANAL_ZONE
		_set_cell(state, CANAL_ENTRY)
	elif state["zone"] == CANAL_ZONE and _cell(state["travel"]["cell"]) == CANAL_ENTRY:
		state["zone"] = "origin"
		_set_cell(state, STAIR_CELL)
	else:
		return {"ok": false, "errors": ["canal_stair_out_of_reach"]}
	return _write_checkpoint(state)

func present_bridge_permit() -> Dictionary:
	var state := load_checkpoint()
	if not state.get("ok", false):
		return state
	if state["zone"] != CANAL_ZONE or _cell(state["travel"]["cell"]) != BRIDGE_AUDIT_CELL or state["encounter"].get("status") == "active":
		return {"ok": false, "errors": ["bridge_audit_out_of_reach"]}
	# Access to the Canal Rings already requires the Warden permit.
	var canal: Dictionary = state["canal"]
	if canal["clearance"]:
		return state
	canal["audited"] = true
	canal["clearance"] = true
	_update_progression(state)
	return _write_checkpoint(state)

func open_far_bank_lock() -> Dictionary:
	var state := load_checkpoint()
	if not state.get("ok", false):
		return state
	if ambush_status(state) != "won":
		return {"ok": false, "errors": ["lock_requires_bridge_victory"]}
	if not _at_zone_cell(state, CANAL_ZONE, SummitRoute.LOCK_CELL):
		return {"ok": false, "errors": ["far_bank_lock_out_of_reach"]}
	if state["summit_route"]["lock_open"]:
		return state
	state["summit_route"]["lock_open"] = true
	return _write_checkpoint(state)

func divert_engine_steam() -> Dictionary:
	var state := load_checkpoint()
	if not state.get("ok", false):
		return state
	if not state["summit_route"]["lock_open"] or not _at_zone_cell(state, CANAL_ZONE, SummitRoute.VENT_CELL):
		return {"ok": false, "errors": ["engine_vent_out_of_reach"]}
	if state["summit_route"]["steam_diverted"]:
		return state
	state["summit_route"]["steam_diverted"] = true
	return _write_checkpoint(state)

func use_engine_lift(accept_hostile_zone: bool = false) -> Dictionary:
	var state := load_checkpoint()
	if not state.get("ok", false):
		return state
	if not state["summit_route"]["steam_diverted"]:
		return {"ok": false, "errors": ["engine_lift_unavailable"]}
	if _at_zone_cell(state, CANAL_ZONE, SummitRoute.LIFT_CELL):
		if not accept_hostile_zone:
			return {"ok": false, "errors": ["summit_warning_requires_confirmation"]}
		state["zone"] = SummitRoute.ZONE
		state["summit_route"]["summit_reached"] = true
		_set_cell(state, SummitRoute.LANDING_CELL)
	elif _at_zone_cell(state, SummitRoute.ZONE, SummitRoute.LANDING_CELL):
		state["zone"] = CANAL_ZONE
		_set_cell(state, SummitRoute.LIFT_CELL)
	else:
		return {"ok": false, "errors": ["engine_lift_out_of_reach"]}
	return _write_checkpoint(state)

func challenge_gantry_custodian() -> Dictionary:
	var state := load_checkpoint()
	if not state.get("ok", false):
		return state
	if not _at_zone_cell(state, SummitRoute.ZONE, SummitRoute.CUSTODIAN_CELL):
		return {"ok": false, "errors": ["custodian_out_of_reach"]}
	if state["encounter"].get("status") == "active" or encounter_status(state, ArchiveEncounter.CUSTODIAN_ID) == "won":
		return {"ok": false, "errors": ["custodian_unavailable"]}
	return _start_encounter(state, ArchiveEncounter.CUSTODIAN_ID)

func open_engine_coolant() -> Dictionary:
	var state := load_checkpoint()
	if not state.get("ok", false):
		return state
	if not _at_zone_cell(state, SummitRoute.ZONE, SummitRoute.COOLANT_CELL):
		return {"ok": false, "errors": ["coolant_control_out_of_reach"]}
	if encounter_status(state, ArchiveEncounter.CUSTODIAN_ID) != "won":
		return {"ok": false, "errors": ["engine_requires_custodian_victory"]}
	var engine: Dictionary = state["summit"]["engine"]
	if engine["coolant_open"]:
		return state
	engine["coolant_open"] = true
	return _write_checkpoint(state)

func activate_celestial_engine(accept_surge := false) -> Dictionary:
	var state := load_checkpoint()
	if not state.get("ok", false):
		return state
	if encounter_status(state, ArchiveEncounter.CUSTODIAN_ID) != "won":
		return {"ok": false, "errors": ["engine_requires_custodian_victory"]}
	if not _at_zone_cell(state, SummitRoute.ZONE, SummitRoute.ENGINE_CELL):
		return {"ok": false, "errors": ["engine_console_out_of_reach"]}
	var engine: Dictionary = state["summit"]["engine"]
	if engine["active"]:
		return state
	if engine["coolant_open"]:
		engine["active"] = true
		_update_progression(state)
	elif accept_surge:
		engine["surges"] = mini(engine["surges"] + 1, SummitRoute.MAX_SURGES)
		_set_cell(state, SummitRoute.LANDING_CELL)
	else:
		return {"ok": false, "errors": ["engine_surge_requires_confirmation"]}
	return _write_checkpoint(state)

static func return_current_action(state: Dictionary, cell: Vector2i) -> String:
	if state["zone"] != CANAL_ZONE or not state["summit"]["engine"]["active"] or state["encounter"].get("status") == "active":
		return ""
	match state["return_current"]:
		ReturnCurrent.UNREAD:
			if cell == SummitRoute.VENT_CELL:
				return ReturnCurrent.READ_PRESSURE
		ReturnCurrent.MEASURED:
			if cell == SummitRoute.LOCK_CELL:
				return ReturnCurrent.TEST_LOCK
		ReturnCurrent.TESTED:
			if cell == BRIDGE_AUDIT_CELL:
				return ReturnCurrent.FILE
		ReturnCurrent.FILED:
			if cell == BRIDGE_AUDIT_CELL:
				return ReturnCurrent.RIDE_TO_WHEEL
			if cell == SummitRoute.VENT_CELL:
				return ReturnCurrent.RIDE_TO_DESK
	return ""

func use_return_current(action: String) -> Dictionary:
	var state := load_checkpoint()
	if not state.get("ok", false):
		return state
	if action.is_empty() or action != return_current_action(state, _cell(state["travel"]["cell"])):
		return {"ok": false, "errors": ["return_current_action_unavailable"]}
	match action:
		ReturnCurrent.READ_PRESSURE:
			state["return_current"] = ReturnCurrent.MEASURED
		ReturnCurrent.TEST_LOCK:
			state["return_current"] = ReturnCurrent.TESTED
		ReturnCurrent.FILE:
			state["return_current"] = ReturnCurrent.FILED
			_update_progression(state)
		ReturnCurrent.RIDE_TO_WHEEL:
			_set_cell(state, SummitRoute.VENT_CELL)
		ReturnCurrent.RIDE_TO_DESK:
			_set_cell(state, BRIDGE_AUDIT_CELL)
			if state["missing_lockkeeper"] == Lockkeeper.AT_CARRIAGE:
				state["missing_lockkeeper"] = Lockkeeper.AT_DESK
	return _write_checkpoint(state)

static func missing_lockkeeper_action(state: Dictionary, cell: Vector2i) -> String:
	if state["return_current"] != ReturnCurrent.FILED or state["encounter"].get("status") == "active":
		return ""
	var stage: String = state["missing_lockkeeper"]
	if state["zone"] == CANAL_ZONE:
		if cell == BRIDGE_AUDIT_CELL:
			if stage == Lockkeeper.UNSTARTED:
				return Lockkeeper.ACCEPT
			if stage == Lockkeeper.AT_DESK:
				return Lockkeeper.FILE
		if cell == SummitRoute.VENT_CELL and stage in [Lockkeeper.ASSIGNED, Lockkeeper.DRAINED]:
			return Lockkeeper.ENTER
	elif state["zone"] == Lockkeeper.ZONE:
		match cell:
			Lockkeeper.ENTRY:
				return Lockkeeper.EXIT
			Lockkeeper.DRAIN_CONTROL:
				if stage == Lockkeeper.ASSIGNED:
					return Lockkeeper.DRAIN
			Lockkeeper.WATCH_PLATFORM:
				if stage == Lockkeeper.DRAINED:
					return Lockkeeper.RESCUE
	return ""

func use_missing_lockkeeper(action: String) -> Dictionary:
	var state := load_checkpoint()
	if not state.get("ok", false):
		return state
	if action.is_empty() or action != missing_lockkeeper_action(state, _cell(state["travel"]["cell"])):
		return {"ok": false, "errors": ["missing_lockkeeper_action_unavailable"]}
	match action:
		Lockkeeper.ACCEPT:
			state["missing_lockkeeper"] = Lockkeeper.ASSIGNED
		Lockkeeper.ENTER:
			state["zone"] = Lockkeeper.ZONE
			_set_cell(state, Lockkeeper.ENTRY)
		Lockkeeper.DRAIN:
			state["missing_lockkeeper"] = Lockkeeper.DRAINED
		Lockkeeper.RESCUE:
			state["missing_lockkeeper"] = Lockkeeper.ESCORTING
		Lockkeeper.EXIT:
			if state["missing_lockkeeper"] == Lockkeeper.ESCORTING:
				state["missing_lockkeeper"] = Lockkeeper.AT_CARRIAGE
			state["zone"] = CANAL_ZONE
			_set_cell(state, SummitRoute.VENT_CELL)
		Lockkeeper.FILE:
			state["missing_lockkeeper"] = Lockkeeper.FILED
			_update_progression(state)
	return _write_checkpoint(state)

static func _water_writ_canal_stop(route: String) -> Vector2i:
	return CANAL_ENTRY if route == WaterWrit.RELIEF else SummitRoute.LOCK_CELL

static func water_writ_actions(state: Dictionary, cell: Vector2i) -> Array[String]:
	if state["missing_lockkeeper"] != Lockkeeper.FILED or state["encounter"].get("status") == "active":
		return []
	var progress: Dictionary = state["water_writ"]
	if state["zone"] == CANAL_ZONE:
		if cell == BRIDGE_AUDIT_CELL:
			return [WaterWrit.ENTER]
		if progress["filed"] and cell == _water_writ_canal_stop(progress["route"]):
			return [WaterWrit.REENTER]
	elif state["zone"] == WaterWrit.ZONE:
		match cell:
			WaterWrit.ENTRY:
				return [WaterWrit.LEAVE]
			WaterWrit.RELIEF_ROSTER:
				if not progress["relief_read"]:
					return [WaterWrit.READ_RELIEF]
			WaterWrit.FREIGHT_TALLY:
				if not progress["freight_read"]:
					return [WaterWrit.READ_FREIGHT]
			WaterWrit.REVIEW_DESK:
				if WaterWrit.records_read(progress) and progress["route"].is_empty():
					return [WaterWrit.RELIEF, WaterWrit.FREIGHT]
			WaterWrit.REGISTER:
				if not progress["route"].is_empty() and not progress["filed"]:
					return [WaterWrit.FILE]
			WaterWrit.PASSAGE:
				if progress["filed"]:
					return [WaterWrit.DEPART]
	return []

func use_water_writ(action: String, confirmed := false) -> Dictionary:
	var state := load_checkpoint()
	if not state.get("ok", false):
		return state
	if action not in water_writ_actions(state, _cell(state["travel"]["cell"])):
		return {"ok": false, "errors": ["water_writ_action_unavailable"]}
	var progress: Dictionary = state["water_writ"]
	match action:
		WaterWrit.ENTER, WaterWrit.REENTER:
			state["zone"] = WaterWrit.ZONE
			_set_cell(state, WaterWrit.ENTRY if action == WaterWrit.ENTER else WaterWrit.PASSAGE)
		WaterWrit.LEAVE, WaterWrit.DEPART:
			state["zone"] = CANAL_ZONE
			_set_cell(state, BRIDGE_AUDIT_CELL if action == WaterWrit.LEAVE else _water_writ_canal_stop(progress["route"]))
		WaterWrit.READ_RELIEF:
			progress["relief_read"] = true
		WaterWrit.READ_FREIGHT:
			progress["freight_read"] = true
		WaterWrit.RELIEF, WaterWrit.FREIGHT:
			if not confirmed:
				return {"ok": false, "errors": ["water_writ_choice_requires_confirmation"]}
			progress["route"] = action
		WaterWrit.FILE:
			progress["filed"] = true
			_update_progression(state)
	return _write_checkpoint(state)

static func counterseal_step_allowed(state: Dictionary, cell: Vector2i) -> bool:
	return cell.x < Counterseal.PRESS_GATE.x or encounter_status(state, ArchiveEncounter.SEAL_BAILIFF_ID) == "won"

static func counterseal_action(state: Dictionary, cell: Vector2i) -> String:
	if not state["water_writ"]["filed"] or state["encounter"].get("status") == "active":
		return ""
	var progress: Dictionary = state["counterseal"]
	if state["zone"] == WaterWrit.ZONE and cell == WaterWrit.REGISTER:
		return Counterseal.FILE if progress["impression"] and not Counterseal.filed(progress) else Counterseal.ENTER
	if state["zone"] == Counterseal.ZONE:
		var won := encounter_status(state, ArchiveEncounter.SEAL_BAILIFF_ID) == "won"
		match cell:
			Counterseal.ENTRY:
				return Counterseal.LEAVE
			Counterseal.BAILIFF_POST:
				if not won:
					return Counterseal.CHALLENGE
			Counterseal.PRESS:
				if won and not progress["impression"]:
					return Counterseal.TAKE_IMPRESSION
	return ""

func use_counterseal(action: String, confirmed := false) -> Dictionary:
	var state := load_checkpoint()
	if not state.get("ok", false):
		return state
	if action.is_empty() or action != counterseal_action(state, _cell(state["travel"]["cell"])):
		return {"ok": false, "errors": ["counterseal_action_unavailable"]}
	match action:
		Counterseal.ENTER:
			state["zone"] = Counterseal.ZONE
			_set_cell(state, Counterseal.ENTRY)
		Counterseal.LEAVE:
			state["zone"] = WaterWrit.ZONE
			_set_cell(state, WaterWrit.REGISTER)
		Counterseal.CHALLENGE:
			if not confirmed:
				return {"ok": false, "errors": ["counterseal_challenge_requires_confirmation"]}
			return _start_encounter(state, ArchiveEncounter.SEAL_BAILIFF_ID)
		Counterseal.TAKE_IMPRESSION:
			state["counterseal"]["impression"] = true
		Counterseal.FILE:
			state["counterseal"]["bailiff"]["returned"] = true
			_update_progression(state)
	return _write_checkpoint(state)

static func canal_dispatch_action(state: Dictionary, cell: Vector2i) -> String:
	if not Counterseal.filed(state["counterseal"]) or state["encounter"].get("status") == "active":
		return ""
	var stage: String = state["canal_dispatch"]
	var route: String = state["water_writ"]["route"]
	match state["zone"]:
		WaterWrit.ZONE:
			if cell == WaterWrit.REGISTER and stage == CanalDispatch.UNISSUED:
				return CanalDispatch.COLLECT
		CANAL_ZONE:
			if cell == _water_writ_canal_stop(route) and stage != CanalDispatch.UNISSUED:
				return CanalDispatch.DEPART
		CanalDispatch.ZONE:
			if cell == CanalDispatch.LANDING:
				return CanalDispatch.RETURN
			if cell == CanalDispatch.SIGNAL_POST and stage == CanalDispatch.ISSUED:
				return CanalDispatch.SIGNAL
			if stage == CanalDispatch.SIGNALLED and cell == CanalDispatch.DESKS[route]:
				return CanalDispatch.DELIVER
	return ""

func use_canal_dispatch(action: String, confirmed := false) -> Dictionary:
	var state := load_checkpoint()
	if not state.get("ok", false):
		return state
	if action.is_empty() or action != canal_dispatch_action(state, _cell(state["travel"]["cell"])):
		return {"ok": false, "errors": ["canal_dispatch_action_unavailable"]}
	match action:
		CanalDispatch.COLLECT:
			state["canal_dispatch"] = CanalDispatch.ISSUED
		CanalDispatch.DEPART:
			if not confirmed:
				return {"ok": false, "errors": ["canal_dispatch_departure_requires_confirmation"]}
			state["zone"] = CanalDispatch.ZONE
			_set_cell(state, CanalDispatch.LANDING)
		CanalDispatch.SIGNAL:
			state["canal_dispatch"] = CanalDispatch.SIGNALLED
		CanalDispatch.DELIVER:
			state["canal_dispatch"] = CanalDispatch.DELIVERED
			_update_progression(state)
		CanalDispatch.RETURN:
			state["zone"] = CANAL_ZONE
			_set_cell(state, _water_writ_canal_stop(state["water_writ"]["route"]))
	return _write_checkpoint(state)

static func dry_quays_step_allowed(state: Dictionary, cell: Vector2i) -> bool:
	return cell.x <= DryQuays.MUSTER_GATE.x or encounter_status(state, ArchiveEncounter.QUAY_ID) == "won"

static func dry_quays_action(state: Dictionary, cell: Vector2i) -> String:
	if state["canal_dispatch"] != CanalDispatch.DELIVERED or state["encounter"].get("status") == "active":
		return ""
	if state["zone"] == CanalDispatch.ZONE and cell == DryQuays.DEPOT_WALKWAY:
		return DryQuays.ENTER
	if state["zone"] == DryQuays.ZONE:
		var progress: Dictionary = state["dry_quays"]
		var won := encounter_status(state, ArchiveEncounter.QUAY_ID) == "won"
		match cell:
			DryQuays.ENTRY:
				return DryQuays.LEAVE
			DryQuays.FACTOR:
				if not progress["briefed"]:
					return DryQuays.BRIEF
				if progress["manifest_copied"] and not progress["manifest_reported"]:
					return DryQuays.REPORT_MANIFEST
			DryQuays.MUSTER_GATE:
				if progress["briefed"] and not won:
					return DryQuays.CONFRONT
			DryQuays.MANIFEST:
				if won and not progress["manifest_copied"]:
					return DryQuays.COPY_MANIFEST
	return ""

func use_dry_quays(action: String, confirmed := false) -> Dictionary:
	var state := load_checkpoint()
	if not state.get("ok", false):
		return state
	if action.is_empty() or action != dry_quays_action(state, _cell(state["travel"]["cell"])):
		return {"ok": false, "errors": ["dry_quays_action_unavailable"]}
	var progress: Dictionary = state["dry_quays"]
	match action:
		DryQuays.ENTER:
			state["zone"] = DryQuays.ZONE
			_set_cell(state, DryQuays.ENTRY)
		DryQuays.LEAVE:
			state["zone"] = CanalDispatch.ZONE
			_set_cell(state, DryQuays.DEPOT_WALKWAY)
		DryQuays.BRIEF:
			progress["briefed"] = true
		DryQuays.CONFRONT:
			if not confirmed:
				return {"ok": false, "errors": ["dry_quays_confront_requires_confirmation"]}
			return _start_encounter(state, ArchiveEncounter.QUAY_ID)
		DryQuays.COPY_MANIFEST:
			progress["manifest_copied"] = true
		DryQuays.REPORT_MANIFEST:
			progress["manifest_reported"] = true
			_update_progression(state)
	return _write_checkpoint(state)

static func cedar_spine_step_allowed(state: Dictionary, cell: Vector2i) -> bool:
	if cell.x < CedarSpine.CAMP.x or (cell == CedarSpine.CAMP and state["cedar_spine"]["trail_charted"]):
		return true
	return encounter_status(state, ArchiveEncounter.MARAUDER_ID) == "won"

static func cedar_spine_action(state: Dictionary, cell: Vector2i) -> String:
	if not state["dry_quays"]["manifest_reported"] or state["encounter"].get("status") == "active":
		return ""
	var progress: Dictionary = state["cedar_spine"]
	if state["zone"] == DryQuays.ZONE:
		if cell == DryQuays.CEDAR_GATE:
			return CedarSpine.ENTER
		if cell == DryQuays.FACTOR and progress["houses_found"] and not progress["reported"]:
			return CedarSpine.REPORT
	elif state["zone"] == CedarSpine.ZONE:
		var won := encounter_status(state, ArchiveEncounter.MARAUDER_ID) == "won"
		match cell:
			CedarSpine.ENTRY:
				return CedarSpine.LEAVE
			CedarSpine.LOOKOUT:
				if not progress["trail_charted"]:
					return CedarSpine.CHART
			CedarSpine.CAMP:
				if progress["trail_charted"] and not won:
					return CedarSpine.CONFRONT
			CedarSpine.LANDING:
				if won and not progress["houses_found"]:
					return CedarSpine.FIND_HOUSES
		if cedar_wilderness_status(state, Wilderness.anchor_at(cell)) == Wilderness.READY:
			return Wilderness.CONFRONT
	return ""

static func cedar_wilderness_status(state: Dictionary, encounter_id: String) -> String:
	if state["zone"] != CedarSpine.ZONE or not state["cedar_spine"]["reported"] or not Wilderness.ANCHORS.has(encounter_id):
		return ""
	if encounter_id == Wilderness.PATROL_ID and ekur_faction_standing(state, ArchiveAccord.PRESSURE_FRONT) > 0:
		return Wilderness.FRIENDLY
	var progress: Dictionary = state["cedar_wilderness"]
	var record: Dictionary = progress["encounters"].get(encounter_id, {})
	if not record.is_empty() and record["spawn_bucket"] == Wilderness.bucket(progress["travel_ticks"]):
		return Wilderness.QUIET
	return Wilderness.READY

func use_cedar_spine(action: String, confirmed := false) -> Dictionary:
	var state := load_checkpoint()
	if not state.get("ok", false):
		return state
	if action.is_empty() or action != cedar_spine_action(state, _cell(state["travel"]["cell"])):
		return {"ok": false, "errors": ["cedar_spine_action_unavailable"]}
	var progress: Dictionary = state["cedar_spine"]
	match action:
		CedarSpine.ENTER:
			if not confirmed:
				return {"ok": false, "errors": ["cedar_spine_requires_confirmation"]}
			state["zone"] = CedarSpine.ZONE
			_set_cell(state, CedarSpine.ENTRY)
		CedarSpine.LEAVE:
			state["zone"] = DryQuays.ZONE
			_set_cell(state, DryQuays.CEDAR_GATE)
		CedarSpine.CHART:
			progress["trail_charted"] = true
		CedarSpine.CONFRONT:
			return _start_encounter(state, ArchiveEncounter.MARAUDER_ID)
		Wilderness.CONFRONT:
			var encounter_id := Wilderness.anchor_at(_cell(state["travel"]["cell"]))
			var spawn_bucket := Wilderness.bucket(state["cedar_wilderness"]["travel_ticks"])
			return _start_encounter(state, encounter_id, spawn_bucket)
		CedarSpine.FIND_HOUSES:
			progress["houses_found"] = true
		CedarSpine.REPORT:
			progress["reported"] = true
			_update_progression(state)
	return _write_checkpoint(state)

static func sink_step_allowed(state: Dictionary, cell: Vector2i) -> bool:
	if cell.x < Sink.GALLERY.x:
		return true
	if not state["sink"]["gallery_drained"]:
		return false
	return cell.x <= Sink.WARD.x or encounter_status(state, ArchiveEncounter.ASH_BOUND_ID) == "won"

static func sink_action(state: Dictionary, cell: Vector2i) -> String:
	if not state["cedar_spine"]["reported"] or state["encounter"].get("status") == "active":
		return ""
	var progress: Dictionary = state["sink"]
	match state["zone"]:
		"origin":
			if cell == Sink.EXTERIOR:
				return Sink.ENTER
		WaterWrit.ZONE:
			if cell == WaterWrit.REGISTER and progress["register_copied"] and not progress["register_filed"]:
				return Sink.REPORT
		Sink.ZONE:
			var won := encounter_status(state, ArchiveEncounter.ASH_BOUND_ID) == "won"
			match cell:
				Sink.ENTRY:
					return Sink.LEAVE
				Sink.DRAIN_WHEEL:
					if not progress["gallery_drained"]:
						return Sink.DRAIN
				Sink.WARD:
					if progress["gallery_drained"] and not won:
						return Sink.CONFRONT
				Sink.REGISTER:
					if won and not progress["register_copied"]:
						return Sink.COPY
	return ""

func use_sink(action: String, confirmed := false) -> Dictionary:
	var state := load_checkpoint()
	if not state.get("ok", false):
		return state
	if action.is_empty() or action != sink_action(state, _cell(state["travel"]["cell"])):
		return {"ok": false, "errors": ["sink_action_unavailable"]}
	var progress: Dictionary = state["sink"]
	match action:
		Sink.ENTER:
			if not confirmed:
				return {"ok": false, "errors": ["sink_warning_requires_confirmation"]}
			state["zone"] = Sink.ZONE
			_set_cell(state, Sink.ENTRY)
		Sink.LEAVE:
			state["zone"] = "origin"
			_set_cell(state, Sink.EXTERIOR)
		Sink.DRAIN:
			progress["gallery_drained"] = true
		Sink.CONFRONT:
			return _start_encounter(state, ArchiveEncounter.ASH_BOUND_ID)
		Sink.COPY:
			progress["register_copied"] = true
		Sink.REPORT:
			progress["register_filed"] = true
			_update_progression(state)
	return _write_checkpoint(state)

static func _dry_quays_nexus_ready(state: Dictionary) -> bool:
	return state["sink"]["register_filed"] and state["summit_route"]["summit_reached"] and state["summit"]["engine"]["active"]

static func dry_quays_nexus_actions(state: Dictionary, cell: Vector2i) -> Array[String]:
	if not _dry_quays_nexus_ready(state) or state["encounter"].get("status") == "active":
		return []
	var stage: String = state["dry_quays_nexus"]
	if state["zone"] == SummitRoute.ZONE and cell == SummitRoute.TEMPLE_CELL:
		if stage == Nexus.DORMANT:
			return [Nexus.RECORD_SIGNAL]
		if stage == Nexus.ATTUNED:
			return [Nexus.TO_QUAYS]
	elif state["zone"] == DryQuays.ZONE and cell == DryQuays.NEXUS_CELL:
		if stage == Nexus.SIGNAL_RECORDED:
			return [Nexus.ATTUNE]
		if stage == Nexus.ATTUNED:
			return [Nexus.TO_SUMMIT, Nexus.TO_ILTARA]
	elif state["zone"] == Iltara.ZONE and stage == Nexus.ATTUNED:
		if cell == Iltara.ARRIVAL:
			return [Nexus.TO_QUAYS]
		if cell == Iltara.REGISTRAR and not state["iltara_register_filed"]:
			return [Nexus.FILE_ILTARA_REGISTER]
	return []

func use_dry_quays_nexus(action: String, accept_hostile_zone := false) -> Dictionary:
	var state := load_checkpoint()
	if not state.get("ok", false):
		return state
	if action not in dry_quays_nexus_actions(state, _cell(state["travel"]["cell"])):
		return {"ok": false, "errors": ["dry_quays_nexus_action_unavailable"]}
	match action:
		Nexus.RECORD_SIGNAL:
			state["dry_quays_nexus"] = Nexus.SIGNAL_RECORDED
		Nexus.ATTUNE:
			state["dry_quays_nexus"] = Nexus.ATTUNED
		Nexus.TO_SUMMIT:
			if not accept_hostile_zone:
				return {"ok": false, "errors": ["dry_quays_nexus_warning_requires_confirmation"]}
			state["zone"] = SummitRoute.ZONE
			_set_cell(state, SummitRoute.TEMPLE_CELL)
		Nexus.TO_ILTARA:
			state["zone"] = Iltara.ZONE
			_set_cell(state, Iltara.ARRIVAL)
		Nexus.TO_QUAYS:
			state["zone"] = DryQuays.ZONE
			_set_cell(state, DryQuays.NEXUS_CELL)
		Nexus.FILE_ILTARA_REGISTER:
			state["iltara_register_filed"] = true
	return _write_checkpoint(state)

static func iltara_vision_step_allowed(state: Dictionary, cell: Vector2i) -> bool:
	return cell.x < RiftVision.CROSSING.x or state["iltara_vision"] != RiftVision.UNSEEN

static func iltara_vision_action(state: Dictionary, cell: Vector2i) -> String:
	if not state["iltara_register_filed"] or state["encounter"].get("status") == "active":
		return ""
	var stage: String = state["iltara_vision"]
	if state["zone"] == Iltara.ZONE:
		if cell == Iltara.OVERLOOK and stage in [RiftVision.UNSEEN, RiftVision.SIGNAL_TRACED]:
			return RiftVision.ENTER
		if cell == Iltara.REGISTRAR and stage == RiftVision.WITNESSED:
			return RiftVision.REPORT
	elif state["zone"] == RiftVision.ZONE:
		if cell == RiftVision.ENTRY:
			return RiftVision.RETURN
		if cell == RiftVision.TRACE_CELL and stage == RiftVision.UNSEEN:
			return RiftVision.TRACE
		if cell == RiftVision.ENGINE_IMPRINT and stage == RiftVision.SIGNAL_TRACED:
			return RiftVision.OBSERVE
	return ""

func use_iltara_vision(action: String, accept_vision := false) -> Dictionary:
	var state := load_checkpoint()
	if not state.get("ok", false):
		return state
	if action.is_empty() or action != iltara_vision_action(state, _cell(state["travel"]["cell"])):
		return {"ok": false, "errors": ["iltara_vision_action_unavailable"]}
	match action:
		RiftVision.ENTER:
			if not accept_vision:
				return {"ok": false, "errors": ["iltara_vision_requires_confirmation"]}
			state["zone"] = RiftVision.ZONE
			_set_cell(state, RiftVision.ENTRY)
		RiftVision.RETURN:
			state["zone"] = Iltara.ZONE
			_set_cell(state, Iltara.OVERLOOK)
		RiftVision.TRACE:
			state["iltara_vision"] = RiftVision.SIGNAL_TRACED
		RiftVision.OBSERVE:
			state["iltara_vision"] = RiftVision.WITNESSED
		RiftVision.REPORT:
			state["iltara_vision"] = RiftVision.REPORTED
	return _write_checkpoint(state)

static func star_engine_step_allowed(state: Dictionary, cell: Vector2i) -> bool:
	return cell.x < StarEngine.CROSSING.x or state["star_engine"]["stage"] in [StarEngine.AUXILIARY_LIVE, StarEngine.SURVEYED, StarEngine.FILED]

static func star_engine_action(state: Dictionary, cell: Vector2i) -> String:
	if state["iltara_vision"] != RiftVision.REPORTED or state["encounter"].get("status") == "active":
		return ""
	var stage: String = state["star_engine"]["stage"]
	match state["zone"]:
		Sink.ZONE:
			if cell == Sink.STAR_ENGINE_HATCH:
				return StarEngine.ENTER
		StarEngine.ZONE:
			if cell == StarEngine.ENTRY:
				return StarEngine.RETURN
			if cell == StarEngine.GROUND_CELL and stage == StarEngine.UNSURVEYED:
				return StarEngine.GROUND
			if cell == StarEngine.FEED_CELL and stage in [StarEngine.UNSURVEYED, StarEngine.GROUNDED]:
				return StarEngine.TEST_FEED
			if cell == StarEngine.SURVEY_CELL and stage == StarEngine.AUXILIARY_LIVE:
				return StarEngine.SURVEY
		WaterWrit.ZONE:
			if cell == WaterWrit.REGISTER and stage == StarEngine.SURVEYED:
				return StarEngine.FILE
	return ""

func use_star_engine(action: String, accept_vault_risk := false) -> Dictionary:
	var state := load_checkpoint()
	if not state.get("ok", false):
		return state
	if action.is_empty() or action != star_engine_action(state, _cell(state["travel"]["cell"])):
		return {"ok": false, "errors": ["star_engine_action_unavailable"]}
	var progress: Dictionary = state["star_engine"]
	match action:
		StarEngine.ENTER:
			if not accept_vault_risk:
				return {"ok": false, "errors": ["star_engine_requires_confirmation"]}
			state["zone"] = StarEngine.ZONE
			_set_cell(state, StarEngine.ENTRY)
		StarEngine.RETURN:
			state["zone"] = Sink.ZONE
			_set_cell(state, Sink.STAR_ENGINE_HATCH)
		StarEngine.GROUND:
			progress["stage"] = StarEngine.GROUNDED
		StarEngine.TEST_FEED:
			if progress["stage"] == StarEngine.GROUNDED:
				progress["stage"] = StarEngine.AUXILIARY_LIVE
			else:
				progress["feed_tripped"] = true
				_set_cell(state, StarEngine.ENTRY)
		StarEngine.SURVEY:
			progress["stage"] = StarEngine.SURVEYED
		StarEngine.FILE:
			progress["stage"] = StarEngine.FILED
			_update_progression(state)
	return _write_checkpoint(state)

static func convergence_trial_action(state: Dictionary, cell: Vector2i) -> String:
	if state["star_engine"]["stage"] != StarEngine.FILED or state["encounter"].get("status") == "active":
		return ""
	var stage: String = state["convergence_return"]
	match state["zone"]:
		StarEngine.ZONE:
			if cell == StarEngine.ENTRY and stage == ConvergenceTrial.UNBOUND:
				return ConvergenceTrial.BIND
			if cell == StarEngine.SURVEY_CELL and stage == ConvergenceTrial.ANCHOR_BOUND:
				return ConvergenceTrial.ENTER
		ConvergenceTrial.ZONE:
			if cell == ConvergenceTrial.ENTRY:
				return ConvergenceTrial.RECALL
			if cell == ConvergenceTrial.BEACON and stage == ConvergenceTrial.ANCHOR_BOUND:
				return ConvergenceTrial.SYNC
		WaterWrit.ZONE:
			if cell == WaterWrit.REGISTER and stage == ConvergenceTrial.RETURN_PROVEN:
				return ConvergenceTrial.FILE
	return ""

func use_convergence_trial(action: String, accept_trial := false) -> Dictionary:
	var state := load_checkpoint()
	if not state.get("ok", false):
		return state
	if action.is_empty() or action != convergence_trial_action(state, _cell(state["travel"]["cell"])):
		return {"ok": false, "errors": ["convergence_trial_action_unavailable"]}
	match action:
		ConvergenceTrial.BIND:
			state["convergence_return"] = ConvergenceTrial.ANCHOR_BOUND
		ConvergenceTrial.ENTER:
			if not accept_trial:
				return {"ok": false, "errors": ["convergence_trial_requires_confirmation"]}
			state["zone"] = ConvergenceTrial.ZONE
			_set_cell(state, ConvergenceTrial.ENTRY)
		ConvergenceTrial.SYNC:
			state["convergence_return"] = ConvergenceTrial.BEACON_SYNCED
		ConvergenceTrial.RECALL:
			state["zone"] = StarEngine.ZONE
			_set_cell(state, StarEngine.ENTRY)
			if state["convergence_return"] == ConvergenceTrial.BEACON_SYNCED:
				state["convergence_return"] = ConvergenceTrial.RETURN_PROVEN
		ConvergenceTrial.FILE:
			state["convergence_return"] = ConvergenceTrial.FILED
	return _write_checkpoint(state)

static func ekur_faction_standing(state: Dictionary, faction: String) -> int:
	var standing: Dictionary = ArchiveAccord.STANDING.get(state["archive_accord"]["decision"], {})
	return standing.get(faction, 0)

static func ekur_act_i_complete(state: Dictionary) -> bool:
	return not state["archive_accord"]["decision"].is_empty()

static func archive_accord_actions(state: Dictionary, cell: Vector2i) -> Array[String]:
	if state["zone"] != WaterWrit.ZONE or state["encounter"].get("status") == "active":
		return []
	if state["convergence_return"] != ConvergenceTrial.FILED or ekur_act_i_complete(state):
		return []
	var progress: Dictionary = state["archive_accord"]
	if cell == WaterWrit.FREIGHT_TALLY and not progress["heard_home_order"]:
		return [ArchiveAccord.HEAR_HOME_ORDER]
	if cell == WaterWrit.RELIEF_ROSTER and not progress["heard_houses"]:
		return [ArchiveAccord.HEAR_HOUSES]
	if cell == WaterWrit.REGISTER and progress["heard_home_order"] and progress["heard_houses"]:
		return [ArchiveAccord.PUBLIC_INDEX, ArchiveAccord.HOUSE_COPIES]
	return []

func use_archive_accord(action: String, confirm_decision := false) -> Dictionary:
	var state := load_checkpoint()
	if not state.get("ok", false):
		return state
	if action not in archive_accord_actions(state, _cell(state["travel"]["cell"])):
		return {"ok": false, "errors": ["archive_accord_action_unavailable"]}
	var progress: Dictionary = state["archive_accord"]
	match action:
		ArchiveAccord.HEAR_HOME_ORDER:
			progress["heard_home_order"] = true
		ArchiveAccord.HEAR_HOUSES:
			progress["heard_houses"] = true
		ArchiveAccord.PUBLIC_INDEX, ArchiveAccord.HOUSE_COPIES:
			if not confirm_decision:
				return {"ok": false, "errors": ["archive_accord_confirmation_required"]}
			progress["decision"] = action
			_update_progression(state)
	return _write_checkpoint(state)

static func ekur_act_ii_ready(state: Dictionary) -> bool:
	return ekur_act_i_complete(state) and state["progression"]["level"] >= ActTwoSignal.REQUIRED_LEVEL

static func act_two_signal_action(state: Dictionary, cell: Vector2i) -> String:
	if not ekur_act_ii_ready(state) or state["encounter"].get("status") == "active":
		return ""
	var stage: String = state["act_two_signal"]
	match state["zone"]:
		WaterWrit.ZONE:
			if stage == ActTwoSignal.UNSTARTED and cell == WaterWrit.REGISTER:
				return ActTwoSignal.BEGIN
		Iltara.ZONE:
			if stage == ActTwoSignal.BRIEFED and cell == Iltara.ARRIVAL:
				return ActTwoSignal.MEASURE_NEXUS
			if stage == ActTwoSignal.NEXUS_MEASURED and cell == Iltara.OVERLOOK:
				return ActTwoSignal.MEASURE_OVERLOOK
			if stage == ActTwoSignal.OVERLOOK_MEASURED and cell == Iltara.REGISTRAR:
				return ActTwoSignal.REPORT
	return ""

func act_on_stray_signal(action: String) -> Dictionary:
	var state := load_checkpoint()
	if not state.get("ok", false):
		return state
	if action.is_empty() or action != act_two_signal_action(state, _cell(state["travel"]["cell"])):
		return {"ok": false, "errors": ["act_two_signal_action_unavailable"]}
	match action:
		ActTwoSignal.BEGIN:
			state["act_two_signal"] = ActTwoSignal.BRIEFED
		ActTwoSignal.MEASURE_NEXUS:
			state["act_two_signal"] = ActTwoSignal.NEXUS_MEASURED
		ActTwoSignal.MEASURE_OVERLOOK:
			state["act_two_signal"] = ActTwoSignal.OVERLOOK_MEASURED
		ActTwoSignal.REPORT:
			state["act_two_signal"] = ActTwoSignal.REPORTED
			_update_progression(state)
	return _write_checkpoint(state)

static func breakwater_step_allowed(state: Dictionary, cell: Vector2i) -> bool:
	return cell.x <= Breakwater.SENTRY_CELL.x or encounter_status(state, ArchiveEncounter.BREAKWATER_ID) == "won"

static func breakwater_action(state: Dictionary, cell: Vector2i) -> String:
	if state["act_two_signal"] != ActTwoSignal.REPORTED or state["encounter"].get("status") == "active":
		return ""
	var progress: Dictionary = state["breakwater"]
	var cleared := encounter_status(state, ArchiveEncounter.BREAKWATER_ID) == "won"
	match state["zone"]:
		Iltara.ZONE:
			if cell == Iltara.BREAKWATER_STEPS:
				return Breakwater.ENTER
			if cell == Iltara.REGISTRAR and progress["relay_sampled"] and not progress["reported"]:
				return Breakwater.REPORT
		Breakwater.ZONE:
			if cell == Breakwater.ENTRY:
				return Breakwater.RETURN
			if cell == Breakwater.SENTRY_CELL and not cleared:
				return Breakwater.CONFRONT
			if cell == Breakwater.RELAY_CELL and cleared and not progress["relay_sampled"]:
				return Breakwater.SAMPLE
	return ""

func use_breakwater(action: String, accept_breakwater_risk := false) -> Dictionary:
	var state := load_checkpoint()
	if not state.get("ok", false):
		return state
	if action.is_empty() or action != breakwater_action(state, _cell(state["travel"]["cell"])):
		return {"ok": false, "errors": ["breakwater_action_unavailable"]}
	match action:
		Breakwater.ENTER:
			if not accept_breakwater_risk:
				return {"ok": false, "errors": ["breakwater_requires_confirmation"]}
			state["zone"] = Breakwater.ZONE
			_set_cell(state, Breakwater.ENTRY)
		Breakwater.RETURN:
			state["zone"] = Iltara.ZONE
			_set_cell(state, Iltara.BREAKWATER_STEPS)
		Breakwater.CONFRONT:
			return _start_encounter(state, ArchiveEncounter.BREAKWATER_ID)
		Breakwater.SAMPLE:
			state["breakwater"]["relay_sampled"] = true
		Breakwater.REPORT:
			state["breakwater"]["reported"] = true
			_update_progression(state)
	return _write_checkpoint(state)

static func aqueduct_actions(state: Dictionary, cell: Vector2i) -> Array[String]:
	if not state["breakwater"]["reported"] or state["encounter"].get("status") == "active":
		return []
	var stage: String = state["iltara_aqueduct"]
	match state["zone"]:
		Iltara.ZONE:
			if cell == Iltara.AQUEDUCT_GATE:
				return [Aqueduct.ENTER]
			if cell == Iltara.REGISTRAR and stage == Aqueduct.RECORDED:
				return [Aqueduct.FILE]
		Aqueduct.ZONE:
			match cell:
				Aqueduct.INTAKE:
					return [Aqueduct.LEAVE]
				Aqueduct.GAUGE:
					if stage == Aqueduct.UNTRACED:
						return [Aqueduct.READ_GAUGE]
				Aqueduct.COIL:
					if stage in [Aqueduct.TRACED, Aqueduct.TRIPPED]:
						return [Aqueduct.ALIGN_RISE, Aqueduct.ALIGN_EBB]
				Aqueduct.APERTURE:
					if stage == Aqueduct.ALIGNED or Aqueduct.has_crossed(stage):
						return [Aqueduct.CROSS]
				Aqueduct.RETURN_ANCHOR:
					return [Aqueduct.RETURN]
				Aqueduct.SURVEY_PLATE:
					if stage == Aqueduct.CROSSED:
						return [Aqueduct.COPY_PLATE]
	return []

func use_iltara_aqueduct(action: String, confirm_crossing := false) -> Dictionary:
	var state := load_checkpoint()
	if not state.get("ok", false):
		return state
	if action not in aqueduct_actions(state, _cell(state["travel"]["cell"])):
		return {"ok": false, "errors": ["aqueduct_action_unavailable"]}
	match action:
		Aqueduct.ENTER:
			state["zone"] = Aqueduct.ZONE
			_set_cell(state, Aqueduct.INTAKE)
		Aqueduct.LEAVE:
			state["zone"] = Iltara.ZONE
			_set_cell(state, Iltara.AQUEDUCT_GATE)
		Aqueduct.READ_GAUGE:
			state["iltara_aqueduct"] = Aqueduct.TRACED
		Aqueduct.ALIGN_RISE:
			state["iltara_aqueduct"] = Aqueduct.TRIPPED
			_set_cell(state, Aqueduct.INTAKE)
		Aqueduct.ALIGN_EBB:
			state["iltara_aqueduct"] = Aqueduct.ALIGNED
		Aqueduct.CROSS:
			if not confirm_crossing:
				return {"ok": false, "errors": ["aqueduct_crossing_requires_confirmation"]}
			if state["iltara_aqueduct"] == Aqueduct.ALIGNED:
				state["iltara_aqueduct"] = Aqueduct.CROSSED
			_set_cell(state, Aqueduct.RETURN_ANCHOR)
		Aqueduct.RETURN:
			_set_cell(state, Aqueduct.APERTURE)
		Aqueduct.COPY_PLATE:
			state["iltara_aqueduct"] = Aqueduct.RECORDED
		Aqueduct.FILE:
			state["iltara_aqueduct"] = Aqueduct.FILED
			_update_progression(state)
	return _write_checkpoint(state)

static func survey_station_actions(state: Dictionary, cell: Vector2i) -> Array[String]:
	if state["iltara_aqueduct"] != Aqueduct.FILED or state["encounter"].get("status") == "active":
		return []
	var progress: Dictionary = state["iltara_survey_station"]
	match state["zone"]:
		Iltara.ZONE:
			if cell == Iltara.SURVEY_JETTY:
				return [SurveyStation.ENTER]
			if cell == Iltara.REGISTRAR and progress["log_copied"] and not progress["filed"]:
				return [SurveyStation.FILE]
		SurveyStation.ZONE:
			match cell:
				SurveyStation.LANDING:
					return [SurveyStation.RETURN]
				SurveyStation.HARBOR_RECEIVER:
					if not progress["harbor_reading"]:
						return [SurveyStation.READ_HARBOR]
				SurveyStation.UPLAND_RECEIVER:
					if not progress["upland_reading"]:
						return [SurveyStation.READ_UPLAND]
				SurveyStation.POWER_SWITCH:
					if SurveyStation.readings_complete(progress) and progress["powered_route"].is_empty():
						return [SurveyStation.POWER_BRIDGE, SurveyStation.POWER_STAIR]
				SurveyStation.RECORDS:
					if not progress["log_copied"]:
						return [SurveyStation.COPY_LOG]
	return []

func use_iltara_survey_station(action: String, confirm_route := false) -> Dictionary:
	var state := load_checkpoint()
	if not state.get("ok", false):
		return state
	if action not in survey_station_actions(state, _cell(state["travel"]["cell"])):
		return {"ok": false, "errors": ["survey_station_action_unavailable"]}
	var progress: Dictionary = state["iltara_survey_station"]
	match action:
		SurveyStation.ENTER:
			state["zone"] = SurveyStation.ZONE
			_set_cell(state, SurveyStation.LANDING)
		SurveyStation.RETURN:
			state["zone"] = Iltara.ZONE
			_set_cell(state, Iltara.SURVEY_JETTY)
		SurveyStation.READ_HARBOR:
			progress["harbor_reading"] = true
		SurveyStation.READ_UPLAND:
			progress["upland_reading"] = true
		SurveyStation.POWER_BRIDGE, SurveyStation.POWER_STAIR:
			if not confirm_route:
				return {"ok": false, "errors": ["survey_station_route_requires_confirmation"]}
			progress["powered_route"] = action
		SurveyStation.COPY_LOG:
			progress["log_copied"] = true
		SurveyStation.FILE:
			progress["filed"] = true
			_update_progression(state)
	return _write_checkpoint(state)

static func observatory_actions(state: Dictionary, cell: Vector2i) -> Array[String]:
	if not state["iltara_survey_station"]["filed"] or state["encounter"].get("status") == "active":
		return []
	var progress: Dictionary = state["iltara_observatory"]
	match state["zone"]:
		SurveyStation.ZONE:
			if cell == SurveyStation.RECORDS:
				return [Observatory.ENTER]
		Iltara.ZONE:
			if cell == Iltara.REGISTRAR and progress["echo_recorded"] and not progress["filed"]:
				return [Observatory.FILE]
		Observatory.ZONE:
			match cell:
				Observatory.ENTRY:
					return [Observatory.RETURN]
				Observatory.BAND_SCOPE:
					if not progress["band_read"]:
						return [Observatory.READ_BAND]
				Observatory.RING_SCOPE:
					if not progress["ring_read"]:
						return [Observatory.READ_RING]
				Observatory.CHART_DESK:
					if progress["band_read"] and progress["ring_read"] and not progress["chart_plotted"]:
						return [Observatory.PLOT_A, Observatory.PLOT_B, Observatory.PLOT_C]
				Observatory.DOME_LENS:
					if progress["chart_plotted"] and not progress["echo_recorded"]:
						return [Observatory.RECORD_ECHO]
	return []

func use_iltara_observatory(action: String) -> Dictionary:
	var state := load_checkpoint()
	if not state.get("ok", false):
		return state
	if action not in observatory_actions(state, _cell(state["travel"]["cell"])):
		return {"ok": false, "errors": ["observatory_action_unavailable"]}
	var progress: Dictionary = state["iltara_observatory"]
	match action:
		Observatory.ENTER:
			state["zone"] = Observatory.ZONE
			_set_cell(state, Observatory.ENTRY)
		Observatory.RETURN:
			state["zone"] = SurveyStation.ZONE
			_set_cell(state, SurveyStation.RECORDS)
		Observatory.READ_BAND:
			progress["band_read"] = true
		Observatory.READ_RING:
			progress["ring_read"] = true
		Observatory.PLOT_A, Observatory.PLOT_B, Observatory.PLOT_C:
			if not Observatory.plot_matches(action):
				return {"ok": false, "errors": ["observatory_plot_mismatch"]}
			progress["chart_plotted"] = true
		Observatory.RECORD_ECHO:
			progress["echo_recorded"] = true
		Observatory.FILE:
			progress["filed"] = true
			_update_progression(state)
	return _write_checkpoint(state)

static func meridian_vault_step_allowed(state: Dictionary, cell: Vector2i) -> bool:
	return cell.x <= MeridianVault.SEAL_DOOR.x or encounter_status(state, ArchiveEncounter.MERIDIAN_SEALKEEPER_ID) == "won"

static func meridian_vault_action(state: Dictionary, cell: Vector2i) -> String:
	if not state["iltara_observatory"]["filed"] or state["encounter"].get("status") == "active":
		return ""
	var progress: Dictionary = state["meridian_vault"]
	var cleared := encounter_status(state, ArchiveEncounter.MERIDIAN_SEALKEEPER_ID) == "won"
	match state["zone"]:
		Observatory.ZONE:
			if cell == Observatory.DOME_LENS:
				return MeridianVault.ENTER
		Iltara.ZONE:
			if cell == Iltara.REGISTRAR and progress["dispatch_read"] and not progress["filed"]:
				return MeridianVault.FILE
		MeridianVault.ZONE:
			match cell:
				MeridianVault.ENTRY:
					return MeridianVault.RETURN
				MeridianVault.SEAL_DOOR:
					if not cleared:
						return MeridianVault.CONFRONT
				MeridianVault.DISPATCH_CELL:
					if cleared and not progress["dispatch_read"]:
						return MeridianVault.READ_DISPATCH
	return ""

func use_meridian_vault(action: String, accept_risk := false) -> Dictionary:
	var state := load_checkpoint()
	if not state.get("ok", false):
		return state
	if action.is_empty() or action != meridian_vault_action(state, _cell(state["travel"]["cell"])):
		return {"ok": false, "errors": ["meridian_vault_action_unavailable"]}
	match action:
		MeridianVault.ENTER:
			if not accept_risk:
				return {"ok": false, "errors": ["meridian_vault_requires_confirmation"]}
			state["zone"] = MeridianVault.ZONE
			_set_cell(state, MeridianVault.ENTRY)
		MeridianVault.RETURN:
			state["zone"] = Observatory.ZONE
			_set_cell(state, Observatory.DOME_LENS)
		MeridianVault.CONFRONT:
			return _start_encounter(state, ArchiveEncounter.MERIDIAN_SEALKEEPER_ID)
		MeridianVault.READ_DISPATCH:
			state["meridian_vault"]["dispatch_read"] = true
		MeridianVault.FILE:
			state["meridian_vault"]["filed"] = true
			_update_progression(state)
	return _write_checkpoint(state)

static func north_meridian_action(state: Dictionary, cell: Vector2i) -> String:
	if not state["meridian_vault"]["filed"] or state["encounter"].get("status") == "active":
		return ""
	var relay: Dictionary = state["north_meridian_relay"]
	var stage: String = relay["stage"]
	match state["zone"]:
		Iltara.ZONE:
			if cell == Iltara.NORTH_ROAD:
				return NorthRelay.ENTER
			if cell == Iltara.REGISTRAR and stage == NorthRelay.RESTORED:
				return NorthRelay.FILE
		NorthRelay.ZONE:
			match cell:
				NorthRelay.LANDING:
					if stage != NorthRelay.ESCORTING:
						return NorthRelay.RETURN
				NorthRelay.SWITCHBOARD:
					if stage == NorthRelay.LIVE:
						return NorthRelay.ISOLATE
					if stage == NorthRelay.EVACUATED:
						return NorthRelay.RESTORE
				NorthRelay.SHELTER:
					if stage == NorthRelay.ISOLATED:
						return NorthRelay.ESCORT
				NorthRelay.LOADING_RAMP:
					if stage == NorthRelay.ESCORTING and relay["crew_cell"] == {"x": NorthRelay.LANDING.x, "y": NorthRelay.LANDING.y}:
						return NorthRelay.EXTRACT
	return ""

func use_north_meridian_relay(action: String) -> Dictionary:
	var state := load_checkpoint()
	if not state.get("ok", false):
		return state
	if action.is_empty() or action != north_meridian_action(state, _cell(state["travel"]["cell"])):
		return {"ok": false, "errors": ["north_meridian_action_unavailable"]}
	var relay: Dictionary = state["north_meridian_relay"]
	match action:
		NorthRelay.ENTER:
			state["zone"] = NorthRelay.ZONE
			_set_cell(state, NorthRelay.LANDING)
		NorthRelay.RETURN:
			state["zone"] = Iltara.ZONE
			_set_cell(state, Iltara.NORTH_ROAD)
		NorthRelay.ISOLATE:
			relay["stage"] = NorthRelay.ISOLATED
		NorthRelay.ESCORT:
			relay["stage"] = NorthRelay.ESCORTING
			relay["crew_cell"] = {"x": NorthRelay.SHELTER.x, "y": NorthRelay.SHELTER.y}
		NorthRelay.EXTRACT:
			relay["stage"] = NorthRelay.EVACUATED
			relay["crew_cell"] = {}
		NorthRelay.RESTORE:
			relay["stage"] = NorthRelay.RESTORED
		NorthRelay.FILE:
			relay["stage"] = NorthRelay.FILED
			_update_progression(state)
	return _write_checkpoint(state)

static func riftwatch_action(state: Dictionary, cell: Vector2i) -> String:
	if state["north_meridian_relay"]["stage"] != NorthRelay.FILED or state["encounter"].get("status") == "active":
		return ""
	var outpost: Dictionary = state["riftwatch_outpost"]
	var stage: String = outpost["stage"]
	match state["zone"]:
		NorthRelay.ZONE:
			if cell == NorthRelay.SHELTER:
				return Riftwatch.ENTER
		Iltara.ZONE:
			if cell == Iltara.REGISTRAR and stage == Riftwatch.SAMPLED:
				return Riftwatch.FILE
		Riftwatch.ZONE:
			match cell:
				Riftwatch.ENTRY:
					return Riftwatch.LEAVE
				Riftwatch.TETHER:
					if stage == Riftwatch.UNANCHORED:
						return Riftwatch.ANCHOR
				Riftwatch.NEAR_PAD, Riftwatch.FAR_PAD:
					if stage != Riftwatch.UNANCHORED:
						return Riftwatch.WAIT if outpost["surging"] else Riftwatch.CROSS
				Riftwatch.RECEIVER:
					if stage == Riftwatch.CROSSED:
						return Riftwatch.SAMPLE
	return ""

func use_riftwatch_outpost(action: String) -> Dictionary:
	var state := load_checkpoint()
	if not state.get("ok", false):
		return state
	var position := _cell(state["travel"]["cell"])
	if action.is_empty() or action != riftwatch_action(state, position):
		return {"ok": false, "errors": ["riftwatch_action_unavailable"]}
	var outpost: Dictionary = state["riftwatch_outpost"]
	match action:
		Riftwatch.ENTER:
			state["zone"] = Riftwatch.ZONE
			_set_cell(state, Riftwatch.ENTRY)
		Riftwatch.LEAVE:
			state["zone"] = NorthRelay.ZONE
			_set_cell(state, NorthRelay.SHELTER)
		Riftwatch.ANCHOR:
			outpost["stage"] = Riftwatch.ANCHORED
			outpost["surging"] = true
		Riftwatch.WAIT:
			outpost["surging"] = false
		Riftwatch.CROSS:
			if outpost["stage"] == Riftwatch.ANCHORED:
				outpost["stage"] = Riftwatch.CROSSED
			outpost["surging"] = true
			outpost["recoiled"] = false
			_set_cell(state, Riftwatch.FAR_PAD if position == Riftwatch.NEAR_PAD else Riftwatch.NEAR_PAD)
		Riftwatch.SAMPLE:
			outpost["stage"] = Riftwatch.SAMPLED
		Riftwatch.FILE:
			outpost["stage"] = Riftwatch.FILED
			_update_progression(state)
	return _write_checkpoint(state)

static func fractured_causeway_step_allowed(state: Dictionary, cell: Vector2i) -> bool:
	return cell.x <= Causeway.BREAK_CELL.x or encounter_status(state, ArchiveEncounter.CAUSEWAY_ECHO_ID) == "won"

static func fractured_causeway_action(state: Dictionary, cell: Vector2i) -> String:
	if state["riftwatch_outpost"]["stage"] != Riftwatch.FILED or state["encounter"].get("status") == "active":
		return ""
	var progress: Dictionary = state["fractured_causeway"]
	var cleared := encounter_status(state, ArchiveEncounter.CAUSEWAY_ECHO_ID) == "won"
	match state["zone"]:
		Riftwatch.ZONE:
			if cell == Riftwatch.RECEIVER:
				return Causeway.ENTER
		Iltara.ZONE:
			if cell == Iltara.REGISTRAR and progress["imprint_copied"] and not progress["filed"]:
				return Causeway.FILE
		Causeway.ZONE:
			match cell:
				Causeway.ENTRY:
					return Causeway.LEAVE
				Causeway.BREAK_CELL:
					if not cleared:
						return Causeway.CONFRONT
				Causeway.IMPRINT_CELL:
					if cleared and not progress["imprint_copied"]:
						return Causeway.COPY_IMPRINT
	return ""

func use_fractured_causeway(action: String, accept_risk := false) -> Dictionary:
	var state := load_checkpoint()
	if not state.get("ok", false):
		return state
	if action.is_empty() or action != fractured_causeway_action(state, _cell(state["travel"]["cell"])):
		return {"ok": false, "errors": ["fractured_causeway_action_unavailable"]}
	match action:
		Causeway.ENTER:
			if encounter_status(state, ArchiveEncounter.CAUSEWAY_ECHO_ID) != "won" and not accept_risk:
				return {"ok": false, "errors": ["fractured_causeway_requires_confirmation"]}
			state["zone"] = Causeway.ZONE
			_set_cell(state, Causeway.ENTRY)
		Causeway.LEAVE:
			state["zone"] = Riftwatch.ZONE
			_set_cell(state, Riftwatch.RECEIVER)
		Causeway.CONFRONT:
			return _start_encounter(state, ArchiveEncounter.CAUSEWAY_ECHO_ID)
		Causeway.COPY_IMPRINT:
			state["fractured_causeway"]["imprint_copied"] = true
		Causeway.FILE:
			state["fractured_causeway"]["filed"] = true
			_update_progression(state)
	return _write_checkpoint(state)

static func meridian_anchorhouse_action(state: Dictionary, cell: Vector2i) -> String:
	if not state["fractured_causeway"]["filed"] or state["encounter"].get("status") == "active":
		return ""
	var stage: String = state["meridian_anchorhouse"]
	match state["zone"]:
		Causeway.ZONE:
			if cell == Causeway.IMPRINT_CELL:
				return Anchorhouse.ENTER
		Iltara.ZONE:
			if cell == Iltara.REGISTRAR and stage == Anchorhouse.VERIFIED:
				return Anchorhouse.FILE
			if cell == Iltara.ANCHORHOUSE_LIFT and Anchorhouse.lift_available(stage):
				return Anchorhouse.USE_LIFT
		Anchorhouse.ZONE:
			match cell:
				Anchorhouse.ENTRY:
					return Anchorhouse.LEAVE
				Anchorhouse.LIFT:
					if Anchorhouse.lift_available(stage):
						return Anchorhouse.USE_LIFT
				Anchorhouse.HOME_ANCHOR:
					if stage == Anchorhouse.UNBOUND:
						return Anchorhouse.BIND
					if stage == Anchorhouse.RETURNED:
						return Anchorhouse.VERIFY
				Anchorhouse.TEST_PAD:
					if stage == Anchorhouse.BOUND:
						return Anchorhouse.SEND_TEST
				Anchorhouse.CRADLE:
					if stage == Anchorhouse.OUTBOUND:
						return Anchorhouse.RECALL
					if stage == Anchorhouse.STAMPED:
						return Anchorhouse.RETURN_TEST
				Anchorhouse.STAMPING_PLATE:
					if stage == Anchorhouse.OUTBOUND:
						return Anchorhouse.STAMP
	return ""

func use_meridian_anchorhouse(action: String) -> Dictionary:
	var state := load_checkpoint()
	if not state.get("ok", false):
		return state
	if action.is_empty() or action != meridian_anchorhouse_action(state, _cell(state["travel"]["cell"])):
		return {"ok": false, "errors": ["meridian_anchorhouse_action_unavailable"]}
	match action:
		Anchorhouse.ENTER:
			state["zone"] = Anchorhouse.ZONE
			_set_cell(state, Anchorhouse.ENTRY)
		Anchorhouse.LEAVE:
			state["zone"] = Causeway.ZONE
			_set_cell(state, Causeway.IMPRINT_CELL)
		Anchorhouse.BIND:
			state["meridian_anchorhouse"] = Anchorhouse.BOUND
		Anchorhouse.SEND_TEST:
			state["meridian_anchorhouse"] = Anchorhouse.OUTBOUND
			_set_cell(state, Anchorhouse.CRADLE)
		Anchorhouse.STAMP:
			state["meridian_anchorhouse"] = Anchorhouse.STAMPED
		Anchorhouse.RECALL:
			state["meridian_anchorhouse"] = Anchorhouse.BOUND
			_set_cell(state, Anchorhouse.HOME_ANCHOR)
		Anchorhouse.RETURN_TEST:
			state["meridian_anchorhouse"] = Anchorhouse.RETURNED
			_set_cell(state, Anchorhouse.TEST_PAD)
		Anchorhouse.VERIFY:
			state["meridian_anchorhouse"] = Anchorhouse.VERIFIED
		Anchorhouse.USE_LIFT:
			if state["zone"] == Iltara.ZONE:
				state["zone"] = Anchorhouse.ZONE
				_set_cell(state, Anchorhouse.LIFT)
			else:
				state["zone"] = Iltara.ZONE
				_set_cell(state, Iltara.ANCHORHOUSE_LIFT)
		Anchorhouse.FILE:
			state["meridian_anchorhouse"] = Anchorhouse.FILED
			_update_progression(state)
	return _write_checkpoint(state)

static func ekur_act_ii_complete(state: Dictionary) -> bool:
	return ekur_act_ii_ready(state) and state["meridian_anchorhouse"] == Anchorhouse.FILED and state["convergence_comparison"]["stage"] == Comparison.FILED

static func ekur_act_iii_ready(state: Dictionary) -> bool:
	return ekur_act_ii_complete(state) and state["progression"]["level"] >= Comparison.ACT_III_LEVEL

static func convergence_comparison_actions(state: Dictionary, cell: Vector2i) -> Array[String]:
	if state["zone"] != Iltara.ZONE or state["meridian_anchorhouse"] != Anchorhouse.FILED or state["encounter"].get("status") == "active":
		return []
	var progress: Dictionary = state["convergence_comparison"]
	var stage: String = progress["stage"]
	if cell == Iltara.REGISTRAR:
		if stage == Comparison.UNSTARTED:
			return [Comparison.BEGIN]
		if stage == Comparison.MATCHED:
			return [Comparison.FILE]
		if stage == Comparison.REVIEWING and progress["records"].size() == Comparison.RECORD_BY_CELL.size():
			return [Comparison.NO_CORRECTION, Comparison.RETURN_ONLY, Comparison.BOTH_LEGS, Comparison.OUTBOUND_ONLY]
	elif stage == Comparison.REVIEWING:
		var record: String = Comparison.RECORD_BY_CELL.get(cell, "")
		if not record.is_empty() and record not in progress["records"]:
			return [record]
	return []

func use_convergence_comparison(action: String) -> Dictionary:
	var state := load_checkpoint()
	if not state.get("ok", false):
		return state
	if action not in convergence_comparison_actions(state, _cell(state["travel"]["cell"])):
		return {"ok": false, "errors": ["convergence_comparison_action_unavailable"]}
	var progress: Dictionary = state["convergence_comparison"]
	match action:
		Comparison.BEGIN:
			progress["stage"] = Comparison.REVIEWING
		Comparison.READ_BASELINE, Comparison.READ_SURVEY, Comparison.READ_CALIBRATION:
			progress["records"].append(action)
		Comparison.FILE:
			progress["stage"] = Comparison.FILED
			_update_progression(state)
		_:
			if Comparison.predicted_trace(action) != Comparison.STAMPED_TRACE:
				return {"ok": false, "errors": ["convergence_comparison_trace_mismatch"]}
			progress["stage"] = Comparison.MATCHED
	return _write_checkpoint(state)

func convergence_review_routes() -> Dictionary:
	return _convergence_review_routes.duplicate(true)

func convergence_review_actions(state: Dictionary, cell: Vector2i) -> Array[String]:
	if not ekur_act_iii_ready(state) or _convergence_review_routes.is_empty() or state["encounter"].get("status") == "active":
		return []
	var review: Dictionary = state["convergence_review"]
	if review["filed"]:
		return []
	if state["zone"] == Iltara.ZONE and cell == Iltara.REGISTRAR:
		if not review["started"]:
			return [Review.BEGIN]
		if Review.prerequisites_confirmed(review):
			if review["destination_id"].is_empty():
				return [Review.SELECT_ROUTE]
			return [Review.FILE, Review.SELECT_ROUTE]
	if not review["started"]:
		return []
	if state["zone"] == Iltara.ZONE and cell == Iltara.OVERLOOK and not review["danger_acknowledged"]:
		return [Review.ACKNOWLEDGE]
	if state["zone"] == Anchorhouse.ZONE and cell == Anchorhouse.HOME_ANCHOR and not review["return_confirmed"]:
		return [Review.CONFIRM_ANCHOR]
	return []

func use_convergence_review(action: String, destination_id := "", accept_danger := false) -> Dictionary:
	var state := load_checkpoint()
	if not state.get("ok", false):
		return state
	if action not in convergence_review_actions(state, _cell(state["travel"]["cell"])):
		return {"ok": false, "errors": ["convergence_review_action_unavailable"]}
	var review: Dictionary = state["convergence_review"]
	match action:
		Review.BEGIN:
			review["started"] = true
		Review.ACKNOWLEDGE:
			if not accept_danger:
				return {"ok": false, "errors": ["convergence_review_requires_confirmation"]}
			review["danger_acknowledged"] = true
		Review.CONFIRM_ANCHOR:
			review["return_confirmed"] = true
		Review.SELECT_ROUTE:
			if not _convergence_review_routes.has(destination_id):
				return {"ok": false, "errors": ["convergence_review_destination_unapproved"]}
			review["destination_id"] = destination_id
			review["arrival_id"] = _convergence_review_routes[destination_id]["arrival_id"]
		Review.FILE:
			review["filed"] = true
	return _write_checkpoint(state)

static func collider_arrival_id(state: Dictionary) -> String:
	return Expedition.arrival_id(state["convergence_review"], state["collider_expedition"])

func collider_destination_map(state: Dictionary) -> Dictionary:
	return _collider_sites.get(collider_arrival_id(state), {})

func collider_route_options(state: Dictionary, cell: Vector2i) -> Dictionary:
	if collider_expedition_action(state, cell) != Expedition.DEPART or not Expedition.first_route_verified(state["convergence_review"], state["collider_expedition"]):
		return {}
	return collider_available_arrivals(state)

func collider_available_arrivals(state: Dictionary) -> Dictionary:
	var options := {}
	for route in _convergence_review_routes.values():
		var id: String = route["arrival_id"]
		if _collider_sites.has(id):
			options[id] = route["arrival_name"]
	if ekur_act_iv_ready(state):
		for id in Expedition.CALIBRATED_WORLDS:
			if _collider_sites.has(id):
				options[id] = _collider_sites[id]["display_name"]
	return options

func select_collider_route(arrival_id: String) -> Dictionary:
	var state := load_checkpoint()
	if not state.get("ok", false):
		return state
	var options := collider_route_options(state, _cell(state["travel"]["cell"]))
	if options.is_empty():
		return {"ok": false, "errors": ["collider_route_selection_unavailable"]}
	if not options.has(arrival_id):
		return {"ok": false, "errors": ["collider_destination_unapproved"]}
	state["collider_expedition"]["selected_arrival_id"] = "" if arrival_id == state["convergence_review"]["arrival_id"] else arrival_id
	return _write_checkpoint(state)

static func _collider_quest_access(state: Dictionary, arrival_id: String) -> bool:
	var review: Dictionary = state["convergence_review"]
	# Legacy saves could have quest progress at the filed arrival after an unsurveyed return.
	return review["filed"] and (review["arrival_id"] == arrival_id or state["collider_expedition"]["visits"].has(arrival_id))

func collider_expedition_action(state: Dictionary, cell: Vector2i) -> String:
	if not state["convergence_review"]["filed"] or not ekur_act_iii_ready(state) or state["encounter"].get("status") == "active":
		return ""
	var site := collider_destination_map(state)
	if site.is_empty() or (Expedition.CALIBRATED_WORLDS.has(site["area_id"]) and not ekur_act_iv_ready(state)):
		return ""
	var progress: Dictionary = state["collider_expedition"]
	if state["zone"] == Anchorhouse.ZONE and cell == Anchorhouse.TEST_PAD and not progress["active"]:
		return Expedition.DEPART
	if state["zone"] == Expedition.ZONE and progress["active"]:
		var anchors: Dictionary = site["spawn_anchors"]
		if cell == _cell(anchors[Expedition.RETURN_ANCHOR]):
			return Expedition.RETURN
		if cell == _cell(anchors[Expedition.SURVEY_ANCHOR]) and not progress["surveyed"]:
			match site["area_id"]:
				Aurelion.ARRIVAL_ID:
					if not Aurelion.beacon_lit(state["aurelion_beacon"]):
						return ""
				Varrak.ARRIVAL_ID:
					if not Varrak.stabilized(state["varrak_furnace_watch"]["stage"]):
						return ""
				Calitha.ARRIVAL_ID:
					if not Calitha.aligned(state["calitha_quiet_signal"]["stage"]):
						return ""
				Petition.ARRIVAL_ID:
					if uses_court_bearing(state):
						return ""
			return Expedition.SURVEY
	return ""

func collider_relay_destination(state: Dictionary, cell: Vector2i) -> String:
	if state["accord_circuit"]["stage"] != Circuit.FILED or collider_expedition_action(state, cell) != Expedition.RETURN:
		return ""
	var arrival_id := collider_arrival_id(state)
	var leg := Circuit.ARRIVALS.find(arrival_id)
	if leg < 0 or leg >= Circuit.ARRIVALS.size() - 1:
		return ""
	var next_id: String = Circuit.ARRIVALS[leg + 1]
	var visits: Dictionary = state["collider_expedition"]["visits"]
	if visits.get(arrival_id) == Expedition.VERIFIED and visits.get(next_id) == Expedition.VERIFIED and collider_available_arrivals(state).has(next_id):
		return next_id
	return ""

func use_collider_expedition(action: String, accept_departure := false, confirmed_arrival_id := "") -> Dictionary:
	var state := load_checkpoint()
	if not state.get("ok", false):
		return state
	var cell := _cell(state["travel"]["cell"])
	if action == Expedition.RELAY:
		var next_id := collider_relay_destination(state, cell)
		if next_id.is_empty():
			return {"ok": false, "errors": ["collider_relay_unavailable"]}
		if not accept_departure or confirmed_arrival_id.is_empty():
			return {"ok": false, "errors": ["collider_relay_requires_confirmation"]}
		if confirmed_arrival_id != next_id:
			return {"ok": false, "errors": ["collider_relay_destination_changed"]}
		if Relief.carrying(state["calitha_relief"]):
			state["calitha_relief"] = next_id
		_land_at_collider_arrival(state, next_id)
		return _write_checkpoint(state)
	if action.is_empty() or action != collider_expedition_action(state, cell):
		return {"ok": false, "errors": ["collider_expedition_action_unavailable"]}
	var progress: Dictionary = state["collider_expedition"]
	var arrival_id := collider_arrival_id(state)
	match action:
		Expedition.DEPART:
			if not accept_departure:
				return {"ok": false, "errors": ["collider_departure_requires_confirmation"]}
			if confirmed_arrival_id != arrival_id:
				return {"ok": false, "errors": ["collider_departure_route_changed"]}
			_land_at_collider_arrival(state, arrival_id)
		Expedition.SURVEY:
			progress["surveyed"] = true
		Expedition.RETURN:
			if progress["surveyed"]:
				progress["visits"][arrival_id] = Expedition.VERIFIED
			if arrival_id == Petition.ARRIVAL_ID and state["astral_reflection_court"]["stage"] == Court.MATCHED:
				state["astral_reflection_court"]["stage"] = Court.RETURNED
			state["first_dispatch"] = Dispatch.after_return(state["first_dispatch"], progress["surveyed"])
			state["echo_dispatch"] = Dispatch.after_return(state["echo_dispatch"], progress["surveyed"])
			state["accord_circuit"] = Circuit.after_return(state["accord_circuit"], progress["surveyed"])
			if Relief.carrying(state["calitha_relief"]):
				state["calitha_relief"] = Relief.AT_DEPOT
			progress["active"] = false
			progress["surveyed"] = false
			state["zone"] = Anchorhouse.ZONE
			_set_cell(state, Anchorhouse.HOME_ANCHOR)
	return _write_checkpoint(state)

func _land_at_collider_arrival(state: Dictionary, arrival_id: String) -> void:
	var anchors: Dictionary = _collider_sites[arrival_id]["spawn_anchors"]
	var progress: Dictionary = state["collider_expedition"]
	progress["selected_arrival_id"] = "" if arrival_id == state["convergence_review"]["arrival_id"] else arrival_id
	if not progress["visits"].has(arrival_id):
		progress["visits"][arrival_id] = Expedition.ARRIVED
	progress["active"] = true
	progress["surveyed"] = false
	state["zone"] = Expedition.ZONE
	_set_cell(state, _cell(anchors[Expedition.ARRIVAL_ANCHOR]))

static func collider_calibration_ready(state: Dictionary) -> bool:
	return state["convergence_review"]["filed"] and ekur_act_iii_ready(state) and Calibration.circuit_verified(state["collider_expedition"]["visits"])

static func collider_calibration_action(state: Dictionary, cell: Vector2i) -> String:
	if state["zone"] != Anchorhouse.ZONE or not collider_calibration_ready(state) or state["encounter"].get("status") == "active":
		return ""
	var progress: Dictionary = state["collider_calibration"]
	match progress["stage"]:
		Calibration.UNSTARTED:
			if cell == Anchorhouse.HOME_ANCHOR:
				return Calibration.BEGIN
		Calibration.BRIEFED:
			if cell == Anchorhouse.TEST_PAD:
				return Calibration.TRANSFER
		Calibration.TUNING:
			if cell == Anchorhouse.CRADLE:
				return Calibration.RECALL
			if not Calibration.relay_at(cell).is_empty():
				return Calibration.TUNE
			if cell == Anchorhouse.STAMPING_PLATE and progress["offsets"].size() == Calibration.RELAYS.size():
				return Calibration.TEST
		Calibration.VERIFIED:
			if cell == Anchorhouse.HOME_ANCHOR:
				return Calibration.FILE
	return ""

func use_collider_calibration(action: String, offset := 0) -> Dictionary:
	var state := load_checkpoint()
	if not state.get("ok", false):
		return state
	var cell := _cell(state["travel"]["cell"])
	if action.is_empty() or action != collider_calibration_action(state, cell):
		return {"ok": false, "errors": ["collider_calibration_action_unavailable"]}
	var progress: Dictionary = state["collider_calibration"]
	match action:
		Calibration.BEGIN:
			progress["stage"] = Calibration.BRIEFED
		Calibration.TRANSFER:
			progress["stage"] = Calibration.TUNING
			_set_cell(state, Anchorhouse.CRADLE)
		Calibration.TUNE:
			if offset not in Calibration.OFFSETS:
				return {"ok": false, "errors": ["collider_calibration_offset_invalid"]}
			progress["offsets"][Calibration.relay_at(cell)] = offset
		Calibration.RECALL:
			progress["stage"] = Calibration.BRIEFED
			_set_cell(state, Anchorhouse.HOME_ANCHOR)
		Calibration.TEST:
			if not Calibration.aligned(progress["offsets"]):
				return {"ok": false, "errors": [Calibration.TRACE_MISMATCH]}
			progress["stage"] = Calibration.VERIFIED
			_set_cell(state, Anchorhouse.HOME_ANCHOR)
		Calibration.FILE:
			progress["stage"] = Calibration.CALIBRATED
			_update_progression(state)
	return _write_checkpoint(state)

static func ekur_act_iv_ready(state: Dictionary) -> bool:
	return collider_calibration_ready(state) and state["collider_calibration"]["stage"] == Calibration.CALIBRATED and state["progression"]["level"] >= Expedition.ACT_IV_LEVEL

static func at_aurelion_gate(state: Dictionary) -> bool:
	return state["zone"] == Expedition.ZONE and collider_arrival_id(state) == Aurelion.ARRIVAL_ID

func aurelion_action(state: Dictionary, cell: Vector2i) -> String:
	if not ekur_act_iv_ready(state) or state["encounter"].get("status") == "active":
		return ""
	var stage: String = state["aurelion_beacon"]
	if at_aurelion_gate(state):
		if stage == Aurelion.UNSTARTED and cell == Aurelion.KEEPER:
			return Aurelion.ACCEPT
		if stage == Aurelion.COMMISSIONED and cell == Aurelion.LENS_CRADLE:
			return Aurelion.CHARGE
		if stage == Aurelion.LENS_READY and cell == _cell(collider_destination_map(state)["spawn_anchors"][Expedition.SURVEY_ANCHOR]):
			return Aurelion.LIGHT
	if state["zone"] == Anchorhouse.ZONE and cell == Anchorhouse.HOME_ANCHOR and stage == Aurelion.LIT:
		if state["collider_expedition"]["visits"].get(Aurelion.ARRIVAL_ID) == Expedition.VERIFIED:
			return Aurelion.FILE
	return ""

func use_aurelion_action(action: String) -> Dictionary:
	var state := load_checkpoint()
	if not state.get("ok", false):
		return state
	if action.is_empty() or action != aurelion_action(state, _cell(state["travel"]["cell"])):
		return {"ok": false, "errors": ["aurelion_action_unavailable"]}
	match action:
		Aurelion.ACCEPT:
			state["aurelion_beacon"] = Aurelion.COMMISSIONED
		Aurelion.CHARGE:
			state["aurelion_beacon"] = Aurelion.LENS_READY
		Aurelion.LIGHT:
			state["aurelion_beacon"] = Aurelion.LIT
		Aurelion.FILE:
			state["aurelion_beacon"] = Aurelion.FILED
			_update_progression(state)
	return _write_checkpoint(state)

static func at_varrak_crucible(state: Dictionary) -> bool:
	return state["zone"] == Expedition.ZONE and collider_arrival_id(state) == Varrak.ARRIVAL_ID

func varrak_action(state: Dictionary, cell: Vector2i) -> String:
	if not ekur_act_iv_ready(state) or state["encounter"].get("status") == "active":
		return ""
	var stage: String = state["varrak_furnace_watch"]["stage"]
	if at_varrak_crucible(state):
		if stage == Varrak.UNSTARTED and cell == Varrak.FOREMAN:
			return Varrak.ACCEPT
		if stage == Varrak.BRIEFED and cell == Varrak.QUENCH_VENT:
			return Varrak.VENT
		if stage == Varrak.BRIEFED and cell == Varrak.BYPASS_DAMPER:
			return Varrak.STABILIZE
	if state["zone"] == Anchorhouse.ZONE and cell == Anchorhouse.HOME_ANCHOR and stage == Varrak.STABILIZED:
		if state["collider_expedition"]["visits"].get(Varrak.ARRIVAL_ID) == Expedition.VERIFIED:
			return Varrak.FILE
	return ""

func use_varrak_action(action: String) -> Dictionary:
	var state := load_checkpoint()
	if not state.get("ok", false):
		return state
	if action.is_empty() or action != varrak_action(state, _cell(state["travel"]["cell"])):
		return {"ok": false, "errors": ["varrak_action_unavailable"]}
	var progress: Dictionary = state["varrak_furnace_watch"]
	match action:
		Varrak.ACCEPT:
			progress["stage"] = Varrak.BRIEFED
		Varrak.VENT:
			progress["moves_left"] = Varrak.QUENCH_MOVES
		Varrak.STABILIZE:
			progress["stage"] = Varrak.STABILIZED
		Varrak.FILE:
			progress["stage"] = Varrak.FILED
			_update_progression(state)
	return _write_checkpoint(state)

static func at_calitha_station(state: Dictionary) -> bool:
	return state["zone"] == Expedition.ZONE and collider_arrival_id(state) == Calitha.ARRIVAL_ID

static func calitha_relief_ready(state: Dictionary) -> bool:
	if state["accord_circuit"]["stage"] != Circuit.FILED or state["calitha_quiet_signal"]["stage"] != Calitha.FILED:
		return false
	var visits: Dictionary = state["collider_expedition"]["visits"]
	for arrival in Circuit.ARRIVALS:
		if visits.get(arrival) != Expedition.VERIFIED:
			return false
	return true

func calitha_actions(state: Dictionary, cell: Vector2i) -> Array[String]:
	if not ekur_act_iv_ready(state) or state["encounter"].get("status") == "active":
		return []
	if state["zone"] == Therapy.ZONE:
		return Therapy.actions(state["calitha_therapy_wards"], cell)
	if at_calitha_station(state) and cell == SpareArray.SERVICE_HATCH and SpareArray.certified(state["calitha_spare_array"]):
		return [Therapy.ENTER]
	if calitha_relief_ready(state):
		var shipment: String = state["calitha_relief"]
		if shipment == Relief.AT_DEPOT and at_varrak_crucible(state) and cell == Varrak.FOREMAN:
			return [Relief.COLLECT]
		if shipment == Calitha.ARRIVAL_ID and at_calitha_station(state) and cell == Calitha.RESERVE_RACK:
			return [Relief.DELIVER]
	var progress: Dictionary = state["calitha_quiet_signal"]
	var stage: String = progress["stage"]
	var feed: String = progress["feed"]
	if at_calitha_station(state):
		if stage == Calitha.UNSTARTED and cell == Calitha.TECHNICIAN:
			return [Calitha.ACCEPT]
		if cell == Calitha.CONSOLE and stage in [Calitha.BRIEFED, Calitha.WARD_RESERVED]:
			var actions: Array[String] = []
			if feed != Calitha.WARD_FEED:
				actions.append(Calitha.POWER_WARD)
			if feed != Calitha.ARRAY_FEED:
				actions.append(Calitha.POWER_ARRAY)
			return actions
		if stage == Calitha.BRIEFED and feed == Calitha.WARD_FEED and cell == Calitha.RESERVE_RACK:
			return [Calitha.CHARGE_RESERVE]
		if stage == Calitha.WARD_RESERVED and feed == Calitha.ARRAY_FEED and cell == _cell(collider_destination_map(state)["spawn_anchors"][Expedition.SURVEY_ANCHOR]):
			return [Calitha.ALIGN]
	if state["zone"] == Anchorhouse.ZONE and cell == Anchorhouse.HOME_ANCHOR and stage == Calitha.ALIGNED:
		if state["collider_expedition"]["visits"].get(Calitha.ARRIVAL_ID) == Expedition.VERIFIED:
			return [Calitha.FILE]
	return []

func use_calitha_action(action: String) -> Dictionary:
	var state := load_checkpoint()
	if not state.get("ok", false):
		return state
	if action not in calitha_actions(state, _cell(state["travel"]["cell"])):
		return {"ok": false, "errors": ["calitha_action_unavailable"]}
	var progress: Dictionary = state["calitha_quiet_signal"]
	match action:
		Calitha.ACCEPT:
			progress["stage"] = Calitha.BRIEFED
		Calitha.POWER_WARD:
			progress["feed"] = Calitha.WARD_FEED
		Calitha.POWER_ARRAY:
			progress["feed"] = Calitha.ARRAY_FEED
		Calitha.CHARGE_RESERVE:
			progress["stage"] = Calitha.WARD_RESERVED
		Calitha.ALIGN:
			progress["stage"] = Calitha.ALIGNED
		Calitha.FILE:
			progress["stage"] = Calitha.FILED
			_update_progression(state)
		Relief.COLLECT:
			state["calitha_relief"] = Varrak.ARRIVAL_ID
		Relief.DELIVER:
			state["calitha_relief"] = Relief.DELIVERED
			_update_progression(state)
		Therapy.ENTER:
			state["zone"] = Therapy.ZONE
			_set_cell(state, Therapy.ENTRY)
		Therapy.LEAVE:
			state["zone"] = Expedition.ZONE
			_set_cell(state, SpareArray.SERVICE_HATCH)
		Therapy.POWER_THERAPY, Therapy.POWER_RECORDS, Therapy.READ_THERAPY, Therapy.READ_RECORDS, Therapy.BALANCE, Therapy.COMMISSION:
			Therapy.advance(state["calitha_therapy_wards"], action)
			if action == Therapy.COMMISSION:
				_update_progression(state)
	return _write_checkpoint(state)

static func calitha_shortcut_step_allowed(state: Dictionary, cell: Vector2i) -> bool:
	return cell not in SpareArray.SHORTCUT or SpareArray.certified(state["calitha_spare_array"])

static func calitha_spare_array_action(state: Dictionary, cell: Vector2i) -> String:
	if state["calitha_relief"] != Relief.DELIVERED or not at_calitha_station(state) or state["encounter"].get("status") == "active":
		return ""
	var progress: Dictionary = state["calitha_spare_array"]
	var won := encounter_status(state, ArchiveEncounter.CALITHA_ARRAY_GUARD_ID) == "won"
	if cell == Calitha.TECHNICIAN:
		if not progress["briefed"]:
			return SpareArray.ACCEPT
		if won and not SpareArray.certified(progress):
			return SpareArray.FILE
	if cell == SpareArray.DECK and progress["briefed"] and not won:
		return SpareArray.START
	return ""

func use_calitha_spare_array(action: String, confirmed := false) -> Dictionary:
	var state := load_checkpoint()
	if not state.get("ok", false):
		return state
	if action.is_empty() or action != calitha_spare_array_action(state, _cell(state["travel"]["cell"])):
		return {"ok": false, "errors": ["calitha_spare_array_action_unavailable"]}
	match action:
		SpareArray.ACCEPT:
			state["calitha_spare_array"]["briefed"] = true
		SpareArray.START:
			if not confirmed:
				return {"ok": false, "errors": ["calitha_spare_array_requires_confirmation"]}
			return _start_encounter(state, ArchiveEncounter.CALITHA_ARRAY_GUARD_ID)
		SpareArray.FILE:
			state["calitha_spare_array"]["guard"]["returned"] = true
			_update_progression(state)
	return _write_checkpoint(state)

static func at_stonebriar_expedition(state: Dictionary) -> bool:
	return state["zone"] == Expedition.ZONE and collider_arrival_id(state) == Waybill.ARRIVAL_ID

static func stonebriar_waybill_action(state: Dictionary, cell: Vector2i) -> String:
	if not at_stonebriar_expedition(state) or state["encounter"].get("status") == "active":
		return ""
	var progress: Dictionary = state["stonebriar_waybill"]
	var cleared := encounter_status(state, ArchiveEncounter.STONEBRIAR_TOLL_RAIDER_ID) == "won"
	match cell:
		Waybill.WARDEN:
			if not progress["accepted"]:
				return Waybill.ACCEPT
			if progress["waybill_found"] and not progress["reported"]:
				return Waybill.REPORT
		Waybill.ROADBLOCK:
			if progress["accepted"] and not cleared:
				return Waybill.CHALLENGE
		Waybill.FREIGHT_CART:
			if cleared and not progress["waybill_found"]:
				return Waybill.RECOVER
	return ""

func use_stonebriar_waybill(action: String, accept_danger := false) -> Dictionary:
	var state := load_checkpoint()
	if not state.get("ok", false):
		return state
	if action.is_empty() or action != stonebriar_waybill_action(state, _cell(state["travel"]["cell"])):
		return {"ok": false, "errors": ["stonebriar_waybill_action_unavailable"]}
	var progress: Dictionary = state["stonebriar_waybill"]
	match action:
		Waybill.ACCEPT:
			progress["accepted"] = true
		Waybill.CHALLENGE:
			if not accept_danger:
				return {"ok": false, "errors": ["stonebriar_road_requires_confirmation"]}
			return _start_encounter(state, ArchiveEncounter.STONEBRIAR_TOLL_RAIDER_ID)
		Waybill.RECOVER:
			progress["waybill_found"] = true
		Waybill.REPORT:
			progress["reported"] = true
			_update_progression(state)
	return _write_checkpoint(state)

static func at_asterion_arrival(state: Dictionary) -> bool:
	return state["zone"] == Expedition.ZONE and collider_arrival_id(state) == Procession.ARRIVAL_ID

func asterion_procession_actions(state: Dictionary, cell: Vector2i) -> Array[String]:
	if state["encounter"].get("status") == "active":
		return []
	var progress: Dictionary = state["asterion_procession"]
	if at_asterion_arrival(state):
		if cell == Procession.KEEPER:
			if not progress["accepted"]:
				return [Procession.ACCEPT]
			if progress["permit_recorded"] and not progress["reported"]:
				return [Procession.REPORT]
		var anchors: Dictionary = collider_destination_map(state)["spawn_anchors"]
		if progress["accepted"] and cell == _cell(anchors[Expedition.SURVEY_ANCHOR]):
			return [Procession.ENTER]
	if state["zone"] == Procession.ZONE:
		match cell:
			Procession.ENTRY:
				return [Procession.LEAVE]
			Procession.STOA_LEDGER:
				if not progress["ledger_read"]:
					return [Procession.READ_LEDGER]
			Procession.WATCH_SLATE:
				if not progress["slate_read"]:
					return [Procession.READ_SLATE]
			Procession.STEWARD:
				if Procession.records_read(progress) and progress["decision"].is_empty():
					return [Procession.REOPEN_PROCESSION, Procession.USE_WATCH_DETOUR]
			Procession.SHRINE_REGISTER:
				if not progress["decision"].is_empty() and not progress["permit_recorded"]:
					return [Procession.RECORD]
	return []

func use_asterion_procession(action: String, confirm_decision := false) -> Dictionary:
	var state := load_checkpoint()
	if not state.get("ok", false):
		return state
	if action not in asterion_procession_actions(state, _cell(state["travel"]["cell"])):
		return {"ok": false, "errors": ["asterion_procession_action_unavailable"]}
	var progress: Dictionary = state["asterion_procession"]
	match action:
		Procession.ACCEPT:
			progress["accepted"] = true
		Procession.ENTER:
			state["zone"] = Procession.ZONE
			_set_cell(state, Procession.ENTRY)
		Procession.LEAVE:
			state["zone"] = Expedition.ZONE
			_set_cell(state, _cell(collider_destination_map(state)["spawn_anchors"][Expedition.SURVEY_ANCHOR]))
		Procession.READ_LEDGER:
			progress["ledger_read"] = true
		Procession.READ_SLATE:
			progress["slate_read"] = true
		Procession.REOPEN_PROCESSION, Procession.USE_WATCH_DETOUR:
			if not confirm_decision:
				return {"ok": false, "errors": ["asterion_permit_requires_confirmation"]}
			progress["decision"] = action
		Procession.RECORD:
			progress["permit_recorded"] = true
		Procession.REPORT:
			progress["reported"] = true
			_update_progression(state)
	return _write_checkpoint(state)

static func at_veilcourt_arrival(state: Dictionary) -> bool:
	return state["zone"] == Expedition.ZONE and collider_arrival_id(state) == Petition.ARRIVAL_ID

func veilcourt_petition_action(state: Dictionary, cell: Vector2i) -> String:
	if state["encounter"].get("status") == "active":
		return ""
	var progress: Dictionary = state["veilcourt_petition"]
	var stage: String = progress["stage"]
	if at_veilcourt_arrival(state):
		if cell == Petition.CLERK:
			if stage == Petition.UNSTARTED:
				return Petition.ACCEPT
			if stage == Petition.TESTIMONY_RECORDED:
				return Petition.FILE
		var anchors: Dictionary = collider_destination_map(state)["spawn_anchors"]
		if stage != Petition.UNSTARTED and cell == _cell(anchors[Expedition.SURVEY_ANCHOR]):
			return Petition.ENTER
	if state["zone"] == Petition.ZONE:
		match cell:
			Petition.ENTRY:
				if not Petition.escorting(stage):
					return Petition.LEAVE
			Petition.NEAR_ARCH, Petition.FAR_ARCH:
				if not Petition.escorting(stage):
					return Petition.CROSS
			Petition.WITNESS_ALCOVE:
				if stage == Petition.BRIEFED:
					return Petition.ESCORT
			Petition.HOLD_PLATE:
				if stage == Petition.ESCORTING_FAR and _cell(progress["witness_cell"]) == Petition.FAR_ARCH:
					return Petition.GUIDE_ACROSS
			Petition.HEARING_BENCH:
				if stage == Petition.ESCORTING_NEAR:
					return Petition.HEAR
	return ""

func use_veilcourt_petition(action: String) -> Dictionary:
	var state := load_checkpoint()
	if not state.get("ok", false):
		return state
	var position := _cell(state["travel"]["cell"])
	if action.is_empty() or action != veilcourt_petition_action(state, position):
		return {"ok": false, "errors": ["veilcourt_petition_action_unavailable"]}
	var progress: Dictionary = state["veilcourt_petition"]
	match action:
		Petition.ACCEPT:
			progress["stage"] = Petition.BRIEFED
		Petition.ENTER:
			state["zone"] = Petition.ZONE
			_set_cell(state, Petition.ENTRY)
		Petition.LEAVE:
			state["zone"] = Expedition.ZONE
			_set_cell(state, _cell(collider_destination_map(state)["spawn_anchors"][Expedition.SURVEY_ANCHOR]))
		Petition.CROSS:
			_set_cell(state, Petition.FAR_ARCH if position == Petition.NEAR_ARCH else Petition.NEAR_ARCH)
		Petition.ESCORT:
			progress["stage"] = Petition.ESCORTING_FAR
			progress["witness_cell"] = {"x": position.x, "y": position.y}
		Petition.GUIDE_ACROSS:
			progress["stage"] = Petition.ESCORTING_NEAR
			_set_cell(state, Petition.NEAR_ARCH)
			progress["witness_cell"] = state["travel"]["cell"].duplicate()
		Petition.HEAR:
			progress["stage"] = Petition.TESTIMONY_RECORDED
			progress["witness_cell"] = {}
		Petition.FILE:
			progress["stage"] = Petition.FILED
			_update_progression(state)
	return _write_checkpoint(state)

static func astral_route_ready(state: Dictionary) -> bool:
	return ekur_act_iv_ready(state) and state["veilcourt_petition"]["stage"] == Petition.FILED

static func astral_court_action(state: Dictionary, cell: Vector2i) -> String:
	if not astral_route_ready(state) or state["encounter"].get("status") == "active":
		return ""
	var progress: Dictionary = state["astral_reflection_court"]
	var stage: String = progress["stage"]
	if at_veilcourt_arrival(state) and cell == Court.STAIR:
		return Court.ENTER
	if state["zone"] == Anchorhouse.ZONE and cell == Anchorhouse.HOME_ANCHOR and stage == Court.RETURNED:
		return Court.FILE
	if state["zone"] != Court.ZONE:
		return ""
	var waking: bool = progress["layer"] == Court.WAKING
	if cell == Court.ENTRY and waking:
		return Court.LEAVE
	if stage != Court.TRACING:
		return ""
	match cell:
		Court.NEAR_MIRROR, Court.FAR_MIRROR:
			return Court.SHIFT
		Court.COURT_SEAL:
			if waking and Court.ORIGINAL_IMPRESSION not in progress["seals"]:
				return Court.READ_ORIGINAL
		Court.ECHO_SEAL:
			if not waking and Court.ECHO_IMPRESSION not in progress["seals"]:
				return Court.READ_ECHO
		Court.ASSESSOR:
			if waking and progress["seals"].size() == Court.SEALS.size():
				return Court.MATCH
	return ""

func use_astral_court_action(action: String) -> Dictionary:
	var state := load_checkpoint()
	if not state.get("ok", false):
		return state
	if action.is_empty() or action != astral_court_action(state, _cell(state["travel"]["cell"])):
		return {"ok": false, "errors": ["astral_court_action_unavailable"]}
	var progress: Dictionary = state["astral_reflection_court"]
	match action:
		Court.ENTER:
			state["zone"] = Court.ZONE
			_set_cell(state, Court.ENTRY)
			if progress["stage"] == Court.UNSTARTED:
				progress["stage"] = Court.TRACING
		Court.LEAVE:
			state["zone"] = Expedition.ZONE
			_set_cell(state, Court.STAIR)
		Court.SHIFT:
			progress["layer"] = Court.REFLECTED if progress["layer"] == Court.WAKING else Court.WAKING
		Court.READ_ORIGINAL:
			progress["seals"].append(Court.ORIGINAL_IMPRESSION)
		Court.READ_ECHO:
			progress["seals"].append(Court.ECHO_IMPRESSION)
		Court.MATCH:
			progress["stage"] = Court.MATCHED
		Court.FILE:
			progress["stage"] = Court.FILED
			_update_progression(state)
	return _write_checkpoint(state)

static func homeward_accord_ready(state: Dictionary) -> bool:
	return ekur_act_iv_ready(state) and Accord.missing_bearings(state).is_empty()

static func homeward_accord_actions(state: Dictionary, cell: Vector2i) -> Array[String]:
	if state["encounter"].get("status") == "active" or not homeward_accord_ready(state):
		return []
	var progress: Dictionary = state["homeward_accord"]
	var stage: String = progress["stage"]
	if state["zone"] == Anchorhouse.ZONE:
		if stage == Accord.UNSTARTED and cell == Anchorhouse.HOME_ANCHOR:
			return [Accord.BEGIN]
		if stage == Accord.BRIEFED and cell == Anchorhouse.TEST_PAD:
			var sequence: Array = progress["sequence"]
			if sequence.is_empty():
				return [Accord.QUEUE]
			if sequence.size() == Accord.BEARINGS.size():
				return [Accord.TEST, Accord.CLEAR]
			return [Accord.QUEUE, Accord.CLEAR]
	if state["zone"] == Iltara.ZONE and cell == Iltara.REGISTRAR and stage == Accord.VERIFIED:
		return [Accord.FILE]
	return []

func use_homeward_accord(action: String, bearing := "") -> Dictionary:
	var state := load_checkpoint()
	if not state.get("ok", false):
		return state
	if action not in homeward_accord_actions(state, _cell(state["travel"]["cell"])):
		return {"ok": false, "errors": ["homeward_accord_action_unavailable"]}
	var progress: Dictionary = state["homeward_accord"]
	match action:
		Accord.BEGIN:
			progress["stage"] = Accord.BRIEFED
		Accord.QUEUE:
			if not Accord.BEARINGS.has(bearing) or bearing in progress["sequence"]:
				return {"ok": false, "errors": ["homeward_bearing_unavailable"]}
			progress["sequence"].append(bearing)
		Accord.CLEAR:
			progress["sequence"].clear()
		Accord.TEST:
			if not Accord.valid_sequence(progress["sequence"]):
				return {"ok": false, "errors": [Accord.INTERFERENCE]}
			progress["stage"] = Accord.VERIFIED
		Accord.FILE:
			progress["stage"] = Accord.FILED
			_update_progression(state)
	return _write_checkpoint(state)

func first_dispatch_ready(state: Dictionary) -> bool:
	var accord: Dictionary = state["homeward_accord"]
	if accord["stage"] != Accord.FILED or not ekur_act_iv_ready(state):
		return false
	var sequence: Array = accord["sequence"]
	return sequence.slice(0, 2) == [Dispatch.FIRST_ARRIVAL, Dispatch.SECOND_ARRIVAL] and _collider_sites.has(Dispatch.FIRST_ARRIVAL) and _collider_sites.has(Dispatch.SECOND_ARRIVAL)

func first_dispatch_action(state: Dictionary, cell: Vector2i) -> String:
	if state["encounter"].get("status") == "active" or not first_dispatch_ready(state):
		return ""
	var stage: String = state["first_dispatch"]
	if state["zone"] == Anchorhouse.ZONE:
		if cell == Anchorhouse.HOME_ANCHOR:
			if stage == Dispatch.UNSTARTED:
				return Dispatch.BEGIN
			if stage == Dispatch.RETURNED:
				return Dispatch.FILE
		if stage == Dispatch.COMMISSIONED and cell == Anchorhouse.TEST_PAD:
			return Dispatch.LAUNCH
	if stage == Dispatch.FIRST_LEG and state["collider_expedition"]["surveyed"] and collider_expedition_action(state, cell) == Expedition.RETURN:
		return Dispatch.TRANSFER
	return ""

func use_first_dispatch(action: String, confirmed := false) -> Dictionary:
	var state := load_checkpoint()
	if not state.get("ok", false):
		return state
	if action.is_empty() or action != first_dispatch_action(state, _cell(state["travel"]["cell"])):
		return {"ok": false, "errors": ["first_dispatch_action_unavailable"]}
	if action in [Dispatch.LAUNCH, Dispatch.TRANSFER] and not confirmed:
		return {"ok": false, "errors": ["first_dispatch_requires_confirmation"]}
	match action:
		Dispatch.BEGIN:
			state["first_dispatch"] = Dispatch.COMMISSIONED
		Dispatch.LAUNCH:
			_land_at_collider_arrival(state, Dispatch.FIRST_ARRIVAL)
			state["first_dispatch"] = Dispatch.FIRST_LEG
		Dispatch.TRANSFER:
			_land_at_collider_arrival(state, Dispatch.SECOND_ARRIVAL)
			state["first_dispatch"] = Dispatch.SECOND_LEG
		Dispatch.FILE:
			state["first_dispatch"] = Dispatch.FILED
			_update_progression(state)
	return _write_checkpoint(state)

func echo_dispatch_ready(state: Dictionary) -> bool:
	var accord: Dictionary = state["homeward_accord"]
	if state["first_dispatch"] != Dispatch.FILED or accord["stage"] != Accord.FILED:
		return false
	var sequence: Array = accord["sequence"]
	return sequence.slice(2) == [Court.ZONE, EchoDispatch.SECOND_ARRIVAL] and _collider_sites.has(EchoDispatch.FIRST_ARRIVAL) and _collider_sites.has(EchoDispatch.SECOND_ARRIVAL)

func echo_dispatch_action(state: Dictionary, cell: Vector2i) -> String:
	if state["encounter"].get("status") == "active" or not echo_dispatch_ready(state):
		return ""
	var stage: String = state["echo_dispatch"]
	if state["zone"] == Anchorhouse.ZONE:
		if cell == Anchorhouse.HOME_ANCHOR:
			if stage == Dispatch.UNSTARTED:
				return EchoDispatch.BEGIN
			if stage == Dispatch.RETURNED:
				return EchoDispatch.FILE
		if stage == Dispatch.COMMISSIONED and cell == Anchorhouse.TEST_PAD:
			return EchoDispatch.LAUNCH
	if stage == Dispatch.FIRST_LEG:
		if state["collider_expedition"]["surveyed"]:
			if collider_expedition_action(state, cell) == Expedition.RETURN:
				return EchoDispatch.TRANSFER
		elif state["zone"] == Court.ZONE and cell == Court.ASSESSOR:
			return EchoDispatch.RECORD
	return ""

func use_echo_dispatch(action: String, confirmed := false) -> Dictionary:
	var state := load_checkpoint()
	if not state.get("ok", false):
		return state
	if action.is_empty() or action != echo_dispatch_action(state, _cell(state["travel"]["cell"])):
		return {"ok": false, "errors": ["echo_dispatch_action_unavailable"]}
	if action in [EchoDispatch.LAUNCH, EchoDispatch.TRANSFER] and not confirmed:
		return {"ok": false, "errors": ["echo_dispatch_requires_confirmation"]}
	match action:
		EchoDispatch.BEGIN:
			state["echo_dispatch"] = Dispatch.COMMISSIONED
		EchoDispatch.LAUNCH:
			_land_at_collider_arrival(state, EchoDispatch.FIRST_ARRIVAL)
			state["echo_dispatch"] = Dispatch.FIRST_LEG
		EchoDispatch.RECORD:
			state["collider_expedition"]["surveyed"] = true
		EchoDispatch.TRANSFER:
			_land_at_collider_arrival(state, EchoDispatch.SECOND_ARRIVAL)
			state["echo_dispatch"] = Dispatch.SECOND_LEG
		EchoDispatch.FILE:
			state["echo_dispatch"] = Dispatch.FILED
			_update_progression(state)
	return _write_checkpoint(state)

static func uses_court_bearing(state: Dictionary) -> bool:
	return state["echo_dispatch"] == Dispatch.FIRST_LEG or Circuit.uses_court_reading(state["accord_circuit"])

func accord_circuit_ready(state: Dictionary) -> bool:
	if state["echo_dispatch"] != Dispatch.FILED or state["homeward_accord"]["sequence"] != Circuit.ACCORD_BEARINGS:
		return false
	for id in Circuit.ARRIVALS:
		if not _collider_sites.has(id):
			return false
	return true

func accord_circuit_action(state: Dictionary, cell: Vector2i) -> String:
	if state["encounter"].get("status") == "active" or not accord_circuit_ready(state):
		return ""
	var progress: Dictionary = state["accord_circuit"]
	match progress["stage"]:
		Circuit.UNSTARTED, Circuit.RETURNED:
			if state["zone"] == Anchorhouse.ZONE and cell == Anchorhouse.HOME_ANCHOR:
				return Circuit.BEGIN if progress["stage"] == Circuit.UNSTARTED else Circuit.FILE
		Circuit.COMMISSIONED:
			if state["zone"] == Anchorhouse.ZONE and cell == Anchorhouse.TEST_PAD:
				return Circuit.LAUNCH
		Circuit.UNDERWAY:
			if not state["collider_expedition"]["surveyed"]:
				if Circuit.uses_court_reading(progress) and state["zone"] == Court.ZONE and cell == Court.ASSESSOR:
					return Circuit.RECORD
			elif progress["leg"] < Circuit.ARRIVALS.size() - 1 and collider_expedition_action(state, cell) == Expedition.RETURN:
				return Circuit.TRANSFER
	return ""

func use_accord_circuit(action: String, confirmed_arrival_id := "") -> Dictionary:
	var state := load_checkpoint()
	if not state.get("ok", false):
		return state
	if action.is_empty() or action != accord_circuit_action(state, _cell(state["travel"]["cell"])):
		return {"ok": false, "errors": ["accord_circuit_action_unavailable"]}
	var progress: Dictionary = state["accord_circuit"]
	match action:
		Circuit.BEGIN:
			progress["stage"] = Circuit.COMMISSIONED
		Circuit.LAUNCH, Circuit.TRANSFER:
			var leg: int = 0 if action == Circuit.LAUNCH else progress["leg"] + 1
			var arrival_id: String = Circuit.ARRIVALS[leg]
			if confirmed_arrival_id.is_empty():
				return {"ok": false, "errors": ["accord_circuit_requires_confirmation"]}
			if confirmed_arrival_id != arrival_id:
				return {"ok": false, "errors": ["accord_circuit_destination_changed"]}
			_land_at_collider_arrival(state, arrival_id)
			progress["stage"] = Circuit.UNDERWAY
			progress["leg"] = leg
		Circuit.RECORD:
			state["collider_expedition"]["surveyed"] = true
		Circuit.FILE:
			progress["stage"] = Circuit.FILED
			_update_progression(state)
	return _write_checkpoint(state)

func use_engine_service_platform() -> Dictionary:
	var state := load_checkpoint()
	if not state.get("ok", false):
		return state
	if not state["summit"]["engine"]["active"] or not _at_zone_cell(state, SummitRoute.ZONE, SummitRoute.ENGINE_CELL):
		return {"ok": false, "errors": ["engine_service_platform_unavailable"]}
	_set_cell(state, SummitRoute.LANDING_CELL)
	return _write_checkpoint(state)

static func encounter_status(state: Dictionary, encounter_id: String) -> String:
	return state["encounter_statuses"].get(encounter_id, "")

static func ambush_status(state: Dictionary) -> String:
	return encounter_status(state, ArchiveEncounter.AMBUSH_ID)

static func canal_step_allowed(state: Dictionary, cell: Vector2i) -> bool:
	return cell.x < BRIDGE_CELL.x or ambush_status(state) == "won" or (cell == BRIDGE_CELL and state["canal"]["clearance"])

static func summit_step_allowed(state: Dictionary, cell: Vector2i) -> bool:
	return cell != SummitRoute.ENGINE_CELL or encounter_status(state, ArchiveEncounter.CUSTODIAN_ID) == "won"

func _encounter_record(state: Dictionary, encounter_id: String) -> Dictionary:
	match encounter_id:
		ArchiveEncounter.CUSTODIAN_ID:
			return state["summit"]["custodian"]
		ArchiveEncounter.SEAL_BAILIFF_ID:
			return state["counterseal"]["bailiff"]
		ArchiveEncounter.QUAY_ID:
			return state["dry_quays"]["pressure_cell"]
		ArchiveEncounter.MARAUDER_ID:
			return state["cedar_spine"]["marauder"]
		ArchiveEncounter.ASH_BOUND_ID:
			return state["sink"]["ash_bound_house"]
		ArchiveEncounter.BREAKWATER_ID:
			return state["breakwater"]["sentry"]
		ArchiveEncounter.MERIDIAN_SEALKEEPER_ID:
			return state["meridian_vault"]["sealkeeper"]
		ArchiveEncounter.CAUSEWAY_ECHO_ID:
			return state["fractured_causeway"]["echo"]
		ArchiveEncounter.STONEBRIAR_TOLL_RAIDER_ID:
			return state["stonebriar_waybill"]["toll_raider"]
		ArchiveEncounter.CALITHA_ARRAY_GUARD_ID:
			return state["calitha_spare_array"]["guard"]
		Wilderness.GROVE_ID, Wilderness.PATROL_ID:
			return state["cedar_wilderness"]["encounters"][encounter_id]
		ArchiveEncounter.AMBUSH_ID:
			return state["canal"]["ambush"]
		ArchiveEncounter.TRIAL_ID:
			return state["warden"]["trial"]
		_:
			return state["conflict"]

func recommended_starter_build(character: Dictionary) -> Dictionary:
	var physical: String = character["origin_selection"].get("physical_species_id", "")
	if character["species_id"] == "starseed" and physical.is_empty():
		return {"valid": false}
	return _catalog.preview_build_stat_allocation(character["class_id"], character["species_id"], STARTER_STATS, STARTER_POINTS, physical)

static func evaluate_starter_allocation(allocation: Dictionary) -> Dictionary:
	return StatModel.allocate_points(STARTER_STATS, allocation, STARTER_POINTS)

func _starter_stats(character: Dictionary) -> Dictionary:
	var build := evaluate_starter_allocation(character["starter_allocation"]) if character.has("starter_allocation") else recommended_starter_build(character)
	if not build.get("valid", false) or build["points_remaining"] != 0:
		return {}
	return build["stats"]

func party_member_stats(state: Dictionary, member: String) -> Dictionary:
	var stats := _starter_stats(state[member])
	if stats.is_empty():
		return {}
	var trained := StatModel.apply_delta(stats, state["level_allocations"][member])
	if state.get("training", {}).has(member):
		trained["defense"] += Shop.TRAINING_DEFENSE
	return StatModel.apply_delta(trained, Equipment.stat_bonus(state["equipment"], member))

static func level_points_available(state: Dictionary, member: String) -> int:
	var spent := 0
	for amount in state["level_allocations"][member].values():
		spent += amount
	return state["progression"]["level"] - 1 - spent

func spend_level_point(member: String, stat: String) -> Dictionary:
	if member not in ArchiveEncounter.PARTY or not COMBAT_STATS.has(stat):
		return {"ok": false, "errors": ["campaign_level_stat_choice_invalid"]}
	var state := load_checkpoint()
	if not state.get("ok", false):
		return state
	if state["encounter"].get("status") == "active":
		return {"ok": false, "errors": ["campaign_encounter_active"]}
	if level_points_available(state, member) <= 0:
		return {"ok": false, "errors": ["campaign_level_points_unavailable"]}
	var allocation: Dictionary = state["level_allocations"][member]
	allocation[stat] = allocation.get(stat, 0) + 1
	return _write_checkpoint(state)

func _start_encounter(state: Dictionary, encounter_id: String, spawn_bucket := -1) -> Dictionary:
	var party_stats := {}
	for id in ArchiveEncounter.PARTY:
		var stats := _starter_stats(state[id])
		if stats.is_empty():
			return {"ok": false, "errors": ["campaign_combat_profile_unavailable"]}
		party_stats[id] = stats
	var rest_receipt: int = state["rest"]["used"] + 1 if state["rest"]["pending"] else 0
	var record := {
		"id": encounter_id, "rules_version": ArchiveEncounter.RULES_VERSION, "commands": [],
		"returned": false, "party_stats": party_stats, "party_classes": _party_classes(state, ArchiveEncounter.RULES_VERSION),
		"level_allocations": state["level_allocations"].duplicate(true),
		"equipment": state["equipment"].duplicate(),
		"training": state["training"].duplicate(),
		"rest_receipt": rest_receipt
	}
	var hazard := _encounter_hazard(encounter_id, record["rules_version"])
	if not hazard.is_empty():
		record[hazard["field"]] = _species_hazard_resistance(state, hazard["tag"], record["rules_version"])
	match encounter_id:
		ArchiveEncounter.CUSTODIAN_ID:
			state["summit"]["custodian"] = record
		ArchiveEncounter.SEAL_BAILIFF_ID:
			state["counterseal"]["bailiff"] = record
		ArchiveEncounter.QUAY_ID:
			state["dry_quays"]["pressure_cell"] = record
		ArchiveEncounter.MARAUDER_ID:
			state["cedar_spine"]["marauder"] = record
		ArchiveEncounter.ASH_BOUND_ID:
			state["sink"]["ash_bound_house"] = record
		ArchiveEncounter.BREAKWATER_ID:
			state["breakwater"]["sentry"] = record
		ArchiveEncounter.MERIDIAN_SEALKEEPER_ID:
			state["meridian_vault"]["sealkeeper"] = record
		ArchiveEncounter.CAUSEWAY_ECHO_ID:
			state["fractured_causeway"]["echo"] = record
		ArchiveEncounter.STONEBRIAR_TOLL_RAIDER_ID:
			state["stonebriar_waybill"]["toll_raider"] = record
		ArchiveEncounter.CALITHA_ARRAY_GUARD_ID:
			state["calitha_spare_array"]["guard"] = record
		Wilderness.GROVE_ID, Wilderness.PATROL_ID:
			record["spawn_bucket"] = spawn_bucket
			state["cedar_wilderness"]["encounters"][encounter_id] = record
		ArchiveEncounter.AMBUSH_ID:
			state["canal"]["ambush"] = record
		ArchiveEncounter.TRIAL_ID:
			state["warden"]["trial"] = record
		_:
			state["conflict"] = record
	var encounter := _replay_conflict(record, record["level_allocations"], record["equipment"])
	if encounter == null:
		return {"ok": false, "errors": ["campaign_combat_profile_unavailable"]}
	if rest_receipt > 0:
		state["rest"]["used"] = rest_receipt
		state["rest"]["pending"] = false
	_set_encounter(state, encounter)
	return _write_checkpoint(state)

static func _party_classes(state: Dictionary, rules_version: int) -> Dictionary:
	var classes := {"hero": state["hero"]["class_id"], "companion": state["companion"]["class_id"]}
	if rules_version >= ArchiveEncounter.CANONICAL_PARTY_CLASS_RULES_VERSION:
		for member in ArchiveEncounter.PARTY:
			classes[member] = classes[member].strip_edges().to_lower()
	return classes

static func _encounter_hazard(encounter_id: String, version: Variant) -> Dictionary:
	var hazard: Dictionary = ENCOUNTER_HAZARDS.get(encounter_id, {})
	if hazard.is_empty() or (not version is int and not version is float):
		return {}
	return hazard if version >= hazard["version"] else {}

func _species_hazard_resistance(state: Dictionary, hazard_tag: String, rules_version: int) -> Dictionary:
	var resistance := {}
	for member in ArchiveEncounter.PARTY:
		var character: Dictionary = state[member]
		var species_id: String = character["species_id"]
		if species_id == "starseed" or (rules_version >= ArchiveEncounter.CANONICAL_SPECIES_HAZARD_RULES_VERSION and SpeciesModel.canonical_species_id(species_id) == "starseed"):
			species_id = character["origin_selection"]["physical_species_id"]
		var profile := SpeciesModel.check_environment_tag(_catalog.get_species_spec(species_id), hazard_tag)
		resistance[member] = profile.get("hazard_resistant", false)
	return resistance

static func _warden_permit_earned(state: Dictionary) -> bool:
	return encounter_status(state, ArchiveEncounter.TRIAL_ID) == "won" and state["warden"]["trial"].get("returned", false)

static func _earned_crafting_materials(state: Dictionary) -> Dictionary:
	return Crafting.earned_materials(_warden_permit_earned(state), state["crafting"]["canvas_collected"], state["canal"]["audited"])

static func _crafting_supply(state: Dictionary) -> Dictionary:
	var materials := _earned_crafting_materials(state)
	for item in Shop.OFFERS:
		materials[item] += Shop.material_delta(state["shop_trades"], item)
	return materials

static func material_counts(state: Dictionary) -> Dictionary:
	var materials := _owned_material_counts(state)
	for material in Storage.MATERIALS:
		materials[material] -= state["secure_storage"].get(material, 0)
	return materials

static func _owned_material_counts(state: Dictionary) -> Dictionary:
	var materials := _crafting_supply(state)
	if state["crafting"]["vest_crafted"]:
		for material in Crafting.RECIPE_COST:
			materials[material] -= Crafting.RECIPE_COST[material]
	return materials

static func credit_balance(state: Dictionary) -> int:
	var earned := Shop.OATH_CREDITS if state["conflict"].get("returned", false) else 0
	if _warden_permit_earned(state):
		earned += Shop.PERMIT_CREDITS
	if state["canal"]["audited"]:
		earned += Shop.AUDIT_CREDITS
	if state["crafting"]["trader_credit"]:
		earned += Crafting.TRADER_SALVAGE_CREDITS
	return earned + Shop.credit_delta(state["shop_trades"]) - state["training"].size() * Shop.TRAINING_COST - (state["rest"]["used"] + int(state["rest"]["pending"])) * Shop.REST_COST

func at_canal_shop(state: Dictionary) -> bool:
	return _at_zone_cell(state, CANAL_ZONE, CANAL_ENTRY) and _warden_permit_earned(state)

func purchase_rest() -> Dictionary:
	var state := load_checkpoint()
	if not state.get("ok", false):
		return state
	if state["encounter"].get("status") == "active":
		return {"ok": false, "errors": ["campaign_encounter_active"]}
	if not at_canal_shop(state):
		return {"ok": false, "errors": ["campaign_rest_out_of_reach"]}
	if state["rest"]["pending"]:
		return {"ok": false, "errors": ["campaign_rest_already_pending"]}
	if state["rest"]["used"] >= Shop.MAX_RESTS:
		return {"ok": false, "errors": ["campaign_rest_limit"]}
	if credit_balance(state) < Shop.REST_COST:
		return {"ok": false, "errors": ["campaign_rest_credits_insufficient"]}
	state["rest"]["pending"] = true
	return _write_checkpoint(state)

func train_defense(member: String) -> Dictionary:
	if member not in ArchiveEncounter.PARTY:
		return {"ok": false, "errors": ["campaign_training_member_invalid"]}
	var state := load_checkpoint()
	if not state.get("ok", false):
		return state
	if state["encounter"].get("status") == "active":
		return {"ok": false, "errors": ["campaign_encounter_active"]}
	if not at_canal_shop(state):
		return {"ok": false, "errors": ["campaign_training_out_of_reach"]}
	if state["training"].has(member):
		return {"ok": false, "errors": ["campaign_training_already_completed"]}
	if credit_balance(state) < Shop.TRAINING_COST:
		return {"ok": false, "errors": ["campaign_training_credits_insufficient"]}
	state["training"][member] = true
	return _write_checkpoint(state)

func trade_material(action: String, item: String) -> Dictionary:
	if action not in ["buy", "sell"] or not Shop.OFFERS.has(item):
		return {"ok": false, "errors": ["campaign_shop_offer_invalid"]}
	var state := load_checkpoint()
	if not state.get("ok", false):
		return state
	if state["encounter"].get("status") == "active":
		return {"ok": false, "errors": ["campaign_encounter_active"]}
	if not at_canal_shop(state):
		return {"ok": false, "errors": ["campaign_shop_out_of_reach"]}
	if state["shop_trades"][item][action] >= Shop.MAX_COUNT:
		return {"ok": false, "errors": ["campaign_shop_trade_limit"]}
	if action == "buy":
		if Shop.stock(state["shop_trades"], item) == 0:
			return {"ok": false, "errors": ["campaign_shop_sold_out"]}
		if credit_balance(state) < Shop.OFFERS[item]["buy"]:
			return {"ok": false, "errors": ["campaign_shop_credits_insufficient"]}
	elif material_counts(state)[item] == 0:
		return {"ok": false, "errors": ["campaign_shop_material_unavailable"]}
	state["shop_trades"][item][action] += 1
	return _write_checkpoint(state)

static func has_trader_craftsman(state: Dictionary) -> bool:
	for member in ArchiveEncounter.PARTY:
		if String(state[member]["class_id"]).strip_edges().to_lower() == Crafting.TRADER_CLASS_ID:
			return true
	return false

func at_canvas_supply(state: Dictionary) -> bool:
	return _at_zone_cell(state, CANAL_ZONE, CANAL_ENTRY) and _warden_permit_earned(state)

func at_bridge_workbench(state: Dictionary) -> bool:
	return _at_zone_cell(state, CANAL_ZONE, BRIDGE_AUDIT_CELL) and state["canal"]["audited"]

func collect_spare_canvas() -> Dictionary:
	var state := load_checkpoint()
	if not state.get("ok", false):
		return state
	if state["encounter"].get("status") == "active":
		return {"ok": false, "errors": ["campaign_encounter_active"]}
	if not at_canvas_supply(state):
		return {"ok": false, "errors": ["canvas_supply_out_of_reach"]}
	if state["crafting"]["canvas_collected"]:
		return state
	state["crafting"]["canvas_collected"] = true
	return _write_checkpoint(state)

func craft_reinforced_vest() -> Dictionary:
	var state := load_checkpoint()
	if not state.get("ok", false):
		return state
	if state["encounter"].get("status") == "active":
		return {"ok": false, "errors": ["campaign_encounter_active"]}
	if not at_bridge_workbench(state):
		return {"ok": false, "errors": ["bridge_workbench_unavailable"]}
	if state["crafting"]["vest_crafted"]:
		return {"ok": false, "errors": ["reinforced_vest_already_crafted"]}
	if not Crafting.can_craft(material_counts(state)):
		return {"ok": false, "errors": ["crafting_materials_insufficient"]}
	state["crafting"]["vest_crafted"] = true
	state["crafting"]["trader_credit"] = has_trader_craftsman(state)
	return _write_checkpoint(state)

static func _crafted_vest_is_funded(state: Dictionary) -> bool:
	return state["crafting"]["vest_crafted"] and state["canal"]["audited"] and Crafting.can_craft(_crafting_supply(state))

static func owned_equipment(state: Dictionary) -> Array[String]:
	# Private equipment is issued by completed milestones. Stowing it needs no separate grant record.
	var items: Array[String] = []
	if state["origin"]["resolved_starting_area_id"] == ArchiveEncounter.AREA_ID and state["travel"]["mentor_met"]:
		items.append(Equipment.PRACTICE_VEST)
	if encounter_status(state, ArchiveEncounter.TRIAL_ID) == "won" and state["warden"]["trial"].get("returned", false):
		items.append(Equipment.WARDEN_BUCKLER)
	if state["canal"]["audited"]:
		items.append(Equipment.CANAL_WORK_COAT)
	if _crafted_vest_is_funded(state):
		items.append(Equipment.REINFORCED_VEST)
	return items

static func pack_equipment(state: Dictionary) -> Array[String]:
	var items := owned_equipment(state)
	for item in state["secure_storage"]:
		items.erase(item)
	return items

func transfer_storage(action: String, item: String, quantity: int = 1) -> Dictionary:
	var gear := Equipment.ITEMS.has(item)
	if action not in [Storage.DEPOSIT, Storage.WITHDRAW] or (not gear and not Storage.MATERIALS.has(item)):
		return {"ok": false, "errors": ["campaign_storage_transfer_invalid"]}
	if quantity < 1 or (gear and quantity != 1):
		return {"ok": false, "errors": ["campaign_storage_quantity_invalid"]}
	var state := load_checkpoint()
	if not state.get("ok", false):
		return state
	if state["encounter"].get("status") == "active":
		return {"ok": false, "errors": ["campaign_encounter_active"]}
	if not at_canal_shop(state):
		return {"ok": false, "errors": ["campaign_storage_out_of_reach"]}
	var contents: Dictionary = state["secure_storage"]
	var stored: int = contents.get(item, 0)
	if action == Storage.DEPOSIT:
		var carried: int = int(item in pack_equipment(state)) if gear else material_counts(state)[item]
		if quantity > carried:
			return {"ok": false, "errors": ["campaign_storage_pack_insufficient"]}
		if gear:
			var equipped: Dictionary = state["equipment"]
			equipped.erase(item)
			_set_equipment(state, equipped)
		contents[item] = stored + quantity
	else:
		if quantity > stored:
			return {"ok": false, "errors": ["campaign_storage_contents_insufficient"]}
		if quantity == stored:
			contents.erase(item)
		else:
			contents[item] = stored - quantity
	return _write_checkpoint(state)

func equipment_fits(state: Dictionary, item: String, member: String) -> bool:
	if not Equipment.ITEMS.has(item) or member not in ArchiveEncounter.PARTY:
		return false
	if item == Equipment.PRACTICE_VEST:
		return _practice_vest_fits(state[member])
	var result := _catalog.preview_character_build(state[member], [Equipment.ITEMS[item]])
	return result.get("legal", false) and result.get("equipment_review_required_tags", []).is_empty()

func equip_item(item: String, member: String) -> Dictionary:
	var state := load_checkpoint()
	if not state.get("ok", false):
		return state
	if item not in owned_equipment(state):
		return {"ok": false, "errors": ["campaign_equipment_unowned"]}
	if state["secure_storage"].has(item):
		return {"ok": false, "errors": ["campaign_equipment_stored"]}
	if state["encounter"].get("status") == "active":
		return {"ok": false, "errors": ["campaign_encounter_active"]}
	if not member.is_empty() and not equipment_fits(state, item, member):
		return {"ok": false, "errors": ["campaign_equipment_incompatible"]}
	var equipped: Dictionary = state["equipment"]
	if equipped.get(item, "") == member:
		return state
	if member.is_empty():
		equipped.erase(item)
	else:
		for other in equipped.keys():
			if equipped[other] == member and Equipment.ITEMS[other]["slot"] == Equipment.ITEMS[item]["slot"]:
				equipped.erase(other)
		equipped[item] = member
	_set_equipment(state, equipped)
	return _write_checkpoint(state)

func assign_practice_vest(wearer: String) -> Dictionary:
	var result := equip_item(Equipment.PRACTICE_VEST, wearer)
	for error in result.get("errors", []):
		if error in ["campaign_equipment_unowned", "campaign_equipment_stored", "campaign_encounter_active", "campaign_equipment_incompatible"]:
			return {"ok": false, "errors": ["practice_vest_unavailable"]}
	return result

func _write_checkpoint(state: Dictionary) -> Dictionary:
	var save := {
		"schema_version": SCHEMA_VERSION,
		"hero": state["hero"],
		"companion": state["companion"],
		"origin_world_id": state["origin"]["resolved_world_id"],
		"starting_area_id": state["origin"]["resolved_starting_area_id"],
		"travel": state["travel"],
		"conflict": state["conflict"],
		"warden": state["warden"],
		"canal": state["canal"],
		"summit_route": state["summit_route"],
		"summit": state["summit"],
		"return_current": state["return_current"],
		"missing_lockkeeper": state["missing_lockkeeper"],
		"water_writ": state["water_writ"],
		"counterseal": state["counterseal"],
		"canal_dispatch": state["canal_dispatch"],
		"dry_quays": state["dry_quays"],
		"cedar_spine": state["cedar_spine"],
		"cedar_wilderness": state["cedar_wilderness"],
		"sink": state["sink"],
		"dry_quays_nexus": state["dry_quays_nexus"],
		"iltara_register_filed": state["iltara_register_filed"],
		"iltara_vision": state["iltara_vision"],
		"star_engine": state["star_engine"],
		"convergence_return": state["convergence_return"],
		"archive_accord": state["archive_accord"],
		"act_two_signal": state["act_two_signal"],
		"breakwater": state["breakwater"],
		"iltara_aqueduct": state["iltara_aqueduct"],
		"iltara_survey_station": state["iltara_survey_station"],
		"iltara_observatory": state["iltara_observatory"],
		"meridian_vault": state["meridian_vault"],
		"north_meridian_relay": state["north_meridian_relay"],
		"riftwatch_outpost": state["riftwatch_outpost"],
		"fractured_causeway": state["fractured_causeway"],
		"meridian_anchorhouse": state["meridian_anchorhouse"],
		"convergence_comparison": state["convergence_comparison"],
		"convergence_review": state["convergence_review"],
		"collider_expedition": state["collider_expedition"],
		"collider_calibration": state["collider_calibration"],
		"aurelion_beacon": state["aurelion_beacon"],
		"varrak_furnace_watch": state["varrak_furnace_watch"],
		"calitha_quiet_signal": state["calitha_quiet_signal"],
		"stonebriar_waybill": state["stonebriar_waybill"],
		"asterion_procession": state["asterion_procession"],
		"veilcourt_petition": state["veilcourt_petition"],
		"astral_reflection_court": state["astral_reflection_court"],
		"homeward_accord": state["homeward_accord"],
		"first_dispatch": state["first_dispatch"],
		"echo_dispatch": state["echo_dispatch"],
		"accord_circuit": state["accord_circuit"],
		"calitha_relief": state["calitha_relief"],
		"calitha_spare_array": state["calitha_spare_array"],
		"calitha_therapy_wards": state["calitha_therapy_wards"],
		"level_allocations": state["level_allocations"],
		"zone": state["zone"],
		"equipment": state["equipment"],
		"crafting": state["crafting"],
		"shop_trades": state["shop_trades"],
		"training": state["training"],
		"rest": state["rest"],
		"secure_storage": state["secure_storage"]
	}
	var temporary_path := _save_path + ".tmp"
	var file := FileAccess.open(temporary_path, FileAccess.WRITE)
	if file == null:
		return {"ok": false, "errors": ["campaign_save_unavailable"]}
	file.store_string(JSON.stringify(save))
	file.flush()
	var write_error := file.get_error()
	file.close()
	if write_error != OK:
		return {"ok": false, "errors": ["campaign_write_failed"]}
	if DirAccess.rename_absolute(temporary_path, _save_path) != OK:
		return {"ok": false, "errors": ["campaign_commit_failed"]}
	preload("res://src/runtime/WebCampaignSaveGuard.gd").mark_pending()
	return state

func load_checkpoint() -> Dictionary:
	if not FileAccess.file_exists(_save_path):
		return {"ok": false, "errors": ["campaign_missing"]}
	var file := FileAccess.open(_save_path, FileAccess.READ)
	if file == null or file.get_length() > MAX_SAVE_BYTES:
		return {"ok": false, "errors": ["campaign_save_unreadable"]}
	var save: Variant = JSON.parse_string(file.get_as_text())
	if not save is Dictionary or save.get("schema_version") != SCHEMA_VERSION:
		return {"ok": false, "errors": ["campaign_save_version_invalid"]}
	if not save.get("hero") is Dictionary or not save.get("companion") is Dictionary:
		return {"ok": false, "errors": ["campaign_party_invalid"]}
	var state := _validate_campaign(save["hero"], save["companion"])
	if not state.get("ok", false):
		return state
	if save.get("origin_world_id") != state["origin"]["resolved_world_id"] or save.get("starting_area_id") != state["origin"]["resolved_starting_area_id"]:
		return {"ok": false, "errors": ["campaign_origin_changed"]}
	var travel: Variant = save.get("travel", state["travel"])
	if not travel is Dictionary or not travel.get("cell") is Dictionary or not travel.get("mentor_met") is bool:
		return {"ok": false, "errors": ["campaign_travel_invalid"]}
	var safe_return: Variant = travel.get("safe_return_marked", false)
	if not safe_return is bool or (safe_return and not travel["mentor_met"]):
		return {"ok": false, "errors": ["campaign_journal_invalid"]}
	var zone: Variant = save.get("zone", "origin")
	if zone not in ["origin", CANAL_ZONE, SummitRoute.ZONE, Lockkeeper.ZONE, WaterWrit.ZONE, Counterseal.ZONE, CanalDispatch.ZONE, DryQuays.ZONE, CedarSpine.ZONE, Sink.ZONE, Iltara.ZONE, RiftVision.ZONE, StarEngine.ZONE, ConvergenceTrial.ZONE, Breakwater.ZONE, Aqueduct.ZONE, SurveyStation.ZONE, Observatory.ZONE, MeridianVault.ZONE, NorthRelay.ZONE, Riftwatch.ZONE, Causeway.ZONE, Anchorhouse.ZONE, Expedition.ZONE, Procession.ZONE, Petition.ZONE, Court.ZONE, Therapy.ZONE]:
		return {"ok": false, "errors": ["campaign_zone_invalid"]}
	state["zone"] = zone
	var review := Review.read_progress(save.get("convergence_review", Review.INITIAL_PROGRESS), _convergence_review_routes)
	if review.is_empty():
		return {"ok": false, "errors": ["convergence_review_checkpoint_invalid"]}
	state["convergence_review"] = review
	var expedition := Expedition.read_progress(save.get("collider_expedition", Expedition.INITIAL_PROGRESS), review, _collider_sites)
	if expedition.is_empty() or expedition["active"] != (zone in [Expedition.ZONE, Procession.ZONE, Petition.ZONE, Court.ZONE, Therapy.ZONE]):
		return {"ok": false, "errors": ["collider_expedition_checkpoint_invalid"]}
	state["collider_expedition"] = expedition
	var position := _cell(travel["cell"])
	# Earlier builds let the party explore the east bank before the audit existed.
	if zone == CANAL_ZONE and not save.has("canal") and position.x >= BRIDGE_CELL.x and position.x < PRE_AUDIT_CANAL_SIZE.x and position.y < PRE_AUDIT_CANAL_SIZE.y:
		position = BRIDGE_AUDIT_CELL
	# Saves from the lift milestone could reach the approach before it had a guardian.
	if zone == SummitRoute.ZONE and not save.has("summit") and position == SummitRoute.ENGINE_CELL:
		position = SummitRoute.CUSTODIAN_CELL
	if not _is_walkable(position, _travel_map(state)):
		return {"ok": false, "errors": ["campaign_cell_invalid"]}
	state["travel"] = {
		"cell": {"x": position.x, "y": position.y},
		"mentor_met": travel["mentor_met"],
		"safe_return_marked": safe_return
	}
	if save.has("equipment") and save.has("vest_wearer"):
		return {"ok": false, "errors": ["campaign_loadout_invalid"]}
	var crafting := Crafting.read_progress(save.get("crafting", Crafting.INITIAL_PROGRESS))
	if crafting.is_empty():
		return {"ok": false, "errors": ["campaign_crafting_invalid"]}
	state["crafting"] = crafting
	var shop_trades := Shop.read_trades(save.get("shop_trades", Shop.INITIAL_TRADES))
	if shop_trades.is_empty():
		return {"ok": false, "errors": ["campaign_shop_checkpoint_invalid"]}
	state["shop_trades"] = shop_trades
	var training: Variant = save.get("training", {})
	if not _valid_training(training):
		return {"ok": false, "errors": ["campaign_training_checkpoint_invalid"]}
	state["training"] = training.duplicate()
	var rest: Variant = save.get("rest", {"used": 0, "pending": false})
	if not _valid_rest(rest):
		return {"ok": false, "errors": ["campaign_rest_checkpoint_invalid"]}
	state["rest"] = {"used": int(rest["used"]), "pending": rest["pending"]}
	state["_rest_seen"] = {}
	var storage: Variant = Storage.read_contents(save.get("secure_storage", {}))
	if storage == null:
		return {"ok": false, "errors": ["campaign_storage_checkpoint_invalid"]}
	state["secure_storage"] = storage
	var equipped: Variant = save.get("equipment", _legacy_equipment(save))
	if not _valid_equipment(state, equipped):
		return {"ok": false, "errors": ["campaign_loadout_invalid"]}
	_set_equipment(state, equipped)
	var allocations := _read_level_allocations(save.get("level_allocations", EMPTY_LEVEL_ALLOCATIONS))
	if allocations.is_empty():
		return {"ok": false, "errors": ["campaign_level_allocations_invalid"]}
	state["level_allocations"] = allocations
	var conflict: Variant = save.get("conflict", {})
	if not conflict is Dictionary:
		return {"ok": false, "errors": ["archive_checkpoint_invalid"]}
	if not conflict.is_empty():
		if state["origin"]["resolved_starting_area_id"] != ArchiveEncounter.AREA_ID or not safe_return:
			return {"ok": false, "errors": ["archive_checkpoint_invalid"]}
		var encounter := _restore_encounter(state, conflict, ArchiveEncounter.ID, _at_anchor(state, "first_conflict"))
		if encounter == null:
			return {"ok": false, "errors": ["archive_checkpoint_invalid"]}
		state["conflict"] = conflict
		_set_encounter(state, encounter)
	if not _restore_warden(state, save.get("warden", state["warden"])):
		return {"ok": false, "errors": ["warden_checkpoint_invalid"]}
	if zone == CANAL_ZONE and not state["warden"]["trial"].get("returned", false):
		return {"ok": false, "errors": ["warden_permit_required"]}
	if not _restore_canal(state, save.get("canal", state["canal"])):
		return {"ok": false, "errors": ["canal_checkpoint_invalid"]}
	if crafting["canvas_collected"] and not _warden_permit_earned(state):
		return {"ok": false, "errors": ["campaign_crafting_invalid"]}
	if crafting["trader_credit"] and (not crafting["vest_crafted"] or not has_trader_craftsman(state)):
		return {"ok": false, "errors": ["campaign_crafting_invalid"]}
	if crafting["vest_crafted"] and not _crafted_vest_is_funded(state):
		return {"ok": false, "errors": ["campaign_crafting_invalid"]}
	if (state["rest"]["used"] > 0 or state["rest"]["pending"]) and not _warden_permit_earned(state):
		return {"ok": false, "errors": ["campaign_rest_checkpoint_invalid"]}
	if not state["training"].is_empty() and not _warden_permit_earned(state):
		return {"ok": false, "errors": ["campaign_training_checkpoint_invalid"]}
	if not _valid_shop_balances(state):
		return {"ok": false, "errors": ["campaign_shop_checkpoint_invalid"]}
	if zone == CANAL_ZONE and position.x >= BRIDGE_CELL.x:
		var status := ambush_status(state)
		if status != "won" and (status != "active" or position != BRIDGE_CELL):
			return {"ok": false, "errors": ["bridge_crossing_incomplete"]}
	var route := SummitRoute.restore(save.get("summit_route", SummitRoute.INITIAL_STATE), ambush_status(state) == "won")
	if route.is_empty() or (zone == SummitRoute.ZONE and not route["summit_reached"]):
		return {"ok": false, "errors": ["summit_route_checkpoint_invalid"]}
	if zone == CANAL_ZONE and position.y >= SummitRoute.VENT_CELL.y:
		if not route["lock_open"] or (position == SummitRoute.LIFT_CELL and not route["steam_diverted"]):
			return {"ok": false, "errors": ["engine_gantry_checkpoint_invalid"]}
	state["summit_route"] = route
	if not _restore_summit(state, save.get("summit", state["summit"])):
		return {"ok": false, "errors": ["summit_checkpoint_invalid"]}
	if zone == SummitRoute.ZONE and not summit_step_allowed(state, position):
		return {"ok": false, "errors": ["summit_custodian_blocks_engine"]}
	var return_current: Variant = save.get("return_current", ReturnCurrent.UNREAD)
	if return_current not in ReturnCurrent.STAGES or (return_current != ReturnCurrent.UNREAD and not state["summit"]["engine"]["active"]):
		return {"ok": false, "errors": ["return_current_checkpoint_invalid"]}
	state["return_current"] = return_current
	var lockkeeper: Variant = save.get("missing_lockkeeper", Lockkeeper.UNSTARTED)
	if lockkeeper not in Lockkeeper.STAGES or (lockkeeper != Lockkeeper.UNSTARTED and return_current != ReturnCurrent.FILED):
		return {"ok": false, "errors": ["missing_lockkeeper_checkpoint_invalid"]}
	if zone == Lockkeeper.ZONE:
		if lockkeeper not in Lockkeeper.GALLERY_STAGES or not Lockkeeper.step_allowed(lockkeeper, position):
			return {"ok": false, "errors": ["pump_gallery_checkpoint_invalid"]}
	elif lockkeeper == Lockkeeper.ESCORTING:
		return {"ok": false, "errors": ["missing_lockkeeper_checkpoint_invalid"]}
	state["missing_lockkeeper"] = lockkeeper
	var writ := WaterWrit.read_progress(save.get("water_writ", WaterWrit.INITIAL_PROGRESS))
	if writ.is_empty() or ((zone == WaterWrit.ZONE or writ != WaterWrit.INITIAL_PROGRESS) and lockkeeper != Lockkeeper.FILED):
		return {"ok": false, "errors": ["water_writ_checkpoint_invalid"]}
	if zone == WaterWrit.ZONE and not WaterWrit.step_allowed(writ, position):
		return {"ok": false, "errors": ["water_writ_gate_closed"]}
	state["water_writ"] = writ
	if not _restore_counterseal(state, position, save.get("counterseal", Counterseal.INITIAL_PROGRESS)):
		return {"ok": false, "errors": ["counterseal_checkpoint_invalid"]}
	var dispatch: Variant = save.get("canal_dispatch", CanalDispatch.UNISSUED)
	if dispatch not in CanalDispatch.STAGES or (dispatch != CanalDispatch.UNISSUED and not Counterseal.filed(state["counterseal"])):
		return {"ok": false, "errors": ["canal_dispatch_checkpoint_invalid"]}
	if zone == CanalDispatch.ZONE and (dispatch == CanalDispatch.UNISSUED or not CanalDispatch.step_allowed(dispatch, position)):
		return {"ok": false, "errors": ["canal_dispatch_checkpoint_invalid"]}
	state["canal_dispatch"] = dispatch
	if not _restore_dry_quays(state, position, save.get("dry_quays", DryQuays.INITIAL_PROGRESS)):
		return {"ok": false, "errors": ["dry_quays_checkpoint_invalid"]}
	if not _restore_cedar_spine(state, position, save.get("cedar_spine", CedarSpine.INITIAL_PROGRESS)):
		return {"ok": false, "errors": ["cedar_spine_checkpoint_invalid"]}
	if not _restore_cedar_wilderness(state, position, save.get("cedar_wilderness", Wilderness.INITIAL_PROGRESS)):
		return {"ok": false, "errors": ["cedar_wilderness_checkpoint_invalid"]}
	if not _restore_sink(state, position, save.get("sink", Sink.INITIAL_PROGRESS)):
		return {"ok": false, "errors": ["sink_checkpoint_invalid"]}
	var nexus_stage: Variant = save.get("dry_quays_nexus", Nexus.DORMANT)
	if nexus_stage not in Nexus.STAGES or (nexus_stage != Nexus.DORMANT and not _dry_quays_nexus_ready(state)):
		return {"ok": false, "errors": ["dry_quays_nexus_checkpoint_invalid"]}
	state["dry_quays_nexus"] = nexus_stage
	var iltara_filed: Variant = save.get("iltara_register_filed", false)
	if not iltara_filed is bool or ((zone == Iltara.ZONE or iltara_filed) and nexus_stage != Nexus.ATTUNED):
		return {"ok": false, "errors": ["iltara_checkpoint_invalid"]}
	state["iltara_register_filed"] = iltara_filed
	var vision_stage: Variant = save.get("iltara_vision", RiftVision.UNSEEN)
	if vision_stage not in RiftVision.STAGES or ((zone == RiftVision.ZONE or vision_stage != RiftVision.UNSEEN) and not iltara_filed):
		return {"ok": false, "errors": ["iltara_vision_checkpoint_invalid"]}
	state["iltara_vision"] = vision_stage
	if zone == RiftVision.ZONE and (vision_stage == RiftVision.REPORTED or not iltara_vision_step_allowed(state, position)):
		return {"ok": false, "errors": ["iltara_vision_checkpoint_invalid"]}
	var star_engine := StarEngine.read_progress(save.get("star_engine", StarEngine.INITIAL_PROGRESS))
	if star_engine.is_empty() or ((zone == StarEngine.ZONE or star_engine != StarEngine.INITIAL_PROGRESS) and vision_stage != RiftVision.REPORTED):
		return {"ok": false, "errors": ["star_engine_checkpoint_invalid"]}
	state["star_engine"] = star_engine
	if zone == StarEngine.ZONE and not star_engine_step_allowed(state, position):
		return {"ok": false, "errors": ["star_engine_feed_unavailable"]}
	var return_stage: Variant = save.get("convergence_return", ConvergenceTrial.UNBOUND)
	if return_stage not in ConvergenceTrial.STAGES or (return_stage != ConvergenceTrial.UNBOUND and star_engine["stage"] != StarEngine.FILED):
		return {"ok": false, "errors": ["convergence_trial_checkpoint_invalid"]}
	if zone == ConvergenceTrial.ZONE and return_stage not in [ConvergenceTrial.ANCHOR_BOUND, ConvergenceTrial.BEACON_SYNCED]:
		return {"ok": false, "errors": ["convergence_trial_checkpoint_invalid"]}
	if zone != ConvergenceTrial.ZONE and return_stage == ConvergenceTrial.BEACON_SYNCED:
		return {"ok": false, "errors": ["convergence_trial_checkpoint_invalid"]}
	state["convergence_return"] = return_stage
	var accord := ArchiveAccord.read_progress(save.get("archive_accord", ArchiveAccord.INITIAL_PROGRESS))
	if accord.is_empty() or (accord != ArchiveAccord.INITIAL_PROGRESS and return_stage != ConvergenceTrial.FILED):
		return {"ok": false, "errors": ["archive_accord_checkpoint_invalid"]}
	state["archive_accord"] = accord
	if return_current == ReturnCurrent.FILED:
		_update_progression(state)
	var signal_stage: Variant = save.get("act_two_signal", ActTwoSignal.UNSTARTED)
	if signal_stage not in ActTwoSignal.STAGES or (signal_stage != ActTwoSignal.UNSTARTED and not ekur_act_ii_ready(state)):
		return {"ok": false, "errors": ["act_two_signal_checkpoint_invalid"]}
	state["act_two_signal"] = signal_stage
	if not _restore_breakwater(state, position, save.get("breakwater", Breakwater.INITIAL_PROGRESS)):
		return {"ok": false, "errors": ["breakwater_checkpoint_invalid"]}
	if zone == Breakwater.ZONE and not breakwater_step_allowed(state, position):
		return {"ok": false, "errors": ["breakwater_sentry_blocks_relay"]}
	var aqueduct_stage: Variant = save.get("iltara_aqueduct", Aqueduct.UNTRACED)
	if aqueduct_stage not in Aqueduct.STAGES:
		return {"ok": false, "errors": ["aqueduct_checkpoint_invalid"]}
	if (zone == Aqueduct.ZONE or aqueduct_stage != Aqueduct.UNTRACED) and not state["breakwater"]["reported"]:
		return {"ok": false, "errors": ["aqueduct_checkpoint_invalid"]}
	if zone == Aqueduct.ZONE and position.x >= Aqueduct.RETURN_ANCHOR.x and not Aqueduct.has_crossed(aqueduct_stage):
		return {"ok": false, "errors": ["aqueduct_checkpoint_invalid"]}
	state["iltara_aqueduct"] = aqueduct_stage
	var station := SurveyStation.read_progress(save.get("iltara_survey_station", SurveyStation.INITIAL_PROGRESS))
	if station.is_empty() or ((zone == SurveyStation.ZONE or station != SurveyStation.INITIAL_PROGRESS) and aqueduct_stage != Aqueduct.FILED):
		return {"ok": false, "errors": ["survey_station_checkpoint_invalid"]}
	if zone == SurveyStation.ZONE and not SurveyStation.step_allowed(station, position):
		return {"ok": false, "errors": ["survey_station_passage_closed"]}
	state["iltara_survey_station"] = station
	var observatory := Observatory.read_progress(save.get("iltara_observatory", Observatory.INITIAL_PROGRESS))
	if observatory.is_empty() or ((zone == Observatory.ZONE or observatory != Observatory.INITIAL_PROGRESS) and not station["filed"]):
		return {"ok": false, "errors": ["observatory_checkpoint_invalid"]}
	if zone == Observatory.ZONE and not Observatory.step_allowed(observatory, position):
		return {"ok": false, "errors": ["observatory_dome_closed"]}
	state["iltara_observatory"] = observatory
	if not _restore_meridian_vault(state, position, save.get("meridian_vault", MeridianVault.INITIAL_PROGRESS)):
		return {"ok": false, "errors": ["meridian_vault_checkpoint_invalid"]}
	if zone == MeridianVault.ZONE and not meridian_vault_step_allowed(state, position):
		return {"ok": false, "errors": ["meridian_vault_seal_closed"]}
	if not _restore_north_meridian_relay(state, position, save.get("north_meridian_relay", NorthRelay.INITIAL_PROGRESS)):
		return {"ok": false, "errors": ["north_meridian_checkpoint_invalid"]}
	if not _restore_riftwatch_outpost(state, position, save.get("riftwatch_outpost", Riftwatch.INITIAL_PROGRESS)):
		return {"ok": false, "errors": ["riftwatch_checkpoint_invalid"]}
	if not _restore_fractured_causeway(state, position, save.get("fractured_causeway", Causeway.INITIAL_PROGRESS)):
		return {"ok": false, "errors": ["fractured_causeway_checkpoint_invalid"]}
	if zone == Causeway.ZONE and not fractured_causeway_step_allowed(state, position):
		return {"ok": false, "errors": ["fractured_causeway_span_unstable"]}
	var anchorhouse: Variant = save.get("meridian_anchorhouse", Anchorhouse.UNBOUND)
	if anchorhouse not in Anchorhouse.STAGES:
		return {"ok": false, "errors": ["meridian_anchorhouse_checkpoint_invalid"]}
	if (zone == Anchorhouse.ZONE or anchorhouse != Anchorhouse.UNBOUND) and not state["fractured_causeway"]["filed"]:
		return {"ok": false, "errors": ["meridian_anchorhouse_checkpoint_invalid"]}
	var at_far_anchor: bool = zone == Anchorhouse.ZONE and position.x >= Anchorhouse.CRADLE.x
	state["meridian_anchorhouse"] = anchorhouse
	var comparison := Comparison.read_progress(save.get("convergence_comparison", Comparison.INITIAL_PROGRESS))
	if comparison.is_empty() or (comparison != Comparison.INITIAL_PROGRESS and anchorhouse != Anchorhouse.FILED):
		return {"ok": false, "errors": ["convergence_comparison_checkpoint_invalid"]}
	state["convergence_comparison"] = comparison
	var procession := Procession.read_progress(save.get("asterion_procession", Procession.INITIAL_PROGRESS))
	if procession.is_empty() or (procession["accepted"] and not _collider_quest_access(state, Procession.ARRIVAL_ID)):
		return {"ok": false, "errors": ["asterion_procession_checkpoint_invalid"]}
	if zone == Procession.ZONE and (collider_arrival_id(state) != Procession.ARRIVAL_ID or not procession["accepted"] or not Procession.precinct_step_allowed(procession, position)):
		return {"ok": false, "errors": ["asterion_precinct_gate_closed"]}
	state["asterion_procession"] = procession
	if not _restore_veilcourt_petition(state, position, save.get("veilcourt_petition", Petition.INITIAL_PROGRESS)):
		return {"ok": false, "errors": ["veilcourt_petition_checkpoint_invalid"]}
	if signal_stage == ActTwoSignal.REPORTED:
		_update_progression(state)
	if review["started"] and not ekur_act_iii_ready(state):
		return {"ok": false, "errors": ["convergence_review_checkpoint_invalid"]}
	var calibration := Calibration.read_progress(save.get("collider_calibration", Calibration.INITIAL_PROGRESS))
	if calibration.is_empty() or (calibration["stage"] != Calibration.UNSTARTED and not collider_calibration_ready(state)):
		return {"ok": false, "errors": ["collider_calibration_checkpoint_invalid"]}
	if calibration["stage"] == Calibration.TUNING:
		if not at_far_anchor:
			return {"ok": false, "errors": ["collider_calibration_checkpoint_invalid"]}
	elif Anchorhouse.testing_far_anchor(anchorhouse) != at_far_anchor:
		return {"ok": false, "errors": ["meridian_anchorhouse_checkpoint_invalid"]}
	state["collider_calibration"] = calibration
	if calibration["stage"] == Calibration.CALIBRATED:
		_update_progression(state)
	if not _restore_stonebriar_waybill(state, save.get("stonebriar_waybill", Waybill.INITIAL_PROGRESS)):
		return {"ok": false, "errors": ["stonebriar_waybill_checkpoint_invalid"]}
	if not _restore_aurelion(state, position, save.get("aurelion_beacon", Aurelion.UNSTARTED)):
		return {"ok": false, "errors": ["aurelion_checkpoint_invalid"]}
	if not _restore_varrak(state, position, save.get("varrak_furnace_watch", Varrak.INITIAL_PROGRESS)):
		return {"ok": false, "errors": ["varrak_checkpoint_invalid"]}
	if not _restore_calitha(state, position, save.get("calitha_quiet_signal", Calitha.INITIAL_PROGRESS)):
		return {"ok": false, "errors": ["calitha_checkpoint_invalid"]}
	if not _restore_astral_court(state, position, save.get("astral_reflection_court", Court.INITIAL_PROGRESS)):
		return {"ok": false, "errors": ["astral_court_checkpoint_invalid"]}
	var homeward := Accord.read_progress(save.get("homeward_accord", Accord.INITIAL_PROGRESS))
	if homeward.is_empty() or (homeward["stage"] != Accord.UNSTARTED and not homeward_accord_ready(state)):
		return {"ok": false, "errors": ["homeward_accord_checkpoint_invalid"]}
	state["homeward_accord"] = homeward
	if homeward["stage"] == Accord.FILED:
		_update_progression(state)
	var first_dispatch: Variant = save.get("first_dispatch", Dispatch.UNSTARTED)
	if first_dispatch not in Dispatch.STAGES or (first_dispatch != Dispatch.UNSTARTED and not first_dispatch_ready(state)):
		return {"ok": false, "errors": ["first_dispatch_checkpoint_invalid"]}
	var dispatch_arrival := Dispatch.active_arrival(first_dispatch)
	if not dispatch_arrival.is_empty() and (zone != Expedition.ZONE or collider_arrival_id(state) != dispatch_arrival):
		return {"ok": false, "errors": ["first_dispatch_checkpoint_invalid"]}
	state["first_dispatch"] = first_dispatch
	if first_dispatch == Dispatch.FILED:
		_update_progression(state)
	if not _restore_echo_dispatch(state, save.get("echo_dispatch", Dispatch.UNSTARTED)):
		return {"ok": false, "errors": ["echo_dispatch_checkpoint_invalid"]}
	if not _restore_accord_circuit(state, save.get("accord_circuit", Circuit.INITIAL_PROGRESS)):
		return {"ok": false, "errors": ["accord_circuit_checkpoint_invalid"]}
	if not _restore_calitha_relief(state, save.get("calitha_relief", Relief.AT_DEPOT)):
		return {"ok": false, "errors": ["calitha_relief_checkpoint_invalid"]}
	if not _restore_calitha_spare_array(state, position, save.get("calitha_spare_array", SpareArray.INITIAL_PROGRESS)):
		return {"ok": false, "errors": ["calitha_spare_array_checkpoint_invalid"]}
	if not _restore_calitha_therapy_wards(state, position, save.get("calitha_therapy_wards", Therapy.INITIAL_PROGRESS)):
		return {"ok": false, "errors": ["calitha_therapy_wards_checkpoint_invalid"]}
	if not _equipment_owned(state, equipped):
		return {"ok": false, "errors": ["campaign_loadout_invalid"]}
	state.erase("_rest_seen")
	if not _valid_secure_storage(state):
		return {"ok": false, "errors": ["campaign_storage_checkpoint_invalid"]}
	for member in ArchiveEncounter.PARTY:
		if level_points_available(state, member) < 0:
			return {"ok": false, "errors": ["campaign_level_allocations_invalid"]}
	return state

func _restore_aurelion(state: Dictionary, position: Vector2i, stage: Variant) -> bool:
	if stage not in Aurelion.STAGES:
		return false
	var expedition: Dictionary = state["collider_expedition"]
	var visit: String = expedition["visits"].get(Aurelion.ARRIVAL_ID, "")
	if (collider_arrival_id(state) == Aurelion.ARRIVAL_ID or not visit.is_empty()) and not ekur_act_iv_ready(state):
		return false
	if stage != Aurelion.UNSTARTED and visit.is_empty():
		return false
	var visiting := at_aurelion_gate(state)
	var surveyed: bool = visiting and expedition["surveyed"]
	if (surveyed or visit == Expedition.VERIFIED) and not Aurelion.beacon_lit(stage):
		return false
	if stage == Aurelion.FILED and visit != Expedition.VERIFIED:
		return false
	if visiting and not Aurelion.step_allowed(stage, position):
		return false
	state["aurelion_beacon"] = stage
	if stage == Aurelion.FILED:
		_update_progression(state)
	return true

func _restore_varrak(state: Dictionary, position: Vector2i, value: Variant) -> bool:
	var progress := Varrak.read_progress(value)
	if progress.is_empty():
		return false
	var stage: String = progress["stage"]
	var expedition: Dictionary = state["collider_expedition"]
	var visit: String = expedition["visits"].get(Varrak.ARRIVAL_ID, "")
	if (collider_arrival_id(state) == Varrak.ARRIVAL_ID or not visit.is_empty()) and not ekur_act_iv_ready(state):
		return false
	if stage != Varrak.UNSTARTED and visit.is_empty():
		return false
	var visiting := at_varrak_crucible(state)
	if not Varrak.position_allowed(progress, position, visiting):
		return false
	if (visit == Expedition.VERIFIED or (visiting and expedition["surveyed"])) and not Varrak.stabilized(stage):
		return false
	if stage == Varrak.FILED and visit != Expedition.VERIFIED:
		return false
	state["varrak_furnace_watch"] = progress
	if stage == Varrak.FILED:
		_update_progression(state)
	return true

func _restore_calitha(state: Dictionary, position: Vector2i, value: Variant) -> bool:
	var progress := Calitha.read_progress(value)
	if progress.is_empty():
		return false
	var stage: String = progress["stage"]
	var expedition: Dictionary = state["collider_expedition"]
	var visit: String = expedition["visits"].get(Calitha.ARRIVAL_ID, "")
	if (collider_arrival_id(state) == Calitha.ARRIVAL_ID or not visit.is_empty()) and not ekur_act_iv_ready(state):
		return false
	if stage != Calitha.UNSTARTED and visit.is_empty():
		return false
	var visiting := at_calitha_station(state)
	if visiting and not Calitha.step_allowed(progress, position):
		return false
	if (visit == Expedition.VERIFIED or (visiting and expedition["surveyed"])) and not Calitha.aligned(stage):
		return false
	if stage == Calitha.FILED and visit != Expedition.VERIFIED:
		return false
	state["calitha_quiet_signal"] = progress
	if stage == Calitha.FILED:
		_update_progression(state)
	return true

func _restore_astral_court(state: Dictionary, position: Vector2i, value: Variant) -> bool:
	var progress := Court.read_progress(value)
	if progress.is_empty():
		return false
	var stage: String = progress["stage"]
	var visiting: bool = state["zone"] == Court.ZONE
	if stage != Court.UNSTARTED and not astral_route_ready(state):
		return false
	var veilcourt_trip: bool = state["collider_expedition"]["active"] and collider_arrival_id(state) == Petition.ARRIVAL_ID
	if visiting:
		if not veilcourt_trip or stage == Court.UNSTARTED or not Court.step_allowed(progress, position):
			return false
	elif progress["layer"] != Court.WAKING:
		return false
	if stage == Court.MATCHED and not veilcourt_trip:
		return false
	state["astral_reflection_court"] = progress
	if stage == Court.FILED:
		_update_progression(state)
	return true

func _restore_echo_dispatch(state: Dictionary, stage: Variant) -> bool:
	if stage not in Dispatch.STAGES or (stage != Dispatch.UNSTARTED and not echo_dispatch_ready(state)):
		return false
	var arrival := EchoDispatch.active_arrival(stage)
	if not arrival.is_empty():
		var zone: String = state["zone"]
		var astral_subarea: bool = stage == Dispatch.FIRST_LEG and zone in [Court.ZONE, Petition.ZONE]
		if (zone != Expedition.ZONE and not astral_subarea) or collider_arrival_id(state) != arrival:
			return false
	state["echo_dispatch"] = stage
	if stage == Dispatch.FILED:
		_update_progression(state)
	return true

func _restore_accord_circuit(state: Dictionary, value: Variant) -> bool:
	var progress := Circuit.read_progress(value)
	if progress.is_empty() or (progress["stage"] != Circuit.UNSTARTED and not accord_circuit_ready(state)):
		return false
	if progress["stage"] == Circuit.UNDERWAY:
		var zone: String = state["zone"]
		var astral_subarea: bool = Circuit.uses_court_reading(progress) and zone in [Court.ZONE, Petition.ZONE]
		if (zone != Expedition.ZONE and not astral_subarea) or collider_arrival_id(state) != Circuit.ARRIVALS[progress["leg"]]:
			return false
	state["accord_circuit"] = progress
	if progress["stage"] == Circuit.FILED:
		_update_progression(state)
	return true

func _restore_calitha_relief(state: Dictionary, value: Variant) -> bool:
	if not value is String:
		return false
	if value == Relief.AT_DEPOT:
		return true
	if not calitha_relief_ready(state):
		return false
	if value == Relief.DELIVERED:
		state["calitha_relief"] = value
		_update_progression(state)
		return true
	if not Relief.carrying(value) or not state["collider_expedition"]["active"] or collider_arrival_id(state) != value:
		return false
	if state["zone"] not in [Expedition.ZONE, Petition.ZONE, Court.ZONE]:
		return false
	state["calitha_relief"] = value
	return true

func _restore_calitha_spare_array(state: Dictionary, position: Vector2i, value: Variant) -> bool:
	var progress := SpareArray.read_progress(value)
	if progress.is_empty() or (progress["briefed"] and state["calitha_relief"] != Relief.DELIVERED):
		return false
	state["calitha_spare_array"] = progress
	var visiting := at_calitha_station(state)
	if visiting and not calitha_shortcut_step_allowed(state, position):
		return false
	var record: Dictionary = progress["guard"]
	if record.is_empty():
		return true
	var encounter := _restore_encounter(state, record, ArchiveEncounter.CALITHA_ARRAY_GUARD_ID, visiting and position == SpareArray.DECK)
	if encounter == null:
		return false
	_set_encounter(state, encounter, visiting)
	if SpareArray.certified(progress):
		_update_progression(state)
	return true

func _restore_calitha_therapy_wards(state: Dictionary, position: Vector2i, value: Variant) -> bool:
	var progress := Therapy.read_progress(value)
	if progress.is_empty():
		return false
	var certified := SpareArray.certified(state["calitha_spare_array"])
	if progress != Therapy.INITIAL_PROGRESS and not certified:
		return false
	if state["zone"] == Therapy.ZONE:
		if not certified or collider_arrival_id(state) != Calitha.ARRIVAL_ID or not Therapy.step_allowed(progress, position):
			return false
	state["calitha_therapy_wards"] = progress
	if progress["commissioned"]:
		_update_progression(state)
	return true

func _restore_veilcourt_petition(state: Dictionary, position: Vector2i, value: Variant) -> bool:
	var progress := Petition.read_progress(value)
	if progress.is_empty():
		return false
	var stage: String = progress["stage"]
	var visiting: bool = state["zone"] == Petition.ZONE
	if stage != Petition.UNSTARTED and not _collider_quest_access(state, Petition.ARRIVAL_ID):
		return false
	if visiting and (stage == Petition.UNSTARTED or collider_arrival_id(state) != Petition.ARRIVAL_ID):
		return false
	if Petition.escorting(stage):
		var witness := _cell(progress["witness_cell"])
		var far := stage == Petition.ESCORTING_FAR
		if not visiting or not _is_walkable(witness, Petition.MAP) or Petition.on_far_bank(position) != far or Petition.on_far_bank(witness) != far:
			return false
		var distance := (position - witness).abs()
		var meeting_point := Petition.WITNESS_ALCOVE if far else Petition.NEAR_ARCH
		if distance.x + distance.y != 1 and (position != meeting_point or witness != meeting_point):
			return false
		progress["witness_cell"] = {"x": witness.x, "y": witness.y}
	state["veilcourt_petition"] = progress
	return true

func _restore_stonebriar_waybill(state: Dictionary, value: Variant) -> bool:
	var progress := Waybill.read_progress(value)
	if progress.is_empty() or (progress["accepted"] and not _collider_quest_access(state, Waybill.ARRIVAL_ID)):
		return false
	state["stonebriar_waybill"] = progress
	var record: Dictionary = progress["toll_raider"]
	if not record.is_empty():
		var visiting := at_stonebriar_expedition(state)
		var at_breach := visiting and _at_zone_cell(state, Expedition.ZONE, Waybill.ROADBLOCK)
		var encounter := _restore_encounter(state, record, ArchiveEncounter.STONEBRIAR_TOLL_RAIDER_ID, at_breach)
		if encounter == null or record["returned"]:
			return false
		_set_encounter(state, encounter, visiting)
	return not progress["waybill_found"] or encounter_status(state, ArchiveEncounter.STONEBRIAR_TOLL_RAIDER_ID) == "won"

func _restore_fractured_causeway(state: Dictionary, position: Vector2i, value: Variant) -> bool:
	var progress := Causeway.read_progress(value)
	var visiting: bool = state["zone"] == Causeway.ZONE
	if progress.is_empty() or ((visiting or progress != Causeway.INITIAL_PROGRESS) and state["riftwatch_outpost"]["stage"] != Riftwatch.FILED):
		return false
	state["fractured_causeway"] = progress
	var record: Dictionary = progress["echo"]
	if not record.is_empty():
		var encounter := _restore_encounter(state, record, ArchiveEncounter.CAUSEWAY_ECHO_ID, visiting and position == Causeway.BREAK_CELL)
		if encounter == null or record["returned"]:
			return false
		_set_encounter(state, encounter, visiting)
	return not progress["imprint_copied"] or encounter_status(state, ArchiveEncounter.CAUSEWAY_ECHO_ID) == "won"

func _restore_riftwatch_outpost(state: Dictionary, position: Vector2i, value: Variant) -> bool:
	var outpost := Riftwatch.read_progress(value)
	if outpost.is_empty():
		return false
	var visiting: bool = state["zone"] == Riftwatch.ZONE
	if (visiting or outpost != Riftwatch.INITIAL_PROGRESS) and state["north_meridian_relay"]["stage"] != NorthRelay.FILED:
		return false
	if visiting and position.x >= Riftwatch.FAR_PAD.x and not Riftwatch.has_crossed(outpost["stage"]):
		return false
	if outpost["recoiled"] and (not visiting or position != Riftwatch.FAR_PAD):
		return false
	state["riftwatch_outpost"] = outpost
	return true

func _restore_north_meridian_relay(state: Dictionary, position: Vector2i, value: Variant) -> bool:
	var relay := NorthRelay.read_progress(value)
	if relay.is_empty():
		return false
	var visiting: bool = state["zone"] == NorthRelay.ZONE
	if (visiting or relay != NorthRelay.INITIAL_PROGRESS) and not state["meridian_vault"]["filed"]:
		return false
	if visiting and not NorthRelay.step_allowed(relay["stage"], position):
		return false
	if relay["stage"] == NorthRelay.ESCORTING:
		var crew := _cell(relay["crew_cell"])
		var distance := (position - crew).abs()
		var starting_escort := position == NorthRelay.SHELTER and crew == position
		if not visiting or not _is_walkable(crew, NorthRelay.MAP) or (not starting_escort and distance.x + distance.y != 1):
			return false
		relay["crew_cell"] = {"x": crew.x, "y": crew.y}
	state["north_meridian_relay"] = relay
	return true

func _restore_meridian_vault(state: Dictionary, position: Vector2i, value: Variant) -> bool:
	var progress := MeridianVault.read_progress(value)
	var visiting: bool = state["zone"] == MeridianVault.ZONE
	if progress.is_empty() or ((visiting or progress != MeridianVault.INITIAL_PROGRESS) and not state["iltara_observatory"]["filed"]):
		return false
	state["meridian_vault"] = progress
	var record: Dictionary = progress["sealkeeper"]
	if not record.is_empty():
		var encounter := _restore_encounter(state, record, ArchiveEncounter.MERIDIAN_SEALKEEPER_ID, visiting and position == MeridianVault.SEAL_DOOR)
		if encounter == null or record["returned"]:
			return false
		_set_encounter(state, encounter, visiting)
	return not progress["dispatch_read"] or encounter_status(state, ArchiveEncounter.MERIDIAN_SEALKEEPER_ID) == "won"

func _restore_breakwater(state: Dictionary, position: Vector2i, value: Variant) -> bool:
	var progress := Breakwater.read_progress(value)
	var visiting: bool = state["zone"] == Breakwater.ZONE
	if progress.is_empty() or ((visiting or progress != Breakwater.INITIAL_PROGRESS) and state["act_two_signal"] != ActTwoSignal.REPORTED):
		return false
	state["breakwater"] = progress
	var record: Dictionary = progress["sentry"]
	if not record.is_empty():
		var encounter := _restore_encounter(state, record, ArchiveEncounter.BREAKWATER_ID, visiting and position == Breakwater.SENTRY_CELL)
		if encounter == null or record["returned"]:
			return false
		_set_encounter(state, encounter, visiting)
	return not progress["relay_sampled"] or encounter_status(state, ArchiveEncounter.BREAKWATER_ID) == "won"

func _restore_sink(state: Dictionary, position: Vector2i, value: Variant) -> bool:
	var progress := Sink.read_progress(value)
	var visiting: bool = state["zone"] == Sink.ZONE
	if progress.is_empty() or ((visiting or progress != Sink.INITIAL_PROGRESS) and not state["cedar_spine"]["reported"]):
		return false
	state["sink"] = progress
	var record: Dictionary = progress["ash_bound_house"]
	if not record.is_empty():
		var encounter := _restore_encounter(state, record, ArchiveEncounter.ASH_BOUND_ID, visiting and position == Sink.WARD)
		if encounter == null or record["returned"]:
			return false
		if progress["register_copied"] and encounter.snapshot()["status"] != "won":
			return false
		_set_encounter(state, encounter, visiting)
	return not visiting or sink_step_allowed(state, position)

func _restore_cedar_wilderness(state: Dictionary, position: Vector2i, value: Variant) -> bool:
	var progress := Wilderness.read_progress(value)
	if progress.is_empty() or (progress != Wilderness.INITIAL_PROGRESS and not state["cedar_spine"]["reported"]):
		return false
	state["cedar_wilderness"] = progress
	var bucket := Wilderness.bucket(progress["travel_ticks"])
	for id in progress["encounters"]:
		var record: Dictionary = progress["encounters"][id]
		var at_anchor: bool = state["zone"] == CedarSpine.ZONE and position == Wilderness.ANCHORS[id]["cell"]
		var encounter := _restore_encounter(state, record, id, at_anchor)
		if encounter == null or record["returned"]:
			return false
		if encounter.snapshot()["status"] == "active" and record["spawn_bucket"] != bucket:
			return false
		_set_encounter(state, encounter, at_anchor)
	return true

func _restore_cedar_spine(state: Dictionary, position: Vector2i, value: Variant) -> bool:
	var progress := CedarSpine.read_progress(value)
	var visiting: bool = state["zone"] == CedarSpine.ZONE
	if progress.is_empty() or ((visiting or progress != CedarSpine.INITIAL_PROGRESS) and not state["dry_quays"]["manifest_reported"]):
		return false
	state["cedar_spine"] = progress
	var record: Dictionary = progress["marauder"]
	if not record.is_empty():
		var encounter := _restore_encounter(state, record, ArchiveEncounter.MARAUDER_ID, visiting and position == CedarSpine.CAMP)
		if encounter == null or record["returned"]:
			return false
		if progress["houses_found"] and encounter.snapshot()["status"] != "won":
			return false
		_set_encounter(state, encounter)
	return not visiting or cedar_spine_step_allowed(state, position)

func _restore_dry_quays(state: Dictionary, position: Vector2i, value: Variant) -> bool:
	var progress := DryQuays.read_progress(value)
	var visiting: bool = state["zone"] == DryQuays.ZONE
	if progress.is_empty() or ((visiting or progress != DryQuays.INITIAL_PROGRESS) and state["canal_dispatch"] != CanalDispatch.DELIVERED):
		return false
	state["dry_quays"] = progress
	var record: Dictionary = progress["pressure_cell"]
	if not record.is_empty():
		var encounter := _restore_encounter(state, record, ArchiveEncounter.QUAY_ID, visiting and position == DryQuays.MUSTER_GATE)
		if encounter == null or record["returned"]:
			return false
		if progress["manifest_copied"] and encounter.snapshot()["status"] != "won":
			return false
		_set_encounter(state, encounter)
	return not visiting or dry_quays_step_allowed(state, position)

func _restore_counterseal(state: Dictionary, position: Vector2i, value: Variant) -> bool:
	var progress := Counterseal.read_progress(value)
	var visiting: bool = state["zone"] == Counterseal.ZONE
	if progress.is_empty() or ((visiting or progress != Counterseal.INITIAL_PROGRESS) and not state["water_writ"]["filed"]):
		return false
	state["counterseal"] = progress
	var record: Dictionary = progress["bailiff"]
	if not record.is_empty():
		var encounter := _restore_encounter(state, record, ArchiveEncounter.SEAL_BAILIFF_ID, visiting and position == Counterseal.BAILIFF_POST)
		if encounter == null or (record["returned"] and not progress["impression"]):
			return false
		if progress["impression"] and encounter.snapshot()["status"] != "won":
			return false
		_set_encounter(state, encounter)
	return not visiting or counterseal_step_allowed(state, position)

static func _valid_rest_receipt(value: Variant) -> bool:
	return (value is int or value is float) and is_finite(float(value)) and value >= 0 and value <= Shop.MAX_RESTS and int(value) == value

static func _valid_rest(value: Variant) -> bool:
	return value is Dictionary and value.size() == 2 and _valid_rest_receipt(value.get("used")) and value.get("pending") is bool and (not value["pending"] or int(value["used"]) < Shop.MAX_RESTS)

static func _valid_secure_storage(state: Dictionary) -> bool:
	var contents: Dictionary = state["secure_storage"]
	if contents.is_empty():
		return true
	if not _warden_permit_earned(state):
		return false
	var owned_gear := owned_equipment(state)
	var materials := _owned_material_counts(state)
	for item in contents:
		if Equipment.ITEMS.has(item):
			if item not in owned_gear or state["equipment"].has(item):
				return false
		elif contents[item] > materials[item]:
			return false
	return true

static func _valid_training(value: Variant) -> bool:
	if not value is Dictionary or value.size() > ArchiveEncounter.PARTY.size():
		return false
	for member in value:
		if member not in ArchiveEncounter.PARTY or not value[member] is bool or not value[member]:
			return false
	return true

static func _valid_shop_balances(state: Dictionary) -> bool:
	var trades: Dictionary = state["shop_trades"]
	if trades != Shop.INITIAL_TRADES and not _warden_permit_earned(state):
		return false
	if credit_balance(state) < 0:
		return false
	var materials := _owned_material_counts(state)
	for item in Shop.OFFERS:
		if materials[item] < 0 or Shop.stock(trades, item) < 0:
			return false
	return true

func _restore_summit(state: Dictionary, summit: Variant) -> bool:
	if not summit is Dictionary or not summit.get("custodian") is Dictionary:
		return false
	var retreats: Variant = summit.get("retreats")
	if not (retreats is int or retreats is float) or retreats < 0 or retreats > SummitRoute.MAX_RETREATS or int(retreats) != retreats:
		return false
	var record: Dictionary = summit["custodian"]
	if not record.is_empty():
		if not state["summit_route"]["summit_reached"]:
			return false
		var at_gantry := _at_zone_cell(state, SummitRoute.ZONE, SummitRoute.CUSTODIAN_CELL)
		var encounter := _restore_encounter(state, record, ArchiveEncounter.CUSTODIAN_ID, at_gantry)
		if encounter == null or record["returned"]:
			return false
		_set_encounter(state, encounter)
	var custodian := encounter_status(state, ArchiveEncounter.CUSTODIAN_ID)
	if (record.is_empty() and retreats != 0) or (custodian in ["defeated", "withdrawn"] and retreats == 0):
		return false
	var engine := SummitRoute.restore_engine(summit.get("engine", SummitRoute.INITIAL_ENGINE_STATE), custodian == "won")
	if engine.is_empty():
		return false
	state["summit"] = {"custodian": record, "retreats": int(retreats), "engine": engine}
	_update_progression(state)
	return true

func _restore_canal(state: Dictionary, canal: Variant) -> bool:
	if not canal is Dictionary or not canal.get("audited") is bool or not canal.get("clearance") is bool or not canal.get("ambush") is Dictionary:
		return false
	var failed: Variant = canal.get("failed_crossings")
	if not (failed is int or failed is float) or failed < 0 or failed > MAX_FAILED_CROSSINGS or int(failed) != failed:
		return false
	var record: Dictionary = canal["ambush"]
	if not canal["audited"]:
		return not canal["clearance"] and failed == 0 and record.is_empty()
	if not state["warden"]["trial"].get("returned", false):
		return false
	if record.is_empty() and (not canal["clearance"] or failed != 0):
		return false
	state["canal"] = {
		"audited": true,
		"clearance": canal["clearance"],
		"failed_crossings": int(failed),
		"ambush": record
	}
	if record.is_empty():
		_update_progression(state)
		return true
	var at_bridge: bool = state["zone"] == CANAL_ZONE and _cell(state["travel"]["cell"]) == BRIDGE_CELL
	var encounter := _restore_encounter(state, record, ArchiveEncounter.AMBUSH_ID, at_bridge)
	if encounter == null or record["returned"]:
		return false
	var status: String = encounter.snapshot()["status"]
	if status in ["active", "won"]:
		if not canal["clearance"]:
			return false
	elif failed == 0:
		return false
	_set_encounter(state, encounter)
	return true

func _restore_warden(state: Dictionary, quest: Variant) -> bool:
	if not quest is Dictionary or not quest.get("briefed") is bool or not quest.get("trial") is Dictionary:
		return false
	var trial: Dictionary = quest["trial"]
	if not quest["briefed"]:
		return trial.is_empty()
	if not state["conflict"].get("returned", false):
		return false
	state["warden"] = quest
	if not trial.is_empty():
		var encounter := _restore_encounter(state, trial, ArchiveEncounter.TRIAL_ID, _at_origin_cell(state, TRIAL_CELL))
		if encounter == null:
			return false
		_set_encounter(state, encounter)
	return true

func _restore_encounter(state: Dictionary, record: Dictionary, expected_id: String, at_battle_cell: bool) -> ArchiveEncounter:
	if record.get("id") != expected_id or not record.get("returned") is bool:
		return null
	var version: Variant = record.get("rules_version")
	if not (version is int or version is float) or not is_finite(float(version)) or int(version) != version:
		return null
	var has_classes: bool = (
		version == ArchiveEncounter.CLASS_ABILITY_RULES_VERSION
		or version == ArchiveEncounter.ENGINEER_REROUTE_RULES_VERSION
		or version == ArchiveEncounter.SCOUT_MARK_RULES_VERSION
		or version == ArchiveEncounter.GUARD_INTERCEPT_RULES_VERSION
		or version == ArchiveEncounter.WARRIOR_GUARD_RULES_VERSION
		or version == ArchiveEncounter.MEDIC_REVIVE_RULES_VERSION
		or version == ArchiveEncounter.COMMANDER_RALLY_RULES_VERSION
		or version == ArchiveEncounter.WITCH_RITUAL_RULES_VERSION
		or version == ArchiveEncounter.PSYCHIC_GUARD_RULES_VERSION
		or version == ArchiveEncounter.TRAINING_RULES_VERSION
		or version == ArchiveEncounter.REST_RULES_VERSION
		or version == ArchiveEncounter.CANONICAL_SPECIES_HAZARD_RULES_VERSION
		or version == ArchiveEncounter.RULES_VERSION
	)
	if has_classes and record.get("party_classes") != _party_classes(state, int(version)):
		return null
	var hazard := _encounter_hazard(expected_id, version)
	var hazard_field: String = hazard.get("field", "")
	if not hazard.is_empty() and record.get(hazard_field) != _species_hazard_resistance(state, hazard["tag"], int(version)):
		return null
	for rule: Dictionary in ENCOUNTER_HAZARDS.values():
		if rule["field"] != hazard_field and record.has(rule["field"]):
			return null
	var has_equipment: bool = (
		version == ArchiveEncounter.EQUIPMENT_RULES_VERSION
		or version == ArchiveEncounter.SPECIAL_RULES_VERSION
		or version == ArchiveEncounter.ACCURACY_RULES_VERSION
		or version == ArchiveEncounter.ACTION_CAPACITY_RULES_VERSION
		or version == ArchiveEncounter.SPECIES_HAZARD_RULES_VERSION
		or version == ArchiveEncounter.RADIANT_OVERLOAD_RULES_VERSION
		or version == ArchiveEncounter.FEAR_PRESSURE_RULES_VERSION
		or version == ArchiveEncounter.CLASS_ABILITY_RULES_VERSION
		or version == ArchiveEncounter.ENGINEER_REROUTE_RULES_VERSION
		or version == ArchiveEncounter.SCOUT_MARK_RULES_VERSION
		or version == ArchiveEncounter.GUARD_INTERCEPT_RULES_VERSION
		or version == ArchiveEncounter.WARRIOR_GUARD_RULES_VERSION
		or version == ArchiveEncounter.MEDIC_REVIVE_RULES_VERSION
		or version == ArchiveEncounter.COMMANDER_RALLY_RULES_VERSION
		or version == ArchiveEncounter.WITCH_RITUAL_RULES_VERSION
		or version == ArchiveEncounter.PSYCHIC_GUARD_RULES_VERSION
		or version == ArchiveEncounter.TRAINING_RULES_VERSION
		or version == ArchiveEncounter.REST_RULES_VERSION
		or version == ArchiveEncounter.CANONICAL_SPECIES_HAZARD_RULES_VERSION
		or version == ArchiveEncounter.RULES_VERSION
	)
	var locked_equipment: Variant
	if has_equipment:
		if record.has("vest_wearer"):
			return null
		locked_equipment = record.get("equipment")
	else:
		if record.has("equipment"):
			return null
		locked_equipment = _legacy_equipment(record)
	if not _valid_equipment(state, locked_equipment) or not _equipment_owned(state, locked_equipment):
		return null
	var locked_allocations := EMPTY_LEVEL_ALLOCATIONS
	if version == ArchiveEncounter.LEVEL_RULES_VERSION or has_equipment:
		locked_allocations = _read_level_allocations(record.get("level_allocations"))
		if locked_allocations.is_empty():
			return null
	elif record.has("level_allocations"):
		return null
	# Later spending may extend an old build. Each saved fight replays its own snapshot.
	for member in ArchiveEncounter.PARTY:
		for stat in locked_allocations[member]:
			if locked_allocations[member][stat] > state["level_allocations"][member].get(stat, 0):
				return null
	var locked_training: Variant = record.get("training", {})
	if not _valid_training(locked_training):
		return null
	if version >= ArchiveEncounter.TRAINING_RULES_VERSION and not record.has("training"):
		return null
	if version < ArchiveEncounter.TRAINING_RULES_VERSION and not locked_training.is_empty():
		return null
	if expected_id in [ArchiveEncounter.ID, ArchiveEncounter.TRIAL_ID] and not locked_training.is_empty():
		return null
	for member in locked_training:
		if not state["training"].has(member):
			return null
	var rest_receipt: Variant = record.get("rest_receipt", 0)
	if not _valid_rest_receipt(rest_receipt):
		return null
	if version >= ArchiveEncounter.REST_RULES_VERSION and not record.has("rest_receipt"):
		return null
	if version < ArchiveEncounter.REST_RULES_VERSION and int(rest_receipt) != 0:
		return null
	if int(rest_receipt) > state["rest"]["used"] or (expected_id in [ArchiveEncounter.ID, ArchiveEncounter.TRIAL_ID] and int(rest_receipt) != 0):
		return null
	if int(rest_receipt) > 0 and state.has("_rest_seen"):
		if state["_rest_seen"].has(int(rest_receipt)):
			return null
		state["_rest_seen"][int(rest_receipt)] = true
	var encounter := _replay_conflict(record, locked_allocations, locked_equipment)
	if encounter == null:
		return null
	var status: String = encounter.snapshot()["status"]
	if status == "active":
		if state["rest"]["pending"] or (int(rest_receipt) > 0 and int(rest_receipt) != state["rest"]["used"]):
			return null
		if not at_battle_cell or locked_equipment != state["equipment"] or locked_allocations != state["level_allocations"]:
			return null
		if version >= ArchiveEncounter.TRAINING_RULES_VERSION and locked_training != state["training"]:
			return null
		if record.has("party_stats"):
			for member in ArchiveEncounter.PARTY:
				if state[member].has("starter_allocation") and StatModel.normalized(record["party_stats"][member]) != _starter_stats(state[member]):
					return null
	if record["returned"] and status != "won":
		return null
	return encounter

func _replay_conflict(conflict: Dictionary, level_allocations: Dictionary, equipped: Dictionary) -> ArchiveEncounter:
	var commands: Variant = conflict.get("commands")
	if not commands is Array or commands.size() > ArchiveEncounter.MAX_COMMANDS:
		return null
	var party_stats := {}
	var version: Variant = conflict.get("rules_version")
	var locked_training: Variant = conflict.get("training", {})
	if not _valid_training(locked_training) or not _valid_rest_receipt(conflict.get("rest_receipt", 0)):
		return null
	if (
		version == ArchiveEncounter.STARTER_RULES_VERSION
		or version == ArchiveEncounter.LEVEL_RULES_VERSION
		or version == ArchiveEncounter.EQUIPMENT_RULES_VERSION
		or version == ArchiveEncounter.SPECIAL_RULES_VERSION
		or version == ArchiveEncounter.ACCURACY_RULES_VERSION
		or version == ArchiveEncounter.ACTION_CAPACITY_RULES_VERSION
		or version == ArchiveEncounter.SPECIES_HAZARD_RULES_VERSION
		or version == ArchiveEncounter.RADIANT_OVERLOAD_RULES_VERSION
		or version == ArchiveEncounter.FEAR_PRESSURE_RULES_VERSION
		or version == ArchiveEncounter.CLASS_ABILITY_RULES_VERSION
		or version == ArchiveEncounter.ENGINEER_REROUTE_RULES_VERSION
		or version == ArchiveEncounter.SCOUT_MARK_RULES_VERSION
		or version == ArchiveEncounter.GUARD_INTERCEPT_RULES_VERSION
		or version == ArchiveEncounter.WARRIOR_GUARD_RULES_VERSION
		or version == ArchiveEncounter.MEDIC_REVIVE_RULES_VERSION
		or version == ArchiveEncounter.COMMANDER_RALLY_RULES_VERSION
		or version == ArchiveEncounter.WITCH_RITUAL_RULES_VERSION
		or version == ArchiveEncounter.PSYCHIC_GUARD_RULES_VERSION
		or version == ArchiveEncounter.TRAINING_RULES_VERSION
		or version == ArchiveEncounter.REST_RULES_VERSION
		or version == ArchiveEncounter.CANONICAL_SPECIES_HAZARD_RULES_VERSION
		or version == ArchiveEncounter.RULES_VERSION
	):
		party_stats = _restore_party_stats(conflict.get("party_stats"))
		if party_stats.is_empty():
			return null
		for member in ArchiveEncounter.PARTY:
			var stats := StatModel.apply_delta(party_stats[member], level_allocations[member])
			if version >= ArchiveEncounter.TRAINING_RULES_VERSION and locked_training.has(member):
				stats["defense"] += Shop.TRAINING_DEFENSE
			if version >= ArchiveEncounter.REST_RULES_VERSION and int(conflict.get("rest_receipt", 0)) > 0:
				stats["health"] += Shop.REST_HEALTH
			party_stats[member] = StatModel.apply_delta(stats, Equipment.stat_bonus(equipped, member))
	elif version == ArchiveEncounter.LEGACY_RULES_VERSION:
		if conflict["id"] != ArchiveEncounter.ID or conflict.has("party_stats"):
			return null
	else:
		return null
	var spawn_bucket := int(conflict["spawn_bucket"]) if Wilderness.ANCHORS.has(conflict["id"]) else -1
	var legacy_vest: String = equipped.get(Equipment.PRACTICE_VEST, "") if version == ArchiveEncounter.LEGACY_RULES_VERSION else ""
	var hazard := _encounter_hazard(conflict["id"], version)
	var hazard_resistance: Dictionary = conflict.get(hazard.get("field", ""), {}) if not hazard.is_empty() else {}
	var classes: Dictionary = conflict["party_classes"] if int(version) >= ArchiveEncounter.CLASS_ABILITY_RULES_VERSION else {}
	var encounter := ArchiveEncounter.new(conflict["id"], legacy_vest, party_stats, spawn_bucket, int(version), hazard_resistance, classes)
	for entry in commands:
		if not entry is Dictionary:
			return null
		var command: Dictionary = entry.duplicate()
		if command.has("to"):
			if not command["to"] is Dictionary or command["to"].size() != 2:
				return null
			var cell := _cell(command["to"])
			command["to"] = {"x": cell.x, "y": cell.y}
		if not encounter.apply(command):
			return null
	return encounter

static func _read_level_allocations(value: Variant) -> Dictionary:
	if not value is Dictionary or value.size() != ArchiveEncounter.PARTY.size():
		return {}
	var result := {}
	for member in ArchiveEncounter.PARTY:
		var allocation: Variant = value.get(member)
		if not allocation is Dictionary or not StatModel.allocate_points(STARTER_STATS, allocation, XpCurve.MAX_CAMPAIGN_LEVEL - 1)["valid"]:
			return {}
		var normalized := {}
		for stat in allocation:
			if not COMBAT_STATS.has(stat):
				return {}
			if int(allocation[stat]) > 0:
				normalized[stat] = int(allocation[stat])
		result[member] = normalized
	return result

func _restore_party_stats(value: Variant) -> Dictionary:
	if not value is Dictionary or value.size() != ArchiveEncounter.PARTY.size():
		return {}
	var result := {}
	for id in ArchiveEncounter.PARTY:
		var stats: Variant = value.get(id)
		if not stats is Dictionary or not StatModel.validate_stat_block(stats, true)["valid"]:
			return {}
		var normalized := StatModel.normalized(stats)
		var points := 0
		for key in STARTER_STATS:
			var delta: int = normalized[key] - STARTER_STATS[key]
			if delta < 0 or delta > STARTER_POINTS:
				return {}
			points += delta
		if points != STARTER_POINTS:
			return {}
		result[id] = normalized
	return result

func _set_encounter(state: Dictionary, encounter: ArchiveEncounter, select := true) -> void:
	var snapshot := encounter.snapshot()
	if select:
		state["encounter"] = snapshot
	state["encounter_statuses"][snapshot["id"]] = snapshot["status"]
	_update_progression(state)

func _update_progression(state: Dictionary) -> void:
	# Completed milestones derive the totals without applying awards twice.
	var award := ArchiveEncounter.XP_AWARD if encounter_status(state, ArchiveEncounter.ID) == "won" else 0
	if state["warden"]["trial"].get("returned", false):
		award += ArchiveEncounter.TRIAL_XP_AWARD
	if state["canal"]["audited"]:
		award += BRIDGE_AUDIT_XP
	if ambush_status(state) == "won":
		award += ArchiveEncounter.AMBUSH_XP_AWARD
	if encounter_status(state, ArchiveEncounter.CUSTODIAN_ID) == "won":
		award += ArchiveEncounter.CUSTODIAN_XP_AWARD
	if state["summit"]["engine"]["active"]:
		award += SummitRoute.ACTIVATION_XP
	if state["return_current"] == ReturnCurrent.FILED:
		award += ReturnCurrent.REPORT_XP
	if state["missing_lockkeeper"] == Lockkeeper.FILED:
		award += Lockkeeper.REPORT_XP
	if state["water_writ"]["filed"]:
		award += WaterWrit.REPORT_XP
	if Counterseal.filed(state["counterseal"]):
		award += Counterseal.REPORT_XP
	if state["canal_dispatch"] == CanalDispatch.DELIVERED:
		award += CanalDispatch.REPORT_XP
	if state["dry_quays"]["manifest_reported"]:
		award += DryQuays.REPORT_XP
	if state["cedar_spine"]["reported"]:
		award += CedarSpine.REPORT_XP
	if state["sink"]["register_filed"]:
		award += Sink.REPORT_XP
	if state["star_engine"]["stage"] == StarEngine.FILED:
		award += StarEngine.REPORT_XP
	if ekur_act_i_complete(state):
		# The completed local Act I route reaches the Act II threshold through story alone.
		award = maxi(award, XpCurve.xp_required_for_level(ActTwoSignal.REQUIRED_LEVEL))
	if state["act_two_signal"] == ActTwoSignal.REPORTED:
		award += ActTwoSignal.REPORT_XP
	if state["breakwater"]["reported"]:
		award += Breakwater.REPORT_XP
	if state["iltara_aqueduct"] == Aqueduct.FILED:
		award += Aqueduct.REPORT_XP
	if state["iltara_survey_station"]["filed"]:
		award += SurveyStation.REPORT_XP
	if state["iltara_observatory"]["filed"]:
		award += Observatory.REPORT_XP
	if state["meridian_vault"]["filed"]:
		award += MeridianVault.REPORT_XP
	if state["north_meridian_relay"]["stage"] == NorthRelay.FILED:
		award += NorthRelay.REPORT_XP
	if state["riftwatch_outpost"]["stage"] == Riftwatch.FILED:
		award += Riftwatch.REPORT_XP
	if state["fractured_causeway"]["filed"]:
		award += Causeway.REPORT_XP
	if state["meridian_anchorhouse"] == Anchorhouse.FILED:
		award += Anchorhouse.REPORT_XP
	if state["convergence_comparison"]["stage"] == Comparison.FILED:
		award += Comparison.REPORT_XP
	if state["stonebriar_waybill"]["reported"]:
		award += Waybill.REPORT_XP
	if state["asterion_procession"]["reported"]:
		award += Procession.REPORT_XP
	if state["veilcourt_petition"]["stage"] == Petition.FILED:
		award += Petition.REPORT_XP
	if state["collider_calibration"]["stage"] == Calibration.CALIBRATED:
		award += Calibration.REPORT_XP
	if state["aurelion_beacon"] == Aurelion.FILED:
		award += Aurelion.REPORT_XP
	if state["varrak_furnace_watch"]["stage"] == Varrak.FILED:
		award += Varrak.REPORT_XP
	if state["calitha_quiet_signal"]["stage"] == Calitha.FILED:
		award += Calitha.REPORT_XP
	if state["astral_reflection_court"]["stage"] == Court.FILED:
		award += Court.REPORT_XP
	if state["homeward_accord"]["stage"] == Accord.FILED:
		award += Accord.REPORT_XP
	if state["first_dispatch"] == Dispatch.FILED:
		award += Dispatch.REPORT_XP
	if state["echo_dispatch"] == Dispatch.FILED:
		award += EchoDispatch.REPORT_XP
	if state["accord_circuit"]["stage"] == Circuit.FILED:
		award += Circuit.REPORT_XP
	if state["calitha_relief"] == Relief.DELIVERED:
		award += Relief.REPORT_XP
	if SpareArray.certified(state["calitha_spare_array"]):
		award += SpareArray.REPORT_XP
	if state["calitha_therapy_wards"]["commissioned"]:
		award += Therapy.REPORT_XP
	state["progression"] = _progression(award)

func _progression(xp: int) -> Dictionary:
	var level := XpCurve.level_for_total_xp(xp)
	return {"xp_per_member": xp, "level": level, "next_level_xp": XpCurve.xp_required_for_level(level + 1)}

func _practice_vest_fits(character: Dictionary) -> bool:
	var class_spec := _catalog.get_class_spec(character["class_id"])
	var species_spec := _catalog.get_species_spec(character["species_id"])
	var physical := _catalog.get_species_spec(character["origin_selection"].get("physical_species_id", ""))
	var slot := EquipmentModel.SLOT_BODY
	return EquipmentModel.is_allowed_slot(slot, class_spec.get("equipment_slot_permissions", [])) and SpeciesModel.check_equipment_slot(species_spec, slot, physical)["allowed"]

static func _legacy_equipment(record: Dictionary) -> Variant:
	var wearer: Variant = record.get("vest_wearer", "")
	if not wearer is String:
		return null
	return {} if wearer.is_empty() else {Equipment.PRACTICE_VEST: wearer}

static func _set_equipment(state: Dictionary, equipped: Dictionary) -> void:
	state["equipment"] = equipped
	state["vest_wearer"] = equipped.get(Equipment.PRACTICE_VEST, "")

func _valid_equipment(state: Dictionary, equipped: Variant) -> bool:
	if not equipped is Dictionary or equipped.size() > Equipment.ITEMS.size():
		return false
	var occupied := {}
	for item in equipped:
		var member: Variant = equipped[item]
		if not member is String or not equipment_fits(state, item, member):
			return false
		var slot := "%s/%s" % [member, Equipment.ITEMS[item]["slot"]]
		if occupied.has(slot):
			return false
		occupied[slot] = true
	return true

static func _equipment_owned(state: Dictionary, equipped: Dictionary) -> bool:
	var owned := owned_equipment(state)
	for item in equipped:
		if item not in owned:
			return false
	return true

func _validate_campaign(hero: Dictionary, companion: Dictionary) -> Dictionary:
	var origin := resolve_hero(hero)
	if not origin.get("ok", false):
		return {"ok": false, "errors": origin.get("errors", [])}
	if not _character_is_valid(companion):
		return {"ok": false, "errors": ["companion_invalid"]}
	var companion_selection: Variant = companion.get("origin_selection", {})
	if not companion_selection is Dictionary:
		return {"ok": false, "errors": ["companion_invalid"]}
	if SpeciesModel.canonical_species_id(companion["species_id"]) == "starseed":
		var physical: Variant = companion_selection.get("physical_species_id", companion_selection.get("physicalSpeciesId"))
		if not physical is String:
			return {"ok": false, "errors": ["companion_physical_species_required"]}
		var physical_id := SpeciesModel.canonical_species_id(physical)
		if physical_id.is_empty() or physical_id == "starseed" or _catalog.get_species_spec(physical_id).is_empty():
			return {"ok": false, "errors": ["companion_physical_species_required"]}
	for character in [hero, companion]:
		if not character.has("starter_allocation"):
			continue
		var allocation: Variant = character["starter_allocation"]
		if not allocation is Dictionary:
			return {"ok": false, "errors": ["campaign_starter_allocation_invalid"]}
		var build := evaluate_starter_allocation(allocation)
		if not build["valid"] or build["points_remaining"] != 0:
			return {"ok": false, "errors": ["campaign_starter_allocation_invalid"]}
	var map: Dictionary = _maps.get(origin["resolved_starting_area_id"], {})
	var arrival := _cell(map.get("spawn_anchors", {}).get("arrival", {}))
	if not _is_walkable(arrival, map):
		return {"ok": false, "errors": ["campaign_arrival_unavailable"]}
	return {
		"ok": true,
		"hero": _save_character(hero),
		"companion": _save_character(companion),
		"origin": origin,
		"travel": {
			"cell": {"x": arrival.x, "y": arrival.y},
			"mentor_met": false,
			"safe_return_marked": false
		},
		"conflict": {},
		"encounter_statuses": {},
		"warden": {"briefed": false, "trial": {}},
		"canal": {"audited": false, "clearance": false, "failed_crossings": 0, "ambush": {}},
		"summit_route": SummitRoute.INITIAL_STATE.duplicate(),
		"summit": SummitRoute.INITIAL_ENCOUNTER_STATE.duplicate(true),
		"return_current": ReturnCurrent.UNREAD,
		"missing_lockkeeper": Lockkeeper.UNSTARTED,
		"water_writ": WaterWrit.INITIAL_PROGRESS.duplicate(),
		"counterseal": Counterseal.INITIAL_PROGRESS.duplicate(true),
		"canal_dispatch": CanalDispatch.UNISSUED,
		"dry_quays": DryQuays.INITIAL_PROGRESS.duplicate(true),
		"cedar_spine": CedarSpine.INITIAL_PROGRESS.duplicate(true),
		"cedar_wilderness": Wilderness.INITIAL_PROGRESS.duplicate(true),
		"sink": Sink.INITIAL_PROGRESS.duplicate(true),
		"dry_quays_nexus": Nexus.DORMANT,
		"iltara_register_filed": false,
		"iltara_vision": RiftVision.UNSEEN,
		"star_engine": StarEngine.INITIAL_PROGRESS.duplicate(),
		"convergence_return": ConvergenceTrial.UNBOUND,
		"archive_accord": ArchiveAccord.INITIAL_PROGRESS.duplicate(),
		"act_two_signal": ActTwoSignal.UNSTARTED,
		"breakwater": Breakwater.INITIAL_PROGRESS.duplicate(true),
		"iltara_aqueduct": Aqueduct.UNTRACED,
		"iltara_survey_station": SurveyStation.INITIAL_PROGRESS.duplicate(),
		"iltara_observatory": Observatory.INITIAL_PROGRESS.duplicate(),
		"meridian_vault": MeridianVault.INITIAL_PROGRESS.duplicate(true),
		"north_meridian_relay": NorthRelay.INITIAL_PROGRESS.duplicate(true),
		"riftwatch_outpost": Riftwatch.INITIAL_PROGRESS.duplicate(),
		"fractured_causeway": Causeway.INITIAL_PROGRESS.duplicate(true),
		"meridian_anchorhouse": Anchorhouse.UNBOUND,
		"convergence_comparison": Comparison.INITIAL_PROGRESS.duplicate(true),
		"convergence_review": Review.INITIAL_PROGRESS.duplicate(),
		"collider_expedition": Expedition.INITIAL_PROGRESS.duplicate(true),
		"collider_calibration": Calibration.INITIAL_PROGRESS.duplicate(true),
		"aurelion_beacon": Aurelion.UNSTARTED,
		"varrak_furnace_watch": Varrak.INITIAL_PROGRESS.duplicate(),
		"calitha_quiet_signal": Calitha.INITIAL_PROGRESS.duplicate(),
		"stonebriar_waybill": Waybill.INITIAL_PROGRESS.duplicate(true),
		"asterion_procession": Procession.INITIAL_PROGRESS.duplicate(),
		"veilcourt_petition": Petition.INITIAL_PROGRESS.duplicate(true),
		"astral_reflection_court": Court.INITIAL_PROGRESS.duplicate(true),
		"homeward_accord": Accord.INITIAL_PROGRESS.duplicate(true),
		"first_dispatch": Dispatch.UNSTARTED,
		"echo_dispatch": Dispatch.UNSTARTED,
		"accord_circuit": Circuit.INITIAL_PROGRESS.duplicate(),
		"calitha_relief": Relief.AT_DEPOT,
		"calitha_spare_array": SpareArray.INITIAL_PROGRESS.duplicate(true),
		"calitha_therapy_wards": Therapy.INITIAL_PROGRESS.duplicate(),
		"level_allocations": EMPTY_LEVEL_ALLOCATIONS.duplicate(true),
		"crafting": Crafting.INITIAL_PROGRESS.duplicate(),
		"shop_trades": Shop.INITIAL_TRADES.duplicate(true),
		"training": {},
		"rest": {"used": 0, "pending": false},
		"secure_storage": {},
		"zone": "origin",
		"encounter": {},
		"progression": _progression(0),
		"vest_wearer": "",
		"equipment": {},
		"authority_classification": "local_only",
		"official_rewards_allowed": false
	}

func _map(state: Dictionary) -> Dictionary:
	return _maps.get(state["origin"]["resolved_starting_area_id"], {})

func _travel_map(state: Dictionary) -> Dictionary:
	match state["zone"]:
		CANAL_ZONE:
			return CANAL_MAP
		SummitRoute.ZONE:
			return SummitRoute.MAP
		Lockkeeper.ZONE:
			return Lockkeeper.MAP
		WaterWrit.ZONE:
			return WaterWrit.MAP
		Counterseal.ZONE:
			return Counterseal.MAP
		CanalDispatch.ZONE:
			return CanalDispatch.MAP
		DryQuays.ZONE:
			return DryQuays.MAP
		CedarSpine.ZONE:
			return CedarSpine.MAP
		Sink.ZONE:
			return Sink.MAP
		Iltara.ZONE:
			return Iltara.MAP
		RiftVision.ZONE:
			return RiftVision.MAP
		StarEngine.ZONE:
			return StarEngine.MAP
		ConvergenceTrial.ZONE:
			return ConvergenceTrial.MAP
		Breakwater.ZONE:
			return Breakwater.MAP
		Aqueduct.ZONE:
			return Aqueduct.MAP
		SurveyStation.ZONE:
			return SurveyStation.MAP
		Observatory.ZONE:
			return Observatory.MAP
		MeridianVault.ZONE:
			return MeridianVault.MAP
		NorthRelay.ZONE:
			return NorthRelay.MAP
		Riftwatch.ZONE:
			return Riftwatch.MAP
		Causeway.ZONE:
			return Causeway.MAP
		Anchorhouse.ZONE:
			return Anchorhouse.MAP
		Expedition.ZONE:
			return collider_destination_map(state)
		Procession.ZONE:
			return Procession.MAP
		Petition.ZONE:
			return Petition.MAP
		Court.ZONE:
			return Court.MAP
		Therapy.ZONE:
			return Therapy.MAP
		_:
			return _map(state)

func _at_anchor(state: Dictionary, anchor: String) -> bool:
	return _at_origin_cell(state, _cell(_map(state).get("spawn_anchors", {}).get(anchor, {})))

func _at_origin_cell(state: Dictionary, cell: Vector2i) -> bool:
	return _at_zone_cell(state, "origin", cell)

func _at_zone_cell(state: Dictionary, zone: String, cell: Vector2i) -> bool:
	return state["zone"] == zone and _cell(state["travel"]["cell"]) == cell

func _set_cell(state: Dictionary, cell: Vector2i) -> void:
	state["travel"]["cell"] = {"x": cell.x, "y": cell.y}

func _cell(value: Dictionary) -> Vector2i:
	var x: Variant = value.get("x")
	var y: Variant = value.get("y")
	if not (x is float or x is int) or not (y is float or y is int):
		return Vector2i(-1, -1)
	if x < 0 or y < 0 or x > 1000 or y > 1000 or int(x) != x or int(y) != y:
		return Vector2i(-1, -1)
	return Vector2i(int(x), int(y))

func _is_walkable(cell: Vector2i, map: Dictionary) -> bool:
	var layout: Dictionary = map.get("map_layout", {})
	if cell.x < 0 or cell.y < 0 or cell.x >= int(layout.get("width", 0)) or cell.y >= int(layout.get("height", 0)):
		return false
	for blocked in layout.get("blocked_cells", []):
		if _cell(blocked) == cell:
			return false
	return true

func _character_is_valid(character: Dictionary) -> bool:
	var name_value: Variant = character.get("name")
	var species_id: Variant = character.get("species_id")
	var class_id: Variant = character.get("class_id")
	if not name_value is String or not species_id is String or not class_id is String:
		return false
	if name_value.length() > 32 or name_value.strip_edges().is_empty():
		return false
	if name_value.contains("\n") or name_value.contains("\r") or name_value.contains("\t"):
		return false
	return not _catalog.get_species_spec(species_id).is_empty() and not _catalog.get_class_spec(class_id).is_empty()

func _save_character(character: Dictionary) -> Dictionary:
	var selection: Dictionary = character.get("origin_selection", {})
	var origin_selection := {}
	for keys in [["physical_species_id", "physicalSpeciesId"], ["sub_origin_world_id", "subOriginWorldId"], ["lineage_branch", "lineageBranch"]]:
		var value: Variant = selection.get(keys[0], selection.get(keys[1]))
		if value is String or value is StringName:
			origin_selection[keys[0]] = String(value)
	var saved := {
		"name": character["name"].strip_edges(),
		"species_id": character["species_id"],
		"class_id": character["class_id"],
		"origin_selection": origin_selection
	}
	if character.has("starter_allocation"):
		var allocation := {}
		for stat in character["starter_allocation"]:
			var amount := int(character["starter_allocation"][stat])
			if amount > 0:
				allocation[stat] = amount
		saved["starter_allocation"] = allocation
	return saved
