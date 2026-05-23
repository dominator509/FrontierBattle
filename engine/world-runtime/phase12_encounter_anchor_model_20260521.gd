# Encounter anchors request combat/encounters but do not settle rewards.
class_name Phase12EncounterAnchorModel
extends RefCounted

static func validate_anchor(anchor: Dictionary) -> Array[String]:
	var errors: Array[String] = []
	for key in ["encounter_id", "anchor_id", "zone_id", "combat_board_ref", "reward_authority_class"]:
		if not anchor.has(key):
			errors.append("Missing encounter anchor field: %s" % key)
	if anchor.get("reward_authority_class", "") == "client_authoritative":
		errors.append("Encounter anchors cannot be client_authoritative for rewards")
	return errors
