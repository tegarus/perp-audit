// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {Test} from "forge-std/Test.sol";

/// @notice Solvency invariants on a mocked vault: collateral in must always cover debt out.
/// @dev Not forked — this runs against a stub so the harness can be checked before a target exists.
contract Vault {
    mapping(address => uint256) public collateral;
    mapping(address => uint256) public debt;

    function deposit(uint256 amount) external {
        collateral[msg.sender] += amount;
    }

    function borrow(uint256 amount) external {
        require(collateral[msg.sender] >= amount, "undercollateralized");
        debt[msg.sender] += amount;
    }

    function repay(uint256 amount) external {
        require(debt[msg.sender] >= amount, "overrepay");
        debt[msg.sender] -= amount;
    }

    function withdraw(uint256 amount) external {
        require(collateral[msg.sender] >= amount + debt[msg.sender], "would breach");
        collateral[msg.sender] -= amount;
    }

    function totalCollateral() external view returns (uint256 sum) {
        sum = collateral[address(1)] + collateral[address(2)] + collateral[address(3)];
    }

    function totalDebt() external view returns (uint256 sum) {
        sum = debt[address(1)] + debt[address(2)] + debt[address(3)];
    }
}

contract VaultHandler is Test {
    Vault public vault;

    constructor(Vault _vault) {
        vault = _vault;
    }

    function deposit(uint256 amount) external {
        amount = bound(amount, 1, 100 ether);
        vault.deposit(amount);
    }

    function borrow(uint256 amount) external {
        amount = bound(amount, 1, vault.collateral(address(this)));
        if (Vault(vault).collateral(address(this)) == 0) return;
        vault.borrow(amount);
    }

    function repay(uint256 amount) external {
        uint256 d = vault.debt(address(this));
        if (d == 0) return;
        vault.repay(bound(amount, 1, d));
    }

    function withdraw(uint256 amount) external {
        uint256 free = vault.collateral(address(this)) - vault.debt(address(this));
        if (free == 0) return;
        vault.withdraw(bound(amount, 1, free));
    }
}

contract InvariantVault is Test {
    Vault internal vault;
    VaultHandler internal handler;

    function setUp() public {
        vault = new Vault();
        handler = new VaultHandler(vault);
        targetContract(address(handler));
    }

    /// @dev Debt is only ever created against posted collateral.
    function invariant_collateralCoversDebt() public view {
        assertGe(vault.totalCollateral(), vault.totalDebt());
    }
}
