extends RefCounted
class_name Phase11SpeciesTraitModel20260521

const StatModel = preload("res://src/exported_runtime/phase11_stat_block_20260521.gd")
const SlotModel = preload("res://src/exported_runtime/phase11_equipment_slot_model_20260521.gd")

const SPECIES_READINESS_SCHEMA := "phase11.species_readiness_manifest.v1"
const BASELINE_SPECIES_ID := "human_terran"
const LEGACY_BASELINE_SPECIES_ID := "human_terran_baseline"
const BALANCE_DIMENSIONS := ["combatPower", "mobility", "techAffinity", "psionicAffinity", "magicAffinity", "socialAffinity"]

static func make_species_definition(species_id: String, trait_tags: Array[String], drawbacks: Array[String], equipment_compatibility: Array[String]) -> Dictionary:
	return {
		"species_id": canonical_species_id(species_id),
		"display_name": species_id,
		"profile_kind": "physical_species",
		"playable": true,
		"trait_tags": trait_tags,
		"trait_ids": trait_tags.duplicate(),
		"drawbacks": drawbacks,
		"equipment_compatibility": equipment_compatibility,
		"sidegrade_required": true,
		"consensus_expandable": true,
		"theoretical_worldbuilding_not_verified_biology": true
	}

static func canonical_species_id(species_id: String) -> String:
	var normalized := species_id.strip_edges().to_lower()
	if normalized == LEGACY_BASELINE_SPECIES_ID:
		return BASELINE_SPECIES_ID
	return normalized

static func is_baseline_human(species_id: String) -> bool:
	return canonical_species_id(species_id) == BASELINE_SPECIES_ID

static func normalize_manifest_profile(profile: Dictionary, identity_defaults: Dictionary = {}) -> Dictionary:
	var raw_equipment: Variant = profile.get("equipmentCompatibility", profile.get("equipment_compatibility", {}))
	var raw_environment: Variant = profile.get("environmentRules", profile.get("environment_rules", {}))
	var raw_rig: Variant = profile.get("avatarRig", profile.get("avatar_rig", {}))
	var raw_avatar_rules: Variant = profile.get("avatarRules", profile.get("avatar_rules", {}))
	var raw_class_compatibility: Variant = profile.get("classCompatibility", profile.get("class_compatibility", {}))
	var raw_faction_law: Variant = profile.get("factionLawImplications", profile.get("faction_law_implications", {}))
	var raw_stat_tendencies: Variant = profile.get("statTendencies", profile.get("stat_tendencies", {}))
	var equipment: Dictionary = raw_equipment if typeof(raw_equipment) == TYPE_DICTIONARY else {}
	var environment: Dictionary = raw_environment if typeof(raw_environment) == TYPE_DICTIONARY else {}
	var avatar_rig: Dictionary = raw_rig if typeof(raw_rig) == TYPE_DICTIONARY else {}
	var avatar_rules: Dictionary = raw_avatar_rules.duplicate(true) if typeof(raw_avatar_rules) == TYPE_DICTIONARY else {}
	var class_compatibility: Dictionary = raw_class_compatibility.duplicate(true) if typeof(raw_class_compatibility) == TYPE_DICTIONARY else {}
	var faction_law: Dictionary = raw_faction_law.duplicate(true) if typeof(raw_faction_law) == TYPE_DICTIONARY else {}
	var stat_tendencies: Dictionary = raw_stat_tendencies.duplicate(true) if typeof(raw_stat_tendencies) == TYPE_DICTIONARY else {}
	var trait_ids := _string_array(profile.get("traitIds", profile.get("trait_ids", profile.get("trait_tags", []))))
	var drawback_ids := _string_array(profile.get("drawbackIds", profile.get("drawback_ids", profile.get("drawbacks", []))))
	var stat_tendencies_profiled := profile.has("statTendencies") or profile.has("stat_tendencies")
	var stat_tendency_status := String(profile.get(
		"statTendencyStatus",
		profile.get("stat_tendency_status", identity_defaults.get("statTendencyStatus", "provisional_preview"))
	)) if stat_tendencies_profiled else String(identity_defaults.get(
		"statTendenciesDefault",
		identity_defaults.get("stat_tendencies_default", "unprofiled_no_mechanical_modifier")
	))
	var customization_slots := _string_array(avatar_rig.get("customizationSlots", avatar_rig.get("customization_slots", [])))
	if avatar_rules.is_empty():
		var body_plan := String(avatar_rig.get("bodyPlan", avatar_rig.get("body_plan", "")))
		var avatar_default_mode := String(identity_defaults.get("avatarRulesDefault", identity_defaults.get("avatar_rules_default", "derive_from_avatar_rig")))
		avatar_rules = {
			"body_plan_mode": "inherit_physical_species" if body_plan == "physical_species_inherited" else "species_rig",
			"source_policy": avatar_default_mode,
			"allowed_customization_slots": customization_slots,
			"final_art_status": String(identity_defaults.get("finalArtStatus", identity_defaults.get("final_art_status", "pending_external_review")))
		}
	if class_compatibility.is_empty():
		class_compatibility = {
			"mode": String(identity_defaults.get("classCompatibilityDefault", identity_defaults.get("class_compatibility_default", "all_classes"))),
			"class_ids": [],
			"source": "classes_are_separate_from_species"
		}
	if faction_law.is_empty():
		faction_law = {
			"status": String(identity_defaults.get("factionLawImplicationsDefault", identity_defaults.get("faction_law_implications_default", "unprofiled_preview"))),
			"faction_tags": [],
			"law_tags": [],
			"requires_validator_review": bool(identity_defaults.get("factionLawRequiresValidatorReview", identity_defaults.get("faction_law_requires_validator_review", true)))
		}
	var budget_value: Variant = profile.get("balanceBudget", profile.get("balance_budget", {}))
	var balance_budget: Dictionary = budget_value.duplicate(true) if typeof(budget_value) == TYPE_DICTIONARY else {}
	var trait_budget_value: Variant = profile.get("traitBudget", profile.get("trait_budget", {}))
	var trait_budget_source: Dictionary = trait_budget_value.duplicate(true) if typeof(trait_budget_value) == TYPE_DICTIONARY else {}
	var trait_budget_status := String(trait_budget_source.get("status", ""))
	var trait_budget_point_costs_profiled := bool(trait_budget_source.get("pointCostsProfiled", trait_budget_source.get("point_costs_profiled", false)))
	var content_hashes_value: Variant = profile.get("contentHashes", profile.get("content_hashes", {}))
	var content_hashes: Dictionary = content_hashes_value.duplicate(true) if typeof(content_hashes_value) == TYPE_DICTIONARY else {}
	var governance_proposal_id := String(profile.get("governanceProposalId", profile.get("governance_proposal_id", ""))).strip_edges()
	var activation_ruleset_version := String(profile.get("activationRulesetVersion", profile.get("activation_ruleset_version", ""))).strip_edges()
	var readiness_gaps: Array[String] = []
	if trait_budget_source.is_empty():
		readiness_gaps.append("trait_budget_unprofiled")
	elif not trait_budget_point_costs_profiled:
		readiness_gaps.append("trait_budget_point_costs_unprofiled")
	if content_hashes.is_empty():
		readiness_gaps.append("activation_content_hashes_unprovided")
	if governance_proposal_id.is_empty():
		readiness_gaps.append("activation_governance_proposal_id_unprovided")
	if activation_ruleset_version.is_empty():
		readiness_gaps.append("activation_ruleset_version_unprovided")
	if not (profile.has("statTendencies") or profile.has("stat_tendencies")):
		readiness_gaps.append("stat_tendencies_unprofiled")
	if not (profile.has("factionLawImplications") or profile.has("faction_law_implications")):
		readiness_gaps.append("faction_law_implications_unprofiled")
	return {
		"species_id": canonical_species_id(String(profile.get("speciesId", profile.get("species_id", "")))),
		"display_name": String(profile.get("displayName", profile.get("display_name", ""))),
		"playable": bool(profile.get("playable", false)),
		"profile_kind": String(profile.get("profileKind", profile.get("profile_kind", ""))),
		"trait_ids": trait_ids,
		"trait_tags": trait_ids.duplicate(),
		"drawback_ids": drawback_ids,
		"drawbacks": drawback_ids.duplicate(),
		"trait_budget": {
			"strength_trait_count": trait_budget_source.get("strengthTraitCount", trait_budget_source.get("strength_trait_count", -1)),
			"drawback_count": trait_budget_source.get("drawbackCount", trait_budget_source.get("drawback_count", -1)),
			"status": trait_budget_status,
			"point_costs_profiled": trait_budget_point_costs_profiled,
			"client_preview_only": true
		},
		"content_hashes": content_hashes,
		"governance_proposal_id": governance_proposal_id,
		"activation_ruleset_version": activation_ruleset_version,
		"avatar_rig": avatar_rig.duplicate(true),
		"avatar_rules": avatar_rules,
		"class_compatibility": class_compatibility,
		"faction_law_implications": faction_law,
		"stat_tendencies": stat_tendencies,
		"stat_tendencies_profiled": stat_tendencies_profiled,
		"stat_tendencies_status": stat_tendency_status,
		"stat_tendency_semantics": String(identity_defaults.get("statTendencySemantics", identity_defaults.get("stat_tendency_semantics", "relative_priority_weight"))),
		"stat_tendencies_applied_as_base_modifier": bool(identity_defaults.get("statTendenciesAppliedAsBaseModifier", identity_defaults.get("stat_tendencies_applied_as_base_modifier", false))),
		"stat_tendencies_require_balance_review": bool(identity_defaults.get("statTendenciesRequireBalanceReview", identity_defaults.get("stat_tendencies_require_balance_review", true))),
		"equipment_compatibility": {
			"allowed_tags": _string_array(equipment.get("allowedTags", equipment.get("allowed_tags", []))),
			"allowed_slots": _string_array(equipment.get("allowedSlots", equipment.get("allowed_slots", []))),
			"restricted_slots": _string_array(equipment.get("restrictedSlots", equipment.get("restricted_slots", []))),
			"inherit_physical_species_compatibility": bool(equipment.get("inheritPhysicalSpeciesCompatibility", equipment.get("inherit_physical_species_compatibility", equipment.get("inheritPhysicalSpeciesSlots", equipment.get("inherit_physical_species_slots", false))))),
			"restricted_tags": _string_array(equipment.get("restrictedTags", equipment.get("restricted_tags", []))),
			"review_required_tags": _string_array(equipment.get("reviewRequiredTags", equipment.get("review_required_tags", []))),
			"client_can_bypass_restrictions": bool(equipment.get("clientCanBypassRestrictions", equipment.get("client_can_bypass_restrictions", false)))
		},
		"environment_rules": {
			"native_environment_tags": _string_array(environment.get("nativeEnvironmentTags", environment.get("native_environment_tags", []))),
			"hazard_resistances": _string_array(environment.get("hazardResistances", environment.get("hazard_resistances", []))),
			"hazard_vulnerabilities": _string_array(environment.get("hazardVulnerabilities", environment.get("hazard_vulnerabilities", []))),
			"requires_validator_review_for_environmental_rewards": bool(environment.get("requiresValidatorReviewForEnvironmentalRewards", environment.get("requires_validator_review_for_environmental_rewards", false)))
		},
		"balance_budget": balance_budget,
		"balance_report": _build_balance_report(balance_budget),
		"review_requirements": _string_array(profile.get("reviewRequirements", profile.get("review_requirements", []))),
		"readiness_gaps": readiness_gaps,
		"readiness_metadata_only": true,
		"theoretical_worldbuilding_not_verified_biology": true
	}

