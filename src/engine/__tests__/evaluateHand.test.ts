import { describe, expect, it } from 'vitest';
import { evaluateHand, HAND_RANKS } from '../evaluateHand';
import { getWord } from '@/data/vocab';

const rank = (...ids: string[]) => evaluateHand(ids.map(getWord))?.id ?? null;

describe('10 级世界语牌型判定与优先级', () => {
  it('空手返回 null', () => expect(rank()).toBeNull());
  it('1. 词根大满贯：4 张同词根（优先级高于四性拼盘）', () => {
    expect(rank('ĝojo', 'ĝoji', 'ĝoja', 'ĝoje')).toBe('radika4');
    expect([HAND_RANKS.radika4.chips, HAND_RANKS.radika4.mult]).toEqual([120, 10]);
  });
  it('2. 词族三连：3 张同词根（高于反义对决）', () => {
    expect(rank('bona', 'malbona', 'bone')).toBe('familio');
    expect(rank('lerni', 'lernejo', 'lernanto')).toBe('familio');
  });
  it('3. 反义对决：X + mal-X 正反成对（高于同性四连与同根对子）', () => {
    expect(rank('bona', 'malbona')).toBe('kontrau');
    expect(rank('bona', 'malbona', 'granda', 'nova')).toBe('kontrau');
  });
  it('4. 同性四连：4 张同词性', () => expect(rank('domo', 'libro', 'akvo', 'tago')).toBe('kvaropo'));
  it('5. 同缀三连：3 张共享同一词缀（高于同性三连）', () => {
    expect(rank('malbona', 'malgranda', 'malnova')).toBe('afikso3');
  });
  it('6. 同根对子：2 张非反义同词根（高于四性拼盘）', () => {
    expect(rank('domo', 'dometo')).toBe('vortparo');
    expect(rank('lerni', 'lernejo')).toBe('vortparo');
  });
  it('7. 同性三连：3 张同词性', () => expect(rank('domo', 'libro', 'akvo')).toBe('triopo'));
  it('8. 四性拼盘：4 张不同词根凑齐 -o -a -i -e（基础 25×2，不再虚高）', () => {
    expect(rank('domo', 'nova', 'lerni', 'ofte')).toBe('plena');
    expect([HAND_RANKS.plena.chips, HAND_RANKS.plena.mult]).toEqual([25, 2]);
  });
  it('9. 同性双连：2 张同词性', () => expect(rank('domo', 'libro')).toBe('paro'));
  it('10. 单词：1 张牌', () => expect(rank('domo')).toBe('unuopa'));
});
