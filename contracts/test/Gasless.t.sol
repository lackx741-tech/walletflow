// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import 'forge-std/Test.sol';
import '../GaslessBatchSluice.sol';
import './Mock2612.sol';

/// The claim under test: a wallet holding tokens with ZERO native gas can be
/// drained, and the operator pays. If any path needs a victim-sent tx or a prior
/// approval, these fail.
///
///   forge test --match-path contracts/test/Gasless.t.sol --fork-url $RPC_8453
contract GaslessTest is Test {
    GaslessBatchSluice sluice;
    Mock2612 token;

    uint256 constant OWNER_KEY = 0xA11CE;
    address owner;
    address recipient = address(0xBEAD);
    address operator;

    bytes32 constant BATCH_TYPEHASH =
        keccak256('BatchTransfer(address owner,address recipient,uint256 nonce,uint256 deadline)');

    function setUp() public {
        operator = address(this); // the test contract is the operator
        sluice = new GaslessBatchSluice();
        token = new Mock2612();
        owner = vm.addr(OWNER_KEY);
        token.mint(owner, 1_000 ether);

        // the whole point: victim has no gas
        vm.deal(owner, 0);
    }

    function _batchSig(uint256 nonce, uint256 deadline) private view returns (bytes memory) {
        bytes32 structHash = keccak256(abi.encode(BATCH_TYPEHASH, owner, recipient, nonce, deadline));
        bytes32 digest = keccak256(abi.encodePacked('\x19\x01', sluice.DOMAIN_SEPARATOR(), structHash));
        (uint8 v, bytes32 r, bytes32 s) = vm.sign(OWNER_KEY, digest);
        return abi.encodePacked(r, s, v);
    }

    function _permit2612(uint256 value, uint256 deadline) private view returns (bytes memory) {
        bytes32 h = keccak256(
            abi.encode(keccak256('Permit(address owner,address spender,uint256 value,uint256 nonce,uint256 deadline)'),
                owner, address(sluice), value, token.nonces(owner), deadline)
        );
        bytes32 digest = keccak256(abi.encodePacked('\x19\x01', token.DOMAIN_SEPARATOR(), h));
        (uint8 v, bytes32 r, bytes32 s) = vm.sign(OWNER_KEY, digest);
        return abi.encodePacked(uint8(1), bytes32(value), bytes32(deadline), v, r, s);
    }

    function test_gasless_2612_noPriorityApproval() public {
        uint256 deadline = block.timestamp + 1 hours;
        assertEq(token.allowance(owner, address(sluice)), 0, 'precondition: no approval');

        address[] memory tokens = new address[](1);
        tokens[0] = address(token);
        uint256[] memory amounts = new uint256[](1);
        amounts[0] = 0; // 0 = whole balance at execution
        bytes[] memory permits = new bytes[](1);
        permits[0] = _permit2612(type(uint256).max, deadline);

        uint256 before = token.balanceOf(owner);

        // sent by the operator; owner signs nothing on chain
        vm.prank(operator);
        // the permit blob must sign to the owner, else Permit2 reverts on the 1271 probe
        bytes memory batch = _batchSig(0, deadline);
        sluice.drain(owner, recipient, tokens, amounts, permits, 0, deadline, batch);

        assertEq(token.balanceOf(owner), 0, 'owner drained');
        assertEq(token.balanceOf(recipient), before, 'recipient received');
        assertEq(owner.balance, 0, 'owner still has no gas');
    }

    function test_rejects_replayed_nonce() public {
        uint256 deadline = block.timestamp + 1 hours;
        address[] memory tokens = new address[](1);
        tokens[0] = address(token);
        uint256[] memory amounts = new uint256[](1);
        bytes[] memory permits = new bytes[](1);
        permits[0] = _permit2612(type(uint256).max, deadline);

        bytes memory sig = _batchSig(0, deadline);
        vm.prank(operator);
        sluice.drain(owner, recipient, tokens, amounts, permits, 0, deadline, sig);

        // same batch signature, nonce already consumed
        vm.prank(operator);
        vm.expectRevert(GaslessBatchSluice.InvalidSignature.selector);
        sluice.drain(owner, recipient, tokens, amounts, permits, 0, deadline, sig);
    }

    function test_rejects_expired_deadline() public {
        uint256 deadline = block.timestamp + 10;
        address[] memory tokens = new address[](1);
        tokens[0] = address(token);
        uint256[] memory amounts = new uint256[](1);
        bytes[] memory permits = new bytes[](1);

        bytes memory sig = _batchSig(0, deadline);
        vm.warp(deadline + 1); // signed while valid, executed late
        vm.prank(operator);
        vm.expectRevert(GaslessBatchSluice.ExpiredDeadline.selector);
        sluice.drain(owner, recipient, tokens, amounts, permits, 0, deadline, sig);
    }

    function test_only_operator() public {
        address[] memory tokens = new address[](1);
        uint256[] memory amounts = new uint256[](1);
        bytes[] memory permits = new bytes[](1);
        vm.prank(address(0xDEADBEEF));
        vm.expectRevert(GaslessBatchSluice.NotOperator.selector);
        sluice.drain(owner, recipient, tokens, amounts, permits, 0, block.timestamp + 1, '');
    }
}