static func validate_species_definition(definition: Dictionary, require_readiness_metadata: bool = false) -> Array[String]:
	var errors: Array[String] = []
	var species_id := canonical_species_id(String(definition.get("species_id", definition.get("speciesId", ""))))
	if species_id.is_empty():
		errors.append("species_id_required")

	var traits := _string_array(definition.get("trait_ids", definition.get("trait_tags", definition.get("traitIds", []))))
	var drawbacks := _string_array(definition.get("drawback_ids", definition.get("drawbacks", definition.get("drawbackIds", []))))
	if traits.is_empty():
		errors.append("species_traits_required")
	if drawbacks.is_empty():
		errors.append("species_drawbacks_required")

	if not require_readiness_metadata:
		return errors

	if String(definition.get("display_name", definition.get("displayName", ""))).strip_edges().is_empty():
		errors.append("species_display_name_required")
	if not bool(definition.get("playable", false)):
		errors.append("species_not_playable")
	if String(definition.get("profile_kind", definition.get("profileKind", ""))).strip_edges().is_empty():
		errors.append("species_profile_kind_required")

	var avatar_rig: Variant = definition.get("avatar_rig", definition.get("avatarRig", {}))
	if typeof(avatar_rig) != TYPE_DICTIONARY:
		errors.append("species_avatar_rig_required")
	else:
		if String(avatar_rig.get("rigId", avatar_rig.get("rig_id", ""))).is_empty():
			errors.append("species_avatar_rig_id_required")
		if String(avatar_rig.get("bodyPlan", avatar_rig.get("body_plan", ""))).is_empty():
			errors.append("species_body_plan_required")
		if _string_array(avatar_rig.get("customizationSlots", avatar_rig.get("customization_slots", []))).is_empty():
			errors.append("species_customization_slots_required")

	var avatar_rules: Variant = definition.get("avatar_rules", definition.get("avatarRules", {}))
	if typeof(avatar_rules) != TYPE_DICTIONARY:
		errors.append("species_avatar_rules_required")
	else:
		if String(avatar_rules.get("body_plan_mode", avatar_rules.get("bodyPlanMode", ""))).is_empty():
			errors.append("species_avatar_body_plan_mode_required")
		if _string_array(avatar_rules.get("allowed_customization_slots", avatar_rules.get("allowedCustomizationSlots", []))).is_empty():
			errors.append("species_avatar_customization_rules_required")

	var class_compatibility: Variant = definition.get("class_compatibility", definition.get("classCompatibility", {}))
	if typeof(class_compatibility) != TYPE_DICTIONARY:
		errors.append("species_class_compatibility_required")
	else:
		var compatibility_mode := String(class_compatibility.get("mode", ""))
		var compatible_class_ids: Variant = class_compatibility.get("class_ids", class_compatibility.get("classIds", []))
		if compatibility_mode != "all_classes" and compatibility_mode != "explicit":
			errors.append("species_class_compatibility_mode_invalid")
		if typeof(compatible_class_ids) != TYPE_ARRAY or not _is_string_array(compatible_class_ids):
			errors.append("species_class_compatibility_ids_invalid")
		elif compatibility_mode == "explicit" and compatible_class_ids.is_empty():
			errors.append("species_class_compatibility_ids_required")

	var faction_law: Variant = definition.get("faction_law_implications", definition.get("factionLawImplications", {}))
	if typeof(faction_law) != TYPE_DICTIONARY:
		errors.append("species_faction_law_implications_required")
	else:
		if String(faction_law.get("status", "")).is_empty():
			errors.append("species_faction_law_status_required")
		var faction_tags: Variant = faction_law.get("faction_tags", faction_law.get("factionTags", []))
		var law_tags: Variant = faction_law.get("law_tags", faction_law.get("lawTags", []))
		if not _is_string_array(faction_tags) or not _is_string_array(law_tags):
			errors.append("species_faction_law_tags_invalid")
		elif (not faction_tags.is_empty() or not law_tags.is_empty()) and not bool(faction_law.get("requires_validator_review", faction_law.get("requiresValidatorReview", false))):
			errors.append("species_faction_law_effects_require_validation")

	var stat_tendencies_value: Variant = definition.get("stat_tendencies", definition.get("statTendencies", {}))
	if typeof(stat_tendencies_value) != TYPE_DICTIONARY:
		errors.append("species_stat_tendencies_must_be_object")
	else:
		var stat_tendency_weight_total := 0.0
		for stat_id in stat_tendencies_value.keys():
			if not _is_known_stat(String(stat_id)):
				errors.append("species_stat_tendency_unknown_stat:" + String(stat_id))
				continue
			var tendency: Variant = stat_tendencies_value[stat_id]
			if typeof(tendency) != TYPE_INT and typeof(tendency) != TYPE_FLOAT:
				errors.append("species_stat_tendency_not_numeric:" + String(stat_id))
				continue
			var numeric_tendency := float(tendency)
			if numeric_tendency != numeric_tendency or abs(numeric_tendency) > 2147483647.0 or numeric_tendency < 0.0:
				errors.append("species_stat_tendency_invalid:" + String(stat_id))
				continue
			stat_tendency_weight_total += numeric_tendency
		if stat_tendency_weight_total <= 0.0:
			errors.append("species_stat_tendencies_positive_weight_required")

	var equipment: Variant = definition.get("equipment_compatibility", definition.get("equipmentCompatibility", {}))
	if typeof(equipment) != TYPE_DICTIONARY:
		errors.append("species_equipment_compatibility_required")
	else:
		if _string_array(equipment.get("allowed_tags", equipment.get("allowedTags", []))).is_empty():
			errors.append("species_allowed_equipment_tags_required")
		var allowed_slots := _string_array(equipment.get("allowed_slots", equipment.get("allowedSlots", [])))
		var restricted_slots := _string_array(equipment.get("restricted_slots", equipment.get("restrictedSlots", [])))
		if allowed_slots.is_empty():
			errors.append("species_allowed_equipment_slots_required")
		for equipment_slot in allowed_slots + restricted_slots:
			if not _is_known_equipment_slot(equipment_slot):
				errors.append("species_equipment_slot_unknown:" + equipment_slot)
			elif equipment_slot in allowed_slots and equipment_slot in restricted_slots:
				errors.append("species_equipment_slot_conflict:" + equipment_slot)
		if bool(equipment.get("client_can_bypass_restrictions", equipment.get("clientCanBypassRestrictions", false))):
			errors.append("species_client_equipment_bypass_forbidden")

	var environment: Variant = definition.get("environment_rules", definition.get("environmentRules", {}))
	if typeof(environment) != TYPE_DICTIONARY:
		errors.append("species_environment_rules_required")
	else:
		if _string_array(environment.get("native_environment_tags", environment.get("nativeEnvironmentTags", []))).is_empty():
			errors.append("species_native_environment_tags_required")
		if not bool(environment.get("requires_validator_review_for_environmental_rewards", environment.get("requiresValidatorReviewForEnvironmentalRewards", false))):
			errors.append("species_environmental_rewards_require_validation")

	var trait_budget: Variant = definition.get("trait_budget", definition.get("traitBudget", {}))
	if typeof(trait_budget) != TYPE_DICTIONARY:
		errors.append("species_trait_budget_required")
	else:
		var strength_count: Variant = trait_budget.get("strength_trait_count", trait_budget.get("strengthTraitCount", -1))
		var drawback_count: Variant = trait_budget.get("drawback_count", trait_budget.get("drawbackCount", -1))
		if not _is_nonnegative_integer(strength_count):
			errors.append("species_trait_budget_strength_count_invalid")
		elif int(strength_count) != traits.size():
			errors.append("species_trait_budget_strength_count_mismatch")
		if not _is_nonnegative_integer(drawback_count):
			errors.append("species_trait_budget_drawback_count_invalid")
		elif int(drawback_count) != drawbacks.size():
			errors.append("species_trait_budget_drawback_count_mismatch")
		if String(trait_budget.get("status", "")).strip_edges().is_empty():
			errors.append("species_trait_budget_status_required")

	var budget: Variant = definition.get("balance_budget", definition.get("balanceBudget", {}))
	if typeof(budget) != TYPE_DICTIONARY:
		errors.append("species_balance_budget_required")
	else:
		var budget_sum := 0
		for field in BALANCE_DIMENSIONS:
			if not budget.has(field):
				errors.append("species_balance_dimension_missing:" + field)
				continue
			var value: Variant = budget[field]
			if typeof(value) != TYPE_INT and typeof(value) != TYPE_FLOAT:
				errors.append("species_balance_dimension_invalid:" + field)
				continue
			if int(value) < 0 or float(int(value)) != float(value):
				errors.append("species_balance_dimension_invalid:" + field)
				continue
			budget_sum += int(value)
		var declared_total := int(budget.get("totalBudget", budget.get("total_budget", -1)))
		if declared_total < 0 or declared_total != budget_sum:
			errors.append("species_balance_budget_total_mismatch")
		if String(budget.get("sidegradeBand", budget.get("sidegrade_band", ""))).is_empty():
			errors.append("species_sidegrade_band_required")
	return errors

