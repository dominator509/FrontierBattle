extends RefCounted
class_name Phase15MatchmakingModel20260521

static func compatible(candidate: Dictionary, request: Dictionary) -> bool:
	return candidate.get("session_type", "") == request.get("session_type", "") and candidate.get("risk_tier", "") == request.get("risk_tier", "")

