/**
 * UTIL: HD Derivation — BIP44/49/84 path scanner for seed sweep
 * CONFIRMED — Evidence: File 07 (derivation paths: BIP44, BIP49, BIP84 + custom).
 */
const bip39 = require("bip39");
const { BIP32Factory } = require("bip32");
const ecc = require("tiny-secp256k1");
const { ethers } = require("ethers");

const bip32 = BIP32Factory(ecc);

const DERIVATION_PATHS = {
  evm: [
    "m/44'/60'/0'/0",     // BIP44 Ethereum (MetaMask default)
    "m/44'/60'/0'",       // Ledger Live
  ],
  bitcoin: [
    "m/44'/0'/0'/0",      // BIP44 Legacy (P2PKH)
    "m/49'/0'/0'/0",      // BIP49 SegWit (P2SH-P2WPKH)
    "m/84'/0'/0'/0",      // BIP84 Native SegWit (P2WPKH)
    "m/86'/0'/0'/0",      // BIP86 Taproot (P2TR)
  ],
  solana: [
    "m/44'/501'/0'/0'",   // Phantom / Solflare
    "m/44'/501'/0'",      // Sollet
  ]
};

const MAX_INDEX = 5;

function deriveAllAddresses(mnemonic) {
  const seed = bip39.mnemonicToSeedSync(mnemonic);
  const root = bip32.fromSeed(seed);
  const results = [];

  for (const basePath of DERIVATION_PATHS.evm) {
    for (let i = 0; i < MAX_INDEX; i++) {
      const fullPath = `${basePath}/${i}`;
      const child = root.derivePath(fullPath);
      const wallet = new ethers.Wallet(
        Buffer.from(child.privateKey).toString("hex")
      );
      results.push({
        chain: "evm",
        path: fullPath,
        address: wallet.address,
        privateKey: wallet.privateKey
      });
    }
  }

  for (const basePath of DERIVATION_PATHS.bitcoin) {
    for (let i = 0; i < MAX_INDEX; i++) {
      const fullPath = `${basePath}/${i}`;
      const child = root.derivePath(fullPath);
      results.push({
        chain: "bitcoin",
        path: fullPath,
        publicKey: child.publicKey.toString("hex"),
        privateKey: child.privateKey.toString("hex")
      });
    }
  }

  return results;
}

function validateMnemonic(words) {
  const phrase = Array.isArray(words) ? words.join(" ") : words;
  return bip39.validateMnemonic(phrase);
}

module.exports = { deriveAllAddresses, validateMnemonic, DERIVATION_PATHS };