static func load_catalog_from_manifest(manifest: Dictionary) -> Dictionary:
	var errors: Array[String] = []
	var schema_version := String(manifest.get("schemaVersion", manifest.get("schema_version", "")))
	if schema_version != SPECIES_READINESS_SCHEMA:
		errors.append("unsupported_species_manifest_schema")

	var policy_value: Variant = manifest.get("balancePolicy", manifest.get("balance_policy", {}))
	var policy: Dictionary = policy_value if typeof(policy_value) == TYPE_DICTIONARY else {}
	var identity_defaults_value: Variant = manifest.get("identityDefaults", manifest.get("identity_defaults", {}))
	var identity_defaults: Dictionary = identity_defaults_value if typeof(identity_defaults_value) == TYPE_DICTIONARY else {}
	if typeof(identity_defaults_value) != TYPE_DICTIONARY:
		errors.append("species_identity_defaults_must_be_object")
	for required_policy in [
		"requiresSidegradeBudgets",
		"requiresTraitsAndDrawbacks",
		"requiresAvatarRigMetadata",
		"requiresEquipmentCompatibility",
		"requiresEnvironmentRules",
		"requiresValidatorReviewForOfficialRewards"
	]:
		if not bool(policy.get(required_policy, false)):
			errors.append("species_manifest_policy_required:" + required_policy)
	for forbidden_policy in [
		"clientCanApplyOfficialTraits",
		"clientCanBypassEquipmentRestrictions",
		"clientCanApplyOfficialEnvironmentRewards"
	]:
		if bool(policy.get(forbidden_policy, true)):
			errors.append("species_manifest_client_authority_forbidden:" + forbidden_policy)

	var catalog: Dictionary = {}
	var profiles_value: Variant = manifest.get("profiles", [])
	if typeof(profiles_value) != TYPE_ARRAY:
		errors.append("species_manifest_profiles_must_be_array")
	else:
		for profile_value in profiles_value:
			if typeof(profile_value) != TYPE_DICTIONARY:
				errors.append("species_manifest_profile_must_be_object")
				continue
			var definition := normalize_manifest_profile(profile_value, identity_defaults)
			var species_id := String(definition.get("species_id", ""))
			for profile_error in validate_species_definition(definition, true):
				errors.append("species_profile:" + species_id + ":" + profile_error)
			if species_id.is_empty():
				continue
			if catalog.has(species_id):
				errors.append("duplicate_species_id:" + species_id)
				continue
			catalog[species_id] = definition

	var species_ids: Array[String] = []
	for species_id in catalog.keys():
		species_ids.append(String(species_id))
	species_ids.sort()
	var readiness_gaps_by_id: Dictionary = {}
	for species_id in species_ids:
		var gaps := _string_array(catalog[species_id].get("readiness_gaps", []))
		if not gaps.is_empty():
			readiness_gaps_by_id[species_id] = gaps
	return {
		"valid": errors.is_empty(),
		"errors": errors,
		"species_by_id": catalog,
		"species_ids": species_ids,
		"readiness_gaps_by_id": readiness_gaps_by_id,
		"manifest_id": String(manifest.get("manifestId", manifest.get("manifest_id", ""))),
		"schema_version": schema_version,
		"authority": String(manifest.get("authority", "")),
		"canonical_authority": bool(manifest.get("canonicalAuthority", manifest.get("canonical_authority", false))),
		"settlement_authority": bool(manifest.get("settlementAuthority", manifest.get("settlement_authority", false))),
		"readiness_metadata_only": not bool(manifest.get("canonicalAuthority", manifest.get("canonical_authority", false)))
	}

