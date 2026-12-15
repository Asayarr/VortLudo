import { describe, expect, it } from 'vitest';
import { scoreHand, type PlayedCard } from '../scoring';
import { getWord } from '@/data/vocab';
import type { CardEdition, JokerId } from '@/types/game';

let n = 0;
const play = (id: string, correct = true, edition: CardEdition = 'base'): PlayedCard => ({
  card: { uid: `c${n++}`, wordId: id, edition },
  word: getWord(id),
  correct,
});
const score = (played: PlayedCard[], jokers: JokerId[] = [], handsPlayedThisBlind = 1, avgResponseMs = 9000) =>
  scoreHand({ played, jokers, handsPlayedThisBlind, avgResponseMs });

describe('计分管线', () => {
  it('单张 domo：10 + 11 筹码 × 1', () => {
    const r = score([play('domo')]);
    expect([r.chips, r.mult, r.total]).toEqual([21, 1, 21]);
  });

  it('-ej- 名词 +15 筹码', () => expect(score([play('domo')], ['ej']).total).toBe(36));

  it('ek- 只在盲注第一手 ×2', () => {
    expect(score([play('domo')], ['ek'], 0).total).toBe(42);
    expect(score([play('domo')], ['ek'], 1).total).toBe(21);
  });

  it('+倍率 与 ×倍率 严格按槽位从左到右结算', () => {
    const hand = () => [play('domo'), play('bona'), play('granda')];
    // 同性双连 15×2，筹码 15+11+11+15 = 52
    expect(score(hand(), ['ul', 'ge']).total).toBe(52 * 15); // (2+8)×1.5
    expect(score(hand(), ['ge', 'ul']).total).toBe(52 * 11); // 2×1.5+8
  });

  it('re- 让第一张计分牌重触发', () => {
    const r = score([play('domo')], ['re']);
    expect(r.total).toBe(32);
    expect(r.steps.filter((s) => s.kind === 'card')).toHaveLength(2);
  });

  it('KS 志愿者重触发社交主题词', () => expect(score([play('amiko')], ['ks-volontulo']).total).toBe(36));

  it('mal- 形容词 +3 倍率，反义对决再 ×2', () => {
    const r = score([play('bona'), play('malbona')], ['mal']);
    expect(r.rank?.id).toBe('kontrau');
    // 反义对决 65×6；筹码 65+11+11=87；倍率 (6+3+3)*2=24
    expect([r.chips, r.mult, r.total]).toEqual([87, 24, 2088]);
  });

  it('多彩版 ×1.5 后向下取整', () => {
    const r = score([play('domo', true, 'polychrome')]);
    expect(r.mult).toBe(1.5);
    expect(r.total).toBe(31);
  });

  it('部分答错：答错的牌 fizzle 不计分', () => {
    const r = score([play('domo'), play('bona', false)]);
    expect(r.total).toBe(21);
    expect(r.steps.some((s) => s.kind === 'fizzle')).toBe(true);
  });

  it('全部答错：0 分、无牌型、不出现 NaN', () => {
    const r = score([play('domo', false), play('bona', false)], ['ul', 'ge', 'ek', 'mal'], 0, 100);
    expect(r.rank).toBeNull();
    expect(r.total).toBe(0);
    expect(Number.isNaN(r.total)).toBe(false);
    expect(r.money).toBe(0);
  });

  it('绿星：速答加倍率并给 $1', () => {
    const r = score([play('domo')], ['verda-stelo'], 1, 2000);
    expect(r.total).toBe(21 * 7);
    expect(r.money).toBe(1);
  });
});
