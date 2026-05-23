import { createHash } from 'crypto';

export interface Phase17PackagedContent {
  contentPackId: string;
  manifestHash: string;
  assetManifestHash: string;
  canonStatus: string;
}

export function stableHashJson(value: unknown): string {
  return createHash('sha256').update(JSON.stringify(value, Object.keys(value as object).sort())).digest('hex');
}

export function packageDraftContent(contentPackId: string, manifest: unknown, assetManifest: unknown): Phase17PackagedContent {
  return {
    contentPackId,
    manifestHash: stableHashJson(manifest),
    assetManifestHash: stableHashJson(assetManifest),
    canonStatus: 'submitted'
  };
}
