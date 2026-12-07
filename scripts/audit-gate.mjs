#!/usr/bin/env node
/**
 * audit-gate.mjs — CI gate on production-dependency advisories (GO_LIVE_FIXES S-21).
 *
 * WHY: S-01 (Sprint 84) patched Next to 15.5.28; by 2026-12-07 three new Next
 * advisories had landed and nothing noticed for seven weeks (S-20). CI now fails on
 * any high/critical advisory in `npm audit --omit=dev` that is not on ACCEPTED below.
 *
 * ALLOWLIST, not a severity floor: a NEW advisory fails the build until someone
 * fixes it or adds it here with a reason. Adding an entry = a security decision —
 * record it in GO_LIVE_FIXES (the S-row that accepted it).
 *
 * Needs network (npm registry), so it runs in CI only — NOT inside `npm run verify`,
 * which is offline by contract.
 *
 * Exit 0 = clean (or only accepted), 1 = unaccepted high/critical, 2 = audit could not run.
 */
import { execFileSync } from 'node:child_process';

/** GHSA id → why it is accepted. Keep reasons one line; cite the GO_LIVE_FIXES row. */
export const ACCEPTED = {
  // S-01 residual: Prisma CLI chain (@prisma/config → deepmerge-ts / effect). Build/migrate
  // time only, trusted config. Fix = Prisma major; revisit with the Prisma 7 migration.
  'GHSA-ggr8-5vv4-36mx': 'deepmerge-ts via @prisma/config — Prisma CLI only (S-01)',
  'GHSA-7589-6fvf-x4pw': 'effect via @prisma/config — Prisma CLI only (S-01)',
  // S-20: zod 3.x has no patched release. The only untrusted-input parse is the board
  // design config, byte-capped at 32 KiB BEFORE parsing (src/app/actions/board-designs.ts).
  'GHSA-mrhx-c7xc-m3w5': 'zod 3.x — untrusted input byte-capped before parse (S-20)',
};

const BLOCKING = new Set(['high', 'critical']);

function runAudit() {
  try {
    return execFileSync('npm', ['audit', '--omit=dev', '--json'], {
      encoding: 'utf8',
      maxBuffer: 64 * 1024 * 1024,
      shell: process.platform === 'win32',
    });
  } catch (error) {
    // npm audit exits non-zero whenever it finds anything; the JSON is still on stdout.
    if (error && typeof error.stdout === 'string' && error.stdout.trim()) return error.stdout;
    throw error;
  }
}

/** Pure: report → { blocking, accepted } advisory lists. Exported for tests. */
export function classify(report, accepted = ACCEPTED) {
  const seen = new Map();
  for (const vuln of Object.values(report.vulnerabilities ?? {})) {
    for (const via of vuln.via ?? []) {
      if (typeof via === 'string' || !via.url) continue;
      const id = via.url.split('/').pop();
      if (!seen.has(id)) seen.set(id, { id, severity: via.severity, name: via.name, title: via.title });
    }
  }
  const all = [...seen.values()].filter((a) => BLOCKING.has(a.severity));
  return {
    blocking: all.filter((a) => !(a.id in accepted)),
    accepted: all.filter((a) => a.id in accepted),
  };
}

if (process.argv[1]?.endsWith('audit-gate.mjs')) {
  let report;
  try {
    report = JSON.parse(runAudit());
  } catch (error) {
    console.error('✗ audit-gate: npm audit did not run:', error?.message ?? error);
    process.exit(2);
  }
  if (report.error) {
    console.error('✗ audit-gate: npm audit error:', report.error.summary ?? report.error);
    process.exit(2);
  }
  const { blocking, accepted } = classify(report);
  for (const a of accepted) console.log(`  accepted ${a.severity.padEnd(8)} ${a.id} ${a.name} — ${ACCEPTED[a.id]}`);
  const live = new Set(accepted.map((a) => a.id));
  for (const id of Object.keys(ACCEPTED)) {
    if (!live.has(id)) console.log(`  stale    ${id} no longer reported — remove it from ACCEPTED`);
  }
  if (blocking.length) {
    for (const a of blocking) console.error(`✗ ${a.severity.padEnd(8)} ${a.id} ${a.name} — ${a.title}`);
    console.error(`✗ audit-gate: ${blocking.length} unaccepted high/critical advisory(ies). Fix, or accept in scripts/audit-gate.mjs + GO_LIVE_FIXES.`);
    process.exit(1);
  }
  console.log('✓ audit-gate: no unaccepted high/critical production advisories');
}
