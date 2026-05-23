export interface Phase17ItemDraft {
  itemId: string;
  rarity: string;
  techTags: string[];
  powerBudget: number;
  drawbacks: string[];
  transferable: boolean;
}

export function hasBalanceShape(item: Phase17ItemDraft): boolean {
  return item.powerBudget >= 0 && item.powerBudget <= 1000 && item.drawbacks.length > 0;
}
