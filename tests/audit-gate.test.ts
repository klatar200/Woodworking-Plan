import { describe, it, expect } from 'vitest';
// @ts-expect-error — plain .mjs script, no type declarations
import { classify } from '../scripts/audit-gate.mjs';

/** Minimal `npm audit --json` shape: vulnerabilities → via[] advisory objects. */
function report(...advisories: { id: string; severity: string; name?: string }[]) {
  return {
    vulnerabilities: Object.fromEntries(
      advisories.map((a, i) => [
        a.name ?? `pkg${i}`,
        { via: [{ url: `https://github.com/advisories/${a.id}`, severity: a.severity, name: a.name ?? `pkg${i}`, title: 't' }, 'transitive-name'] },
      ]),
    ),
  };
}

describe('audit-gate classify (GO_LIVE_FIXES S-21)', () => {
  it('blocks a new high or critical advisory that nobody accepted', () => {
    const { blocking } = classify(report({ id: 'GHSA-new1', severity: 'high' }, { id: 'GHSA-new2', severity: 'critical' }), {});
    expect(blocking.map((a: { id: string }) => a.id)).toEqual(['GHSA-new1', 'GHSA-new2']);
  });

  it('lets an accepted advisory through', () => {
    const { blocking, accepted } = classify(report({ id: 'GHSA-ok', severity: 'high' }), { 'GHSA-ok': 'reason' });
    expect(blocking).toEqual([]);
    expect(accepted).toHaveLength(1);
  });

  it('does not block moderate or low advisories', () => {
    const { blocking } = classify(report({ id: 'GHSA-m', severity: 'moderate' }, { id: 'GHSA-l', severity: 'low' }), {});
    expect(blocking).toEqual([]);
  });

  it('counts an advisory once even when several packages reach it', () => {
    const r = report({ id: 'GHSA-dup', severity: 'high', name: 'a' }, { id: 'GHSA-dup', severity: 'high', name: 'b' });
    expect(classify(r, {}).blocking).toHaveLength(1);
  });

  it('treats an empty report as clean', () => {
    expect(classify({}, {}).blocking).toEqual([]);
  });
});
