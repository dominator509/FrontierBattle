import type {
  ChainEventEnvelope,
  ChainEventSink,
} from "../world-indexer/phase08_chain_event_listener_20260521";
import type {
  Phase08JsonRpcLog,
  Phase08JsonRpcLogDecodeContext,
} from "../rpc/phase08_json_rpc_chain_event_source_20260523";

export const GOVERNANCE_PROPOSAL_CREATED_TOPIC0 =
  "0x65d6eddbcb638b356db222383c9fb371ba454bdbf73b5870330fde7766dcb28e";
export const GOVERNANCE_PROPOSAL_VOTE_CAST_TOPIC0 =
  "0xd1f0d8d1f025e32fc78ffa2806b1218305d14b843f0c568208f6571a78c47f66";
export const GOVERNANCE_PROPOSAL_STATUS_CHANGED_TOPIC0 =
  "0xbe282783c02f2b07a2cd64b6b48445f83e27fb59246353a65290394d2e504ce8";
export const PHASE13_PROPOSAL_SUBMITTED_TOPIC0 =
  "0x006b23b409968f133b3d66455b468b068929f9671ddbf1c1777491ae2a261351";
export const PHASE13_PROPOSAL_STATUS_CHANGED_TOPIC0 =
  "0x70db393d46862760f5d3d22192a2a0ad35781c2d44c4180c2045e1661305b156";
export const PHASE13_PROPOSAL_TIMELOCK_SCHEDULED_TOPIC0 =
  "0x5de82b7ccf9e081feeb40cc16379a9784ab41e8a90835dbccb835c47ce149e6d";
export const PHASE13_PROPOSAL_ACTIVATED_TOPIC0 =
  "0x8aa0738ce505c5e0be944ca5f5d2a867c1c069bf658cd705094dd1c795dc08ec";
export const PHASE13_PROPOSAL_SUPERSEDED_TOPIC0 =
  "0x313f340e70ae0375e644a68933849ecbe5dafed569f38b88e961aaefe9e5e47c";
export const PHASE13_PROPOSAL_APPEAL_EVIDENCE_RECORDED_TOPIC0 =
  "0xc41f02e0a3c2bfe92895868dea90a3d860898771b25c5c045244de97beb40828";
export const PHASE13_PROPOSAL_REVIEW_ATTESTED_TOPIC0 =
  "0x18ea2dabeb2eabb1cb85f18aec5a703ef2ffb23f66fc70e074c0c55175d7fdc6";
export const PHASE13_PROPOSAL_CONSENSUS_TALLY_RECORDED_TOPIC0 =
  "0xa48265ac31d3d6864e541a0149c7bb7b12beb8f71117866e0614eaa8869812b4";
export const PHASE13_PROPOSAL_CONSENSUS_VOTER_EVIDENCE_RECORDED_TOPIC0 =
  "0x52e9ed062a061bb15213704b0ba18427e7ea8a9d12e1f846b2b65c1dae6b73bb";
export const PHASE13_PROPOSAL_ACTIVATION_READINESS_RECORDED_TOPIC0 =
  "0xf7a01ab8334366f311bb5a11fff59a5e0c3b5fb54bc44cad6609a156e078026d";

export type GovernanceEventName =
  | "ProposalCreated"
  | "ProposalVoteCast"
  | "ProposalStatusChanged"
  | "ProposalSubmitted"
  | "ProposalTimelockScheduled"
  | "ProposalActivated"
  | "ProposalSuperseded"
  | "ProposalAppealEvidenceRecorded"
  | "ProposalReviewAttested"
  | "ProposalConsensusTallyRecorded"
  | "ProposalConsensusVoterEvidenceRecorded"
  | "ProposalActivationReadinessRecorded";

export interface GovernanceEventRecord {
  event_name: GovernanceEventName;
  proposal_id: string;
  block_number: number;
  tx_hash: string;
  log_index: number;
  canonical: boolean;
}

export type Phase13IndexedGovernanceProposalStatus =
  | "DRAFT"
  | "PROPOSED"
  | "SUBMITTED"
  | "VALIDATED"
  | "REVIEW"
  | "VOTING"
  | "APPROVED"
  | "REJECTED"
  | "APPEALED"
  | "TIMELOCKED"
  | "ACTIVE"
  | "PAUSED"
  | "DEPRECATED"
  | "SUPERSEDED"
  | "MIGRATED"
  | "UNKNOWN";

const PHASE13_INDEXED_GOVERNANCE_STATUSES: Phase13IndexedGovernanceProposalStatus[] = [
  "DRAFT",
  "PROPOSED",
  "SUBMITTED",
  "VALIDATED",
  "REVIEW",
  "VOTING",
  "APPROVED",
  "REJECTED",
  "APPEALED",
  "TIMELOCKED",
  "ACTIVE",
  "PAUSED",
  "DEPRECATED",
  "SUPERSEDED",
  "MIGRATED",
  "UNKNOWN",
];

export interface Phase13IndexedGovernanceVote {
  voter: string;
  supportVote: boolean;
  weight: string;
  sourceBlockNumber: number;
  sourceLogIndex: number;
  sourceTransactionHash: string;
  canonicalAuthority: false;
}

