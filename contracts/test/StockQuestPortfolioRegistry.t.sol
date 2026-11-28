// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {Test} from "forge-std/Test.sol";
import {StockQuestPortfolioRegistry} from "../StockQuestPortfolioRegistry.sol";

contract StockQuestPortfolioRegistryTest is Test {
    StockQuestPortfolioRegistry public registry;

    address public alice = address(0x1111);
    address public bob = address(0x2222);

    bytes32 public hashV1 = keccak256("canonical-portfolio-v1");
    bytes32 public hashV2 = keccak256("canonical-portfolio-v2");

    event PortfolioRegistered(
        address indexed owner,
        string indexed portfolioIdKey,
        string portfolioId,
        bytes32 configHash,
        uint256 version,
        uint256 timestamp
    );

    event PortfolioUpdated(
        address indexed owner,
        string indexed portfolioIdKey,
        string portfolioId,
        bytes32 previousHash,
        bytes32 newHash,
        uint256 version,
        uint256 timestamp
    );

    function setUp() public {
        registry = new StockQuestPortfolioRegistry();
    }

    function test_RegisterPortfolio() public {
        vm.prank(alice);
        registry.registerPortfolio("portfolio-alpha", hashV1);

        StockQuestPortfolioRegistry.PortfolioRecord memory record = registry.getPortfolio(alice, "portfolio-alpha");
        assertEq(record.portfolioId, "portfolio-alpha");
        assertEq(record.owner, alice);
        assertEq(record.configHash, hashV1);
        assertEq(record.version, 1);
        assertTrue(record.active);
        assertGt(record.createdAt, 0);
        assertEq(record.createdAt, record.updatedAt);

        assertTrue(registry.hasPortfolio(alice, "portfolio-alpha"));
        assertEq(registry.getUserPortfolioCount(alice), 1);
        assertEq(registry.totalRegistrations(), 1);
    }

    function test_UpdatePortfolio() public {
        vm.prank(alice);
        registry.registerPortfolio("portfolio-alpha", hashV1);

        vm.warp(block.timestamp + 100);

        vm.prank(alice);
        registry.updatePortfolio("portfolio-alpha", hashV2);

        StockQuestPortfolioRegistry.PortfolioRecord memory record = registry.getPortfolio(alice, "portfolio-alpha");
        assertEq(record.configHash, hashV2);
        assertEq(record.version, 2);
        assertGt(record.updatedAt, record.createdAt);
    }

    function test_RevertWhen_EmptyPortfolioId() public {
        vm.prank(alice);
        vm.expectRevert(StockQuestPortfolioRegistry.EmptyPortfolioId.selector);
        registry.registerPortfolio("", hashV1);
    }

    function test_RevertWhen_EmptyConfigHash() public {
        vm.prank(alice);
        vm.expectRevert(StockQuestPortfolioRegistry.EmptyConfigHash.selector);
        registry.registerPortfolio("portfolio-alpha", bytes32(0));
    }

    function test_RevertWhen_AlreadyExists() public {
        vm.prank(alice);
        registry.registerPortfolio("portfolio-alpha", hashV1);

        vm.prank(alice);
        vm.expectRevert(
            abi.encodeWithSelector(
                StockQuestPortfolioRegistry.PortfolioAlreadyExists.selector,
                alice,
                "portfolio-alpha"
            )
        );
        registry.registerPortfolio("portfolio-alpha", hashV2);
    }

    function test_RevertWhen_UpdateNonExistent() public {
        vm.prank(alice);
        vm.expectRevert(
            abi.encodeWithSelector(
                StockQuestPortfolioRegistry.PortfolioNotFound.selector,
                alice,
                "portfolio-ghost"
            )
        );
        registry.updatePortfolio("portfolio-ghost", hashV2);
    }

    function test_RevertWhen_UpdateWithSameHash() public {
        vm.prank(alice);
        registry.registerPortfolio("portfolio-alpha", hashV1);

        vm.prank(alice);
        vm.expectRevert(StockQuestPortfolioRegistry.IdenticalConfigHash.selector);
        registry.updatePortfolio("portfolio-alpha", hashV1);
    }

    function test_UserIsolation() public {
        vm.prank(alice);
        registry.registerPortfolio("growth-strat", hashV1);

        vm.prank(bob);
        registry.registerPortfolio("growth-strat", hashV2);

        // Same portfolioId for different owners is completely independent
        StockQuestPortfolioRegistry.PortfolioRecord memory aliceRecord = registry.getPortfolio(alice, "growth-strat");
        StockQuestPortfolioRegistry.PortfolioRecord memory bobRecord = registry.getPortfolio(bob, "growth-strat");

        assertEq(aliceRecord.owner, alice);
        assertEq(aliceRecord.configHash, hashV1);
        assertEq(bobRecord.owner, bob);
        assertEq(bobRecord.configHash, hashV2);
    }

    function test_DeactivatePortfolio() public {
        vm.prank(alice);
        registry.registerPortfolio("test-strat", hashV1);

        vm.prank(alice);
        registry.deactivatePortfolio("test-strat");

        StockQuestPortfolioRegistry.PortfolioRecord memory record = registry.getPortfolio(alice, "test-strat");
        assertFalse(record.active);
    }
}
