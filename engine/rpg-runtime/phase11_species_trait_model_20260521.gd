extends RefCounted
class_name Phase11SpeciesTraitModel20260521

const BASELINE_SPECIES_ID := "human_terran_baseline"

static func make_species_definition(species_id: String, trait_tags: Array[String], drawbacks: Array[String], equipment_compatibility: Array[String]) -> Dictionary:
	return {
		"species_id": species_id,
		"trait_tags": trait_tags,
		"drawbacks": drawbacks,
		"equipment_compatibility": equipment_compatibility,
		"sidegrade_required": true,
		"consensus_expandable": true,
		"theoretical_worldbuilding_not_verified_biology": true
	}

static func is_baseline_human(species_id: String) -> bool:
	return species_id == BASELINE_SPECIES_ID
