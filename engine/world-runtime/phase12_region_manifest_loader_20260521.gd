# Loads region manifests after external hash/schema verification. Not canonical authority.
class_name Phase12RegionManifestLoader
extends RefCounted

const REQUIRED_SCHEMA_VERSION := "phase12.20260521"

func parse_manifest(manifest: Dictionary) -> Dictionary:
	var errors: Array[String] = []
	if manifest.get("schema_version", "") != REQUIRED_SCHEMA_VERSION:
		errors.append("Unsupported region manifest schema_version")
	for key in ["manifest_type", "universe_id", "world_id", "region_id", "zones", "chunks"]:
		if not manifest.has(key):
			errors.append("Missing required region manifest field: %s" % key)
	if manifest.get("manifest_type", "") != "world_region":
		errors.append("manifest_type must be world_region")
	return {"ok": errors.is_empty(), "errors": errors, "manifest": manifest}

func list_zone_ids(manifest: Dictionary) -> Array[String]:
	var ids: Array[String] = []
	for zone in manifest.get("zones", []):
		ids.append(str(zone.get("zone_id", "")))
	return ids