export interface Phase13IndexedGovernanceProposal {
  proposalId: string;
  targetRecordId?: string;
  manifestHash?: string;
  proposer?: string;
  contentPackageHash?: string;
  proposalKind?: string;
  status: Phase13IndexedGovernanceProposalStatus;
  previousStatus?: Phase13IndexedGovernanceProposalStatus;
  yesVotes: string;
  noVotes: string;
  voteCount: number;
  votingStartsAt?: number;
  votingEndsAt?: number;
  timelockEndsAt?: number;
  supersedesProposalId?: string;
  supersededByProposalId?: string;
  reasonHash?: string;
  appealContentPackageHash?: string;
  appealEvidenceHash?: string;
  reviewAttestationCount?: number;
  reviewAttestationKindCount?: number;
  lastReviewAttester?: string;
  lastReviewKind?: number;
  lastReviewContentPackageHash?: string;
  lastReviewAttestationHash?: string;
  consensusEligibleWeight?: string;
  consensusParticipationWeight?: string;
  consensusYesWeight?: string;
  consensusNoWeight?: string;
  consensusAbstainWeight?: string;
  consensusTallyHash?: string;
  consensusTallyPassed?: boolean;
  consensusEligibleVoterRootHash?: string;
  consensusVoteWeightRootHash?: string;
  consensusDelegationRootHash?: string;
  activationReadinessContentPackageHash?: string;
  activationSchemaSupportHash?: string;
  activationIndexerClientSyncHash?: string;
  sourceBlockNumber: number;
  sourceLogIndex: number;
  sourceTransactionHash: string;
  lastEventName: GovernanceEventName;
  canonicalAuthority: false;
}

export interface Phase13GovernanceIndexerDiff {
  schemaVersion: "phase13.governance_indexer_diff.v1";
  authority: "non_canonical_governance_indexer_mirror";
  chainId: number;
  fromVersion: string;
  toVersion: string;
  changedProposals: Phase13IndexedGovernanceProposal[];
  changedVotes: Array<{ proposalId: string; vote: Phase13IndexedGovernanceVote }>;
  warnings: string[];
  canonicalAuthority: false;
  activationAuthority: false;
}

export class Phase13GovernanceEventStore implements ChainEventSink {
  private readonly proposals = new Map<string, Phase13IndexedGovernanceProposal>();
  private readonly votes = new Map<string, Phase13IndexedGovernanceVote[]>();
  private chainId = 0;
  private version = "phase13-governance-empty";

  async acceptVerifiedEvent(event: ChainEventEnvelope): Promise<void> {
    const eventName = requireGovernanceEventName(event.payload.eventName);
    if (eventName === "ProposalCreated" || eventName === "ProposalSubmitted") {
      this.acceptProposalRegistration(event, eventName);
    } else if (eventName === "ProposalVoteCast") {
      this.acceptProposalVote(event);
    } else if (eventName === "ProposalStatusChanged") {
      this.acceptProposalStatusChanged(event);
    } else if (eventName === "ProposalTimelockScheduled") {
      this.acceptProposalTimelockScheduled(event);
    } else if (eventName === "ProposalActivated") {
      this.acceptProposalActivated(event);
    } else if (eventName === "ProposalSuperseded") {
      this.acceptProposalSuperseded(event);
    } else if (eventName === "ProposalAppealEvidenceRecorded") {
      this.acceptProposalAppealEvidenceRecorded(event);
    } else if (eventName === "ProposalReviewAttested") {
      this.acceptProposalReviewAttested(event);
    } else if (eventName === "ProposalConsensusTallyRecorded") {
      this.acceptProposalConsensusTallyRecorded(event);
    } else if (eventName === "ProposalConsensusVoterEvidenceRecorded") {
      this.acceptProposalConsensusVoterEvidenceRecorded(event);
    } else if (eventName === "ProposalActivationReadinessRecorded") {
      this.acceptProposalActivationReadinessRecorded(event);
    } else {
      throw new Error(`Unsupported Phase 13 governance event: ${eventName}`);
    }
    this.chainId = event.chainId;
    this.version = `phase13-governance-${this.proposals.size}-${this.voteCount()}-${event.blockNumber}-${event.logIndex}`;
  }

  getProposal(proposalId: string): Phase13IndexedGovernanceProposal | undefined {
    return this.proposals.get(normalizeBytes32(proposalId));
  }

  getVotes(proposalId: string): Phase13IndexedGovernanceVote[] {
    return [...(this.votes.get(normalizeBytes32(proposalId)) ?? [])];
  }

