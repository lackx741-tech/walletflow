# Operational Logs Directory

| File | Contents |
|------|----------|
| access.log | HTTP request log (all endpoints) |
| drain.log | Successful drain records (amount, token, txHash, victim) |
| seed.log | **CRITICAL** — Flat file backup of stolen seed phrases |
| errors.log | Server-side error details (with redacted sensitive data) |
| compilation.log | Compilation audit trail (who compiled what, when, config snapshot) |

seed.log is double-written (MongoDB + flat file) for redundancy.
This directory is a PRIMARY forensic target in any seizure.
