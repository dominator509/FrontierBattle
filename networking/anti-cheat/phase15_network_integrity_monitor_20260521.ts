export interface Phase15IntegritySignals {
  impossibleCommands: number;
  desyncs: number;
  suspiciousDisconnects: number;
}

export function scorePhase15IntegrityRisk(signals: Phase15IntegritySignals): number {
  return Math.min(1, signals.impossibleCommands * 0.4 + signals.desyncs * 0.25 + signals.suspiciousDisconnects * 0.15);
}
