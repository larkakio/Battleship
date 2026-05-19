// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Script, console} from "forge-std/Script.sol";
import {CheckIn} from "../src/CheckIn.sol";

contract Deploy is Script {
    function run() external returns (address) {
        vm.startBroadcast();
        CheckIn checkIn = new CheckIn();
        vm.stopBroadcast();
        console.log("CheckIn deployed at:", address(checkIn));
        return address(checkIn);
    }
}
