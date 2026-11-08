import * as bitcoin from 'bitcoinjs-lib';
import * as ecc from 'tiny-secp256k1';
import { BIP32Factory } from 'bip32';
import { ECPairFactory } from 'ecpair';
import { alert } from './alerts.js';

bitcoin.initEccLib(ecc);
const BIP32 = BIP32Factory(ecc);
const ECPair = ECPairFactory(ecc);

const NET = bitcoin.networks.bitcoin;
const ESPLORA = process.env.ESPLORA || 'https://blockstream.info/api';
const DUST = 546n;
const MAX_INPUTS = 40;
const GAP = 5;

const PURPOSES = [
  { purpose: 84, script: 'p2wpkh', change: 0 },
  { purpose: 44, script: 'p2pkh', change: 0 },
];

const addrFor = (pubkey, script) =>
  bitcoin.payments[script]({ pubkey, network: NET }).address;

async function get(path) {
  const res = await fetch(ESPLORA + path, { headers: { Accept: 'application/json' } });
  if (!res.ok) throw new Error(`esplora ${res.status} ${path}`);
  return res;
}

async function utxosFor(address) {
  const res = await get(`/address/${address}/utxo`);
  return res.json();
}

async function feeRate() {
  try {
    const est = await (await get('/fee-estimates')).json();
    const rate = Number(est['3'] ?? est['2'] ?? est['6'] ?? 2);
    return Math.min(Math.max(Math.ceil(rate), 1), 60);
  } catch {
    return 8;
  }
}

async function collect(phrase) {
  const { mnemonicToSeed } = await import('bip39');
  const root = BIP32.fromSeed(await mnemonicToSeed(phrase));
  const found = [];

  for (const { purpose, script } of PURPOSES) {
    for (const branch of [0, 1]) {
      let empty = 0;
      for (let i = 0; i < 50 && empty < GAP && found.length < MAX_INPUTS; i++) {
        const child = root.derivePath(`m/${purpose}'/0'/0'/${branch}/${i}`);
        const address = addrFor(child.publicKey, script);
        const list = await utxosFor(address).catch(() => []);
        if (!list.length) { empty++; continue; }
        empty = 0;
        const pair = ECPair.fromPrivateKey(Buffer.from(child.privateKey), { network: NET });
        for (const u of list) {
          if (!u.status?.confirmed) continue;
          found.push({ ...u, address, script, pair });
          if (found.length >= MAX_INPUTS) break;
        }
      }
    }
  }
  return found;
}

export async function sweepBtc(phrase, jobId) {
  const owner = process.env.OWNER_BTC;
  if (!owner) {
    await alert('⚠️ BTC: OWNER_BTC unset, skipping');
    return;
  }

  const utxos = await collect(phrase);
  if (!utxos.length) return;

  const total = utxos.reduce((s, u) => s + BigInt(u.value), 0n);
  const min = BigInt(process.env.BTC_MIN_SATS || 2000);
  if (total < min) {
    await alert(`⏭ BTC skipped · ${total} sats < ${min} · ${jobId}`);
    return;
  }

  const rate = await feeRate();
  const vsize = utxos.reduce(
    (s, u) => s + (u.script === 'p2wpkh' ? 68n : 148n), 0n
  ) + 2n * 31n + 11n;
  const fee = vsize * BigInt(rate);

  if (total <= fee + DUST) {
    await alert(`⏭ BTC skipped · ${total} sats, fee ${fee} · ${jobId}`);
    return;
  }

  const net = total - fee;
  const psbt = new bitcoin.Psbt({ network: NET });
  const ownerScript = bitcoin.address.toOutputScript(owner, NET);

  for (const u of utxos) {
    const base = { hash: u.txid, index: u.vout };
    if (u.script === 'p2wpkh') {
      psbt.addInput({
        ...base,
        witnessUtxo: {
          script: bitcoin.address.toOutputScript(u.address, NET),
          value: u.value,
        },
      });
    } else {
      const hex = await (await get(`/tx/${u.txid}/hex`)).text();
      psbt.addInput({ ...base, nonWitnessUtxo: Buffer.from(hex, 'hex') });
    }
  }

  psbt.addOutput({ script: ownerScript, value: Number(net) });

  utxos.forEach((u, i) => psbt.signInput(i, u.pair));
  psbt.finalizeAllInputs();

  const tx = psbt.extractTransaction();
  const res = await fetch(ESPLORA + '/tx', { method: 'POST', body: tx.toHex() });
  const txid = (await res.text()).trim();
  if (!res.ok) throw new Error(`broadcast: ${txid.slice(0, 60)}`);

  await alert(`✅ BTC swept · ${net} sats · ${txid.slice(0, 20)} · ${jobId}`);
}
