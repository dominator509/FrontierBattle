extends RefCounted
class_name Phase08WorldSyncClient20260521

## Phase 08 scaffold: Godot-side sync client adapter.
## This script is intentionally versioned. It does not perform real HTTP yet.
## The local client is never canonical authority.

var local_canon_version: String = "phase08-empty"
var client_version: String = "phase08-dev-client"
var schema_version: String = "phase08.sync.v1"
var last_warnings: Array[String] = []
var repair_required: bool = false

func build_sync_request(chain_id: int, requested_zone_id: String = "") -> Dictionary:
	return {
		"clientVersion": client_version,
		"schemaVersion": schema_version,
		"localCanonVersion": local_canon_version,
		"chainId": chain_id,
		"requestedZoneId": requested_zone_id
	}

func apply_sync_response(response: Dictionary) -> void:
	last_warnings.clear()
	repair_required = false
	if not response.get("ok", false):
		last_warnings.append("Sync response failed; block canonical gameplay.")
		return
	if response.get("staleClient", false):
		last_warnings.append("Client is stale; block high-risk gameplay until updated.")
	var diff: Dictionary = response.get("diff", {})
	if diff.get("repairRequired", false):
		repair_required = true
		last_warnings.append("Local canon cache repair is required.")
	local_canon_version = diff.get("toVersion", local_canon_version)
	for warning in response.get("warnings", []):
		last_warnings.append(str(warning))

func can_enter_canonical_gameplay() -> bool:
	return not repair_required and last_warnings.is_empty()
