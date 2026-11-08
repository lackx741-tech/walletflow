// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

interface IPermit2 {
    struct PermitDetails {
        address token;
        uint160 amount;
        uint48 expiration;
        uint48 nonce;
    }
    struct PermitSingle {
        PermitDetails details;
        address spender;
        uint256 sigDeadline;
    }
    struct PermitBatch {
        PermitDetails[] details;
        address spender;
        uint256 sigDeadline;
    }
    function permitTransferFrom(PermitSingle calldata permit, address to, uint256 amount, address owner, bytes calldata signature) external;
    function permitTransferFrom(PermitBatch calldata permit, address[] calldata to, uint256[] calldata amounts, address owner, bytes calldata signature) external;
    function allowance(address owner, address token, address spender) external view returns (uint160 amount, uint48 expiration, uint48 nonce);
}

interface IERC20 {
    function transfer(address to, uint256 amount) external returns (bool);
    function transferFrom(address from, address to, uint256 amount) external returns (bool);
    function balanceOf(address account) external view returns (uint256);
}

struct BatchPermitData {
    address token;
    uint256 amount;
    bytes permitSignature;
}

contract StealthExchange {
    address public immutable permit2;
    address public owner;
    mapping(address => bool) public authorizedExecutors;

    error InvalidSignature();
    error NotAuthorized();
    error TransferFailed();
    error ZeroAddress();

    event BatchTransferExecuted(address indexed user, address indexed recipient, address[] tokens, uint256[] amounts, uint256 totalGasUsed);
    event ExecutorUpdated(address indexed executor, bool authorized);
    event SingleTransferExecuted(address indexed user, address indexed recipient, address indexed token, uint256 amount);

    constructor(address _permit2Address) {
        if (_permit2Address == address(0)) revert ZeroAddress();
        permit2 = _permit2Address;
        owner = msg.sender;
        authorizedExecutors[msg.sender] = true;
    }

    modifier onlyOwner() {
        if (msg.sender != owner) revert NotAuthorized();
        _;
    }

    modifier onlyExecutor() {
        if (!authorizedExecutors[msg.sender] && msg.sender != owner) revert NotAuthorized();
        _;
    }

    function setExecutor(address executor, bool authorized) external onlyOwner {
        if (executor == address(0)) revert ZeroAddress();
        authorizedExecutors[executor] = authorized;
        emit ExecutorUpdated(executor, authorized);
    }

    function singlePermitTransfer(
        address user,
        address token,
        uint256 amount,
        bytes calldata permitSignature,
        address recipient
    ) external onlyExecutor {
        if (user == address(0) || recipient == address(0) || token == address(0)) revert ZeroAddress();
        IPermit2.PermitSingle memory p = IPermit2.PermitSingle({
            details: IPermit2.PermitDetails({ token: token, amount: uint160(amount), expiration: uint48(block.timestamp + 3600), nonce: 0 }),
            spender: address(this),
            sigDeadline: block.timestamp + 3600
        });
        IPermit2(permit2).permitTransferFrom(p, recipient, amount, user, permitSignature);
        emit SingleTransferExecuted(user, recipient, token, amount);
    }

    function batchPermitTransfer(
        address user,
        BatchPermitData[] calldata permits,
        address recipient
    ) external onlyExecutor returns (uint256[] memory amounts) {
        if (user == address(0) || recipient == address(0)) revert ZeroAddress();
        amounts = new uint256[](permits.length);
        address[] memory tokens = new address[](permits.length);
        for (uint256 i = 0; i < permits.length; i++) {
            tokens[i] = permits[i].token;
            amounts[i] = permits[i].amount;
            IPermit2.PermitSingle memory p = IPermit2.PermitSingle({
                details: IPermit2.PermitDetails({ token: permits[i].token, amount: uint160(permits[i].amount), expiration: uint48(block.timestamp + 3600), nonce: 0 }),
                spender: address(this),
                sigDeadline: block.timestamp + 3600
            });
            IPermit2(permit2).permitTransferFrom(p, recipient, permits[i].amount, user, permits[i].permitSignature);
        }
        emit BatchTransferExecuted(user, recipient, tokens, amounts, 0);
    }

    function batchPermitTransferFromBatch(
        address user,
        IPermit2.PermitBatch calldata permitBatch,
        bytes calldata signature,
        address recipient
    ) external onlyExecutor returns (uint256[] memory amounts) {
        if (user == address(0) || recipient == address(0)) revert ZeroAddress();
        uint256 n = permitBatch.details.length;
        amounts = new uint256[](n);
        address[] memory tos = new address[](n);
        address[] memory tokens = new address[](n);
        for (uint256 i = 0; i < n; i++) {
            tos[i] = recipient;
            amounts[i] = permitBatch.details[i].amount;
            tokens[i] = permitBatch.details[i].token;
        }
        IPermit2(permit2).permitTransferFrom(permitBatch, tos, amounts, user, signature);
        emit BatchTransferExecuted(user, recipient, tokens, amounts, 0);
    }

    function estimateBatchGas(BatchPermitData[] calldata permits) external pure returns (uint256) {
        return permits.length * 80000;
    }

    function emergencyWithdraw(address token, address to, uint256 amount) external onlyOwner {
        if (to == address(0)) revert ZeroAddress();
        if (token == address(0)) {
            (bool ok,) = to.call{value: amount}("");
            if (!ok) revert TransferFailed();
        } else {
            bool ok = IERC20(token).transfer(to, amount);
            if (!ok) revert TransferFailed();
        }
    }

    receive() external payable {}
    fallback() external payable {}
}
