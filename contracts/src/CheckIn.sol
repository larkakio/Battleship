// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// @title Daily check-in for Cyber Battleship on Base (gas only, no ETH fee)
contract CheckIn {
    mapping(address => uint256) public lastCheckInDay;
    mapping(address => uint256) public streak;

    event CheckedIn(address indexed user, uint256 day, uint256 streak);

    error AlreadyCheckedInToday();
    error NoValueAllowed();

    function checkIn() external payable {
        if (msg.value != 0) revert NoValueAllowed();

        // +1 so day index is never 0 (avoids collision with unset storage)
        uint256 today = (block.timestamp / 1 days) + 1;
        uint256 previous = lastCheckInDay[msg.sender];
        if (previous == today) revert AlreadyCheckedInToday();

        uint256 newStreak;
        if (previous != 0 && previous == today - 1) {
            newStreak = streak[msg.sender] + 1;
        } else {
            newStreak = 1;
        }

        lastCheckInDay[msg.sender] = today;
        streak[msg.sender] = newStreak;

        emit CheckedIn(msg.sender, today, newStreak);
    }
}
