extends RefCounted
class_name Phase17LocalModLoader

const NON_CANON_WARNING := "LOCAL / NON-CANONICAL CONTENT: no official XP, loot, ownership, bounty, hardcore, governance, or economy settlement will occur."

func can_load_local_pack(pack: Dictionary) -> bool:
	if not pack.has("canon_status"):
		return false
	if pack.get("canon_status") not in ["draft", "local"]:
		return false
	return pack.get("declares_no_canonical_effect", false) == true

func warning_text() -> String:
	return NON_CANON_WARNING
