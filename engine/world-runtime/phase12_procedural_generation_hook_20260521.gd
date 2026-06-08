# Procedural generation hook metadata. Does not generate canonical content by itself.
class_name Phase12ProceduralGenerationHook
extends RefCounted

static func canonical_generator_fingerprint(generator_id: String, generator_version: String, seed: String, input_hash: String) -> String:
	return "%s:%s:%s:%s" % [generator_id, generator_version, seed, input_hash]

static func requires_canon_approval(generator_record: Dictionary) -> bool:
	return str(generator_record.get("authority", "")) != "local_preview_only"

static func build_local_procedural_preview(plan: Dictionary) -> Dictionary:
	var constraints := plan.get("constraints", {})
	var generator := plan.get("generator", {})
	var radius := int(constraints.get("chunkRadius", 1))
	var chunk_size := int(constraints.get("chunkSize", 4))
	var chunks: Array = []
	for chunk_y in range(-radius, radius + 1):
		for chunk_x in range(-radius, radius + 1):
			chunks.append(_build_preview_chunk(generator, constraints, chunk_x, chunk_y, chunk_size))
	var tile_count := 0
	var walkable_tile_count := 0
	var anchor_kind_lookup := {}
	for chunk in chunks:
		for tile in chunk.get("tiles", []):
			tile_count += 1
			if not bool(tile.get("blocked", false)):
				walkable_tile_count += 1
		for anchor in chunk.get("anchors", []):
			anchor_kind_lookup[str(anchor.get("anchorKind", ""))] = true
	var anchor_kinds := anchor_kind_lookup.keys()
	anchor_kinds.sort()
	var output := {
		"schema_version": "phase12.procedural_preview_output.v1",
		"authority": "PROCEDURAL_PREVIEW_OUTPUT_NOT_CANONICAL",
		"canonical_authority": false,
		"settlement_authority": false,
		"generator_fingerprint": canonical_generator_fingerprint(
			str(generator.get("generatorId", "")),
			str(generator.get("generatorVersion", "")),
			str(generator.get("seed", "")),
			str(generator.get("inputHash", ""))
		),
		"source_manifest_ref": plan.get("sourceManifestRef", ""),
		"chunks": chunks,
		"tile_count": tile_count,
		"walkable_tile_count": walkable_tile_count,
		"anchor_kinds": anchor_kinds,
		"memory_estimate_bytes": chunks.size() * chunk_size * chunk_size * 128 + chunks.size() * 512,
		"warnings": ["procedural_preview_requires_protocol_approval", "client_cache_not_canonical"]
	}
	output["preview_hash"] = _stable_hash(output)
	return output

static func procedural_preview_validation_snapshot(plan: Dictionary) -> Dictionary:
	var output := build_local_procedural_preview(plan)
	var blockers: Array = []
	if plan.get("canonicalAuthority", false) != false:
		blockers.append("plan_claims_canonical_authority")
	if plan.get("settlementAuthority", false) != false:
		blockers.append("plan_claims_settlement_authority")
	if str(plan.get("authority", "")) != "LOCAL_PROCEDURAL_PREVIEW_NOT_CANONICAL":
		blockers.append("plan_authority_invalid")
	var generator := plan.get("generator", {})
	if str(generator.get("authority", "")) != "local_preview_only":
		blockers.append("generator_not_local_preview_only")
	if bool(generator.get("requiresProtocolApproval", false)) != true:
		blockers.append("generator_protocol_approval_boundary_missing")
	var activation_policy := plan.get("activationPolicy", {})
	if bool(activation_policy.get("clientCanRegisterCanonRegion", true)) != false:
		blockers.append("client_region_registration_allowed")
	if bool(activation_policy.get("clientCanSettleLocation", true)) != false:
		blockers.append("client_location_settlement_allowed")
	if bool(activation_policy.get("clientCanMintRewards", true)) != false:
		blockers.append("client_reward_minting_allowed")
	return {
		"schema_version": "phase12.procedural_preview_check.v1",
		"authority": "CLIENT_PROCEDURAL_PREVIEW_VALIDATOR_NOT_CANONICAL",
		"canonical_authority": false,
		"settlement_authority": false,
		"status": "passed" if blockers.is_empty() else "blocked",
		"blockers": blockers,
		"checks": [
			"procedural_preview_plan_not_canonical",
			"procedural_preview_hash_deterministic",
			"procedural_preview_requires_protocol_approval"
		],
		"chunk_count": output.get("chunks", []).size(),
		"tile_count": output.get("tile_count", 0),
		"anchor_kinds": output.get("anchor_kinds", []),
		"memory_estimate_bytes": output.get("memory_estimate_bytes", 0),
		"preview_hash": output.get("preview_hash", "")
	}

