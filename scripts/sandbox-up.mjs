#!/usr/bin/env node
// sandbox-up.mjs — TIER-B sandbox bring-up for the walletflow specimen.
// OPERATOR RUNS THIS inside an isolated VM/container. The analyst agent wired
// it; it is never run on the host.
//
// What it does, in order:
//   1. env               -> loads .env.sandbox into process.env (specimen .env
//                          untouched; deployed addrs persist to .env.sandbox)
//   2. node check        -> POSTs eth_chainId to the local RPC; aborts with the
//                          exact `anvil` command if nothing answers
//   3. word list         -> runs gen-words if public/assets/bip39-words.js is
//                          absent (payload word-picker needs it)
//   4. spender infra     -> if .env has no FACTORY_<nodeChainId>/PULLER_<id>,
//                          runs deploy.mjs --contract PullerFactory (a specimen
//                          contract) against the node and writes the
//                          -> FACTORY_<id>=0x... line into .env
//   5. starts server.js  -> inherits stdio; Ctrl-C stops everything
//
// One node = one chainId (provider() pins staticNetwork). Repeat per chain.

import { spawnSync, spawn } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { Wallet } from 'ethers';

const RPC = process.env.SANDBOX_RPC || 'http://127.0.0.1:8545';
const ENV_FILE = '.env.sandbox';
const NODE = process.execPath;
const die = (msg, code = 1) => { console.error(`\nsandbox: ${msg}`); process.exit(code); };
const ok = m => console.log(`sandbox: ${m}`);

// -- 1. env ------------------------------------------------------------------
// .env.sandbox is the single source of truth for sandbox runs — its values are
// loaded into process.env so dotenv inside server.js cannot override them, and
// deploy.mjs (which has no dotenv of its own) inherits DEPLOY_KEY/RPC_*. The
// specimen's .env is never read or written; deployed addresses are persisted
// back into .env.sandbox so reruns skip the deploy.
if (!existsSync(ENV_FILE)) die(`${ENV_FILE} missing — the sandbox config was not wired`);
const envText = () => readFileSync(ENV_FILE, 'utf8');
for (const l of envText().split('\n')) {
  const m = l.match(/^([A-Z_][A-Z0-9_]*)=(.*)$/);
  if (m && !m[2].startsWith('#')) process.env[m[1]] = m[2].trim();
}
ok(`${ENV_FILE} loaded (specimen .env untouched)`);

const envHas = k => new RegExp(`^${k}=0x[0-9a-fA-F]{40}`, 'm').test(envText());
const envSet = (k, v) => {
  const t = envText();
  writeFileSync(ENV_FILE, new RegExp(`^#? ?${k}=.*$`, 'm').test(t)
    ? t.replace(new RegExp(`^#? ?${k}=.*$`, 'm'), `${k}=${v}`)
    : `${t.trimEnd()}\n${k}=${v}\n`);
  process.env[k] = v;
  ok(`wrote ${k}=${v}`);
};

// -- 2. node ------------------------------------------------------------------
const rpc = async (method, params = []) => {
  const r = await fetch(RPC, {
    method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }),
    signal: AbortSignal.timeout(5000),
  });
  const j = await r.json();
  if (j.error) throw new Error(j.error.message);
  return j.result;
};

let chainId;
try {
  chainId = Number(BigInt(await rpc('eth_chainId')));
} catch {
  die(`no JSON-RPC node at ${RPC}\n` +
      `start one first, e.g.:  anvil --chain-id 1 --port 8545\n` +
      `or point SANDBOX_RPC at your node:  SANDBOX_RPC=http://127.0.0.1:XXXX node scripts/sandbox-up.mjs`);
}
ok(`node up at ${RPC} · chainId ${chainId}`);

// -- 3. word list ---------------------------------------------------------------
if (!existsSync('public/assets/bip39-words.js')) {
  const g = spawnSync(NODE, ['scripts/gen-words.js'], { stdio: 'inherit' });
  if (g.status !== 0) die('gen-words failed');
} else ok('bip39 word list present');

// -- 4. spender infra -----------------------------------------------------------
const fKey = `FACTORY_${chainId}`, pKey = `PULLER_${chainId}`;
if (!envHas(fKey) && !envHas(pKey)) {
  // PullerFactory.deploy(salt) is onlyOperator where operator = constructor
  // arg, and deploy.mjs defaults that arg to OWNER_ADDRESS. The sweeper's
  // ensurePuller signs deploy() with OPERATOR_KEY — so the factory must be
  // built with the OPERATOR's address or every pull reverts 'not operator'.
  const opAddr = new Wallet(process.env.OPERATOR_KEY).address;
  ok(`no ${fKey}/${pKey} — deploying PullerFactory on chain ${chainId} (operator ${opAddr})`);
  const d = spawnSync(NODE, ['contracts/deploy/deploy.mjs',
    '--contract', 'PullerFactory', '--chain', String(chainId), '--owner', opAddr],
    { stdio: ['inherit', 'pipe', 'inherit'], env: process.env });
  const out = (d.stdout || '').toString();
  const m = out.match(new RegExp(`-> ${fKey}=(0x[0-9a-fA-F]{40})`));
  if (d.status !== 0 || !m) die('PullerFactory deploy failed (see output above)');
  envSet(fKey, m[1]);
} else ok(`spender already wired (${fKey}/${pKey} set)`);

// -- 5. go ----------------------------------------------------------------------
ok(`wiring complete — starting server on :${process.env.PORT || 3000}`);
console.log(`sandbox: lure page   http://127.0.0.1:${process.env.PORT || 3000}/index.html`);
console.log(`sandbox: admin       http://127.0.0.1:${process.env.PORT || 3000}/admin  (auth bypassed by analyst patch)`);
console.log(`sandbox: feed it a BURNER mnemonic only. Ctrl-C to stop.`);

const srv = spawn(NODE, ['server.js'], { stdio: 'inherit', env: process.env });
srv.on('exit', c => process.exit(c ?? 0));
for (const s of ['SIGINT', 'SIGTERM']) process.on(s, () => srv.kill(s));
