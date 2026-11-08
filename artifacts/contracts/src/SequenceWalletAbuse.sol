// SPDX-License-Identifier: MIT
pragma solidity ^0.7.6;
pragma abicoder v2;

/**
 * ============================================================================
 * SEQUENCE WALLET ABUSE — Research Reconstruction
 * ============================================================================
 *
 * SOURCE: Addresses extracted from DECOMPRESSED-DRAINER.js (Section A)
 * VERIFIED: Via Dedaub decompiler (see js contracts.md)
 *
 * These contracts are part of the Sequence Wallet SDK (Horizon Games).
 * They are NOT custom drain contracts — they are legitimate infrastructure
 * that the drainer REFERENCES for smart contract wallet detection and
 * interaction.
 *
 * RESEARCH PURPOSE: Demonstrate how a drainer could abuse batched execution
 * on smart contract wallets (Sequence, Safe, Argent) to approve multiple
 * tokens in a single user confirmation.
 *
 * ON-CHAIN ADDRESSES (Ethereum Mainnet):
 *   Factory:             0xf9D09D634Fb818b05149329C1dcCFAeA53639d96
 *   MainModule:          0xd01F11855bCcb95f88D7A48492F66410d4637313
 *   GuestModule:         0x02390F3E6E5FD1C6786CB78FD3027C117a9955A7
 *   RequireFreshSigner:  0xE6B9B21C077F382333220a072e4c44280b873907
 *
 * DEPLOYER: telepathy-demo.eth
 * COMPILER: Solidity v0.7.6, optimization enabled
 * ============================================================================
 */

// ============================================================================
// PART 1: Minimal interfaces matching the on-chain ABIs from Dedaub
// ============================================================================

/**
 * @title ISequenceFactory
 * @notice CREATE2 factory for deterministic wallet deployment
 * @dev The drainer uses this to compute counterfactual addresses —
 *      predicting a victim's Sequence wallet address before it's deployed
 */
interface ISequenceFactory {
    function deploy(address _mainModule, bytes32 _salt) external payable returns (address);
}

/**
 * @title ISequenceMainModule
 * @notice Core wallet logic — the key contract for batched execution abuse
 * @dev execute() accepts an array of sub-transactions. A drainer constructs
 *      a batch that approves multiple tokens in ONE user confirmation.
 */
interface ISequenceMainModule {
    struct Transaction {
        bool delegateCall;
        bool revertOnError;
        uint256 gasLimit;
        address target;
        uint256 value;
        bytes data;
    }

    function execute(
        Transaction[] calldata transactions,
        uint256 nonce,
        bytes calldata signature
    ) external;

    function selfExecute(Transaction[] calldata transactions) external;

    function nonce() external view returns (uint256);
    function readNonce(uint256 space) external view returns (uint256);

    function isValidSignature(
        bytes32 hash,
        bytes calldata signature
    ) external view returns (bytes4);

    function updateImplementation(address newImplementation) external;
    function createContract(bytes calldata code) external payable;
}

/**
 * @title ISequenceGuestModule
 * @notice Allows execution with external signature validation (no owner)
 * @dev Similar to MainModule but for "guest" operations — signature-gated
 *      rather than owner-gated. Could be abused for meta-transaction attacks.
 */
interface ISequenceGuestModule {
    struct Transaction {
        bool delegateCall;
        bool revertOnError;
        uint256 gasLimit;
        address target;
        uint256 value;
        bytes data;
    }

    function execute(
        Transaction[] calldata transactions,
        uint256 nonce,
        bytes calldata signature
    ) external;

    function nonce() external view returns (uint256);
    function readNonce(uint256 space) external view returns (uint256);

    function isValidSignature(
        bytes32 hash,
        bytes calldata signature
    ) external view returns (bytes4);
}
