extends RefCounted
class_name Phase15AuthoritativeValidationClient20260521

func build_validation_request(result_package: Dictionary) -> Dictionary:
	return {
		"result_package": result_package,
		"validator_authority": "review_only_until_settlement",
		"client_finality_claim": false
	}

