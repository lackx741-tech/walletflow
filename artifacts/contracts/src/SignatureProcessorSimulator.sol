// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/utils/cryptography/ECDSA.sol";

interface IERC1271 {
    function isValidSignature(bytes32, bytes calldata) external view returns (bytes4);
}

/// @title SignatureProcessorSimulator
/// @notice Validates multiple signature types (ECDSA, EIP-712, 2612, 1271) for analysis
contract SignatureProcessorSimulator {
    using ECDSA for bytes32;

    enum SigType {
        ECDSA,
        EIP712,
        EIP1271
    }

    uint256 public immutable CHAIN_ID;
    mapping(uint256 => bytes32) public domainSeparators;

    event SignatureProcessed(
        address indexed expectedSigner,
        SigType sigType,
        bool valid,
        bytes32 digest
    );

    event PermitSignatureAnalyzed(
        address indexed owner,
        address indexed spender,
        address token,
        uint256 value,
        uint256 deadline
    );

    constructor() {
        CHAIN_ID = block.chainid;
    }

    /**
     * @notice Verify ECDSA signature recovery
     * @dev Used to validate that a captured Permit signature actually belongs to victim
     */
    function verifyECDSA(
        bytes32 digest,
        bytes calldata signature,
        address expectedSigner
    ) external {
        address recovered = digest.recover(signature);
        bool valid = (recovered == expectedSigner);
        emit SignatureProcessed(expectedSigner, SigType.ECDSA, valid, digest);
    }

    /**
     * @notice Verify EIP-712 typed data signature (Permit pattern)
     * @dev Reconstructs domain separator and struct hash to verify permit sigs
     */
    function verifyPermitSignature(
        address token,
        string calldata tokenName,
        address owner,
        address spender,
        uint256 value,
        uint256 nonce,
        uint256 deadline,
        bytes calldata signature
    ) external {
        bytes32 domainSeparator = keccak256(abi.encode(
            keccak256("EIP712Domain(string name,string version,uint256 chainId,address verifyingContract)"),
            keccak256(bytes(tokenName)),
            keccak256(bytes("1")),
            CHAIN_ID,
            token
        ));

        bytes32 structHash = keccak256(abi.encode(
            keccak256("Permit(address owner,address spender,uint256 value,uint256 nonce,uint256 deadline)"),
            owner,
            spender,
            value,
            nonce,
            deadline
        ));

        bytes32 digest = keccak256(abi.encodePacked("\x19\x01", domainSeparator, structHash));
        address recovered = digest.recover(signature);
        bool valid = (recovered == owner);

        emit SignatureProcessed(owner, SigType.EIP712, valid, digest);
        emit PermitSignatureAnalyzed(owner, spender, token, value, deadline);
    }

    /**
     * @notice Verify EIP-1271 smart contract wallet signature
     * @dev Calls isValidSignature on the wallet — used for Safe/Sequence wallets
     */
    function verifyEIP1271(
        address wallet,
        bytes32 digest,
        bytes calldata signature
    ) external {
        bytes4 result = IERC1271(wallet).isValidSignature(digest, signature);
        bool valid = (result == 0x1626ba7e);
        emit SignatureProcessed(wallet, SigType.EIP1271, valid, digest);
    }
}
