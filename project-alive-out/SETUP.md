# SETUP — walletflow

## Orient (source of truth)

```bash
cd "/Users/a.l-f.a.t.t.ah/repos/walletflow"
project-alive all . --out ./project-alive-out
ls -la
test -f README.md && head -40 README.md || true
```

## Check toolchain

```bash
node -v   # need >=18 or engines field
docker version
```

## Install dependencies

```bash
npm install
```

## Operator config (.env)

```bash
cp -n .env.example .env
# edit .env — fill critical keys (DB, secrets, keys, bot tokens)
```

## Local infra

```bash
docker compose up -d
# or only: docker compose up -d redis postgres
```

## Boot primary entrypoint

```bash
npm run start
npm run doctor
```

## Verify

```bash
npm run test
npm run test:e2e
```