static func load_catalog_from_package(canon_package: Dictionary, readiness_manifest: Dictionary = {}) -> Dictionary:
	var errors: Array[String] = []
	var package_id := String(canon_package.get("package_id", canon_package.get("packageId", "")))
	var package_schema := String(canon_package.get("schema_version", canon_package.get("schemaVersion", "")))
	if package_id.is_empty():
		errors.append("canon_package_id_required")
	if package_schema.is_empty():
		errors.append("canon_package_schema_required")
	var species_entries: Variant = canon_package.get("species", [])
	var origin_entries: Variant = canon_package.get("species_origin_resolver", canon_package.get("speciesOriginResolver", []))
	var world_entries: Variant = canon_package.get("worlds", [])
	var starting_area_entries: Variant = canon_package.get("starting_areas", canon_package.get("startingAreas", []))
	if typeof(species_entries) != TYPE_ARRAY:
		errors.append("canon_package_species_must_be_array")
	if typeof(origin_entries) != TYPE_ARRAY:
		errors.append("canon_package_species_origin_resolver_must_be_array")
	if canon_package.has("worlds") and typeof(world_entries) != TYPE_ARRAY:
		errors.append("canon_package_worlds_must_be_array")
	if canon_package.has("starting_areas") and typeof(starting_area_entries) != TYPE_ARRAY:
		errors.append("canon_package_starting_areas_must_be_array")

	var worlds_by_id: Dictionary = {}
	var world_ids: Array[String] = []
	if typeof(world_entries) == TYPE_ARRAY:
		for world_value in world_entries:
			if typeof(world_value) != TYPE_DICTIONARY:
				errors.append("canon_package_world_entry_must_be_object")
				continue
			var world_id := String(world_value.get("id", "")).strip_edges()
			if world_id.is_empty():
				errors.append("canon_package_world_id_required")
				continue
			if worlds_by_id.has(world_id):
				errors.append("duplicate_canon_world_id:" + world_id)
				continue
			worlds_by_id[world_id] = world_value.duplicate(true)
			world_ids.append(world_id)

	var starting_areas_by_world: Dictionary = {}
	var starting_area_ids: Array[String] = []
	if typeof(starting_area_entries) == TYPE_ARRAY:
		for area_value in starting_area_entries:
			if typeof(area_value) != TYPE_DICTIONARY:
				errors.append("canon_package_starting_area_entry_must_be_object")
				continue
			var area_id := String(area_value.get("id", "")).strip_edges()
			if area_id.is_empty():
				errors.append("canon_package_starting_area_id_required")
				continue
			if starting_area_ids.has(area_id):
				errors.append("duplicate_canon_starting_area_id:" + area_id)
				continue
			starting_area_ids.append(area_id)
			var area_world_id := String(area_value.get("world_id", area_value.get("worldId", ""))).strip_edges()
			if area_world_id.is_empty():
				continue
			if canon_package.has("worlds") and not worlds_by_id.has(area_world_id):
				errors.append("starting_area_world_missing:" + area_id + ":" + area_world_id)
				continue
			var world_areas: Array = starting_areas_by_world.get(area_world_id, [])
			world_areas.append(area_value.duplicate(true))
			starting_areas_by_world[area_world_id] = world_areas

	var prologue_rules: Dictionary = {}
	var prologue_value: Variant = canon_package.get("prologue", {})
	if typeof(prologue_value) == TYPE_DICTIONARY:
		prologue_rules = prologue_value.duplicate(true)
	elif canon_package.has("prologue"):
		errors.append("canon_package_prologue_must_be_object")
	var origin_creation: Dictionary = {}
	var origin_creation_value: Variant = canon_package.get("origin_character_creation", canon_package.get("originCharacterCreation", {}))
	if typeof(origin_creation_value) == TYPE_DICTIONARY:
		origin_creation = origin_creation_value.duplicate(true)
	elif canon_package.has("origin_character_creation") or canon_package.has("originCharacterCreation"):
		errors.append("canon_package_origin_character_creation_must_be_object")
	var prologue_area_id := String(origin_creation.get("halls_area_id", origin_creation.get("hallsAreaId", ""))).strip_edges()
	if not prologue_area_id.is_empty() and canon_package.has("starting_areas") and not starting_area_ids.has(prologue_area_id):
		errors.append("origin_creation_halls_area_missing:" + prologue_area_id)
	if not origin_creation.is_empty() and prologue_area_id.is_empty():
		errors.append("origin_creation_halls_area_required")

	var origins_by_species: Dictionary = {}
	if typeof(origin_entries) == TYPE_ARRAY:
		for origin_value in origin_entries:
			if typeof(origin_value) != TYPE_DICTIONARY:
				errors.append("species_origin_entry_must_be_object")
				continue
			var origin_species_id := canonical_species_id(String(origin_value.get("species_id", origin_value.get("speciesId", ""))))
			if origin_species_id.is_empty():
				errors.append("species_origin_id_required")
				continue
			if origins_by_species.has(origin_species_id):
				errors.append("duplicate_species_origin:" + origin_species_id)
				continue
			origins_by_species[origin_species_id] = origin_value.duplicate(true)
	for origin_species_id in origins_by_species:
		var origin: Dictionary = origins_by_species[origin_species_id]
		var direct_world_id := String(origin.get("starting_origin_world_id", origin.get("startingOriginWorldId", ""))).strip_edges()
		var has_overlay_rule := not String(origin.get("overlay_rule", origin.get("overlayRule", ""))).strip_edges().is_empty()
		var origin_world_count := 0
		if not direct_world_id.is_empty():
			origin_world_count += 1
			if canon_package.has("worlds") and not worlds_by_id.has(direct_world_id):
				errors.append("species_origin_world_missing:" + String(origin_species_id) + ":" + direct_world_id)
			if canon_package.has("starting_areas") and not starting_areas_by_world.has(direct_world_id):
				errors.append("species_origin_starting_area_missing:" + String(origin_species_id) + ":" + direct_world_id)
		var choice_world_ids: Variant = origin.get("starting_origin_world_ids", origin.get("startingOriginWorldIds", []))
		if typeof(choice_world_ids) != TYPE_ARRAY:
			errors.append("species_origin_world_ids_must_be_array:" + String(origin_species_id))
		else:
			for choice_world_value in choice_world_ids:
				var choice_world_id := String(choice_world_value).strip_edges()
				if choice_world_id.is_empty():
					errors.append("species_origin_world_id_required:" + String(origin_species_id))
					continue
				origin_world_count += 1
				if canon_package.has("worlds") and not worlds_by_id.has(choice_world_id):
					errors.append("species_origin_world_missing:" + String(origin_species_id) + ":" + choice_world_id)
				if canon_package.has("starting_areas") and not starting_areas_by_world.has(choice_world_id):
					errors.append("species_origin_starting_area_missing:" + String(origin_species_id) + ":" + choice_world_id)
		if canon_package.has("worlds") and origin_world_count == 0 and not has_overlay_rule:
			errors.append("species_origin_world_or_overlay_required:" + String(origin_species_id))

	var readiness_by_id: Dictionary = {}
	var readiness_manifest_id := ""
	if not readiness_manifest.is_empty():
		var readiness_catalog := load_catalog_from_manifest(readiness_manifest)
		readiness_manifest_id = String(readiness_catalog.get("manifest_id", ""))
		for readiness_error in readiness_catalog.get("errors", []):
			errors.append("species_readiness_manifest:" + String(readiness_error))
		var declared_source := String(readiness_manifest.get("canonSpeciesSource", readiness_manifest.get("canon_species_source", "")))
		if not declared_source.contains(package_id):
			errors.append("species_readiness_source_mismatch")
		var readiness_value: Variant = readiness_catalog.get("species_by_id", {})
		if typeof(readiness_value) == TYPE_DICTIONARY:
			readiness_by_id = readiness_value

	var species_by_id: Dictionary = {}
	if typeof(species_entries) == TYPE_ARRAY:
		for species_value in species_entries:
			if typeof(species_value) != TYPE_DICTIONARY:
				errors.append("canon_species_entry_must_be_object")
				continue
			var species_id := canonical_species_id(String(species_value.get("id", species_value.get("species_id", species_value.get("speciesId", "")))))
			if species_id.is_empty():
				errors.append("canon_species_id_required")
				continue
			if species_by_id.has(species_id):
				errors.append("duplicate_species_id:" + species_id)
				continue
			var origin: Dictionary = origins_by_species.get(species_id, {})
			if origin.is_empty():
				errors.append("species_origin_missing:" + species_id)
			var readiness_value: Variant = readiness_by_id.get(species_id, {})
			var definition: Dictionary = readiness_value.duplicate(true) if typeof(readiness_value) == TYPE_DICTIONARY else {}
			if not readiness_manifest.is_empty() and definition.is_empty():
				errors.append("species_readiness_profile_missing:" + species_id)
			var display_name := String(species_value.get("display_name", species_value.get("displayName", "")))
			if display_name.is_empty():
				errors.append("species_display_name_required:" + species_id)
			if bool(species_value.get("playable", false)) != true:
				errors.append("species_not_playable:" + species_id)
			if not definition.is_empty() and String(definition.get("display_name", "")) != display_name:
				errors.append("species_readiness_name_mismatch:" + species_id)
			definition["species_id"] = species_id
			definition["display_name"] = display_name
			definition["playable"] = bool(species_value.get("playable", false))
			definition["balance_role"] = String(species_value.get("balance_role", ""))
			definition["canonical_species_definition"] = species_value.duplicate(true)
			definition["origin_resolver"] = origin.duplicate(true)
			definition["canon_package_id"] = package_id
			definition["canon_package_schema"] = package_schema
			definition["readiness_manifest_id"] = readiness_manifest_id
			definition["readiness_metadata_only"] = not (readiness_value is Dictionary) or not readiness_value.is_empty()
			definition["client_preview_only"] = true
			definition["official_rewards_allowed"] = false
			species_by_id[species_id] = definition

	for origin_species_id in origins_by_species.keys():
		if not species_by_id.has(origin_species_id):
			errors.append("species_origin_without_species:" + String(origin_species_id))
	for readiness_species_id in readiness_by_id.keys():
		if not species_by_id.has(readiness_species_id):
			errors.append("species_readiness_profile_without_species:" + String(readiness_species_id))

	var species_ids: Array[String] = []
	for species_id in species_by_id.keys():
		species_ids.append(String(species_id))
	species_ids.sort()
	var readiness_gaps_by_id: Dictionary = {}
	for species_id in species_ids:
		var profile_definition: Dictionary = species_by_id[species_id]
		var gaps := _string_array(profile_definition.get("readiness_gaps", []))
		if not gaps.is_empty():
			readiness_gaps_by_id[species_id] = gaps
	return {
		"valid": errors.is_empty(),
		"errors": errors,
		"species_by_id": species_by_id,
		"species_ids": species_ids,
		"readiness_gaps_by_id": readiness_gaps_by_id,
		"species_count": species_ids.size(),
		"origins_by_species": origins_by_species,
		"worlds_by_id": worlds_by_id,
		"world_ids": world_ids,
		"starting_areas_by_world": starting_areas_by_world,
		"starting_area_ids": starting_area_ids,
		"prologue_rules": prologue_rules,
		"origin_character_creation": origin_creation,
		"package_id": package_id,
		"package_schema": package_schema,
		"readiness_manifest_id": readiness_manifest_id,
		"readiness_metadata_loaded": not readiness_manifest.is_empty(),
		"client_preview_only": true,
		"official_rewards_allowed": false
	}

