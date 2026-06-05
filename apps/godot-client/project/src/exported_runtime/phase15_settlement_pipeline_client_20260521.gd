extends RefCounted
class_name Phase15SettlementPipelineClientExported20260521

func recommend_settlement(validation_result: Dictionary) -> Dictionary:
	var valid := bool(validation_result.get("valid", false))
	var suspicious := bool(validation_result.get("suspicious", false))
	if not valid:
		return {"recommendation": "invalidation", "canonical_change": false}
	if suspicious:
		return {"recommendation": "quarantine_review", "canonical_change": false}
	return {"recommendation": "settlement_candidate", "canonical_change": false}
