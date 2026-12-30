// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {Test} from "forge-std/Test.sol";

/// @notice <one line: what the bug is>
/// @dev Fork block: <block number> — record it, the PoC must be reproducible
contract PoC_<BugClass> is Test {
    // Target contracts, actors, and token handles go here.
    address internal attacker = makeAddr("attacker");
    address internal victim = makeAddr("victim");

    function setUp() public {
        vm.createSelectFork(vm.envString("RPC_URL"), /* block */ 0);

        // Setup: seed the attacker, approve, enter the position.
        vm.deal(attacker, 100 ether);
        // deal(address(collateral), attacker, 100e18);
        // vm.startPrank(attacker);
        // collateral.approve(address(perp), type(uint256).max);
        // perp.deposit(...);
        // vm.stopPrank();
    }

    function test_exploit_<shortName>() public {
        uint256 poolBefore = pool.balanceOf(address(pool));
        uint256 attackerBefore = attackerProfit();

        // --- attack steps ---

        vm.warp(block.timestamp + 1 days);

        uint256 poolAfter = pool.balanceOf(address(pool));
        uint256 attackerAfter = attackerProfit();

        assertLt(poolAfter, poolBefore, "pool balance did not drop");
        assertGt(attackerAfter, attackerBefore, "attacker did not profit");
    }

    /// @dev Realized + unrealized, in the pool's accounting unit.
    function attackerProfit() internal view returns (uint256) {
        return 0; // replace
    }
}