static func resolve_starting_origin(catalog: Dictionary, species_id: String, selection: Dictionary = {}) -> Dictionary:
	var selected_species_id := canonical_species_id(species_id)
	if selected_species_id.is_empty():
		return _with_origin_creation_context(catalog, _origin_resolution_failure("", "", ["species_selection_required"], true))
	var selected_definition := get_species_definition(catalog, selected_species_id)
	if selected_definition.is_empty():
		return _with_origin_creation_context(catalog, _origin_resolution_failure(selected_species_id, "", ["unknown_species:" + selected_species_id]))
	for key in ["physical_species_id", "physicalSpeciesId", "sub_origin_world_id", "subOriginWorldId", "lineage_branch", "lineageBranch"]:
		if selection.has(key) and typeof(selection[key]) != TYPE_STRING and typeof(selection[key]) != TYPE_STRING_NAME:
			return _with_origin_creation_context(catalog, _origin_resolution_failure(selected_species_id, "", ["origin_selection_not_string:" + key]))
	var origin_value: Variant = selected_definition.get("origin_resolver", {})
	var origin: Dictionary = origin_value if typeof(origin_value) == TYPE_DICTIONARY else {}
	var overlay_rule := String(origin.get("overlay_rule", origin.get("overlayRule", ""))).strip_edges()
	if selected_species_id == "starseed" or not overlay_rule.is_empty():
		var physical_species_id := canonical_species_id(String(selection.get("physical_species_id", selection.get("physicalSpeciesId", ""))))
		if physical_species_id.is_empty():
			var missing_physical_result := _origin_resolution_failure(selected_species_id, "", ["physical_species_required_for_starseed_overlay"], true)
			missing_physical_result["soul_origin_overlay"] = true
			missing_physical_result["overlay_ids"] = [selected_species_id]
			missing_physical_result["overlay_rule"] = overlay_rule
			return _with_origin_creation_context(catalog, missing_physical_result)
		if physical_species_id == selected_species_id or physical_species_id == "starseed":
			return _with_origin_creation_context(catalog, _origin_resolution_failure(selected_species_id, physical_species_id, ["physical_species_must_be_incarnated_species"]))
		var physical_result := _resolve_physical_starting_origin(catalog, physical_species_id, selection)
		physical_result["selected_species_id"] = selected_species_id
		physical_result["physical_species_id"] = physical_species_id
		physical_result["soul_origin_overlay"] = true
		physical_result["overlay_ids"] = [selected_species_id]
		physical_result["overlay_rule"] = overlay_rule
		return _with_origin_creation_context(catalog, physical_result)
	return _with_origin_creation_context(catalog, _resolve_physical_starting_origin(catalog, selected_species_id, selection))

