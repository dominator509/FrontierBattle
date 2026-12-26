extends Control

const Campaign = preload("res://src/runtime/LocalCampaignOpening.gd")
const OriginView = preload("res://src/runtime/phase21_origin_production_view_20260606.gd")
const ProgressionView = preload("res://src/rpg/phase11_progression_view_20260527.gd")
const ArchiveEncounter = preload("res://src/combat/EkurArchiveEncounter.gd")
const CombatView = preload("res://src/combat/CampaignCombatView.gd")
const LevelUp = preload("res://src/runtime/CampaignLevelUp.gd")
const StarterBuild = preload("res://src/runtime/CampaignStarterBuild.gd")
const Equipment = preload("res://src/runtime/CampaignEquipment.gd")
const CraftingPanel = preload("res://src/runtime/CampaignCraftingPanel.gd")
const ShopPanel = preload("res://src/runtime/CampaignShopPanel.gd")
const StoragePanel = preload("res://src/runtime/CampaignStoragePanel.gd")
const SummitRoute = preload("res://src/runtime/EkurSummitRoute.gd")
const ReturnCurrent = preload("res://src/runtime/EkurReturnCurrent.gd")
const Lockkeeper = preload("res://src/runtime/EkurMissingLockkeeper.gd")
const WaterWrit = preload("res://src/runtime/EkurWaterWrit.gd")
const WaterWritPanel = preload("res://src/runtime/EkurWaterWritPanel.gd")
const Counterseal = preload("res://src/runtime/EkurCounterseal.gd")
const CanalDispatch = preload("res://src/runtime/EkurCanalDispatch.gd")
const DryQuays = preload("res://src/runtime/EkurDryQuays.gd")
const CedarSpine = preload("res://src/runtime/EkurCedarSpine.gd")
const Wilderness = preload("res://src/runtime/EkurCedarWilderness.gd")
const Sink = preload("res://src/runtime/EkurSink.gd")
const Nexus = preload("res://src/runtime/EkurDryQuaysNexus.gd")
const NexusPanel = preload("res://src/runtime/EkurDryQuaysNexusPanel.gd")
const Iltara = preload("res://src/runtime/IltaraHarborCourt.gd")
const RiftVision = preload("res://src/runtime/IltaraRiftVision.gd")
const RiftVisionPanel = preload("res://src/runtime/IltaraRiftVisionPanel.gd")
const StarEngine = preload("res://src/runtime/EkurStarEngineVault.gd")
const StarEnginePanel = preload("res://src/runtime/EkurStarEngineVaultPanel.gd")
const ConvergenceTrial = preload("res://src/runtime/EkurConvergenceTrial.gd")
const ConvergenceTrialPanel = preload("res://src/runtime/EkurConvergenceTrialPanel.gd")
const ArchiveAccord = preload("res://src/runtime/EkurArchiveAccord.gd")
const ArchiveAccordPanel = preload("res://src/runtime/EkurArchiveAccordPanel.gd")
const ActTwoSignal = preload("res://src/runtime/EkurActTwoSignal.gd")
const Breakwater = preload("res://src/runtime/IltaraBreakwater.gd")
const BreakwaterPanel = preload("res://src/runtime/IltaraBreakwaterPanel.gd")
const Aqueduct = preload("res://src/runtime/IltaraReturnAqueduct.gd")
const AqueductPanel = preload("res://src/runtime/IltaraReturnAqueductPanel.gd")
const SurveyStation = preload("res://src/runtime/IltaraSurveyStation.gd")
const SurveyStationPanel = preload("res://src/runtime/IltaraSurveyStationPanel.gd")
const Observatory = preload("res://src/runtime/IltaraUplandObservatory.gd")
const ObservatoryPanel = preload("res://src/runtime/IltaraUplandObservatoryPanel.gd")
const MeridianVault = preload("res://src/runtime/IltaraMeridianVault.gd")
const MeridianVaultPanel = preload("res://src/runtime/IltaraMeridianVaultPanel.gd")
const NorthRelay = preload("res://src/runtime/IltaraNorthMeridianRelay.gd")
const Riftwatch = preload("res://src/runtime/IltaraRiftwatchOutpost.gd")
const Causeway = preload("res://src/runtime/IltaraFracturedCauseway.gd")
const CausewayPanel = preload("res://src/runtime/IltaraFracturedCausewayPanel.gd")
const Anchorhouse = preload("res://src/runtime/IltaraMeridianAnchorhouse.gd")
const Comparison = preload("res://src/runtime/EkurConvergenceComparison.gd")
const ComparisonPanel = preload("res://src/runtime/EkurConvergenceComparisonPanel.gd")
const Review = preload("res://src/runtime/EkurConvergenceReview.gd")
const ReviewPanel = preload("res://src/runtime/EkurConvergenceReviewPanel.gd")
const Expedition = preload("res://src/runtime/CampaignColliderExpedition.gd")
const ExpeditionPanel = preload("res://src/runtime/CampaignColliderExpeditionPanel.gd")
const Calibration = preload("res://src/runtime/CampaignColliderCalibration.gd")
const CalibrationPanel = preload("res://src/runtime/CampaignColliderCalibrationPanel.gd")
const Aurelion = preload("res://src/runtime/AurelionReturningLight.gd")
const AurelionPanel = preload("res://src/runtime/AurelionReturningLightPanel.gd")
const Varrak = preload("res://src/runtime/VarrakFurnaceWatch.gd")
const VarrakPanel = preload("res://src/runtime/VarrakFurnaceWatchPanel.gd")
const Calitha = preload("res://src/runtime/CalithaQuietSignal.gd")
const CalithaPanel = preload("res://src/runtime/CalithaQuietSignalPanel.gd")
const Waybill = preload("res://src/runtime/StonebriarWaybill.gd")
const WaybillPanel = preload("res://src/runtime/StonebriarWaybillPanel.gd")
const Procession = preload("res://src/runtime/AsterionProcession.gd")
const ProcessionPanel = preload("res://src/runtime/AsterionProcessionPanel.gd")
const Petition = preload("res://src/runtime/VeilcourtPetition.gd")
const PetitionPanel = preload("res://src/runtime/VeilcourtPetitionPanel.gd")
const Court = preload("res://src/runtime/AstralReflectionCourt.gd")
const CourtPanel = preload("res://src/runtime/AstralReflectionCourtPanel.gd")
const Accord = preload("res://src/runtime/EkurHomewardAccord.gd")
const AccordPanel = preload("res://src/runtime/EkurHomewardAccordPanel.gd")
const Dispatch = preload("res://src/runtime/CalibratedFirstDispatch.gd")
const DispatchPanel = preload("res://src/runtime/CalibratedFirstDispatchPanel.gd")
const EchoDispatch = preload("res://src/runtime/CalibratedEchoDispatch.gd")
const Circuit = preload("res://src/runtime/CalibratedAccordCircuit.gd")
const Relief = preload("res://src/runtime/CalithaReliefRun.gd")
const SpareArray = preload("res://src/runtime/CalithaSpareArray.gd")
const Therapy = preload("res://src/runtime/CalithaTherapyWards.gd")
const SpareArrayPanel = preload("res://src/runtime/CalithaSpareArrayPanel.gd")
const CircuitPanel = preload("res://src/runtime/CalibratedAccordCircuitPanel.gd")
const ANCHORHOUSE_CAPTIONS := {
	Anchorhouse.ENTER: "Follow the marker to the Meridian Anchorhouse",
	Anchorhouse.LEAVE: "Return to the Fractured Causeway",
	Anchorhouse.BIND: "Bind the home anchor",
	Anchorhouse.SEND_TEST: "Begin the outbound anchor test",
	Anchorhouse.STAMP: "Stamp the far-anchor test token",
	Anchorhouse.RECALL: "Use emergency recall",
	Anchorhouse.RETURN_TEST: "Test the return link",
	Anchorhouse.VERIFY: "Verify the round-trip trace",
	Anchorhouse.FILE: "File the anchor calibration"
}
const RIFTWATCH_CAPTIONS := {
	Riftwatch.ENTER: "Follow the survey trail to Riftwatch",
	Riftwatch.LEAVE: "Return to the North Meridian relay",
	Riftwatch.ANCHOR: "Set the safety tether",
	Riftwatch.WAIT: "Wait for the surge to pass",
	Riftwatch.CROSS: "Cross the quiet rift",
	Riftwatch.SAMPLE: "Record the far-bank receiver",
	Riftwatch.FILE: "File the Riftwatch survey"
}
const NORTH_RELAY_CAPTIONS := {
	NorthRelay.ENTER: "Follow the North Road to the relay",
	NorthRelay.RETURN: "Return to Iltara Harbor Court",
	NorthRelay.ISOLATE: "Isolate the damaged relay feed",
	NorthRelay.ESCORT: "Escort the survey crew",
	NorthRelay.EXTRACT: "Evacuate the crew from the landing",
	NorthRelay.RESTORE: "Start the emergency circuit",
	NorthRelay.FILE: "File the rescue report"
}
const SIGNAL_CAPTIONS := {
	ActTwoSignal.BEGIN: "Begin Act II · The Stray Signal",
	ActTwoSignal.MEASURE_NEXUS: "Record the nexus return signal",
	ActTwoSignal.MEASURE_OVERLOOK: "Record the stray signal",
	ActTwoSignal.REPORT: "Give both readings to the harbor clerk"
}
const SINK_CAPTIONS := {
	Sink.ENTER: "Descend into the Sink",
	Sink.LEAVE: "Climb back to the Lower Archive",
	Sink.DRAIN: "Open the gallery drain",
	Sink.CONFRONT: "Confront the Ash-Bound House",
	Sink.COPY: "Copy the flooded register",
	Sink.REPORT: "File the flooded register"
}
const CEDAR_SPINE_CAPTIONS := {
	CedarSpine.ENTER: "Enter Cedar Spine",
	CedarSpine.LEAVE: "Return to Dry Quays",
	CedarSpine.CHART: "Chart the caravan trail",
	CedarSpine.CONFRONT: "Confront the Cedar Marauder",
	CedarSpine.FIND_HOUSES: "Speak with the relocated households",
	CedarSpine.REPORT: "Report the Cedar Spine expedition"
}
const DRY_QUAYS_CAPTIONS := {
	DryQuays.ENTER: "Continue to Dry Quays",
	DryQuays.LEAVE: "Return to Outer Sluice Depot",
	DryQuays.BRIEF: "Speak with the quay factor",
	DryQuays.CONFRONT: "Confront the Quay Pressure Agent",
	DryQuays.COPY_MANIFEST: "Copy the cargo manifest",
	DryQuays.REPORT_MANIFEST: "Report the cargo manifest"
}
const CANAL_DISPATCH_CAPTIONS := {
	CanalDispatch.COLLECT: "Collect the sealed dispatch",
	CanalDispatch.DEPART: "Take the skiff to Outer Sluice Depot",
	CanalDispatch.SIGNAL: "Raise the berth signal",
	CanalDispatch.DELIVER: "Deliver the dispatch",
	CanalDispatch.RETURN: "Take the skiff back to the Canal Rings"
}
const COUNTERSEAL_CAPTIONS := {
	Counterseal.ENTER: "Enter the Sealhouse",
	Counterseal.LEAVE: "Return to the passage register",
	Counterseal.CHALLENGE: "Confront the Seal Bailiff",
	Counterseal.TAKE_IMPRESSION: "Take the counterseal impression",
	Counterseal.FILE: "File the counterseal"
}
const LOCKKEEPER_CAPTIONS := {
	Lockkeeper.ACCEPT: "Look for the missing lockkeeper",
	Lockkeeper.ENTER: "Enter the lower pump gallery",
	Lockkeeper.DRAIN: "Open the drain bypass",
	Lockkeeper.RESCUE: "Escort the lockkeeper",
	Lockkeeper.EXIT: "Return to the pressure wheel",
	Lockkeeper.FILE: "Report the rescue"
}
const RETURN_CURRENT_CAPTIONS := {
	ReturnCurrent.READ_PRESSURE: "Read the return pressure",
	ReturnCurrent.TEST_LOCK: "Test the powered lock",
	ReturnCurrent.FILE: "File the return-current report",
	ReturnCurrent.RIDE_TO_WHEEL: "Ride the carriage to the pressure wheel",
	ReturnCurrent.RIDE_TO_DESK: "Ride the carriage to the audit desk"
}
const SUMMIT_WARNING := "The Summit is hostile and the engine gantry is unstable. The lift is your return route."

var _catalog: ProgressionView
var _campaign: Campaign
var _origins: OriginView
var _layout: VBoxContainer
var _archive_overlay = preload("res://src/visual/ArchiveBattleOverlay.gd").new()
var _opening_scroll: ScrollContainer
var _default_canvas_size: Vector2i
var _heading: Label
var _description: Label
var _feedback: Label
var _creation_requirements: Label
var _name_input: LineEdit
var _name_keyboard: GridContainer
var _species_input: OptionButton
var _class_input: OptionButton
var _body_input: OptionButton
var _origin_input: OptionButton
var _back: Button
var _confirm: Button
var _map_grid: Control
var _opening_board_scroll: ScrollContainer
var _mentor: Button
var _return: Button
var _engage: Button
var _warden: Button
var _trial: Button
var _stair: Button
var _bridge_audit: Button
var _return_current: Button
var _lockkeeper: Button
var _water_writ: WaterWritPanel
var _counterseal: Button
var _bailiff_warning: ConfirmationDialog
var _canal_dispatch: Button
var _dispatch_warning: ConfirmationDialog
var _dry_quays: Button
var _quay_warning: ConfirmationDialog
var _cedar_spine: Button
var _cedar_warning: ConfirmationDialog
var _sink: Button
var _sink_warning: ConfirmationDialog
var _nexus_panel: NexusPanel
var _vision_panel: RiftVisionPanel
var _star_engine_panel: StarEnginePanel
var _convergence_trial_panel: ConvergenceTrialPanel
var _archive_accord_panel: ArchiveAccordPanel
var _act_two_signal: Button
var _breakwater_panel: BreakwaterPanel
var _aqueduct_panel: AqueductPanel
var _survey_station_panel: SurveyStationPanel
var _observatory_panel: ObservatoryPanel
var _meridian_vault_panel: MeridianVaultPanel
var _north_relay: Button
var _riftwatch: Button
var _causeway_panel: CausewayPanel
var _anchorhouse: Button
var _comparison_panel: ComparisonPanel
var _review_panel: ReviewPanel
var _collider_expedition_panel: ExpeditionPanel
var _collider_calibration_panel: CalibrationPanel
var _aurelion_panel: AurelionPanel
var _varrak_panel: VarrakPanel
var _calitha_panel: CalithaPanel
var _spare_array_panel: SpareArrayPanel
var _stonebriar_waybill_panel: WaybillPanel
var _asterion_procession_panel: ProcessionPanel
var _veilcourt_petition_panel: PetitionPanel
var _astral_court_panel: CourtPanel
var _homeward_accord_panel: AccordPanel
var _first_dispatch_panel: DispatchPanel
var _echo_dispatch_panel: DispatchPanel
var _accord_circuit_panel: CircuitPanel
var _riftwatch_pulse: Label
var _lock_gate: Button
var _steam_control: Button
var _engine_lift: Button
var _custodian: Button
var _coolant: Button
var _activation: Button
var _service_platform: Button
var _lift_warning: ConfirmationDialog
var _surge_warning: ConfirmationDialog
var _combat: CombatView
var _pack_heading: Label
var _equipment_rows: Dictionary = {}
var _briefing: Label
var _level_up: LevelUp
var _crafting_panel: CraftingPanel
var _shop_panel: ShopPanel
var _storage_panel: StoragePanel
var _starter_build: StarterBuild
var _tiles: Dictionary = {}
var _origin_map: Dictionary = {}
var _active_map_key := ""
var _hero: Dictionary = {}
var _checkpoint: Dictionary = {}

func configure(catalog: ProgressionView, save_path: String = Campaign.DEFAULT_PATH) -> void:
	_catalog = catalog
	_campaign = Campaign.new(catalog, save_path)
	_origins = OriginView.new()
	_checkpoint = _campaign.load_checkpoint()

# GUI controls and modal dialogs handle their own input first.
func _unhandled_input(event: InputEvent) -> void:
	if event is InputEventJoypadButton and event.is_action_pressed("ui_cancel") and is_instance_valid(_back) and _back.is_visible_in_tree() and not _back.disabled:
		_back_to_hero()
		get_viewport().set_input_as_handled()

