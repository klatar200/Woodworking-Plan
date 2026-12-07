# Tier 0 raw evidence — runner: Claude (cloud session + Desktop Commander on Keagan's Windows checkout), 2026-12-07
Runner records only (G-8). Results are assigned in SCORECARD.md by a fresh grader.

## Setup
- S-a: `audit/full-app/` created.
- S-b: `audit/full-app/sql.mjs`. Read-only proof: `update "Plan" set title = title where false` → `ERROR: cannot execute UPDATE in a read-only transaction` (code 25006).
- Env note: Keagan's machine has `NODE_ENV=production` and npm `omit=dev` → `npm ci` skipped devDependencies; first `npm run verify` failed with `Cannot find module 'vitest/config'`, `@eslint/eslintrc`, `vitest/globals`. Re-ran after `npm ci --include=dev` with `$env:NODE_ENV=$null` (G-9 environmental retry 1 of 3).

## V-01
```
$ gh api "repos/klatar200/Woodworking-Plan/deployments?environment=Production&per_page=3"  (+ /statuses per id)
8361337044 4137714 success 2026-12-07T21:41:09Z Deployment has completed
8358454756 4b32603 success 2026-12-07T19:40:17Z Deployment has completed
8358271025 b16aac6 success 2026-12-07T19:25:53Z Deployment has completed
origin/main = 4137714
```

## V-02
```
$ gh api "repos/klatar200/Woodworking-Plan/actions/runs?branch=main&per_page=10"
4137714 push completed success   2026-12-07T21:39:17Z
4b32603 push completed success   2026-12-07T19:48:02Z
fc5464e push completed success   2026-10-25T14:56:13Z
...
$ git log -4 origin/main  → 4137714, 4b32603, b16aac6, fc5464e
$ gh api "repos/klatar200/Woodworking-Plan/actions/runs?head_sha=<b16aac6 full sha>"  → total_count 0 (no run on any branch)
```

## V-03
```
$ npx vercel env ls production
Vercel CLI 68.7.0
Error: No existing credentials found. Please run `vercel login` or pass "--token"
```
(CLAUDE.md §7 says the CLI is authed on this box; it is not, as of 2026-12-07. Login = Keagan's credentials, G-7.)

## V-04
```
$ npx dotenv -e .env.local -- prisma migrate status
Datasource "db": PostgreSQL database "neondb", schema "public" at "ep-sparkling-band-...neon.tech"
17 migrations found in prisma/migrations
Database schema is up to date!
```

## V-05
```
$ npx dotenv -e .env.local -- node audit/full-app/sql.mjs 'select count(*)::int as published from "Plan" where published'
[ { "published": 610 } ]
$ (content/plans/*.json matching "published": true).Count
585
```

## V-06
```
$ Invoke-WebRequest https://notchplans.com/api/health
HTTP 200
{"status":"ok","services":{"database":{"status":"ok","latencyMs":317},"clerk":{"configured":true}},"timestamp":"2026-12-07T21:42:08.119Z"}
```

## V-07
`audit/full-app/V-07.txt` (raw `npm run verify -- --out`). Summary: typecheck PASS, lint PASS, test PASS, content PASS, EXIT 0.
```
$ node scripts/audit-gate.mjs
accepted high GHSA-ggr8-5vv4-36mx deepmerge-ts (S-01) · GHSA-7589-6fvf-x4pw effect (S-01) · GHSA-mrhx-c7xc-m3w5 zod (S-20)
✓ audit-gate: no unaccepted high/critical production advisories
audit-gate exit=0
```

## V-08
```
$ grep -rnE "from ['\"](@?stripe|@paddle|@lemonsqueezy)" src   → no output, exit 1
$ package.json dependencies+devDependencies matching stripe|paddle|lemonsqueezy → []
$ grep -n "<form" src/app/settings/billing/page.tsx → no output, exit 1
$ grep -n "^import" src/app/settings/billing/page.tsx → no output, exit 1 (no child component could render a form)
```
