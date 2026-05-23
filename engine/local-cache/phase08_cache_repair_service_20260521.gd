extends RefCounted
class_name Phase08CacheRepairService20260521

## Phase 08 scaffold: local verified cache repair service.
## This service repairs a local cache mirror only. It cannot create or modify canon.

var repair_log: Array[String] = []
var cache_marked_suspect: bool = false

func mark_cache_suspect(reason: String) -> void:
	cache_marked_suspect = true
	repair_log.append("CACHE_SUSPECT: " + reason)

func plan_full_rebuild() -> Array[String]:
	return [
		"Block dangerous gameplay interactions.",
		"Mark local cache as suspect.",
		"Delete affected local canon records.",
		"Fetch latest verified chain/indexer records.",
		"Verify content package hashes.",
		"Rebuild local verified cache.",
		"Recompute local state hash.",
		"Resume only after verification passes."
	]

func complete_repair(new_canon_version: String) -> Dictionary:
	cache_marked_suspect = false
	repair_log.append("CACHE_REPAIRED_TO_VERSION: " + new_canon_version)
	return {
		"repaired": true,
		"canonVersion": new_canon_version,
		"note": "Local cache repaired; canonical truth remains blockchain registry plus verified manifests."
	}