func _ready() -> void:
	set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	var background := ColorRect.new()
	background.color = Color("#10161e")
	background.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	add_child(background)
	_opening_scroll = ScrollContainer.new()
	_opening_scroll.follow_focus = true
	add_child(_opening_scroll)
	_default_canvas_size = get_window().content_scale_size
	get_window().size_changed.connect(_update_opening_viewport)
	_update_opening_viewport()
	var center := CenterContainer.new()
	center.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	center.size_flags_vertical = Control.SIZE_EXPAND_FILL
	_opening_scroll.add_child(center)
	var panel := PanelContainer.new()
	center.add_child(panel)
	var margin := MarginContainer.new()
	for side in ["left", "right", "top", "bottom"]:
		margin.add_theme_constant_override("margin_" + side, 20)
	panel.add_child(margin)
	_layout = VBoxContainer.new()
	_layout.custom_minimum_size.x = 300
	_layout.add_theme_constant_override("separation", 12)
	margin.add_child(_layout)
	_heading = _label("", 25)
	_heading.name = "CampaignHeading"
	_description = _label("", 16)
	_name_input = LineEdit.new()
	_name_input.name = "CampaignCharacterName"
	_name_input.max_length = 32
	_name_input.placeholder_text = "Character name"
	_name_input.custom_minimum_size.y = 44
	_layout.add_child(_name_input)
	_name_keyboard = preload("res://src/input/UiNameKeyboard.gd").new()
	_layout.add_child(_name_keyboard)
	_name_keyboard.attach(_name_input)
	_species_input = _selector()
	_species_input.name = "CampaignSpecies"
	_class_input = _selector()
	_class_input.name = "CampaignClass"
	_body_input = _selector()
	_body_input.name = "CampaignPhysicalSpecies"
	_origin_input = _selector()
	_starter_build = StarterBuild.new()
	_layout.add_child(_starter_build)
	_starter_build.allocation_changed.connect(_show_origin)
	_feedback = _label("", 14)
	_feedback.name = "CampaignFeedback"
	_creation_requirements = _label("", 14)
	_creation_requirements.name = "CampaignCreationRequirements"
	_creation_requirements.hide()
	_confirm = _button("Continue")
	_confirm.name = "CampaignContinue"
	_confirm.pressed.connect(_advance)
	_confirm.focus_entered.connect(_reveal_creation_confirmation)
	_back = _button("Back")
	_back.name = "CampaignBackToHero"
	_back.pressed.connect(_back_to_hero)
	_map_grid = GridContainer.new()
	_map_grid.add_theme_constant_override("h_separation", 4)
	_map_grid.add_theme_constant_override("v_separation", 4)
	_map_grid.hide()
	_layout.add_child(_map_grid)
	_mentor = _button("Speak to the mentor")
	_mentor.name = "CampaignMentor"
	_mentor.hide()
	_mentor.pressed.connect(_speak_to_mentor)
	_return = _button("Mark the route back")
	_return.name = "CampaignMarkReturn"
	_return.hide()
	_return.pressed.connect(_mark_route_back)
	_engage = _button("Confront the Pressure Agent")
	_engage.name = "CampaignEngageArchive"
	_engage.hide()
	_engage.pressed.connect(_engage_archive)
	_warden = _button("Speak to the Warden")
	_warden.name = "CampaignWarden"
	_warden.hide()
	_warden.pressed.connect(_speak_to_warden)
	_trial = _button("Begin the checkpoint trial")
	_trial.name = "CampaignWardenTrial"
	_trial.hide()
	_trial.pressed.connect(_begin_warden_trial)
	_stair = _button("Cross into the Canal Rings")
	_stair.name = "CampaignCanalStair"
	_stair.hide()
	_stair.pressed.connect(_use_canal_stair)
	_bridge_audit = _button("Present the Warden permit")
	_bridge_audit.name = "CampaignBridgeAudit"
	_bridge_audit.hide()
	_bridge_audit.pressed.connect(_present_bridge_permit)
	_return_current = _button("")
	_return_current.name = "CampaignReturnCurrent"
	_return_current.hide()
	_return_current.pressed.connect(_use_return_current)
	_lockkeeper = _button("")
	_lockkeeper.name = "CampaignMissingLockkeeper"
	_lockkeeper.hide()
	_lockkeeper.pressed.connect(_use_missing_lockkeeper)
	_water_writ = WaterWritPanel.new()
	_water_writ.hide()
	_water_writ.action_requested.connect(_use_water_writ)
	_layout.add_child(_water_writ)
	_counterseal = _button("")
	_counterseal.name = "CampaignCounterseal"
	_counterseal.hide()
	_counterseal.pressed.connect(_use_counterseal)
	_canal_dispatch = _button("")
	_canal_dispatch.name = "CampaignCanalDispatch"
	_canal_dispatch.hide()
	_canal_dispatch.pressed.connect(_use_canal_dispatch)
	_dry_quays = _button("")
	_dry_quays.name = "CampaignDryQuays"
	_dry_quays.hide()
	_dry_quays.pressed.connect(_use_dry_quays)
	_cedar_spine = _button("")
	_cedar_spine.name = "CampaignCedarSpine"
	_cedar_spine.hide()
	_cedar_spine.pressed.connect(_use_cedar_spine)
	_sink = _button("")
	_sink.name = "CampaignSink"
	_sink.hide()
	_sink.pressed.connect(_use_sink)
	_nexus_panel = NexusPanel.new()
	_nexus_panel.hide()
	_nexus_panel.action_requested.connect(_use_dry_quays_nexus)
	_layout.add_child(_nexus_panel)
	_vision_panel = RiftVisionPanel.new()
	_vision_panel.hide()
	_vision_panel.action_requested.connect(_use_iltara_vision)
	_layout.add_child(_vision_panel)
	_star_engine_panel = StarEnginePanel.new()
	_star_engine_panel.hide()
	_star_engine_panel.action_requested.connect(_use_star_engine)
	_layout.add_child(_star_engine_panel)
	_convergence_trial_panel = ConvergenceTrialPanel.new()
	_convergence_trial_panel.hide()
	_convergence_trial_panel.action_requested.connect(_use_convergence_trial)
	_layout.add_child(_convergence_trial_panel)
	_archive_accord_panel = ArchiveAccordPanel.new()
	_archive_accord_panel.hide()
	_archive_accord_panel.action_requested.connect(_use_archive_accord)
	_layout.add_child(_archive_accord_panel)
	_act_two_signal = _button("")
	_act_two_signal.name = "CampaignActTwoSignal"
	_act_two_signal.hide()
	_act_two_signal.pressed.connect(_use_stray_signal)
	_breakwater_panel = BreakwaterPanel.new()
	_breakwater_panel.hide()
	_breakwater_panel.action_requested.connect(_use_breakwater)
	_layout.add_child(_breakwater_panel)
	_aqueduct_panel = AqueductPanel.new()
	_aqueduct_panel.hide()
	_aqueduct_panel.action_requested.connect(_use_iltara_aqueduct)
	_layout.add_child(_aqueduct_panel)
	_survey_station_panel = SurveyStationPanel.new()
	_survey_station_panel.hide()
	_survey_station_panel.action_requested.connect(_use_iltara_survey_station)
	_layout.add_child(_survey_station_panel)
	_observatory_panel = ObservatoryPanel.new()
	_observatory_panel.hide()
	_observatory_panel.action_requested.connect(_use_iltara_observatory)
	_layout.add_child(_observatory_panel)
	_meridian_vault_panel = MeridianVaultPanel.new()
	_meridian_vault_panel.hide()
	_meridian_vault_panel.action_requested.connect(_use_meridian_vault)
	_layout.add_child(_meridian_vault_panel)
	_north_relay = _button("")
	_north_relay.name = "CampaignNorthRelay"
	_north_relay.hide()
	_north_relay.pressed.connect(_use_north_meridian_relay)
	_riftwatch_pulse = _label("", 14)
	_riftwatch_pulse.name = "CampaignRiftwatchPulse"
	_riftwatch_pulse.hide()
	_riftwatch = _button("")
	_riftwatch.name = "CampaignRiftwatch"
	_riftwatch.hide()
	_riftwatch.pressed.connect(_use_riftwatch_outpost)
	_causeway_panel = CausewayPanel.new()
	_causeway_panel.hide()
	_causeway_panel.action_requested.connect(_use_fractured_causeway)
	_layout.add_child(_causeway_panel)
	_anchorhouse = _button("")
	_anchorhouse.name = "CampaignAnchorhouse"
	_anchorhouse.hide()
	_anchorhouse.pressed.connect(_use_meridian_anchorhouse)
	_comparison_panel = ComparisonPanel.new()
	_comparison_panel.hide()
	_comparison_panel.action_requested.connect(_use_convergence_comparison)
	_layout.add_child(_comparison_panel)
	_review_panel = ReviewPanel.new()
	_review_panel.hide()
	_review_panel.action_requested.connect(_use_convergence_review)
	_layout.add_child(_review_panel)
	_collider_expedition_panel = ExpeditionPanel.new()
	_collider_expedition_panel.hide()
	_collider_expedition_panel.action_requested.connect(_use_collider_expedition)
	_collider_expedition_panel.route_requested.connect(_select_collider_route)
	_layout.add_child(_collider_expedition_panel)
	_collider_calibration_panel = CalibrationPanel.new()
	_collider_calibration_panel.hide()
	_collider_calibration_panel.action_requested.connect(_use_collider_calibration)
	_layout.add_child(_collider_calibration_panel)
	_aurelion_panel = AurelionPanel.new()
	_aurelion_panel.hide()
	_aurelion_panel.action_requested.connect(_use_aurelion_action)
	_layout.add_child(_aurelion_panel)
	_varrak_panel = VarrakPanel.new()
	_varrak_panel.hide()
	_varrak_panel.action_requested.connect(_use_varrak_action)
	_layout.add_child(_varrak_panel)
	_calitha_panel = CalithaPanel.new()
	_calitha_panel.hide()
	_calitha_panel.action_requested.connect(_use_calitha_action)
	_layout.add_child(_calitha_panel)
	_spare_array_panel = SpareArrayPanel.new()
	_spare_array_panel.hide()
	_spare_array_panel.action_requested.connect(_use_calitha_spare_array)
	_layout.add_child(_spare_array_panel)
	_stonebriar_waybill_panel = WaybillPanel.new()
	_stonebriar_waybill_panel.hide()
	_stonebriar_waybill_panel.action_requested.connect(_use_stonebriar_waybill)
	_layout.add_child(_stonebriar_waybill_panel)
	_asterion_procession_panel = ProcessionPanel.new()
	_asterion_procession_panel.hide()
	_asterion_procession_panel.action_requested.connect(_use_asterion_procession)
	_layout.add_child(_asterion_procession_panel)
	_veilcourt_petition_panel = PetitionPanel.new()
	_veilcourt_petition_panel.hide()
	_veilcourt_petition_panel.action_requested.connect(_use_veilcourt_petition)
	_layout.add_child(_veilcourt_petition_panel)
	_astral_court_panel = CourtPanel.new()
	_astral_court_panel.hide()
	_astral_court_panel.action_requested.connect(_use_astral_court_action)
	_layout.add_child(_astral_court_panel)
	_homeward_accord_panel = AccordPanel.new()
	_homeward_accord_panel.hide()
	_homeward_accord_panel.action_requested.connect(_use_homeward_accord)
	_layout.add_child(_homeward_accord_panel)
	_first_dispatch_panel = DispatchPanel.new()
	_first_dispatch_panel.hide()
	_first_dispatch_panel.action_requested.connect(_use_first_dispatch)
	_layout.add_child(_first_dispatch_panel)
	_echo_dispatch_panel = DispatchPanel.new()
	_echo_dispatch_panel.configure_echo()
	_echo_dispatch_panel.hide()
	_echo_dispatch_panel.action_requested.connect(_use_echo_dispatch)
	_layout.add_child(_echo_dispatch_panel)
	_accord_circuit_panel = CircuitPanel.new()
	_accord_circuit_panel.hide()
	_accord_circuit_panel.action_requested.connect(_use_accord_circuit)
	_layout.add_child(_accord_circuit_panel)
	_lock_gate = _button("Open the far-bank lock gate")
	_lock_gate.name = "CampaignOpenLock"
	_lock_gate.hide()
	_lock_gate.pressed.connect(_open_far_bank_lock)
	_steam_control = _button("Divert the steam")
	_steam_control.name = "CampaignDivertSteam"
	_steam_control.hide()
	_steam_control.pressed.connect(_divert_engine_steam)
	_engine_lift = _button("Take the engine lift")
	_engine_lift.name = "CampaignEngineLift"
	_engine_lift.hide()
	_engine_lift.pressed.connect(_use_engine_lift)
	_custodian = _button("Challenge the Gantry Custodian")
	_custodian.name = "CampaignChallengeCustodian"
	_custodian.hide()
	_custodian.pressed.connect(_challenge_custodian)
	_coolant = _button("Open the coolant return")
	_coolant.name = "CampaignOpenCoolant"
	_coolant.hide()
	_coolant.pressed.connect(_open_coolant)
	_activation = _button("Activate the Celestial Engine")
	_activation.name = "CampaignActivateEngine"
	_activation.hide()
	_activation.pressed.connect(_activate_engine)
	_service_platform = _button("Ride the service platform to the landing")
	_service_platform.name = "CampaignServicePlatform"
	_service_platform.hide()
	_service_platform.pressed.connect(_use_service_platform)
	_lift_warning = preload("res://src/input/UiConfirmationDialog.gd").new()
	_lift_warning.name = "CampaignSummitWarning"
	_lift_warning.title = "Summit approach"
	_lift_warning.dialog_text = "The Summit is hostile and the\nengine gantry is unstable.\nThe lift is your return route."
	_lift_warning.ok_button_text = "Ascend"
	_lift_warning.cancel_button_text = "Stay in Canal Rings"
	_lift_warning.confirmed.connect(_confirm_summit_ascent)
	add_child(_lift_warning)
	_surge_warning = preload("res://src/input/UiConfirmationDialog.gd").new()
	_surge_warning.name = "CampaignEngineSurgeWarning"
	_surge_warning.title = "Start without coolant?"
	_surge_warning.dialog_text = "Starting without coolant will\ntrigger a surge and force the party\nback to the Summit landing.\nOpen the coolant return south\nof the gantry checkpoint to start safely."
	_surge_warning.ok_button_text = "Risk the surge"
	_surge_warning.cancel_button_text = "Stay at the console"
	_surge_warning.confirmed.connect(_confirm_dry_start)
	add_child(_surge_warning)
	_bailiff_warning = preload("res://src/input/UiConfirmationDialog.gd").new()
	_bailiff_warning.name = "CampaignSealBailiffWarning"
	_bailiff_warning.title = "Confront the Seal Bailiff?"
	_bailiff_warning.dialog_text = Counterseal.WARNING
	_bailiff_warning.ok_button_text = "Confront"
	_bailiff_warning.cancel_button_text = "Stay at the post"
	_bailiff_warning.confirmed.connect(func(): _apply_campaign_result(_campaign.use_counterseal(Counterseal.CHALLENGE, true)))
	add_child(_bailiff_warning)
	_dispatch_warning = preload("res://src/input/UiConfirmationDialog.gd").new()
	_dispatch_warning.name = "CampaignCanalDispatchWarning"
	_dispatch_warning.title = "Sail to Outer Sluice Depot?"
	_dispatch_warning.ok_button_text = "Board the skiff"
	_dispatch_warning.cancel_button_text = "Stay at this stop"
	_dispatch_warning.confirmed.connect(func(): _apply_campaign_result(_campaign.use_canal_dispatch(CanalDispatch.DEPART, true)))
	add_child(_dispatch_warning)
	_quay_warning = preload("res://src/input/UiConfirmationDialog.gd").new()
	_quay_warning.name = "CampaignDryQuaysWarning"
	_quay_warning.title = "Enter the mustering yard fight?"
	_quay_warning.dialog_text = DryQuays.WARNING
	_quay_warning.ok_button_text = "Confront the agent"
	_quay_warning.cancel_button_text = "Stay at the gate"
	_quay_warning.confirmed.connect(func(): _apply_campaign_result(_campaign.use_dry_quays(DryQuays.CONFRONT, true)))
	add_child(_quay_warning)
	_cedar_warning = preload("res://src/input/UiConfirmationDialog.gd").new()
	_cedar_warning.name = "CampaignCedarWarning"
	_cedar_warning.title = "Cross the Cedar frontier gate?"
	_cedar_warning.dialog_text = CedarSpine.WARNING
	_cedar_warning.ok_button_text = "Enter Cedar Spine"
	_cedar_warning.cancel_button_text = "Stay in Dry Quays"
	_cedar_warning.confirmed.connect(func(): _apply_campaign_result(_campaign.use_cedar_spine(CedarSpine.ENTER, true)))
	add_child(_cedar_warning)
	_sink_warning = preload("res://src/input/UiConfirmationDialog.gd").new()
	_sink_warning.name = "CampaignSinkWarning"
	_sink_warning.title = "Descend into the Sink?"
	_sink_warning.dialog_text = Sink.WARNING
	_sink_warning.ok_button_text = "Descend stair"
	_sink_warning.cancel_button_text = "Stay in Archive"
	_sink_warning.confirmed.connect(func(): _apply_campaign_result(_campaign.use_sink(Sink.ENTER, true)))
	add_child(_sink_warning)
	_briefing = _label("", 15)
	_briefing.name = "CampaignMentorBriefing"
	_briefing.hide()
	_pack_heading = _label("Party equipment", 16)
	_pack_heading.hide()
	for item in Equipment.ITEMS:
		var definition: Dictionary = Equipment.ITEMS[item]
		var bonuses: Dictionary = definition["bonuses"]
		var stat: String = bonuses.keys()[0]
		var label := _label("%s · %s · +%d %s" % [definition["name"], definition["slot"].capitalize(), bonuses[stat], Campaign.COMBAT_STATS[stat].to_lower()], 15)
		label.hide()
		var selector := _selector()
		selector.name = "CampaignPracticeVest" if item == Equipment.PRACTICE_VEST else "CampaignEquipment_" + item
		selector.hide()
		selector.item_selected.connect(_assign_equipment.bind(item))
		_equipment_rows[item] = {"label": label, "selector": selector}
	_crafting_panel = CraftingPanel.new()
	_crafting_panel.hide()
	_layout.add_child(_crafting_panel)
	_crafting_panel.canvas_requested.connect(_collect_canvas)
	_crafting_panel.craft_requested.connect(_craft_vest)
	_shop_panel = ShopPanel.new()
	_shop_panel.hide()
	_layout.add_child(_shop_panel)
	_shop_panel.trade_requested.connect(_trade_material)
	_shop_panel.training_requested.connect(_train_defense)
	_shop_panel.rest_requested.connect(_purchase_rest)
	_storage_panel = StoragePanel.new()
	_storage_panel.hide()
	_layout.add_child(_storage_panel)
	_storage_panel.transfer_requested.connect(_transfer_storage)
	_level_up = LevelUp.new()
	_level_up.hide()
	_level_up.point_requested.connect(_spend_level_point)
	_layout.add_child(_level_up)
	_combat = CombatView.new()
	_combat.set_narrow_layout(get_window().content_scale_size.x <= 420)
	_combat.hide()
	_combat.command_requested.connect(_combat_command)
	_combat.inset_focus_requested.connect(_reveal_inset_combat_action)
	_layout.add_child(_combat)
	_species_input.item_selected.connect(_refresh_choice.unbind(1))
	_body_input.item_selected.connect(_refresh_choice.unbind(1))
	_origin_input.item_selected.connect(_show_origin.unbind(1))
	_class_input.item_selected.connect(_refresh_build.unbind(1))
	_name_input.text_changed.connect(_show_origin.unbind(1))
	if _checkpoint.get("ok", false):
		_show_resume()
	else:
		_show_creation(false)
		if not _checkpoint.get("errors", []).has("campaign_missing"):
			_show_unreadable_campaign()

func _show_unreadable_campaign() -> void:
	_heading.text = "Campaign recovery"
	_description.text = "The existing campaign could not be read. Your save was not changed."
	var errors: Array = _checkpoint.get("errors", [])
	_feedback.text = "Keep a copy of this save before trying an earlier backup."
	if errors.has("campaign_save_version_invalid"):
		_feedback.text = "Keep a copy of this save. If it came from a newer game version, try opening it there."
	_hide_creation()
	_confirm.hide()

func _reveal_inset_combat_action() -> void:
	# Wait for the combat layout and follow-focus scroll to settle before adding the inset.
	await get_tree().process_frame
	var action := _combat.focused_inset_action()
	if action != null and action.is_visible_in_tree():
		_opening_scroll.ensure_control_visible(action)
		var visible_bottom := _opening_scroll.get_global_rect().end.y - 8.0
		_opening_scroll.scroll_vertical += ceili(maxf(0.0, action.get_global_rect().end.y - visible_bottom))

# Keep desktop scaling for wide windows; don't shrink a full desktop canvas
# into a narrow window. The opening scroll can reveal focused controls.
func _update_opening_viewport() -> void:
	var window := get_window()
	var canvas := _default_canvas_size
	canvas.x = clampi(window.size.x, 360, _default_canvas_size.x)
	var narrow := canvas.x <= 420
	if is_instance_valid(_combat):
		_combat.set_narrow_layout(narrow)
	if window.content_scale_size != canvas:
		window.content_scale_size = canvas
	_opening_scroll.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT, Control.PRESET_MODE_MINSIZE, 8 if narrow else 24)
	# Rebuild only the Archive presentation when a live window changes size.
	if is_instance_valid(_combat) and is_instance_valid(_layout) and _checkpoint.get("encounter", {}).get("status") == "active" and _checkpoint.get("encounter", {}).get("id") == ArchiveEncounter.ID:
		_archive_overlay.detach()
		_combat.set("_board_width", 0)
		_refresh_opening()
	elif is_instance_valid(_map_grid) and _map_grid is OpeningIsometricBoard and _checkpoint.get("zone", "") == "origin" and _checkpoint.get("encounter", {}).get("status") != "active":
		var current_focus := get_viewport().gui_get_focus_owner()
		var focus_name := str(current_focus.name) if current_focus != null and _map_grid.is_ancestor_of(current_focus) else ""
		_active_map_key = ""
		_refresh_opening()
		if not focus_name.is_empty():
			var replacement := _map_grid.find_child(focus_name, false, false) as Button
			if replacement != null and not replacement.disabled:
				replacement.grab_focus()

func _exit_tree() -> void:
	var window := get_window()
	if is_instance_valid(window) and _default_canvas_size.x > 0:
		if window.size_changed.is_connected(_update_opening_viewport):
			window.size_changed.disconnect(_update_opening_viewport)
		window.content_scale_size = _default_canvas_size
	if is_instance_valid(_origins):
		_origins.free()

func _label(text: String, size: int) -> Label:
	var label := Label.new()
	label.text = text
	label.add_theme_font_size_override("font_size", size)
	label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_layout.add_child(label)
	return label

func _selector() -> OptionButton:
	var control := OptionButton.new()
	control.custom_minimum_size.y = 44
	control.fit_to_longest_item = false
	_layout.add_child(control)
	return control

func _button(text: String) -> Button:
	var control := Button.new()
	control.text = text
	control.custom_minimum_size.y = 44
	_layout.add_child(control)
	return control

func _mark_party_tile(tile: Button) -> void:
	var highlight := StyleBoxFlat.new()
	highlight.bg_color = Color(0.16, 0.35, 0.62, 1.0)
	highlight.border_color = Color(0.95, 0.78, 0.25, 1.0)
	highlight.set_border_width_all(3)
	highlight.corner_radius_top_left = 6
	highlight.corner_radius_top_right = 6
	highlight.corner_radius_bottom_left = 6
	highlight.corner_radius_bottom_right = 6
	for state in ["normal", "hover", "pressed", "disabled", "focus"]:
		tile.add_theme_stylebox_override(state, highlight)
	for color_name in ["font_color", "font_hover_color", "font_pressed_color", "font_disabled_color", "font_focus_color"]:
		tile.add_theme_color_override(color_name, Color(1.0, 1.0, 1.0, 1.0))


func _unmark_tile(tile: Button) -> void:
	for state in ["normal", "hover", "pressed", "disabled", "focus"]:
		tile.remove_theme_stylebox_override(state)
	for color_name in ["font_color", "font_hover_color", "font_pressed_color", "font_disabled_color", "font_focus_color"]:
		tile.remove_theme_color_override(color_name)


func _show_creation(companion: bool) -> void:
	_archive_overlay.detach()
	_heading.text = "Choose a companion" if companion else "Halls of The Creator"
	_description.text = "Your party will enter " + _campaign.resolve_hero(_hero).get("resolved_starting_area_name", "") + "." if companion else "A voice speaks through the light. Choose the first form you will carry into this world."
	_name_keyboard.close(false)
	_name_input.text = ""
	_species_input.clear()
	_class_input.clear()
	_body_input.clear()
	_add_choice(_body_input, "Choose a physical species", "")
	for species_id in _catalog.get_available_species_ids():
		var definition: Dictionary = _catalog.get_species_spec(species_id)
		_add_choice(_species_input, definition.get("display_name", species_id), species_id)
		if species_id != "starseed":
			_add_choice(_body_input, definition.get("display_name", species_id), species_id)
	for class_id in _catalog.get_available_class_ids():
		var definition: Dictionary = _catalog.get_class_spec(class_id)
		_add_choice(_class_input, definition.get("display_name", class_id), class_id)
	_back.visible = companion
	_confirm.text = "Enter the origin world" if companion else "Confirm main character"
	_refresh_choice()
	_name_input.grab_focus()

func _refresh_choice() -> void:
	var selected := _choice(_species_input)
	_body_input.visible = selected == "starseed"
	var physical := _choice(_body_input) if _body_input.visible else selected
	_origin_input.clear()
	if _hero.is_empty() and physical == "pleiadian":
		_add_choice(_origin_input, "Choose a Pleiadian origin", "")
		var species: Dictionary = _catalog.get_species_spec(physical)
		for id in species.get("origin_resolver", {}).get("starting_origin_world_ids", []):
			_add_choice(_origin_input, str(id).replace("_", " ").capitalize(), str(id))
	elif _hero.is_empty() and physical == "nephilim":
		_add_choice(_origin_input, "Choose a Nephilim lineage", "")
		_add_choice(_origin_input, "Source aligned", "source_aligned")
		_add_choice(_origin_input, "Fallen", "fallen")
	_origin_input.visible = _origin_input.item_count > 0
	_refresh_build()

func _refresh_build() -> void:
	_starter_build.set_recommendation(_campaign.recommended_starter_build(_character()))
	_show_origin()

func _show_origin() -> void:
	var character := _character()
	var ready := not str(character["name"]).is_empty() and _starter_build.complete
	var class_help: String = CombatView.STARTER_CLASS_HELP.get(character["class_id"], "")
	if not _hero.is_empty():
		_feedback.text = class_help
		_confirm.disabled = not ready
		_show_creation_requirements(character)
		return
	var preview: Dictionary = _campaign.resolve_hero(character)
	_feedback.text = "First destination: " + str(preview.get("resolved_starting_area_name", "")) if preview.get("ok", false) else ""
	if not class_help.is_empty():
		_feedback.text = class_help if _feedback.text.is_empty() else _feedback.text + "\n" + class_help
	_confirm.disabled = not ready or not preview.get("ok", false)
	_show_creation_requirements(character)

func _show_creation_requirements(character: Dictionary) -> void:
	if not _confirm.disabled:
		_creation_requirements.hide()
		return
	var missing := PackedStringArray()
	if str(character["name"]).is_empty():
		missing.append("enter a character name")
	if _body_input.visible and _choice(_body_input).is_empty():
		missing.append("choose a physical species")
	if _origin_input.visible and _choice(_origin_input).is_empty():
		missing.append("choose a Nephilim lineage" if character["origin_selection"].has("lineage_branch") else "choose a Pleiadian origin")
	if _starter_build.visible and not _starter_build.complete:
		missing.append("assign all starter points")
	if missing.is_empty():
		missing.append("choose a valid character setup")
	_creation_requirements.text = "To confirm: " + " and ".join(missing) + "."
	_creation_requirements.show()

func _reveal_creation_confirmation() -> void:
	await get_tree().process_frame
	if not _confirm.has_focus() or not _creation_requirements.is_visible_in_tree():
		return
	_opening_scroll.ensure_control_visible(_confirm)
	var visible_bottom := _opening_scroll.get_global_rect().end.y - 8.0
	_opening_scroll.scroll_vertical += ceili(maxf(0.0, _confirm.get_global_rect().end.y - visible_bottom))

func _character() -> Dictionary:
	var species_id := _choice(_species_input)
	var physical := _choice(_body_input) if species_id == "starseed" else species_id
	var selection := {}
	if species_id == "starseed":
		selection["physical_species_id"] = physical
	if physical == "pleiadian":
		selection["sub_origin_world_id"] = _choice(_origin_input)
	elif physical == "nephilim":
		selection["lineage_branch"] = _choice(_origin_input)
	return {
		"name": _name_input.text.strip_edges(),
		"species_id": species_id,
		"class_id": _choice(_class_input),
		"origin_selection": selection,
		"starter_allocation": _starter_build.allocation.duplicate()
	}

func _advance() -> void:
	if _checkpoint.get("ok", false):
		_arrive(_checkpoint)
		return
	if _confirm.disabled:
		return
	var character := _character()
	if _hero.is_empty():
		if _campaign.resolve_hero(character).get("ok", false):
			_hero = character
			_show_creation(true)
		return
	var state: Dictionary = _campaign.start(_hero, character)
	if state.get("ok", false):
		_checkpoint = state
		_arrive(state)
	else:
		_feedback.text = "The campaign could not be saved. Try again."

func _back_to_hero() -> void:
	var previous := _hero
	_hero = {}
	_show_creation(false)
	_name_input.text = previous.get("name", "")
	_select_choice(_species_input, previous.get("species_id", ""))
	_select_choice(_class_input, previous.get("class_id", ""))
	var selection: Dictionary = previous.get("origin_selection", {})
	_select_choice(_body_input, selection.get("physical_species_id", ""))
	_refresh_choice()
	_select_choice(_origin_input, selection.get("lineage_branch", selection.get("sub_origin_world_id", "")))
	_starter_build.set_recommendation(_campaign.recommended_starter_build(previous), previous["starter_allocation"])
	_show_origin()

