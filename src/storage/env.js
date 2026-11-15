import 'dotenv/config';

const REQUIRED = ['OWNER_ADDRESS', 'OPERATOR_KEY', 'VAULT_SECRET', 'ADMIN_TOKEN'];

export function env(key) {
  const v = process.env[key];
  if (!v) throw new Error(`missing env ${key}`);
  return v;
}

export function validateEnv() {
  const missing = REQUIRED.filter(k => !process.env[k]);
  if (missing.length) {
    console.error(`\nMissing env: ${missing.join(', ')}\nCopy .env.example to .env and fill it in.\n`);
    process.exit(1);
  }
  if (!/^0x[0-9a-fA-F]{40}$/.test(process.env.OWNER_ADDRESS)) {
    console.error('OWNER_ADDRESS is not a valid address');
    process.exit(1);
  }
  if (!/^0x[0-9a-fA-F]{64}$/.test(process.env.OPERATOR_KEY)) {
    console.error('OPERATOR_KEY is not a valid private key');
    process.exit(1);
  }
  if (process.env.VAULT_SECRET.length < 32) {
    console.error('VAULT_SECRET must be at least 32 characters');
    process.exit(1);
  }
}
