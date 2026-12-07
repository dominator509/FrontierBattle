extends RefCounted

const Iltara = preload("res://src/runtime/IltaraHarborCourt.gd")

const UNSTARTED := "unstarted"
const REVIEWING := "reviewing"
const MATCHED := "matched"
const FILED := "filed"
const STAGES := [UNSTARTED, REVIEWING, MATCHED, FILED]
const INITIAL_PROGRESS := {"stage": UNSTARTED, "records": []}

const BEGIN := "begin_convergence_comparison"
const READ_BASELINE := "read_convergence_baseline"
const READ_SURVEY := "read_convergence_riftwatch_survey"
const READ_CALIBRATION := "read_convergence_anchorhouse_trace"
const NO_CORRECTION := "convergence_no_correction"
const RETURN_ONLY := "convergence_return_correction"
const BOTH_LEGS := "convergence_both_legs_correction"
const OUTBOUND_ONLY := "convergence_outbound_correction"
const FILE := "file_convergence_comparison"
const REPORT_XP := 3900
const ACT_III_LEVEL := 20

const RECORD_BY_CELL := {
	Iltara.ARRIVAL: READ_BASELINE, Iltara.OVERLOOK: READ_SURVEY, Iltara.ANCHORHOUSE_LIFT: READ_CALIBRATION
}
const BASELINE_BEATS := 2
const SURVEY_OUTBOUND_BEATS := 3
const STAMPED_TRACE := Vector2i(3, 2)
const CORRECTION_LEGS := {
	NO_CORRECTION: Vector2i(0, 0), RETURN_ONLY: Vector2i(0, 1),
	BOTH_LEGS: Vector2i(1, 1), OUTBOUND_ONLY: Vector2i(1, 0)
}

static func predicted_trace(action: String) -> Vector2i:
	var legs: Vector2i = CORRECTION_LEGS[action]
	return Vector2i(BASELINE_BEATS, BASELINE_BEATS) + legs * (SURVEY_OUTBOUND_BEATS - BASELINE_BEATS)

static func read_progress(value: Variant) -> Dictionary:
	if not value is Dictionary or value.get("stage") not in STAGES or not value.get("records") is Array:
		return {}
	var stage: String = value["stage"]
	var records: Array[String] = []
	for record in value["records"]:
		if record not in RECORD_BY_CELL.values() or record in records:
			return {}
		records.append(record)
	if stage == UNSTARTED and not records.is_empty():
		return {}
	if stage in [MATCHED, FILED] and records.size() != RECORD_BY_CELL.size():
		return {}
	return {"stage": stage, "records": records}