func _encounter_heading(encounter_id: String) -> String:
	match encounter_id:
		ArchiveEncounter.TRIAL_ID:
			return "Warden Checkpoint Trial"
		ArchiveEncounter.AMBUSH_ID:
			return "Canal Bridge Ambush"
		ArchiveEncounter.CUSTODIAN_ID:
			return "Gantry Custodian"
		ArchiveEncounter.SEAL_BAILIFF_ID:
			return "Seal Bailiff"
		ArchiveEncounter.QUAY_ID:
			return "Dry Quays Mustering Yard"
		ArchiveEncounter.MARAUDER_ID:
			return "Cedar Marauder Camp"
		ArchiveEncounter.ASH_BOUND_ID:
			return "Ash-Bound House"
		ArchiveEncounter.BREAKWATER_ID:
			return "Breakwater Sentry"
		ArchiveEncounter.MERIDIAN_SEALKEEPER_ID:
			return "Meridian Sealkeeper"
		ArchiveEncounter.CAUSEWAY_ECHO_ID:
			return "Causeway Echo"
		ArchiveEncounter.CALITHA_ARRAY_GUARD_ID:
			return "Calitha Array Guard"
		ArchiveEncounter.STONEBRIAR_TOLL_RAIDER_ID:
			return "Stonebriar Toll Raider"
		Wilderness.GROVE_ID:
			return "Cedar Grove Marauder"
		Wilderness.PATROL_ID:
			return "Pressure Front Patrol"
		_:
			return ""


func _show_resume() -> void:
	_archive_overlay.detach()
	_heading.text = "FrontierBattle"
	var hero_name := str(_checkpoint["hero"]["name"])
	var origin_name := str(_checkpoint["origin"]["resolved_starting_area_name"])
	var encounter: Dictionary = _checkpoint["encounter"]
	if encounter.get("status") == "active":
		var encounter_title := _encounter_heading(str(encounter.get("id", "")))
		_description.text = hero_name + " · In combat"
		if not encounter_title.is_empty():
			_description.text += ": " + encounter_title
	elif str(_checkpoint["zone"]) != "origin":
		_description.text = hero_name + " · Origin: " + origin_name
	else:
		_description.text = hero_name + " · " + origin_name
	_hide_creation()
	_confirm.text = "Resume campaign"
	_confirm.grab_focus()

func _arrive(state: Dictionary) -> void:
	_hide_creation()
	_confirm.hide()
	var origin: Dictionary = state["origin"]
	var quest: Dictionary = _origins.act_i_content_snapshot(origin["resolved_starting_area_id"])
	_origin_map = _origins.starting_area_snapshot(origin["resolved_starting_area_id"])
	_origin_map["opening_scene_beat"] = quest.get("opening_scene_beat", "")
	_refresh_opening()

const OpeningIsometricBoard = preload("res://src/visual/OpeningPaintBoard.gd")
const OpeningIsometricTile = preload("res://src/visual/ArchivePaintTile.gd")

func _configure_map_projection(use_isometric: bool, width: int, height: int) -> void:
	if use_isometric == (_map_grid is GridContainer):
		var old_parent := _map_grid.get_parent()
		var old_index := _map_grid.get_index()
		var was_visible := _map_grid.visible
		_map_grid.free()
		_map_grid = OpeningIsometricBoard.new() if use_isometric else GridContainer.new()
		old_parent.add_child(_map_grid)
		old_parent.move_child(_map_grid, old_index)
		_map_grid.visible = was_visible
	if use_isometric and not is_instance_valid(_opening_board_scroll):
		var index := _map_grid.get_index()
		_layout.remove_child(_map_grid)
		_opening_board_scroll = ScrollContainer.new()
		_opening_board_scroll.name = "EkurBoardScroll"
		_opening_board_scroll.follow_focus = true
		_opening_board_scroll.vertical_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
		_opening_board_scroll.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		_layout.add_child(_opening_board_scroll)
		_layout.move_child(_opening_board_scroll, index)
		_opening_board_scroll.add_child(_map_grid)
	elif not use_isometric and is_instance_valid(_opening_board_scroll):
		var index := _opening_board_scroll.get_index()
		_opening_board_scroll.remove_child(_map_grid)
		_layout.add_child(_map_grid)
		_layout.move_child(_map_grid, index)
		_opening_board_scroll.free()
		_opening_board_scroll = null
	if _map_grid is GridContainer:
		var grid := _map_grid as GridContainer
		grid.columns = maxi(1, width)
		grid.add_theme_constant_override("h_separation", 4)
		grid.add_theme_constant_override("v_separation", 4)
	else:
		_map_grid.call("configure", width, height)
		_opening_board_scroll.custom_minimum_size.x = _map_grid.custom_minimum_size.x if get_viewport_rect().size.x >= 1200.0 else 0.0
		_opening_board_scroll.custom_minimum_size.y = _map_grid.custom_minimum_size.y + (18.0 if get_viewport_rect().size.x < 700.0 else 0.0)

func _build_map(map: Dictionary) -> void:
	var layout: Dictionary = map.get("map_layout", {})
	var use_isometric: bool = _checkpoint.get("zone", "") == "origin" and map.get("area_id", "") == ArchiveEncounter.AREA_ID
	_configure_map_projection(use_isometric, int(layout.get("width", 0)), int(layout.get("height", 0)))
	for tile in _map_grid.get_children():
		tile.free()
	_tiles.clear()
	var anchors: Dictionary = map.get("spawn_anchors", {})
	var marks := {
		"arrival": ["A", "Arrival"],
		"mentor": ["M", "Mentor"],
		"safe_return": ["R", "Safe return"],
		"first_conflict": ["!", "Conflict edge"],
		Expedition.ARRIVAL_ANCHOR: ["A", "Collider arrival"],
		Expedition.SURVEY_ANCHOR: ["S", "Arrival survey post"],
		Expedition.RETURN_ANCHOR: ["R", "Return beacon to the Meridian Anchorhouse"],
		"aurelion_keeper": ["K", "Gate Keeper"],
		"aurelion_lens_cradle": ["L", "Lens cradle"],
		"aurelion_light_bridge": ["B", "Light bridge"],
		"varrak_furnace_foreman": ["F", "Furnace foreman"],
		"varrak_quench_vent": ["Q", "Quench vent"],
		"varrak_near_grate": ["!", "Near furnace grate"],
		"varrak_far_grate": ["!", "Far furnace grate"],
		"varrak_bypass_damper": ["D", "Bypass damper"],
		"calitha_station_technician": ["T", "Station technician"],
		"calitha_feed_console": ["C", "Station feed console"],
		"calitha_infirmary_shutter": ["I", "Infirmary shutter"],
		"calitha_reserve_rack": ["R", "Infirmary reserve rack"],
		"calitha_array_shutter": ["A", "Observation deck shutter"],
		"calitha_spare_array": ["S", "Spare array"],
		"calitha_service_hatch": ["H", "Service hatch"],
		"calitha_service_catwalk": ["H", "Service catwalk"],
		"therapy_return": ["E", "Return hatch to Calitha Light Station"],
		"therapy_switchboard": ["S", "Ward switchboard"],
		"therapy_light_bath": ["L", "Light bath"],
		"therapy_cell_gate": ["G", "Therapy cell gate"],
		"therapy_cell": ["T", "Therapy cell"],
		"therapy_records_gate": ["G", "Records ward gate"],
		"therapy_records_ward": ["R", "Records ward"],
		"therapy_isolation_gate": ["I", "Isolation ward gate"],
		"therapy_isolation_monitor": ["M", "Isolation ward monitor"],
		"stonebriar_wayhouse": ["W", "Freehold Warden's wayhouse"],
		"stonebriar_roadblock": ["!", "Quarry road breach"],
		"stonebriar_freight_cart": ["C", "Freight cart"],
		"asterion_oracle_keeper": ["K", "Oracle Keeper"],
		"asterion_precinct_exit": ["E", "Return to the Asterion survey post"],
		"asterion_stoa_ledger": ["L", "Stoa ledger"],
		"asterion_watch_slate": ["W", "Watch slate"],
		"asterion_steward": ["S", "Steward's table"],
		"asterion_procession_gate": ["P", "Processional gate"],
		"asterion_watch_gate": ["G", "Watch gate"],
		"asterion_shrine_register": ["R", "Shrine register"],
		"veilcourt_petitions_clerk": ["C", "Clerk of Petitions"],
		"veilcourt_gallery_exit": ["E", "Return to the Veilcourt survey post"],
		"veilcourt_hearing_bench": ["H", "Hearing bench"],
		"veilcourt_near_arch": ["V", "Near veil arch"],
		"veilcourt_far_arch": ["V", "Far veil arch"],
		"veilcourt_hold_plate": ["P", "Arch hold plate"],
		"veilcourt_witness_alcove": ["W", "Witness alcove"],
		"astral_reflection_stair": ["C", "Reflection Court stair"],
		"astral_reflection_exit": ["E", "Veilcourt stair"],
		"astral_near_mirror": ["M", "Near court mirror"],
		"astral_far_mirror": ["M", "Far court mirror"],
		"astral_court_seal": ["S", "Original court seal"],
		"astral_echo_seal": ["S", "Echo seal"],
		"astral_reflected_span": ["B", "Reflected span"],
		"astral_assessor": ["A", "Assessor’s table"],
		Campaign.BRIDGE_AUDIT_ID: ["C", "Ledger Warden audit"],
		"bridge": ["B", "Canal bridge"],
		"lock_gate": ["G", "Far-bank lock gate"],
		"engine_vent": ["V", "Steam diversion wheel"],
		"gantry_lift": ["L", "Engine lift"],
		"summit_engine_lift": ["L", "Engine lift and return platform"],
		"summit_temple": ["T", "Summit temple"],
		"ekur_gantry_custodian_anchor": ["C", "Gantry Custodian checkpoint"],
		"coolant_return": ["V", "Engine coolant return"],
		SummitRoute.ACTIVATION_EVENT_ID: ["E", "Celestial Engine controls"],
		"pump_gallery_hatch": ["H", "Hatch to the pressure wheel"],
		"pump_gallery_drain": ["D", "Drain bypass"],
		"pump_gallery_aisle": ["A", "Pump gallery aisle"],
		"pump_gallery_watch": ["W", "Lockkeeper's watch platform"],
		"water_writ_entry": ["H", "Door to the audit desk"],
		"water_writ_relief_roster": ["R", "Relief roster"],
		"water_writ_freight_tally": ["F", "Freight tally"],
		"water_writ_review_desk": ["W", "Writ review desk"],
		"water_writ_relief_gate": ["G", "Relief gate"],
		"water_writ_freight_gate": ["G", "Freight gate"],
		"water_writ_register": ["S", "Passage register"],
		"water_writ_passage": ["P", "Authorized passage"],
		"sealhouse_exit": ["R", "Door to the passage register"],
		"sealhouse_bailiff": ["B", "Seal Bailiff post"],
		"sealhouse_press_gate": ["G", "Press gate"],
		"sealhouse_press": ["P", "Counterseal press"],
		"dispatch_landing": ["S", "Skiff landing"],
		"dispatch_signal_post": ["B", "Berth signal post"],
		"dispatch_swing_gate": ["G", "Depot swing gate"],
		"dispatch_relief_desk": ["R", "Relief desk"],
		"dispatch_freight_desk": ["F", "Freight desk"],
		"dispatch_dry_quays_walkway": ["Q", "Walkway to Dry Quays"],
		"dry_quays_return": ["R", "Walkway to Outer Sluice Depot"],
		"dry_quays_factor": ["F", "Quay factor"],
		"dry_quays_muster_gate": ["G", "Mustering yard gate"],
		"dry_quays_manifest": ["M", "Cargo manifest"],
		"dry_quays_cedar_gate": ["G", "Cedar frontier gate"],
		"cedar_spine_return": ["R", "Frontier gate to Dry Quays"],
		"cedar_boundary_marker": ["!", "War zone boundary"],
		"cedar_ridge_lookout": ["L", "Ridge lookout"],
		"cedar_marauder_camp": ["C", "Marauder camp"],
		"cedar_caravan_landing": ["H", "Caravan landing"],
		"cedar_wilderness_grove": ["M", "Cedar grove"],
		"cedar_wilderness_patrol": ["P", "Ridge patrol trail"],
		"sink_ledge": ["R", "Stair to the Lower Archive"],
		"sink_drain_wheel": ["D", "Gallery drain wheel"],
		"sink_gallery": ["G", "Flooded gallery"],
		"ekur_ash_bound_house_anchor": ["A", "Ash-Bound House"],
		"sink_flooded_register": ["F", "Flooded register"],
		Nexus.EVENT_ID: ["N", "Dry Quays nexus"],
		"iltara_nexus": ["N", "Iltara nexus"],
		"iltara_harbor_registrar": ["R", "Harbor clerk"],
		"iltara_harbor_overlook": ["H", "Harbor overlook"],
		"iltara_breakwater_steps": ["B", "Breakwater steps"],
		"iltara_breakwater_return": ["R", "Harbor steps"],
		"iltara_breakwater_sentry": ["S", "Maintenance sentry"],
		"iltara_breakwater_relay": ["P", "Breakwater relay"],
		"iltara_aqueduct_gate": ["A", "Aqueduct gate"],
		"iltara_aqueduct_intake": ["I", "Aqueduct intake"],
		"iltara_aqueduct_gauge": ["G", "Tide gauge"],
		"iltara_aqueduct_coil": ["C", "Return coil"],
		"iltara_aqueduct_aperture": ["R", "Aqueduct rift"],
		"iltara_aqueduct_return": ["A", "Rift return anchor"],
		"iltara_aqueduct_plate": ["P", "Survey plate"],
		"iltara_survey_jetty": ["J", "Survey jetty"],
		"survey_station_landing": ["L", "Boat landing"],
		"survey_station_harbor_receiver": ["H", "Harbor receiver"],
		"survey_station_upland_receiver": ["U", "Upland receiver"],
		"survey_station_switch": ["P", "Power switch"],
		"survey_station_bridge": ["B", "Service bridge"],
		"survey_station_stair": ["S", "Maintenance stair"],
		"survey_station_records": ["R", "Records room"],
		"upland_observatory_entry": ["R", "Ridge path to the survey station"],
		"upland_observatory_band_scope": ["B", "Band scope"],
		"upland_observatory_ring_scope": ["S", "Ring scope"],
		"upland_observatory_chart": ["C", "Chart desk"],
		"upland_observatory_door": ["D", "Dome shutter"],
		"upland_observatory_lens": ["L", "Dome lens"],
		"meridian_vault_hatch": ["H", "Hatch to the observatory"],
		"meridian_vault_seal": ["S", "Dispatch room seal"],
		"meridian_vault_dispatch": ["D", "Dispatch terminal"],
		"iltara_north_road": ["N", "North Road"],
		"north_meridian_landing": ["L", "Relay landing"],
		"north_meridian_ramp": ["R", "Loading ramp"],
		"north_meridian_switchboard": ["S", "Switchboard"],
		"north_meridian_gallery": ["G", "Relay gallery"],
		"north_meridian_shelter": ["H", "Survey shelter"],
		"riftwatch_trail": ["T", "Survey trail to the relay"],
		"riftwatch_tether": ["A", "Safety tether"],
		"riftwatch_near_pad": ["N", "Near rift pad"],
		"riftwatch_far_pad": ["F", "Far rift pad"],
		"riftwatch_exposed": ["!", "Exposed walkway"],
		"riftwatch_receiver": ["R", "Far-bank receiver"],
		"fractured_causeway_cairn": ["C", "Survey cairn"],
		"fractured_causeway_break": ["B", "Fractured span"],
		"fractured_causeway_imprint": ["I", "Eastern imprint marker"],
		"iltara_anchorhouse_lift": ["L", "Anchorhouse service lift"],
		"anchorhouse_causeway_trail": ["T", "Trail to the Fractured Causeway"],
		"anchorhouse_lift": ["L", "Service lift to Iltara"],
		"anchorhouse_home": ["H", "Home anchor"],
		"anchorhouse_test_pad": ["P", "Outbound test pad"],
		"anchorhouse_cradle": ["C", "Far cradle"],
		"anchorhouse_stamp": ["S", "Stamping plate"],
		"iltara_vision_return": ["R", "Return anchor"],
		"iltara_vision_signal": ["S", "Return signal"],
		"iltara_vision_crossing": ["=", "Vision crossing"],
		"iltara_vision_engine": ["E", "Star-engine imprint"],
		"sink_star_engine_hatch": ["H", "Star-engine hatch"],
		"star_engine_vault_return": ["H", "Return hatch"],
		"star_engine_ground": ["G", "Return conduit"],
		"star_engine_feed": ["F", "Auxiliary feed"],
		"star_engine_crossing": ["=", "Diagnostics gantry"],
		"star_engine_survey": ["S", "Survey station"],
		"convergence_recall": ["R", "Recall plate"],
		"convergence_beacon": ["B", "Trial beacon"]
	}
	for y in range(int(layout.get("height", 0))):
		for x in range(int(layout.get("width", 0))):
			var cell := Vector2i(x, y)
			var tile: Button = OpeningIsometricTile.new() if use_isometric else Button.new()
			tile.name = "CampaignTile%d_%d" % [x, y]
			tile.custom_minimum_size = Vector2(44, 44)
			if use_isometric:
				tile.call("configure_depth", x + y)
				tile.focus_entered.connect(_reveal_ekur_target.bind(tile))
				tile.scale = Vector2.ONE * float(_map_grid.call("board_scale"))
				tile.position = _map_grid.call("cell_position", cell)
			tile.text = "·"
			tile.tooltip_text = "Move to %d, %d" % [x + 1, y + 1]
			for id in marks:
				if _coordinate(anchors.get(id, {})) == cell:
					tile.text = marks[id][0]
					tile.tooltip_text = marks[id][1]
			for blocked in layout.get("blocked_cells", []):
				if _coordinate(blocked) == cell:
					tile.text = "×"
					tile.tooltip_text = "Blocked"
			tile.set_meta("caption", tile.text)
			tile.set_meta("base_tooltip", tile.tooltip_text)
			tile.pressed.connect(_move_party.bind(cell))
			_tiles[cell] = tile
			_map_grid.add_child(tile)

func _reveal_ekur_target(tile: Control) -> void:
	await get_tree().process_frame
	if not is_instance_valid(tile) or not tile.has_focus():
		return
	if not is_instance_valid(_opening_board_scroll):
		return
	_opening_board_scroll.ensure_control_visible(tile)
	_opening_scroll.ensure_control_visible(_opening_board_scroll)
	await get_tree().process_frame
	if not is_instance_valid(tile) or not tile.has_focus() or not is_instance_valid(_opening_board_scroll):
		return
	var target := tile.get_global_rect()
	var viewport := _opening_board_scroll.get_global_rect()
	var right_excess := target.end.x - viewport.end.x + 1.0
	var left_excess := viewport.position.x - target.position.x + 1.0
	if right_excess > 0.0:
		_opening_board_scroll.scroll_horizontal += ceili(right_excess)
	elif left_excess > 0.0:
		_opening_board_scroll.scroll_horizontal -= ceili(left_excess)

