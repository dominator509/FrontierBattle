export type CanonStatus = 'draft' | 'local' | 'submitted' | 'validated' | 'approved' | 'active' | 'deprecated' | 'superseded' | 'rejected';

export interface Phase17EditorProject {
  projectId: string;
  displayName: string;
  creatorId: string;
  canonStatus: CanonStatus;
  schemaVersion: string;
  requiredEngineVersion: string;
  requiredProtocolVersion: string;
  contentPackIds: string[];
  warnings: string[];
}

export function createLocalEditorProject(projectId: string, displayName: string, creatorId: string): Phase17EditorProject {
  return {
    projectId,
    displayName,
    creatorId,
    canonStatus: 'draft',
    schemaVersion: 'phase17_20260521',
    requiredEngineVersion: 'phase06_or_later',
    requiredProtocolVersion: 'phase07_or_later',
    contentPackIds: [],
    warnings: ['LOCAL_OR_DRAFT_CONTENT_HAS_NO_CANONICAL_EFFECT']
  };
}