  createDiff(fromVersion: string, chainId = this.chainId): Phase13GovernanceIndexerDiff {
    return {
      schemaVersion: "phase13.governance_indexer_diff.v1",
      authority: "non_canonical_governance_indexer_mirror",
      chainId,
      fromVersion,
      toVersion: this.version,
      changedProposals: [...this.proposals.values()].sort((left, right) =>
        left.proposalId.localeCompare(right.proposalId),
      ),
      changedVotes: [...this.votes.entries()]
        .flatMap(([proposalId, votes]) => votes.map((vote) => ({ proposalId, vote })))
        .sort((left, right) =>
          `${left.proposalId}:${left.vote.sourceBlockNumber}:${left.vote.sourceLogIndex}`.localeCompare(
            `${right.proposalId}:${right.vote.sourceBlockNumber}:${right.vote.sourceLogIndex}`,
          ),
        ),
      warnings: [
        "governance_indexer_is_rebuildable_not_canonical",
        "governance_indexer_cannot_activate_or_approve_canon",
      ],
      canonicalAuthority: false,
      activationAuthority: false,
    };
  }

  isCanonicalAuthority(): false {
    return false;
  }

  private acceptProposalRegistration(event: ChainEventEnvelope, eventName: "ProposalCreated" | "ProposalSubmitted"): void {
    const payload = event.payload;
    const proposalId = normalizeBytes32(event.recordId);
    const existing = this.proposals.get(proposalId);
    const record: Phase13IndexedGovernanceProposal = {
      proposalId,
      targetRecordId: readOptionalBytes32(payload.targetRecordId),
      manifestHash: event.manifestHash,
      proposer: readOptionalAddress(payload.proposer),
      contentPackageHash: readOptionalBytes32(payload.contentPackageHash),
      proposalKind: typeof payload.proposalKind === "string" ? payload.proposalKind : undefined,
      status: eventName === "ProposalSubmitted" ? "SUBMITTED" : "PROPOSED",
      yesVotes: existing?.yesVotes ?? "0",
      noVotes: existing?.noVotes ?? "0",
      voteCount: existing?.voteCount ?? 0,
      votingStartsAt: readOptionalSafeNumber(payload.votingStartsAt),
      votingEndsAt: readOptionalSafeNumber(payload.votingEndsAt),
      supersedesProposalId: readOptionalBytes32(payload.supersedesProposalId),
      sourceBlockNumber: event.blockNumber,
      sourceLogIndex: event.logIndex,
      sourceTransactionHash: normalizeHex(event.transactionHash),
      lastEventName: eventName,
      canonicalAuthority: false,
    };
    this.proposals.set(proposalId, record);
  }

  private acceptProposalVote(event: ChainEventEnvelope): void {
    const proposalId = normalizeBytes32(event.recordId);
    const proposal = this.requireProposal(proposalId, "ProposalVoteCast");
    const payload = event.payload;
    const vote: Phase13IndexedGovernanceVote = {
      voter: requireAddress(payload.voter, "voter"),
      supportVote: requireBoolean(payload.supportVote, "supportVote"),
      weight: requireBigIntString(payload.weight, "weight"),
      sourceBlockNumber: event.blockNumber,
      sourceLogIndex: event.logIndex,
      sourceTransactionHash: normalizeHex(event.transactionHash),
      canonicalAuthority: false,
    };
    const votes = this.votes.get(proposalId) ?? [];
    votes.push(vote);
    this.votes.set(proposalId, votes);
    if (vote.supportVote) proposal.yesVotes = (BigInt(proposal.yesVotes) + BigInt(vote.weight)).toString();
    else proposal.noVotes = (BigInt(proposal.noVotes) + BigInt(vote.weight)).toString();
    proposal.voteCount = votes.length;
    proposal.sourceBlockNumber = event.blockNumber;
    proposal.sourceLogIndex = event.logIndex;
    proposal.sourceTransactionHash = normalizeHex(event.transactionHash);
    proposal.lastEventName = "ProposalVoteCast";
  }

  private acceptProposalStatusChanged(event: ChainEventEnvelope): void {
    const proposal = this.requireProposal(normalizeBytes32(event.recordId), "ProposalStatusChanged");
    const payload = event.payload;
    proposal.previousStatus = readStatus(payload.previousStatus);
    proposal.status = readStatus(payload.nextStatus);
    proposal.reasonHash = readOptionalBytes32(payload.reasonHash);
    proposal.sourceBlockNumber = event.blockNumber;
    proposal.sourceLogIndex = event.logIndex;
    proposal.sourceTransactionHash = normalizeHex(event.transactionHash);
    proposal.lastEventName = "ProposalStatusChanged";
  }

  private acceptProposalTimelockScheduled(event: ChainEventEnvelope): void {
    const proposal = this.requireProposal(normalizeBytes32(event.recordId), "ProposalTimelockScheduled");
    proposal.previousStatus = proposal.status;
    proposal.status = "TIMELOCKED";
    proposal.timelockEndsAt = requireSafeNumber(event.payload.timelockEndsAt, "timelockEndsAt");
    proposal.sourceBlockNumber = event.blockNumber;
    proposal.sourceLogIndex = event.logIndex;
    proposal.sourceTransactionHash = normalizeHex(event.transactionHash);
    proposal.lastEventName = "ProposalTimelockScheduled";
  }

  private acceptProposalActivated(event: ChainEventEnvelope): void {
    const proposal = this.requireProposal(normalizeBytes32(event.recordId), "ProposalActivated");
    proposal.previousStatus = proposal.status;
    proposal.status = "ACTIVE";
    proposal.contentPackageHash = readOptionalBytes32(event.payload.contentPackageHash) ?? proposal.contentPackageHash;
    proposal.sourceBlockNumber = event.blockNumber;
    proposal.sourceLogIndex = event.logIndex;
    proposal.sourceTransactionHash = normalizeHex(event.transactionHash);
    proposal.lastEventName = "ProposalActivated";
  }