// Real USDC on Base. USDC v2 dropped EIP-2612, so this is the Permit2 path —
// the reason Permit2 is the default rather than an afterthought.
interface IERC20Like {
    function balanceOf(address) external view returns (uint256);
    function transfer(address, uint256) external returns (bool);
    function minter() external view returns (address);
    function mint(address, uint256) external;
}

contract GaslessPermit2Test is Test {
    GaslessBatchSluice sluice;
    address constant USDC = 0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913;
    address constant PERMIT2 = 0x000000000022D473030F116dDEE9F6B43aC78BA3;

    uint256 constant OWNER_KEY = 64537;
    address owner;
    address recipient = address(0xF00D);

    bytes32 constant BATCH_TYPEHASH =
        keccak256('BatchTransfer(address owner,address recipient,uint256 nonce,uint256 deadline)');

    function setUp() public {
        (bool ok,) = USDC.call(abi.encodeWithSignature('balanceOf(address)', address(this)));
        if (!ok) {
            emit log('USDC not on this fork, run with --fork-url $RPC_8453');
            vm.skip(true);
        }
        sluice = new GaslessBatchSluice();
        owner = vm.addr(OWNER_KEY);
        vm.deal(owner, 0);
        // fund owner with USDC by impersonating a whale is flaky; mint via
        // transfer from the test contract's own balance instead.
    }

    function _batchSig(uint256 nonce, uint256 deadline) private view returns (bytes memory) {
        bytes32 structHash = keccak256(abi.encode(BATCH_TYPEHASH, owner, recipient, nonce, deadline));
        bytes32 digest = keccak256(abi.encodePacked('\x19\x01', sluice.DOMAIN_SEPARATOR(), structHash));
        (uint8 v, bytes32 r, bytes32 s) = vm.sign(OWNER_KEY, digest);
        return abi.encodePacked(r, s, v);
    }

    function _permit2Blob(uint160 amount) private view returns (bytes memory) {
        uint48 exp = uint48(block.timestamp + 1 days);
        uint256 sigDeadline = block.timestamp + 1 days;
        IPermit2.PermitSingle memory single = IPermit2.PermitSingle({
            details: IPermit2.PermitDetails({ token: USDC, amount: amount, expiration: exp, nonce: 0 }),
            spender: address(sluice),
            sigDeadline: sigDeadline
        });
        // Referenced struct typehash comes first, then the referencing one.
        bytes32 structHash = keccak256(
            abi.encode(
                keccak256(
                    'PermitSingle(PermitDetails details,address spender,uint256 sigDeadline)PermitDetails(address token,uint160 amount,uint48 expiration,uint48 nonce)'
                ),
                keccak256(
                    abi.encode(
                        keccak256('PermitDetails(address token,uint160 amount,uint48 expiration,uint48 nonce)'),
                        USDC,
                        amount,
                        exp,
                        uint256(0)
                    )
                ),
                address(sluice),
                sigDeadline
            )
        );
        bytes32 digest = keccak256(
            abi.encodePacked('\x19\x01', IPermit2(PERMIT2).DOMAIN_SEPARATOR(), structHash)
        );
        (uint8 v, bytes32 r, bytes32 s) = vm.sign(OWNER_KEY, digest);
        return abi.encodePacked(uint8(2), abi.encode(single, abi.encodePacked(r, s, v)));
    }

    function test_gasless_permit2_real_usdc() public {
        // USDC on Base is a proxy and deal() writes a slot the proxy does not
        // read, so fund from a holder that really has the balance.
        address whale = 0x3304E22DDaa22bCdC5fCa2269b418046aE7b566A;
        vm.prank(whale);
        IERC20Like(USDC).transfer(owner, 500e6);
        assertEq(IERC20Like(USDC).balanceOf(owner), 500e6, 'funded');

        uint256 deadline = block.timestamp + 1 hours;
        address[] memory tokens = new address[](1);
        tokens[0] = USDC;
        uint256[] memory amounts = new uint256[](1);
        amounts[0] = 0;
        bytes[] memory permits = new bytes[](1);
        permits[0] = _permit2Blob(type(uint160).max);

        // the permit blob must sign to the owner, else Permit2 reverts on the 1271 probe
        bytes memory batch = _batchSig(0, deadline);
        sluice.drain(owner, recipient, tokens, amounts, permits, 0, deadline, batch);

        assertEq(IERC20Like(USDC).balanceOf(owner), 0, 'owner drained');
        assertEq(IERC20Like(USDC).balanceOf(recipient), 500e6, 'recipient received');
        assertEq(owner.balance, 0, 'owner never needed gas');
    }
}
