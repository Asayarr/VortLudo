import { describe, expect, it } from 'vitest';
import { evaluateHand } from '../evaluateHand';
import { getWord } from '@/data/vocab';

const rank = (...ids: string[]) => evaluateHand(ids.map(getWord))?.id ?? null;

describe('牌型判定', () => {
  it('空手返回 null', () => expect(rank()).toBeNull());
  it('四性全明星', () => expect(rank('domo', 'bona', 'lerni', 'bone')).toBe('plena'));
  it('同词根三张 = 词族风暴', () => expect(rank('bona', 'malbona', 'bone')).toBe('familio'));
  it('lern- 三兄弟 = 词族风暴', () => expect(rank('lernejo', 'lernanto', 'lerni')).toBe('familio'));
  it('三张 mal- 词 = 词族风暴（高于同性三连）', () => expect(rank('malbona', 'malgranda', 'malnova')).toBe('familio'));
  it('同性四连', () => expect(rank('domo', 'libro', 'akvo', 'tago')).toBe('kvaropo'));
  it('同性三连', () => expect(rank('domo', 'libro', 'akvo')).toBe('triopo'));
  it('同根对子', () => expect(rank('lerni', 'lernejo')).toBe('vortparo'));
  it('同性双连', () => expect(rank('domo', 'libro')).toBe('paro'));
  it('单词', () => expect(rank('domo')).toBe('unuopa'));
});
