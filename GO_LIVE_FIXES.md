# GO_LIVE_FIXES.md — fixes needed before go-live

The running list of problems found by audits that must be fixed (or consciously accepted) before
Notch goes live to real users. "Live" here means launch (AGENTS_CONTEXT §"Settled": real users /
monetization), not reachability — the site is already publicly reachable.

**How to use this file**
- Every audit appends its findings here. Nothing is deleted: a fixed item gets `✅ FIXED (Sprint NN)`,
  an item Keagan accepts gets `⚪ ACCEPTED (date, reason)`.
- Ids are permanent: `D-` designer, `S-` rest of the site, `O-` operational. Sprints cite them.
- Severity: **P1** wrong information, data/security risk, or a broken core flow · **P2** bug or
  misleading screen with a workaround · **P3** polish.
- `file:line` cites are as of the audit date; re-check before fixing.
- Status `❓ DECISION` = needs Keagan before work can start.

---

## V — Full-application audit plan (written 2026-12-07, rev 3 same day after a cold review, NOT YET RUN)

**Objective:** before launch, prove each customer-facing feature works, is safe, and gives correct
numbers, with one binary check per behaviour and a GO/NO-GO verdict at the end. Builds on the
2026-10-17 (D-/S-), 2026-10-23 (C-) and 2026-12-07 (O-06..08, S-20..23) audits: a check that hits
a known finding cites its id and does not re-audit it. A new FAIL becomes a new `D-`/`S-`/`O-`/`C-`
row in the tables below; fixes go to sprints (CLAUDE.md §9). This is an audit, not a sprint: no
pack, no SPRINT_LOG row.

### V.1 Guardrails (bind every check; a breach voids that check's result)
- G-1 **Audit, don't fix.** Running a check changes no app code, content, dependency or config. Audit tooling (Playwright, `@axe-core/playwright`, Lighthouse, exiftool) is installed in a scratch dir outside the repo. Only `audit/full-app/` (evidence) and this section's tick boxes are written. A FAIL is filed; the fix is a later sprint.
- G-2 **Evidence or it didn't happen.** Every tick cites the command + its output, or a file in `audit/full-app/<V-id>.*` (screenshot, log, HTML, SQL text + rows). Write files with tool out-flags, never PowerShell `>` (CLAUDE.md §9).
- G-3 **Checks are frozen once the run starts.** The first tick freezes the check text. A wrong check is not edited: mark it `VOID (reason)` and append a corrected check with a new id (V-1xx).
- G-4 **Tier 0 gates the rest.** Any Tier 0 FAIL ⇒ stop, file it, wait for the fix, re-run Tier 0, then continue. Results gathered on a broken platform are discarded.
- G-5 **Prod data is shared with dev (O-03).** Allowed writes: rows owned by test users A/B/C, made through the app UI or through a real app form whose fields were edited in devtools (forged posts in V-13..V-23). Free-text values start `audit-<date>-`. Visiting plans writes anonymous `PlanView` rows that cannot be removed; accepted noise. No direct SQL `insert/update/delete`, no `db:seed`, `reset-plans-db`, or `prisma migrate dev` against prod. SQL reads only via V.3's read-only runner.
- G-6 **No load or abuse beyond one user.** V-22 crosses the configured limit once. No scanners, fuzzers or load tools against notchplans.com (Vercel Hobby fair use).
- G-7 **No money, no accounts in Keagan's name.** Test users only; no paid tool, plan or trial. A check that needs either is `BLOCKED`.
- G-8 **Runner records, grader grades.** The runner ticks a box with its evidence path only, never a result. A fresh-context subagent that has not seen the runner's reasoning reads this section + `audit/full-app/` and writes `audit/full-app/SCORECARD.md` (one line per id: result, evidence, finding id). One writer per file; the runner never edits SCORECARD.
- G-9 **Retry limit.** A check that errors for environmental reasons (cold Neon, flaky network) may be re-run ≤3 times; then it is `BLOCKED (reason)`. A real FAIL is never re-run hoping for PASS.
- G-10 **Secrets.** Never paste env values, tokens or cookies into evidence; V-03 records names only.

### V.2 Grade scale
**Per check — exactly one result (assigned by the grader, G-8):**
| Result | Meaning |
|---|---|
| PASS | Stated condition met, evidence cited |
| KNOWN `<id>` | Condition not met, fully explained by an existing open finding (e.g. D-07, S-06). No new row |
| FAIL | Condition not met, not explained by an existing finding ⇒ new row with a severity |
| BLOCKED | Could not run (access, dependency on another check or open O- item) |
| DONE / OPEN | For `K` checks only (Keagan-owned: decisions, vendor dashboards, human listening) |
| VOID | Check text was wrong (G-3); its replacement is graded instead |

**Severity** of a FAIL = the section's `Fail sev` unless the check overrides it. Scale as this file:
P1 wrong information / data or security risk / broken core flow · P2 bug with a workaround · P3 polish.

**Section score** (reported, not a gate) = PASS ÷ (PASS + KNOWN + FAIL + BLOCKED).

**Verdict — GO only if all four hold, else NO-GO listing the blocking ids:**
1. Tier 0: every check PASS.
2. No P1 or P2 finding cited by any check (KNOWN or new FAIL) is still open. Closed = ✅ FIXED and the check re-run to PASS, or ⚪ ACCEPTED by Keagan in writing. P3s are listed, never block.
3. No BLOCKED check remains, except one Keagan ⚪ ACCEPTS as not-run.
4. Every `K` check DONE or ⚪ ACCEPTED.

(Rev 2 used "section ≥95%". With ≤12 checks per section that meant 100%, and every already-known
finding failed its section, so GO was impossible by construction. Replaced by rule 2.)

**Check types:** `N` native Claude Code on Keagan's Windows checkout (git, `node_modules`, `npx vercel`
authed) · `B` real browser on the live site (Claude browser on Keagan's device, or Playwright from
`N`) · `R` repo-only (any session, incl. cloud) · `K` Keagan. The cloud sandbox cannot reach
notchplans.com (proxy 403), so every `B` check needs Keagan's device.

