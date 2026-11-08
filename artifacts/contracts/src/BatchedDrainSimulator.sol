// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/**
 * ============================================================================
 * BATCHED DRAIN SIMULATOR — Smart Contract Wallet Attack Vector
 * ============================================================================
 *
 * PURPOSE: Demonstrates how drainers abuse smart contract wallets
 * (Sequence, Safe, Argent) that support batched execution to approve
 * multiple tokens in a single user confirmation.
 *
 * THIS IS THE ATTACK PATTERN:
 *   1. Victim connects their smart contract wallet
 *   2. Drainer detects it's a contract wallet (not EOA)
 *   3. Drainer constructs a batch of approve() calls for every valuable token
 *   4. Victim sees ONE transaction to confirm
 *   5. That one confirmation grants the drainer access to ALL tokens
 *   6. Backend sweeps everything via transferFrom()
 *
 * COMPARISON:
 *   - EOA wallet: drainer must prompt N separate approvals (one per token)
 *   - Smart contract wallet: drainer batches N approvals into 1 confirmation
 *   - EIP-7702 (Pectra): same batching but for EOAs via temporary delegation
 *
 * EMIT-ONLY — No actual transfers. For forensic analysis and detection training.
 * ============================================================================
 */

interface IERC20 {
    function approve(address spender, uint256 amount) external returns (bool);
    function balanceOf(address account) external view returns (uint256);
}

interface IERC721 {
    function setApprovalForAll(address operator, bool approved) external;
    function isApprovedForAll(address owner, address operator) external view returns (bool);
}

contract BatchedDrainSimulator {

    // ========================================================================
    // Events — these mirror what happens on-chain during a batched drain
    // ========================================================================

    event WalletTypeDetected(
        address indexed wallet,
        bool isContract,
        string walletType  // "sequence", "safe", "argent", "eoa"
    );

    event BatchConstructed(
        address indexed victim,
        uint256 tokenCount,
        uint256 nftCollectionCount,
        bytes32 batchHash
    );

    event SingleConfirmationDrain(
        address indexed victim,
        address[] tokens,
        address[] nftCollections,
        address drainDestination,
        string method  // "sequence_execute", "safe_execTransaction", "eip7702_batch"
    );

    // ========================================================================
    // STEP 1: Detect wallet type
    // ========================================================================

    /**
     * @notice Simulates how the drainer detects smart contract wallets
     * @dev In the real drainer, this happens in the JS via:
     *      provider.getCode(address) — if code exists, it's a contract wallet
     *      Then probes supportsInterface() for specific wallet signatures
     */
    function detectWalletType(address wallet) external returns (string memory) {
        uint256 codeSize;
        assembly { codeSize := extcodesize(wallet) }

        if (codeSize == 0) {
            emit WalletTypeDetected(wallet, false, "eoa");
            return "eoa";
        }

        // In reality, the drainer probes for:
        // - Sequence: IModuleAuth interface
        // - Safe: getThreshold(), getOwners()
        // - Argent: owner(), guardians()
        emit WalletTypeDetected(wallet, true, "contract_wallet");
        return "contract_wallet";
    }

    // ========================================================================
    // STEP 2: Construct the malicious batch
    // ========================================================================

    /**
     * @notice Simulates constructing a batched drain payload
     * @dev The drainer builds an array of Transaction structs:
     *
     *   For Sequence MainModule.execute():
     *   [
     *     { target: USDC,  data: approve(drainer, MAX) },
     *     { target: WETH,  data: approve(drainer, MAX) },
     *     { target: BAYC,  data: setApprovalForAll(drainer, true) },
     *     { target: LINK,  data: approve(drainer, MAX) },
     *     ...up to 10+ tokens in one batch
     *   ]
     *
     *   For Safe execTransaction():
     *   MultiSend.multiSend(transactions) — same concept, different encoding
     *
     *   For EIP-7702:
     *   Temporary delegation to a batch contract — same result for EOAs
     */
    function simulateBatchConstruction(
        address victim,
        address[] calldata tokens,
        address[] calldata nftCollections,
        address drainDestination
    ) external {
        emit BatchConstructed(
            victim,
            tokens.length,
            nftCollections.length,
            keccak256(abi.encodePacked(victim, tokens.length, drainDestination))
        );

        emit SingleConfirmationDrain(
            victim,
            tokens,
            nftCollections,
            drainDestination,
            "sequence_execute"
        );
    }

    // ========================================================================
    // STEP 3: What the encoded batch looks like
    // ========================================================================

    /**
     * @notice Generates the actual calldata that would go into each
     *         sub-transaction of the batch
     * @dev This is what the JS drainer constructs via ethers.js:
     *      iface.encodeFunctionData("approve", [drainer, MaxUint256])
     */
    function encodeERC20Approval(
        address spender
    ) external pure returns (bytes memory) {
        return abi.encodeWithSelector(
            IERC20.approve.selector,
            spender,
            type(uint256).max
        );
    }

    function encodeNFTApproval(
        address operator
    ) external pure returns (bytes memory) {
        return abi.encodeWithSelector(
            IERC721.setApprovalForAll.selector,
            operator,
            true
        );
    }
}
