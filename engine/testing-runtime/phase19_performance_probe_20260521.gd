extends RefCounted
class_name Phase19PerformanceProbe20260521

const STATUS_TARGETS_NOT_MEASURED := "targets_not_measured"

var samples: Array[Dictionary] = []

func record_sample(metric_id: String, target: Variant, measured_value: Variant, unit: String) -> void:
	samples.append({
		"metric_id": metric_id,
		"target": target,
		"measured_value": measured_value,
		"unit": unit,
		"status": STATUS_TARGETS_NOT_MEASURED,
		"authority": "performance_evidence_only"
	})

func summary() -> Dictionary:
	return {
		"phase": "PHASE19_20260521",
		"status": STATUS_TARGETS_NOT_MEASURED,
		"sample_count": samples.size(),
		"release_claim_allowed": false,
		"samples": samples
	}
