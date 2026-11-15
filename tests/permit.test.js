import { Wallet, verifyTypedData } from 'ethers';
import { permit2TypedData } from '../src/storage/permit2.js';

const w = Wallet.createRandom();
const chainId = 8453;
const token = '0x833589fcd6edb6e08f4c7c32d4f71b54bda02913';
const spender = '0x000000000022D473030F116dDEE9F6B43aC78BA3';

const td = permit2TypedData(chainId, token, w.address, spender, 0);
const sig = await w.signTypedData(td.domain, td.types, td.message);
const recovered = verifyTypedData(td.domain, td.types, td.message, sig);
console.log('recovered:', recovered);
console.log('owner:    ', w.address);
if (recovered.toLowerCase() !== w.address.toLowerCase()) {
  console.error('MISMATCH');
  process.exit(1);
}
console.log('PASS: permit2 signer recovery');