func _refresh_opening() -> void:
	var active: bool = _checkpoint["encounter"].get("status") == "active"
	var archive_painted: bool = active and _checkpoint["encounter"].get("id", "") == ArchiveEncounter.ID
	var opening_painted: bool = not active and _checkpoint.get("zone", "") == "origin" and _origin_map.get("area_id", "") == ArchiveEncounter.AREA_ID
	var archive_wide := archive_painted and get_viewport_rect().size.x >= 1200.0
	if not archive_wide:
		_archive_overlay.detach()
	var frame := _layout.get_parent() as MarginContainer
	var horizontal_margin := 2 if archive_painted or opening_painted else 20
	_layout.custom_minimum_size.x = maxf(300.0, get_viewport_rect().size.x - 20.0) if opening_painted and get_viewport_rect().size.x < 700.0 else 300.0
	frame.add_theme_constant_override("margin_left", horizontal_margin)
	frame.add_theme_constant_override("margin_right", horizontal_margin)
	_layout.add_theme_constant_override("separation", 0 if archive_painted else 12)
	_map_grid.visible = not active
	if is_instance_valid(_opening_board_scroll):
		_opening_board_scroll.visible = not active
	_mentor.visible = not active
	_return.visible = not active
	_combat.visible = active
	_level_up.show_party(_campaign, _checkpoint)
	_crafting_panel.show_supply(_campaign, _checkpoint)
	_shop_panel.show_shop(_campaign, _checkpoint)
	_storage_panel.show_storage(_campaign, _checkpoint)
	if active:
		var encounter_title := _encounter_heading(str(_checkpoint["encounter"]["id"]))
		_heading.text = "The Archive Gate" if encounter_title.is_empty() else encounter_title
		match _checkpoint["encounter"]["id"]:
			ArchiveEncounter.TRIAL_ID:
				_description.text = "The Warden’s Ledger construct guards the practice court. Work as a party to disable it."
			ArchiveEncounter.AMBUSH_ID:
				_description.text = "An ambusher steps out from behind a bridge pier and demands the archive copies. Subdue the ambusher to secure the crossing."
			ArchiveEncounter.CUSTODIAN_ID:
				_description.text = "The maintenance construct sweeps two tiles along a clear row or column. Use the gantry braces to break its line of sight."
			ArchiveEncounter.SEAL_BAILIFF_ID:
				_description.text = "The Bailiff threatens three tiles along a clear row or column. Close in behind the file racks."
			ArchiveEncounter.QUAY_ID:
				_description.text = "Use the cargo stacks to cover the approach to the Pressure Agent."
			ArchiveEncounter.MARAUDER_ID:
				_description.text = "Fallen timber narrows the approaches. Use the open trail to reach the camp's sentry."
			ArchiveEncounter.ASH_BOUND_ID:
				_description.text = "Collapsed shelves cut off the side aisles near the east vault."
			ArchiveEncounter.BREAKWATER_ID:
				_description.text = "Move along the dry seawall to avoid the surging channels."
			ArchiveEncounter.MERIDIAN_SEALKEEPER_ID:
				_description.text = "Reroute backup power through the marked relay to drop the shield."
			ArchiveEncounter.CAUSEWAY_ECHO_ID:
				_description.text = "Secure both anchors on the board before dispelling the Echo."
			ArchiveEncounter.CALITHA_ARRAY_GUARD_ID:
				var relay: Dictionary = _checkpoint["encounter"].get("grid", {})
				if relay.get("restored", false):
					_description.text = "The guard’s shield is down. Get in range and strike."
				else:
					_description.text = "Reroute backup power through the marked relay to drop the guard’s shield."
			ArchiveEncounter.STONEBRIAR_TOLL_RAIDER_ID:
				_description.text = "Clear the rubble marked R from an adjacent tile to reach the raider."
			Wilderness.GROVE_ID:
				_description.text = "Follow the open trail around the fallen timber to reach the marauder."
			Wilderness.PATROL_ID:
				_description.text = "Use the timber and rubble to cover the approach along the ridge."
			_:
				_description.text = "A Pressure Agent bars the Lower Archive under a disputed seal. Move close and weaken the agent, then disarm them."
		_feedback.text = ""
		_engage.hide()
		_warden.hide()
		_trial.hide()
		_stair.hide()
		_bridge_audit.hide()
		_return_current.hide()
		_lockkeeper.hide()
		_water_writ.hide()
		_counterseal.hide()
		_canal_dispatch.hide()
		_dry_quays.hide()
		_cedar_spine.hide()
		_sink.hide()
		_nexus_panel.hide()
		_vision_panel.hide()
		_star_engine_panel.hide()
		_convergence_trial_panel.hide()
		_archive_accord_panel.hide()
		_act_two_signal.hide()
		_breakwater_panel.hide()
		_aqueduct_panel.hide()
		_survey_station_panel.hide()
		_observatory_panel.hide()
		_meridian_vault_panel.hide()
		_north_relay.hide()
		_riftwatch.hide()
		_riftwatch_pulse.hide()
		_causeway_panel.hide()
		_anchorhouse.hide()
		_comparison_panel.hide()
		_review_panel.hide()
		_collider_expedition_panel.hide()
		_collider_calibration_panel.hide()
		_aurelion_panel.hide()
		_varrak_panel.hide()
		_calitha_panel.hide()
		_spare_array_panel.hide()
		_stonebriar_waybill_panel.hide()
		_asterion_procession_panel.hide()
		_veilcourt_petition_panel.hide()
		_astral_court_panel.hide()
		_homeward_accord_panel.hide()
		_first_dispatch_panel.hide()
		_echo_dispatch_panel.hide()
		_accord_circuit_panel.hide()
		_lock_gate.hide()
		_steam_control.hide()
		_engine_lift.hide()
		_custodian.hide()
		_coolant.hide()
		_activation.hide()
		_service_platform.hide()
		_briefing.hide()
		_refresh_equipment([])
		_combat.show_turn(_checkpoint)
		if archive_wide:
			var board: Control = _combat.get("_board")
			var info: Array[Control] = [_heading, _description, _combat.get("_turn"), _combat.get("_roster"), _combat.get("_events")]
			var actions: Array[Control] = [_combat.get("_strike"), _combat.get("_special_attack"), _combat.get("_mark_target"), _combat.get("_rally")]
			var aid: Dictionary = _combat.get("_field_aid_buttons")
			for member in ["hero", "companion"]:
				actions.append(aid[member])
			actions.append_array([_combat.get("_reroute"), _combat.get("_clear_rubble"), _combat.get("_guard"), _combat.get("_details_toggle"), _combat.get("_motion_toggle")])
			_archive_overlay.attach(board, info, actions)
			_archive_overlay.sync()
		if _combat.focused_inset_action() != null:
			_reveal_inset_combat_action()
		return
	var zone: String = _checkpoint["zone"]
	var map := _origin_map
	match zone:
		Campaign.CANAL_ZONE:
			map = Campaign.CANAL_MAP
			_heading.text = "Canal Rings"
			_description.text = "A narrow bridge crosses the first ring of the canal. The far-bank lock controls access to the engine lift."
		SummitRoute.ZONE:
			map = SummitRoute.MAP
			_heading.text = "Summit & Celestial Engine"
			_description.text = SUMMIT_WARNING
		Lockkeeper.ZONE:
			map = Lockkeeper.MAP
			_heading.text = "Lower Pump Gallery"
			_description.text = "An intake walkway leads to the drain bypass. The watch platform is beyond the pump aisle."
		WaterWrit.ZONE:
			map = WaterWrit.MAP
			_heading.text = "Canal Records Office"
			_description.text = "The relief and freight gates lead to the same register. The filed writ decides where the far passage opens."
		Counterseal.ZONE:
			map = Counterseal.MAP
			_heading.text = "Sealhouse"
			_description.text = "The Bailiff's post guards the passage to the counterseal press."
		CanalDispatch.ZONE:
			map = CanalDispatch.MAP
			_heading.text = CanalDispatch.TITLE
			_description.text = "The berth signal controls the swing gate between the landing and the receiving desks."
		DryQuays.ZONE:
			map = DryQuays.MAP
			_heading.text = "Dry Quays"
			_description.text = "The quay factor keeps watch by the entrance. The loading table stands beyond the mustering yard."
		CedarSpine.ZONE:
			map = CedarSpine.MAP
			_heading.text = "Cedar Spine"
			_description.text = "The trail climbs from the frontier gate to a lookout above the caravan landing."
		Sink.ZONE:
			map = Sink.MAP
			_heading.text = "The Sink"
			_description.text = "The intake ledge overlooks a flooded gallery that leads to the east vault."
		Iltara.ZONE:
			map = Iltara.MAP
			_heading.text = "Iltara Harbor Court"
			_description.text = "The harbor court overlooks a provincial capital downriver on Nibiru."
		Breakwater.ZONE:
			map = Breakwater.MAP
			_heading.text = "Iltara Breakwater"
			_description.text = "The seawall runs east from the harbor steps to a relay at the waterline."
		Aqueduct.ZONE:
			map = Aqueduct.MAP
			_heading.text = "Iltara Return Aqueduct"
			_description.text = "A collapsed channel cuts the intake off from the old survey chamber."
		SurveyStation.ZONE:
			map = SurveyStation.MAP
			_heading.text = "Upstream Survey Station"
			_description.text = "Two receivers overlook the weir. The station records lie across the channel."
		Observatory.ZONE:
			map = Observatory.MAP
			_heading.text = "Iltara Upland Observatory"
			_description.text = "The scopes flank an old chart desk. The dome stands on the far side of its shutter."
		MeridianVault.ZONE:
			map = MeridianVault.MAP
			_heading.text = "Meridian Vault"
			_description.text = "The sealed dispatch room lies beyond a guarded bulkhead."
		NorthRelay.ZONE:
			map = NorthRelay.MAP
			_heading.text = "North Meridian Relay"
			_description.text = "A gallery links the relay landing to the survey shelter across the channel."
		Riftwatch.ZONE:
			map = Riftwatch.MAP
			_heading.text = "Riftwatch Outpost"
			_description.text = "An unstable rift divides the outpost. The far-bank receiver overlooks the exposed walkway."
		Causeway.ZONE:
			map = Causeway.MAP
			_heading.text = "Fractured Causeway"
			_description.text = "A broken span separates the survey cairn from the eastern imprint marker."
		Anchorhouse.ZONE:
			map = Anchorhouse.MAP
			_heading.text = "Meridian Anchorhouse"
			_description.text = "A sealed partition separates the home test pad from the far cradle."
		Expedition.ZONE:
			map = _campaign.collider_destination_map(_checkpoint)
			_heading.text = map["display_name"]
			_description.text = "The Collider opens onto a marked arrival lane. The return beacon leads back to the Meridian Anchorhouse."
		Procession.ZONE:
			map = Procession.MAP
			_heading.text = "Asterion Oracle Precinct"
			_description.text = "The steward reviews permits between the stoa and the watch station. Two gated lanes lead east to the shrine."
		Petition.ZONE:
			map = Petition.MAP
			_heading.text = "Veilcourt Witness Gallery"
			_description.text = "The paired arches span the veil between the hearing bench and the far alcove."
		Court.ZONE:
			map = Court.MAP
			_heading.text = "Reflection Court"
			_description.text = "Court mirrors reveal a second layer of the chamber. Each layer holds part of the docket."
		Therapy.ZONE:
			map = Therapy.MAP
			_heading.text = "Therapy Wards"
			_description.text = "The switchboard controls the therapy cell and records ward. The isolation ward lies beyond the middle gate."
		RiftVision.ZONE:
			map = RiftVision.MAP
			_heading.text = "Vision of the Buried Engine"
			_description.text = "Across a broken causeway, a star-engine is set into the rock."
		StarEngine.ZONE:
			map = StarEngine.MAP
			_heading.text = "Buried Star-Engine"
			_description.text = "An auxiliary feed powers the gantry leading to the sealed engine chamber."
		ConvergenceTrial.ZONE:
			map = ConvergenceTrial.MAP
			_heading.text = "Return Calibration Chamber"
			_description.text = "A trail of signal lamps connects the recall plate to a beacon across the chamber."
		_:
			_heading.text = str(_checkpoint["origin"]["resolved_starting_area_name"])
			_description.text = str(_origin_map["opening_scene_beat"])
			if zone == "origin" and _checkpoint["travel"]["mentor_met"] and _checkpoint["travel"]["safe_return_marked"]:
				_description.text = "Mentor met. Return route marked."
	var map_key: String = map["area_id"] if zone == Expedition.ZONE else zone
	if _active_map_key != map_key:
		_active_map_key = map_key
		_build_map(map)
	_mentor.visible = zone == "origin"
	_return.visible = zone == "origin"
	_feedback.text = "%s and %s" % [_checkpoint["hero"]["name"], _checkpoint["companion"]["name"]]
	_refresh_map()

const OpeningBoardArtSlots = preload("res://src/visual/OpeningBoardArtSlots.gd")

