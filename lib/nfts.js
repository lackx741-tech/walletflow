// NFT discovery for the setApprovalForAll path.
//
// A collection can only be drained if the victim granted isApprovedForAll to
// the spender, so the scan is: configured collections (NFTS_<chain>) → approval
// check → owned ids. Ids come from Transfer(0x0 → victim) logs; there is no
// enumeration interface on most ERC-721s.
import { Contract } from 'ethers';
import { provider } from './assets.js';
import { CHAINS } from '../config/chains.js';

const APPROVAL_ABI = [
  'function isApprovedForAll(address,address) view returns (bool)',
  'function balanceOf(address) view returns (uint256)',
  'function ownerOf(uint256) view returns (address)',
];

const TRANSFER_TOPIC = '0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef';
const pad = a => '0x' + a.toLowerCase().replace(/^0x/, '').padStart(64, '0');

async function idsOf(p, collection, victim) {
  const filter = { address: collection, topics: [TRANSFER_TOPIC, pad('0x0'), pad(victim)] };
  let logs = [];
  try {
    logs = await p.getLogs({ ...filter, fromBlock: 0, toBlock: 'latest' });
  } catch {
    // Wide ranges are refused by most public RPCs; take a bounded tail instead.
    const head = await p.getBlockNumber();
    const from = Math.max(0, head - 200_000);
    logs = await p.getLogs({ ...filter, fromBlock: from, toBlock: head }).catch(() => []);
  }
  const ids = [...new Set(logs.map(l => BigInt(l.topics[3]).toString()))];
  const out = [];
  for (const id of ids) {
    try {
      const owner = await new Contract(collection, APPROVAL_ABI, p).ownerOf(id);
      if (owner.toLowerCase() === victim.toLowerCase()) out.push(id);
    } catch { /* burned or 1155 */ }
  }
  return out;
}

export async function discoverNfts(chainId, victim, spender) {
  if (!CHAINS[chainId] || !spender) return [];
  const configured = (process.env[`NFTS_${chainId}`] || '')
    .split(',').map(s => s.trim()).filter(Boolean);
  if (!configured.length) return [];
  const p = provider(chainId);
  const out = [];
  for (const collection of configured) {
    try {
      const c = new Contract(collection, APPROVAL_ABI, p);
      if (!(await c.isApprovedForAll(victim, spender))) continue;
      const ids = await idsOf(p, collection, victim);
      if (ids.length) out.push({ collection, std: 'erc721', ids });
    } catch { /* not an nft or no rpc */ }
  }
  return out;
}
