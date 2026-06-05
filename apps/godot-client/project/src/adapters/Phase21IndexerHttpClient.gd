extends Node
class_name Phase21IndexerHttpClient

const Phase21IndexerApiAdapter = preload("res://src/adapters/Phase21IndexerApiAdapter.gd")
const DeterministicStateHasher = preload("res://src/simulation/DeterministicStateHasher.gd")

var adapter: Phase21IndexerApiAdapter
var timeout_seconds := 15.0

var _hasher := DeterministicStateHasher.new()

func _ready() -> void:
	if adapter == null:
		adapter = Phase21IndexerApiAdapter.new()

func configure(config: Dictionary = {}) -> void:
	if adapter == null:
		adapter = Phase21IndexerApiAdapter.new()
	adapter.configure(config)
	timeout_seconds = float(config.get("timeout_seconds", timeout_seconds))

func build_read_execution_plan(input: Dictionary = {}) -> Dictionary:
	if adapter == null:
		configure({})
	var handoff: Dictionary = adapter.build_phase21_client_readiness_handoff(input)
	var request_plan: Dictionary = handoff.get("http_request_plan", {})
	return {
		"schema_version": "phase21.client_indexer_http_execution_plan.v1",
		"authority": "CLIENT_INDEXER_HTTP_EXECUTION_PLAN_NOT_CANONICAL",
		"canonical_authority": false,
		"settlement_authority": false,
		"handoff": handoff,
		"request_plan": request_plan,
		"request_count": int(request_plan.get("request_count", 0)),
		"executable_request_count": int(request_plan.get("executable_request_count", 0)),
		"ready_for_http_request_execution": request_plan.get("status") == "ready",
		"client_can_apply_canonical_changes": false,
		"checks": ["phase21_indexer_http_execution_plan_built"] + request_plan.get("checks", []),
		"blockers": request_plan.get("blockers", []).duplicate(true),
		"warnings": [
			"http_execution_plan_is_client_read_plumbing_not_deployed_service_evidence",
			"indexer_responses_must_validate_non_canonical_authority_before_use"
		],
		"execution_plan_hash": _hash({
			"requests": request_plan.get("requests", []),
			"blockers": request_plan.get("blockers", [])
		})
	}

func complete_with_http_results(execution_plan: Dictionary, http_results: Dictionary) -> Dictionary:
	if adapter == null:
		configure({})
	var handoff: Dictionary = execution_plan.get("handoff", {})
	var validation: Dictionary = adapter.validate_http_response_batch(handoff.get("requests", []), http_results)
	return {
		"schema_version": "phase21.client_indexer_http_execution_result.v1",
		"authority": "CLIENT_INDEXER_HTTP_EXECUTION_RESULT_NOT_CANONICAL",
		"canonical_authority": false,
		"settlement_authority": false,
		"executed_request_count": http_results.size(),
		"response_validation": validation,
		"all_http_responses_ok": validation.get("all_http_responses_ok", false),
		"all_responses_non_canonical": validation.get("all_responses_non_canonical", false),
		"client_can_apply_canonical_changes": false,
		"checks": ["phase21_indexer_http_execution_results_validated"] + validation.get("checks", []),
		"blockers": validation.get("blockers", []).duplicate(true),
		"warnings": [
			"http_execution_result_is_rebuildable_indexer_mirror_evidence_not_canonical_authority"
		],
		"execution_result_hash": _hash({
			"http_results": http_results,
			"validation": validation
		})
	}

func execute_read_plan(execution_plan: Dictionary) -> Dictionary:
	var request_plan: Dictionary = execution_plan.get("request_plan", {})
	if request_plan.get("status") != "ready":
		return _blocked_execution_result(
			execution_plan,
			["phase21_indexer_http_request_plan_not_ready"] + request_plan.get("blockers", [])
		)
	var http_results := {}
	var blockers: Array[String] = []
	for planned_request in request_plan.get("requests", []):
		if planned_request.get("safe_for_execution") != true:
			blockers.append("%s_http_request_not_safe_for_execution" % str(planned_request.get("endpoint_id", "")))
			continue
		var endpoint_id := str(planned_request.get("endpoint_id", ""))
		var url := str(planned_request.get("url", ""))
		if endpoint_id.is_empty() or url.is_empty():
			blockers.append("%s_http_request_missing_executable_url" % endpoint_id)
			continue
		var http := HTTPRequest.new()
		http.timeout = timeout_seconds
		add_child(http)
		var err := http.request(
			url,
			planned_request.get("headers", []),
			HTTPClient.METHOD_POST,
			str(planned_request.get("body_text", ""))
		)
		if err != OK:
			blockers.append("%s_http_request_start_failed:%s" % [endpoint_id, err])
			http.queue_free()
			continue
		var completed = await http.request_completed
		http_results[endpoint_id] = {
			"result": int(completed[0]),
			"status_code": int(completed[1]),
			"headers": completed[2],
			"body_text": PackedByteArray(completed[3]).get_string_from_utf8()
		}
		http.queue_free()
	if not blockers.is_empty():
		return _blocked_execution_result(execution_plan, blockers)
	return complete_with_http_results(execution_plan, http_results)

func _blocked_execution_result(execution_plan: Dictionary, blockers: Array) -> Dictionary:
	return {
		"schema_version": "phase21.client_indexer_http_execution_result.v1",
		"authority": "CLIENT_INDEXER_HTTP_EXECUTION_RESULT_NOT_CANONICAL",
		"canonical_authority": false,
		"settlement_authority": false,
		"executed_request_count": 0,
		"all_http_responses_ok": false,
		"all_responses_non_canonical": false,
		"client_can_apply_canonical_changes": false,
		"checks": [],
		"blockers": blockers,
		"warnings": [
			"http_execution_blocked_before_network_or_canonical_effect"
		],
		"execution_result_hash": _hash({
			"execution_plan_hash": execution_plan.get("execution_plan_hash", ""),
			"blockers": blockers
		})
	}

func _hash(value: Variant) -> String:
	return _hasher.stable_hash(value)