func _refresh_map() -> void:
	var travel: Dictionary = _checkpoint["travel"]
	var cell := _coordinate(travel["cell"])
	var zone: String = _checkpoint["zone"]
	var witness := _coordinate(_checkpoint["veilcourt_petition"]["witness_cell"])
	var at_aurelion := Campaign.at_aurelion_gate(_checkpoint)
	var at_varrak := Campaign.at_varrak_crucible(_checkpoint)
	var at_calitha := Campaign.at_calitha_station(_checkpoint)
	var canal := zone == Campaign.CANAL_ZONE
	var route: Dictionary = _checkpoint["summit_route"]
	var returned: bool = _checkpoint["conflict"].get("returned", false)
	var conflict_cell := _coordinate(_origin_map.get("spawn_anchors", {}).get("first_conflict", {}))
	var relay_progress: Dictionary = _checkpoint["north_meridian_relay"]
	var crew_cell := _coordinate(relay_progress["crew_cell"])
	var riftwatch_progress: Dictionary = _checkpoint["riftwatch_outpost"]
	var lift_open := Anchorhouse.lift_available(_checkpoint["meridian_anchorhouse"])
	var first_choice: Button
	for position in _tiles:
		var tile: Button = _tiles[position]
		var delta: Vector2i = (position - cell).abs()
		_unmark_tile(tile)
		tile.text = str(tile.get_meta("caption"))
		if position == cell:
			_mark_party_tile(tile)
		if returned and zone == "origin":
			if position == conflict_cell:
				if position != cell:
					tile.text = "W"
				tile.tooltip_text = "Warden checkpoint"
			elif position == Campaign.TRIAL_CELL:
				if position != cell:
					tile.text = "T"
				tile.tooltip_text = "Practice court"
			elif position == Campaign.STAIR_CELL:
				if position != cell:
					tile.text = "S"
				tile.tooltip_text = "Canal stair"
			elif position == Sink.EXTERIOR:
				if position != cell:
					tile.text = "S"
				tile.tooltip_text = "Stair to the Sink" if _checkpoint["cedar_spine"]["reported"] else "Stair to the Sink. Report the Cedar Spine expedition for clearance."
		tile.disabled = delta.x + delta.y != 1 or tile.text == "×"
		if canal and position == Campaign.BRIDGE_CELL:
			tile.disabled = tile.disabled or not Campaign.canal_step_allowed(_checkpoint, position)
			if Campaign.ambush_status(_checkpoint) == "won":
				tile.tooltip_text = "Canal bridge"
			elif _checkpoint["canal"]["clearance"]:
				tile.tooltip_text = "Cross the bridge · Ambush risk"
			else:
				tile.tooltip_text = "Bridge closed pending audit"
		if canal and position == SummitRoute.VENT_CELL and not route["lock_open"]:
			tile.disabled = true
			tile.tooltip_text = "Open the far-bank lock gate first"
		elif canal and position == SummitRoute.LIFT_CELL:
			tile.text = "!" if route["lock_open"] and not route["steam_diverted"] else tile.text
			tile.tooltip_text = "Live steam · Forced retreat to the lock gate" if not route["steam_diverted"] else "Engine lift"
		elif zone == SummitRoute.ZONE and position == SummitRoute.ENGINE_CELL and not Campaign.summit_step_allowed(_checkpoint, position):
			tile.disabled = true
			tile.tooltip_text = "The Custodian guards the engine approach"
		if zone == Lockkeeper.ZONE and position == Lockkeeper.FLOODED_AISLE:
			if not Lockkeeper.step_allowed(_checkpoint["missing_lockkeeper"], position):
				tile.disabled = true
				tile.text = "~"
				tile.tooltip_text = "Flooded aisle. Open the drain bypass."
			else:
				tile.tooltip_text = "Drained aisle"
		if zone == WaterWrit.ZONE:
			var can_enter := WaterWrit.step_allowed(_checkpoint["water_writ"], position)
			tile.disabled = tile.disabled or not can_enter
			if position in WaterWrit.GATES.values():
				tile.tooltip_text = "Authorized passage gate" if can_enter else "Passage gate. Requires the matching authorization."
			var hearing_open: bool = _checkpoint["convergence_return"] == ConvergenceTrial.FILED and not Campaign.ekur_act_i_complete(_checkpoint)
			if position == WaterWrit.FREIGHT_TALLY:
				tile.tooltip_text = "Home Order petition" if hearing_open else "Freight tally"
			elif position == WaterWrit.RELIEF_ROSTER:
				tile.tooltip_text = "Household delegates" if hearing_open else "Relief roster"
		if zone == Counterseal.ZONE and position == Counterseal.PRESS_GATE:
			var press_open := Campaign.counterseal_step_allowed(_checkpoint, position)
			tile.disabled = tile.disabled or not press_open
			tile.tooltip_text = "Press gate" if press_open else "The Seal Bailiff guards the press gate"
		if zone == CanalDispatch.ZONE and position == CanalDispatch.SWING_GATE:
			var gate_open := CanalDispatch.step_allowed(_checkpoint["canal_dispatch"], position)
			tile.disabled = tile.disabled or not gate_open
			tile.tooltip_text = "Depot swing gate" if gate_open else "Raise the berth signal to open the gate"
		if zone == DryQuays.ZONE and not Campaign.dry_quays_step_allowed(_checkpoint, position):
			tile.disabled = true
			if tile.text != "×":
				tile.tooltip_text = "The Pressure Agent holds the loading table"
		if zone == DryQuays.ZONE and position == DryQuays.CEDAR_GATE and Campaign.dry_quays_step_allowed(_checkpoint, position):
			tile.tooltip_text = "Cedar frontier gate" if _checkpoint["dry_quays"]["manifest_reported"] else "Cedar frontier gate. Report the cargo manifest for clearance."
		if zone == CedarSpine.ZONE:
			var trail_open := Campaign.cedar_spine_step_allowed(_checkpoint, position)
			tile.disabled = tile.disabled or not trail_open
			if position == CedarSpine.CAMP:
				tile.tooltip_text = "Marauder camp" if trail_open else "Chart the caravan trail from the ridge lookout"
			var wilderness_id := Wilderness.anchor_at(position)
			if not wilderness_id.is_empty():
				var landmark := "Cedar grove" if wilderness_id == Wilderness.GROVE_ID else "Ridge patrol trail"
				var wilderness_status := Campaign.cedar_wilderness_status(_checkpoint, wilderness_id)
				match wilderness_status:
					Wilderness.READY:
						tile.tooltip_text = landmark + " · Encounter available"
					Wilderness.QUIET:
						tile.tooltip_text = landmark + " · Quiet"
					Wilderness.FRIENDLY:
						tile.tooltip_text = landmark + " · Friendly patrol"
					_:
						tile.tooltip_text = landmark
		if zone == Sink.ZONE:
			tile.disabled = tile.disabled or not Campaign.sink_step_allowed(_checkpoint, position)
			if position == Sink.GALLERY:
				tile.tooltip_text = "Drained gallery" if _checkpoint["sink"]["gallery_drained"] else "Flooded gallery. Open the drain before crossing."
		if zone == Iltara.ZONE and position == Iltara.NORTH_ROAD:
			tile.tooltip_text = "North Road to the relay" if _checkpoint["meridian_vault"]["filed"] else "North Road. File the Meridian dispatch first."
		if zone == Iltara.ZONE and position == Iltara.SURVEY_JETTY:
			tile.tooltip_text = "Survey jetty" if _checkpoint["iltara_aqueduct"] == Aqueduct.FILED else "Survey jetty. File the aqueduct survey first."
		if zone == Iltara.ZONE and position == Iltara.AQUEDUCT_GATE:
			tile.tooltip_text = "Aqueduct gate" if _checkpoint["breakwater"]["reported"] else "Aqueduct gate. File the breakwater findings first."
		if zone == Iltara.ZONE and position == Iltara.OVERLOOK:
			if Campaign.iltara_vision_action(_checkpoint, position) == RiftVision.ENTER:
				tile.tooltip_text = "Rift at the harbor overlook"
				if position != cell:
					tile.text = "!"
			else:
				tile.tooltip_text = "Harbor overlook"
		if zone == RiftVision.ZONE:
			var crossing_open := Campaign.iltara_vision_step_allowed(_checkpoint, position)
			tile.disabled = tile.disabled or not crossing_open
			if position == RiftVision.CROSSING:
				tile.tooltip_text = "Vision crossing" if crossing_open else "Trace the return signal to steady the crossing"
		if zone == Sink.ZONE and position == Sink.STAR_ENGINE_HATCH:
			tile.tooltip_text = "Star-engine hatch" if _checkpoint["iltara_vision"] == RiftVision.REPORTED else "Sealed maintenance hatch"
		if zone == StarEngine.ZONE:
			var gantry_open := Campaign.star_engine_step_allowed(_checkpoint, position)
			tile.disabled = tile.disabled or not gantry_open
			if position == StarEngine.CROSSING:
				tile.tooltip_text = "Diagnostics gantry" if gantry_open else "The gantry needs a stable auxiliary feed"
		if zone == Breakwater.ZONE:
			var passage_open := Campaign.breakwater_step_allowed(_checkpoint, position)
			tile.disabled = tile.disabled or not passage_open
			if position == Breakwater.RELAY_CELL and not passage_open:
				tile.tooltip_text = "The sentry guards the relay"
			elif position == Breakwater.RELAY_CELL:
				tile.tooltip_text = "Breakwater relay"
		if zone == SurveyStation.ZONE:
			var survey: Dictionary = _checkpoint["iltara_survey_station"]
			var passage_open := SurveyStation.step_allowed(survey, position)
			tile.disabled = tile.disabled or not passage_open
			if position == SurveyStation.SERVICE_BRIDGE:
				tile.tooltip_text = "Service bridge · River markers lit" if passage_open else "Service bridge · Raised"
			elif position == SurveyStation.MAINTENANCE_STAIR:
				tile.tooltip_text = "Maintenance stair · Raised" if passage_open else "Maintenance stair · Submerged"
			elif position == SurveyStation.RECORDS:
				if survey["filed"]:
					tile.tooltip_text = "Records room · Ridge path to the upland observatory"
				else:
					tile.tooltip_text = "Records room" if passage_open else "Records room · Route the station battery to cross"
		if zone == Observatory.ZONE:
			var dome_open := Observatory.step_allowed(_checkpoint["iltara_observatory"], position)
			tile.disabled = tile.disabled or not dome_open
			if position == Observatory.DOME_DOOR:
				tile.tooltip_text = "Dome shutter · Open" if dome_open else "Dome shutter · Match both scope readings at the chart desk"
			elif position == Observatory.DOME_LENS and _checkpoint["iltara_observatory"]["filed"]:
				tile.tooltip_text = "Dome lens · Meridian Vault hatch"
		if zone == MeridianVault.ZONE:
			var seal_open := Campaign.meridian_vault_step_allowed(_checkpoint, position)
			tile.disabled = tile.disabled or not seal_open
			if position == MeridianVault.DISPATCH_CELL:
				tile.tooltip_text = "Dispatch terminal" if seal_open else "The Sealkeeper guards the dispatch terminal"
		if zone == NorthRelay.ZONE:
			tile.tooltip_text = tile.get_meta("base_tooltip")
			if tile.text != "×" and not NorthRelay.step_allowed(relay_progress["stage"], position):
				tile.disabled = true
				tile.tooltip_text = "Isolate the damaged feed at the switchboard"
			if relay_progress["stage"] == NorthRelay.ESCORTING and position == crew_cell:
				if position != cell:
					tile.text = "C"
				tile.tooltip_text = "Escorted survey crew"
			elif position == NorthRelay.SHELTER and relay_progress["stage"] == NorthRelay.FILED:
				tile.tooltip_text = "Survey shelter · Trail to Riftwatch Outpost"
		if zone == Riftwatch.ZONE and position == Riftwatch.EXPOSED_TILE:
			tile.tooltip_text = "Exposed walkway. The tether will pull you back during a surge." if riftwatch_progress["surging"] else "Exposed walkway. Quiet enough to cross."
		if zone == Riftwatch.ZONE and position == Riftwatch.RECEIVER and riftwatch_progress["stage"] == Riftwatch.FILED:
			tile.tooltip_text = "Far-bank receiver · Trail to the Fractured Causeway"
		if zone == Causeway.ZONE:
			var span_open := Campaign.fractured_causeway_step_allowed(_checkpoint, position)
			tile.disabled = tile.disabled or not span_open
			if position == Causeway.IMPRINT_CELL:
				if _checkpoint["fractured_causeway"]["filed"]:
					tile.tooltip_text = "Eastern imprint marker · Trail to Meridian Anchorhouse"
				else:
					tile.tooltip_text = "Eastern imprint marker" if span_open else "The Echo holds the eastern span"
		if zone == Anchorhouse.ZONE:
			tile.tooltip_text = tile.get_meta("base_tooltip")
			if _checkpoint["collider_calibration"]["stage"] == Calibration.TUNING:
				var relay_id := Calibration.relay_at(position)
				if not relay_id.is_empty():
					var relay_name: String = Calibration.RELAYS[relay_id]["name"]
					if position != cell:
						tile.text = relay_name.left(2)
					tile.tooltip_text = "%s calibration relay" % relay_name
		if (zone == Iltara.ZONE and position == Iltara.ANCHORHOUSE_LIFT) or (zone == Anchorhouse.ZONE and position == Anchorhouse.LIFT):
			tile.tooltip_text = "Anchorhouse service lift" if lift_open else "Service lift · Requires a verified return trace"
		if zone == Procession.ZONE:
			tile.tooltip_text = tile.get_meta("base_tooltip")
			var procession: Dictionary = _checkpoint["asterion_procession"]
			if tile.text != "×" and not Procession.precinct_step_allowed(procession, position):
				tile.disabled = true
				tile.tooltip_text = "The steward must issue a permit" if procession["decision"].is_empty() else "This gate stayed closed under the issued permit"
		if zone == Petition.ZONE:
			tile.tooltip_text = tile.get_meta("base_tooltip")
			if position == witness:
				if position != cell:
					tile.text = "W"
				tile.tooltip_text = "Escorted Veilcourt witness"
		if at_aurelion:
			tile.tooltip_text = tile.get_meta("base_tooltip")
			if tile.text != "×" and not Aurelion.step_allowed(_checkpoint["aurelion_beacon"], position):
				tile.disabled = true
				tile.tooltip_text = "Charge the wayfinding prism to open the light bridge"
		if at_varrak and Varrak.is_grate(position):
			tile.tooltip_text = tile.get_meta("base_tooltip")
			if not Varrak.step_allowed(_checkpoint["varrak_furnace_watch"], position):
				tile.disabled = true
				tile.tooltip_text = "Hot furnace grate. Open the quench vent to cross."
		if at_calitha and tile.text != "×":
			tile.tooltip_text = tile.get_meta("base_tooltip")
			if not Calitha.step_allowed(_checkpoint["calitha_quiet_signal"], position):
				tile.disabled = true
				tile.tooltip_text += " · Power required"
			elif not Campaign.calitha_shortcut_step_allowed(_checkpoint, position):
				tile.disabled = true
				tile.tooltip_text += " · Spare array certification required"
			elif position == SpareArray.SERVICE_HATCH:
				tile.tooltip_text += " · Entrance to the Therapy Wards"
			elif position == Calitha.RESERVE_RACK and Campaign.calitha_relief_ready(_checkpoint):
				tile.tooltip_text += " · Crew berths powered" if _checkpoint["calitha_relief"] == Relief.DELIVERED else " · Crew berths awaiting relief"
		if zone == Therapy.ZONE and tile.text != "×":
			tile.tooltip_text = tile.get_meta("base_tooltip")
			if not Therapy.step_allowed(_checkpoint["calitha_therapy_wards"], position):
				tile.disabled = true
				tile.tooltip_text += " · Balance both ward feeds" if position.y == Therapy.ISOLATION_GATE.y else " · Route power at the switchboard"
		if zone == Court.ZONE and tile.text != "×":
			tile.tooltip_text = tile.get_meta("base_tooltip")
			if not Court.step_allowed(_checkpoint["astral_reflection_court"], position):
				tile.disabled = true
				tile.tooltip_text += " · Hidden in this layer"
		if position == Court.STAIR and Campaign.at_veilcourt_arrival(_checkpoint) and not Campaign.astral_route_ready(_checkpoint):
			tile.tooltip_text = "Reflection Court stair · Requires the filed petition, calibration, and level %d" % Expedition.ACT_IV_LEVEL
		if zone == "origin" and _origin_map.get("area_id", "") == ArchiveEncounter.AREA_ID:
			var art_mentor := _coordinate(_origin_map.get("spawn_anchors", {}).get("mentor", {}))
			var art_sprite := "hero" if position == cell else ("mentor" if position == art_mentor else "")
			var art_terrain := "blocker" if str(tile.get_meta("caption")) == char(215) else "floor"
			OpeningBoardArtSlots.assign(tile, art_terrain, art_sprite, "move" if not tile.disabled else "", position.x + 2 * position.y)
		else:
			OpeningBoardArtSlots.clear(tile)
		# Blocked and non-adjacent tiles are not keyboard destinations.
		tile.focus_mode = Control.FOCUS_NONE if tile.disabled else Control.FOCUS_ALL
		if first_choice == null and not tile.disabled:
			first_choice = tile
	if _map_grid is OpeningIsometricBoard:
		_map_grid.call("update_focus", _tiles)
	var mentor_cell := _coordinate(_origin_map.get("spawn_anchors", {}).get("mentor", {}))
	var return_cell := _coordinate(_origin_map.get("spawn_anchors", {}).get("safe_return", {}))
	var status := Campaign.encounter_status(_checkpoint, ArchiveEncounter.ID)
	var won := status == "won"
	_mentor.disabled = cell != mentor_cell or travel["mentor_met"]
	_return.text = "Confirm safe return" if won else "Mark the route back"
	_return.disabled = cell != return_cell or (returned if won else not travel["mentor_met"] or travel["safe_return_marked"])
	_engage.visible = zone == "origin" and _origin_map.get("area_id") == ArchiveEncounter.AREA_ID and travel["safe_return_marked"] and not won
	_engage.disabled = cell != conflict_cell
	_engage.text = "Retry the archive encounter" if status in ["defeated", "withdrawn"] else "Confront the Pressure Agent"
	_refresh_warden(cell, conflict_cell, returned, zone)
	var bridge: Dictionary = _checkpoint["canal"]
	_bridge_audit.visible = canal and not bridge["clearance"]
	_bridge_audit.disabled = cell != Campaign.BRIDGE_AUDIT_CELL
	_bridge_audit.text = "Present the permit again" if bridge["audited"] else "Present the Warden permit"
	var current_action := Campaign.return_current_action(_checkpoint, cell)
	_return_current.visible = not current_action.is_empty()
	_return_current.text = RETURN_CURRENT_CAPTIONS.get(current_action, "")
	var lockkeeper_action := Campaign.missing_lockkeeper_action(_checkpoint, cell)
	_lockkeeper.visible = not lockkeeper_action.is_empty()
	_lockkeeper.text = LOCKKEEPER_CAPTIONS.get(lockkeeper_action, "")
	_water_writ.show_actions(Campaign.water_writ_actions(_checkpoint, cell), _checkpoint["water_writ"])
	var seal_action := Campaign.counterseal_action(_checkpoint, cell)
	_counterseal.visible = not seal_action.is_empty()
	_counterseal.text = COUNTERSEAL_CAPTIONS.get(seal_action, "")
	if seal_action == Counterseal.CHALLENGE and Campaign.encounter_status(_checkpoint, ArchiveEncounter.SEAL_BAILIFF_ID) in ["defeated", "withdrawn"]:
		_counterseal.text = "Retry the Seal Bailiff"
	var dispatch_action := Campaign.canal_dispatch_action(_checkpoint, cell)
	_canal_dispatch.visible = not dispatch_action.is_empty()
	_canal_dispatch.text = CANAL_DISPATCH_CAPTIONS.get(dispatch_action, "")
	var quay_action := Campaign.dry_quays_action(_checkpoint, cell)
	_dry_quays.visible = not quay_action.is_empty()
	_dry_quays.text = DRY_QUAYS_CAPTIONS.get(quay_action, "")
	if quay_action == DryQuays.CONFRONT and Campaign.encounter_status(_checkpoint, ArchiveEncounter.QUAY_ID) in ["defeated", "withdrawn"]:
		_dry_quays.text = "Retry the Quay Pressure Agent"
	var cedar_action := Campaign.cedar_spine_action(_checkpoint, cell)
	_cedar_spine.visible = not cedar_action.is_empty()
	_cedar_spine.text = CEDAR_SPINE_CAPTIONS.get(cedar_action, "")
	if cedar_action == Wilderness.CONFRONT:
		_cedar_spine.text = "Confront the grove marauder" if cell == Wilderness.GROVE_CELL else "Confront the Pressure Front patrol"
	elif cedar_action == CedarSpine.CONFRONT and Campaign.encounter_status(_checkpoint, ArchiveEncounter.MARAUDER_ID) in ["defeated", "withdrawn"]:
		_cedar_spine.text = "Retry the marauder camp encounter"
	var sink_action := Campaign.sink_action(_checkpoint, cell)
	_sink.visible = not sink_action.is_empty()
	_sink.text = SINK_CAPTIONS.get(sink_action, "")
	if sink_action == Sink.CONFRONT and Campaign.encounter_status(_checkpoint, ArchiveEncounter.ASH_BOUND_ID) in ["defeated", "withdrawn"]:
		_sink.text = "Retry the Ash-Bound House encounter"
	_nexus_panel.refresh(_checkpoint, cell)
	var nexus_button := _nexus_panel.first_action()
	_vision_panel.refresh(_checkpoint, cell)
	var vision_button := _vision_panel.first_action()
	_star_engine_panel.refresh(_checkpoint, cell)
	var star_engine_button := _star_engine_panel.first_action()
	_convergence_trial_panel.refresh(_checkpoint, cell)
	var trial_button := _convergence_trial_panel.first_action()
	_archive_accord_panel.refresh(_checkpoint, cell)
	var accord_button := _archive_accord_panel.first_action()
	var signal_action := Campaign.act_two_signal_action(_checkpoint, cell)
	_act_two_signal.visible = not signal_action.is_empty()
	_act_two_signal.text = SIGNAL_CAPTIONS.get(signal_action, "")
	_breakwater_panel.refresh(_checkpoint, cell)
	var breakwater_button := _breakwater_panel.first_action()
	_aqueduct_panel.refresh(_checkpoint, cell)
	var aqueduct_button := _aqueduct_panel.first_action()
	_survey_station_panel.refresh(_checkpoint, cell)
	var station_button := _survey_station_panel.first_action()
	_observatory_panel.refresh(_checkpoint, cell)
	var observatory_button := _observatory_panel.first_action()
	_meridian_vault_panel.refresh(_checkpoint, cell)
	var vault_button := _meridian_vault_panel.first_action()
	var relay_action := Campaign.north_meridian_action(_checkpoint, cell)
	_north_relay.visible = not relay_action.is_empty()
	_north_relay.text = NORTH_RELAY_CAPTIONS.get(relay_action, "")
	var riftwatch_action := Campaign.riftwatch_action(_checkpoint, cell)
	_riftwatch.visible = not riftwatch_action.is_empty()
	_riftwatch.text = RIFTWATCH_CAPTIONS.get(riftwatch_action, "")
	_riftwatch_pulse.visible = zone == Riftwatch.ZONE and riftwatch_progress["stage"] != Riftwatch.UNANCHORED
	if _riftwatch_pulse.visible:
		_riftwatch_pulse.text = _riftwatch_pulse_text(riftwatch_progress)
	_causeway_panel.refresh(_checkpoint, cell)
	var causeway_button := _causeway_panel.first_action()
	var anchorhouse_action := Campaign.meridian_anchorhouse_action(_checkpoint, cell)
	_anchorhouse.visible = not anchorhouse_action.is_empty()
	_anchorhouse.text = ANCHORHOUSE_CAPTIONS.get(anchorhouse_action, "")
	if anchorhouse_action == Anchorhouse.USE_LIFT:
		_anchorhouse.text = "Take the service lift to Iltara" if zone == Anchorhouse.ZONE else "Take the service lift to the Anchorhouse"
	_comparison_panel.refresh(_checkpoint, cell)
	var comparison_button := _comparison_panel.first_action()
	_review_panel.refresh(_campaign, _checkpoint, cell)
	var review_control := _review_panel.first_action()
	_collider_expedition_panel.refresh(_campaign, _checkpoint, cell)
	var expedition_control := _collider_expedition_panel.first_action()
	_collider_calibration_panel.refresh(_checkpoint, cell)
	var calibration_control := _collider_calibration_panel.first_action()
	_aurelion_panel.refresh(_campaign, _checkpoint, cell)
	var aurelion_control := _aurelion_panel.first_action()
	_varrak_panel.refresh(_campaign, _checkpoint, cell)
	var varrak_control := _varrak_panel.first_action()
	_calitha_panel.refresh(_campaign, _checkpoint, cell)
	var calitha_control := _calitha_panel.first_action()
	_spare_array_panel.refresh(_checkpoint, cell)
	var spare_array_control := _spare_array_panel.first_action()
	_stonebriar_waybill_panel.refresh(_checkpoint, cell)
	var waybill_control := _stonebriar_waybill_panel.first_action()
	_asterion_procession_panel.refresh(_campaign, _checkpoint, cell)
	var procession_control := _asterion_procession_panel.first_action()
	_veilcourt_petition_panel.refresh(_campaign, _checkpoint, cell)
	var petition_control := _veilcourt_petition_panel.first_action()
	_astral_court_panel.refresh(_checkpoint, cell)
	var astral_control := _astral_court_panel.first_action()
	_homeward_accord_panel.refresh(_checkpoint, cell)
	var accord_control := _homeward_accord_panel.first_action()
	_first_dispatch_panel.refresh(_campaign, _checkpoint, cell)
	var dispatch_control := _first_dispatch_panel.first_action()
	_echo_dispatch_panel.refresh(_campaign, _checkpoint, cell)
	var echo_control := _echo_dispatch_panel.first_action()
	_accord_circuit_panel.refresh(_campaign, _checkpoint, cell)
	var circuit_control := _accord_circuit_panel.first_action()
	_lock_gate.visible = canal and cell == SummitRoute.LOCK_CELL and not route["lock_open"]
	_steam_control.visible = canal and cell == SummitRoute.VENT_CELL and not route["steam_diverted"]
	var on_landing := zone == SummitRoute.ZONE and cell == SummitRoute.LANDING_CELL
	_engine_lift.visible = on_landing or (canal and cell == SummitRoute.LIFT_CELL)
	_engine_lift.text = "Descend to the Canal Rings" if on_landing else "Take the engine lift"
	var custodian_status := Campaign.encounter_status(_checkpoint, ArchiveEncounter.CUSTODIAN_ID)
	_custodian.visible = zone == SummitRoute.ZONE and cell == SummitRoute.CUSTODIAN_CELL and custodian_status != "won"
	_custodian.text = "Retry the Gantry Custodian" if not custodian_status.is_empty() else "Challenge the Gantry Custodian"
	var engine: Dictionary = _checkpoint["summit"]["engine"]
	var controls_accessible := zone == SummitRoute.ZONE and custodian_status == "won"
	var at_console := controls_accessible and cell == SummitRoute.ENGINE_CELL
	_coolant.visible = controls_accessible and cell == SummitRoute.COOLANT_CELL and not engine["coolant_open"]
	_activation.visible = at_console and not engine["active"]
	_activation.text = "Activate the Celestial Engine" if engine["coolant_open"] else "Attempt activation (surge risk)"
	_service_platform.visible = at_console and engine["active"]
	_refresh_equipment(Campaign.pack_equipment(_checkpoint))
	if _lock_gate.visible:
		_lock_gate.grab_focus()
	elif _steam_control.visible:
		_steam_control.grab_focus()
	elif _engine_lift.visible:
		_engine_lift.grab_focus()
	elif _custodian.visible:
		_custodian.grab_focus()
	elif _coolant.visible:
		_coolant.grab_focus()
	elif _activation.visible:
		_activation.grab_focus()
	elif _service_platform.visible:
		_service_platform.grab_focus()
	elif _lockkeeper.visible:
		_lockkeeper.grab_focus()
	elif _sink.visible:
		_sink.grab_focus()
	elif circuit_control != null:
		circuit_control.grab_focus()
	elif echo_control != null:
		echo_control.grab_focus()
	elif dispatch_control != null:
		dispatch_control.grab_focus()
	elif accord_control != null:
		accord_control.grab_focus()
	elif astral_control != null:
		astral_control.grab_focus()
	elif petition_control != null:
		petition_control.grab_focus()
	elif procession_control != null:
		procession_control.grab_focus()
	elif waybill_control != null:
		waybill_control.grab_focus()
	elif spare_array_control != null:
		spare_array_control.grab_focus()
	elif calitha_control != null:
		calitha_control.grab_focus()
	elif varrak_control != null:
		varrak_control.grab_focus()
	elif aurelion_control != null:
		aurelion_control.grab_focus()
	elif calibration_control != null:
		calibration_control.grab_focus()
	elif expedition_control != null:
		expedition_control.grab_focus()
	elif review_control != null:
		review_control.grab_focus()
	elif comparison_button != null:
		comparison_button.grab_focus()
	elif _anchorhouse.visible:
		_anchorhouse.grab_focus()
	elif causeway_button != null:
		causeway_button.grab_focus()
	elif _riftwatch.visible:
		_riftwatch.grab_focus()
	elif _north_relay.visible:
		_north_relay.grab_focus()
	elif vault_button != null:
		vault_button.grab_focus()
	elif observatory_button != null:
		observatory_button.grab_focus()
	elif station_button != null:
		station_button.grab_focus()
	elif aqueduct_button != null:
		aqueduct_button.grab_focus()
	elif breakwater_button != null:
		breakwater_button.grab_focus()
	elif _act_two_signal.visible:
		_act_two_signal.grab_focus()
	elif accord_button != null:
		accord_button.grab_focus()
	elif trial_button != null:
		trial_button.grab_focus()
	elif star_engine_button != null:
		star_engine_button.grab_focus()
	elif vision_button != null:
		vision_button.grab_focus()
	elif nexus_button != null:
		nexus_button.grab_focus()
	elif _cedar_spine.visible:
		_cedar_spine.grab_focus()
	elif _dry_quays.visible:
		_dry_quays.grab_focus()
	elif _canal_dispatch.visible:
		_canal_dispatch.grab_focus()
	elif _counterseal.visible:
		_counterseal.grab_focus()
	elif _water_writ.first_action() != null:
		_water_writ.first_action().grab_focus()
	elif _return_current.visible:
		_return_current.grab_focus()
	elif _bridge_audit.visible and not _bridge_audit.disabled:
		_bridge_audit.grab_focus()
	elif _warden.visible and not _warden.disabled:
		_warden.grab_focus()
	elif _trial.visible and not _trial.disabled:
		_trial.grab_focus()
	elif _stair.visible and not _stair.disabled:
		_stair.grab_focus()
	elif _engage.visible and not _engage.disabled:
		_engage.grab_focus()
	elif not _mentor.disabled:
		_mentor.grab_focus()
	elif not _return.disabled:
		_return.grab_focus()
	elif first_choice != null:
		first_choice.grab_focus()
	_briefing.visible = travel["mentor_met"]
	if travel["mentor_met"]:
		if won:
			var progression: Dictionary = _checkpoint["progression"]
			var journal := _route_journal(zone) if returned else "The Pressure Agent has yielded. Walk back to the return anchor to close your first oath."
			if zone == Anchorhouse.ZONE and cell == Anchorhouse.HOME_ANCHOR and _checkpoint["homeward_accord"]["stage"] == Accord.UNSTARTED and Campaign.ekur_act_iv_ready(_checkpoint):
				var missing := Accord.missing_bearings(_checkpoint)
				journal += "\nBegin the Homeward Accord at the home anchor." if missing.is_empty() else "\nThe Accord needs filed return bearings from %s." % ", ".join(missing)
			_briefing.text = "%s\nEach party member earned %d XP · Level %d (%d/%d XP)" % [
				journal, progression["xp_per_member"], progression["level"], progression["xp_per_member"], progression["next_level_xp"]
			]
		elif status in ["defeated", "withdrawn"]:
			_briefing.text = "Your party regrouped at the return anchor. Head back to the archive gate when you’re ready to try again."
		elif travel["safe_return_marked"] and _origin_map.get("area_id") == ArchiveEncounter.AREA_ID:
			_briefing.text = "The return anchor is marked. Follow the lower court east to confront the Pressure Agent."
		elif travel["safe_return_marked"]:
			_briefing.text = "The return anchor is marked. Follow the path back to the entry court if you need shelter."
		elif _origin_map.get("area_id") == "nibiru_ekur_nibiru":
			_briefing.text = "The archive seals were changed before dawn. Take this practice vest and learn the way back before you approach the archive."
		else:
			_briefing.text = "Stay on the marked paths. Learn the route back to safety before you approach the conflict edge."

func _move_party(cell: Vector2i) -> void:
	var result := _campaign.move_to(cell)
	if result.get("ok", false):
		_checkpoint = result
		_refresh_opening()
	else:
		if result["errors"].has("bridge_audit_required"):
			_feedback.text = "Present the Warden permit before crossing."
		elif result["errors"].has("far_bank_lock_closed"):
			_feedback.text = "Open the far-bank lock gate to reach the gantry."
		elif result["errors"].has("summit_custodian_blocks_engine"):
			_feedback.text = "Disable the Gantry Custodian to reach the engine."
		else:
			_feedback.text = "The party could not move there."

func _speak_to_mentor() -> void:
	var result := _campaign.meet_mentor()
	if result.get("ok", false):
		_checkpoint = result
		_refresh_map()
	else:
		_feedback.text = "The mentor is out of reach."

func _mark_route_back() -> void:
	var result := _campaign.confirm_archive_return() if Campaign.encounter_status(_checkpoint, ArchiveEncounter.ID) == "won" else _campaign.mark_safe_return()
	if result.get("ok", false):
		_checkpoint = result
		_refresh_map()
	else:
		_feedback.text = "The return could not be saved. Try again at the anchor."

func _engage_archive() -> void:
	_apply_campaign_result(_campaign.enter_archive_conflict())

func _combat_command(actor: String, action: String, destination: Vector2i) -> void:
	var result: Dictionary = _campaign.combat_command(actor, action, destination)
	if result.get("ok", false) and _checkpoint.get("encounter", {}).get("status") == "active" and result.get("encounter", {}).get("id", "") == ArchiveEncounter.ID and result.get("encounter", {}).get("status") != "active" and not _combat._reduce_motion():
		# The result is already saved. Keep only the visual board briefly for the
		# final reaction; all commands stay disabled while it plays.
		_checkpoint = result
		_combat.show_turn(_checkpoint)
		_combat.lock_outcome_controls()
		await get_tree().create_timer(1.0).timeout
		if is_inside_tree() and _checkpoint == result:
			_refresh_opening()
		return
	_apply_campaign_result(result)

func _speak_to_warden() -> void:
	_apply_campaign_result(_campaign.speak_to_warden())

func _begin_warden_trial() -> void:
	_apply_campaign_result(_campaign.begin_warden_trial())

func _use_canal_stair() -> void:
	_apply_campaign_result(_campaign.use_canal_stair())

func _present_bridge_permit() -> void:
	_apply_campaign_result(_campaign.present_bridge_permit())

func _use_return_current() -> void:
	var action := Campaign.return_current_action(_checkpoint, _coordinate(_checkpoint["travel"]["cell"]))
	_apply_campaign_result(_campaign.use_return_current(action))

func _use_missing_lockkeeper() -> void:
	var action := Campaign.missing_lockkeeper_action(_checkpoint, _coordinate(_checkpoint["travel"]["cell"]))
	_apply_campaign_result(_campaign.use_missing_lockkeeper(action))

func _use_water_writ(action: String, confirmed: bool) -> void:
	_apply_campaign_result(_campaign.use_water_writ(action, confirmed))

func _use_counterseal() -> void:
	var action := Campaign.counterseal_action(_checkpoint, _coordinate(_checkpoint["travel"]["cell"]))
	if action == Counterseal.CHALLENGE:
		_bailiff_warning.popup_centered()
		_bailiff_warning.get_cancel_button().grab_focus()
	else:
		_apply_campaign_result(_campaign.use_counterseal(action))

func _use_canal_dispatch() -> void:
	var action := Campaign.canal_dispatch_action(_checkpoint, _coordinate(_checkpoint["travel"]["cell"]))
	if action == CanalDispatch.DEPART:
		var route: String = _checkpoint["water_writ"]["route"]
		_dispatch_warning.dialog_text = "The skiff sails to Outer Sluice Depot.\nBoard again at the landing to\nreturn to %s." % WaterWrit.DESTINATIONS[route]
		_dispatch_warning.popup_centered()
		_dispatch_warning.get_cancel_button().grab_focus()
	else:
		_apply_campaign_result(_campaign.use_canal_dispatch(action))

func _use_dry_quays() -> void:
	var action := Campaign.dry_quays_action(_checkpoint, _coordinate(_checkpoint["travel"]["cell"]))
	if action == DryQuays.CONFRONT:
		_quay_warning.popup_centered()
		_quay_warning.get_cancel_button().grab_focus()
	else:
		_apply_campaign_result(_campaign.use_dry_quays(action))

func _use_cedar_spine() -> void:
	var action := Campaign.cedar_spine_action(_checkpoint, _coordinate(_checkpoint["travel"]["cell"]))
	if action == CedarSpine.ENTER:
		_cedar_warning.popup_centered()
		_cedar_warning.get_cancel_button().grab_focus()
	else:
		_apply_campaign_result(_campaign.use_cedar_spine(action))

func _use_sink() -> void:
	var action := Campaign.sink_action(_checkpoint, _coordinate(_checkpoint["travel"]["cell"]))
	if action == Sink.ENTER:
		_sink_warning.popup_centered()
		_sink_warning.get_cancel_button().grab_focus()
	else:
		_apply_campaign_result(_campaign.use_sink(action))

func _use_accord_circuit(action: String, confirmed_arrival_id: String) -> void:
	_apply_campaign_result(_campaign.use_accord_circuit(action, confirmed_arrival_id))

func _use_echo_dispatch(action: String, confirmed: bool) -> void:
	_apply_campaign_result(_campaign.use_echo_dispatch(action, confirmed))

func _use_first_dispatch(action: String, confirmed: bool) -> void:
	_apply_campaign_result(_campaign.use_first_dispatch(action, confirmed))

func _use_homeward_accord(action: String, bearing: String) -> void:
	var result := _campaign.use_homeward_accord(action, bearing)
	if result.get("errors", []).has(Accord.INTERFERENCE):
		_feedback.text = "The return signals overlapped. Clear the sequence and use the slot rules to try again."
		return
	_apply_campaign_result(result)

func _use_astral_court_action(action: String) -> void:
	_apply_campaign_result(_campaign.use_astral_court_action(action))

