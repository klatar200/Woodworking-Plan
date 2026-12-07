# Full-app audit SCORECARD — graded by fresh-context grader, 2026-12-07

## Tier 0

- V-01 | PASS | evidence: audit/full-app/tier0-evidence.md:9-16 (§V-01) | Latest Production deployment `4137714` state `success` and `origin/main` = `4137714`: same SHA.
- V-02 | FAIL (P1) | evidence: audit/full-app/tier0-evidence.md:18-27 (§V-02) | The last 3 `main` SHAs are `4137714`, `4b32603`, `b16aac6`. `b16aac6` has no run on any branch (`head_sha` total_count 0). `.github/workflows/ci.yml:4-6` triggers on every push with no paths-ignore, so this is not by design. No existing finding covers it: O-06 is about deploys, S-21 about npm audit.
- V-03 | BLOCKED (Vercel CLI not authenticated on Keagan's box; logging in needs Keagan's credentials, G-7) | evidence: audit/full-app/tier0-evidence.md:29-35 (§V-03) | No env-var list was produced, so the condition was not evaluated. S-22 (Upstash) and O-04 (webhook secret) are still open and may make this KNOWN once it can run. CLAUDE.md §7's "CLI is authed" claim is stale.
- V-04 | PASS | evidence: audit/full-app/tier0-evidence.md:37-43 (§V-04) | `prisma migrate status` output contains "Database schema is up to date".
- V-05 | KNOWN C-01 | evidence: audit/full-app/tier0-evidence.md:45-51 (§V-05) | Prod has 610 published, the repo has 585 (confirmed by grep: 585). The 25 extra rows match C-01's 24+1 unpublished plans, whose prod `db:seed` C-01 records as pending.
- V-06 | PASS | evidence: audit/full-app/tier0-evidence.md:53-58 (§V-06) | HTTP 200 with `status:"ok"` and `services.database.status:"ok"`. The GET ran from Keagan's device with Invoke-WebRequest rather than a browser, and the stated condition is met.
- V-07 | PASS | evidence: audit/full-app/V-07.txt:253-258; audit/full-app/tier0-evidence.md:60-67 (§V-07) | VERIFY SUMMARY shows typecheck, lint, test and content all PASS with EXIT 0, and `audit-gate exit=0`. The first run failed because devDependencies were missing. That rerun was an environmental retry (1 of 3, G-9).
- V-08 | PASS | evidence: audit/full-app/tier0-evidence.md:69-75 (§V-08) | No payment import in `src`, no stripe/paddle/lemonsqueezy in `package.json`, and no `<form>` or import in `src/app/settings/billing/page.tsx`. A read-only grep confirms all 3 with exit 1.

Tier 0 score: PASS ÷ (PASS+KNOWN+FAIL+BLOCKED) = 5/8

Gate G-4 / verdict rule 1: NOT MET — blocked by V-02 (FAIL), V-03 (BLOCKED), V-05 (KNOWN C-01). Per G-4 the V-02 FAIL stops the run until it is fixed and Tier 0 is re-run.

### Proposed findings (runner files)
| Id | Sev | Description |
|---|---|---|
| NEW-1 | P1 | CI did not run on push of `main` commit `b16aac6` (no Actions run on any branch, `head_sha` total_count 0) even though `ci.yml` triggers on every push. "CI on every push" is not guaranteed, so a commit can reach Production unverified without anyone noticing. Cause not yet known. |
