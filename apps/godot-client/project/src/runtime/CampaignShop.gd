extends RefCounted

const Crafting = preload("res://src/runtime/CampaignCrafting.gd")
const OATH_CREDITS := 6
const PERMIT_CREDITS := 6
const AUDIT_CREDITS := 4
const TRAINING_COST := 5
const TRAINING_DEFENSE := 1
const REST_COST := 3
const REST_HEALTH := 2
const MAX_RESTS := 32

const OFFERS := {
	Crafting.CANVAS: {"name": "Canvas offcuts", "buy": 6, "sell": 2, "stock": 2},
	Crafting.CORD: {"name": "Binding cord", "buy": 10, "sell": 4, "stock": 1}
}
const INITIAL_TRADES := {
	Crafting.CANVAS: {"buy": 0, "sell": 0},
	Crafting.CORD: {"buy": 0, "sell": 0}
}
# The slice's finite grants and buy/sell prices bound legitimate trade counts below this limit.
const MAX_COUNT := 32

static func read_trades(value: Variant) -> Dictionary:
	if not value is Dictionary or value.size() != OFFERS.size():
		return {}
	var trades := {}
	for item in OFFERS:
		var entry: Variant = value.get(item)
		if not entry is Dictionary or entry.size() != 2:
			return {}
		trades[item] = {}
		for action in ["buy", "sell"]:
			var count: Variant = entry.get(action)
			if not (count is int or count is float) or not is_finite(float(count)) or count < 0 or count > MAX_COUNT or int(count) != count:
				return {}
			trades[item][action] = int(count)
	return trades

static func material_delta(trades: Dictionary, item: String) -> int:
	return trades[item]["buy"] - trades[item]["sell"]

static func stock(trades: Dictionary, item: String) -> int:
	return OFFERS[item]["stock"] - material_delta(trades, item)

static func credit_delta(trades: Dictionary) -> int:
	var delta := 0
	for item in OFFERS:
		delta += trades[item]["sell"] * OFFERS[item]["sell"] - trades[item]["buy"] * OFFERS[item]["buy"]
	return delta
