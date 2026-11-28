// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {Script, console} from "forge-std/Script.sol";
import {StockQuestPortfolioRegistry} from "../StockQuestPortfolioRegistry.sol";

contract DeployRegistryScript is Script {
    function run() external returns (StockQuestPortfolioRegistry registry) {
        uint256 deployerPrivateKey = vm.envUint("DEPLOYER_PRIVATE_KEY");
        vm.startBroadcast(deployerPrivateKey);

        registry = new StockQuestPortfolioRegistry();
        console.log("Deployed StockQuestPortfolioRegistry at:", address(registry));

        vm.stopBroadcast();
    }
}
