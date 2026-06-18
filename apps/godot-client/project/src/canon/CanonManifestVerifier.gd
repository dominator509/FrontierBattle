extends RefCounted
class_name CanonManifestVerifier

const AUTHORITY := "local_manifest_verification_only"

func verify_package_manifest(manifest: Dictionary, repository_root: String) -> Dictionary:
	var errors: Array[String] = []
	for key in ["manifest_id", "schema_version", "ruleset_version", "canon_status", "package_path", "package_sha256"]:
		if not manifest.has(key) or str(manifest.get(key, "")).strip_edges().is_empty():
			errors.append("missing_manifest_field:" + key)

	var package_path := String(manifest.get("package_path", ""))
	var expected_hash := String(manifest.get("package_sha256", ""))
	var actual_hash := ""
	if package_path.is_absolute_path() or package_path.contains(".."):
		errors.append("unsafe_package_path")
	elif not _is_sha256_hex(expected_hash):
		errors.append("invalid_package_sha256")
	else:
		var full_path := repository_root.path_join(package_path).simplify_path()
		if not full_path.begins_with(repository_root.simplify_path()):
			errors.append("package_path_outside_repository")
		elif not FileAccess.file_exists(full_path):
			errors.append("package_file_missing")
		else:
			actual_hash = _sha256_file(full_path)
			if actual_hash != expected_hash:
				errors.append("package_sha256_mismatch")

	return {
		"ok": errors.is_empty(),
		"errors": errors,
		"manifest_id": manifest.get("manifest_id", ""),
		"actual_package_sha256": actual_hash,
		"authority": AUTHORITY,
		"canonical_authority": false
	}

func _sha256_file(path: String) -> String:
	var bytes := FileAccess.get_file_as_bytes(path)
	var hashing := HashingContext.new()
	hashing.start(HashingContext.HASH_SHA256)
	hashing.update(bytes)
	return hashing.finish().hex_encode()

func _is_sha256_hex(value: String) -> bool:
	if value.length() != 64:
		return false
	for index in range(value.length()):
		var code := value.unicode_at(index)
		var is_digit := code >= 48 and code <= 57
		var is_lower_hex := code >= 97 and code <= 102
		if not (is_digit or is_lower_hex):
			return false
	return true