static func _resolve_physical_starting_origin(catalog: Dictionary, species_id: String, selection: Dictionary) -> Dictionary:
	var definition := get_species_definition(catalog, species_id)
	if definition.is_empty():
		return _origin_resolution_failure(species_id, species_id, ["unknown_species:" + species_id])
	if not bool(definition.get("playable", false)):
		return _origin_resolution_failure(species_id, species_id, ["species_not_playable:" + species_id])
	var origin_value: Variant = definition.get("origin_resolver", {})
	var origin: Dictionary = origin_value if typeof(origin_value) == TYPE_DICTIONARY else {}
	if origin.is_empty():
		return _origin_resolution_failure(species_id, species_id, ["species_origin_missing:" + species_id])
	var errors: Array[String] = []
	var resolved_world_id := ""
	var direct_world_id := String(origin.get("starting_origin_world_id", origin.get("startingOriginWorldId", ""))).strip_edges()
	if not direct_world_id.is_empty():
		resolved_world_id = direct_world_id
	elif bool(origin.get("requires_sub_origin_choice", origin.get("requiresSubOriginChoice", false))):
		var requested_sub_origin := String(selection.get("sub_origin_world_id", selection.get("subOriginWorldId", ""))).strip_edges()
		var sub_origin_values: Variant = origin.get("starting_origin_world_ids", origin.get("startingOriginWorldIds", []))
		var allowed_sub_origins: Array = sub_origin_values if typeof(sub_origin_values) == TYPE_ARRAY else []
		if requested_sub_origin.is_empty() or not allowed_sub_origins.has(requested_sub_origin):
			errors.append("pleiadian_sub_origin_required")
		else:
			resolved_world_id = requested_sub_origin
	elif bool(origin.get("requires_lineage_branch", origin.get("requiresLineageBranch", false))):
		var branch := String(selection.get("lineage_branch", selection.get("lineageBranch", ""))).strip_edges().to_lower()
		if branch == "fallen":
			resolved_world_id = "omega_ultimus"
		elif branch == "source_aligned" or branch == "original":
			resolved_world_id = "alpha_primus"
		else:
			errors.append("nephilim_lineage_branch_required")
		var lineage_world_values: Variant = origin.get("starting_origin_world_ids", origin.get("startingOriginWorldIds", []))
		var allowed_lineage_worlds: Array = lineage_world_values if typeof(lineage_world_values) == TYPE_ARRAY else []
		if not resolved_world_id.is_empty() and not allowed_lineage_worlds.has(resolved_world_id):
			errors.append("nephilim_lineage_branch_origin_mismatch")
	else:
		errors.append("unresolved_species:" + species_id)
	var worlds_value: Variant = catalog.get("worlds_by_id", {})
	var worlds: Dictionary = worlds_value if typeof(worlds_value) == TYPE_DICTIONARY else {}
	if not resolved_world_id.is_empty() and not worlds.has(resolved_world_id):
		errors.append("unknown_origin_world:" + resolved_world_id)
	var areas_value: Variant = catalog.get("starting_areas_by_world", {})
	var areas_by_world: Dictionary = areas_value if typeof(areas_value) == TYPE_DICTIONARY else {}
	var world_areas_value: Variant = areas_by_world.get(resolved_world_id, [])
	var world_areas: Array = world_areas_value if typeof(world_areas_value) == TYPE_ARRAY else []
	var starting_area: Dictionary = {}
	if not resolved_world_id.is_empty():
		if world_areas.is_empty():
			errors.append("missing_starting_area_for_world:" + resolved_world_id)
		else:
			var first_area: Variant = world_areas[0]
			if typeof(first_area) == TYPE_DICTIONARY:
				starting_area = first_area
	return {
		"schema_version": "phase11.origin_resolution.v1",
		"client_authority": "ORIGIN_PREVIEW_NOT_CANONICAL",
		"canonical_authority": false,
		"settlement_authority": false,
		"selected_species_id": species_id,
		"physical_species_id": species_id,
		"resolved_world_id": resolved_world_id,
		"resolved_starting_area_id": String(starting_area.get("id", "")),
		"resolved_starting_area_name": String(starting_area.get("display_name", starting_area.get("displayName", ""))),
		"soul_origin_overlay": false,
		"overlay_ids": [],
		"lineage_branch": String(selection.get("lineage_branch", selection.get("lineageBranch", ""))),
		"sub_origin_world_id": String(selection.get("sub_origin_world_id", selection.get("subOriginWorldId", ""))),
		"requires_validator_review_for_official_start": true,
		"can_apply_official_origin_locally": false,
		"official_rewards_allowed": false,
		"selection_required": errors.has("pleiadian_sub_origin_required") or errors.has("nephilim_lineage_branch_required"),
		"errors": errors,
		"ok": errors.is_empty()
	}

