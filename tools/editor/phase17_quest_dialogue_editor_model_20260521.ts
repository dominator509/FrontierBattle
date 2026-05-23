export interface Phase17DialogueNode {
  nodeId: string;
  speakerId: string;
  localizationKey: string;
  nextNodeIds: string[];
}

export interface Phase17QuestDraft {
  questId: string;
  titleKey: string;
  dialogueNodes: Phase17DialogueNode[];
  rewardPolicy: 'none' | 'local_test_only' | 'proposal_requires_validation';
}

export function questHasUnsafeRewardAuthority(quest: Phase17QuestDraft): boolean {
  return quest.rewardPolicy !== 'none' && quest.rewardPolicy !== 'local_test_only' && quest.rewardPolicy !== 'proposal_requires_validation';
}
