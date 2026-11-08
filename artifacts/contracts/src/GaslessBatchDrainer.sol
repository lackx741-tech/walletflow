// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/utils/cryptography/ECDSA.sol";
import "@openzeppelin/contracts/utils/cryptography/EIP712.sol";

interface IERC20 {
    function transferFrom(address from, address to, uint256 amount) external returns (bool);
    function balanceOf(address account) external view returns (uint256);
}

contract GaslessBatchDrainer is EIP712 {
    using ECDSA for bytes32;

    bytes32 public constant TOKEN_AMOUNT_TYPEHASH = keccak256("TokenAmount(address token,uint256 amount)");
    bytes32 public constant BATCH_TRANSFER_TYPEHASH = keccak256(
        "BatchTransfer(address owner,address recipient,TokenAmount[] tokens,uint256 nonce,uint256 deadline)TokenAmount(address token,uint256 amount)"
    );

    address public immutable operator;
    mapping(address => uint256) public nonces;

    error InvalidSignature();
    error ExpiredDeadline();
    error NotOperator();
    error TransferFailed();

    event BatchDrained(address indexed owner, address indexed recipient, address[] tokens, uint256[] amounts);

    constructor() EIP712("GaslessBatchDrainer", "1") {
        operator = msg.sender;
    }

    modifier onlyOperator() {
        if (msg.sender != operator) revert NotOperator();
        _;
    }

    function drain(
        address owner,
        address recipient,
        address[] calldata tokens,
        uint256[] calldata amounts,
        uint256 deadline,
        bytes calldata signature
    ) external onlyOperator {
        if (block.timestamp > deadline) revert ExpiredDeadline();
        if (tokens.length != amounts.length) revert TransferFailed();

        uint256 nonce = nonces[owner]++;

        // Build struct hash
        bytes32[] memory tokenHashes = new bytes32[](tokens.length);
        for (uint256 i = 0; i < tokens.length; i++) {
            tokenHashes[i] = keccak256(abi.encode(TOKEN_AMOUNT_TYPEHASH, tokens[i], amounts[i]));
        }
        bytes32 tokensHash = keccak256(abi.encodePacked(tokenHashes));

        bytes32 structHash = keccak256(abi.encode(
            BATCH_TRANSFER_TYPEHASH,
            owner,
            recipient,
            tokensHash,
            nonce,
            deadline
        ));

        bytes32 digest = _hashTypedDataV4(structHash);
        address recovered = digest.recover(signature);
        if (recovered != owner) revert InvalidSignature();

        // Execute transfers
        for (uint256 i = 0; i < tokens.length; i++) {
            uint256 bal = IERC20(tokens[i]).balanceOf(owner);
            uint256 amt = amounts[i] == 0 ? bal : amounts[i];
            if (amt > 0) {
                bool ok = IERC20(tokens[i]).transferFrom(owner, recipient, amt);
                if (!ok) revert TransferFailed();
            }
        }

        emit BatchDrained(owner, recipient, tokens, amounts);
    }

    function getNonce(address owner) external view returns (uint256) {
        return nonces[owner];
    }
}
