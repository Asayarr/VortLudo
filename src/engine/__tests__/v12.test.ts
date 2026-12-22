import { describe, expect, it } from 'vitest';
import { BUILTIN_VOCAB, getWord } from '@/data/vocab';
import { ICONS } from '@/data/icons';
import { JOKERS, JOKER_BY_ID } from '@/data/jokers';
import { CORRELATIVES } from '@/data/correlatives';
import { scoreHand, type PlayedCard } from '../scoring';
import { parseSave } from '../saveSchema';
import { useGameStore } from '../runStore';

const played = (wordId: string): PlayedCard => ({
  card: { uid: `v12_${wordId}`, wordId, edition: 'base' },
  word: getWord(wordId),
  correct: true,
});

describe('v1.2.0 战线1 集成验收', () => {
  it('主词库已合并至 790+ 词，主图标库已合并至 74 个图标，小丑含 v1.2+ 词缀', () => {
    expect(BUILTIN_VOCAB.length).toBeGreaterThanOrEqual(790);
    expect(Object.keys(ICONS).length).toBeGreaterThanOrEqual(74);
    expect(JOKERS.length).toBeGreaterThanOrEqual(17);
    expect(JOKER_BY_ID['tabel-mastro']).toBeDefined();
  });

  it('45 宫格大师小丑按每 5 格 +2 倍率正确结算（满 45 格 +18 倍率）', () => {
    const zero = scoreHand({
      played: [played('domo')],
      jokers: ['tabel-mastro'],
      handsPlayedThisBlind: 0,
      avgResponseMs: 2000,
      correlativeMastered: 4,
    });
    expect(zero.mult).toBe(1);

    const five = scoreHand({
      played: [played('domo')],
      jokers: ['tabel-mastro'],
      handsPlayedThisBlind: 0,
      avgResponseMs: 2000,
      correlativeMastered: 5,
    });
    expect(five.mult).toBe(3);

    const full = scoreHand({
      played: [played('domo')],
      jokers: ['tabel-mastro'],
      handsPlayedThisBlind: 0,
      avgResponseMs: 2000,
      correlativeMastered: 45,
    });
    expect(full.mult).toBe(19);
  });

  it('存档兼容解析 correlativeMastery 并自动去重过滤非法值', () => {
    expect(parseSave(JSON.stringify({ version: 1 })).correlativeMastery).toEqual([]);
    const parsed = parseSave(
      JSON.stringify({ version: 1, correlativeMastery: ['kiu', 'kiu', 'ĉiam', 'bogus', 123] }),
    );
    expect(parsed.correlativeMastery).toEqual(['kiu', 'ĉiam']);
  });

  it('Store.toggleCorrelativeMastery 支持切换、强制点亮并忽略非法 ID', () => {
    useGameStore.setState((s) => ({ save: { ...s.save, correlativeMastery: [] } }));
    useGameStore.getState().toggleCorrelativeMastery('bogus');
    expect(useGameStore.getState().save.correlativeMastery).toEqual([]);

    useGameStore.getState().toggleCorrelativeMastery(CORRELATIVES[0].id, true);
    useGameStore.getState().toggleCorrelativeMastery(CORRELATIVES[0].id, true);
    expect(useGameStore.getState().save.correlativeMastery).toEqual([CORRELATIVES[0].id]);

    useGameStore.getState().toggleCorrelativeMastery(CORRELATIVES[0].id);
    expect(useGameStore.getState().save.correlativeMastery).toEqual([]);
  });
});
