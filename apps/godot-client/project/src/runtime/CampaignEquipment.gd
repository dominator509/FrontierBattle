extends RefCounted

const Slots = preload("res://src/exported_runtime/phase11_equipment_slot_model_20260521.gd")

const PRACTICE_VEST := "practice_vest"
const WARDEN_BUCKLER := "warden_buckler"
const CANAL_WORK_COAT := "canal_work_coat"
const REINFORCED_VEST := "reinforced_vest"
const PRACTICE_VEST_DEFENSE := 1

const ITEMS := {
	PRACTICE_VEST: {
		"name": "Court practice vest", "slot": Slots.SLOT_BODY,
		"bonuses": {"defense": PRACTICE_VEST_DEFENSE}
	},
	WARDEN_BUCKLER: {
		"name": "Warden practice buckler", "slot": Slots.SLOT_SECONDARY,
		"tag": "standard_weapon", "bonuses": {"defense": 1}
	},
	CANAL_WORK_COAT: {
		"name": "Canal work coat", "slot": Slots.SLOT_BODY,
		"bonuses": {"health": 2}
	},
	REINFORCED_VEST: {
		"name": "Reinforced vest", "slot": Slots.SLOT_BODY, "bonuses": {"defense": 2}
	}
}

static func stat_bonus(equipped: Dictionary, member: String) -> Dictionary:
	var bonus := {}
	for item in equipped:
		if equipped[item] != member:
			continue
		for stat in ITEMS[item]["bonuses"]:
			bonus[stat] = bonus.get(stat, 0) + ITEMS[item]["bonuses"][stat]
	return bonus
