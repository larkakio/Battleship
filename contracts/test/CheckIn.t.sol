// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Test} from "forge-std/Test.sol";
import {CheckIn} from "../src/CheckIn.sol";

contract CheckInTest is Test {
    CheckIn public checkIn;
    address public user = makeAddr("user");

    function setUp() public {
        checkIn = new CheckIn();
    }

    function test_CheckIn_Success() public {
        vm.prank(user);
        checkIn.checkIn();

        uint256 today = (block.timestamp / 1 days) + 1;
        assertEq(checkIn.lastCheckInDay(user), today);
        assertEq(checkIn.streak(user), 1);
    }

    function test_CheckIn_RevertSameDay() public {
        vm.startPrank(user);
        checkIn.checkIn();
        vm.expectRevert(CheckIn.AlreadyCheckedInToday.selector);
        checkIn.checkIn();
        vm.stopPrank();
    }

    function test_CheckIn_StreakConsecutive() public {
        vm.startPrank(user);
        checkIn.checkIn();

        vm.warp(block.timestamp + 1 days);
        checkIn.checkIn();
        assertEq(checkIn.streak(user), 2);

        vm.warp(block.timestamp + 1 days);
        checkIn.checkIn();
        assertEq(checkIn.streak(user), 3);
        vm.stopPrank();
    }

    function test_CheckIn_StreakResetsAfterGap() public {
        vm.startPrank(user);
        checkIn.checkIn();

        vm.warp(block.timestamp + 2 days);
        checkIn.checkIn();
        assertEq(checkIn.streak(user), 1);
        vm.stopPrank();
    }

    function test_CheckIn_RevertWithValue() public {
        hoax(user, 1 ether);
        vm.expectRevert(CheckIn.NoValueAllowed.selector);
        checkIn.checkIn{value: 1 wei}();
    }
}
