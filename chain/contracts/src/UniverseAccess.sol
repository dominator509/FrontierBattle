// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// @notice Minimal bootstrap access control for Phase 07 scaffold.
/// @dev Production should replace or harden this with audited Governor/Timelock/AccessControl patterns.
contract UniverseAccess {
    address public governance;
    address public guardian;
    bool public paused;

    event GovernanceTransferred(address indexed previousGovernance, address indexed newGovernance);
    event GuardianUpdated(address indexed previousGuardian, address indexed newGuardian);
    event PauseStatusChanged(bool paused, address indexed changedBy);

    error NotGovernance();
    error NotGuardianOrGovernance();
    error ZeroAddress();
    error Paused();

    modifier onlyGovernance() {
        if (msg.sender != governance) revert NotGovernance();
        _;
    }

    modifier onlyGuardianOrGovernance() {
        if (msg.sender != governance && msg.sender != guardian) revert NotGuardianOrGovernance();
        _;
    }

    modifier whenNotPaused() {
        if (paused) revert Paused();
        _;
    }

    constructor(address initialGovernance, address initialGuardian) {
        if (initialGovernance == address(0)) revert ZeroAddress();
        governance = initialGovernance;
        guardian = initialGuardian == address(0) ? initialGovernance : initialGuardian;
        emit GovernanceTransferred(address(0), governance);
        emit GuardianUpdated(address(0), guardian);
    }

    function transferGovernance(address newGovernance) external onlyGovernance {
        if (newGovernance == address(0)) revert ZeroAddress();
        address previous = governance;
        governance = newGovernance;
        emit GovernanceTransferred(previous, newGovernance);
    }

    function setGuardian(address newGuardian) external onlyGovernance {
        if (newGuardian == address(0)) revert ZeroAddress();
        address previous = guardian;
        guardian = newGuardian;
        emit GuardianUpdated(previous, newGuardian);
    }

    function setPaused(bool nextPaused) external onlyGuardianOrGovernance {
        paused = nextPaused;
        emit PauseStatusChanged(nextPaused, msg.sender);
    }
}
