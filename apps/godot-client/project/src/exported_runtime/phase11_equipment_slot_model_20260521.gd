extends RefCounted
class_name Phase11EquipmentSlotModel20260521

const SLOT_PRIMARY := "primary"
const SLOT_SECONDARY := "secondary"
const SLOT_BODY := "body"
const SLOT_UTILITY := "utility"
const SLOT_ACCESSORY := "accessory"
const SLOT_KEYS := [SLOT_PRIMARY, SLOT_SECONDARY, SLOT_BODY, SLOT_UTILITY, SLOT_ACCESSORY]

static func is_known_slot(slot_id: String) -> bool:
	return slot_id in SLOT_KEYS

static func is_allowed_slot(slot_id: String, allowed_slots: Array) -> bool:
	return slot_id in allowed_slots

static func validate_equipment_slot(item_ref: Dictionary, allowed_slots: Array) -> Dictionary:
	var slot_value: Variant = item_ref.get("slot", item_ref.get("slotId", item_ref.get("slot_id", "")))
	if typeof(slot_value) != TYPE_STRING and typeof(slot_value) != TYPE_STRING_NAME:
		return {"valid": false, "slot": "", "errors": ["slot_not_string"]}
	var slot_id := String(slot_value)
	var errors: Array[String] = []
	if slot_id.is_empty():
		errors.append("missing_slot")
	elif not is_known_slot(slot_id):
		errors.append("unknown_slot:" + slot_id)
	elif not is_allowed_slot(slot_id, allowed_slots):
		errors.append("slot_not_allowed:" + slot_id)
	return {"valid": errors.is_empty(), "slot": slot_id, "errors": errors}
