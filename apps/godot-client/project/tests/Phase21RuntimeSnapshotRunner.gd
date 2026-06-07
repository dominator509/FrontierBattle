extends SceneTree

func _init() -> void:
	var output_path := _arg_value("--out")
	if output_path == "":
		output_path = OS.get_environment("PHASE21_RUNTIME_SNAPSHOT_OUT")
	if output_path == "":
		push_error("phase21_runtime_snapshot_out_required")
		quit(64)
		return

	var flow_script = load("res://src/runtime/phase21_gameplay_flow_view_20260605.gd")
	var flow = flow_script.new()
	var summary: Dictionary = flow.run_default_flow()
	var origin_pipeline: Dictionary = summary.get("origin_production_pipeline", {})
	var handoff_matrix: Dictionary = summary.get("production_scene_handoffs", {})
	var report := {
		"schema_version": "phase21.godot_runtime_snapshot.v1",
		"authority": "PHASE21_GODOT_RUNTIME_SNAPSHOT_NOT_CANONICAL",
		"canonical_authority": false,
		"settlement_authority": false,
		"flow_hash": summary.get("flow_hash", ""),
		"origin_pipeline_hash": origin_pipeline.get("origin_pipeline_hash", ""),
		"handoff_matrix_hash": handoff_matrix.get("handoff_matrix_hash", ""),
		"species_resolution_count": origin_pipeline.get("species_resolution_count", 0),
		"starting_area_count": origin_pipeline.get("starting_area_count", 0),
		"act_i_progression_preview_count": origin_pipeline.get("act_i_progression_preview_count", 0),
		"parallax_destination_preview_count": origin_pipeline.get("parallax_destination_preview_count", 0),
		"origin_encounter_chain_count": origin_pipeline.get("origin_encounter_chain_count", 0),
		"origin_pipeline_all_ok": origin_pipeline.get("all_origin_content_ok", false),
		"handoff_matrix_all_ok": handoff_matrix.get("all_review_bound", false) == true and handoff_matrix.get("all_non_authoritative", false) == true,
		"checks": [
			"phase21_default_flow_executed",
			"phase21_origin_pipeline_snapshot_emitted",
			"phase21_handoff_matrix_snapshot_emitted"
		],
		"warnings": [
			"runtime_snapshot_is_headless_local_evidence_not_device_or_platform_approval",
			"signed_platform_exports_and_external_approvals_remain_external"
		]
	}
	var blockers: Array[String] = []
	if report.get("flow_hash", "") == "":
		blockers.append("flow_hash_missing")
	if report.get("origin_pipeline_hash", "") == "":
		blockers.append("origin_pipeline_hash_missing")
	if report.get("handoff_matrix_hash", "") == "":
		blockers.append("handoff_matrix_hash_missing")
	if int(report.get("species_resolution_count", 0)) < 17:
		blockers.append("species_resolution_count_incomplete")
	if int(report.get("starting_area_count", 0)) < 17:
		blockers.append("starting_area_count_incomplete")
	if int(report.get("act_i_progression_preview_count", 0)) < 16:
		blockers.append("act_i_progression_preview_count_incomplete")
	if int(report.get("parallax_destination_preview_count", 0)) < 16:
		blockers.append("parallax_destination_preview_count_incomplete")
	if int(report.get("origin_encounter_chain_count", 0)) < 16:
		blockers.append("origin_encounter_chain_count_incomplete")
	if report.get("origin_pipeline_all_ok") != true:
		blockers.append("origin_pipeline_not_ok")
	if report.get("handoff_matrix_all_ok") != true:
		blockers.append("handoff_matrix_not_ok")
	report["blockers"] = blockers
	report["status"] = "passed" if blockers.is_empty() else "failed"

	var file := FileAccess.open(output_path, FileAccess.WRITE)
	if file == null:
		push_error("phase21_runtime_snapshot_write_failed:%s" % output_path)
		flow.free()
		quit(1)
		return
	file.store_string(JSON.stringify(report, "\t") + "\n")
	file.close()
	flow.free()
	if blockers.is_empty():
		quit(0)
	else:
		quit(2)

func _arg_value(flag: String) -> String:
	var args := OS.get_cmdline_user_args()
	for index in range(args.size()):
		if args[index] == flag and index + 1 < args.size():
			return str(args[index + 1])
	return ""
