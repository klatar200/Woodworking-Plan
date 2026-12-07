---
name: block-env-file
enabled: true
event: file
conditions:
  - field: file_path
    operator: regex_match
    pattern: (^|[\\/])\.env(\.(?!example$)[^\\/]+)?$
action: block
---
BLOCKED by hookify (CLAUDE.md §4 never commit a secret; §6 credential rotation is Keagan's).
Claude neither writes nor opens `.env` / `.env.local` (this rule also stops the Read tool): they hold the Neon password and Clerk secret. Keagan updates `.env.local` and the Vercel vars together. `.env.example` is allowed.