### V.3 Setup (do before V-01; tick each)
- [x] S-a Create `audit/full-app/` (`verify --out` does not mkdir).
- [x] S-b Read-only SQL runner `audit/full-app/sql.mjs`: `@prisma/client` from the repo, runs each query inside `BEGIN READ ONLY` via `$queryRawUnsafe`, prints rows; run as `npx dotenv -e .env.local -- node audit/full-app/sql.mjs "<query>"`. Tables use Prisma model names, quoted (`"Plan"`, `"BoardDesign"`).
- [ ] S-c Sample plans: sort published slugs (`content/plans/*.json` with `"published": true`) alphabetically, take indices 0, 58, 116, … (every 58th) → 10 slugs, saved to `audit/full-app/sample.txt`. Deterministic, no RNG.
- [ ] S-d Test users A, B, C. While Clerk is on DEV keys (O-02), sign up with a `+clerk_test` email and code `424242` (Clerk test mode; AS-OF NOT-VERIFIED, re-check Clerk docs first). Run every multi-user check BEFORE O-02 switches keys, or Keagan supplies test accounts.
- [ ] S-e Viewports 375×812, 768×1024, 1440×900. Browsers Chrome, Safari (WebKit via Playwright counts), Firefox.

**Review focus (most likely to hurt a customer, not covered by any test today):**
1. Wrong numbers on a plan or board (cut list, board feet, shopping qty) → wasted lumber. V-30..V-45.
2. User B reading or changing user A's saves, designs, reviews, photos or shopping list. V-10..V-19.
3. A hostile upload or oversized payload reaching storage or the DB. V-20..V-23.
4. Prod silently broken (deploy blocked, CI not running, env var unset) with nobody told. V-01..V-08.
5. A private page cached on a shared device after sign-out. V-60..V-63.

### Tier 0 — Platform preconditions
Objective: the site under audit is the code and content in `main`, fully configured. · Fail sev: P1
- [x] V-01 `R` Latest Production deploy is READY and is `main` HEAD. Run: `gh api "repos/klatar200/Woodworking-Plan/deployments?environment=Production&per_page=1"` → `sha` + its latest status `state`, vs `git rev-parse origin/main`. PASS = same SHA, state `success`. → run 2026-12-07, evidence `audit/full-app/tier0-evidence.md §V-01` (graded in `audit/full-app/SCORECARD.md`)
- [x] V-02 `R` CI runs on every push to `main`. Run: `gh api "repos/klatar200/Woodworking-Plan/actions/runs?branch=main&per_page=10"`. PASS = each of the last 3 `main` SHAs has a run with `conclusion: success` (`cancelled` from concurrency does not count). 2026-12-07: none for `b16aac6` → suspect FAIL. → run 2026-12-07, evidence `audit/full-app/tier0-evidence.md §V-02` (graded in `audit/full-app/SCORECARD.md`)
- [x] V-03 `N` Every Production env var in the `src/env.ts` schema is set. Run: `npx vercel env ls production` (names only, G-10). PASS = `DATABASE_URL`, `DIRECT_URL`, Clerk publishable + secret, `CLERK_WEBHOOK_SIGNING_SECRET`, `R2_PUBLIC_HOST`, `UPSTASH_REDIS_REST_URL` + `_TOKEN` (S-22), `BLOB_READ_WRITE_TOKEN`, `ADMIN_USER_IDS` present, and no secret-bearing name starts `NEXT_PUBLIC_`. → run 2026-12-07, evidence `audit/full-app/tier0-evidence.md §V-03` (graded in `audit/full-app/SCORECARD.md`)
- [x] V-04 `N` Prod schema = repo migrations. Run: `npx dotenv -e .env.local -- prisma migrate status`. PASS = output contains "Database schema is up to date". → run 2026-12-07, evidence `audit/full-app/tier0-evidence.md §V-04` (graded in `audit/full-app/SCORECARD.md`)
- [x] V-05 `N` Prod content = repo content. Run: S-b `select count(*) from "Plan" where published` vs count of JSON with `"published": true` (585 on 2026-12-07). PASS = equal (C-01 says a prod seed is pending → suspect FAIL). → run 2026-12-07, evidence `audit/full-app/tier0-evidence.md §V-05` (graded in `audit/full-app/SCORECARD.md`)
- [x] V-06 `B` `GET /api/health`. PASS = HTTP 200, body `status:"ok"`, `services.database.status:"ok"`. → run 2026-12-07, evidence `audit/full-app/tier0-evidence.md §V-06` (graded in `audit/full-app/SCORECARD.md`)
- [x] V-07 `N` `npm run verify -- --out audit/full-app/V-07.txt` and `node scripts/audit-gate.mjs`. PASS = VERIFY SUMMARY all PASS and audit-gate exit 0. → run 2026-12-07, evidence `audit/full-app/V-07.txt + tier0-evidence.md §V-07` (graded in `audit/full-app/SCORECARD.md`)
- [x] V-08 `R` No payment path exists (none approved, O-05). Run: `grep -rnE "from ['\"](@?stripe|@paddle|@lemonsqueezy)" src` and check `package.json` dependencies for `stripe`, `@stripe/*`, `@paddle/*`, `@lemonsqueezy/*`. PASS = 0 hits in both, and `src/app/settings/billing/page.tsx` renders no `<form>`. (A plain `stripe|affiliate` grep hits the "Classic stripe" template and the "no affiliate links" copy.) → run 2026-12-07, evidence `audit/full-app/tier0-evidence.md §V-08` (graded in `audit/full-app/SCORECARD.md`)

