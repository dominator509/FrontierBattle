extends RefCounted
class_name Phase11EquipmentSlotModel20260521

const SLOT_PRIMARY := "primary"
const SLOT_SECONDARY := "secondary"
const SLOT_BODY := "body"
const SLOT_UTILITY := "utility"
const SLOT_ACCESSORY := "accessory"

static func is_allowed_slot(slot_id: String, allowed_slots: Array) -> bool:
	return slot_id in allowed_slots

static func validate_equipment_slot(item_ref: Dictionary, allowed_slots: Array) -> Dictionary:
	var slot_id := String(item_ref.get("slot", ""))
	var errors: Array[String] = []
	if slot_id.is_empty():
		errors.append("missing_slot")
	elif not is_allowed_slot(slot_id, allowed_slots):
		errors.append("slot_not_allowed:" + slot_id)
	return {"valid": errors.is_empty(), "slot": slot_id, "errors": errors}

