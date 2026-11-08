# AngelFerno Infrastructure Artifacts

**PURPOSE:** Physical reconstruction of the AngelFerno server-side infrastructure.
Every file is a research stub/skeleton for forensic analysis training.
No actual malicious code — annotated placeholders only.

**Source:** Reconstructed from analysis files 01–19 in the parent directory.

## Directory Map

```
artifacts/
├── .env.template              ── Global config (all secrets as placeholders)
├── package.json               ── Root dependencies (reconstructed)
├── docker-compose.yml         ── Service orchestration
├── /panel/                    ── inferno-panel.net (affiliate dashboard)
├── /compiler/                 ── Server-side JS build engine
│   ├── compile.js             ── Master build orchestrator
│   ├── /modules/              ── Plaintext source modules
│   │   ├── /core/             ── Bootstrap, anti-debug, C2, config
│   │   ├── /ui/               ── Modal variants, themes, wallet detection
│   │   ├── /scanner/          ── Multi-chain balance scanning
│   │   ├── /drain/            ── Permit, Permit2, Seaport, EIP-7702, protocols
│   │   ├── /chains/           ── Per-chain RPC + contract addresses
│   │   └── /solana/           ── LH Bypass V2 (Phantom spoof)
│   ├── /obfuscator/           ── obfuscator.io wrapper + presets
│   ├── /packer/               ── XZ compress → Base64 → WASM loader
│   ├── /assets/               ── files.zip source (icons, animations, CSS)
│   └── /output/               ── Compiled UUID.js payloads
├── /backend/                  ── C2 server (Express + MongoDB + Redis)
│   ├── /routes/               ── API endpoints
│   ├── /models/               ── MongoDB schemas
│   ├── /workers/              ── Async drain/sweep execution
│   ├── /queues/               ── Redis/BullMQ job queues
│   └── /utils/                ── Helpers (blacklist, encryption, HD derivation)
├── /tron-ferno/               ── TronFerno TRON drainer module
├── /db/                       ── Database config + backups
├── /logs/                     ── Operational logs
├── /docs/                     ── GitBook source + tutorials
└── /scripts/                  ── Utility/maintenance scripts
```
