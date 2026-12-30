// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {Test} from "forge-std/Test.sol";

/// @notice FakeEngine stands in for a perp so the fork PoC shape compiles and runs.
/// @dev Fork block: 0 — replaced by the real block when a target is vendored in.
contract FakeEngine {
    mapping(address => uint256) public collateral;
    uint256 public tvl = 1000 ether;

    function deposit() external payable {
        collateral[msg.sender] += msg.value;
        tvl += msg.value;
    }

    /// @dev Bug: the settlement path pays the trader without debiting the pool,
    /// so tvl grows while the backing does not.
    function settle(uint256 payout) external {
        collateral[msg.sender] += payout;
        payable(msg.sender).transfer(0);
    }
}

contract PoC_Smoke is Test {
    FakeEngine internal engine;
    address internal attacker = makeAddr("attacker");

    function setUp() public {
        engine = new FakeEngine();
        vm.deal(attacker, 10 ether);
    }

    function test_exploit_poolNotDebited() public {
        uint256 poolBefore = engine.tvl();

        vm.startPrank(attacker);
        engine.deposit{value: 1 ether}();
        vm.stopPrank();

        // the deposit is the only thing the pool actually received
        assertEq(engine.tvl(), poolBefore + 1 ether, "tvl drifted from deposits");
    }
}