func _use_veilcourt_petition(action: String) -> void:
	_apply_campaign_result(_campaign.use_veilcourt_petition(action))

func _use_asterion_procession(action: String, confirm_decision: bool) -> void:
	_apply_campaign_result(_campaign.use_asterion_procession(action, confirm_decision))

func _use_stonebriar_waybill(action: String, accept_danger: bool) -> void:
	_apply_campaign_result(_campaign.use_stonebriar_waybill(action, accept_danger))

func _use_collider_expedition(action: String, accept_departure: bool, confirmed_arrival_id: String) -> void:
	_apply_campaign_result(_campaign.use_collider_expedition(action, accept_departure, confirmed_arrival_id))

func _use_calitha_spare_array(action: String, confirmed: bool) -> void:
	_apply_campaign_result(_campaign.use_calitha_spare_array(action, confirmed))

func _use_calitha_action(action: String) -> void:
	_apply_campaign_result(_campaign.use_calitha_action(action))

func _use_varrak_action(action: String) -> void:
	_apply_campaign_result(_campaign.use_varrak_action(action))

func _use_aurelion_action(action: String) -> void:
	_apply_campaign_result(_campaign.use_aurelion_action(action))

func _use_collider_calibration(action: String, offset: int) -> void:
	var result := _campaign.use_collider_calibration(action, offset)
	if result.get("errors", []).has(Calibration.TRACE_MISMATCH):
		_feedback.text = "The return pulses arrived apart. Adjust the early or late relays and test again."
		return
	_apply_campaign_result(result)

func _select_collider_route(arrival_id: String) -> void:
	_apply_campaign_result(_campaign.select_collider_route(arrival_id))

func _use_convergence_review(action: String, destination_id: String, accept_danger: bool) -> void:
	_apply_campaign_result(_campaign.use_convergence_review(action, destination_id, accept_danger))

func _use_convergence_comparison(action: String) -> void:
	var result := _campaign.use_convergence_comparison(action)
	if result.get("errors", []).has("convergence_comparison_trace_mismatch"):
		var prediction := Comparison.predicted_trace(action)
		_feedback.text = "That correction predicts %d beats outward and %d home. Compare each leg with the stamped trace." % [prediction.x, prediction.y]
		return
	_apply_campaign_result(result)

func _use_meridian_anchorhouse() -> void:
	var action := Campaign.meridian_anchorhouse_action(_checkpoint, _coordinate(_checkpoint["travel"]["cell"]))
	_apply_campaign_result(_campaign.use_meridian_anchorhouse(action))

func _use_fractured_causeway(action: String, accept_risk: bool) -> void:
	_apply_campaign_result(_campaign.use_fractured_causeway(action, accept_risk))

func _use_riftwatch_outpost() -> void:
	var action := Campaign.riftwatch_action(_checkpoint, _coordinate(_checkpoint["travel"]["cell"]))
	_apply_campaign_result(_campaign.use_riftwatch_outpost(action))

func _use_north_meridian_relay() -> void:
	var action := Campaign.north_meridian_action(_checkpoint, _coordinate(_checkpoint["travel"]["cell"]))
	_apply_campaign_result(_campaign.use_north_meridian_relay(action))

func _use_meridian_vault(action: String, accept_risk: bool) -> void:
	_apply_campaign_result(_campaign.use_meridian_vault(action, accept_risk))

func _use_iltara_observatory(action: String) -> void:
	var result := _campaign.use_iltara_observatory(action)
	if result.get("errors", []).has("observatory_plot_mismatch"):
		_feedback.text = "That sector disagrees with a scope reading. Choose the sector that matches both."
		return
	_apply_campaign_result(result)

func _use_iltara_survey_station(action: String, confirm_route: bool) -> void:
	_apply_campaign_result(_campaign.use_iltara_survey_station(action, confirm_route))

func _use_iltara_aqueduct(action: String, confirm_crossing: bool) -> void:
	_apply_campaign_result(_campaign.use_iltara_aqueduct(action, confirm_crossing))

func _use_breakwater(action: String, accept_breakwater_risk: bool) -> void:
	_apply_campaign_result(_campaign.use_breakwater(action, accept_breakwater_risk))

func _use_stray_signal() -> void:
	var action := Campaign.act_two_signal_action(_checkpoint, _coordinate(_checkpoint["travel"]["cell"]))
	_apply_campaign_result(_campaign.act_on_stray_signal(action))

func _use_archive_accord(action: String, confirm_decision: bool) -> void:
	_apply_campaign_result(_campaign.use_archive_accord(action, confirm_decision))

func _use_convergence_trial(action: String, accept_trial: bool) -> void:
	_apply_campaign_result(_campaign.use_convergence_trial(action, accept_trial))

func _use_star_engine(action: String, accept_vault_risk: bool) -> void:
	_apply_campaign_result(_campaign.use_star_engine(action, accept_vault_risk))

func _use_iltara_vision(action: String, accept_vision: bool) -> void:
	_apply_campaign_result(_campaign.use_iltara_vision(action, accept_vision))

func _use_dry_quays_nexus(action: String, accept_hostile_zone: bool) -> void:
	_apply_campaign_result(_campaign.use_dry_quays_nexus(action, accept_hostile_zone))

func _open_far_bank_lock() -> void:
	_apply_campaign_result(_campaign.open_far_bank_lock())

func _divert_engine_steam() -> void:
	_apply_campaign_result(_campaign.divert_engine_steam())

func _use_engine_lift() -> void:
	if _checkpoint["zone"] == SummitRoute.ZONE:
		_apply_campaign_result(_campaign.use_engine_lift())
	else:
		_lift_warning.popup_centered()
		_lift_warning.get_cancel_button().grab_focus()

func _confirm_summit_ascent() -> void:
	_apply_campaign_result(_campaign.use_engine_lift(true))

func _challenge_custodian() -> void:
	_apply_campaign_result(_campaign.challenge_gantry_custodian())

func _open_coolant() -> void:
	_apply_campaign_result(_campaign.open_engine_coolant())

func _activate_engine() -> void:
	if _checkpoint["summit"]["engine"]["coolant_open"]:
		_apply_campaign_result(_campaign.activate_celestial_engine())
	else:
		_surge_warning.popup_centered()
		_surge_warning.get_cancel_button().grab_focus()

func _confirm_dry_start() -> void:
	_apply_campaign_result(_campaign.activate_celestial_engine(true))

func _use_service_platform() -> void:
	_apply_campaign_result(_campaign.use_engine_service_platform())

func _collect_canvas() -> void:
	_apply_crafting_result(_campaign.collect_spare_canvas(), "Spare canvas added to the party pack.")

func _craft_vest() -> void:
	_apply_crafting_result(_campaign.craft_reinforced_vest(), "Reinforced vest added to the party pack.")

func _apply_crafting_result(result: Dictionary, message: String) -> void:
	if not result.get("ok", false):
		_crafting_panel.show_feedback("The crafting progress could not be saved. Try again.")
		return
	_apply_campaign_result(result)
	_crafting_panel.show_feedback(message)

func _purchase_rest() -> void:
	var result := _campaign.purchase_rest()
	if result.get("ok", false):
		_apply_campaign_result(result)
		_shop_panel.show_notice("Rest saved for the next encounter.")
		return
	_shop_panel.show_notice("Rest could not be completed. Check credits and try again.")

func _train_defense(member: String) -> void:
	var result := _campaign.train_defense(member)
	if result.get("ok", false):
		_apply_campaign_result(result)
		_shop_panel.show_notice("Defense training saved.")
		return
	_shop_panel.show_notice("Training could not be completed. Check credits and try again.")

func _trade_material(action: String, item: String) -> void:
	var result := _campaign.trade_material(action, item)
	if result.get("ok", false):
		_checkpoint = result
		_crafting_panel.show_supply(_campaign, _checkpoint)
		_shop_panel.show_shop(_campaign, _checkpoint)
		_storage_panel.show_storage(_campaign, _checkpoint)
		return
	_shop_panel.show_notice("The trade could not be completed. Check the pack and try again.")

func _transfer_storage(action: String, item: String) -> void:
	var result := _campaign.transfer_storage(action, item)
	if not result.get("ok", false):
		_storage_panel.show_notice("The transfer could not be saved. Try again.")
		return
	_apply_campaign_result(result)

func _apply_campaign_result(result: Dictionary) -> void:
	if result.get("ok", false):
		_checkpoint = result
		_refresh_opening()
	else:
		_feedback.text = "That action could not be saved. Try one of the available actions."

func _spend_level_point(member: String, stat: String) -> void:
	var result := _campaign.spend_level_point(member, stat)
	if result.get("ok", false):
		_checkpoint = result
		_level_up.show_party(_campaign, _checkpoint)
	else:
		_level_up.show_save_error()

func _refresh_warden(cell: Vector2i, checkpoint_cell: Vector2i, oath_complete: bool, zone: String) -> void:
	var quest: Dictionary = _checkpoint["warden"]
	var cleared := _trial_status() == "won"
	var permit: bool = quest["trial"].get("returned", false)
	_warden.visible = oath_complete and zone == "origin"
	_warden.text = "Report the trial and receive the permit" if cleared else "Speak to the Warden"
	_warden.disabled = cell != checkpoint_cell or permit or (quest["briefed"] and not cleared)
	_trial.visible = quest["briefed"] and not cleared and zone == "origin"
	_trial.text = "Retry the checkpoint trial" if _trial_status() in ["defeated", "withdrawn"] else "Begin the checkpoint trial"
	_trial.disabled = cell != Campaign.TRIAL_CELL
	var canal := zone == Campaign.CANAL_ZONE
	_stair.visible = oath_complete and (canal or zone == "origin")
	_stair.text = "Return to the Lower Archive" if canal else "Cross into the Canal Rings"
	_stair.disabled = not permit or cell != (Campaign.CANAL_ENTRY if canal else Campaign.STAIR_CELL)

func _route_journal(zone: String) -> String:
	if zone == Therapy.ZONE:
		return _calitha_therapy_wards_journal()
	var shipment: String = _checkpoint["calitha_relief"]
	if Relief.carrying(shipment) or (shipment == Relief.DELIVERED and Campaign.at_calitha_station(_checkpoint)):
		return _calitha_relief_journal(shipment)
	if shipment == Relief.AT_DEPOT and Campaign.at_varrak_crucible(_checkpoint) and Campaign.calitha_relief_ready(_checkpoint):
		return _calitha_relief_journal(shipment)
	var circuit: Dictionary = _checkpoint["accord_circuit"]
	var circuit_stage: String = circuit["stage"]
	if circuit_stage == Circuit.UNDERWAY or (zone == Anchorhouse.ZONE and circuit_stage != Circuit.UNSTARTED):
		return _accord_circuit_journal(circuit)
	var echo_stage: String = _checkpoint["echo_dispatch"]
	if not EchoDispatch.active_arrival(echo_stage).is_empty() or (zone == Anchorhouse.ZONE and echo_stage != Dispatch.UNSTARTED):
		return _echo_dispatch_journal(echo_stage)
	var dispatch_stage: String = _checkpoint["first_dispatch"]
	if not Dispatch.active_arrival(dispatch_stage).is_empty() or (zone == Anchorhouse.ZONE and dispatch_stage != Dispatch.UNSTARTED):
		return _first_dispatch_journal(dispatch_stage)
	var accord_stage: String = _checkpoint["homeward_accord"]["stage"]
	if (zone == Anchorhouse.ZONE and accord_stage != Accord.UNSTARTED) or (zone == Iltara.ZONE and accord_stage in [Accord.VERIFIED, Accord.FILED]):
		return _homeward_accord_journal()
	var court_stage: String = _checkpoint["astral_reflection_court"]["stage"]
	var returning_from_court := zone == Anchorhouse.ZONE and court_stage == Court.RETURNED
	var court_filed := zone == Anchorhouse.ZONE and court_stage == Court.FILED and Campaign.collider_arrival_id(_checkpoint) == Petition.ARRIVAL_ID
	var court_available := Campaign.at_veilcourt_arrival(_checkpoint) and Campaign.astral_route_ready(_checkpoint)
	if zone == Court.ZONE or court_available or returning_from_court or court_filed:
		return _astral_court_journal(zone == Court.ZONE)
	var signal_stage: String = _checkpoint["calitha_quiet_signal"]["stage"]
	var selected_calitha := Campaign.collider_arrival_id(_checkpoint) == Calitha.ARRIVAL_ID
	var at_calitha_return := zone == Anchorhouse.ZONE and (signal_stage == Calitha.ALIGNED or (selected_calitha and signal_stage == Calitha.FILED))
	if Campaign.at_calitha_station(_checkpoint) or at_calitha_return:
		return _calitha_journal(zone == Anchorhouse.ZONE)
	var furnace_stage: String = _checkpoint["varrak_furnace_watch"]["stage"]
	var varrak_trace_pending := furnace_stage == Varrak.STABILIZED
	var selected_varrak := Campaign.collider_arrival_id(_checkpoint) == Varrak.ARRIVAL_ID
	var at_varrak_return := zone == Anchorhouse.ZONE and (varrak_trace_pending or (selected_varrak and furnace_stage == Varrak.FILED))
	if Campaign.at_varrak_crucible(_checkpoint) or at_varrak_return:
		return _varrak_journal(zone == Anchorhouse.ZONE)
	if Campaign.at_aurelion_gate(_checkpoint) or (zone == Anchorhouse.ZONE and Aurelion.beacon_lit(_checkpoint["aurelion_beacon"])):
		return _aurelion_journal(zone == Anchorhouse.ZONE)
	if zone == Anchorhouse.ZONE and Campaign.collider_calibration_ready(_checkpoint):
		return _collider_calibration_journal()
	if zone == Petition.ZONE or Campaign.at_veilcourt_arrival(_checkpoint):
		return _veilcourt_petition_journal(zone == Petition.ZONE)
	if zone == Procession.ZONE or Campaign.at_asterion_arrival(_checkpoint):
		return _asterion_procession_journal(zone == Procession.ZONE)
	if Campaign.at_stonebriar_expedition(_checkpoint):
		return _stonebriar_waybill_journal()
	if zone == Expedition.ZONE or (zone == Anchorhouse.ZONE and _checkpoint["convergence_review"]["filed"]):
		return _collider_expedition_journal()
	if zone == SummitRoute.ZONE:
		var status := Campaign.encounter_status(_checkpoint, ArchiveEncounter.CUSTODIAN_ID)
		if status == "won":
			return _engine_journal()
		if status in ["defeated", "withdrawn"]:
			return "The party regrouped at the lift landing. Return to the gantry to challenge the Custodian again."
		return "The Gantry Custodian guards the Celestial Engine. Follow the terrace to the checkpoint."
	if zone == Campaign.CANAL_ZONE:
		return _canal_journal()
	if zone == Lockkeeper.ZONE:
		return _lockkeeper_journal(zone)
	if zone == ConvergenceTrial.ZONE:
		return _convergence_trial_journal(zone)
	if zone == StarEngine.ZONE:
		return _star_engine_journal(true)
	if zone == WaterWrit.ZONE:
		if _checkpoint["star_engine"]["stage"] in [StarEngine.SURVEYED, StarEngine.FILED]:
			return _star_engine_journal(false)
		return _water_writ_journal()
	if zone == Counterseal.ZONE:
		return _counterseal_journal()
	if zone == CanalDispatch.ZONE:
		return _canal_dispatch_journal(zone)
	if zone == DryQuays.ZONE:
		if _checkpoint["act_two_signal"] == ActTwoSignal.BRIEFED:
			return _stray_signal_journal()
		return _dry_quays_journal()
	if zone == CedarSpine.ZONE:
		return _cedar_spine_journal()
	if zone == Anchorhouse.ZONE:
		if _checkpoint["convergence_review"]["started"] and not _checkpoint["convergence_review"]["filed"]:
			return _convergence_review_journal()
		return _anchorhouse_journal(zone)
	if zone == Causeway.ZONE:
		if _checkpoint["fractured_causeway"]["filed"]:
			return _anchorhouse_journal(zone)
		return _causeway_journal()
	if zone == Riftwatch.ZONE:
		if _checkpoint["fractured_causeway"]["imprint_copied"]:
			return _causeway_journal()
		return _riftwatch_journal()
	if zone == NorthRelay.ZONE:
		if _checkpoint["riftwatch_outpost"]["stage"] in [Riftwatch.SAMPLED, Riftwatch.FILED]:
			return _riftwatch_journal()
		return _north_meridian_journal(true)
	if zone == MeridianVault.ZONE:
		return _meridian_vault_journal()
	if zone == Observatory.ZONE:
		if _checkpoint["meridian_vault"]["dispatch_read"]:
			return _meridian_vault_journal()
		return _observatory_journal()
	if zone == SurveyStation.ZONE:
		if _checkpoint["iltara_observatory"]["echo_recorded"]:
			return _observatory_journal()
		return _survey_station_journal(true)
	if zone == Aqueduct.ZONE:
		return _aqueduct_journal(true)
	if zone == Breakwater.ZONE:
		return _breakwater_journal()
	if zone == Iltara.ZONE:
		if _checkpoint["convergence_review"]["started"]:
			return _convergence_review_journal()
		if _checkpoint["meridian_anchorhouse"] == Anchorhouse.FILED:
			return _convergence_comparison_journal()
		if _checkpoint["fractured_causeway"]["filed"]:
			return _anchorhouse_journal(zone)
		if _checkpoint["fractured_causeway"]["imprint_copied"]:
			return _causeway_journal()
		if _checkpoint["riftwatch_outpost"]["stage"] in [Riftwatch.SAMPLED, Riftwatch.FILED]:
			return _riftwatch_journal()
		if _checkpoint["meridian_vault"]["filed"]:
			return _north_meridian_journal(false)
		if _checkpoint["meridian_vault"]["dispatch_read"]:
			return _meridian_vault_journal()
		if _checkpoint["iltara_observatory"]["echo_recorded"]:
			return _observatory_journal()
		if _checkpoint["iltara_aqueduct"] == Aqueduct.FILED:
			return _survey_station_journal(false)
		if _checkpoint["breakwater"]["reported"]:
			return _aqueduct_journal(false)
		if _checkpoint["act_two_signal"] == ActTwoSignal.REPORTED:
			return _breakwater_journal()
		if _checkpoint["act_two_signal"] != ActTwoSignal.UNSTARTED:
			return _stray_signal_journal()
		if _checkpoint["iltara_register_filed"]:
			return _iltara_vision_journal(false)
		return "Take the restored household names to the harbor clerk. The arrival nexus returns to Dry Quays."
	if zone == RiftVision.ZONE:
		return _iltara_vision_journal(true)
	if zone == Sink.ZONE or _checkpoint["cedar_spine"]["reported"]:
		return _sink_journal(zone)
	var quest: Dictionary = _checkpoint["warden"]
	if quest["trial"].get("returned", false):
		return "The Warden issued your tier permit, practice buckler, and canvas. Take the stair north of the practice court into the Canal Rings."
	if _trial_status() == "won":
		return "The Ledger Warden is disabled. Report to the Warden for your tier permit."
	if _trial_status() in ["defeated", "withdrawn"]:
		return "The Warden recalled your party to the checkpoint. Return to the practice court to retry."
	if quest["briefed"]:
		return "The Warden needs proof that the party can hold a bridge. Enter the practice court to the north and disable the Ledger Warden."
	return "The court is safe. Find the Warden at the archive gate to earn passage into the Canal Rings."

func _iltara_vision_journal(inside: bool) -> String:
	match _checkpoint["iltara_vision"]:
		RiftVision.UNSEEN:
			return "Trace the return signal to steady the broken crossing." if inside else "The harbor clerk entered the household names in Iltara's shipping register. A rift flickers above the harbor overlook."
		RiftVision.SIGNAL_TRACED:
			return "The crossing is steady. Read the imprint in the east chamber." if inside else "The return signal is traced. Reenter the vision at the overlook to read the imprint."
		RiftVision.WITNESSED:
			return "The imprint showed a star-engine beneath Ekur-Nibiru. Wake at the return anchor." if inside else "Tell the harbor clerk about the star-engine beneath Ekur-Nibiru."
		_:
			var note := "The harbor clerk filed your account of the star-engine beneath Ekur-Nibiru."
			if _checkpoint["star_engine"]["stage"] == StarEngine.UNSURVEYED:
				note += " The clerk recognized the hatch marks. Take the nexus back to Dry Quays and look in the Sink's east vault."
			return note

func _star_engine_journal(inside: bool) -> String:
	var progress: Dictionary = _checkpoint["star_engine"]
	match progress["stage"]:
		StarEngine.UNSURVEYED:
			if not inside:
				return "The harbor clerk recognized the hatch marks. Look for the maintenance hatch in the Sink's east vault."
			if progress["feed_tripped"]:
				return "The breaker tripped and the party regrouped at the hatch. Ground the return conduit before testing the feed again."
			return "Ground the return conduit on the north ledge before testing the auxiliary feed."
		StarEngine.GROUNDED:
			return "The conduit is grounded. Test the auxiliary feed at the south switch." if inside else "The conduit is grounded. Return through the hatch to test the feed."
		StarEngine.AUXILIARY_LIVE:
			return "The diagnostics gantry has power. Cross to the survey station in the east chamber." if inside else "The gantry has power. Return through the hatch to survey the engine."
		StarEngine.SURVEYED:
			return "The readings confirm a buried star-engine with a sealed aperture. File them at the Canal Records Office passage register."
		_:
			return _convergence_trial_journal(StarEngine.ZONE if inside else _checkpoint["zone"])

func _convergence_trial_journal(zone: String) -> String:
	match _checkpoint["convergence_return"]:
		ConvergenceTrial.UNBOUND:
			if zone == StarEngine.ZONE:
				return "Bind the return anchor at the vault hatch. Then begin the trial at the survey station."
			return "The registrar filed the readings under The Convergence Equation and awarded %d XP per character. Return to the star-engine vault to bind the anchor at the hatch." % StarEngine.REPORT_XP
		ConvergenceTrial.ANCHOR_BOUND:
			if zone == ConvergenceTrial.ZONE:
				return "Synchronize the beacon, then recall from the arrival plate to test the return."
			return "The vault return anchor is bound. Begin the trial at the survey station."
		ConvergenceTrial.BEACON_SYNCED:
			return "The beacon is synchronized. Recall from the arrival plate to prove the return."
		ConvergenceTrial.RETURN_PROVEN:
			return "The party returned to the bound hatch. File the proof at the Canal Records Office passage register."
		_:
			if zone == WaterWrit.ZONE:
				return _archive_accord_journal()
			return "The registrar recorded the tested return anchor in The Convergence Equation."

func _archive_accord_journal() -> String:
	var progress: Dictionary = _checkpoint["archive_accord"]
	if Campaign.ekur_act_i_complete(_checkpoint):
		if _checkpoint["act_two_signal"] != ActTwoSignal.UNSTARTED:
			return _stray_signal_journal()
		var outcome := "Home Order auditors maintain the public index of restored names."
		if progress["decision"] == ArchiveAccord.HOUSE_COPIES:
			outcome = "The households and Iltara hold certified copies. The Pressure Front patrol recognizes the accord."
		return "Ekur-Nibiru Act I complete. %s %s" % [outcome, _stray_signal_journal()]
	var cell := _coordinate(_checkpoint["travel"]["cell"])
	if cell == WaterWrit.FREIGHT_TALLY and progress["heard_home_order"]:
		return "The Home Order proposes a public index with city auditors responsible for every correction."
	if cell == WaterWrit.RELIEF_ROSTER and progress["heard_houses"]:
		return "The delegates propose keeping certified copies with the households and at Iltara so another flood cannot erase both."
	if progress["heard_home_order"] and progress["heard_houses"]:
		return "Both petitions are recorded. Choose how to safeguard the restored records at the passage register."
	if progress["heard_home_order"]:
		return "Hear the household delegates at the relief roster."
	if progress["heard_houses"]:
		return "Hear the Home Order at the freight tally."
	return "The registrar recorded the tested return anchor. Hear both petitions to settle the Archive Accord."

