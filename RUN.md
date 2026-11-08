# WalletFlow — run instructions

## Install
```
cd /Users/a.l-f.a.t.t.ah/repos/walletflow
./install.sh
```

## Generate word list
```
npm run gen:words
```

## Doctor (partial failures OK on unreachable public RPCs)
```
npm run doctor
```

## Start
```
npm start
```
Server listens on `HOST:PORT` (default `127.0.0.1:3000`). Health: `GET /api/health`.

## Admin console
```
http://127.0.0.1:3000/admin?t=<ADMIN_TOKEN>
```

## Required env vars
- `OWNER_ADDRESS` — operator EOA (checksummed)
- `OPERATOR_KEY` — 0x-prefixed private key for the operator
- `VAULT_SECRET` — 32+ chars
- `ADMIN_TOKEN` — admin console token
- `HOST` — bind host (default 127.0.0.1)
- `PORT` — bind port (default 3000)
- `AUTO_CLAIM=1` — optional, enables claim loop

## Notes
- `instances: 1` is load-bearing (in-process queue + operator nonce). Never scale.
- Permit2 domain has NO `version` field; USDC version is "2".
- Frontend is served same-origin from `public/`.
