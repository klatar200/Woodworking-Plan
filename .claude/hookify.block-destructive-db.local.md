---
name: block-destructive-db
enabled: true
event: bash
pattern: \bmigrate\s+reset\b|\bdb[\s:]+push\b[^|;&\n]*--(force-reset|accept-data-loss)|reset-plans-db\.mjs[^|;&\n]*--yes|swap-catalog\.mjs[^|;&\n]*--yes|\b(DROP\s+(TABLE|SCHEMA|DATABASE)\b|TRUNCATE\s+(TABLE\b|"))
action: block
---
BLOCKED by hookify (CLAUDE.md §4 irreversible data ⇒ escalate; §6 Neon).
Dev and prod share ONE Neon branch (`sparkling-band`) during dev: this command would wipe or rewrite PRODUCTION data (migrate reset, db push data loss, reset-plans-db / swap-catalog with --yes, DROP/TRUNCATE).
Stop, state the recommended option + why to Keagan, record it in DECISIONS_LOG, and let him run it. Dry runs (no --yes) are fine.