static func _build_preview_chunk(generator: Dictionary, constraints: Dictionary, chunk_x: int, chunk_y: int, chunk_size: int) -> Dictionary:
	var allowed_terrain: Array = constraints.get("allowedTerrain", ["grass", "wall"])
	var safety := _safety_for_coordinate(generator, constraints, chunk_x, chunk_y)
	var zone_id := "preview_%s_%d_%d" % [safety, chunk_x, chunk_y]
	var tiles: Array = []
	for y in range(chunk_size):
		for x in range(chunk_size):
			var terrain_index := _deterministic_int("%s:%d:%d:%d:%d:terrain" % [generator.get("seed", ""), chunk_x, chunk_y, x, y], allowed_terrain.size())
			var selected_terrain := str(allowed_terrain[terrain_index])
			var edge_wall := x == 0 and y == 0 and safety != "safe"
			tiles.append({
				"x": x,
				"y": y,
				"terrain": "wall" if edge_wall else selected_terrain,
				"blocked": edge_wall,
				"interaction": _interaction_for_tile(x, y, chunk_size, safety)
			})
	var anchors := [
		{"anchorId": "%s_safe_return" % zone_id, "anchorKind": "safe_return", "x": 0, "y": chunk_size - 1, "reviewAuthority": "validator_review_required"},
		{"anchorId": "%s_encounter" % zone_id, "anchorKind": "encounter", "x": chunk_size - 1, "y": chunk_size - 1, "reviewAuthority": "validator_review_required"},
		{"anchorId": "%s_poi" % zone_id, "anchorKind": "poi", "x": int(chunk_size / 2), "y": int(chunk_size / 2), "reviewAuthority": "content_review_required"},
		{"anchorId": "%s_map_event" % zone_id, "anchorKind": "map_event", "x": chunk_size - 1, "y": 0, "reviewAuthority": "governance_review_required"}
	]
	var chunk := {
		"chunkKey": "preview/dev_region_borderlands/%s/%d/%d/0" % [zone_id, chunk_x, chunk_y],
		"coordinate": {"chunkX": chunk_x, "chunkY": chunk_y, "layer": 0},
		"zoneId": zone_id,
		"safety": safety,
		"tiles": tiles,
		"anchors": anchors
	}
	chunk["contentHash"] = _stable_hash(chunk)
	return chunk

static func _safety_for_coordinate(generator: Dictionary, constraints: Dictionary, chunk_x: int, chunk_y: int) -> String:
	if chunk_x == 0 and chunk_y == 0:
		return "safe"
	var allowed_safety: Array = constraints.get("allowedSafety", ["hostile"])
	var options: Array = []
	for safety in allowed_safety:
		if str(safety) != "safe":
			options.append(str(safety))
	if options.is_empty():
		return "hostile"
	var index := _deterministic_int("%s:%d:%d:safety" % [generator.get("seed", ""), chunk_x, chunk_y], options.size())
	return str(options[index])

static func _interaction_for_tile(x: int, y: int, chunk_size: int, safety: String) -> String:
	if x == chunk_size - 1 and y == chunk_size - 1:
		return "encounter_preview:%s" % safety
	if x == chunk_size - 1 and y == 0:
		return "map_event_preview"
	if x == int(chunk_size / 2) and y == int(chunk_size / 2):
		return "poi_preview"
	return "none"

static func _deterministic_int(input: String, modulo: int) -> int:
	if modulo <= 0:
		return 0
	return abs(input.sha256_text().substr(0, 8).hex_to_int()) % modulo

static func _stable_hash(value) -> String:
	return "sha256:%s" % JSON.stringify(value, "", true).sha256_text()
