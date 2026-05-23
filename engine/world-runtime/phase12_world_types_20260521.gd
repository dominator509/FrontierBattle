# Phase 12 world/map type constants. Versioned scaffold only.
class_name Phase12WorldTypes
extends RefCounted

const VERSION := "phase12.20260521"
const SAFETY_SAFE := "safe"
const SAFETY_FRONTIER := "frontier"
const SAFETY_HOSTILE := "hostile"
const SAFETY_WAR := "war"
const SAFETY_HARDCORE := "hardcore"
const SAFETY_ARENA := "arena"
const SAFETY_EVENT := "event"
const SAFETY_CREATOR_PREVIEW := "creator_preview"

const AUTHORITY_CANON_MANIFEST_REQUIRED := "canon_manifest_required"
const AUTHORITY_LOCAL_PREVIEW_ONLY := "local_preview_only"

static func allowed_safety_tags() -> Array[String]:
	return [SAFETY_SAFE, SAFETY_FRONTIER, SAFETY_HOSTILE, SAFETY_WAR, SAFETY_HARDCORE, SAFETY_ARENA, SAFETY_EVENT, SAFETY_CREATOR_PREVIEW]

static func is_high_consequence_safety_tag(tag: String) -> bool:
	return tag in [SAFETY_HOSTILE, SAFETY_WAR, SAFETY_HARDCORE, SAFETY_ARENA]
