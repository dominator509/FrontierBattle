# Phase 10 combat resolver scaffold. Version: PHASE10_20260521
class_name Phase10CombatResolver
extends RefCounted

static func resolve_basic_attack(attacker: Dictionary, defender: Dictionary, rules: Dictionary = {}) -> Dictionary:
	var attack := int(attacker.get("attack", 1))
	var defense := int(defender.get("defense", 0))
	var min_damage := int(rules.get("min_damage", 1))
	var damage: int = max(min_damage, attack - defense)
	var hp_before := int(defender.get("hp", 1))
	var hp_after: int = max(0, hp_before - damage)
	var defender_state := "ALIVE"
	if hp_after <= 0:
		defender_state = "DOWNED" if bool(rules.get("use_downed_state", true)) else "DEAD"
	return {
		"type": "BASIC_ATTACK_RESULT",
		"attacker_id": attacker.get("unit_id", ""),
		"defender_id": defender.get("unit_id", ""),
		"damage": damage,
		"defender_hp_before": hp_before,
		"defender_hp_after": hp_after,
		"defender_state": defender_state,
		"deterministic": true
	}
