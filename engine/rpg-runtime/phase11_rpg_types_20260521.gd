extends RefCounted
class_name Phase11RpgTypes20260521

const AUTHORITY_LOCAL_ONLY := "local_only"
const AUTHORITY_SESSION_VERIFIED := "session_verified"
const AUTHORITY_HYBRID := "hybrid"
const AUTHORITY_CANONICAL_ON_CHAIN := "canonical_on_chain"

const STAT_HEALTH := "health"
const STAT_ACTION_CAPACITY := "action_capacity"
const STAT_MOVEMENT_CAPACITY := "movement_capacity"
const STAT_PHYSICAL_POWER := "physical_power"
const STAT_SPECIAL_POWER := "special_power"
const STAT_DEFENSE := "defense"
const STAT_RESISTANCE := "resistance"
const STAT_ACCURACY := "accuracy"
const STAT_EVASION := "evasion"
const STAT_INITIATIVE := "initiative"
const STAT_FOCUS := "focus"

static func valid_authority_classes() -> Array[String]:
	return [AUTHORITY_LOCAL_ONLY, AUTHORITY_SESSION_VERIFIED, AUTHORITY_HYBRID, AUTHORITY_CANONICAL_ON_CHAIN]

static func is_valid_authority_class(value: String) -> bool:
	return value in valid_authority_classes()
