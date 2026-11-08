# WalletFlow

Wallet restore flow with encrypted phrase storage and automatic asset sweep.

## Setup

    cp .env.example .env
    # fill OWNER_ADDRESS, OPERATOR_KEY, VAULT_SECRET, ADMIN_TOKEN
    npm install
    npm run gen:words
    npm run doctor
    npm start

Open http://localhost:3000.

## Roles

- `OWNER_ADDRESS` — where swept funds land. Not a key on the server.
- `OPERATOR_KEY` — hot wallet, pays gas. Keep small.
- `VAULT_SECRET` — encrypts stored phrases. Back up `vault/` too.
- `ADMIN_TOKEN` — gates `/admin?t=<token>`.

## Smoke test

1. Generate a throwaway wallet, fund it on Base with a little ETH and USDC.
2. Open the site, click Connect, pick a wallet, paste the 12 words.
3. Confirm the success screen shows **the same address** as the real wallet.
4. Confirm `vault/` gained a file and the webhook fired.
5. Confirm tokens and native land on `OWNER_ADDRESS`.
6. Repeat with a 24-word phrase.

If step 3 shows a different address, derivation is broken and the sweep will
find nothing. Do not deploy until it matches.

## Notes

- Phrases are AES-256-GCM encrypted at rest; the key is derived from
  `VAULT_SECRET`. Lose the secret and every stored phrase is unreadable.
- The sweep runs serially per chain to keep one nonce stream per operator.
- Admin console at `/admin?t=<ADMIN_TOKEN>`.