  private acceptProposalSuperseded(event: ChainEventEnvelope): void {
    const oldProposalId = normalizeBytes32(event.recordId);
    const proposal = this.requireProposal(oldProposalId, "ProposalSuperseded");
    proposal.previousStatus = proposal.status;
    proposal.status = "SUPERSEDED";
    proposal.supersededByProposalId = requireBytes32(event.payload.newProposalId, "newProposalId");
    proposal.sourceBlockNumber = event.blockNumber;
    proposal.sourceLogIndex = event.logIndex;
    proposal.sourceTransactionHash = normalizeHex(event.transactionHash);
    proposal.lastEventName = "ProposalSuperseded";
  }

  private acceptProposalAppealEvidenceRecorded(event: ChainEventEnvelope): void {
    const proposal = this.requireProposal(normalizeBytes32(event.recordId), "ProposalAppealEvidenceRecorded");
    proposal.appealContentPackageHash = requireBytes32(event.payload.appealContentPackageHash, "appealContentPackageHash");
    proposal.appealEvidenceHash = requireBytes32(event.payload.appealEvidenceHash, "appealEvidenceHash");
    this.touchProposalFromEvent(proposal, event, "ProposalAppealEvidenceRecorded");
  }

  private acceptProposalReviewAttested(event: ChainEventEnvelope): void {
    const proposal = this.requireProposal(normalizeBytes32(event.recordId), "ProposalReviewAttested");
    proposal.reviewAttestationCount = requireSafeNumber(event.payload.attestationCount, "attestationCount");
    proposal.reviewAttestationKindCount = Math.max(
      proposal.reviewAttestationKindCount ?? 0,
      proposal.reviewAttestationCount,
    );
    proposal.lastReviewAttester = requireAddress(event.payload.reviewer, "reviewer");
    proposal.lastReviewKind = requireSafeNumber(event.payload.reviewKind, "reviewKind");
    proposal.lastReviewContentPackageHash = requireBytes32(
      event.payload.reviewedContentPackageHash,
      "reviewedContentPackageHash",
    );
    proposal.lastReviewAttestationHash = requireBytes32(event.payload.attestationHash, "attestationHash");
    this.touchProposalFromEvent(proposal, event, "ProposalReviewAttested");
  }

  private acceptProposalConsensusTallyRecorded(event: ChainEventEnvelope): void {
    const proposal = this.requireProposal(normalizeBytes32(event.recordId), "ProposalConsensusTallyRecorded");
    const yesWeight = requireBigIntString(event.payload.yesWeight, "yesWeight");
    const noWeight = requireBigIntString(event.payload.noWeight, "noWeight");
    const abstainWeight = requireBigIntString(event.payload.abstainWeight, "abstainWeight");
    proposal.consensusEligibleWeight = requireBigIntString(event.payload.eligibleWeight, "eligibleWeight");
    proposal.consensusYesWeight = yesWeight;
    proposal.consensusNoWeight = noWeight;
    proposal.consensusAbstainWeight = abstainWeight;
    proposal.consensusParticipationWeight = (BigInt(yesWeight) + BigInt(noWeight) + BigInt(abstainWeight)).toString();
    proposal.consensusTallyHash = requireBytes32(event.payload.tallyHash, "tallyHash");
    proposal.consensusTallyPassed =
      typeof event.payload.tallyPassed === "boolean" ? event.payload.tallyPassed : undefined;
    this.touchProposalFromEvent(proposal, event, "ProposalConsensusTallyRecorded");
  }

  private acceptProposalConsensusVoterEvidenceRecorded(event: ChainEventEnvelope): void {
    const proposal = this.requireProposal(normalizeBytes32(event.recordId), "ProposalConsensusVoterEvidenceRecorded");
    proposal.consensusEligibleVoterRootHash = requireBytes32(
      event.payload.eligibleVoterRootHash,
      "eligibleVoterRootHash",
    );
    proposal.consensusVoteWeightRootHash = requireBytes32(event.payload.voteWeightRootHash, "voteWeightRootHash");
    proposal.consensusDelegationRootHash = requireBytes32(event.payload.delegationRootHash, "delegationRootHash");
    this.touchProposalFromEvent(proposal, event, "ProposalConsensusVoterEvidenceRecorded");
  }

  private acceptProposalActivationReadinessRecorded(event: ChainEventEnvelope): void {
    const proposal = this.requireProposal(normalizeBytes32(event.recordId), "ProposalActivationReadinessRecorded");
    proposal.activationReadinessContentPackageHash = requireBytes32(
      event.payload.contentPackageHash,
      "contentPackageHash",
    );
    proposal.activationSchemaSupportHash = requireBytes32(event.payload.schemaSupportHash, "schemaSupportHash");
    proposal.activationIndexerClientSyncHash = requireBytes32(
      event.payload.indexerClientSyncHash,
      "indexerClientSyncHash",
    );
    this.touchProposalFromEvent(proposal, event, "ProposalActivationReadinessRecorded");
  }

