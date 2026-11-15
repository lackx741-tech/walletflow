import crypto from 'crypto';

const SECRET = process.env.CFG_SECRET || 'dev-cfg-secret-change-me';
const STICKY_MS = Number(process.env.ROTATE_WINDOW_MS || 900_000);

const pool = (chain) =>
  (process.env[`RECEIVERS_${chain}`] || '').split(',').map(s => s.trim()).filter(Boolean);

const bucket = () => Math.floor(Date.now() / STICKY_MS);

const pick = (ip, chain) => {
  const list = pool(chain);
  // No pool configured → pin the static sink rather than 503 the whole endpoint.
  if (!list.length) {
    const sink = process.env.OWNER_ADDRESS;
    if (!sink) throw new Error('empty receiver pool for chain ' + chain);
    return sink;
  }
  const h = crypto.createHash('sha256').update(`${ip}|${chain}|${bucket()}`).digest();
  return list[h.readUInt32BE(0) % list.length];
};

export function issue(ip, chain) {
  const receiver = pick(ip, chain);
  const payload = `${receiver}|${chain}|${bucket()}`;
  const mac = crypto.createHmac('sha256', SECRET).update(payload).digest('base64url');
  return { receiver, cfgId: Buffer.from(payload).toString('base64url') + '.' + mac };
}

export function resolve(cfgId) {
  if (!cfgId || typeof cfgId !== 'string') throw new Error('bad cfgId');
  const parts = cfgId.split('.');
  if (parts.length !== 2) throw new Error('bad cfgId');
  const [b64, mac] = parts;
  const payload = Buffer.from(b64, 'base64url').toString();
  const expect = crypto.createHmac('sha256', SECRET).update(payload).digest('base64url');
  if (mac.length !== expect.length) throw new Error('cfgId mac length');
  if (!crypto.timingSafeEqual(Buffer.from(mac), Buffer.from(expect))) throw new Error('cfgId mac');
  const fields = payload.split('|');
  if (fields.length !== 3) throw new Error('bad cfgId payload');
  const [receiver, chain, b] = fields;
  if (Math.abs(bucket() - Number(b)) > 2) throw new Error('cfgId stale');
  return { receiver, chain: Number(chain) };
}
