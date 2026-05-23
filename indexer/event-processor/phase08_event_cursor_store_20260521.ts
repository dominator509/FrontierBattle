/**
 * phase08_event_cursor_store_20260521.ts
 * Phase 08 scaffold: event cursor storage for resumable chain indexing.
 */

export interface Phase08CursorState {
  chainId: number;
  lastFinalizedBlock: number;
  lastProcessedBlock: number;
  lastProcessedLogIndex: number;
  updatedAtIso: string;
}

export class Phase08InMemoryEventCursorStore {
  private cursors = new Map<number, Phase08CursorState>();

  get(chainId: number): Phase08CursorState | undefined {
    return this.cursors.get(chainId);
  }

  upsert(next: Omit<Phase08CursorState, "updatedAtIso">): Phase08CursorState {
    const current = this.cursors.get(next.chainId);
    if (current && next.lastProcessedBlock < current.lastProcessedBlock) {
      throw new Error("Refusing to move cursor backwards without explicit repair mode");
    }
    const saved: Phase08CursorState = {
      ...next,
      updatedAtIso: new Date().toISOString(),
    };
    this.cursors.set(next.chainId, saved);
    return saved;
  }

  markRepairRequired(chainId: number): Phase08CursorState {
    const existing = this.cursors.get(chainId);
    if (!existing) {
      throw new Error("Cannot mark unknown cursor for repair");
    }
    const repaired: Phase08CursorState = {
      ...existing,
      lastProcessedLogIndex: -1,
      updatedAtIso: new Date().toISOString(),
    };
    this.cursors.set(chainId, repaired);
    return repaired;
  }
}