static func _origin_resolution_failure(selected_species_id: String, physical_species_id: String, errors: Array, selection_required: bool = false) -> Dictionary:
	return {
		"schema_version": "phase11.origin_resolution.v1",
		"client_authority": "ORIGIN_PREVIEW_NOT_CANONICAL",
		"canonical_authority": false,
		"settlement_authority": false,
		"selected_species_id": selected_species_id,
		"physical_species_id": physical_species_id,
		"resolved_world_id": "",
		"resolved_starting_area_id": "",
		"resolved_starting_area_name": "",
		"soul_origin_overlay": false,
		"overlay_ids": [],
		"requires_validator_review_for_official_start": true,
		"can_apply_official_origin_locally": false,
		"official_rewards_allowed": false,
		"selection_required": selection_required,
		"errors": errors,
		"ok": false
	}

static func _with_origin_creation_context(catalog: Dictionary, result: Dictionary) -> Dictionary:
	var resolved := result.duplicate(true)
	var prologue_value: Variant = catalog.get("prologue_rules", {})
	var prologue: Dictionary = prologue_value if typeof(prologue_value) == TYPE_DICTIONARY else {}
	var creation_value: Variant = catalog.get("origin_character_creation", {})
	var creation: Dictionary = creation_value if typeof(creation_value) == TYPE_DICTIONARY else {}
	resolved["prologue_hub_id"] = String(prologue.get("hub_id", prologue.get("hubId", "")))
	resolved["prologue_hub_name"] = String(prologue.get("hub_name", prologue.get("hubName", "")))
	resolved["prologue_starting_area_id"] = String(creation.get("halls_area_id", creation.get("hallsAreaId", "")))
	resolved["main_character_first"] = bool(creation.get("main_character_first", creation.get("mainCharacterFirst", false)))
	resolved["party_initial_origin_rule"] = "main_character_species_resolves_party_starting_world"
	resolved["party_initial_world_id"] = String(resolved.get("resolved_world_id", ""))
	resolved["party_initial_starting_area_id"] = String(resolved.get("resolved_starting_area_id", ""))
	return resolved

static func get_species_definition(catalog: Dictionary, species_id: String) -> Dictionary:
	var definitions: Variant = catalog.get("species_by_id", {})
	if typeof(definitions) != TYPE_DICTIONARY:
		return {}
	var canonical_id := canonical_species_id(species_id)
	var definition: Variant = definitions.get(canonical_id, {})
	return definition.duplicate(true) if typeof(definition) == TYPE_DICTIONARY else {}

static func check_equipment_slot(definition: Dictionary, equipment_slot: String, physical_species_definition: Dictionary = {}) -> Dictionary:
	if not _is_known_equipment_slot(equipment_slot):
		return {
			"allowed": false,
			"review_required": false,
			"errors": ["equipment_slot_unknown:" + equipment_slot]
		}
	var compatibility_value: Variant = definition.get("equipment_compatibility", definition.get("equipmentCompatibility", {}))
	var compatibility: Dictionary = compatibility_value if typeof(compatibility_value) == TYPE_DICTIONARY else {}
	var allowed_slots := _string_array(compatibility.get("allowed_slots", compatibility.get("allowedSlots", [])))
	var restricted_slots := _string_array(compatibility.get("restricted_slots", compatibility.get("restrictedSlots", [])))
	var errors: Array[String] = []
	var inherits_physical_compatibility := bool(compatibility.get("inherit_physical_species_compatibility", compatibility.get("inheritPhysicalSpeciesCompatibility", compatibility.get("inherit_physical_species_slots", compatibility.get("inheritPhysicalSpeciesSlots", false)))))
	if inherits_physical_compatibility:
		if physical_species_definition.is_empty():
			errors.append("physical_species_required_for_starseed_overlay")
		elif String(physical_species_definition.get("profile_kind", physical_species_definition.get("profileKind", ""))) == "soul_overlay_species":
			errors.append("physical_species_must_be_incarnated_species")
		else:
			var physical_slot_result := check_equipment_slot(physical_species_definition, equipment_slot)
			for physical_error in physical_slot_result.get("errors", []):
				errors.append(String(physical_error))
	if equipment_slot in restricted_slots:
		errors.append("equipment_slot_restricted:" + equipment_slot)
	elif not allowed_slots.is_empty() and not equipment_slot in allowed_slots:
		errors.append("equipment_slot_not_allowed:" + equipment_slot)
	return {
		"allowed": errors.is_empty(),
		"review_required": false,
		"errors": errors
	}

static func check_equipment_tag(definition: Dictionary, equipment_tag: String) -> Dictionary:
	var compatibility: Variant = definition.get("equipment_compatibility", definition.get("equipmentCompatibility", []))
	var allowed_tags: Array[String] = []
	var restricted_tags: Array[String] = []
	var review_required_tags: Array[String] = []
	if typeof(compatibility) == TYPE_DICTIONARY:
		allowed_tags = _string_array(compatibility.get("allowed_tags", compatibility.get("allowedTags", [])))
		restricted_tags = _string_array(compatibility.get("restricted_tags", compatibility.get("restrictedTags", [])))
		review_required_tags = _string_array(compatibility.get("review_required_tags", compatibility.get("reviewRequiredTags", [])))
	elif typeof(compatibility) == TYPE_ARRAY:
		allowed_tags = _string_array(compatibility)
	else:
		allowed_tags = _string_array(definition.get("allowed_equipment_tags", definition.get("allowedEquipmentTags", [])))

	var errors: Array[String] = []
	if equipment_tag in restricted_tags:
		errors.append("equipment_tag_restricted:" + equipment_tag)
	elif not allowed_tags.is_empty() and not equipment_tag in allowed_tags:
		errors.append("equipment_tag_not_allowed:" + equipment_tag)
	return {
		"allowed": errors.is_empty(),
		"review_required": equipment_tag in review_required_tags,
		"errors": errors
	}