### Tier 1a — Auth and data isolation
Objective: no visitor can read or change data that is not theirs; private pages need a session. · Fail sev: P1
- [ ] V-10 `R` `src/lib/public-routes.ts` is an allowlist and no private prefix (sw-policy `NEVER_CACHE_PREFIXES` minus `/api`, `/sign-in`, `/sign-up`) matches any entry. Run: one-off node call of the matcher per prefix (script in `audit/full-app/`). PASS = 0 matches; `auth.test.ts` + `route-modules.test.ts` pass in V-07.
- [ ] V-11 `B` Signed out, GET `/saved`, `/builds`, `/workshop`, `/settings`, `/settings/profile`, `/settings/workshop`, `/shopping-list`, `/designer`, `/designer/library`, `/designer/<A-id>`, `/designer/<A-id>/build`, `/designer/<A-id>/print`. PASS = every one answers 3xx to a sign-in page (Clerk-hosted `*.accounts.dev` on DEV keys, or `/sign-in`) and none returns A's data. (`/plans/*` incl. `/build` and `/boards` is public by design, `public-routes.ts:43`.)
- [ ] V-12 `R` No action or lib reads identity from input. Run: `grep -rnE "formData.get\(['\"]userId|params\.userId|searchParams.*userId" src`. PASS = 0 hits, and every exported action in `src/app/actions/*.ts` except `recordPlanViewAction` (anonymous by design, V-26) gets the user via `getCurrentUser()`/`requireUser()` directly or through the lib function it calls (evidence lists each action → file:line).
- [ ] V-13 `B` As B, open/print/build A's design id; submit update/delete/copy and `addBoardDesignToShoppingListAction` with A's id (devtools-edited form). PASS = every page 404 (not 403), A's `BoardDesign` row identical before/after (S-b), B's shopping list gains nothing.
- [ ] V-14 `B` As B, submit rename/delete/add/remove with A's collection id (devtools-edited form). PASS = A's `Collection`/`CollectionPlan` rows identical before/after.
- [ ] V-15 `B` As B, `deleteReviewAction`/`deletePhotoAction` with A's ids. PASS = A's review row exists and its photo URL still answers 200.
- [ ] V-16 `B` As B, `removeFromShoppingListAction` with A's entry id. PASS = A's entry still exists.
- [ ] V-17 `B`+`R` As B (non-admin): no moderation control renders on a plan with A's review, and a forged admin delete leaves the review. `R`: `reviews.test.ts:144` (isAdmin) passes in V-07 and `src/lib/admin.ts` returns false when `ADMIN_USER_IDS` is unset. PASS = all.
- [ ] V-18 `N`+`B` Unpublished plans unreachable, 3 `published:false` slugs. PASS = `/plans/<slug>` and `/plans/<slug>/print` 404; absent from `/browse?q=<title>`; add-to-shopping-list with the slug adds nothing; and every `prisma.plan.` call outside `src/lib/plans.ts` (2026-12-07: `views.ts:57`, `reviews.ts:65`, `likes.ts:35`, `saves.ts:85`, `recommendations.ts:299`) has `published: true` in its `where`.
- [ ] V-19 `B` Open redirect: trigger any action bounce (missing field) with `returnTo` = `//evil.com`, `https://evil.com`, `/\evil.com`. PASS = final URL host is notchplans.com in all three.

### Tier 1b — Uploads, input limits, abuse
Objective: hostile or oversized input is rejected without a 500 and never reaches storage. · Fail sev: P1
- [ ] V-20 `B` Build-photo upload with **JavaScript disabled** for the page (the client island downscales >1 MB and strips EXIF, which would hide the server path). Per file, PASS = JPEG with GPS EXIF → stored, served as WebP, `exiftool` shows no GPS · PNG renamed `.jpg` → stored as WebP (type from magic bytes) · HTML renamed `.jpg` → rejected, nothing stored · 20 MB JPEG → rejected (4 MB cap or Vercel 413), nothing stored · 20000×20000 PNG (small file) → rejected by pixel cap. No 5xx from the app in `npx vercel logs` for the window.
- [ ] V-21 `B` For every FormData action in `src/app/actions/` (all except `recordPlanViewAction`), submit its real form with devtools edits: (a) required field removed, (b) `"5abc"` / `"1e9"` in an int field, (c) a 100 KB string. PASS = every response is a redirect (303), no 5xx in `npx vercel logs` for the window.
- [ ] V-22 `B` Rate limit live (needs V-03 Upstash PASS): like/unlike until the limit in `src/lib/rate-limit.ts` is crossed once (G-6). PASS = next request bounces with `?notice=slow-down`.
- [ ] V-23 `B` Submit a 40 KiB designer config (devtools-edited). PASS = redirect carries `?notice=design-too-large` and no new `BoardDesign` row.

### Tier 1c — Account lifecycle, legal, hidden surfaces
Objective: a deleted account leaves nothing behind; dev and webhook surfaces are closed; legal pages exist before real users. · Fail sev: P1
- [ ] V-24 `B` Sign-up, sign-in, sign-out as C (S-d); `/settings/security` renders Clerk's profile (password, 2FA, delete account). PASS = each flow ends on the expected page, signed-out header shows Sign in.
- [ ] V-25 `B` Delete user C (has a save, review, photo, design, shopping entry) from `/settings/security`. PASS = webhook delivery 200 in Clerk, 0 rows for C in every user-owned table (S-b), photo URL 404. BLOCKED until O-04.
- [ ] V-26 `R` `PlanView` has no `userId` column (`prisma/schema.prisma`); `views.test.ts`, `view-logger.test.tsx` pass in V-07. PASS = both.
- [ ] V-27 `K` Privacy Policy + Terms live (S-03); Kreg attribution live with correct FAQ copy (S-04). DONE = both reachable from the footer.
- [ ] V-28 `B` `GET /dev/diagrams` in prod. PASS = 404.
- [ ] V-29 `B` `POST /api/webhooks/clerk` with a `user.deleted` body and no/invalid Svix headers. PASS = 4xx and no user row removed.

### Tier 2a — Logic correctness: plans and calculators
Objective: every number a customer buys or cuts from is right. · Fail sev: P1
- [ ] V-30 `R` `content.test.ts` passes in V-07 and `node scripts/validate-plans.mjs` exits 0. PASS = both.
- [ ] V-31 `R` Importer fraction bug (S-19/C-02/C-03): a test asserting `"5 1/2"` parses to 5.5 exists and passes, and the catalog was re-imported after it. PASS = both. Open today → KNOWN S-19; don't re-audit.
- [ ] V-32 `R` Cut-optimizer invariants (CLAUDE.md §7: kerf, ripping lanes, `totalBoards` = physical boards, loud impossibles, determinism, `yieldRatio` denominator) are each pinned by a test in `cut-optimizer.test.ts` (2026-12-07: `:43`, `:100`, `:237`, `:323`, `:381`) and those pass in V-07. PASS = one test per invariant named in evidence + all pass.
- [ ] V-33 `B` For the 10 sample plans: every cut-list row, board-plan board count and shopping quantity on screen equals the JSON / optimizer output, and no dimension cell matches `\d\.\d`. PASS = 10/10.
- [ ] V-34 `R` Shopping list merges only on exact (name, unit, species) and never combines units; `shopping-list.test.ts` passes in V-07. PASS = both. (S-09 cited if hit.)
- [ ] V-35 `B` No dollar figure public: `document.body.innerText` of `/`, `/browse`, the 10 sample plans and their print views. PASS = regex `\$\s?\d` has 0 matches. (Raw HTML would match RSC flight data like `"$1"`.)
- [ ] V-36 `B` Workshop set to 3 tools; "plans I can build" first page. PASS = every result's essential tools ⊆ the 3 owned (S-b per result).

