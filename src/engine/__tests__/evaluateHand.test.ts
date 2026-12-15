import { describe, expect, it } from 'vitest';
import { evaluateHand, HAND_RANKS } from '../evaluateHand';
import { getWord } from '@/data/vocab';

const rank = (...ids: string[]) => evaluateHand(ids.map(getWord))?.id ?? null;

describe('10 级克制滚雪球牌型判定与优先级', () => {
  it('空手返回 null', () => expect(rank()).toBeNull());
  it('1. 词根大满贯：4 张同词根（100×8）', () => {
    expect(rank('ĝojo', 'ĝoji', 'ĝoja', 'ĝoje')).toBe('radika4');
    expect([HAND_RANKS.radika4.chips, HAND_RANKS.radika4.mult]).toEqual([100, 8]);
  });
  it('2. 词族三连：3 张同词根（65×6，高于反义对决）', () => {
    expect(rank('bona', 'malbona', 'bone')).toBe('familio');
    expect(rank('lerni', 'lernejo', 'lernanto')).toBe('familio');
  });
  it('3. 同性四连：4 张同词性（50×5，高于反义对决）', () => {
    expect(rank('domo', 'libro', 'akvo', 'tago')).toBe('kvaropo');
    expect(rank('bona', 'malbona', 'granda', 'nova')).toBe('kvaropo');
  });
  it('4. 同缀三连：3 张共享同一词缀（40×4）', () => {
    expect(rank('malbona', 'malgranda', 'malnova')).toBe('afikso3');
  });
  it('5. 四性拼盘：4 张不同词性（35×4，4 题回报合理高于 2 题反义对决）', () => {
    expect(rank('domo', 'nova', 'lerni', 'ofte')).toBe('plena');
    expect([HAND_RANKS.plena.chips, HAND_RANKS.plena.mult]).toEqual([35, 4]);
  });
  it('6. 反义对决：X + mal-X 正反成对（35×3，不再 2 张秒杀前期）', () => {
    expect(rank('bona', 'malbona')).toBe('kontrau');
    expect([HAND_RANKS.kontrau.chips, HAND_RANKS.kontrau.mult]).toEqual([35, 3]);
  });
  it('7. 同性三连：3 张同词性（30×3）', () => expect(rank('domo', 'libro', 'akvo')).toBe('triopo'));
  it('8. 同根对子：2 张非反义同词根（25×2）', () => {
    expect(rank('domo', 'dometo')).toBe('vortparo');
    expect(rank('lerni', 'lernejo')).toBe('vortparo');
  });
  it('9. 同性双连：2 张同词性（15×2）', () => expect(rank('domo', 'libro')).toBe('paro'));
  it('10. 单词：1 张牌（10×1）', () => expect(rank('domo')).toBe('unuopa'));
});
