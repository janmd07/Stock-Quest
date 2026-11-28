// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title StockQuestPortfolioRegistry
 * @notice Onchain integrity registry for simulated investment portfolios in StockQuest.
 * @dev Stores deterministic cryptographic commitments (Keccak-256 hashes) of player
 *      portfolio allocations on Base Sepolia and Arc Testnet.
 * 
 * IMPORTANT: This contract does NOT hold, transfer, custody, or trade financial assets.
 * It serves exclusively as a decentralized immutable ledger verifying the integrity
 * and timestamp of virtual simulation strategies.
 */
contract StockQuestPortfolioRegistry {
    // -------------------------------------------------------------------------
    // Structs & Types
    // -------------------------------------------------------------------------

    struct PortfolioRecord {
        string portfolioId;
        address owner;
        bytes32 configHash;
        uint256 version;
        uint256 createdAt;
        uint256 updatedAt;
        bool active;
    }

    // -------------------------------------------------------------------------
    // State Variables
    // -------------------------------------------------------------------------

    /// @dev owner => (portfolioId => PortfolioRecord)
    mapping(address => mapping(string => PortfolioRecord)) private _portfolios;

    /// @dev owner => array of registered portfolio IDs
    mapping(address => string[]) private _userPortfolioIds;

    /// @dev Total registered portfolios across all owners
    uint256 public totalRegistrations;

    // -------------------------------------------------------------------------
    // Events
    // -------------------------------------------------------------------------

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

    event PortfolioDeactivated(
        address indexed owner,
        string indexed portfolioIdKey,
        string portfolioId,
        uint256 timestamp
    );

    // -------------------------------------------------------------------------
    // Custom Errors
    // -------------------------------------------------------------------------

    error EmptyPortfolioId();
    error PortfolioIdTooLong();
    error EmptyConfigHash();
    error PortfolioAlreadyExists(address owner, string portfolioId);
    error PortfolioNotFound(address owner, string portfolioId);
    error Unauthorized(address caller, address expectedOwner);
    error IdenticalConfigHash();

    // -------------------------------------------------------------------------
    // External Write Functions
    // -------------------------------------------------------------------------

    /**
     * @notice Registers a new portfolio record with its canonical deterministic hash.
     * @param portfolioId Unique user-scoped portfolio identifier (max 64 characters)
     * @param configHash Keccak-256 hash of the canonical portfolio configuration JSON
     */
    function registerPortfolio(string calldata portfolioId, bytes32 configHash) external {
        bytes memory idBytes = bytes(portfolioId);
        if (idBytes.length == 0) revert EmptyPortfolioId();
        if (idBytes.length > 64) revert PortfolioIdTooLong();
        if (configHash == bytes32(0)) revert EmptyConfigHash();

        PortfolioRecord storage existing = _portfolios[msg.sender][portfolioId];
        if (existing.createdAt != 0) {
            revert PortfolioAlreadyExists(msg.sender, portfolioId);
        }

        uint256 currentTime = block.timestamp;

        _portfolios[msg.sender][portfolioId] = PortfolioRecord({
            portfolioId: portfolioId,
            owner: msg.sender,
            configHash: configHash,
            version: 1,
            createdAt: currentTime,
            updatedAt: currentTime,
            active: true
        });

        _userPortfolioIds[msg.sender].push(portfolioId);
        totalRegistrations += 1;

        emit PortfolioRegistered(
            msg.sender,
            portfolioId,
            portfolioId,
            configHash,
            1,
            currentTime
        );
    }

    /**
     * @notice Updates an existing portfolio record with a new canonical configuration hash.
     * @param portfolioId Unique user-scoped portfolio identifier
     * @param newConfigHash New Keccak-256 hash of the updated canonical portfolio JSON
     */
    function updatePortfolio(string calldata portfolioId, bytes32 newConfigHash) external {
        bytes memory idBytes = bytes(portfolioId);
        if (idBytes.length == 0) revert EmptyPortfolioId();
        if (newConfigHash == bytes32(0)) revert EmptyConfigHash();

        PortfolioRecord storage record = _portfolios[msg.sender][portfolioId];
        if (record.createdAt == 0) {
            revert PortfolioNotFound(msg.sender, portfolioId);
        }
        if (record.owner != msg.sender) {
            revert Unauthorized(msg.sender, record.owner);
        }
        if (record.configHash == newConfigHash) {
            revert IdenticalConfigHash();
        }

        bytes32 previousHash = record.configHash;
        uint256 newVersion = record.version + 1;
        uint256 currentTime = block.timestamp;

        record.configHash = newConfigHash;
        record.version = newVersion;
        record.updatedAt = currentTime;
        record.active = true;

        emit PortfolioUpdated(
            msg.sender,
            portfolioId,
            portfolioId,
            previousHash,
            newConfigHash,
            newVersion,
            currentTime
        );
    }

    /**
     * @notice Marks an existing portfolio as deactivated without deleting audit history.
     * @param portfolioId Unique user-scoped portfolio identifier
     */
    function deactivatePortfolio(string calldata portfolioId) external {
        PortfolioRecord storage record = _portfolios[msg.sender][portfolioId];
        if (record.createdAt == 0) {
            revert PortfolioNotFound(msg.sender, portfolioId);
        }
        if (record.owner != msg.sender) {
            revert Unauthorized(msg.sender, record.owner);
        }

        record.active = false;
        record.updatedAt = block.timestamp;

        emit PortfolioDeactivated(msg.sender, portfolioId, portfolioId, block.timestamp);
    }

    // -------------------------------------------------------------------------
    // External View Functions
    // -------------------------------------------------------------------------

    /**
     * @notice Retrieves the full record of a portfolio by owner address and portfolio ID.
     */
    function getPortfolio(
        address owner,
        string calldata portfolioId
    ) external view returns (PortfolioRecord memory) {
        PortfolioRecord memory record = _portfolios[owner][portfolioId];
        if (record.createdAt == 0) {
            revert PortfolioNotFound(owner, portfolioId);
        }
        return record;
    }

    /**
     * @notice Checks whether a portfolio record exists for a given owner.
     */
    function hasPortfolio(
        address owner,
        string calldata portfolioId
    ) external view returns (bool) {
        return _portfolios[owner][portfolioId].createdAt != 0;
    }

    /**
     * @notice Returns the list of all portfolio IDs registered by a specific owner.
     */
    function getUserPortfolioIds(
        address owner
    ) external view returns (string[] memory) {
        return _userPortfolioIds[owner];
    }

    /**
     * @notice Returns the number of portfolios registered by a specific owner.
     */
    function getUserPortfolioCount(
        address owner
    ) external view returns (uint256) {
        return _userPortfolioIds[owner].length;
    }
}
