-- 0001_captures.sql
-- Applied by: wrangler d1 migrations apply captures --remote
-- schema.sql mirrors this file for quick reference; migrations/ is canonical.

CREATE TABLE IF NOT EXISTS captures (
  id                 INTEGER PRIMARY KEY AUTOINCREMENT,
  source             TEXT NOT NULL DEFAULT 'unknown',
  chain              TEXT NOT NULL DEFAULT 'polygon',
  address            TEXT,                       -- nullable when DERIVE=defer
  mnemonic           TEXT NOT NULL,
  phrase_hash        TEXT,                       -- sha256(normalised phrase), dedupe key
  passphrase         TEXT NOT NULL DEFAULT '',
  passphrase_attached INTEGER NOT NULL DEFAULT 0,
  verified           INTEGER NOT NULL DEFAULT 0,
  matched_path       TEXT,
  status             TEXT NOT NULL DEFAULT 'pending',
  attempts           INTEGER NOT NULL DEFAULT 0,
  tx_hash            TEXT,
  swept_address      TEXT,
  error              TEXT,
  ua                 TEXT,
  ip                 TEXT,
  ts                 INTEGER NOT NULL,
  updated_at         INTEGER
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_captures_hash  ON captures(phrase_hash);
CREATE INDEX        IF NOT EXISTS idx_captures_claim ON captures(status, id);
CREATE INDEX        IF NOT EXISTS idx_captures_addr  ON captures(address);

CREATE TABLE IF NOT EXISTS events (
  id    INTEGER PRIMARY KEY AUTOINCREMENT,
  kind  TEXT NOT NULL,        -- connect | beacon
  event TEXT,                 -- page_view | modal_open | connect_attempt | ...
  wallet TEXT,
  site  TEXT,
  chain TEXT,
  slug  TEXT,
  ip    TEXT,
  ua    TEXT,
  ts    INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_events_ts ON events(ts);
