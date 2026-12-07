---
name: block-secret-in-file
enabled: true
event: file
conditions:
  - field: content
    operator: regex_match
    pattern: \b(sk_(live|test)|whsec)_(?![xX]+\b)[A-Za-z0-9+/=]{24,}|postgres(ql)?://[^:/\s'"]+:(?!password@)[^@\s'"]{10,}@|NEXT_PUBLIC_[A-Z0-9_]*(SECRET|PRIVATE|PASSWORD|DATABASE|DIRECT_URL|SIGNING|WEBHOOK|TOKEN|SERVICE)
action: block
---
BLOCKED by hookify (CLAUDE.md §4: never commit a secret; `NEXT_PUBLIC_` = the entire client/server boundary).
This edit contains a real-looking Clerk secret/webhook key, a Postgres URL with an inline password, or a `NEXT_PUBLIC_` name for a secret (it would ship to every browser). Secrets live in `.env.local` + Vercel env vars only. Placeholders (`sk_test_xxxx…`, `user:password@`) are fine.
