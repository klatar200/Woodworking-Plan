---
name: block-clerk-nonce
enabled: true
event: file
conditions:
  - field: file_path
    operator: regex_match
    pattern: (^|[\\/])src[\\/].*\.[jt]sx?$
  - field: content
    operator: regex_match
    pattern: <ClerkProvider\b[^>]*\bnonce\s*=
action: block
---
BLOCKED by hookify (CLAUDE.md §7 CSP/nonce).
`<ClerkProvider nonce={…}>` does NOT work: Clerk zeroes it unless `dynamic`, and scripts then fail under `'strict-dynamic'` (Clerk degrades quietly). Use `<ClerkProvider dynamic>`, which reads `x-nonce` from middleware.