func _stray_signal_journal() -> String:
	match _checkpoint["act_two_signal"]:
		ActTwoSignal.UNSTARTED:
			return "The registrar has an Act II survey request. Iltara reports a stray pulse on the return line."
		ActTwoSignal.BRIEFED:
			if _checkpoint["zone"] == Iltara.ZONE:
				return "Record the return signal at the Iltara nexus landing."
			return "Take the Dry Quays nexus to Iltara and record the return signal at the landing."
		ActTwoSignal.NEXUS_MEASURED:
			return "The nexus return is steady. Compare it with the pulse at the harbor overlook."
		ActTwoSignal.OVERLOOK_MEASURED:
			return "The overlook receives a second pulse from beyond the breakwater. Bring both readings to the harbor clerk."
		_:
			return "The harbor clerk charted the source beyond the breakwater and filed the readings. Each party member earned %d XP." % ActTwoSignal.REPORT_XP

func _breakwater_journal() -> String:
	var progress: Dictionary = _checkpoint["breakwater"]
	if progress["reported"]:
		return "The clerk filed the sample and found an inland return address. Each party member earned %d XP." % Breakwater.REPORT_XP
	if progress["relay_sampled"]:
		return "Two pulses share the relay's return line. Bring the sample to the harbor clerk."
	var status := Campaign.encounter_status(_checkpoint, ArchiveEncounter.BREAKWATER_ID)
	if status == "won":
		return "The sentry is disabled. Sample the relay at the east end of the breakwater."
	if status in ["defeated", "withdrawn"]:
		return "The party regrouped at the foot of the harbor steps. The sentry still guards the relay."
	if _checkpoint["zone"] == Breakwater.ZONE:
		return "Follow the seawall to the relay. A maintenance sentry bars the crossing."
	return _stray_signal_journal() + " Take the steps east of the overlook to reach the breakwater."

func _aqueduct_journal(inside: bool) -> String:
	var stage: String = _checkpoint["iltara_aqueduct"]
	if stage == Aqueduct.FILED:
		return "The harbor clerk entered the upstream survey station in the city register. Each party member earned %d XP." % Aqueduct.REPORT_XP
	if stage == Aqueduct.RECORDED:
		var note := "The plate names an upstream survey station paired with the harbor relay."
		if inside and _coordinate(_checkpoint["travel"]["cell"]).x >= Aqueduct.RETURN_ANCHOR.x:
			return note + " Use the return anchor to get back to the intake."
		return note + " Take the copy to the harbor clerk."
	if not inside:
		if stage == Aqueduct.UNTRACED:
			return _breakwater_journal() + " The inland return address points to the aqueduct gate southwest of the clerk."
		return "Return to the aqueduct to continue tracing the harbor relay."
	match stage:
		Aqueduct.UNTRACED:
			return "Read the tide gauge to find the coil setting that matches the harbor pulse."
		Aqueduct.TRACED:
			return "The gauge marks Rise at high water and Ebb at low water. The breakwater relay pulse repeats at low water."
		Aqueduct.TRIPPED:
			return "The coil discharged and the intake safety line pulled the party back. The relay pulse repeats at low water, marked Ebb on the gauge."
		Aqueduct.ALIGNED:
			return "The coil matches the harbor pulse. Cross the rift into the survey chamber."
		_:
			if _coordinate(_checkpoint["travel"]["cell"]).x < Aqueduct.RETURN_ANCHOR.x:
				return "Cross the aligned rift to reach the survey plate in the east chamber."
			return "Copy the survey plate in the east chamber, then come back through the return anchor."

func _survey_station_journal(inside: bool) -> String:
	var progress: Dictionary = _checkpoint["iltara_survey_station"]
	if progress["filed"]:
		if inside:
			return "The filed survey log charts a ridge path from the records room to the upland observatory."
		return "The clerk traced the call to the old upland observatory. Each party member earned %d XP. Take the survey boat back to the station and follow the ridge path from the records room." % SurveyStation.REPORT_XP
	if progress["log_copied"]:
		return "The log links the call to the old upland observatory. Bring the copy to the harbor clerk."
	if not inside:
		return "The aqueduct survey charts the upstream survey station. Take the survey boat from the jetty south of the nexus."
	if progress["powered_route"] == SurveyStation.POWER_BRIDGE:
		return "The service bridge is down and the river markers are lit. Cross the weir and copy the station log."
	if progress["powered_route"] == SurveyStation.POWER_STAIR:
		return "The sheltered maintenance stair is raised. Cross the weir and copy the station log."
	if SurveyStation.readings_complete(progress):
		return "The receivers agree. Choose which passage to power at the battery switch."
	if progress["harbor_reading"]:
		return "The harbor receiver repeats the breakwater pulse. Check the upland receiver for a matching signal."
	if progress["upland_reading"]:
		return "A second call arrives between pulses. Check the harbor receiver to confirm the interval."
	return "Record both receivers to identify the returning call and release the power switch."

func _observatory_journal() -> String:
	var progress: Dictionary = _checkpoint["iltara_observatory"]
	if progress["filed"]:
		if _checkpoint["zone"] == Observatory.ZONE:
			return "The filed chart marks the Meridian Vault hatch beneath the dome lens."
		return "The clerk marked the sealed Meridian Vault beneath the ridge. Each party member earned %d XP. Return to the observatory and open the hatch beneath the dome lens." % Observatory.REPORT_XP
	if progress["echo_recorded"]:
		return "The echo was sent into the sealed Meridian Vault. Bring the chart to the harbor clerk."
	if progress["chart_plotted"]:
		return "The plotted bearing opened the dome. Use its lens to capture the echo."
	if progress["band_read"] and progress["ring_read"]:
		return "The pulse crosses the %s band and the %s ring. Choose the sector matching both readings at the chart desk." % [Observatory.BAND_READING, Observatory.RING_READING]
	if progress["band_read"]:
		return "The pulse crosses the %s band. Read the ring scope to narrow the bearing." % Observatory.BAND_READING
	if progress["ring_read"]:
		return "The pulse crosses the %s ring. Read the band scope to narrow the bearing." % Observatory.RING_READING
	return "The dome is sealed. Read both scopes to locate the returning pulse on the chart."

func _meridian_vault_journal() -> String:
	var progress: Dictionary = _checkpoint["meridian_vault"]
	if progress["filed"]:
		return "The clerk charted the route to the North Meridian relay. Each party member earned %d XP." % MeridianVault.REPORT_XP
	if progress["dispatch_read"]:
		return "The return call is a distress signal from the survey party at the North Meridian relay. Bring the dispatch to the harbor clerk."
	var status := Campaign.encounter_status(_checkpoint, ArchiveEncounter.MERIDIAN_SEALKEEPER_ID)
	if status == "won":
		return "The Sealkeeper is disabled. Read the dispatch at the terminal beyond the seal."
	if status in ["defeated", "withdrawn"]:
		return "The party regrouped at the vault hatch. The Sealkeeper still guards the dispatch room."
	return "The Sealkeeper guards the dispatch room. In combat, reroute backup power through the relay to drop its shield."

func _north_meridian_journal(inside: bool) -> String:
	match _checkpoint["north_meridian_relay"]["stage"]:
		NorthRelay.LIVE:
			if inside:
				return "The distress call comes from the shelter beyond the live gallery. Isolate the damaged feed at the switchboard."
			return _meridian_vault_journal() + " Follow the North Road from Harbor Court to reach the stranded crew."
		NorthRelay.ISOLATED:
			return "The gallery is safe to cross. Find the crew at the far shelter." if inside else "The feed is isolated. Follow the North Road back to the relay and reach the survey crew."
		NorthRelay.ESCORTING:
			return "The crew follows one tile behind. Step onto the landing, then onto the loading ramp so the crew can reach the landing."
		NorthRelay.EVACUATED:
			return "The crew is safe. Start the emergency circuit at the switchboard." if inside else "The crew is safe. Return to the relay switchboard to restore communications before filing."
		NorthRelay.RESTORED:
			return "The relay can transmit again. File the rescue report with the harbor clerk."
		_:
			if inside:
				return "The crew's report charts the trail from the survey shelter to Riftwatch Outpost."
			return "The crew is back in Iltara. Each party member earned %d XP. Follow the trail from the relay shelter to Riftwatch Outpost." % NorthRelay.REPORT_XP

func _riftwatch_pulse_text(progress: Dictionary) -> String:
	if progress["recoiled"]:
		return "The tether pulled the party back to the far pad. The rift is quiet now."
	if progress["surging"]:
		return "Surging. Stay off the exposed walkway or the tether will pull the party back."
	return "Quiet. The pulse changes after each step or crossing."

func _riftwatch_journal() -> String:
	match _checkpoint["riftwatch_outpost"]["stage"]:
		Riftwatch.FILED:
			if _checkpoint["zone"] == Riftwatch.ZONE:
				return "The filed survey marks a trail from the far-bank receiver to the Fractured Causeway."
			return "The clerk marked the Fractured Causeway. Each party member earned %d XP. Return to Riftwatch and take the trail from its far-bank receiver." % Riftwatch.REPORT_XP
		Riftwatch.SAMPLED:
			return "The receiver traces the pulse to the Fractured Causeway. File the survey with the harbor clerk."
		Riftwatch.CROSSED:
			return "Record the far-bank receiver. Use the rift pad to cross back when the pulse is quiet."
		Riftwatch.ANCHORED:
			return "The tether is set. Use the near pad to cross during a quiet phase."
		_:
			return "The outpost is split by an unstable rift. Set the safety tether before crossing."

func _causeway_journal() -> String:
	var progress: Dictionary = _checkpoint["fractured_causeway"]
	if progress["filed"]:
		return "The clerk charted the Meridian Anchorhouse from the imprint. Each party member earned %d XP." % Causeway.REPORT_XP
	if progress["imprint_copied"]:
		return "The imprint traces the fractured span to the Meridian Anchorhouse. Bring the copy to the harbor clerk."
	var status := Campaign.encounter_status(_checkpoint, ArchiveEncounter.CAUSEWAY_ECHO_ID)
	if status == "won":
		return "Both anchors are secure and the span is quiet. Cross to the eastern imprint marker."
	if status in ["defeated", "withdrawn"]:
		return "The party regrouped at the survey cairn. The Echo still holds the span."
	return "The Echo holds the span. Land on both marked anchors during the fight to make the finishing strike hold."

func _anchorhouse_journal(zone: String) -> String:
	match _checkpoint["meridian_anchorhouse"]:
		Anchorhouse.UNBOUND:
			if zone == Anchorhouse.ZONE:
				return "Bind the home anchor, then test the link from the outbound pad."
			if zone == Causeway.ZONE:
				return "The filed imprint marks the trail from the eastern marker to Meridian Anchorhouse."
			return _causeway_journal() + " Take the trail east of the fractured span."
		Anchorhouse.BOUND:
			return "The home anchor is bound. Use the test pad to transfer to the far cradle."
		Anchorhouse.OUTBOUND:
			return "Reach the stamping plate to record your arrival. Emergency recall at the cradle returns you safely without completing the test."
		Anchorhouse.STAMPED:
			return "The token has the far anchor's stamp. Take it back to the cradle and test the return link."
		Anchorhouse.RETURNED:
			return "The stamped token made the return trip. Verify its trace at the home anchor."
		Anchorhouse.VERIFIED:
			return "The round-trip trace matches. The service lift to Iltara is open. File the calibration with the harbor clerk."
		_:
			return "The clerk filed the calibration for the final comparison with the Convergence Equation. Each party member earned %d XP." % Anchorhouse.REPORT_XP

func _convergence_comparison_journal() -> String:
	var progress: Dictionary = _checkpoint["convergence_comparison"]
	match progress["stage"]:
		Comparison.UNSTARTED:
			return "The clerk filed the calibration. Begin the final Convergence Equation comparison at the harbor desk."
		Comparison.REVIEWING:
			if progress["records"].size() == Comparison.RECORD_BY_CELL.size():
				return "Bring the records to the harbor desk and choose the correction that matches both legs of the stamped round trip."
			return "Read the baseline at the nexus, the survey at the overlook, and the stamped trace at the service lift."
		Comparison.MATCHED:
			return "The outward correction matches both legs of the stamped trace. File the comparison to close Act II."
		_:
			var note := "Act II complete. Each party member earned %d XP." % Comparison.REPORT_XP
			if not Campaign.ekur_act_iii_ready(_checkpoint):
				note += " Reach party level %d to begin the Act III Convergence review." % Comparison.ACT_III_LEVEL
			elif _campaign.convergence_review_routes().is_empty():
				note += " The approved arrival records are unavailable."
			else:
				note += " Begin the Act III Convergence review at the harbor desk."
			return note

func _convergence_review_journal() -> String:
	var review: Dictionary = _checkpoint["convergence_review"]
	if review["filed"]:
		return "The clerk filed the Act III Convergence review. " + _collider_expedition_journal()
	if Review.prerequisites_confirmed(review):
		return "Choose an approved arrival at the harbor desk and file the expedition review."
	var pending := PackedStringArray()
	if not review["danger_acknowledged"]:
		pending.append("Review the departure warning at the harbor overlook.")
	if not review["return_confirmed"]:
		pending.append("Take the service lift and confirm the tested home anchor at the Meridian Anchorhouse.")
	return " ".join(pending)

func _echo_dispatch_journal(stage: String) -> String:
	var surveyed: bool = _checkpoint["collider_expedition"]["surveyed"]
	match stage:
		Dispatch.COMMISSIONED:
			return "Launch from the outbound pad. Take a fresh reading at the Reflection Court assessor’s table, then transfer from The Veilcourt beacon to Calitha."
		Dispatch.FIRST_LEG:
			return "The court bearing is recorded. Transfer to Calitha at The Veilcourt beacon, or recall home to restart the dispatch." if surveyed else "Take the Reflection Court stair and record a fresh reading at the assessor’s table."
		Dispatch.SECOND_LEG:
			return "Calitha’s survey is recorded. Return to the Anchorhouse to verify the linked dispatch." if surveyed else "Survey Calitha’s rangefinder. Returning early recalls the party safely and restarts the dispatch."
		Dispatch.RETURNED:
			return "Calitha received the court bearing and the party returned safely. File the linked trace at the home anchor."
		Dispatch.FILED:
			var report := "The Echo Dispatch is verified. Each party member earned %d XP." % EchoDispatch.REPORT_XP
			if _campaign.accord_circuit_ready(_checkpoint):
				report += " Accept the Accord Circuit at the home anchor to test all four bearings in one expedition."
			return report
	return ""

func _accord_circuit_journal(progress: Dictionary) -> String:
	match progress["stage"]:
		Circuit.COMMISSIONED:
			return "Launch from the outbound pad. Take a fresh bearing at each stop in the filed order. Early recall is safe and restarts the circuit."
		Circuit.UNDERWAY:
			var leg: int = progress["leg"]
			var heading := "Circuit leg %d of %d. " % [leg + 1, Circuit.ARRIVALS.size()]
			if _checkpoint["collider_expedition"]["surveyed"]:
				if leg == Circuit.ARRIVALS.size() - 1:
					return heading + "Return to the Anchorhouse to verify the full circuit."
				return heading + "Continue from this arrival’s beacon to the next stop, or recall home to restart."
			if Circuit.uses_court_reading(progress):
				return heading + "Take a fresh bearing at the Reflection Court assessor’s table."
			return heading + "Take a fresh bearing at the arrival survey post."
		Circuit.RETURNED:
			return "All four bearings held through the same expedition. File the circuit trace at the home anchor."
		Circuit.FILED:
			var report := "The full Accord Circuit is verified. Each party member earned %d XP. The marked beacons now offer onward relays." % Circuit.REPORT_XP
			if _checkpoint["calitha_relief"] == Relief.AT_DEPOT and Campaign.calitha_relief_ready(_checkpoint):
				report += " " + _calitha_relief_journal(Relief.AT_DEPOT)
			return report
	return ""

func _first_dispatch_journal(stage: String) -> String:
	var surveyed: bool = _checkpoint["collider_expedition"]["surveyed"]
	match stage:
		Dispatch.COMMISSIONED:
			return "Launch from the outbound pad. Survey Varrak, transfer from its beacon to Aurelion, then survey Aurelion and return home."
		Dispatch.FIRST_LEG:
			return "Varrak’s survey is recorded. Transfer to Aurelion at the beacon, or return home to restart the dispatch." if surveyed else "Record a fresh Varrak survey. The return beacon can recall the party to the Anchorhouse."
		Dispatch.SECOND_LEG:
			return "Aurelion’s bearing is recorded. Return through the beacon to verify the linked dispatch." if surveyed else "Record a fresh Aurelion survey. Returning early recalls the party safely and restarts the dispatch."
		Dispatch.RETURNED:
			return "Both bearings held and the party returned to the shared anchor. File the linked trace at the home anchor."
		Dispatch.FILED:
			var note := "The first linked dispatch is verified. Each party member earned %d XP." % Dispatch.REPORT_XP
			if _campaign.echo_dispatch_ready(_checkpoint):
				note += " Accept the Echo Dispatch at the home anchor to test the remaining two bearings."
			return note
	return ""

func _homeward_accord_journal() -> String:
	var progress: Dictionary = _checkpoint["homeward_accord"]
	match progress["stage"]:
		Accord.VERIFIED:
			return "All four signals reached the home anchor without interference. Take the service lift to Iltara and file the Accord with the harbor clerk."
		Accord.FILED:
			var note := "Act IV complete. The harbor clerk filed the tested order. Travelers on all four routes can use the shared return anchor. Each party member earned %d XP." % Accord.REPORT_XP
			if _checkpoint["first_dispatch"] == Dispatch.UNSTARTED and _campaign.first_dispatch_ready(_checkpoint):
				note += " Accept First Dispatch at the home anchor."
			return note
	var bearings := PackedStringArray()
	for id in progress["sequence"]:
		bearings.append(Accord.BEARINGS[id])
	var queued := " → ".join(bearings) if not bearings.is_empty() else "empty"
	return "At the outbound pad, give each bearing its own return slot. %s\nReturn order: %s" % [Accord.SLOT_RULES, queued]

func _astral_court_journal(inside: bool) -> String:
	var progress: Dictionary = _checkpoint["astral_reflection_court"]
	match progress["stage"]:
		Court.TRACING:
			if not inside:
				return "Take the stair back to Reflection Court to finish comparing the seal impressions."
			if progress["layer"] == Court.REFLECTED:
				return "Reflection. The span and echo seal are visible. Once you have both impressions, use the far mirror to reach the waking assessor."
			if progress["seals"].size() == Court.SEALS.size():
				return "Waking court. Take both impressions to the assessor on the far bank."
			if Court.ORIGINAL_IMPRESSION in progress["seals"]:
				return "Waking court. Use a mirror to reach the reflected span and echo seal."
			return "Waking court. Copy the original seal, then use a mirror to reach the echo seal."
		Court.MATCHED:
			return "The assessor matched both impressions. The waking span is solid. Return through The Veilcourt to bring the bearing home."
		Court.RETURNED:
			return "The reconciled bearing reached the home anchor. File it there to close the reflected docket."
		Court.FILED:
			return "The hearing can proceed under the reconciled docket. The span stays open. Filing earned each party member %d XP." % Court.REPORT_XP
	return "The filed petition needs a matching seal from Reflection Court. Take the stair just north of the Veilcourt survey post."

func _veilcourt_petition_journal(inside: bool) -> String:
	match _checkpoint["veilcourt_petition"]["stage"]:
		Petition.BRIEFED:
			return "Use the paired arches to reach the witness in the far alcove." if inside else "Enter the Witness Gallery from the Veilcourt survey post."
		Petition.ESCORTING_FAR:
			return "The witness follows one tile behind. Walk onto the far arch, then step onto the hold plate so the witness stops on the arch. Hold it open to cross together."
		Petition.ESCORTING_NEAR:
			return "The witness crossed with you. Guide them to the hearing bench to record the testimony."
		Petition.TESTIMONY_RECORDED:
			return "The witness confirmed the petitioner's right to a hearing. Bring the testimony to the Clerk of Petitions."
		Petition.FILED:
			var note := "The clerk filed the testimony and moved the petition onto the hearing roll. Each party member earned %d XP." % Petition.REPORT_XP
			return note if inside else note + " " + _collider_expedition_journal()
	if _coordinate(_checkpoint["travel"]["cell"]) == Petition.CLERK:
		return "The Clerk of Petitions needs testimony from a witness stranded beyond the veil arches. Bring the witness to the hearing bench."
	return _collider_expedition_journal() + " The Clerk of Petitions is waiting for a stranded witness."

func _asterion_procession_journal(inside: bool) -> String:
	var progress: Dictionary = _checkpoint["asterion_procession"]
	var outcome := "The processional lane is open and the witness record is posted." if progress["decision"] == Procession.REOPEN_PROCESSION else "The watch escorts the procession through its gate. The public lane stays closed."
	if progress["reported"]:
		var note := "%s The Keeper filed the permit. Each party member earned %d XP." % [outcome, Procession.REPORT_XP]
		return note if inside else note + " " + _collider_expedition_journal()
	if progress["permit_recorded"]:
		return "The shrine stamped the permit. Bring it to the Oracle Keeper."
	if not inside:
		if progress["accepted"]:
			return "Enter the Oracle Precinct from the arrival survey post to continue the Disputed Procession."
		return _collider_expedition_journal() + " The Oracle Keeper is investigating a disputed gate."
	if not progress["decision"].is_empty():
		return outcome + " Follow the open lane to the shrine register."
	if Procession.records_read(progress):
		return "The charter allows supervised public passage or a watch escort. Choose a permit at the steward's table."
	if progress["ledger_read"]:
		return "The stoa charter reserves the processional lane for foot traffic. Check the watch slate for the current restrictions."
	if progress["slate_read"]:
		return "The watch can escort the procession below the disputed arch. Check the stoa ledger before choosing a route."
	return "The Keeper needs a valid procession permit. Read the stoa ledger and the watch slate."

func _stonebriar_waybill_journal() -> String:
	var progress: Dictionary = _checkpoint["stonebriar_waybill"]
	if progress["reported"]:
		return "The Warden released the caravan. Each party member earned %d XP. " % Waybill.REPORT_XP + _collider_expedition_journal()
	if progress["waybill_found"]:
		return "The freight waybill is intact. Bring it back to the Warden's wayhouse."
	match Campaign.encounter_status(_checkpoint, ArchiveEncounter.STONEBRIAR_TOLL_RAIDER_ID):
		"won":
			return "The raider yielded. Recover the waybill from the freight cart."
		"defeated", "withdrawn":
			return "The party regrouped at the wayhouse. Return to the quarry breach to face the toll raider again."
	if progress["accepted"]:
		return "Follow the quarry road to the rubble breach. The toll raider is holding the cart and its waybill."
	if _coordinate(_checkpoint["travel"]["cell"]) == Waybill.WARDEN:
		return "The Freehold Warden needs the freight waybill to release the next caravan. A toll raider has seized the cart on the quarry road."
	return _collider_expedition_journal() + " Speak to the Freehold Warden at the wayhouse."

