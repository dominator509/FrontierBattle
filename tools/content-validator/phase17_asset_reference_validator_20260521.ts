export interface Phase17AssetReference {
  assetId: string;
  contentHash: string;
  licenseStatus: 'unknown' | 'original' | 'licensed' | 'blocked';
}

export function assetReferenceIsProposalSafe(asset: Phase17AssetReference): boolean {
  return Boolean(asset.assetId && asset.contentHash) && (asset.licenseStatus === 'original' || asset.licenseStatus === 'licensed');
}
