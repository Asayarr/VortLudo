import { describe, expect, it } from 'vitest';
import { scoreHand, type PlayedCard } from '../scoring';
import { parseCustomVocabJson } from '../customVocab';
import { getBlind } from '../blinds';
import { getWord } from '@/data/vocab';
import { buildZamenhofGrid, type ZamenhofMood } from '@/components/ZamenhofCompanion';
import type { CardEdition } from '@/types/game';

let n = 0;
const play = (id: string, correct = true, edition: CardEdition = 'base'): PlayedCard => ({
  card: { uid: `p2_${n++}`, wordId: id, edition },
  word: getWord(id),
  correct,
});

describe('Phase 2 新增词缀小丑', () => {
  it('-et- 单牌 +40 筹码 +4 倍率', () => {
    const r = scoreHand({ played: [play('domo')], jokers: ['et'], handsPlayedThisBlind: 1, avgResponseMs: 5000 });
    expect([r.chips, r.mult, r.total]).toEqual([61, 5, 305]);
  });

  it('ĝis- 最后一手背水一战 +60 筹码 +6 倍率', () => {
    const r = scoreHand({
      played: [play('domo')],
      jokers: ['gis'],
      handsPlayedThisBlind: 3,
      avgResponseMs: 5000,
      isLastHand: true,
    });
    expect([r.chips, r.mult, r.total]).toEqual([81, 7, 567]);
  });

  it('ĉi- 四性全明星 ×2.5 倍率', () => {
    const r = scoreHand({
      played: [play('domo'), play('bona'), play('lerni'), play('bone')],
      jokers: ['ci'],
      handsPlayedThisBlind: 1,
      avgResponseMs: 5000,
    });
    expect(r.rank?.id).toBe('plena');
    expect(r.mult).toBe(15);
  });

  it('-eg- 全息/多彩词卡额外 ×1.5 倍率', () => {
    const r = scoreHand({
      played: [play('domo', true, 'holo')],
      jokers: ['eg'],
      handsPlayedThisBlind: 1,
      avgResponseMs: 5000,
    });
    expect(r.mult).toBe(16.5);
  });

  it('成长型小丑 -ist-、-il-、senfina-scio 与 vortaro-mastro', () => {
    const r = scoreHand({
      played: [play('domo'), play('libro')],
      jokers: ['ist', 'il', 'senfina-scio', 'vortaro-mastro'],
      handsPlayedThisBlind: 1,
      avgResponseMs: 5000,
      masteredCount: 15, // +3 mult
      discardsUsedThisBlind: 2, // +40 chips
      packsBought: 3, // +6 mult
    });
    // paro 20×2, domo+11, libro+13, il+40 => 84 chips; mult = (2 + 3 + 6) * 1.5 = 16.5
    expect(r.chips).toBe(84);
    expect(r.mult).toBe(16.5);
  });
});

describe('自定义 JSON 词表导入', () => {
  it('自动转写 x-法并识别词性，跳过重复和非法条目', () => {
    const raw = JSON.stringify([
      { eo: 'cxokolado', zh: '巧克力' },
      { eo: 'domo', zh: '重复词' },
      { eo: 'invalid', zh: '无词尾' },
      { eo: 'bicikli', zh: '骑车' },
    ]);
    const res = parseCustomVocabJson(raw, new Set(['domo']));
    expect(res.error).toBeUndefined();
    expect(res.added.map((w) => [w.eo, w.pos])).toEqual([
      ['ĉokolado', 'noun'],
      ['bicikli', 'verb'],
    ]);
    expect(res.skipped).toBe(2);
  });

  it('非法 JSON 返回友好错误', () => {
    expect(parseCustomVocabJson('{bad', new Set()).error).toBeDefined();
  });
});

describe('Ante 8 与无尽模式', () => {
  it('Ante 9 无尽模式目标分持续指数攀升', () => {
    expect(getBlind(9, 0).target).toBeGreaterThan(getBlind(8, 0).target);
    expect(getBlind(6, 2).boss).toBe('muro');
    expect(getBlind(6, 2).target).toBe(getBlind(6, 0).target * 3);
  });
});

describe('Q版像素柴门霍夫肖像帧', () => {
  it('所有表情与眨眼/说话帧严格为 24x24 像素', () => {
    const moods: ZamenhofMood[] = ['idle', 'happy', 'thinking', 'oops'];
    for (const m of moods) {
      for (const blink of [false, true]) {
        for (const talk of [false, true]) {
          const grid = buildZamenhofGrid(m, blink, talk);
          expect(grid.length, `${m}-${blink}-${talk}`).toBe(24);
          for (const row of grid) expect(row.length).toBe(24);
        }
      }
    }
  });
});
