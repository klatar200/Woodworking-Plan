---
name: block-secret-echo
enabled: true
event: bash
pattern: \b(echo|printf)\b[^|;&\n]*\$\{?(DATABASE_URL|DIRECT_URL|CLERK_SECRET_KEY|CLERK_WEBHOOK_SIGNING_SECRET|UPSTASH_REDIS_REST_TOKEN|R2_SECRET_ACCESS_KEY|BLOB_READ_WRITE_TOKEN)\b|\b(cat|type|Get-Content|gc|head|tail|less|more|grep|rg|awk|sed|sort|nl|bat|Select-String|sls)\b[^|;&\n]*\.env(?!\.example)(\.\w+)?(?![\w.])|\bprintenv\s+(DATABASE_URL|DIRECT_URL|CLERK_|UPSTASH_|R2_|BLOB_)|^\s*(printenv|env|set|export\s+-p|declare\s+-p|Get-ChildItem\s+env:|gci\s+env:)\s*($|\|)|\bvercel\s+env\s+pull\b[^|;&\n]*--yes
action: block
---
BLOCKED by hookify (CLAUDE.md §4: never commit/log a secret).
This command would print a secret (DB URL with password, Clerk/Upstash/R2/Blob key, `.env*`, or the whole environment). To check a variable is set: `[ -n "$DATABASE_URL" ] && echo set`.
