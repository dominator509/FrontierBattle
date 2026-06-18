extends RefCounted
class_name Phase17LocalModLoader

const NON_CANON_WARNING := "LOCAL / NON-CANONICAL CONTENT: no official XP, loot, ownership, bounty, hardcore, governance, or economy settlement will occur."
const ALLOWED_MODULE_TYPES := {
	"map": true,
	"zone": true,
	"chunk": true,
	"item": true,
	"enemy": true,
	"npc": true,
	"skill": true,
	"quest": true,
	"dialogue": true,
	"localization": true,
	"visual_pack": true,
	"balance_patch": true,
}
const FORBIDDEN_MODULE_KEYS := [
	"script",
	"script_path",
	"executable_code",
	"eval",
	"canonical_authority",
	"settlement_authority",
	"governance_authority",
]

func can_load_local_pack(pack: Dictionary) -> bool:
	if not pack.has("canon_status"):
		return false
	if pack.get("canon_status") not in ["draft", "local"]:
		return false
	return pack.get("declares_no_canonical_effect", false) == true

func load_local_pack(pack: Dictionary) -> Dictionary:
	var blockers: Array[String] = []
	var checks: Array[String] = ["local_mod_loader_non_canonical"]
	if not can_load_local_pack(pack):
		blockers.append("local_pack_canon_boundary_invalid")
	if not _is_strict_sha256(str(pack.get("manifest_hash", ""))):
		blockers.append("local_pack_manifest_hash_invalid")
	if not _is_strict_sha256(str(pack.get("asset_manifest_hash", ""))):
		blockers.append("local_pack_asset_manifest_hash_invalid")
	var warnings: Array = pack.get("warnings", [])
	if not warnings.has("LOCAL / NON-CANONICAL CONTENT"):
		blockers.append("local_pack_warning_missing")

	var loadable_modules: Array[Dictionary] = []
	var blocked_modules: Array[Dictionary] = []
	for module in pack.get("content_modules", []):
		var result := _evaluate_module(module)
		if result.get("loadable"):
			loadable_modules.append(result)
		else:
			blocked_modules.append(result)

	if blocked_modules.is_empty():
		checks.append("local_mod_modules_loadable")
	if loadable_modules.size() > 0:
		checks.append("local_mod_modules_present")

	return {
		"ok": blockers.is_empty() and blocked_modules.is_empty(),
		"authority": "local_mod_loader_evidence_only",
		"canonical_authority": false,
		"official_progression_allowed": false,
		"settlement_allowed": false,
		"governance_activation_allowed": false,
		"creator_code_execution_allowed": false,
		"proposal_export_allowed": blockers.is_empty(),
		"warning_text": warning_text(),
		"checks": checks,
		"blockers": blockers,
		"loadable_modules": loadable_modules,
		"blocked_modules": blocked_modules,
	}

func warning_text() -> String:
	return NON_CANON_WARNING

func _evaluate_module(module: Dictionary) -> Dictionary:
	var blockers: Array[String] = []
	var module_type := str(module.get("module_type", ""))
	var module_id := str(module.get("module_id", "unknown"))
	if not ALLOWED_MODULE_TYPES.has(module_type):
		blockers.append("unsupported_module_type")
	if not _is_strict_sha256(str(module.get("content_hash", ""))):
		blockers.append("module_content_hash_invalid")
	for key in FORBIDDEN_MODULE_KEYS:
		if module.has(key):
			blockers.append("forbidden_creator_code_or_authority_key:" + key)
	return {
		"module_id": module_id,
		"module_type": module_type,
		"content_hash": str(module.get("content_hash", "")),
		"loadable": blockers.is_empty(),
		"blockers": blockers,
		"execution_mode": "data_only_no_creator_code",
	}

func _is_strict_sha256(value: String) -> bool:
	if not value.begins_with("sha256:") or value.length() != 71:
		return false
	for index in range(7, value.length()):
		var ch := value.substr(index, 1)
		if not ((ch >= "0" and ch <= "9") or (ch >= "a" and ch <= "f")):
			return false
	return true
