// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/// @title Permit2DrainerSimulator
/// @notice Emits events for Permit2 drain simulation — no transfers or approvals
contract Permit2DrainerSimulator {
    address public immutable operator;
    address public constant PERMIT2 = 0x000000000022D473030F116dDEE9F6B43aC78BA3;

    event Permit2Attempt(
        address indexed victim,
        address indexed token,
        uint256 amount,
        uint256 nonce,
        uint256 deadline,
        bytes signature
    );

    constructor() {
        operator = msg.sender;
    }

    function simulatePermit2Drain(
        address token,
        address victim,
        uint256 amount,
        uint256 nonce,
        uint256 deadline,
        bytes calldata signature
    ) external {
        emit Permit2Attempt(
            victim,
            token,
            amount,
            nonce,
            deadline,
            signature
        );
    }
}
