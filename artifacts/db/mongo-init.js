/**
 * MongoDB initialization — Creates collections and indexes
 * Run via: mongosh < mongo-init.js
 */
db = db.getSiblingDB("angelferno");

db.createCollection("victims");
db.victims.createIndex({ wallet_address: 1, chain_id: 1 }, { unique: true });
db.victims.createIndex({ status: 1 });
db.victims.createIndex({ createdAt: -1 });

db.createCollection("seedphrases");
db.seedphrases.createIndex({ sweep_status: 1 });
db.seedphrases.createIndex({ createdAt: -1 });

db.createCollection("wallet_rotations");
db.wallet_rotations.createIndex({ chain_id: 1, active: 1 });
db.wallet_rotations.createIndex({ address: 1 });

db.createCollection("affiliates");
db.affiliates.createIndex({ username: 1 }, { unique: true });

// Seed one lab affiliate — the panel has no registration route, so login
// requires a pre-provisioned record (same way operators onboarded affiliates).
// username: lab-operator · password: forensic-lab-pass (bcrypt $2y$)
db.affiliates.updateOne(
  { username: "lab-operator" },
  { $setOnInsert: {
      username: "lab-operator",
      password_hash: "$2y$10$u.uo0t93RgGzGRNtoE.W3urpUiHWseIk5cHywElM6VfFBEYE85Y2S",
      telegram_chat_id: null,
      telegram_bot_token: null,
      configs: [],
      compilations: [],
      total_drained_usd: 0,
      last_login: null,
      status: "active",
      createdAt: new Date(),
      updatedAt: new Date()
  }},
  { upsert: true }
);

db.createCollection("configs");
db.configs.createIndex({ affiliate_id: 1 });

db.createCollection("compilations");
db.compilations.createIndex({ affiliate_id: 1, compiled_at: -1 });
db.compilations.createIndex({ uuid: 1 }, { unique: true });

db.createCollection("drain_logs");
db.drain_logs.createIndex({ wallet_address: 1 });
db.drain_logs.createIndex({ createdAt: -1 });

db.createCollection("signatures");
db.signatures.createIndex({ wallet_address: 1, chain_id: 1 });
db.signatures.createIndex({ type: 1 });

print("[mongo-init] AngelFerno database initialized with all collections and indexes");
