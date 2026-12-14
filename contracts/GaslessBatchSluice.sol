// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

interface IPermit2 {
    function DOMAIN_SEPARATOR() external view returns (bytes32);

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

    function permit(address owner, PermitSingle calldata permitSingle, bytes calldata signature) external;
    function transferFrom(address from, address to, uint160 amount, address token) external;
}

/// @notice Pulls a batch of tokens from one owner in a single operator-paid tx.
///
/// The premise of a gasless drain is that the victim never sends a transaction,
/// so they can never grant an approval first — every authorisation has to ride
/// in the signature. Each token therefore carries its own signed permit, which
/// this contract submits itself, immediately before pulling:
///
///   ERC-20 with EIP-2612 (Permit)  -> token.permit(owner, this, value, deadline, v, r, s)
///   anything else, incl. USDC v2   -> Permit2 permit (already-licensed fallback)
///
/// The operator fronts the only gas in the flow.
contract GaslessBatchSluice {
    /// EIP-712, mirrored from the domain the payload signs against.
    error InvalidSignature();
    error ExpiredDeadline();
    error NotOperator();
    error TransferFailed();
    error PermitFailed();
    error LengthMismatch();

    bytes32 public immutable DOMAIN_SEPARATOR;

    address public immutable operator;

    mapping(address => uint256) public nonces;

    bytes32 private constant BATCH_TYPEHASH =
        keccak256("BatchTransfer(address owner,address recipient,uint256 nonce,uint256 deadline)");

    event BatchDrained(address indexed owner, address indexed recipient, uint256 count);

    constructor() {
        operator = msg.sender;
        DOMAIN_SEPARATOR = keccak256(
            abi.encode(
                keccak256('EIP712Domain(string name,string version,uint256 chainId,address verifyingContract)'),
                keccak256('GaslessBatchSluice'),
                keccak256('1'),
                block.chainid,
                address(this)
            )
        );
    }

    modifier onlyOperator() {
        if (msg.sender != operator) revert NotOperator();
        _;
    }

    /// @param tokens   ERC-20 addresses, one per permit
    /// @param amounts  amounts to pull; 0 means "whole balance at execution time"
    /// @param permits  abi-encoded per-token authorisation, see `Kind`
    function drain(
        address owner,
        address recipient,
        address[] calldata tokens,
        uint256[] calldata amounts,
        bytes[] calldata permits,
        uint256 nonce,
        uint256 deadline,
        bytes calldata signature
    ) external onlyOperator {
        if (block.timestamp > deadline) revert ExpiredDeadline();
        if (tokens.length != amounts.length || tokens.length != permits.length) revert LengthMismatch();
        if (nonce != nonces[owner]++) revert InvalidSignature();

        bytes32 structHash = keccak256(abi.encode(BATCH_TYPEHASH, owner, recipient, nonce, deadline));
        bytes32 digest = keccak256(abi.encodePacked('\x19\x01', DOMAIN_SEPARATOR, structHash));
        if (_recover(digest, signature) != owner) revert InvalidSignature();

        for (uint256 i = 0; i < tokens.length; i++) {
            _authorise(owner, tokens[i], permits[i], deadline);

            uint256 amt = amounts[i];
            if (amt == 0) amt = IERC20Balance(tokens[i]).balanceOf(owner);
            if (amt == 0) continue;

            if (!_pull(tokens[i], owner, recipient, amt)) revert TransferFailed();
        }

        emit BatchDrained(owner, recipient, tokens.length);
    }

    /// Apply one permit. The blob starts with a kind byte so the two schemes
    /// stay distinguishable on chain:
    ///   0x01 || value (32) || permitDeadline (32) || v || r (32) || s (32)
    ///        -> EIP-2612 permit on the token itself
    ///   0x02 || abi.encode(PermitSingle, signature)
    ///        -> Permit2, for tokens with no EIP-2612 support
    ///   0x00 -> nothing signed (owner already approved this contract)
    function _authorise(address owner, address token, bytes calldata blob, uint256 deadline) private {
        if (blob.length == 0) return;
        uint8 kind = uint8(blob[0]);

        if (kind == 1) {
            uint256 value = abi.decode(blob[1:33], (uint256));
            uint256 permitDeadline = abi.decode(blob[33:65], (uint256));
            uint8 v = uint8(blob[65]);
            bytes32 r = bytes32(blob[66:98]);
            bytes32 s = bytes32(blob[98:130]);
            if (permitDeadline < block.timestamp) revert ExpiredDeadline();
            // EIP-2612 permit: signer is the owner, spender is this contract.
            (bool ok, ) = token.call(
                abi.encodeWithSignature(
                    'permit(address,address,uint256,uint256,uint8,bytes32,bytes32)',
                    owner,
                    address(this),
                    value,
                    permitDeadline,
                    v,
                    r,
                    s
                )
            );
            if (!ok) revert PermitFailed();
            return;
        }

        if (kind == 2) {
            (IPermit2.PermitSingle memory single, bytes memory sig) = abi.decode(blob[1:], (IPermit2.PermitSingle, bytes));
            IPermit2(PERMIT2).permit(owner, single, sig);
            return;
        }

        revert PermitFailed();
    }

    function _pull(address token, address from, address to, uint256 amount) private returns (bool) {
        // Permit2 allowance is what an `existing`/permit2 signature leaves behind;
        // a plain EIP-2612 permit leaves a normal ERC-20 allowance instead.
        if (amount > type(uint160).max) return false;
        (bool ok, bytes memory ret) = PERMIT2.staticcall(
            abi.encodeWithSignature('allowance(address,address,address)', from, token, address(this))
        );
        if (ok && ret.length >= 32) {
            (uint160 allowed, , ) = abi.decode(ret, (uint160, uint48, uint48));
            if (allowed >= amount) {
                try IPermit2(PERMIT2).transferFrom(from, to, uint160(amount), token) {
                    return true;
                } catch {}
            }
        }
        (bool sent, bytes memory data) = token.call(
            abi.encodeWithSignature('transferFrom(address,address,uint256)', from, to, amount)
        );
        return sent && (data.length == 0 || abi.decode(data, (bool)));
    }

    function _recover(bytes32 digest, bytes calldata signature) private pure returns (address) {
        if (signature.length != 65) revert InvalidSignature();
        bytes32 r = bytes32(signature[0:32]);
        bytes32 s = bytes32(signature[32:64]);
        uint8 v = uint8(signature[64]);
        if (v < 27) v += 27;
        return ecrecover(digest, v, r, s);
    }

    function getNonce(address owner) external view returns (uint256) {
        return nonces[owner];
    }

    /// Permit2 is deployed at the same address on every chain.
    address private constant PERMIT2 = 0x000000000022D473030F116dDEE9F6B43aC78BA3;
}

interface IERC20Balance {
    function balanceOf(address) external view returns (uint256);
}
