import { describe, expect, it } from 'vitest';
import { analyzePhonetics, splitSyllables } from '../phonetics';
import { defaultHandLevels, getLeveledRank, PLANETS } from '@/data/planets';
import { SKIP_TAGS } from '@/data/tags';
import { scoreHand, type PlayedCard } from '../scoring';
import { generateQuestion } from '../quiz';
import { shopPrice } from '../runStore';
import { STRINGS } from '@/i18n/strings';
import { getWord, VOCAB } from '@/data/vocab';

const play = (id: string): PlayedCard => ({
  card: { uid: `p3_${id}`, wordId: id, edition: 'base' },
  word: getWord(id),
  correct: true,
});

describe('世界语音节切分与重音 IPA', () => {
  it('正确切分长词并高亮倒数第二音节重音', () => {
    const info = analyzePhonetics('malsanulejo');
    expect(info.syllables).toEqual(['mal', 'sa', 'nu', 'le', 'jo']);
    expect(info.stressIndex).toBe(3);
    expect(info.display).toBe('mal-sa-nu-LE-jo');
    expect(info.ipa).toBe('/mal.sa.nuˈle.jo/');
  });

  it('保留 aŭ 双元音不拆分成两个音节', () => {
    expect(splitSyllables('aŭdi')).toEqual(['aŭ', 'di']);
    expect(analyzePhonetics('aŭdi').display).toBe('AŬ-di');
    expect(analyzePhonetics('aŭdi').ipa).toBe('/ˈaw.di/');
  });

  it('正确转写带帽辅音 IPA', () => {
    expect(analyzePhonetics('feliĉa').ipa).toBe('/feˈli.t͡ʃa/');
  });
});

describe('星球牌型升级系统', () => {
  it('覆盖全部 10 种牌型且升级稳定增加基础筹码与倍率', () => {
    expect(PLANETS).toHaveLength(10);
    const lv1 = getLeveledRank('kontrau', 1);
    const lv3 = getLeveledRank('kontrau', 3);
    expect(lv3.chips).toBe(lv1.chips + 70);
    expect(lv3.mult).toBe(lv1.mult + 6);
  });

  it('scoreHand 正确采用升级后的牌型基础数值', () => {
    const levels = { ...defaultHandLevels(), kontrau: 3 };
    const r = scoreHand({
      played: [play('bona'), play('malbona')],
      jokers: [],
      handsPlayedThisBlind: 1,
      avgResponseMs: 5000,
      handLevels: levels,
    });
    // lv3 kontrau: (65+70) = 135 chips, (6+6) = 12 mult; + bona(11) + malbona(11) => 157 * 12 = 1884
    expect([r.chips, r.mult, r.total]).toEqual([157, 12, 1884]);
  });
});

describe('Phase 3 新题型：构词拼装与真假快判', () => {
  it('affix 构词拼装针对带词缀词生成 4 个不重复选项且含正确答案', () => {
    const q = generateQuestion('u1', getWord('lernejo'), VOCAB, 'affix', Math.random);
    expect(q.mode).toBe('affix');
    expect(q.options).toHaveLength(4);
    expect(new Set(q.options).size).toBe(4);
    expect(q.options[q.correctIndex]).toBe('lernejo');
    expect(q.prompt).toContain('lern-');
  });

  it('无词缀的单词请求 affix 时安全降级为 eo2zh', () => {
    const q = generateQuestion('u2', getWord('domo'), VOCAB, 'affix', Math.random);
    expect(q.mode).toBe('eo2zh');
    expect(q.options[q.correctIndex]).toBe('房子');
  });

  it('tf 真假快判生成 2 选项且真假判定准确', () => {
    const qTrue = generateQuestion('u3', getWord('domo'), VOCAB, 'tf', () => 0.1);
    expect(qTrue.mode).toBe('tf');
    expect(qTrue.options).toHaveLength(2);
    expect(qTrue.correctIndex).toBe(0);
    expect(qTrue.prompt).toContain('房子');

    const qFalse = generateQuestion('u4', getWord('domo'), VOCAB, 'tf', () => 0.9);
    expect(qFalse.correctIndex).toBe(1);
    expect(qFalse.prompt).not.toContain('房子');
  });
});

describe('跳关标签、半价与双语字典一致性', () => {
  it('6 种跳关标签完整且半价最低 $1', () => {
    expect(SKIP_TAGS).toHaveLength(6);
    expect(shopPrice(6, true)).toBe(3);
    expect(shopPrice(1, true)).toBe(1);
    expect(shopPrice(6, false)).toBe(6);
  });

  it('中文与世界语界面字典键完全一致', () => {
    expect(Object.keys(STRINGS.eo).sort()).toEqual(Object.keys(STRINGS.zh).sort());
  });
});
