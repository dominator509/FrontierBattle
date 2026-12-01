extends RefCounted
class_name Phase21CanonPackageMirrorLoader

const DeterministicStateHasher = preload("res://src/simulation/DeterministicStateHasher.gd")
const PACKAGED_MANIFEST := "res://assets/canon/dev_seed_manifest_phase06.json"
const PACKAGED_PACKAGE := "res://assets/canon/dev_seed_universe_package.json"
const PACKAGED_MIRROR := {
	"mirror_id": "packaged_dev_seed_package",
	"kind": "project_resource",
	"resource_path": PACKAGED_PACKAGE,
	"canonical_authority": false,
	"settlement_authority": false
}

var _hasher := DeterministicStateHasher.new()

func load_packaged_dev_seed() -> Dictionary:
	var manifest := _read_json_resource_path(PACKAGED_MANIFEST)
	var expected_hash := str(manifest.get("package_sha256", ""))
	if not _is_sha256_hex(expected_hash):
		return {}
	var result := _load_mirror(PACKAGED_MIRROR, expected_hash)
	if result.get("status") != "loaded":
		return {}
	var package: Dictionary = result.get("package", {})
	var blockers: Array[String] = []
	var checks: Array[String] = []
	_validate_loaded_package(package, str(manifest.get("package_path", "")), blockers, checks)
	return package if blockers.is_empty() else {}

func packaged_dev_seed_snapshot() -> Dictionary:
	return mirror_loading_snapshot_from_resource(PACKAGED_MANIFEST, [PACKAGED_MIRROR])

func mirror_loading_snapshot(manifest_repo_path: String, mirror_records: Array) -> Dictionary:
	var manifest := _read_json_repo_path(manifest_repo_path)
	return _mirror_loading_snapshot(manifest, manifest_repo_path, mirror_records)

func mirror_loading_snapshot_from_resource(manifest_resource_path: String, mirror_records: Array) -> Dictionary:
	var manifest := _read_json_resource_path(manifest_resource_path)
	return _mirror_loading_snapshot(manifest, manifest_resource_path, mirror_records)

func _mirror_loading_snapshot(manifest: Dictionary, manifest_path: String, mirror_records: Array) -> Dictionary:
	var blockers: Array[String] = []
	var warnings: Array[String] = [
		"canon_package_mirror_loading_is_local_client_evidence_not_canon_or_release_approval",
		"deployed_http_ipfs_arweave_cdn_mirrors_require_external_endpoint_evidence"
	]
	var checks: Array[String] = []
	if manifest.is_empty():
		blockers.append("canon_manifest_unreadable")
	else:
		checks.append("canon_manifest_loaded")
	var expected_hash := str(manifest.get("package_sha256", ""))
	var expected_package_path := str(manifest.get("package_path", ""))
	if not _is_sha256_hex(expected_hash):
		blockers.append("canon_manifest_package_sha256_invalid")
	if expected_package_path == "":
		blockers.append("canon_manifest_package_path_missing")
	var mirror_results: Array[Dictionary] = []
	var loaded_package: Dictionary = {}
	for mirror in mirror_records:
		if mirror is Dictionary:
			var result := _load_mirror(mirror, expected_hash)
			mirror_results.append(result)
			for check in result.get("checks", []):
				checks.append(str(check))
			for blocker in result.get("blockers", []):
				blockers.append(str(blocker))
			for warning in result.get("warnings", []):
				warnings.append(str(warning))
			if loaded_package.is_empty() and result.get("status") == "loaded" and result.get("package") is Dictionary:
				loaded_package = result.get("package")
	if mirror_records.is_empty():
		blockers.append("canon_package_mirror_records_missing")
	if loaded_package.is_empty():
		blockers.append("canon_package_no_verified_local_mirror_loaded")
	else:
		checks.append("canon_package_loaded_from_verified_local_mirror")
		_validate_loaded_package(loaded_package, expected_package_path, blockers, checks)
	var snapshot := {
		"schema_version": "phase21.canon_package_mirror_loading.v1",
		"authority": "PHASE21_CANON_PACKAGE_MIRROR_LOADING_NOT_CANONICAL",
		"canonical_authority": false,
		"settlement_authority": false,
		"release_approval_authority": false,
		"manifest_path": manifest_path,
		"manifest_id": str(manifest.get("manifest_id", "")),
		"package_path": expected_package_path,
		"expected_package_sha256": "sha256:" + expected_hash if _is_sha256_hex(expected_hash) else expected_hash,
		"mirror_count": mirror_records.size(),
		"verified_local_mirror_count": _verified_local_count(mirror_results),
		"verified_project_resource_mirror_count": _verified_project_resource_count(mirror_results),
		"planned_external_mirror_count": _planned_external_count(mirror_results),
		"mirror_results": _strip_packages(mirror_results),
		"checks": _dedupe(checks),
		"blockers": _dedupe(blockers),
		"warnings": _dedupe(warnings),
		"status": "passed" if blockers.is_empty() else "blocked"
	}
	snapshot["mirror_loading_hash"] = _hash(snapshot)
	return snapshot