### Tier 2b — Board designer
Objective: designs save safely and the build guide, cut list and board feet match the design. Known P1s D-01..D-04 are cited, not re-found. · Fail sev: P1
- [ ] V-40 `R` Every `tests/board-designer-*` and `tests/designer-*` file passes in V-07. PASS = all.
- [ ] V-41 `B` For each of the 9 templates in `src/lib/board-designer/templates.ts` (classic-stripe, checkerboard, butcher-block, accent-stripe, plaid, brick, diagonal, thue-morse, harlequin): hand-compute board feet per species and the cut list from the template dimensions. PASS = screen within 0.01 bd ft and exact cut sizes. A mismatch explained by D-01/D-02/D-03 = KNOWN; any other = new D- row.
- [ ] V-42 `B` Save → reload → library → reopen → copy → delete, in Chrome, Safari, Firefox. PASS = reopened config JSON identical to saved (S-b diff), copy gets a new id, delete removes it from the library.
- [ ] V-43 `B` Edit a saved design without saving, then open Build Plan, Print, Add to shopping list. PASS = each shows the edited design or asks to save first. Expected KNOWN D-07. · Fail sev: P2
- [ ] V-44 `B` With an unsaved draft, sign out, sign in as B in the same tab. PASS = no `sessionStorage` key starting `notch:designer-draft:` and B sees no draft.
- [ ] V-45 `B` Chrome with `--disable-webgl`. PASS = fallback text shows, 2D view renders, no uncaught console error. · Fail sev: P2

### Tier 2c — Library and catalog features
Objective: every signed-in feature from BUSINESS_PLAN MVP 1–8 works and persists. · Fail sev: P2 (P1 where noted)
- [ ] V-50 `B` Save/unsave, create/rename/delete collection, add/remove plan. PASS = each change visible after a hard reload and matches S-b.
- [ ] V-51 `B` Like, then double-click like. PASS = like count rises by exactly 1, and `/browse?sort=popular` order matches S-b like counts (Trending ranks by 7-day views, `sort.ts:16`).
- [ ] V-52 `B` Review without rating; with rating + photo; a second review on the same plan. PASS = first bounces with `?notice=rating-required`; second shows with photo and updated average; third creates no second review row.
- [ ] V-53 `B` New user C (0 saves): `/browse?sort=recommended` order equals `/browse?sort=trending` order (cold start, no personalised claim); `recommendations.test.ts` passes in V-07. PASS = both. · Fail sev: P1
- [ ] V-54 `B` `/builds` as A shows only A's reviews/photos. PASS = count equals S-b count for A.
- [ ] V-55 `B` For each filter (category, difficulty, cost tier, time, tools) and each sort: result count = S-b count over published plans; last page reachable and correct; `q` of 3,000 chars returns 200 (S-14). PASS = all.
- [ ] V-56 `B` `/paths` with 0 paths. PASS = no text containing `npm run` or `db:seed`. Expected KNOWN S-06.
- [ ] V-57 `B` Plan page and build mode (`/plans/<slug>/build`) for 3 sample plans: every step renders, images load (no CSP violation in console, C-08), step progress persists after reload. PASS = all three.
- [ ] V-58 `B` Profile/preferences/workshop edits persist after reload; light/dark toggle survives reload with first-paint `<html>` class matching the cookie; `/settings/billing`, `/settings/terms`, `/offline` render (200, an `h1`); `/profile` redirects into `/settings`; `/paths/unknown` 404s. PASS = all.

### Tier 2d — Offline, PWA, print
Objective: saved plans work with no signal, and nothing private survives sign-out. · Fail sev: P1 (V-60, V-62) / P2 (V-61, V-63)
- [ ] V-60 `R` Every private prefix in V-11 is asserted non-cacheable somewhere in `tests/offline.test.ts`, which passes in V-07. PASS = none missing.
- [ ] V-61 `B` Install the PWA (Chrome desktop or Android + iOS Safari), save a plan, go offline. PASS = saved plan and its print view render offline on both.
- [ ] V-62 `B` Download library, sign out, read Cache Storage in devtools. PASS = the private cache (`PRIVATE_CACHE_NAME` in `public/sw-policy.js`) has 0 entries and the public cache has 0 URLs under any V-11 prefix.
- [ ] V-63 `B` Print preview → PDF of one plan and one design in Chrome, Safari, Firefox. PASS = print `color` black / `background` white (computed under `emulateMedia('print')`), cut-list rows `break-inside: avoid`, `thead` computed `display: table-header-group`, no dimension cell matching `\d\.\d`.

### Tier 3a — UX, accessibility, performance
Objective: usable on phone, tablet, desktop in every major browser, by keyboard and screen reader, and fast. · Fail sev: P2
- [ ] V-70 `B` Playwright from `N`: every public + private page × S-e viewports × S-e browsers. PASS = `document.documentElement.scrollWidth <= clientWidth`, 0 console errors (font-preload warning S-15 and Clerk dev-keys warning S-16 excluded), exactly 1 `<main>`.
- [ ] V-71 `B` Keyboard only: sign in, apply a browse filter, save a plan, edit a designer strip. PASS = each flow completes with Tab/Enter/Space/arrows only and every focused element has a non-zero computed outline or box-shadow. (D-11 cited if hit.)
- [ ] V-72 `B` `@axe-core/playwright` (scratch install, G-1) on every page, light and dark. PASS = 0 `serious` or `critical` violations.
- [ ] V-73 `K` Screen reader (NVDA) on a plan page and the designer: headings and control names announced; one designer edit produces ≤1 announcement (D-20 cited if hit). DONE = Keagan's listening notes in `audit/full-app/V-73.md`.
- [ ] V-74 `B` Lighthouse mobile (lab, scratch install) on `/`, `/browse`, one plan, `/designer`. PASS = LCP ≤ 2.5 s, CLS ≤ 0.1, TBT ≤ 200 ms on each. (Lab has no INP; TBT is its proxy. Thresholds AS-OF NOT-VERIFIED — re-check web.dev first.)
- [ ] V-75 `N` `npm run build` route table. PASS = `/designer` First Load JS ≤ 135 kB (123 kB at Sprint 66, SPRINT_LOG.md:571, + 10%; stale baseline — record the new value either way).
- [ ] V-76 `K` Free-tier headroom this month: Vercel function invocations + bandwidth, Neon compute hours + storage, R2 operations, Upstash commands. DONE = values + limits + AS-OF date recorded; any > 50% of its free limit filed as an O- row (tier change ⇒ stop, CLAUDE.md §4).

