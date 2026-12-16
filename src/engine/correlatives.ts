import { CORRELATIVES, CORRELATIVE_BY_ID, CORRELATIVE_PREFIXES, CORRELATIVE_SUFFIXES } from '@/data/correlatives';
import type { CorrelativeEntry } from '@/data/correlatives';

export function isValidCorrelativeId(id: string): boolean {
  return Object.prototype.hasOwnProperty.call(CORRELATIVE_BY_ID, id);
}

export function countMasteredCorrelatives(masteredIds: string[]): number {
  return new Set(masteredIds.filter(isValidCorrelativeId)).size;
}

export function tabelMastroBonus(masteredIds: string[]): number {
  return Math.floor(countMasteredCorrelatives(masteredIds) / 5) * 2;
}

export interface CorrelativeDrillQuestion {
  target: CorrelativeEntry;
  promptZh: string;
  hintFormula: string;
}

export function pickDrillQuestion(
  masteredIds: string[],
  excludeId?: string,
  rng: () => number = Math.random,
): CorrelativeDrillQuestion {
  const done = new Set(masteredIds.filter(isValidCorrelativeId));
  let pool = CORRELATIVES.filter((c) => !done.has(c.id));
  if (pool.length === 0) pool = CORRELATIVES;
  const noRepeat = pool.filter((c) => c.id !== excludeId);
  if (noRepeat.length > 0) pool = noRepeat;
  const idx = Math.min(pool.length - 1, Math.floor(rng() * pool.length));
  const target = pool[idx];
  const p = CORRELATIVE_PREFIXES.find((x) => x.id === target.prefix)!;
  const s = CORRELATIVE_SUFFIXES.find((x) => x.id === target.suffix)!;
  return {
    target,
    promptZh: target.zh,
    hintFormula: `${p.label} ${p.zh} + ${s.label} ${s.zh}`,
  };
}
