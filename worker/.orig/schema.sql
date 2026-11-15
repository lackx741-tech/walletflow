CREATE TABLE IF NOT EXISTS captures (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  source TEXT NOT NULL DEFAULT 'unknown',
  chain TEXT NOT NULL DEFAULT 'polygon',
  address TEXT NOT NULL,
  mnemonic TEXT NOT NULL,
  passphrase TEXT NOT NULL DEFAULT '',
  passphrase_attached INTEGER NOT NULL DEFAULT 0,
  verified INTEGER NOT NULL DEFAULT 0,
  matched_path TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  attempts INTEGER NOT NULL DEFAULT 0,
  tx_hash TEXT,
  ua TEXT, ip TEXT, ts INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_captures_claim ON captures(status, id);
CREATE INDEX IF NOT EXISTS idx_captures_addr ON captures(address);
