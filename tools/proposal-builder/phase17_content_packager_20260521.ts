import { createHash } from 'crypto';

export interface Phase17PackagedContent {
  contentPackId: string;
  manifestHash: string;
  assetManifestHash: string;
  canonStatus: string;
}

export function stableHashJson(value: unknown): string {
  return createHash('sha256').update(JSON.stringify(stableJsonValue(value))).digest('hex');
}

export function packageDraftContent(contentPackId: string, manifest: unknown, assetManifest: unknown): Phase17PackagedContent {
  return {
    contentPackId,
    manifestHash: stableHashJson(manifest),
    assetManifestHash: stableHashJson(assetManifest),
    canonStatus: 'submitted'
  };
}

function stableJsonValue(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map((entry) => stableJsonValue(entry));
  }
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>)
        .sort(([left], [right]) => left.localeCompare(right))
        .map(([key, entry]) => [key, stableJsonValue(entry)]),
    );
  }
  return value;
}
