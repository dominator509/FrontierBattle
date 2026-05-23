export interface Phase15RelayCommand {
  session_id: string;
  participant_id: string;
  sequence: number;
  command_type: string;
  payload: Record<string, unknown>;
  previous_hash: string;
}

export class Phase15CommandRelay {
  private readonly cursors = new Map<string, number>();

  accept(command: Phase15RelayCommand): { accepted: boolean; reason?: string } {
    const key = `${command.session_id}:${command.participant_id}`;
    const current = this.cursors.get(key) ?? 0;
    if (command.sequence <= current) return { accepted: false, reason: "out_of_sequence" };
    if (!command.previous_hash.startsWith("sha256:")) return { accepted: false, reason: "bad_previous_hash" };
    this.cursors.set(key, command.sequence);
    return { accepted: true };
  }
}
