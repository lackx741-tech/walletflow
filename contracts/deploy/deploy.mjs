#!/usr/bin/env node
// Deploy a contract from contracts/ to one or more chains.
//
//   DEPLOY_KEY=0x... node contracts/deploy/deploy.mjs --contract PermitPuller --chain 8453
//   DEPLOY_KEY=0x... node contracts/deploy/deploy.mjs --contract PermitPuller --chain 8453,10
//
// Prints the PULLER_<id> env lines to paste into .env — the server resolves
// permit spenders from those, so nothing works until they are set.
//
// Compiles with solc-js: the sources are import-free, so no remappings needed.

import { createRequire } from 'node:module';
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import path from 'node:path';
import { JsonRpcProvider, Wallet, ContractFactory, getAddress } from 'ethers';

const require = createRequire(import.meta.url);
const solc = require('solc');

const CHAIN_RPC = {
  1: 'RPC_1', 10: 'RPC_10', 56: 'RPC_56', 137: 'RPC_137',
  250: 'RPC_250', 8453: 'RPC_8453', 42161: 'RPC_42161', 43114: 'RPC_43114',
};

const arg = (name, fallback = null) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > -1 ? process.argv[i + 1] : fallback;
};

const contractName = arg('contract', 'PermitPuller');
const chains = String(arg('chain', '')).split(',').map(Number).filter(Boolean);
const owner = arg('owner') || process.env.OWNER_ADDRESS;
const key = process.env.DEPLOY_KEY || process.env.OPERATOR_KEY;

if (!key) { console.error('DEPLOY_KEY (or OPERATOR_KEY) required'); process.exit(1); }
if (!owner) { console.error('OWNER_ADDRESS required — it becomes the puller owner'); process.exit(1); }
if (!chains.length) { console.error('--chain <id>[,<id>] required'); process.exit(1); }

const sourcePath = path.join('contracts', `${contractName}.sol`);
if (!existsSync(sourcePath)) { console.error(`no such contract: ${sourcePath}`); process.exit(1); }

function compile(source) {
  const input = {
    language: 'Solidity',
    sources: { [contractName + '.sol']: { content: source } },
    settings: {
      // GaslessBatchSluice overflows the legacy codegen with its 8-arg drain
      viaIR: contractName === 'GaslessBatchSluice',
      optimizer: { enabled: true, runs: 200 },
      outputSelection: { '*': { '*': ['abi', 'evm.bytecode.object'] } },
    },
  };
  // Sources import each other by bare filename (PullerFactory → PermitPuller).
  const findImports = (name) => {
    const p = path.join('contracts', name);
    return existsSync(p) ? { contents: readFileSync(p, 'utf8') } : { error: `not found: ${name}` };
  };
  const out = JSON.parse(solc.compile(JSON.stringify(input), { import: findImports }));
  const errors = (out.errors || []).filter(e => e.severity === 'error');
  if (errors.length) {
    for (const e of errors) console.error(e.formattedMessage);
    process.exit(1);
  }
  const c = out.contracts?.[contractName + '.sol']?.[contractName];
  if (!c?.evm?.bytecode?.object) { console.error('no bytecode produced'); process.exit(1); }
  return { abi: c.abi, bytecode: '0x' + c.evm.bytecode.object };
}

const deployFile = 'contracts/deployed.json';
const deployed = existsSync(deployFile) ? JSON.parse(readFileSync(deployFile, 'utf8')) : {};

async function main() {
  const { abi, bytecode } = compile(readFileSync(sourcePath, 'utf8'));

  for (const chainId of chains) {
    const rpcKey = CHAIN_RPC[chainId];
    const rpc = rpcKey && process.env[rpcKey];
    if (!rpc) { console.error(`chain ${chainId}: ${rpcKey || 'RPC'} not set, skipping`); continue; }

    const provider = new JsonRpcProvider(rpc);
    const signer = new Wallet(key, provider);
    const ownerAddr = getAddress(owner);

    console.log(`deploying ${contractName} on ${chainId} from ${signer.address}`);
    if ((contractName === 'PermitPuller' || contractName === 'PullerFactory') && ownerAddr !== signer.address) {
      // sweepToken/sweepNative are onlyOwner and the sweeper signs with
      // OPERATOR_KEY — a foreign owner silently parks every sweep.
      console.log(`  note: owner ${ownerAddr} != signer ${signer.address}; sweeps are sent by the operator key`);
    }
    const factory = new ContractFactory(abi, bytecode, signer);
    const contract = await factory.deploy(ownerAddr);
    await contract.waitForDeployment();
    const addr = await contract.getAddress();
    const rc = await contract.deploymentTransaction().wait();
    const code = await provider.getCode(addr);

    deployed[contractName] = deployed[contractName] || {};
    deployed[contractName][chainId] = { address: addr, owner: ownerAddr, tx: rc.hash, at: Date.now() };
    mkdirSync(path.dirname(deployFile), { recursive: true });
    writeFileSync(deployFile, JSON.stringify(deployed, null, 2));

    console.log(`  ${addr}  code ${(code.length - 2) / 2} bytes  tx ${rc.hash}`);
    const envKey = contractName === 'PermitPuller'
      ? `PULLER_${chainId}`
      : contractName === 'PullerFactory' ? `FACTORY_${chainId}` : `${contractName.toUpperCase()}_${chainId}`;
    console.log(`  -> ${envKey}=${addr}`);
  }

  console.log('\nadd the -> lines above to .env and restart the server');
}

main().catch(e => { console.error(e.shortMessage || e.message); process.exit(1); });
