import { describe, expect, it } from 'vitest';
import { BUILTIN_VOCAB } from '@/data/vocab';
import type { SrsRecord } from '@/types/game';
import { buildRootFamilies, filterRootFamilies } from '../rootTree';

const rec = (wordId: string): SrsRecord => ({
  wordId, ease: 2.5, intervalDays: 3, reps: 3, lapses: 0, due: 0, seen: 4, correct: 4,
});

describe('rootTree', () => {
  const fams = buildRootFamilies(BUILTIN_VOCAB, {});
  const san = fams.find((f) => f.root === 'san')!;

  it('classifies san family tiers', () => {
    expect(san).toBeTruthy();
    expect(san.tiers.base.map((n) => n.word.eo)).toContain('sana');
    expect(san.tiers.single.map((n) => n.word.eo)).toContain('malsana');
    expect(san.tiers.compound.map((n) => n.word.eo)).toContain('malsanulejo');
    expect(san.hasAntonym).toBe(true);
    expect(fams.every((f) => f.totalCount >= 2)).toBe(true);
  });

  it('computes mastery', () => {
    const ids = san.nodes.slice(0, 1).map((n) => n.word.id);
    const srs = Object.fromEntries(ids.map((id) => [id, rec(id)]));
    const f = buildRootFamilies(BUILTIN_VOCAB, srs).find((x) => x.root === 'san')!;
    expect(f.masteredCount).toBe(1);
    expect(f.masteryPct).toBe(Math.round(100 / f.totalCount));
  });

  it('filters by x-system and Chinese', () => {
    expect(filterRootFamilies(fams, 'felicx', 'size').some((f) => f.root === 'feliĉ')).toBe(true);
    expect(filterRootFamilies(fams, '医院', 'size').some((f) => f.root === 'san')).toBe(true);
  });

  it('sorts', () => {
    const size = filterRootFamilies(fams, '', 'size');
    for (let i = 1; i < size.length; i++) expect(size[i - 1].totalCount).toBeGreaterThanOrEqual(size[i].totalCount);
    const srs = Object.fromEntries(san.nodes.map((n) => [n.word.id, rec(n.word.id)]));
    const m = filterRootFamilies(buildRootFamilies(BUILTIN_VOCAB, srs), '', 'mastery');
    expect(m[0].masteryPct).toBe(0);
    expect(m[m.length - 1].root).toBe('san');
    const alpha = filterRootFamilies(fams, '', 'alpha');
    for (let i = 1; i < alpha.length; i++) expect(alpha[i - 1].root.localeCompare(alpha[i].root)).toBeLessThanOrEqual(0);
  });
});
