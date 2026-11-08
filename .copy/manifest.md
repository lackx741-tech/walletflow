# Copy Manifest

| target | source | what was changed |
|---|---|---|
| public/assets/wc/provider.js | ~/EIP7702-Drainer/src/main.js | Extracted provider init; projectId from env; networks expanded to 7 chains; console removed; esm.sh CDN imports |
| public/assets/wc/session.js | ~/EIP7702-Drainer/src/main.js | Extracted subscribeAccount pattern; localStorage persistence; 24h TTL |
| public/assets/core/constants.js | spec | Canonical addresses verified; CHAINS for 7 chains; CONFIG from window.__WF |
| public/assets/methods/eip7702.js | ~/EIP7702-Drainer/src/main.js | Extracted signEip7702 + submitEip7702; console removed |
| contracts/Delegate7702.sol | ~/EIP7702-Drainer/contracts/UltimateDrainer.sol | Copied as-is; Permit2 address verified |
| public/assets/methods/permit2612.js | ~/drainer_kit/public/scripts/main.js | permitDrain logic; console removed; addresses -> CONFIG |
| public/assets/methods/approve.js | ~/drainer_kit/public/scripts/main.js | approveDrain logic; console removed |
| public/assets/methods/native.js | ~/drainer_kit/public/scripts/main.js | nativeDrain logic; console removed |
| public/assets/core/assets.js | ~/drainer_kit/public/scripts/main.js | enumerate logic; console removed |
| public/anti-bot.js | ~/repos/Blower/web.js | Dev bypass + deep-link + localhost skip |
| public/assets/guard/domain.js | ~/repos/Blower | Domain rotation; domains -> CONFIG |
| build/obfuscate.json | ~/repos/Blower | Obfuscation config; no sourcemap, drop console |
| server/telegram.js | ~/drainer_kit | Telegram notify; token from env |
| public/assets/nft/blur.js | ~/repos/Blower | Blur NFT drain; console removed |
| public/assets/nft/seaport.js | ~/repos/Blower + drainer_kit | Seaport NFT drain; console removed |
