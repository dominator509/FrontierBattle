# Phase 10 blockchain-compatible combat result formatter. Version: PHASE10_20260521
class_name Phase10CombatResultFormatter
extends RefCounted

static func build_result(args: Dictionary) -> Dictionary:
	return {
		"schema_version": "phase10_20260521",
		"match_id": args.get("match_id", ""),
		"ruleset_id": args.get("ruleset_id", ""),
		"canon_package_hash": args.get("canon_package_hash", ""),
		"starting_state_hash": args.get("starting_state_hash", ""),
		"command_log_hash": args.get("command_log_hash", ""),
		"final_state_hash": args.get("final_state_hash", ""),
		"winner_team_id": args.get("winner_team_id", ""),
		"loser_team_ids": args.get("loser_team_ids", []),
		"unit_outcomes": args.get("unit_outcomes", []),
		"settlement_required": bool(args.get("settlement_required", false)),
		"loot_eligibility_pending": bool(args.get("loot_eligibility_pending", false)),
		"xp_events_pending_validation": args.get("xp_events_pending_validation", []),
		"validation_status": args.get("validation_status", "UNVALIDATED_CLIENT_SUMMARY")
	}
