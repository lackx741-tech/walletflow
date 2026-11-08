/**
 * SCRIPT: Rotate Wallets — Cron job to rotate drain destination addresses
 * CONFIRMED — Evidence: WalletRotation model, file 19.
 * Run via: npm run rotate-wallets (or cron)
 */
require("dotenv").config();
const mongoose = require("mongoose");
const { rotateWallet, getActiveWallet } = require("../backend/utils/wallet-rotation");

const CHAINS = [1, 56, 42161, 137, 10, 8453];

async function main() {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log("[rotate-wallets] Connected to MongoDB");

  for (const chainId of CHAINS) {
    const current = await getActiveWallet(chainId);
    if (current) {
      console.log(`[chain ${chainId}] Current: ${current.address}`);
    }

    const fresh = await rotateWallet(chainId);
    console.log(`[chain ${chainId}] Rotated → ${fresh.address}`);
  }

  await mongoose.disconnect();
  console.log("[rotate-wallets] Done");
}

main().catch(err => {
  console.error("[rotate-wallets] Error:", err.message);
  process.exit(1);
});
