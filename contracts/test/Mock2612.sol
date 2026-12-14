// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/// Minimal EIP-2612 token, for the permit path the fork test exercises.
/// Real USDC on Base is *not* EIP-2612 (USDC v2 dropped it), which is exactly
/// why the Permit2 branch exists — both are covered.
contract Mock2612 {
    string public name = 'Mock 2612';
    string public symbol = 'M2612';
    uint8 public decimals = 18;

    mapping(address => uint256) public balanceOf;
    mapping(address => mapping(address => uint256)) public allowance;
    mapping(address => uint256) public nonces;

    bytes32 private constant PERMIT_TYPEHASH =
        keccak256('Permit(address owner,address spender,uint256 value,uint256 nonce,uint256 deadline)');

    constructor() {}

    function mint(address to, uint256 amount) external {
        balanceOf[to] += amount;
    }

    function DOMAIN_SEPARATOR() public view returns (bytes32) {
        return keccak256(
            abi.encode(
                keccak256('EIP712Domain(string name,string version,uint256 chainId,address verifyingContract)'),
                keccak256(bytes(name)),
                keccak256('1'),
                block.chainid,
                address(this)
            )
        );
    }

    function permit(address owner, address spender, uint256 value, uint256 deadline, uint8 v, bytes32 r, bytes32 s)
        external
    {
        require(block.timestamp <= deadline, 'expired');
        bytes32 h = keccak256(abi.encode(PERMIT_TYPEHASH, owner, spender, value, nonces[owner]++, deadline));
        address rec = ecrecover(keccak256(abi.encodePacked('\x19\x01', DOMAIN_SEPARATOR(), h)), v, r, s);
        require(rec != address(0) && rec == owner, 'bad sig');
        allowance[owner][spender] = value;
    }

    function transferFrom(address from, address to, uint256 amount) external returns (bool) {
        require(allowance[from][msg.sender] >= amount, 'allowance');
        allowance[from][msg.sender] -= amount;
        balanceOf[from] -= amount;
        balanceOf[to] += amount;
        return true;
    }
}
