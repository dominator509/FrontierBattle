# Local Phase 12 chunk streamer. Fetches local fixture/file chunks only; never canonical authority.
class_name Phase12ChunkStreamer
extends RefCounted

const REQUIRED_SCHEMA_VERSION := "phase12.20260521"
const AUTHORITY := "CLIENT_CHUNK_STREAMER_NOT_CANONICAL"

var loaded_chunks: Dictionary = {}
var chunk_sources: Dictionary = {}
var last_stream_report: Dictionary = {}

func register_loaded_chunk(chunk_key: String, chunk_data: Dictionary) -> void:
	var validation := validate_chunk(chunk_key, chunk_data)
	if validation.get("ok", false):
		loaded_chunks[chunk_key] = chunk_data.duplicate(true)

func is_loaded(chunk_key: String) -> bool:
	return loaded_chunks.has(chunk_key)

func get_loaded_chunk(chunk_key: String) -> Dictionary:
	return loaded_chunks.get(chunk_key, {})

func validate_chunk(expected_chunk_key: String, chunk_data: Dictionary) -> Dictionary:
	var errors: Array[String] = []
	var chunk_key := str(chunk_data.get("chunk_key", ""))
	if chunk_data.get("schema_version", "") != REQUIRED_SCHEMA_VERSION:
		errors.append("chunk_schema_version_unsupported")
	if expected_chunk_key != "" and chunk_key != expected_chunk_key:
		errors.append("chunk_key_mismatch:%s" % chunk_key)
	if chunk_key == "":
		errors.append("chunk_key_missing")
	if not chunk_data.has("grid") and (not chunk_data.has("width") or not chunk_data.has("height")):
		errors.append("chunk_grid_missing")
	if not (chunk_data.get("tiles", []) is Array):
		errors.append("chunk_tiles_missing")
	if not _valid_sha256(str(chunk_data.get("content_hash", ""))):
		errors.append("chunk_content_hash_invalid")
	if bool(chunk_data.get("canonical_authority", false)):
		errors.append("chunk_claims_canonical_authority")
	if bool(chunk_data.get("settlement_authority", false)):
		errors.append("chunk_claims_settlement_authority")
	return {
		"schema_version": "phase12.chunk_stream_validation.v1",
		"authority": AUTHORITY,
		"ok": errors.is_empty(),
		"chunk_key": chunk_key,
		"canonical_authority": false,
		"settlement_authority": false,
		"errors": errors,
		"warnings": ["chunk_streamer_cache_is_local_not_canonical"]
	}

func register_chunk_source(chunk_key: String, chunk_data: Dictionary) -> Dictionary:
	var validation := validate_chunk(chunk_key, chunk_data)
	if validation.get("ok", false):
		chunk_sources[chunk_key] = chunk_data.duplicate(true)
	return validation

func fetch_chunk_from_catalog(chunk_key: String, catalog: Dictionary = {}) -> Dictionary:
	var source := catalog
	if source.is_empty():
		source = chunk_sources
	var report := _empty_fetch_report(chunk_key, "catalog")
	if not source.has(chunk_key):
		report["blockers"].append("chunk_source_missing:%s" % chunk_key)
		last_stream_report = report
		return report
	var chunk_data = source.get(chunk_key, {})
	if not chunk_data is Dictionary:
		report["blockers"].append("chunk_source_not_dictionary:%s" % chunk_key)
		last_stream_report = report
		return report
	var validation := validate_chunk(chunk_key, chunk_data)
	report["validation"] = validation
	report["blockers"].append_array(validation.get("errors", []))
	if validation.get("ok", false):
		loaded_chunks[chunk_key] = chunk_data.duplicate(true)
		report["ok"] = true
		report["checks"].append("phase12_chunk_fetched_from_catalog")
		report["loaded_chunk_keys"].append(chunk_key)
	last_stream_report = report
	return report

func fetch_chunk_from_file(file_path: String, expected_chunk_key: String = "") -> Dictionary:
	var report := _empty_fetch_report(expected_chunk_key, "local_file")
	if file_path.strip_edges() == "":
		report["blockers"].append("chunk_file_path_missing")
		last_stream_report = report
		return report
	if file_path.contains(".."):
		report["blockers"].append("chunk_file_path_unsafe")
		last_stream_report = report
		return report
	if not FileAccess.file_exists(file_path):
		report["blockers"].append("chunk_file_missing")
		last_stream_report = report
		return report
	var parsed = JSON.parse_string(FileAccess.get_file_as_string(file_path))
	if not parsed is Dictionary:
		report["blockers"].append("chunk_file_json_invalid")
		last_stream_report = report
		return report
	var chunk_key := expected_chunk_key
	if chunk_key == "":
		chunk_key = str(parsed.get("chunk_key", ""))
	report = fetch_chunk_from_catalog(chunk_key, {chunk_key: parsed})
	report["source"] = "local_file"
	report["source_path_redacted"] = _redact_path(file_path)
	last_stream_report = report
	return report

