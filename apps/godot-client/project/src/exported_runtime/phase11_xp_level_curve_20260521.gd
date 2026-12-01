extends RefCounted
class_name Phase11XpLevelCurve20260521

const MAX_SCAFFOLD_LEVEL := 20
const AUTHORITY_NOTE := "XP candidates are not canonical until validated when rewards matter."

static func xp_required_for_level(level: int) -> int:
	var safe_level = clamp(level, 1, MAX_SCAFFOLD_LEVEL)
	return safe_level * safe_level * 100

static func level_for_total_xp(total_xp: int) -> int:
	var safe_xp: int = max(0, total_xp)
	var level := 1
	while level < MAX_SCAFFOLD_LEVEL and safe_xp >= xp_required_for_level(level + 1):
		level += 1
	return level

static func make_xp_candidate(current_xp: int, delta: int) -> Dictionary:
	var before_level := level_for_total_xp(current_xp)
	var after_xp: int = max(0, current_xp + delta)
	var after_level := level_for_total_xp(after_xp)
	return {
		"xp_before": current_xp,
		"xp_delta_candidate": delta,
		"xp_after_candidate": after_xp,
		"level_before": before_level,
		"level_after_candidate": after_level,
		"levels_gained_candidate": max(0, after_level - before_level),
		"authority_note": AUTHORITY_NOTE
	}