  private touchProposalFromEvent(
    proposal: Phase13IndexedGovernanceProposal,
    event: ChainEventEnvelope,
    eventName: GovernanceEventName,
  ): void {
    proposal.sourceBlockNumber = event.blockNumber;
    proposal.sourceLogIndex = event.logIndex;
    proposal.sourceTransactionHash = normalizeHex(event.transactionHash);
    proposal.lastEventName = eventName;
  }

  private requireProposal(proposalId: string, eventName: GovernanceEventName): Phase13IndexedGovernanceProposal {
    const proposal = this.proposals.get(proposalId);
    if (!proposal) throw new Error(`${eventName} references unknown governance proposal: ${proposalId}`);
    return proposal;
  }

  private voteCount(): number {
    return [...this.votes.values()].reduce((sum, votes) => sum + votes.length, 0);
  }
}

export function normalizeGovernanceEvent(event: GovernanceEventRecord) {
  return {
    ...event,
    mirror_only: true,
    authority_note: "Indexer mirrors governance events; blockchain registry remains canonical.",
    canonicalAuthority: false,
    activationAuthority: false,
  };
}

export function decodePhase13GovernanceRegistryLog(
  log: Phase08JsonRpcLog,
  context: Phase08JsonRpcLogDecodeContext,
): ChainEventEnvelope | undefined {
  const topic0 = log.topics[0]?.toLowerCase();
  if (topic0 === GOVERNANCE_PROPOSAL_CREATED_TOPIC0) return decodeProposalCreated(log, context);
  if (topic0 === GOVERNANCE_PROPOSAL_VOTE_CAST_TOPIC0) return decodeProposalVoteCast(log, context);
  if (topic0 === GOVERNANCE_PROPOSAL_STATUS_CHANGED_TOPIC0) return decodeBootstrapProposalStatusChanged(log, context);
  if (topic0 === PHASE13_PROPOSAL_SUBMITTED_TOPIC0) return decodePhase13ProposalSubmitted(log, context);
  if (topic0 === PHASE13_PROPOSAL_STATUS_CHANGED_TOPIC0) return decodePhase13ProposalStatusChanged(log, context);
  if (topic0 === PHASE13_PROPOSAL_TIMELOCK_SCHEDULED_TOPIC0) return decodePhase13ProposalTimelockScheduled(log, context);
  if (topic0 === PHASE13_PROPOSAL_ACTIVATED_TOPIC0) return decodePhase13ProposalActivated(log, context);
  if (topic0 === PHASE13_PROPOSAL_SUPERSEDED_TOPIC0) return decodePhase13ProposalSuperseded(log, context);
  if (topic0 === PHASE13_PROPOSAL_APPEAL_EVIDENCE_RECORDED_TOPIC0) {
    return decodePhase13ProposalAppealEvidenceRecorded(log, context);
  }
  if (topic0 === PHASE13_PROPOSAL_REVIEW_ATTESTED_TOPIC0) return decodePhase13ProposalReviewAttested(log, context);
  if (topic0 === PHASE13_PROPOSAL_CONSENSUS_TALLY_RECORDED_TOPIC0) {
    return decodePhase13ProposalConsensusTallyRecorded(log, context);
  }
  if (topic0 === PHASE13_PROPOSAL_CONSENSUS_VOTER_EVIDENCE_RECORDED_TOPIC0) {
    return decodePhase13ProposalConsensusVoterEvidenceRecorded(log, context);
  }
  if (topic0 === PHASE13_PROPOSAL_ACTIVATION_READINESS_RECORDED_TOPIC0) {
    return decodePhase13ProposalActivationReadinessRecorded(log, context);
  }
  return undefined;
}

export function isPhase13GovernanceIndexerCanonicalAuthority(): false {
  return false;
}

function decodeProposalCreated(log: Phase08JsonRpcLog, context: Phase08JsonRpcLogDecodeContext): ChainEventEnvelope {
  requireTopicCount(log, 4, "ProposalCreated");
  const proposalId = normalizeBytes32(log.topics[1]);
  const targetRecordId = normalizeBytes32(log.topics[2]);
  const proposer = normalizeAddress(`0x${strip0x(log.topics[3]).slice(24)}`);
  const manifestHash = readDataWord(log.data, 0);
  return governanceEnvelope(log, context, "ProposalCreated", proposalId, `sha256:${strip0x(manifestHash)}`, {
    eventName: "ProposalCreated",
    targetRecordId,
    manifestHash,
    proposer,
    votingStartsAt: readDataWordBigInt(log.data, 1).toString(),
    votingEndsAt: readDataWordBigInt(log.data, 2).toString(),
  });
}

function decodeProposalVoteCast(log: Phase08JsonRpcLog, context: Phase08JsonRpcLogDecodeContext): ChainEventEnvelope {
  requireTopicCount(log, 3, "ProposalVoteCast");
  const proposalId = normalizeBytes32(log.topics[1]);
  return governanceEnvelope(log, context, "ProposalVoteCast", proposalId, undefined, {
    eventName: "ProposalVoteCast",
    voter: normalizeAddress(`0x${strip0x(log.topics[2]).slice(24)}`),
    supportVote: readDataWordBigInt(log.data, 0) === 1n,
    weight: readDataWordBigInt(log.data, 1).toString(),
  });
}

