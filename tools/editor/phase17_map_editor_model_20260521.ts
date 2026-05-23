export interface Phase17MapDraft {
  regionId: string;
  chunkIds: string[];
  safetyTags: string[];
  travelWarnings: string[];
  encounterAnchors: string[];
}

export function requiresRiskWarning(map: Phase17MapDraft): boolean {
  return map.safetyTags.includes('hostile') || map.safetyTags.includes('lootable_pvp') || map.safetyTags.includes('hardcore');
}
