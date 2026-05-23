extends RefCounted
class_name Phase11ReputationModel20260521

static func apply_reputation_delta(reputation_tracks: Dictionary, faction_id: String, delta: int) -> Dictionary:
	var out := reputation_tracks.duplicate(true)
	out[faction_id] = int(out.get(faction_id, 0)) + delta
	return out

static func classify_reputation_authority(faction_id: String, delta: int, canonical_factions: Array) -> String:
	if faction_id in canonical_factions or abs(delta) >= 10:
		return "session_verified"
	return "local_only"