function decodeBootstrapProposalStatusChanged(
  log: Phase08JsonRpcLog,
  context: Phase08JsonRpcLogDecodeContext,
): ChainEventEnvelope {
  requireTopicCount(log, 2, "ProposalStatusChanged");
  const proposalId = normalizeBytes32(log.topics[1]);
  const previousStatus = bootstrapCanonStatusName(Number(readDataWordBigInt(log.data, 0)));
  const nextStatus = bootstrapCanonStatusName(Number(readDataWordBigInt(log.data, 1)));
  return governanceEnvelope(log, context, "ProposalStatusChanged", proposalId, undefined, {
    eventName: "ProposalStatusChanged",
    previousStatus,
    nextStatus,
  });
}

function decodePhase13ProposalSubmitted(log: Phase08JsonRpcLog, context: Phase08JsonRpcLogDecodeContext): ChainEventEnvelope {
  requireTopicCount(log, 3, "ProposalSubmitted");
  const proposalId = normalizeBytes32(log.topics[1]);
  const proposer = normalizeAddress(`0x${strip0x(log.topics[2]).slice(24)}`);
  const proposalKind = phase13ProposalKindName(Number(readDataWordBigInt(log.data, 0)));
  const contentPackageHash = readDataWord(log.data, 1);
  return governanceEnvelope(log, context, "ProposalSubmitted", proposalId, `sha256:${strip0x(contentPackageHash)}`, {
    eventName: "ProposalSubmitted",
    proposer,
    proposalKind,
    contentPackageHash,
  });
}

function decodePhase13ProposalStatusChanged(log: Phase08JsonRpcLog, context: Phase08JsonRpcLogDecodeContext): ChainEventEnvelope {
  requireTopicCount(log, 2, "ProposalStatusChanged");
  const proposalId = normalizeBytes32(log.topics[1]);
  return governanceEnvelope(log, context, "ProposalStatusChanged", proposalId, undefined, {
    eventName: "ProposalStatusChanged",
    previousStatus: phase13ProposalStatusName(Number(readDataWordBigInt(log.data, 0))),
    nextStatus: phase13ProposalStatusName(Number(readDataWordBigInt(log.data, 1))),
    reasonHash: readDataWord(log.data, 2),
  });
}

function decodePhase13ProposalTimelockScheduled(
  log: Phase08JsonRpcLog,
  context: Phase08JsonRpcLogDecodeContext,
): ChainEventEnvelope {
  requireTopicCount(log, 2, "ProposalTimelockScheduled");
  const proposalId = normalizeBytes32(log.topics[1]);
  return governanceEnvelope(log, context, "ProposalTimelockScheduled", proposalId, undefined, {
    eventName: "ProposalTimelockScheduled",
    timelockEndsAt: readDataWordBigInt(log.data, 0).toString(),
  });
}

function decodePhase13ProposalActivated(log: Phase08JsonRpcLog, context: Phase08JsonRpcLogDecodeContext): ChainEventEnvelope {
  requireTopicCount(log, 2, "ProposalActivated");
  const proposalId = normalizeBytes32(log.topics[1]);
  const contentPackageHash = readDataWord(log.data, 0);
  return governanceEnvelope(log, context, "ProposalActivated", proposalId, `sha256:${strip0x(contentPackageHash)}`, {
    eventName: "ProposalActivated",
    contentPackageHash,
  });
}

function decodePhase13ProposalSuperseded(log: Phase08JsonRpcLog, context: Phase08JsonRpcLogDecodeContext): ChainEventEnvelope {
  requireTopicCount(log, 3, "ProposalSuperseded");
  const oldProposalId = normalizeBytes32(log.topics[1]);
  return governanceEnvelope(log, context, "ProposalSuperseded", oldProposalId, undefined, {
    eventName: "ProposalSuperseded",
    oldProposalId,
    newProposalId: normalizeBytes32(log.topics[2]),
  });
}

function decodePhase13ProposalAppealEvidenceRecorded(
  log: Phase08JsonRpcLog,
  context: Phase08JsonRpcLogDecodeContext,
): ChainEventEnvelope {
  requireTopicCount(log, 2, "ProposalAppealEvidenceRecorded");
  const proposalId = normalizeBytes32(log.topics[1]);
  return governanceEnvelope(log, context, "ProposalAppealEvidenceRecorded", proposalId, undefined, {
    eventName: "ProposalAppealEvidenceRecorded",
    appealContentPackageHash: readDataWord(log.data, 0),
    appealEvidenceHash: readDataWord(log.data, 1),
  });
}