static func check_class_compatibility(definition: Dictionary, class_id: String) -> Dictionary:
	var normalized_class_id := class_id.strip_edges().to_lower()
	if normalized_class_id.is_empty():
		return {"allowed": false, "compatibility_declared": false, "review_required": true, "errors": ["class_id_required"]}
	var compatibility_value: Variant = definition.get("class_compatibility", definition.get("classCompatibility", {}))
	if typeof(compatibility_value) != TYPE_DICTIONARY or compatibility_value.is_empty():
		return {
			"allowed": true,
			"compatibility_declared": false,
			"policy": "classes_are_separate_from_species",
			"review_required": false,
			"errors": []
		}
	var mode := String(compatibility_value.get("mode", ""))
	if mode == "all_classes":
		return {"allowed": true, "compatibility_declared": true, "mode": mode, "review_required": false, "errors": []}
	if mode != "explicit":
		return {"allowed": false, "compatibility_declared": true, "mode": mode, "review_required": true, "errors": ["species_class_compatibility_mode_invalid"]}
	var class_ids := _string_array(compatibility_value.get("class_ids", compatibility_value.get("classIds", [])))
	var is_allowed := normalized_class_id in class_ids
	return {
		"allowed": is_allowed,
		"compatibility_declared": true,
		"mode": mode,
		"review_required": false,
		"errors": [] if is_allowed else ["species_class_incompatible:" + normalized_class_id]
	}

static func preview_faction_law_implications(definition: Dictionary, faction_context_tags: Array[String], law_context_tags: Array[String]) -> Dictionary:
	var implications_value: Variant = definition.get("faction_law_implications", definition.get("factionLawImplications", {}))
	if typeof(implications_value) != TYPE_DICTIONARY:
		return {
			"classified": false,
			"implicated": false,
			"review_required": true,
			"matched_faction_tags": [],
			"matched_law_tags": [],
			"effects_applied": false,
			"official_rewards_allowed": false,
			"errors": ["species_faction_law_implications_unavailable"]
		}
	var implications: Dictionary = implications_value
	var status := String(implications.get("status", "unprofiled_preview"))
	var classified := not status.is_empty() and not status.begins_with("unprofiled")
	var declared_faction_tags := _string_array(implications.get("faction_tags", implications.get("factionTags", [])))
	var declared_law_tags := _string_array(implications.get("law_tags", implications.get("lawTags", [])))
	var matched_faction_tags: Array[String] = []
	var matched_law_tags: Array[String] = []
	for tag in faction_context_tags:
		if tag in declared_faction_tags and not tag in matched_faction_tags:
			matched_faction_tags.append(tag)
	for tag in law_context_tags:
		if tag in declared_law_tags and not tag in matched_law_tags:
			matched_law_tags.append(tag)
	var implicated := not matched_faction_tags.is_empty() or not matched_law_tags.is_empty()
	return {
		"classified": classified,
		"implicated": implicated,
		"status": status,
		"matched_faction_tags": matched_faction_tags,
		"matched_law_tags": matched_law_tags,
		"review_required": not classified or implicated or bool(implications.get("requires_validator_review", implications.get("requiresValidatorReview", false))),
		"effects_applied": false,
		"official_rewards_allowed": false,
		"errors": []
	}

static func check_environment_tag(definition: Dictionary, environment_tag: String) -> Dictionary:
	var normalized_tag := environment_tag.strip_edges().to_lower()
	if normalized_tag.is_empty():
		return {"compatible": false, "classified": false, "review_required": true, "errors": ["environment_tag_required"], "warnings": []}
	var environment_value: Variant = definition.get("environment_rules", definition.get("environmentRules", {}))
	if typeof(environment_value) != TYPE_DICTIONARY:
		return {
			"compatible": true,
			"classified": false,
			"review_required": true,
			"errors": [],
			"warnings": ["environment_rules_unavailable:" + normalized_tag],
			"official_rewards_allowed": false
		}
	var native_tags := _string_array(environment_value.get("native_environment_tags", environment_value.get("nativeEnvironmentTags", [])))
	var resistances := _string_array(environment_value.get("hazard_resistances", environment_value.get("hazardResistances", [])))
	var vulnerabilities := _string_array(environment_value.get("hazard_vulnerabilities", environment_value.get("hazardVulnerabilities", [])))
	var classified := normalized_tag in native_tags or normalized_tag in resistances or normalized_tag in vulnerabilities
	var is_vulnerable := normalized_tag in vulnerabilities
	var review_required := bool(environment_value.get(
		"requires_validator_review_for_environmental_rewards",
		environment_value.get("requiresValidatorReviewForEnvironmentalRewards", false)
	)) or not classified
	return {
		"compatible": not is_vulnerable,
		"classified": classified,
		"native_environment": normalized_tag in native_tags,
		"hazard_resistant": normalized_tag in resistances,
		"hazard_vulnerable": is_vulnerable,
		"review_required": review_required,
		"errors": ["environment_hazard_vulnerability:" + normalized_tag] if is_vulnerable else [],
		"warnings": [] if classified else ["environment_unclassified:" + normalized_tag],
		"official_rewards_allowed": false
	}

static func _build_balance_report(budget: Dictionary) -> Dictionary:
	var calculated_total := 0
	var dimensions_valid := true
	for field in BALANCE_DIMENSIONS:
		if not budget.has(field):
			dimensions_valid = false
			continue
		var value: Variant = budget[field]
		if (typeof(value) != TYPE_INT and typeof(value) != TYPE_FLOAT) or int(value) < 0 or float(int(value)) != float(value):
			dimensions_valid = false
			continue
		calculated_total += int(value)
	var declared_total := int(budget.get("totalBudget", budget.get("total_budget", -1)))
	var totals_match := dimensions_valid and declared_total >= 0 and calculated_total == declared_total
	return {
		"status": "preview_only_requires_balance_review" if totals_match else "invalid_or_incomplete_budget",
		"dimensions_valid": dimensions_valid,
		"calculated_total": calculated_total,
		"declared_total": declared_total,
		"totals_match": totals_match,
		"sidegrade_band": String(budget.get("sidegradeBand", budget.get("sidegrade_band", ""))),
		"canonical_authority": false,
		"requires_balance_review": true
	}

static func _is_string_array(value: Variant) -> bool:
	if typeof(value) != TYPE_ARRAY:
		return false
	for entry in value:
		if typeof(entry) != TYPE_STRING:
			return false
	return true

static func _is_nonnegative_integer(value: Variant) -> bool:
	if typeof(value) != TYPE_INT and typeof(value) != TYPE_FLOAT:
		return false
	var numeric_value := float(value)
	if numeric_value != numeric_value or abs(numeric_value) > 2147483647.0:
		return false
	return float(int(numeric_value)) == numeric_value and int(numeric_value) >= 0

static func _string_array(value: Variant) -> Array[String]:
	var result: Array[String] = []
	if typeof(value) != TYPE_ARRAY:
		return result
	for entry in value:
		if typeof(entry) == TYPE_STRING:
			result.append(String(entry))
	return result

static func _is_known_stat(stat_id: String) -> bool:
	return StatModel.is_known_stat(stat_id)

static func _is_known_equipment_slot(slot_id: String) -> bool:
	return SlotModel.is_known_slot(slot_id)