func _calitha_relief_journal(shipment: String) -> String:
	match shipment:
		Relief.AT_DEPOT:
			return "Calitha Relief Run. Collect a spare reserve cell from the foreman at Varrak Crucible to power Calitha’s crew berths."
		Relief.DELIVERED:
			var report := "The reserve cell is installed and Calitha’s crew berths are powered. Each party member earned %d XP." % Relief.REPORT_XP
			return report + " " + _calitha_spare_array_journal()
		Calitha.ARRIVAL_ID:
			return "Install the cell at Calitha’s infirmary reserve rack. Recalling to the Anchorhouse sends the cell back to Varrak."
	var next: String = Circuit.ARRIVALS[Circuit.ARRIVALS.find(shipment) + 1]
	var name_value: String = _campaign.collider_available_arrivals(_checkpoint)[next]
	return "Take the marked relay to %s with the reserve cell. Recalling to the Anchorhouse sends the cell back to Varrak." % name_value

func _calitha_spare_array_journal() -> String:
	var progress: Dictionary = _checkpoint["calitha_spare_array"]
	if SpareArray.certified(progress):
		var report := "The service hatch now connects the observation deck to the infirmary. Each party member earned %d XP for the repair." % SpareArray.REPORT_XP
		if not _checkpoint["calitha_therapy_wards"]["commissioned"]:
			report += " Enter the Therapy Wards through the service hatch."
		return report
	match Campaign.encounter_status(_checkpoint, ArchiveEncounter.CALITHA_ARRAY_GUARD_ID):
		"won":
			return "Return to the technician to certify the spare array and open the service hatch."
		"defeated", "withdrawn":
			return "The party regrouped at the technician. Return to the observation deck to retry the Array Guard."
	if progress["briefed"]:
		return "Reach the spare array on the observation deck and reroute the guard’s shield relay."
	return "Talk to the technician to accept The Spare Array."

func _calitha_therapy_wards_journal() -> String:
	var progress: Dictionary = _checkpoint["calitha_therapy_wards"]
	if progress["commissioned"]:
		return "The isolation monitor is steady. The Therapy Wards are back in service and each party member earned %d XP." % Therapy.REPORT_XP
	if progress["feed"] == Therapy.BALANCED:
		return "Cross the open isolation gate and check the monitor to recommission the wards."
	if progress["therapy_read"] and progress["records_read"]:
		return "Both ward readings are logged. Balance the feeds at the switchboard to open the isolation gate."
	if progress["feed"] == Therapy.THERAPY_FEED and not progress["therapy_read"]:
		return "Pass the light bath and log the reading at the powered therapy cell."
	if progress["feed"] == Therapy.RECORDS_FEED and not progress["records_read"]:
		return "Log the reading at the powered records ward."
	return "Use the switchboard to power a ward. You can return through the hatch and keep your readings."

func _calitha_journal(at_home: bool) -> String:
	var progress: Dictionary = _checkpoint["calitha_quiet_signal"]
	match progress["stage"]:
		Calitha.BRIEFED:
			match progress["feed"]:
				Calitha.WARD_FEED:
					return "The infirmary shutter is open. Charge the reserve at the rack so the ward can run on its own."
				Calitha.ARRAY_FEED:
					return "The observation deck is open. Charge the infirmary reserve before aligning the rangefinder."
				_:
					return "The console powers one section at a time. Send power to the infirmary to charge its reserve."
		Calitha.WARD_RESERVED:
			if progress["feed"] == Calitha.ARRAY_FEED:
				return "The infirmary runs on its reserve. Align the rangefinder on the observation deck."
			return "The infirmary runs on its reserve. Send the main feed to the rangefinder to open the observation deck."
		Calitha.ALIGNED:
			if at_home and _checkpoint["collider_expedition"]["visits"].get(Calitha.ARRIVAL_ID) == Expedition.VERIFIED:
				return "Calitha’s bearing guided the return home. File the verified trace at the home anchor."
			return "The rangefinder has a stable bearing and the reserve is holding. Survey the post and return through the marked beacon."
		Calitha.FILED:
			return "The infirmary stays powered while the rangefinder guides incoming crews. The filed Calitha trace earned each party member %d XP. " % Calitha.REPORT_XP + _collider_expedition_journal()
	return "Calitha has lost its long-range bearing. Speak with the station technician about restoring the signal and keeping the infirmary powered."

func _varrak_journal(at_home: bool) -> String:
	var progress: Dictionary = _checkpoint["varrak_furnace_watch"]
	match progress["stage"]:
		Varrak.BRIEFED:
			if progress["moves_left"] > 0:
				return "Cooling steps left: %d. Cross directly toward the bypass damper." % progress["moves_left"]
			if _coordinate(_checkpoint["travel"]["cell"]).x >= Varrak.FAR_GRATE.x:
				return "Step to the bypass damper and secure it. The bypass will keep the grates cool after the vent closes."
			return "Open the quench vent and cross both grates directly. The vent cools them for two moves. Each move uses one, even away from the grates."
		Varrak.STABILIZED:
			if at_home and _checkpoint["collider_expedition"]["visits"].get(Varrak.ARRIVAL_ID) == Expedition.VERIFIED:
				return "The bypass held during the return. File the verified Varrak trace at the home anchor."
			return "The damper keeps the crossing cool. Record the bearing at the survey post and return through the marked beacon."
		Varrak.FILED:
			return "Crews can cross under the secured bypass. The filed Varrak trace earned each party member %d XP. " % Varrak.REPORT_XP + _collider_expedition_journal()
	return "The furnace foreman has stopped traffic across the hot grates. Ask how to reopen the crossing."

func _aurelion_journal(at_home: bool) -> String:
	match _checkpoint["aurelion_beacon"]:
		Aurelion.COMMISSIONED:
			return "Charge the wayfinding prism at the lens cradle to open the light bridge."
		Aurelion.LENS_READY:
			return "The prism opened the bridge. Cross to the beacon terrace and relight the lamp."
		Aurelion.LIT:
			if at_home and _checkpoint["collider_expedition"]["visits"].get(Aurelion.ARRIVAL_ID) == Expedition.VERIFIED:
				return "The beacon guided the return pulse home. File the Aurelion trace at the home anchor."
			return "The beacon keeps the bridge lit for travelers. Record its bearing at the terrace survey post, then return through the beacon at the arrival lane."
		Aurelion.FILED:
			return "The bridge stays lit for travelers. The filed Aurelion trace earned each party member %d XP. " % Aurelion.REPORT_XP + _collider_expedition_journal()
	return "The Keeper is holding travelers on the near terrace. Speak with her about the dark wayfinding beacon."

func _collider_calibration_journal() -> String:
	var progress: Dictionary = _checkpoint["collider_calibration"]
	match progress["stage"]:
		Calibration.UNSTARTED:
			return _collider_expedition_journal() + " Begin the Return Chord at the home anchor."
		Calibration.BRIEFED:
			return "Transfer from the outbound test pad to the far relays. Set all three echoes to %d beats, then test the chord at the stamping plate." % Calibration.TARGET_BEATS
		Calibration.VERIFIED:
			return "The relays returned a single pulse to the home anchor. File the verified trace here to calibrate the Collider."
		Calibration.CALIBRATED:
			var note := "Collider calibrated. The Anchorhouse filed the Return Chord trace. Each party member earned %d XP." % Calibration.REPORT_XP
			if Campaign.ekur_act_iv_ready(_checkpoint):
				return note + " Choose a calibrated destination at the outbound pad."
			return note + " Reach level %d to open the calibrated routes." % Expedition.ACT_IV_LEVEL
	var cell := _coordinate(_checkpoint["travel"]["cell"])
	var relay_id := Calibration.relay_at(cell)
	if not relay_id.is_empty():
		var relay: Dictionary = Calibration.RELAYS[relay_id]
		return "%s echo: %d beats before adjustment. Match the %d-beat reference pulse." % [relay["name"], relay["beats"], Calibration.TARGET_BEATS]
	if cell == Anchorhouse.STAMPING_PLATE:
		var readings := PackedStringArray(["Reference pulse: %d beats." % Calibration.TARGET_BEATS])
		var offsets: Dictionary = progress["offsets"]
		for id in Calibration.RELAYS:
			var relay: Dictionary = Calibration.RELAYS[id]
			var reading := "%d beats" % (relay["beats"] + offsets[id]) if offsets.has(id) else "Awaiting a setting"
			readings.append("%s: %s" % [relay["name"], reading])
		return "\n".join(readings)
	return "Set each relay against the %d-beat reference pulse. Use the far cradle to recall safely and keep your settings." % Calibration.TARGET_BEATS

func _collider_expedition_journal() -> String:
	var site := _campaign.collider_destination_map(_checkpoint)
	if site.is_empty():
		return "The reviewed arrival map is unavailable."
	var progress: Dictionary = _checkpoint["collider_expedition"]
	if progress["active"]:
		if progress["surveyed"]:
			var note: String = Expedition.FIELD_NOTES.get(site["area_id"], "The survey confirms the reviewed arrival and return beacon.")
			return note + " Follow the return beacon to complete the round trip."
		return "Survey the landing at the marked post. You can return to the Meridian Anchorhouse from the return beacon at any time."
	if Expedition.first_route_verified(_checkpoint["convergence_review"], progress):
		var verified: int = progress["visits"].values().count(Expedition.VERIFIED)
		var total := _campaign.collider_available_arrivals(_checkpoint).size()
		var route := "Round trip verified at %s." if progress["visits"].get(site["area_id"]) == Expedition.VERIFIED else "Next route: %s."
		var status := "%s %d of %d approved arrivals verified." % [route % site["display_name"], verified, total]
		return status if verified == total else status + " Choose a destination at the Anchorhouse outbound pad."
	return "The filed route leads to %s. Depart from the outbound pad at the Meridian Anchorhouse." % site["display_name"]

func _engine_journal() -> String:
	var engine: Dictionary = _checkpoint["summit"]["engine"]
	var cell := _coordinate(_checkpoint["travel"]["cell"])
	if engine["active"]:
		var note := "The Celestial Engine is stable. The service platform is running. Ekur-Nibiru opening complete."
		if _checkpoint["return_current"] == ReturnCurrent.UNREAD:
			note += " Check the restored flow at the Canal Rings pressure wheel."
		elif _checkpoint["sink"]["register_filed"] and _checkpoint["dry_quays_nexus"] == Nexus.DORMANT:
			note += " Record the return signal at the Summit temple."
		return note
	if engine["coolant_open"]:
		return "Coolant is circulating. Return to the engine console to bring it online."
	if engine["surges"] > 0 and cell == SummitRoute.LANDING_CELL:
		return "The engine surged and forced the party back to the landing. Open the coolant return before trying again."
	return "The Custodian is disabled. Open the coolant return south of the checkpoint before starting the engine. Starting it dry will force a retreat."

func _canal_journal() -> String:
	if _checkpoint["summit"]["engine"]["active"]:
		match _checkpoint["return_current"]:
			ReturnCurrent.UNREAD:
				return "The Return Current. Take a pressure reading at the wheel below the far-bank lock."
			ReturnCurrent.MEASURED:
				return "The return pressure is steady. Test the powered lock at the far bank."
			ReturnCurrent.TESTED:
				return "The lock responded. File the readings at the west-bank audit desk to commission the maintenance carriage."
			ReturnCurrent.FILED:
				if _checkpoint["canal_dispatch"] != CanalDispatch.UNISSUED:
					return _canal_dispatch_journal(Campaign.CANAL_ZONE)
				return _lockkeeper_journal(Campaign.CANAL_ZONE)
	var bridge: Dictionary = _checkpoint["canal"]
	if Campaign.ambush_status(_checkpoint) == "won":
		var route: Dictionary = _checkpoint["summit_route"]
		if not route["lock_open"]:
			return "The bridge and far bank are open. Open the far-bank lock gate to reach the engine lift."
		if route["steam_diverted"]:
			return "Steam is diverted. The engine lift connects the Canal Rings to the Summit."
		if route["steam_incidents"] > 0 and _coordinate(_checkpoint["travel"]["cell"]) == SummitRoute.LOCK_CELL:
			return "Live steam drove the party back to the lock gate. Divert it at the pressure wheel before stepping onto the lift."
		return "Follow the gantry to the pressure wheel. Live steam will force a retreat to the lock gate if you try to reach the lift before diverting it."
	if bridge["clearance"]:
		return "The Ledger Warden cleared the crossing and issued a work coat and binding cord. The bridge workbench is ready. Watch the blind turn by the bridge pier."
	if bridge["failed_crossings"] > 0:
		return "Your party regrouped at the lower stair. The Ledger Warden suspended bridge clearance. Present the permit again to retry."
	return "Present your permit at the bridge approach before crossing. The Canal provisioner trades materials at the stair."

func _lockkeeper_journal(zone: String) -> String:
	match _checkpoint["missing_lockkeeper"]:
		Lockkeeper.UNSTARTED:
			return "The carriage is running. The report earned %d XP per character. Ask the Warden at the audit desk about The Missing Lockkeeper." % ReturnCurrent.REPORT_XP
		Lockkeeper.ASSIGNED:
			if zone == Lockkeeper.ZONE:
				return "The aisle is flooded. Open the drain bypass on the intake side."
			return "Take the carriage to the pressure wheel and enter the lower pump gallery."
		Lockkeeper.DRAINED:
			if zone == Lockkeeper.ZONE:
				return "The aisle is drained. Reach the stranded lockkeeper on the far watch platform."
			return "Return to the drained pump gallery through the hatch at the pressure wheel."
		Lockkeeper.ESCORTING:
			return "The lockkeeper is with you. Return across the drained aisle to the hatch."
		Lockkeeper.AT_CARRIAGE:
			return "The lockkeeper is waiting at the wheel. Take the westbound carriage together."
		Lockkeeper.AT_DESK:
			return "The lockkeeper is safe at the audit desk. Report the rescue to the Warden."
		Lockkeeper.FILED:
			return "The lockkeeper is back on duty. The rescue earned %d XP per character. Visit the Canal Records Office from the audit desk." % Lockkeeper.REPORT_XP
	return ""

func _water_writ_journal() -> String:
	var progress: Dictionary = _checkpoint["water_writ"]
	var route: String = progress["route"]
	if progress["filed"]:
		var note := "The Water Writ opens a two-way passage to %s." % WaterWrit.DESTINATIONS[route]
		var seal: Dictionary = _checkpoint["counterseal"]
		if Counterseal.filed(seal):
			if _checkpoint["sink"]["register_copied"]:
				return _sink_journal(WaterWrit.ZONE)
			if _checkpoint["canal_dispatch"] == CanalDispatch.UNISSUED:
				return note + " The counterseal earned %d XP per character. Collect the sealed dispatch at the register." % Counterseal.REPORT_XP
			return _canal_dispatch_journal(WaterWrit.ZONE)
		if seal["impression"]:
			return note + " File the recovered counterseal at the passage register."
		return note + " The writ earned %d XP per character. Enter the Sealhouse from the register to recover the counterseal." % WaterWrit.REPORT_XP
	if not route.is_empty():
		return "Take the authorized gate to the register and file the writ."
	if WaterWrit.records_read(progress):
		return "The review desk can assign the passage to relief crews at the Lower Archive stair or freight crews at the far-bank lock."
	return "The Water Writ. Review the relief roster and the freight tally before issuing a passage."

func _counterseal_journal() -> String:
	var progress: Dictionary = _checkpoint["counterseal"]
	if Counterseal.filed(progress):
		return "The registrar recorded the counterseal and the way to the press remains clear."
	if progress["impression"]:
		return "Bring the impression back to the passage register."
	var status := Campaign.encounter_status(_checkpoint, ArchiveEncounter.SEAL_BAILIFF_ID)
	if status == "won":
		return "The press gate is open. Continue to the counterseal press."
	if status in ["defeated", "withdrawn"]:
		return "The party regrouped at the entrance. Return to the Bailiff's post to retry."
	return "The Counterseal. Reach the Bailiff's post and clear the way to the press."

func _canal_dispatch_journal(zone: String) -> String:
	var route: String = _checkpoint["water_writ"]["route"]
	var stage: String = _checkpoint["canal_dispatch"]
	if stage == CanalDispatch.DELIVERED:
		var note := "The depot logged the dispatch. Delivery earned %d XP per character. The skiff still serves %s." % [CanalDispatch.REPORT_XP, WaterWrit.DESTINATIONS[route]]
		if zone == CanalDispatch.ZONE:
			note += " The depot walkway continues to Dry Quays."
		return note
	if zone != CanalDispatch.ZONE:
		return "The Canal Dispatch. Board the skiff at %s to deliver the packet to %s at Outer Sluice Depot." % [WaterWrit.DESTINATIONS[route], CanalDispatch.DESK_NAMES[route]]
	if stage == CanalDispatch.ISSUED:
		return "Raise the berth signal to open the depot swing gate."
	return "The gate is open. Deliver the sealed dispatch to %s." % CanalDispatch.DESK_NAMES[route]

func _dry_quays_journal() -> String:
	var progress: Dictionary = _checkpoint["dry_quays"]
	if progress["manifest_reported"]:
		var expedition: Dictionary = _checkpoint["cedar_spine"]
		if expedition["reported"]:
			if _checkpoint["sink"]["register_filed"]:
				match _checkpoint["dry_quays_nexus"]:
					Nexus.DORMANT:
						return "Record the Celestial Engine's return signal at the Summit temple."
					Nexus.SIGNAL_RECORDED:
						return "Carry the recorded signal to the Dry Quays nexus to attune the relay."
					Nexus.ATTUNED:
						return "The attuned nexus serves the Summit temple and Iltara Harbor Court."
			return "The factor restored the households' names to the city record. The expedition earned %d XP per character. The original register may still be in the Sink under the Lower Archive." % CedarSpine.REPORT_XP
		if expedition["houses_found"]:
			return "The quay factor is ready to file the households' signed account."
		return "The manifest earned %d XP per character. Follow the frontier gate beyond the loading table to Cedar Spine." % DryQuays.REPORT_XP
	if progress["manifest_copied"]:
		return "Bring the copied cargo manifest to the quay factor."
	if not progress["briefed"]:
		return "The Dry Quays Manifest. Speak with the quay factor about the missing cargo records."
	var status := Campaign.encounter_status(_checkpoint, ArchiveEncounter.QUAY_ID)
	if status == "won":
		return "The loading table is clear. Copy the cargo manifest."
	if status in ["defeated", "withdrawn"]:
		return "The party regrouped at the quay entrance. Return to the gate to retry."
	return "The Pressure Agent holds the loading table. Confront the agent at the mustering yard gate."

func _cedar_spine_journal() -> String:
	var progress: Dictionary = _checkpoint["cedar_spine"]
	if progress["reported"]:
		var cell := _coordinate(_checkpoint["travel"]["cell"])
		var anchor := Wilderness.anchor_at(cell)
		match Campaign.cedar_wilderness_status(_checkpoint, anchor):
			Wilderness.READY:
				return "Tracks lead into the grove. The marauder is nearby." if anchor == Wilderness.GROVE_ID else "A Pressure Front patrol has stopped along the ridge."
			Wilderness.QUIET:
				return "This trail is quiet. Explore Cedar Spine before checking it again."
			Wilderness.FRIENDLY:
				return "The Pressure Front patrol recognizes the Archive Accord and lets the party pass."
		return "The households' names are back in the city record. Optional encounters lie in the grove and on the ridge trail."
	if progress["houses_found"]:
		return "The camp rolls replaced the households' names with freight numbers. Take their signed account to the quay factor."
	var status := Campaign.encounter_status(_checkpoint, ArchiveEncounter.MARAUDER_ID)
	if status == "won":
		return "The camp passage is clear. Find the relocated households at the caravan landing."
	if status in ["defeated", "withdrawn"]:
		return "The party regrouped at the frontier gate. The trail is still charted and the camp can be retried."
	if progress["trail_charted"]:
		return "Follow the charted trail to the marauder camp and clear the passage."
	return "The Cedar Spine Expedition. Chart the caravan trail from the ridge lookout."

func _sink_journal(zone: String) -> String:
	if _checkpoint["iltara_vision"] == RiftVision.REPORTED:
		return _star_engine_journal(false)
	var progress: Dictionary = _checkpoint["sink"]
	if progress["register_filed"]:
		var note := "The registrar matched the flooded register to the Cedar Spine account. Filing earned %d XP per character." % Sink.REPORT_XP
		if _checkpoint["dry_quays_nexus"] == Nexus.DORMANT:
			note += " A relay in Dry Quays answers the Celestial Engine. Record its return signal at the Summit temple."
		return note
	if progress["register_copied"]:
		return "The register lists the original household names beside the freight numbers. File the copy at the Canal Records Office passage register."
	if zone != Sink.ZONE:
		return "The signed Cedar Spine account points to the flooded register. Take the stair to the Sink in the Lower Archive."
	if not progress["gallery_drained"]:
		return "The gallery is flooded. Open the drain at the wheel on the upper ledge."
	var status := Campaign.encounter_status(_checkpoint, ArchiveEncounter.ASH_BOUND_ID)
	if status == "won":
		return "The east vault is clear. Copy the flooded register."
	if status in ["defeated", "withdrawn"]:
		return "The party regrouped at the stair. The gallery is still drained and the Ash-Bound House can be retried."
	return "The drained gallery leads to the Ash-Bound House at the east vault."

func _trial_status() -> String:
	return Campaign.encounter_status(_checkpoint, ArchiveEncounter.TRIAL_ID)

func _refresh_equipment(owned: Array[String]) -> void:
	_pack_heading.visible = not owned.is_empty()
	for item in _equipment_rows:
		var row: Dictionary = _equipment_rows[item]
		var selector: OptionButton = row["selector"]
		row["label"].visible = item in owned
		selector.visible = item in owned
		if not selector.visible:
			continue
		if selector.item_count == 0:
			_add_choice(selector, "Stowed in party pack", "")
			for id in ArchiveEncounter.PARTY:
				_add_choice(selector, "Wearer · %s" % _checkpoint[id]["name"], id)
				var index := selector.item_count - 1
				if not _campaign.equipment_fits(_checkpoint, item, id):
					selector.set_item_disabled(index, true)
					selector.set_item_tooltip(index, "Incompatible with this member’s class or species.")
		_select_choice(selector, _checkpoint["equipment"].get(item, ""))

func _assign_equipment(_index: int, item: String) -> void:
	var selector: OptionButton = _equipment_rows[item]["selector"]
	var result := _campaign.equip_item(item, _choice(selector))
	if result.get("ok", false):
		_checkpoint = result
		_refresh_equipment(Campaign.pack_equipment(_checkpoint))
		_level_up.show_party(_campaign, _checkpoint)
		_storage_panel.show_storage(_campaign, _checkpoint)
		_feedback.text = "Equipment saved."
	else:
		_select_choice(selector, _checkpoint["equipment"].get(item, ""))
		_feedback.text = "The equipment change could not be saved."

func _coordinate(value: Dictionary) -> Vector2i:
	return Vector2i(int(value.get("x", -1)), int(value.get("y", -1)))

func _hide_creation() -> void:
	_name_keyboard.close(false)
	for control in [_name_input, _species_input, _class_input, _body_input, _origin_input, _starter_build, _back, _creation_requirements]:
		control.hide()

func _choice(control: OptionButton) -> String:
	return str(control.get_item_metadata(control.selected)) if control.selected >= 0 else ""

func _add_choice(control: OptionButton, label: String, value: String) -> void:
	control.add_item(label)
	control.set_item_metadata(control.item_count - 1, value)

func _select_choice(control: OptionButton, value: String) -> void:
	for index in range(control.item_count):
		if control.get_item_metadata(index) == value:
			control.select(index)
			return
