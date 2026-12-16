import { describe, expect, it } from 'vitest';
import {
  CORRELATIVES,
  CORRELATIVE_PREFIXES,
  CORRELATIVE_SUFFIXES,
  getCorrelative,
} from '@/data/correlatives';
import {
  countMasteredCorrelatives,
  isValidCorrelativeId,
  pickDrillQuestion,
  tabelMastroBonus,
} from '../correlatives';

describe('correlatives data', () => {
  it('has 45 well-formed unique entries', () => {
    expect(CORRELATIVES).toHaveLength(45);
    expect(new Set(CORRELATIVES.map((c) => c.id)).size).toBe(45);
    for (const c of CORRELATIVES) {
      expect(c.prefix + c.suffix).toBe(c.eo);
      expect(c.eo).toBe(c.id);
      expect(c.zh.trim()).not.toBe('');
      expect(c.exEo.trim()).not.toBe('');
      expect(c.exZh.trim()).not.toBe('');
      expect(c.tip.trim()).not.toBe('');
    }
  });

  it('getCorrelative covers all 5x9 pairs', () => {
    expect(CORRELATIVE_PREFIXES).toHaveLength(5);
    expect(CORRELATIVE_SUFFIXES).toHaveLength(9);
    for (const p of CORRELATIVE_PREFIXES)
      for (const s of CORRELATIVE_SUFFIXES) {
        const e = getCorrelative(p.id, s.id);
        expect(e.eo).toBe(p.id + s.id);
      }
  });
});

describe('correlatives engine', () => {
  it('validates ids', () => {
    expect(isValidCorrelativeId('kiu')).toBe(true);
    expect(isValidCorrelativeId('xyz')).toBe(false);
    expect(isValidCorrelativeId('toString')).toBe(false);
  });

  it('tabelMastroBonus', () => {
    const ids = CORRELATIVES.map((c) => c.id);
    expect(tabelMastroBonus([])).toBe(0);
    expect(tabelMastroBonus(ids.slice(0, 4))).toBe(0);
    expect(tabelMastroBonus(ids.slice(0, 5))).toBe(2);
    expect(tabelMastroBonus(ids.slice(0, 10))).toBe(4);
    expect(tabelMastroBonus(ids)).toBe(18);
    expect(tabelMastroBonus([...ids.slice(0, 4), 'kiu', 'kiu', 'bad'])).toBe(0);
    expect(countMasteredCorrelatives(['kiu', 'kiu', 'bad'])).toBe(1);
  });

  it('pickDrillQuestion prioritizes unmastered cells', () => {
    const ids = CORRELATIVES.map((c) => c.id).filter((i) => i !== 'neniam');
    for (const r of [0, 0.5, 0.999]) {
      expect(pickDrillQuestion(ids, undefined, () => r).target.id).toBe('neniam');
    }
    const all = CORRELATIVES.map((c) => c.id);
    for (let i = 0; i < 20; i++) {
      expect(pickDrillQuestion(all, 'kiu').target.id).not.toBe('kiu');
    }
  });
});
