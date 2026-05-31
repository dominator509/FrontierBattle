// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// @notice Shared Phase 07 canonical-universe types.
library CanonicalTypes {
    enum CanonStatus {
        None,
        Draft,
        Proposed,
        Validated,
        UnderReview,
        Approved,
        Timelocked,
        Active,
        Paused,
        Deprecated,
        Superseded,
        Rejected
    }

    enum ContentKind {
        Unknown,
        UniverseRoot,
        Sector,
        World,
        Region,
        Zone,
        LandParcel,
        Structure,
        Locker,
        Shop,
        Vehicle,
        Mount,
        Ship,
        SpeciesDefinition,
        ClassDefinition,
        CharacterArchetype,
        EntityArchetype,
        ItemDefinition,
        SkillDefinition,
        QuestDefinition,
        LootTable,
        LawRuleset,
        BountyRuleset,
        PvPRuleset,
        HardcoreRuleset,
        ArenaRuleset,
        GuiManifest,
        ExpansionPack,
        RulesetVersion,
        SchemaVersion,
        GovernanceConfig
    }

    enum TitleKind {
        Unknown,
        Character,
        LandDeed,
        HomeBase,
        VehicleTitle,
        MountTitle,
        ShipTitle,
        ShopLicense,
        LockerVault,
        RelicTitle
    }

    enum SettlementKind {
        Unknown,
        PvEResult,
        PvPResult,
        LootTransfer,
        BountyClaim,
        HardcoreDeath,
        TitleTransfer,
        EconomyReward,
        CanonActivation
    }

    struct CanonRecord {
        bytes32 recordId;
        ContentKind kind;
        bytes32 parentId;
        bytes32 manifestHash;
        string contentUri;
        uint64 schemaVersion;
        uint64 rulesetVersion;
        CanonStatus status;
        bytes32 supersedes;
        address creator;
        uint64 createdAt;
        uint64 activatedAt;
    }

    struct TitleRecord {
        bytes32 titleId;
        TitleKind kind;
        bytes32 definitionId;
        bytes32 locationId;
        address owner;
        bytes32 manifestHash;
        bool transferable;
        bool atRisk;
        bool active;
        uint64 createdAt;
        uint64 updatedAt;
    }

    struct BalanceDelta {
        address account;
        bytes32 assetId;
        int256 amount;
        bytes32 reasonHash;
    }

    struct SettlementRecord {
        bytes32 settlementId;
        SettlementKind kind;
        bytes32 sessionId;
        bytes32 rulesetHash;
        bytes32 preStateHash;
        bytes32 commandLogHash;
        bytes32 replayHash;
        bytes32 resultHash;
        bytes32 rewardRoot;
        bytes32 finalBalanceRoot;
        bytes32 validatorEvidenceHash;
        address validator;
        string evidenceUri;
        uint64 recordedAt;
        uint256 participantCount;
        uint256 balanceDeltaCount;
    }

    struct ProposalRecord {
        bytes32 proposalId;
        bytes32 targetRecordId;
        bytes32 manifestHash;
        address proposer;
        uint64 createdAt;
        uint64 votingStartsAt;
        uint64 votingEndsAt;
        uint256 yesVotes;
        uint256 noVotes;
        CanonStatus status;
    }
}
