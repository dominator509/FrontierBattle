extends RefCounted
class_name Phase17ContentPackRegistry

var packs: Dictionary = {}

func register_pack(pack_id: String, metadata: Dictionary) -> void:
	packs[pack_id] = metadata

func get_pack_status(pack_id: String) -> String:
	if not packs.has(pack_id):
		return "missing"
	return str(packs[pack_id].get("canon_status", "unknown"))

func is_canonical_active(pack_id: String) -> bool:
	return get_pack_status(pack_id) == "active"
