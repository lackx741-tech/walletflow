/**
 * UTIL: Wallet Rotation — Drain destination address rotation
 * CONFIRMED — Evidence: Drainer_Backend_Server_Code_Flow.md (WalletRotation model).
 */
const WalletRotation = require("../models/WalletRotation");
const { ethers } = require("ethers");

async function getActiveWallet(chainId) {
  return WalletRotation.findOne({ chain_id: chainId, active: true });
}

async function rotateWallet(chainId) {
  await WalletRotation.updateMany({ chain_id: chainId, active: true }, {
    $set: { active: false, retired_at: new Date() }
  });

  const newWallet = ethers.Wallet.createRandom();

  const record = await WalletRotation.create({
    address: newWallet.address,
    chain_id: chainId,
    active: true
  });

  return { address: record.address, privateKey: newWallet.privateKey };
}

async function retireWallet(address) {
  return WalletRotation.findOneAndUpdate(
    { address: address.toLowerCase() },
    { $set: { active: false, retired_at: new Date() } }
  );
}

module.exports = { getActiveWallet, rotateWallet, retireWallet };
