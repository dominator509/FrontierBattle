extends RefCounted

const Aurelion = preload("res://src/runtime/AurelionReturningLight.gd")
const Varrak = preload("res://src/runtime/VarrakFurnaceWatch.gd")
const Calitha = preload("res://src/runtime/CalithaQuietSignal.gd")
const Court = preload("res://src/runtime/AstralReflectionCourt.gd")

const UNSTARTED := "unstarted"
const BRIEFED := "briefed"
const VERIFIED := "verified"
const FILED := "filed"
const INITIAL_PROGRESS := {"stage": UNSTARTED, "sequence": []}

const BEGIN := "begin_homeward_accord"
const QUEUE := "queue_homeward_bearing"
const CLEAR := "clear_homeward_sequence"
const TEST := "test_homeward_sequence"
const FILE := "file_homeward_accord"
const INTERFERENCE := "homeward_sequence_interference"

const BEARINGS := {
	Aurelion.ARRIVAL_ID: "Aurelion",
	Calitha.ARRIVAL_ID: "Calitha",
	Court.ZONE: "Reflection Court",
	Varrak.ARRIVAL_ID: "Varrak"
}
const SLOT_RULES := "Aurelion must sound immediately before the Reflection Court. Calitha acknowledges the echo in the last slot. Varrak must sound before Aurelion."
const REPORT_XP := 9000

static func missing_bearings(state: Dictionary) -> PackedStringArray:
	var missing := PackedStringArray()
	if state["aurelion_beacon"] != Aurelion.FILED:
		missing.append(BEARINGS[Aurelion.ARRIVAL_ID])
	if state["varrak_furnace_watch"]["stage"] != Varrak.FILED:
		missing.append(BEARINGS[Varrak.ARRIVAL_ID])
	if state["calitha_quiet_signal"]["stage"] != Calitha.FILED:
		missing.append(BEARINGS[Calitha.ARRIVAL_ID])
	if state["astral_reflection_court"]["stage"] != Court.FILED:
		missing.append(BEARINGS[Court.ZONE])
	return missing

static func valid_sequence(sequence: Array) -> bool:
	if sequence.size() != BEARINGS.size():
		return false
	var beacon := sequence.find(Aurelion.ARRIVAL_ID)
	return sequence.find(Court.ZONE) == beacon + 1 and sequence.back() == Calitha.ARRIVAL_ID and sequence.find(Varrak.ARRIVAL_ID) < beacon

static func read_progress(value: Variant) -> Dictionary:
	if not value is Dictionary or value.get("stage") not in [UNSTARTED, BRIEFED, VERIFIED, FILED] or not value.get("sequence") is Array:
		return {}
	var sequence: Array[String] = []
	for id in value["sequence"]:
		if not BEARINGS.has(id) or id in sequence:
			return {}
		sequence.append(id)
	var stage: String = value["stage"]
	if stage == UNSTARTED and not sequence.is_empty():
		return {}
	if stage in [VERIFIED, FILED] and not valid_sequence(sequence):
		return {}
	return {"stage": stage, "sequence": sequence}