function decodePhase13ProposalReviewAttested(
  log: Phase08JsonRpcLog,
  context: Phase08JsonRpcLogDecodeContext,
): ChainEventEnvelope {
  requireTopicCount(log, 4, "ProposalReviewAttested");
  const proposalId = normalizeBytes32(log.topics[1]);
  const reviewer = normalizeAddress(`0x${strip0x(log.topics[2]).slice(24)}`);
  return governanceEnvelope(log, context, "ProposalReviewAttested", proposalId, undefined, {
    eventName: "ProposalReviewAttested",
    reviewer,
    reviewKind: Number(BigInt(normalizeHex(log.topics[3]))),
    reviewedContentPackageHash: readDataWord(log.data, 0),
    attestationCount: readDataWordBigInt(log.data, 1).toString(),
    attestationHash: readDataWord(log.data, 2),
  });
}

function decodePhase13ProposalConsensusTallyRecorded(
  log: Phase08JsonRpcLog,
  context: Phase08JsonRpcLogDecodeContext,
): ChainEventEnvelope {
  requireTopicCount(log, 2, "ProposalConsensusTallyRecorded");
  const proposalId = normalizeBytes32(log.topics[1]);
  return governanceEnvelope(log, context, "ProposalConsensusTallyRecorded", proposalId, undefined, {
    eventName: "ProposalConsensusTallyRecorded",
    eligibleWeight: readDataWordBigInt(log.data, 0).toString(),
    yesWeight: readDataWordBigInt(log.data, 1).toString(),
    noWeight: readDataWordBigInt(log.data, 2).toString(),
    abstainWeight: readDataWordBigInt(log.data, 3).toString(),
    tallyHash: readDataWord(log.data, 4),
  });
}

function decodePhase13ProposalConsensusVoterEvidenceRecorded(
  log: Phase08JsonRpcLog,
  context: Phase08JsonRpcLogDecodeContext,
): ChainEventEnvelope {
  requireTopicCount(log, 2, "ProposalConsensusVoterEvidenceRecorded");
  const proposalId = normalizeBytes32(log.topics[1]);
  return governanceEnvelope(log, context, "ProposalConsensusVoterEvidenceRecorded", proposalId, undefined, {
    eventName: "ProposalConsensusVoterEvidenceRecorded",
    eligibleVoterRootHash: readDataWord(log.data, 0),
    voteWeightRootHash: readDataWord(log.data, 1),
    delegationRootHash: readDataWord(log.data, 2),
  });
}

function decodePhase13ProposalActivationReadinessRecorded(
  log: Phase08JsonRpcLog,
  context: Phase08JsonRpcLogDecodeContext,
): ChainEventEnvelope {
  requireTopicCount(log, 2, "ProposalActivationReadinessRecorded");
  const proposalId = normalizeBytes32(log.topics[1]);
  return governanceEnvelope(log, context, "ProposalActivationReadinessRecorded", proposalId, undefined, {
    eventName: "ProposalActivationReadinessRecorded",
    contentPackageHash: readDataWord(log.data, 0),
    schemaSupportHash: readDataWord(log.data, 1),
    indexerClientSyncHash: readDataWord(log.data, 2),
  });
}

function governanceEnvelope(
  log: Phase08JsonRpcLog,
  context: Phase08JsonRpcLogDecodeContext,
  eventName: GovernanceEventName,
  proposalId: string,
  manifestHash: string | undefined,
  payload: Record<string, unknown>,
): ChainEventEnvelope {
  return {
    chainId: context.chainId,
    blockNumber: quantityToNumber(log.blockNumber),
    transactionHash: normalizeHex(log.transactionHash),
    logIndex: quantityToNumber(log.logIndex),
    contractAddress: normalizeAddress(log.address),
    kind: eventName === "ProposalActivated" ? "GOVERNANCE_PROPOSAL_APPROVED" : "GOVERNANCE_PROPOSAL_REGISTERED",
    recordId: proposalId,
    manifestHash,
    status: typeof payload.nextStatus === "string" ? String(payload.nextStatus) : undefined,
    schemaVersion: "phase13.governance_event.v1",
    payload,
  };
}

function requireGovernanceEventName(value: unknown): GovernanceEventName {
  if (
    value === "ProposalCreated" ||
    value === "ProposalVoteCast" ||
    value === "ProposalStatusChanged" ||
    value === "ProposalSubmitted" ||
    value === "ProposalTimelockScheduled" ||
    value === "ProposalActivated" ||
    value === "ProposalSuperseded" ||
    value === "ProposalAppealEvidenceRecorded" ||
    value === "ProposalReviewAttested" ||
    value === "ProposalConsensusTallyRecorded" ||
    value === "ProposalConsensusVoterEvidenceRecorded" ||
    value === "ProposalActivationReadinessRecorded"
  ) {
    return value;
  }
  throw new Error(`Missing or unsupported governance eventName: ${String(value)}`);
}

function readStatus(value: unknown): Phase13IndexedGovernanceProposalStatus {
  if (typeof value !== "string") return "UNKNOWN";
  const upper = value.toUpperCase();
  if (PHASE13_INDEXED_GOVERNANCE_STATUSES.includes(upper as Phase13IndexedGovernanceProposalStatus)) {
    return upper as Phase13IndexedGovernanceProposalStatus;
  }
  return "UNKNOWN";
}