### Tier 3b — Ops, security headers, SEO
Objective: problems are noticed and recoverable; public pages are secure and presentable. · Fail sev: P2 (V-82 P1)
- [ ] V-80 `K` Failed prod deploy or 503 health alerts Keagan within 1 day (O-07). DONE = alert fired once in a test.
- [ ] V-81 `K` Backup/restore (O-08). DONE = one point-in-time restore of the Neon branch performed and its duration recorded.
- [ ] V-82 `B` Response headers on `/`, a plan, `/designer`. PASS = CSP with a nonce + `'strict-dynamic'` + `frame-ancestors`, `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, on all three.
- [ ] V-83 `B` Unknown URL and `/plans/does-not-exist` → branded 404 with a heading (S-05); `/browse` title ≠ `/` title (S-07); private pages send `noindex` (S-10). PASS = all; expected KNOWN S-05/S-07/S-10.
- [ ] V-84 `K` Clerk prod keys (O-02), secrets rotated (O-01), dev DB split (O-03). DONE = all three. Run after every multi-user `B` check (S-d).

### Close-out
- [ ] V-98 Fresh-context grader (G-8) writes `audit/full-app/SCORECARD.md`: one result per id, section scores, GO/NO-GO verdict with blocking ids. New findings appended to the tables below by the runner, citing the SCORECARD line.
- [ ] V-99 Delete users A/B/C from `/settings/security`. PASS = S-b shows 0 rows owned by them. Needs O-04 (else BLOCKED; their rows stay until the webhook is live).

---

## O — Operational go-live checklist (already decided; collected here)

| Id | Item | Status | Source |
|---|---|---|---|
| O-01 | Rotate the Neon password and Clerk secret once, then update `.env.local` + both Vercel vars together | ⏳ deferred to pre-go-live | DECISIONS_LOG 2026-07-14 |
| O-02 | Clerk is on DEV keys on a public site — switch to production keys | ⏳ open | CLAUDE.md §6 |
| O-03 | Separate Neon dev branch (dev and prod share `sparkling-band` today) | ⏳ deferred to pre-go-live | DEPLOYMENT.md Step 5.5 |
| O-04 | Clerk deletion webhook not live until `CLERK_WEBHOOK_SIGNING_SECRET` is set in Vercel and the `user.deleted` endpoint is added in Clerk | ⏳ open | CLAUDE.md §7 |
| O-05 | Monetization of any kind (ads, affiliate, billing) requires leaving Vercel Hobby first | ⏳ gate, not a task | DECISIONS_LOG 2026-07-13 |
| O-06 | **P1. Production deploys blocked since 2026-10-19.** Last READY prod deploy `c75dd45` (2026-10-19); all 64 since FAILED, incl. HEAD `fc5464e` (`dpl_756PuAAKjawdaphz3jJSBkHeN95j`). Each fails the second it is created (no build ran). All 129 commits since are authored `Claude <noreply@anthropic.com>`; `c75dd45` was authored by Keagan. Likely cause (UNVERIFIED until the log is read): Vercel Hobby blocks deploys whose commit author is not the account owner. No `src/`/`prisma/`/`package*.json` change since `c75dd45`, so prod code matches `main` today, but no fix can ship. Fix: read `npx vercel inspect dpl_756PuAAKjawdaphz3jJSBkHeN95j --logs`; if confirmed, author commits as Keagan's GitHub-linked email (`git config user.email`), then push or `npx vercel --prod`. | ✅ FIXED (2026-12-07) — cause confirmed: Keagan-authored `b16aac6` deployed READY (preview + prod); author rule added to CLAUDE.md §7 | audit 2026-12-07 |
| O-07 | No alert on a failed prod deploy or a down site: O-06 went unnoticed for 7 weeks. $0 option: a scheduled GH Actions job that checks the latest Production deployment status + `/api/health` and fails (GitHub emails the owner). Not in BUILD_PLAN | ❓ DECISION (scope) | audit 2026-12-07 |
| O-08 | Backups/restore not planned anywhere (grep BUILD_PLAN/DEPLOYMENT/DECISIONS: 0 hits). Dev and prod share one Neon branch (O-03), so a bad local migrate/seed/reset hits real user data; recovery = Neon free-tier history window only (AS-OF NOT-VERIFIED). | ❓ DECISION (scope) | audit 2026-12-07 |
| O-09 | **P1. CI did not run for `main` commit `b16aac6`** (2026-12-07): no Actions run on any branch (`head_sha` total_count 0), though `ci.yml` triggers on every push; later pushes `4b32603`, `4137714` ran. A commit can reach Production untested with nobody told. Cause unknown (pushed from a cloud session). | ⏳ open — blocks audit Tier 0 (V-02, G-4) | audit V-02 2026-12-07 |
| O-10 | Vercel CLI is NOT logged in on Keagan's Windows box (`No existing credentials found`), contrary to CLAUDE.md §7 ("CLI is authed"). Blocks V-03 and the cold-Neon `vercel redeploy` fix. Fix: Keagan runs `npx vercel login` once; then correct CLAUDE.md. | ⏳ open — Keagan | audit V-03 2026-12-07 |
| O-11 | P3. Keagan's machine has user env `NODE_ENV=production` and npm `omit=dev`: `npm ci` skips devDependencies, so `npm run verify` fails (no vitest/eslint/types). Workaround: `npm ci --include=dev` with `NODE_ENV` cleared. | ⏳ open — Keagan (machine setting) | audit V-07 2026-12-07 |

---

## D — Board designer (audit 2026-10-17, after Sprint 83)

| Id | Sev | Finding | Where | Status |
|---|---|---|---|---|
| D-01 | P1 | **The edge-grain build guide builds a face-grain board.** It mills stock to the board thickness and rips strips to the stripe width, then glues them flat. True edge grain mills to the stripe width, rips to the board thickness (+ flatten allowance) and turns each strip on edge. Affects the guide, print sheet and cut-plan thickness for every edge-grain design (Classic stripe, Butcher block, Accent stripe). | `src/lib/board-designer/build-steps.ts:112`, `:214` | ❓ DECISION — fix to true edge grain (recommended) or relabel "Edge" as face/long grain |
| D-02 | P1 | **Mitered designs under-buy wood.** Board feet count only the wedge share of each partner strip, but the cut list cuts a full partner. Harlequin: metrics + shopping list 2.84 bd ft vs 5.12 bd ft actually cut. The caveat appears only on the print sheet. | `src/lib/board-designer/design-board-feet.ts:83`; `src/app/designer/[id]/print/page.tsx` | open |
| D-03 | P1 | **Board feet ignore stock thickness.** The shopping list shows "Hard Maple 2.12 board feet" with no thickness (Checkerboard needs 8/4). Board feet per species sum stock of different thicknesses (Plaid's 1¾″ and ¼″ purpleheart), and the shopping list merges them across designs. | `src/lib/shopping-list.ts:426`; `design-board-feet.ts:137` | open |
| D-04 | P1 | **No thickness or trim allowance (the open D1 question).** "Mill to 1½, flatten to 1½"; edge grain "crosscut to 18, square both ends"; end grain trims the outer strips; the cut plan buys stock at finished thickness. | `lumber-allowance.ts`, `build-steps.ts`, `cut-optimizer` | ❓ DECISION (D1) |
| D-05 | P2 | An off-grid panel thickness (e.g. 1.3) or miter angle (22.25°) leaves Save enabled with no blockers, but the browser's own form validation blocks the save. Verified live: form invalid while Save enabled. Strip width snaps to 1/16″ on blur; panel thickness and angle do not. | `src/components/designer/panel-editor.tsx:208`; `strip-list.tsx:545` | open |
| D-06 | P2 | No print-sheet link on desktop — the only link is in the phone-only view. Verified live. | `src/components/designer/designer-narrow.tsx:119` | open |
| D-07 | P2 | Build Plan, Add to shopping list and Print read the last-saved design while the editor shows unsaved edits; nothing prompts to save first. | `src/components/designer/designer-shell.tsx:177`, `:266` | open |
| D-08 | P2 | A mitered design switched to edge grain still draws wedges, lists partner strips and the composite step, with no warning — contradicting "Miters only apply to end-grain boards". | `src/lib/board-designer/layout.ts:116`; `cut-pieces.ts:65` | open |
| D-09 | P2 | False warnings and a wrong size: an unused panel of a different width raises "Panels must be the same width" and marks the design incomplete; if that panel is first, the finished length uses its width (measured 4″ for a 3″ board); a row count shorter than the pattern says a panel "is not in the row pattern" when it is. | `src/lib/board-designer/panel-geometry.ts:89`, `:94`, `:111` | open |
| D-10 | P2 | Print sheet lists unused panels with 0″ cut lengths, can print a raw species id, and neither print nor Build Plan shows the design's warnings. | `src/app/designer/[id]/print/page.tsx:97`, `:134`, `:148` | open |
| D-11 | P2 | Row-pattern rows are keyed by panel+placement, so changing a select remounts the row and keyboard users lose focus after one arrow press. | `src/components/designer/row-pattern-editor.tsx:59` | open |
| D-12 | P2 | Saving a design deleted in another tab silently writes nothing (`updateMany` → 0 rows) and lands on a 404; the unsaved draft is stranded. | `src/lib/board-designs.ts:111` | open |
| D-13 | P3 | Plane buffer field steps by 0.025″; 0.025 makes the guide say "Rip each strip 0″ over". | `src/components/designer/board-settings.tsx:187` | open |
| D-14 | P3 | Closing-thickness hint prints "22.5°" instead of "22½°" (`formatMiterAngle`). | `src/lib/board-designer/miter-geometry.ts:69` | open |
| D-15 | P3 | A name of only spaces saves, leaving a blank link in Saved Boards. | `src/lib/board-designer/serialize.ts:58` | open |
| D-16 | P3 | Saved Boards "Updated" date is formatted on the server (UTC, en-US) — evening saves in US time zones show the next day. | `src/app/designer/library/page.tsx:47` | open |
| D-17 | P3 | Legacy v1 designs bypass current limits on migration (one loads with 384 rows); the only save blocker then says "undo your last change". | `src/lib/board-designer/serialize.ts:225` | open |
| D-18 | P3 | Width / planer checks use exact float equality — 10 × 1.3″ = 13.000000000000002 trips a false planer warning before the width snaps. | `panel-geometry.ts:89`, `:142` | open |
| D-19 | P3 | No "Saved" confirmation after an update-save. | `designer-shell.tsx` | open |
| D-20 | P3 | Metrics warnings and save blockers are `role="alert"` and re-announce on every edit. | `metrics-panel.tsx`, `designer-shell.tsx` | open |
| D-21 | P3 | Phones cannot add a design to the shopping list. | `designer-narrow.tsx` | ⚪ known deferral (B7) |
| D-22 | P3 | "Target size" in Board Settings is not saved. | `board-settings.tsx` | ⚪ by design (Sprint 76) |

---

## S — Rest of the site (audit 2026-10-17)

Coverage: every public page fetched live (status, titles, robots, links — 102 internal links,
none broken), signed-in GETs of every private page, security headers, mobile overflow at 375px,
a static a11y pass, `npm audit --omit=dev`, and a scan of all 639 published plan files. Not
covered: Lighthouse/perf profiling, a screen-reader pass, cross-browser, and server-action
internals outside the designer/shopping list (guarded by the CLAUDE.md §7 test suite).

| Id | Sev | Finding | Where | Status |
|---|---|---|---|---|
| S-01 | P1 | **Vulnerable production dependencies.** `npm audit --omit=dev`: 1 critical, 7 high, 1 moderate. Next 15.5.20 is in range for a set of advisories (Server Actions DoS, Image Optimization RCE with AVIF, unauthenticated disclosure of server function endpoints, cache confusion); also `sharp` (libvips/libheif/librsvg), `undici`, `source-map-js`, `postcss`. Fix available via upgrade. | `package.json` | ✅ FIXED (Sprint 84) — Next 15.5.28; ⚪ ACCEPTED residual: `deepmerge-ts <8` via `@prisma/config` → `prisma` (3 high) — Prisma CLI only, build/migrate time, trusted config; `@prisma/config` pins 7.1.5 and the fix is deepmerge-ts 8 / Prisma ≥ 7.11 (major). Revisit with the Prisma 7 migration. |
| S-02 | P1 | **28 published plans have impossible cut lists.** 20 metric plans store millimetres as inches — "Back 19″ × 140″ × 775″" — so the board plan says "Buy 0 boards" and every part "does not fit". 8 imperial plans have mis-parsed thickness (e.g. `tile-headboard-queen-size` 9″-thick plywood, `kids-school-desk` 10½″, `router-table-w-tons-of-storage-woodworklife` 6¼″). All public and indexed. The 20 metric plans also duplicate imperial ones, inflating the "639 plans" headline. Needs a content guard (`content.test`: thickness ≤ 4″, length ≤ 120″). | `content/plans/*-metric.json` + the 8 listed by the scan | ✅ FIXED (Sprint 84) — 29 plans unpublished (incl. `garden-planter`), prod re-seeded (610 live), `content.test` guard. Re-publishing needs a corrected cut list (or a metric→inch decision). |
| S-03 | P1 | **No Privacy Policy or Terms of Service.** Settings → Terms says "Coming soon"; nothing in the footer or on sign-up. The site collects emails (Clerk), photos and reviews. | `src/app/settings/terms/page.tsx` | ❓ DECISION — legal copy is Keagan's |
| S-04 | P1 | **No Kreg attribution anywhere, and the FAQ says "Every plan is hand-authored"** — the catalog is imported from Kreg. | `src/app/faq/page.tsx`; site footer | ❓ DECISION — partnership terms + public copy |
| S-05 | P2 | No branded 404 or error page. Unknown URLs show Next's default "404: This page could not be found."; `/plans/<missing>` renders no heading; a runtime error outside `/designer` shows Next's default error screen (no root `not-found.tsx` / `error.tsx` / `global-error.tsx`). | `src/app/` | open |
| S-06 | P2 | `/paths` ("Learning" in the header and footer) is live with 0 paths and tells the public "If you are seeing this on a fresh database, run npm run db:seed". The browse empty state carries the same developer copy. | `src/app/paths/page.tsx:160`; `src/app/browse/page.tsx:327` | open |
| S-07 | P2 | Indexable with no SEO basics: no `robots.txt`, no `sitemap.xml`, no canonical tags, no Open Graph / Twitter tags (shared links have no preview image), no structured data. `/browse` reuses the home page's title ("Notch") and description. | `src/app/layout.tsx`, `src/lib/seo.ts` | ❓ DECISION — sitemap was "do not build" (DECISIONS_LOG, wireframe review); revisit now that `SITE_INDEXABLE=true` |
| S-08 | P2 | Contradictory catalog copy. `/browse` and About say "most with a full cut list"; About also says "Cut list … on all of them"; the manifest says "every plan with a full cut list" (true — every published plan has one). FAQ and About never mention the board designer. | `src/app/browse/page.tsx`, `src/app/about/page.tsx`, `public/manifest.webmanifest` | open (public copy → Keagan approves wording) |
| S-09 | P2 | Shopping list shows a "$" cost band even when every item is unpriced ("2 items across 1 board · $ … 2 items have no estimate") — board designs contribute `costCents: 0`. | `src/lib/shopping-list.ts` | open |
| S-10 | P3 | Private pages (`/saved`, `/builds`, `/settings/*`, `/workshop`) send `robots: index, follow` and the generic title "Notch", so tabs and history are indistinguishable. Auth-gated, so crawl risk is low. | page `metadata` | open |
| S-11 | P3 | Browse "Category" and "Time available" selects have no accessible name of their own (only a fieldset legend). | `/browse` filter form | open |
| S-12 | P3 | Every public page renders dynamically with `Cache-Control: no-store` (nonce CSP) — no CDN caching; each view is a function call plus a DB query. Fine now; watch Vercel Hobby limits at launch. | `src/middleware.ts` | ⚪ known trade-off |
| S-13 | P3 | `/api/health` is public and unthrottled and queries the database on every call. | `src/app/api/health/route.ts` | open |
| S-14 | P3 | Search accepts an unbounded query (a 3,000-character `q` is run); an out-of-range `?page` shows an empty grid with no message. | `src/app/browse/page.tsx` | open |
| S-15 | P3 | Every page logs a font-preload warning (preloaded woff2 not used within a few seconds). | `src/app/layout.tsx` | open |
| S-16 | P3 | Clerk logs "loaded with development keys" on every page. | — | see O-02 |
| S-17 | P2 | `npm run db:seed` resets `publishedAt` to "now" for every published plan on every run, so the "Newest" sort and the Trending tiebreak reshuffle each seed. | `prisma/seed.ts:103` | open (found planning Sprint 84) |
| S-18 | P2 | Garbage cut-list rows inside plausible bounds still ship, e.g. `plywood-chair-set` "See Full Plans in Extras" 0.75×48×96 and `rolling-lumber-sheet-goods-cart` "Support panels" 3×45×46. Needs a content pass (or a Kreg re-parse). | `content/plans/` | open (found in the Sprint 84 pre-flight) |
| S-19 | P1 | **The Kreg importer drops fractions from space-separated dimensions.** `parseNum` only reads `5-1/2`, so `5 1/2"` becomes **5** (`parseFloat`). About 1,400 of 4,938 published cut-list rows are whole numbers in every dimension, and in 299 plans the step text gives a fraction where the cut list has only the whole number. Examples: `one-sheet-workbench` steps say a 16 1/4″ strip, but the cut list says Shelf 16; `2-board-plant-shelf` says 47 1/4″, but its row is 47. Live cut lists, board plans and shopping quantities are wrong by up to 7/8″ per dimension. Fix: correct `parseNum` (and the nominal-lumber path at `:40-47`, which can take a stray number as a length — 32 rows not smallest→largest), then re-import from the Kreg source and re-seed. Needs the `kreg-plans.json` dump or a re-scrape. | `scripts/import-kreg-plans.mjs:19-25`, `:36`, `:40-47` | open (found by the plan-audit brief review, 2026-10-18) |
| S-20 | P1 | **S-01 has regressed.** `npm audit --omit=dev` (2026-12-07): 1 critical, 8 high, 1 moderate. `next@15.5.28` is in range for GHSA-7qx7-33qx-rqx2 (image-optimizer SVG bypass), GHSA-f3mh-rxg3-f5g2, GHSA-pc58-hwjq-p385; **15.5.29 is a patch release.** Rest: `cross-spawn` critical = Windows-only, dev/tool deps (`cross-env`, `execa`) → accept; `zod@3.25.76` GHSA-mrhx-c7xc-m3w5 (no 3.x fix) mitigated by the 32 KiB cap before parse (`src/app/actions/board-designs.ts:34`) → accept; `@vercel/blob`→`@vercel/oidc`→`zod@4.1.11` (fix = blob major downgrade) → accept/watch; Prisma chain = S-01 residual. | `package.json` | ✅ FIXED (2026-12-07) — Next 15.5.29; `npm audit fix` took cross-spawn to 7.1.2 and `@vercel/blob` to 2.9.0 (in-range). Remaining: deepmerge-ts, effect (S-01 residual), zod 3 (mitigated) — ⚪ ACCEPTED in `scripts/audit-gate.mjs` |
| S-21 | P2 | CI never runs `npm audit`, so S-01 regressed silently. Fix: CI step that fails on any high/critical not on a committed accepted-advisory list. | `.github/workflows/ci.yml` | ✅ FIXED (2026-12-07) — `scripts/audit-gate.mjs` CI step, allowlist of accepted GHSA ids |
| S-22 | P2 | Rate limiter fails open when Upstash env is unset (`src/lib/rate-limit.ts:147-149`); whether `UPSTASH_REDIS_REST_*` are set in Vercel Production is UNVERIFIED. If unset, every action is unthrottled. | Vercel env | ❓ Keagan to confirm |
| S-23 | P3 | Repo clutter: `_harness.tgz` (2.3 MB copy of `src/`+tests+plans, committed 2026-10-25), `run1-*.{txt,json}`, `scraper.py`, `kreg_scraper.py` at root. No secrets found (fixtures only). | repo root | open |

---

## C — Catalog (plan-quality audit, 2026-10-23)

Coverage: all 610 published plans, read under rubric R-2 (`docs/PLAN_QUALITY_AUDIT.md` §6). Every
Unpublish was checked by an independent verifier. Per-plan evidence is in
`audit/plan-quality/plans/<slug>.json`; the numbers and full lists are in
`audit/plan-quality/REPORT.md` §Stage 8 and `decision-lists.md`. Verdicts: **Unpublish 24 ·
Fix 433 · Ship (unverified) 93 · Ship 60** (8 of these also need human review). Not covered: tools
lists, finishing, safety/structural adequacy, and time/cost/difficulty estimates (out of scope
2026-10-18).

| Id | Sev | Finding | Where | Status |
|---|---|---|---|---|
| C-01 | P1 | **24 plans can't be built as published.** Verified Unpublish-level findings: 8 depend on content that isn't in the plan (R1), 9 have structural parts that exist nowhere (R2), and 8 stop before a part the piece needs is made or installed (R14). A plan can have more than one. Of the rest, 2 have 4+ verified Fix-level failures and 2 are Keagan's own call. List with one-line reasons: REPORT §Stage 8 "Unpublish". | `content/plans/` (24 slugs) | ✅ content done (`published:false`): 24 on 2026-10-24 + `ultimate-folding-tailgate-table` from round 2 on 2026-10-25 → 585 live — prod `db:seed` pending |
| C-02 | P1 | **Importer measurement damage (S-19 family) in 518 plans** (153 gross: 3/4″ → 3, 1×12 → 1 × 12, 7′ → 7). One importer fix plus a re-import from the Kreg source and a re-seed fixes all of them. | `scripts/import-kreg-plans.mjs:19-26`, `:36`, `:40-47` | open — same work as S-19 |
| C-03 | P1 | **Importer drops cut-row detail notes**: angles, miters, bevels, notches (e.g. kids-stepping-stool "Cut at 22.3 Degree Angle", kids-picnic-table "30 degree angled cuts"). Builders lose cut angles Kreg gives. | `scripts/import-kreg-plans.mjs` (cut-detail parse) | open — fold into the C-02 re-import |
| C-04 | P2 | **433 plans need fixes** (1–3 Fix-level failures, or an Unpublish-level finding that is only `likely`). After round 2 (2026-10-25) **418 Fix plans**. Plans failing each check (a plan can fail several): steps/cut list/materials disagree (R14) 241, fastener missing or contradictory (R6) 118, position not given (R10) 113, "as shown" with nothing shown (R11) 55, build order (R8) 42, materials short (R5) 39, part not in cut list (R2) 38, size not from a listed material (R4) 27, missing content but buildable or only `likely` (R1) 23, cut row not a used part (R3) 21. Some image-based R10/R11/R14 fails may be false: transparent diagrams were read on black (REPORT §Round 2). | `audit/plan-quality/decision-lists.md` | ❓ DECISION — fix, accept, or unpublish by type |
| C-05 | P3 | **Pocket-hole jig setting not stated** in 275 plans (R9, recorded only). One bulk content fix: state the setting per part thickness. | `content/plans/` | ❓ DECISION |
| C-06 | P3 | **Consumables used but not in materials** (glue, tape, finish…) in 241 plans. One bulk content pass. | `content/plans/` | ❓ DECISION |
| C-07 | P2 | **8 plans need a human woodworker's call** (fit clearances, board-foot stock, a mattress size, a clock-movement shaft length, whether summary steps suffice). | REPORT §Stage 8 "Human review" | ❓ DECISION |
| C-08 | P2 | **Plan images on a host the CSP blocks**: 5 published plans keep an image on `learn.kregtool.com`, not R2. `img-src` and `remotePatterns` allow only R2/Clerk/Blob, so those images can't load. Seen in the code, not yet in a browser. | `src/middleware.ts:82`, `next.config.ts:49`; 5 plans listed in REPORT | open — migrate to R2 (`migrate-images-to-r2.mjs`) or park them |
| C-09 | P3 | **93 plans ship unverified**: no failure found, but at least one check is `unknown`, mostly R5, which can't be scored when the steps don't name the stock per part. | `decision-lists.md` | open — accept or re-check |
