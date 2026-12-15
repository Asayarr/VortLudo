import { describe, expect, it } from 'vitest';
import { drawWeight, masteryOf, updateSrs } from '../srs';
import { drawCards, weightedDraw } from '../deck';
import { generateQuestion } from '../quiz';
import { parseSave } from '../saveSchema';
import { getBlind, interestFor } from '../blinds';
import { VOCAB, getWord } from '@/data/vocab';
import type { CardInstance } from '@/types/game';

const cards = (k: number, prefix = 'u'): CardInstance[] =>
  Array.from({ length: k }, (_, i) => ({ uid: `${prefix}${i}`, wordId: VOCAB[i].id, edition: 'base' }));
const seq = (...xs: number[]) => {
  let i = 0;
  return () => xs[i++ % xs.length];
};

describe('SM-2 复习', () => {
  it('连续答对间隔增长 1 → 3 → 8', () => {
    let r = updateSrs(undefined, 'domo', true, 0);
    expect(r.intervalDays).toBe(1);
    r = updateSrs(r, 'domo', true, 0);
    expect(r.intervalDays).toBe(3);
    r = updateSrs(r, 'domo', true, 0);
    expect(r.intervalDays).toBe(8);
    expect(masteryOf(r)).toBe('konata');
  });
  it('答错清零并累计遗忘，抽牌权重升高', () => {
    const good = updateSrs(undefined, 'domo', true, 0);
    const bad = updateSrs(good, 'domo', false, 0);
    expect(bad.reps).toBe(0);
    expect(bad.lapses).toBe(1);
    expect(drawWeight(bad, 0)).toBeGreaterThan(drawWeight(good, -1));
    expect(masteryOf(bad)).toBe('lernata');
  });
});

describe('抽牌', () => {
  it('空牌堆返回空，不死循环', () => {
    expect(weightedDraw([], 3, () => 1, Math.random).drawn).toEqual([]);
    const r = drawCards({ draw: [], discard: [] }, 5, () => 1, Math.random);
    expect(r.drawn).toEqual([]);
  });
  it('要的比有的多时全部抽出', () => {
    expect(weightedDraw(cards(3), 10, () => 1, Math.random).drawn).toHaveLength(3);
  });
  it('高权重的牌优先被抽到', () => {
    const pile = cards(5);
    const r = weightedDraw(pile, 1, (c) => (c.uid === 'u3' ? 1000 : 1), seq(0.5));
    expect(r.drawn[0].uid).toBe('u3');
  });
  it('抽牌堆不够时把弃牌堆洗回，总牌数守恒', () => {
    const r = drawCards({ draw: cards(2, 'd'), discard: cards(3, 'x') }, 4, () => 1, Math.random);
    expect(r.drawn).toHaveLength(4);
    expect(r.discard).toHaveLength(0);
    expect(r.draw).toHaveLength(1);
    const all = new Set([...r.drawn, ...r.draw].map((c) => c.uid));
    expect(all.size).toBe(5);
  });
});

describe('出题', () => {
  it('4 个不重复选项，正确答案位置准确', () => {
    const q = generateQuestion('u1', getWord('domo'), VOCAB, 'eo2zh', Math.random);
    expect(q.options).toHaveLength(4);
    expect(new Set(q.options).size).toBe(4);
    expect(q.options[q.correctIndex]).toBe('房子');
    expect(q.prompt).toBe('domo');
  });
  it('看中文选世界语', () => {
    const q = generateQuestion('u1', getWord('bona'), VOCAB, 'zh2eo', Math.random);
    expect(q.prompt).toBe('好的');
    expect(q.options[q.correctIndex]).toBe('bona');
  });
  it('词库很小时也不崩', () => {
    const q = generateQuestion('u1', getWord('domo'), [getWord('domo'), getWord('bona')], 'eo2zh', Math.random);
    expect(q.options[q.correctIndex]).toBe('房子');
    expect(q.options.length).toBe(2);
  });
});

describe('存档容错', () => {
  it('损坏 JSON 回退默认存档', () => {
    expect(parseSave('{oops').stats.runs).toBe(0);
    expect(parseSave('[1,2]').settings.crt).toBe(true);
    expect(parseSave(null).version).toBe(1);
  });
  it('缺字段合并默认值，非法值被修正', () => {
    const s = parseSave(
      JSON.stringify({ settings: { crt: false, volume: 9 }, srs: { domo: { lapses: 2 }, bad: 5 }, seenJokers: ['mal', 'hack'] }),
    );
    expect(s.settings.crt).toBe(false);
    expect(s.settings.volume).toBe(1);
    expect(s.srs.domo.lapses).toBe(2);
    expect(s.srs.domo.ease).toBe(2.5);
    expect(s.srs.bad).toBeUndefined();
    expect(s.seenJokers).toEqual(['mal']);
  });
});

describe('盲注与经济', () => {
  it('Boss 目标分是小盲注的两倍', () => {
    expect(getBlind(1, 2).target).toBe(getBlind(1, 0).target * 2);
    expect(getBlind(1, 2).boss).toBe('rapida');
  });
  it('利息每 $5 得 $1，封顶 $5', () => {
    expect(interestFor(4)).toBe(0);
    expect(interestFor(12)).toBe(2);
    expect(interestFor(99)).toBe(5);
  });
});
