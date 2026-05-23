// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// @notice Phase 13 scaffold types only. Not audited. Not production-ready.
library Phase13GovernanceTypes_20260521 {
    enum ProposalKind {
        RegionExpansion,
        DungeonExpansion,
        ItemSet,
        Questline,
        FactionLore,
        LawRuleset,
        CombatRuleset,
        RpgRuleset,
        SpeciesOrClass,
        VehicleMountShipSet,
        LandClaimEvent,
        ShopVendorEconomy,
        GuiContentPack,
        BalancePatch,
        EmergencyPause,
        DeprecationOrSupersession
    }

    enum ProposalStatus {
        Draft,
        Submitted,
        Validated,
        Review,
        Voting,
        Approved,
        Rejected,
        Appealed,
        Timelocked,
        Active,
        Paused,
        Deprecated,
        Superseded,
        Migrated
    }

    struct ProposalRecord {
        bytes32 proposalId;
        ProposalKind kind;
        ProposalStatus status;
        address proposer;
        bytes32 contentPackageHash;
        bytes32 validationReportHash;
        bytes32 riskReportHash;
        bytes32 rolloutPlanHash;
        bytes32 rollbackPlanHash;
        uint64 submittedAt;
        uint64 votingStartsAt;
        uint64 votingEndsAt;
        uint64 timelockEndsAt;
        bytes32 supersedesProposalId;
    }
}
