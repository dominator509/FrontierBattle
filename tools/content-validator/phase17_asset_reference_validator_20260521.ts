export interface Phase17AssetReference {
  assetId: string;
  contentHash: string;
  licenseStatus: 'unknown' | 'original' | 'licensed' | 'blocked';
}

const SHA256_CONTENT_HASH_PATTERN = /^sha256:[a-f0-9]{64}$/;

export function assetReferenceHasValidContentHash(asset: Phase17AssetReference): boolean {
  return SHA256_CONTENT_HASH_PATTERN.test(asset.contentHash);
}

export function assetReferenceIsProposalSafe(asset: Phase17AssetReference): boolean {
  return Boolean(asset.assetId.trim()) && assetReferenceHasValidContentHash(asset) && (asset.licenseStatus === 'original' || asset.licenseStatus === 'licensed');
}