func _load_mirror(mirror: Dictionary, expected_hash: String) -> Dictionary:
	var mirror_id := str(mirror.get("mirror_id", "unnamed_mirror"))
	var mirror_kind := str(mirror.get("kind", ""))
	var result := {
		"mirror_id": mirror_id,
		"kind": mirror_kind,
		"status": "blocked",
		"checks": [],
		"blockers": [],
		"warnings": [],
		"package_sha256": ""
	}
	if bool(mirror.get("canonical_authority", false)):
		result.blockers.append("mirror_claims_canonical_authority:" + mirror_id)
	if bool(mirror.get("settlement_authority", false)):
		result.blockers.append("mirror_claims_settlement_authority:" + mirror_id)
	if mirror_kind == "local_file":
		var repo_path := str(mirror.get("repo_path", ""))
		if repo_path == "":
			result.blockers.append("local_file_mirror_path_missing:" + mirror_id)
			return result
		var bytes := FileAccess.get_file_as_bytes(_repo_path(repo_path))
		if bytes.is_empty():
			result.blockers.append("local_file_mirror_unreadable:" + mirror_id)
			return result
		var actual_hash: String = _sha256_bytes(bytes)
		result.package_sha256 = "sha256:" + actual_hash
		if expected_hash != "" and actual_hash != expected_hash:
			result.blockers.append("local_file_mirror_hash_mismatch:" + mirror_id)
			return result
		var text := bytes.get_string_from_utf8()
		var parsed = JSON.parse_string(text)
		if not parsed is Dictionary:
			result.blockers.append("local_file_mirror_package_json_invalid:" + mirror_id)
			return result
		result.package = parsed
		result.status = "loaded"
		result.checks.append("local_file_mirror_hash_verified:" + mirror_id)
		return result
	if mirror_kind == "project_resource":
		var resource_path := str(mirror.get("resource_path", ""))
		if not resource_path.begins_with("res://") or resource_path.contains(".."):
			result.blockers.append("project_resource_mirror_path_invalid:" + mirror_id)
			return result
		var bytes := FileAccess.get_file_as_bytes(resource_path)
		if bytes.is_empty():
			result.blockers.append("project_resource_mirror_unreadable:" + mirror_id)
			return result
		var actual_hash: String = _sha256_bytes(bytes)
		result.package_sha256 = "sha256:" + actual_hash
		if expected_hash != "" and actual_hash != expected_hash:
			result.blockers.append("project_resource_mirror_hash_mismatch:" + mirror_id)
			return result
		var text := bytes.get_string_from_utf8()
		var parsed = JSON.parse_string(text)
		if not parsed is Dictionary:
			result.blockers.append("project_resource_mirror_package_json_invalid:" + mirror_id)
			return result
		result.package = parsed
		result.status = "loaded"
		result.checks.append("project_resource_mirror_hash_verified:" + mirror_id)
		return result
	if ["http", "https", "ipfs", "arweave", "s3_compatible"].has(mirror_kind):
		result.status = "planned_external_fetch"
		result.warnings.append("external_mirror_fetch_requires_deployed_endpoint:" + mirror_id)
		result.checks.append("external_mirror_declared_for_operator_handoff:" + mirror_id)
		return result
	result.blockers.append("unsupported_canon_package_mirror_kind:" + mirror_id)
	return result

func _validate_loaded_package(package: Dictionary, expected_package_path: String, blockers: Array[String], checks: Array[String]) -> void:
	if bool(package.get("canonical_authority", false)):
		blockers.append("loaded_canon_package_claims_canonical_authority")
	if bool(package.get("settlement_authority", false)):
		blockers.append("loaded_canon_package_claims_settlement_authority")
	if not package.has("species") or not package.get("species") is Array:
		blockers.append("loaded_canon_package_species_missing")
	else:
		checks.append("loaded_canon_package_species_present")
	if not package.has("worlds") or not package.get("worlds") is Array:
		blockers.append("loaded_canon_package_worlds_missing")
	else:
		checks.append("loaded_canon_package_worlds_present")
	if expected_package_path != "" and not expected_package_path.ends_with("dev_seed_universe_package.json"):
		blockers.append("canon_manifest_package_path_unexpected")
	checks.append("loaded_canon_package_kept_non_authoritative")

func _read_json_repo_path(relative_path: String) -> Dictionary:
	var text := FileAccess.get_file_as_string(_repo_path(relative_path))
	var parsed = JSON.parse_string(text)
	if parsed is Dictionary:
		return parsed
	return {}

func _read_json_resource_path(resource_path: String) -> Dictionary:
	if not resource_path.begins_with("res://") or resource_path.contains(".."):
		return {}
	var text := FileAccess.get_file_as_string(resource_path)
	var parsed = JSON.parse_string(text)
	if parsed is Dictionary:
		return parsed
	return {}

func _repo_path(relative_path: String) -> String:
	return ProjectSettings.globalize_path("res://").path_join("../../..").path_join(relative_path).simplify_path()

func _verified_local_count(results: Array) -> int:
	var count := 0
	for result in results:
		if result is Dictionary and result.get("status") == "loaded":
			count += 1
	return count

func _verified_project_resource_count(results: Array) -> int:
	var count := 0
	for result in results:
		if result is Dictionary and result.get("status") == "loaded" and result.get("kind") == "project_resource":
			count += 1
	return count

func _planned_external_count(results: Array) -> int:
	var count := 0
	for result in results:
		if result is Dictionary and result.get("status") == "planned_external_fetch":
			count += 1
	return count

func _strip_packages(results: Array) -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	for result in results:
		if result is Dictionary:
			var copy: Dictionary = result.duplicate(true)
			copy.erase("package")
			out.append(copy)
	return out

func _dedupe(items: Array) -> Array[String]:
	var seen := {}
	var out: Array[String] = []
	for item in items:
		var value := str(item)
		if value == "" or seen.has(value):
			continue
		seen[value] = true
		out.append(value)
	return out

func _is_sha256_hex(value: String) -> bool:
	return value.length() == 64 and value.is_valid_hex_number(false)

func _sha256_bytes(bytes: PackedByteArray) -> String:
	var context := HashingContext.new()
	context.start(HashingContext.HASH_SHA256)
	context.update(bytes)
	return context.finish().hex_encode()

func _hash(value: Variant) -> String:
	return _hasher.stable_hash(value)