func required_neighbor_keys(chunk: Dictionary) -> Array[String]:
	var keys: Array[String] = []
	for k in chunk.get("neighbor_chunks", []):
		keys.append(str(k))
	return keys

func stream_neighbor_ring(chunk_key: String, catalog: Dictionary = {}, max_new_chunks: int = 8) -> Dictionary:
	var report := {
		"schema_version": "phase12.chunk_stream_neighbor_ring.v1",
		"authority": AUTHORITY,
		"origin_chunk_key": chunk_key,
		"requested_neighbor_keys": [],
		"loaded_chunk_keys": [],
		"cache_hit_keys": [],
		"missing_chunk_keys": [],
		"ok": false,
		"canonical_authority": false,
		"settlement_authority": false,
		"checks": [],
		"blockers": [],
		"warnings": ["chunk_streaming_is_local_fixture_rehearsal_not_device_performance_evidence"]
	}
	if not is_loaded(chunk_key):
		var origin_fetch := fetch_chunk_from_catalog(chunk_key, catalog)
		if not origin_fetch.get("ok", false):
			report["blockers"].append("origin_chunk_not_loaded:%s" % chunk_key)
			report["blockers"].append_array(origin_fetch.get("blockers", []))
			last_stream_report = report
			return report
	report["loaded_chunk_keys"].append(chunk_key)
	var neighbors := required_neighbor_keys(get_loaded_chunk(chunk_key))
	report["requested_neighbor_keys"] = neighbors
	var streamed := 0
	for neighbor_key in neighbors:
		if is_loaded(neighbor_key):
			report["cache_hit_keys"].append(neighbor_key)
			continue
		if streamed >= max_new_chunks:
			report["missing_chunk_keys"].append(neighbor_key)
			report["blockers"].append("chunk_stream_budget_exhausted:%s" % neighbor_key)
			continue
		var neighbor_fetch := fetch_chunk_from_catalog(neighbor_key, catalog)
		if neighbor_fetch.get("ok", false):
			report["loaded_chunk_keys"].append(neighbor_key)
			streamed += 1
		else:
			report["missing_chunk_keys"].append(neighbor_key)
			report["blockers"].append_array(neighbor_fetch.get("blockers", []))
	if report.get("blockers", []).is_empty():
		report["ok"] = true
		report["checks"].append("phase12_neighbor_ring_streamed")
		report["checks"].append("phase12_chunk_streamer_preserves_non_canonical_boundary")
	last_stream_report = report
	return report

func streaming_snapshot() -> Dictionary:
	var keys: Array[String] = []
	for key in loaded_chunks.keys():
		keys.append(str(key))
	keys.sort()
	return {
		"schema_version": "phase12.chunk_stream_snapshot.v1",
		"authority": AUTHORITY,
		"loaded_chunk_keys": keys,
		"loaded_chunk_count": keys.size(),
		"source_count": chunk_sources.size(),
		"last_stream_report": last_stream_report,
		"canonical_authority": false,
		"settlement_authority": false,
		"warnings": ["loaded_chunks_are_client_cache_not_canonical_world_state"]
	}

