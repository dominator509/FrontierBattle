extends RefCounted

const Phase11Curve = preload("res://src/exported_runtime/phase11_xp_level_curve_20260521.gd")

const MAX_CAMPAIGN_LEVEL := 39
const XP_PER_LEVEL_AFTER_TWENTY := 1250

static func xp_required_for_level(level: int) -> int:
	var additional_levels := clampi(level, Phase11Curve.MAX_SCAFFOLD_LEVEL, MAX_CAMPAIGN_LEVEL) - Phase11Curve.MAX_SCAFFOLD_LEVEL
	return Phase11Curve.xp_required_for_level(level) + additional_levels * XP_PER_LEVEL_AFTER_TWENTY

static func level_for_total_xp(total_xp: int) -> int:
	var level := Phase11Curve.level_for_total_xp(total_xp)
	while level < MAX_CAMPAIGN_LEVEL and total_xp >= xp_required_for_level(level + 1):
		level += 1
	return level
