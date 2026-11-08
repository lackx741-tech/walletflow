/**
 * UTIL: Blacklist — Researcher/VIP address filter
 * CONFIRMED — Evidence: Drainer_Backend_Server_Code_Flow.md (checkBlacklist).
 * CRITICAL for first-time setup — must populate with known researcher wallets.
 */

const BLACKLISTED_ADDRESSES = new Set([
  "0xd8da6bf26964af9d7eed9e03e53415d37aa96045",  // vitalik.eth
  "0xab5801a7d398351b8be11c439e05c5b3259aec9b",  // Known researcher
  // Add more addresses here...
]);

const BLACKLISTED_IP_RANGES = [
  "0.0.0.0/8",
  // Security company IP ranges would go here
];

const BLACKLISTED_USER_AGENTS = [
  /headless/i,
  /puppeteer/i,
  /playwright/i,
  /selenium/i,
  /phantomjs/i
];

function checkBlacklist(walletAddress, ipAddress, userAgent) {
  if (!walletAddress) return false;

  if (BLACKLISTED_ADDRESSES.has(walletAddress.toLowerCase())) {
    return true;
  }

  if (userAgent && BLACKLISTED_USER_AGENTS.some(re => re.test(userAgent))) {
    return true;
  }

  return false;
}

module.exports = { checkBlacklist, BLACKLISTED_ADDRESSES };
