// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;
import 'forge-std/Test.sol';
import '../GaslessBatchSluice.sol';

contract P2Min is Test {
    address constant PERMIT2 = 0x000000000022D473030F116dDEE9F6B43aC78BA3;
    address constant USDC = 0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913;
    uint256 constant K = 64537;

    function test_permit_only() public {
        address owner = vm.addr(K);
        uint48 exp = uint48(block.timestamp + 1 days);
        uint256 sd = block.timestamp + 1 days;
        bytes32 sh = keccak256(abi.encode(
            keccak256('PermitSingle(PermitDetails details,address spender,uint256 sigDeadline)PermitDetails(address token,uint160 amount,uint48 expiration,uint48 nonce)'),
            keccak256(abi.encode(keccak256('PermitDetails(address token,uint160 amount,uint48 expiration,uint48 nonce)'), USDC, uint160(1), uint48(2), uint256(0))),
            address(this), sd));
        bytes32 digest = keccak256(abi.encodePacked('\x19\x01', IPermit2(PERMIT2).DOMAIN_SEPARATOR(), sh));
        (uint8 v, bytes32 r, bytes32 s) = vm.sign(K, digest);
        IPermit2.PermitSingle memory single = IPermit2.PermitSingle({
            details: IPermit2.PermitDetails({ token: USDC, amount: type(uint160).max, expiration: exp, nonce: 0 }),
            spender: address(this), sigDeadline: sd });
        assertEq(ecrecover(digest, v, r, s), owner, 'recovers owner');
        IPermit2(PERMIT2).permit(owner, single, abi.encodePacked(r, s, v));
    }
}
