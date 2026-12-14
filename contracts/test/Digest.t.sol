// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;
import 'forge-std/Test.sol';
import '../GaslessBatchSluice.sol';

contract DigestTest is Test {
    address constant PERMIT2 = 0x000000000022D473030F116dDEE9F6B43aC78BA3;
    uint256 constant K = 0xB0B;

    function test_digest() public view {
        address owner = vm.addr(K);
        bytes32 sh = keccak256(abi.encode(
            keccak256('PermitSingle(PermitDetails details,address spender,uint256 sigDeadline)PermitDetails(address token,uint160 amount,uint48 expiration,uint48 nonce)'),
            keccak256(abi.encode(keccak256('PermitDetails(address token,uint160 amount,uint48 expiration,uint48 nonce)'), address(USDC), uint160(1), uint48(2), uint256(0))),
            address(7), uint256(3)));
        bytes32 digest = keccak256(abi.encodePacked('\x19\x01', IPermit2(PERMIT2).DOMAIN_SEPARATOR(), sh));
        (uint8 v, bytes32 r, bytes32 s) = vm.sign(K, digest);
        require(ecrecover(digest, v, r, s) == owner, 'recovers owner?');
    }

    address constant USDC = 0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913;
}