func streaming_stress_snapshot(origin_chunk_key: String, catalog: Dictionary = {}, platform_profile: Dictionary = {}) -> Dictionary:
	var max_new_chunks := int(platform_profile.get("max_new_chunks", platform_profile.get("maxLoadedChunks", 8)))
	var ring := stream_neighbor_ring(origin_chunk_key, catalog, max_new_chunks)
	var loaded_keys: Array[String] = []
	for key in loaded_chunks.keys():
		loaded_keys.append(str(key))
	loaded_keys.sort()
	var tile_count := 0
	var anchor_count := 0
	var minimap_cells: Array[Dictionary] = []
	for chunk_key in loaded_keys:
		var chunk: Dictionary = loaded_chunks.get(chunk_key, {})
		var coordinate: Dictionary = chunk.get("coordinate", {})
		tile_count += chunk.get("tiles", []).size()
		anchor_count += chunk.get("poi_anchors", []).size()
		anchor_count += chunk.get("encounter_anchors", []).size()
		anchor_count += chunk.get("event_anchors", []).size()
		minimap_cells.append({
			"chunk_key": chunk_key,
			"zone_id": str(chunk.get("zone_id", "")),
			"safety": str(chunk.get("safety", "unknown")),
			"chunk_x": int(coordinate.get("chunk_x", 0)),
			"chunk_y": int(coordinate.get("chunk_y", 0)),
			"symbol": _stress_minimap_symbol(chunk),
			"hidden_content_omitted": true
		})
	var tile_bytes := int(platform_profile.get("tile_bytes", 96))
	var anchor_bytes := int(platform_profile.get("anchor_bytes", 256))
	var chunk_overhead_bytes := int(platform_profile.get("chunk_overhead_bytes", 512))
	var minimap_bytes := int(platform_profile.get("minimap_bytes", 48))
	var estimated_bytes := (tile_count * tile_bytes) + (anchor_count * anchor_bytes) + (loaded_keys.size() * chunk_overhead_bytes) + (minimap_cells.size() * minimap_bytes)
	var blockers: Array[String] = []
	if not ring.get("ok", false):
		blockers.append_array(ring.get("blockers", []))
	var max_loaded_chunks := int(platform_profile.get("max_loaded_chunks", platform_profile.get("maxLoadedChunks", 32)))
	var max_estimated_bytes := int(platform_profile.get("max_estimated_bytes", platform_profile.get("maxEstimatedBytes", 1024 * 1024)))
	var max_minimap_cells := int(platform_profile.get("max_minimap_cells", platform_profile.get("maxMinimapCells", 64)))
	if loaded_keys.size() > max_loaded_chunks:
		blockers.append("stress_loaded_chunk_budget_exceeded")
	if estimated_bytes > max_estimated_bytes:
		blockers.append("stress_memory_budget_exceeded")
	if minimap_cells.size() > max_minimap_cells:
		blockers.append("stress_minimap_cell_budget_exceeded")
	var stress_basis := {
		"origin_chunk_key": origin_chunk_key,
		"loaded_chunk_keys": loaded_keys,
		"tile_count": tile_count,
		"anchor_count": anchor_count,
		"estimated_bytes": estimated_bytes,
		"minimap_cells": minimap_cells,
		"platform_profile": platform_profile
	}
	var report := {
		"schema_version": "phase12.chunk_stream_stress_snapshot.v1",
		"authority": AUTHORITY,
		"origin_chunk_key": origin_chunk_key,
		"loaded_chunk_keys": loaded_keys,
		"loaded_chunk_count": loaded_keys.size(),
		"tile_count": tile_count,
		"anchor_count": anchor_count,
		"minimap_cell_count": minimap_cells.size(),
		"estimated_bytes": estimated_bytes,
		"max_loaded_chunks": max_loaded_chunks,
		"max_estimated_bytes": max_estimated_bytes,
		"max_minimap_cells": max_minimap_cells,
		"ring_report": ring,
		"minimap_cells": minimap_cells,
		"canonical_authority": false,
		"settlement_authority": false,
		"procedural_preview_authority": "local_preview_only_requires_canon_approval",
		"checks": [
			"phase12_chunk_stream_stress_snapshot_emitted",
			"phase12_streaming_stress_preserves_non_canonical_boundary"
		],
		"blockers": blockers.duplicate(),
		"warnings": [
			"chunk_stream_stress_is_local_headless_evidence_not_device_performance",
			"loaded_chunks_are_client_cache_not_canonical_world_state"
		]
	}
	report["ok"] = report.get("blockers", []).is_empty()
	report["stress_hash"] = _stable_hash(stress_basis)
	last_stream_report = report
	return report

func unload_chunk(chunk_key: String) -> void:
	loaded_chunks.erase(chunk_key)

func _empty_fetch_report(chunk_key: String, source: String) -> Dictionary:
	return {
		"schema_version": "phase12.chunk_stream_fetch.v1",
		"authority": AUTHORITY,
		"chunk_key": chunk_key,
		"source": source,
		"ok": false,
		"loaded_chunk_keys": [],
		"checks": [],
		"blockers": [],
		"warnings": ["chunk_fetch_is_local_rehearsal_not_cdn_or_canonical_evidence"],
		"canonical_authority": false,
		"settlement_authority": false
	}

func _valid_sha256(value: String) -> bool:
	if not value.begins_with("sha256:"):
		return false
	if value.length() != 71:
		return false
	for index in range(7, value.length()):
		var code := value.unicode_at(index)
		var is_digit := code >= 48 and code <= 57
		var is_lower_hex := code >= 97 and code <= 102
		if not (is_digit or is_lower_hex):
			return false
	return true

func _redact_path(file_path: String) -> String:
	return "<redacted>/" + file_path.get_file()

func _stress_minimap_symbol(chunk: Dictionary) -> String:
	if chunk.get("encounter_anchors", []).size() > 0:
		return "!"
	if chunk.get("poi_anchors", []).size() > 0:
		return "+"
	var safety := str(chunk.get("safety", "unknown"))
	if safety == "hardcore":
		return "H"
	if safety == "hostile" or safety == "war":
		return "W"
	if safety == "frontier":
		return "F"
	return "."

func _stable_hash(value: Variant) -> String:
	var context := HashingContext.new()
	context.start(HashingContext.HASH_SHA256)
	context.update(JSON.stringify(value).to_utf8_buffer())
	return "sha256:" + context.finish().hex_encode()