function bootstrapCanonStatusName(value: number): Phase13IndexedGovernanceProposalStatus {
  return ([
    "UNKNOWN",
    "DRAFT",
    "PROPOSED",
    "VALIDATED",
    "REVIEW",
    "APPROVED",
    "TIMELOCKED",
    "ACTIVE",
    "PAUSED",
    "DEPRECATED",
    "SUPERSEDED",
    "REJECTED",
  ] satisfies Phase13IndexedGovernanceProposalStatus[])[value] ?? "UNKNOWN";
}

function phase13ProposalStatusName(value: number): Phase13IndexedGovernanceProposalStatus {
  return ([
    "DRAFT",
    "SUBMITTED",
    "VALIDATED",
    "REVIEW",
    "VOTING",
    "APPROVED",
    "REJECTED",
    "APPEALED",
    "TIMELOCKED",
    "ACTIVE",
    "PAUSED",
    "DEPRECATED",
    "SUPERSEDED",
    "MIGRATED",
  ] satisfies Phase13IndexedGovernanceProposalStatus[])[value] ?? "UNKNOWN";
}

function phase13ProposalKindName(value: number): string {
  return [
    "REGION_EXPANSION",
    "DUNGEON_EXPANSION",
    "ITEM_SET",
    "QUESTLINE",
    "FACTION_LORE",
    "LAW_RULESET",
    "COMBAT_RULESET",
    "RPG_RULESET",
    "SPECIES_OR_CLASS",
    "VEHICLE_MOUNT_SHIP_SET",
    "LAND_CLAIM_EVENT",
    "SHOP_VENDOR_ECONOMY",
    "GUI_CONTENT_PACK",
    "BALANCE_PATCH",
    "EMERGENCY_PAUSE",
    "DEPRECATION_OR_SUPERSESSION",
  ][value] ?? "UNKNOWN";
}

function requireTopicCount(log: Phase08JsonRpcLog, count: number, eventName: string): void {
  if (log.topics.length < count) throw new Error(`${eventName} log is missing indexed topics`);
}

function readDataWord(data: string, wordIndex: number): string {
  const hex = strip0x(normalizeHex(data));
  const start = wordIndex * 64;
  const word = hex.slice(start, start + 64);
  if (word.length !== 64) throw new Error("ABI data is missing an expected word");
  return `0x${word}`;
}

function readDataWordBigInt(data: string, wordIndex: number): bigint {
  return BigInt(readDataWord(data, wordIndex));
}

function requireAddress(value: unknown, field: string): string {
  if (typeof value !== "string") throw new Error(`Missing governance payload field: ${field}`);
  return normalizeAddress(value);
}

function readOptionalAddress(value: unknown): string | undefined {
  return typeof value === "string" ? normalizeAddress(value) : undefined;
}

function requireBytes32(value: unknown, field: string): string {
  if (typeof value !== "string") throw new Error(`Missing governance payload field: ${field}`);
  return normalizeBytes32(value);
}

function readOptionalBytes32(value: unknown): string | undefined {
  return typeof value === "string" ? normalizeBytes32(value) : undefined;
}

function requireBigIntString(value: unknown, field: string): string {
  if (typeof value !== "string" && typeof value !== "number" && typeof value !== "bigint") {
    throw new Error(`Missing governance payload field: ${field}`);
  }
  return BigInt(value).toString();
}

function requireSafeNumber(value: unknown, field: string): number {
  const numberValue = typeof value === "string" || typeof value === "bigint" ? Number(value) : value;
  if (!Number.isSafeInteger(numberValue) || Number(numberValue) < 0) {
    throw new Error(`Invalid governance numeric payload field: ${field}`);
  }
  return Number(numberValue);
}

function readOptionalSafeNumber(value: unknown): number | undefined {
  if (value === undefined || value === null || value === "") return undefined;
  return requireSafeNumber(value, "optionalNumber");
}

function requireBoolean(value: unknown, field: string): boolean {
  if (typeof value !== "boolean") throw new Error(`Missing governance boolean payload field: ${field}`);
  return value;
}

function quantityToNumber(value: string): number {
  const parsed = Number(BigInt(normalizeHex(value)));
  if (!Number.isSafeInteger(parsed)) throw new Error("RPC quantity exceeds safe integer range");
  return parsed;
}

function normalizeAddress(value: string): string {
  const normalized = normalizeHex(value).toLowerCase();
  if (!/^0x[0-9a-f]{40}$/.test(normalized)) throw new Error(`Invalid address: ${value}`);
  return normalized;
}

function normalizeBytes32(value: string): string {
  const normalized = normalizeHex(value).toLowerCase();
  if (!/^0x[0-9a-f]{64}$/.test(normalized)) throw new Error(`Invalid bytes32: ${value}`);
  return normalized;
}

function normalizeHex(value: string): string {
  if (typeof value !== "string" || !value.startsWith("0x") || !/^[0-9a-fA-F]*$/.test(value.slice(2))) {
    throw new Error(`Invalid hex value: ${value}`);
  }
  return value.length % 2 === 0 ? value : `0x0${value.slice(2)}`;
}

function strip0x(value: string): string {
  return value.startsWith("0x") ? value.slice(2) : value;
}
