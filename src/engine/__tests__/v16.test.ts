import { describe, expect, it } from 'vitest';
import { formatBigNum, formatMult, computeFlameLevel } from '../formatNum';
import {
  ACTIVE_SEALS,
  SEALS,
  SEAL_BY_ID,
  isValidSeal,
  sealDesc,
  sealName,
  sealShort,
  type ActiveCardSeal,
} from '@/data/seals';
import {
  SPECTRALS,
  SPECTRAL_BY_ID,
  spectralDesc,
  spectralName,
  spectralRisk,
} from '@/data/spectrals';
import { BOOSTER_PACK_BY_ID, generatePackContent, rollShopPacks } from '@/data/packs';
import { ALL_THEMES, BUILTIN_VOCAB, getWord } from '@/data/vocab';
import { MAX_CONSUMABLES } from '@/data/consumables';
import { defaultHandLevels } from '@/data/planets';
import { JOKER_BY_ID } from '@/data/jokers';
import { HAND_RANKS, RANK_ORDER } from '../evaluateHand';
import { cardChips, scoreHand } from '../scoring';
import { endlessTierName, getBlind } from '../blinds';
import {
  getHandSize,
  getMaxJokers,
  jokerSellValue,
  useGameStore,
} from '../runStore';
import type { CardInstance, Lang, SpectralId } from '@/types/game';

const EMOJI_RE = /\p{Emoji_Presentation}/u;

function seededRng(seed = 160): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}

function makeCard(
  uid: string,
  wordId: string,
  opts?: Partial<Pick<CardInstance, 'edition' | 'enhancement' | 'seal'>>,
): CardInstance {
  return {
    uid,
    wordId,
    edition: opts?.edition ?? 'base',
    enhancement: opts?.enhancement ?? 'none',
    seal: opts?.seal,
  };
}

describe('v1.6.0 大数格式化与三级火焰判定 (formatNum.ts)', () => {
  it('formatBigNum 在 1e6 以下保留精确整数，1e6 及以上切 Balatro 科学计数法，并安全处理负数与非有限值', () => {
    expect(formatBigNum(0)).toBe('0');
    expect(formatBigNum(42)).toBe('42');
    expect(formatBigNum(999_999)).toBe('999999');
    expect(formatBigNum(12_345.9)).toBe('12345');

    expect(formatBigNum(1_000_000)).toBe('1.00e6');
    expect(formatBigNum(1_250_000)).toBe('1.25e6');
    expect(formatBigNum(9_999_999)).toBe('1.00e7');
    expect(formatBigNum(4_800_000_000)).toBe('4.80e9');
    expect(formatBigNum(3_140_000_000_000)).toBe('3.14e12');

    expect(formatBigNum(-42)).toBe('-42');
    expect(formatBigNum(-1_250_000)).toBe('-1.25e6');
    expect(formatBigNum(Number.POSITIVE_INFINITY)).toBe('∞');
    expect(formatBigNum(Number.NEGATIVE_INFINITY)).toBe('∞');
    expect(formatBigNum(Number.NaN)).toBe('∞');
  });

  it('formatMult 在 100k 以下保留至多两位小数，>= 100_000 切科学计数法', () => {
    expect(formatMult(1)).toBe('1');
    expect(formatMult(2.5)).toBe('2.5');
    expect(formatMult(12.346)).toBe('12.35');
    expect(formatMult(99_999.99)).toBe('99999.99');

    expect(formatMult(100_000)).toBe('1.00e5');
    expect(formatMult(250_000)).toBe('2.50e5');
    expect(formatMult(999_999)).toBe('1.00e6');
    expect(formatMult(-150_000)).toBe('-1.50e5');
    expect(formatMult(Number.POSITIVE_INFINITY)).toBe('∞');
  });

  it('computeFlameLevel 准确区分 0/1/2/3 四档火焰并遵守 lowPower 与无尽模式阈值', () => {
    // lowPower 或非正数强制 0 档
    expect(computeFlameLevel(500_000, 300, true, true)).toBe(0);
    expect(computeFlameLevel(0, 300, false, false)).toBe(0);
    expect(computeFlameLevel(-100, 300, false, false)).toBe(0);

    // 低于 1 档阈值 -> 0
    expect(computeFlameLevel(299, 300, false, false)).toBe(0);
    expect(computeFlameLevel(399, 1000, false, false)).toBe(0);

    // 1 档：>= target 或 >= 400
    expect(computeFlameLevel(300, 300, false, false)).toBe(1);
    expect(computeFlameLevel(400, 1000, false, false)).toBe(1);

    // 2 档：>= target * 2 或 >= 1200
    expect(computeFlameLevel(600, 300, false, false)).toBe(2);
    expect(computeFlameLevel(1200, 2000, false, false)).toBe(2);
    // target * 5 但不足 3000 仍应为 2 档
    expect(computeFlameLevel(1500, 300, false, false)).toBe(2);

    // 3 档：>= 100k，或无尽 >= 50k，或 >= target * 5 && >= 3000
    expect(computeFlameLevel(3000, 600, false, false)).toBe(3);
    expect(computeFlameLevel(100_000, 500_000, false, false)).toBe(3);
    expect(computeFlameLevel(50_000, 500_000, true, false)).toBe(3);
    // 非无尽 50k 面对高目标仍为 2 档（>= 1200）
    expect(computeFlameLevel(50_000, 500_000, false, false)).toBe(2);
  });
});

describe('v1.6.0 蜡封印章 (seals.ts) 与幽灵秘典 (spectrals.ts) 数据完整性', () => {
  it('全部 4 种蜡封印章三语元数据非空、索引完整且零彩色 Emoji', () => {
    const expectedIds: ActiveCardSeal[] = ['red', 'blue', 'gold', 'purple'];
    expect(SEALS).toHaveLength(4);
    expect(ACTIVE_SEALS).toEqual(expectedIds);
    expect(isValidSeal('none')).toBe(true);
    expect(isValidSeal('invalid')).toBe(false);

    for (const id of expectedIds) {
      expect(isValidSeal(id)).toBe(true);
      const def = SEAL_BY_ID[id];
      expect(def).toBeDefined();
      expect(def.glyph.trim().length).toBeGreaterThan(0);

      for (const lang of ['zh', 'en', 'eo'] as Lang[]) {
        expect(sealName(id, lang).trim().length).toBeGreaterThan(0);
        expect(sealShort(id, lang).trim().length).toBeGreaterThan(0);
        expect(sealDesc(id, lang).trim().length).toBeGreaterThan(0);
      }

      const joined = [
        def.glyph,
        def.eo,
        def.zh,
        def.en,
        def.shortZh,
        def.shortEn,
        def.shortEo,
        def.descZh,
        def.descEn,
        def.descEo,
      ].join('');
      expect(EMOJI_RE.test(joined)).toBe(false);
    }
  });

  it('全部 8 种幽灵秘典三语元数据非空、选牌标记准确且零彩色 Emoji', () => {
    const expectedIds: SpectralId[] = [
      'ektoplasmo',
      'hekso',
      'dejavuo',
      'tranco',
      'talismano',
      'mediumo',
      'fantomo',
      'nigra-truo',
    ];
    expect(SPECTRALS).toHaveLength(8);
    expect(SPECTRALS.map((s) => s.id)).toEqual(expectedIds);

    for (const id of expectedIds) {
      const def = SPECTRAL_BY_ID[id];
      expect(def).toBeDefined();
      expect(def.glyph.trim().length).toBeGreaterThan(0);

      for (const lang of ['zh', 'en', 'eo'] as Lang[]) {
        expect(spectralName(id, lang).trim().length).toBeGreaterThan(0);
        expect(spectralDesc(id, lang).trim().length).toBeGreaterThan(0);
        expect(spectralRisk(id, lang).trim().length).toBeGreaterThan(0);
      }

      const joined = [
        def.glyph,
        def.eo,
        def.zh,
        def.en,
        def.descZh,
        def.descEn,
        def.descEo,
        def.riskZh,
        def.riskEn,
        def.riskEo,
      ].join('');
      expect(EMOJI_RE.test(joined)).toBe(false);
    }

    expect(SPECTRAL_BY_ID.dejavuo.needsSelection).toBe(true);
    expect(SPECTRAL_BY_ID.tranco.needsSelection).toBe(true);
    expect(SPECTRAL_BY_ID.talismano.needsSelection).toBe(true);
    expect(SPECTRAL_BY_ID.mediumo.needsSelection).toBe(true);
    expect(SPECTRAL_BY_ID.ektoplasmo.needsSelection).toBe(false);
    expect(SPECTRAL_BY_ID.hekso.needsSelection).toBe(false);
    expect(SPECTRAL_BY_ID.fantomo.needsSelection).toBe(false);
    expect(SPECTRAL_BY_ID['nigra-truo'].needsSelection).toBe(false);
    expect(SPECTRAL_BY_ID['nigra-truo'].rare).toBe(true);
  });
});

describe('v1.6.0 四色蜡封印章在计分引擎与状态机中的完整机制', () => {
  const domo = getWord('domo');

  it('红蜡封：出牌计分重触发 +1 次（含镀层/材质）、可与 re 小丑叠加至 3 次，且留手钢铁卡额外重触发 ×1.5', () => {
    const plainFoil = makeCard('c1', 'domo', { edition: 'foil' });
    const redFoil = makeCard('c2', 'domo', { edition: 'foil', seal: 'red' });

    const baseRes = scoreHand({
      played: [{ card: plainFoil, word: domo, correct: true }],
      jokers: [],
      handsPlayedThisBlind: 0,
      avgResponseMs: 1500,
    });
    const redRes = scoreHand({
      played: [{ card: redFoil, word: domo, correct: true }],
      jokers: [],
      handsPlayedThisBlind: 0,
      avgResponseMs: 1500,
    });

    // 红蜡封让单张闪箔卡额外触发 1 次（牌面筹码 + 50 闪箔筹码均再加 1 次）
    const perTriggerChips = cardChips(domo) + 50;
    expect(redRes.chips - baseRes.chips).toBe(perTriggerChips);
    expect(redRes.steps.filter((s) => s.kind === 'card')).toHaveLength(2);
    expect(redRes.steps.filter((s) => s.kind === 'edition')).toHaveLength(2);

    // 红蜡封 + re 小丑叠加：总触发次数 = 1 + 1 (re) + 1 (red) = 3 次！
    const redReRes = scoreHand({
      played: [{ card: redFoil, word: domo, correct: true }],
      jokers: ['re'],
      handsPlayedThisBlind: 0,
      avgResponseMs: 1500,
    });
    expect(redReRes.steps.filter((s) => s.kind === 'card')).toHaveLength(3);
    expect(redReRes.chips - baseRes.chips).toBe(perTriggerChips * 2);

    // 留手钢铁卡 + 红蜡封：×1.5 触发 2 次（基础倍率 1 -> 1.5 -> 2.25）
    const heldRedSteel = makeCard('h1', 'bona', { enhancement: 'steel', seal: 'red' });
    const steelRes = scoreHand({
      played: [{ card: makeCard('p1', 'domo'), word: domo, correct: true }],
      jokers: [],
      handsPlayedThisBlind: 0,
      avgResponseMs: 1500,
      heldInHand: [heldRedSteel],
    });
    expect(steelRes.steps.filter((s) => s.kind === 'held')).toHaveLength(2);
    expect(steelRes.mult).toBeCloseTo(2.25, 2);

    // 留手钢铁卡 + 红蜡封 + igx 共鸣小丑：触发 3 次（1.5^3 = 3.38）
    const steelIgxRes = scoreHand({
      played: [{ card: makeCard('p2', 'domo'), word: domo, correct: true }],
      jokers: ['igx'],
      handsPlayedThisBlind: 0,
      avgResponseMs: 1500,
      heldInHand: [heldRedSteel],
    });
    expect(steelIgxRes.steps.filter((s) => s.kind === 'held')).toHaveLength(3);
    expect(steelIgxRes.mult).toBeCloseTo(3.38, 2);
  });

  it('金蜡封：每次触发奖励 +$3 并记录 kind: seal 步骤；配合 re 小丑触发 2 次共 +$6', () => {
    const goldCard = makeCard('g1', 'domo', { seal: 'gold' });
    const res1 = scoreHand({
      played: [{ card: goldCard, word: domo, correct: true }],
      jokers: [],
      handsPlayedThisBlind: 0,
      avgResponseMs: 2000,
    });
    expect(res1.money).toBe(3);
    const sealSteps1 = res1.steps.filter((s) => s.kind === 'seal');
    expect(sealSteps1).toHaveLength(1);
    expect(sealSteps1[0].tone).toBe('money');
    expect(sealSteps1[0].uid).toBe('g1');

    const res2 = scoreHand({
      played: [{ card: goldCard, word: domo, correct: true }],
      jokers: ['re'],
      handsPlayedThisBlind: 0,
      avgResponseMs: 2000,
    });
    expect(res2.money).toBe(6);
    expect(res2.steps.filter((s) => s.kind === 'seal')).toHaveLength(2);
  });

  it('紫蜡封：主动弃牌生成随机卷轴，并严格遵守 MAX_CONSUMABLES 上限', () => {
    useGameStore.getState().startNewRun('verda', 'blanka');
    useGameStore.getState().startCurrentBlind();

    const p1 = makeCard('purp_1', 'domo', { seal: 'purple' });
    const p2 = makeCard('purp_2', 'bona', { seal: 'purple' });
    const plain = makeCard('plain_1', 'lerni');

    useGameStore.setState({
      phase: 'play',
      discardsLeft: 3,
      consumables: [],
      hand: [p1, plain],
      selected: ['purp_1'],
    });
    useGameStore.getState().discardSelected();
    expect(useGameStore.getState().consumables).toHaveLength(1);

    // 若只剩 1 个空位，同时弃掉 2 张紫蜡封牌也只能补满到 MAX_CONSUMABLES
    useGameStore.setState({
      phase: 'play',
      discardsLeft: 2,
      consumables: ['folio'],
      hand: [p1, p2, plain],
      selected: ['purp_1', 'purp_2'],
    });
    useGameStore.getState().discardSelected();
    expect(useGameStore.getState().consumables).toHaveLength(MAX_CONSUMABLES);

    // 卷轴槽已满时弃紫蜡封不会溢出
    const fullBefore = [...useGameStore.getState().consumables];
    useGameStore.setState({
      phase: 'play',
      discardsLeft: 1,
      hand: [p1, plain],
      selected: ['purp_1'],
    });
    useGameStore.getState().discardSelected();
    expect(useGameStore.getState().consumables).toEqual(fullBefore);
  });

  it('蓝蜡封：过关时留在手牌中自动将最后打出的牌型升 1 级，并写入 roundSummary.blueSealUpgrades', () => {
    useGameStore.getState().startNewRun('verda', 'blanka');
    const playedCard = makeCard('play_1', 'domo');
    const blue1 = makeCard('blue_1', 'bona', { seal: 'blue' });
    const blue2 = makeCard('blue_2', 'lerni', { seal: 'blue' });

    useGameStore.setState({
      phase: 'scoring',
      ante: 1,
      blindIndex: 0,
      blind: getBlind(1, 0, 'blanka'),
      score: 0,
      handsLeft: 3,
      handLevels: defaultHandLevels(),
      lastPlayedRankId: null,
      hand: [playedCard, blue1, blue2],
      deck: [playedCard, blue1, blue2],
      playback: {
        played: [{ card: playedCard, word: domo, correct: true }],
        heldHand: [blue1, blue2],
        result: {
          rank: HAND_RANKS.familio,
          steps: [],
          chips: 100,
          mult: 10,
          total: 1000,
          money: 0,
          brokenUids: [],
        },
        stepIndex: 0,
        displayChips: 100,
        displayMult: 10,
        activeUid: null,
        activeJokerId: null,
        activeSource: null,
        activeKind: null,
        shatteredUids: [],
        floatingText: '',
        floatingTone: 'neutral',
        done: true,
      },
    });

    useGameStore.getState().finishScoring();
    const after = useGameStore.getState();
    expect(after.phase).toBe('round_clear');
    expect(after.handLevels.familio).toBe(3); // 1 + 2 张蓝蜡封
    expect(after.roundSummary?.blueSealUpgrades).toEqual(['familio', 'familio']);
    expect(after.lastPlayedRankId).toBe('familio');
  });

  it('spegulo 镜像卷轴在手牌使用与修牌包中使用时均完整保留 card.seal', () => {
    useGameStore.getState().startNewRun('verda', 'blanka');
    const sealedCard = makeCard('mirror_src', 'domo', {
      edition: 'holo',
      enhancement: 'glass',
      seal: 'gold',
    });

    // 1. 对局中使用 spegulo
    useGameStore.setState({
      phase: 'play',
      hand: [sealedCard],
      deck: [sealedCard],
      drawPile: [],
      selected: ['mirror_src'],
      consumables: ['spegulo'],
    });
    useGameStore.getState().useConsumable(0);
    const deckAfterPlay = useGameStore.getState().deck;
    expect(deckAfterPlay).toHaveLength(2);
    const clonedPlay = deckAfterPlay.find((c) => c.uid !== 'mirror_src');
    expect(clonedPlay?.wordId).toBe('domo');
    expect(clonedPlay?.edition).toBe('holo');
    expect(clonedPlay?.enhancement).toBe('glass');
    expect(clonedPlay?.seal).toBe('gold');

    // 2. 修牌包中使用 spegulo
    const sealedCard2 = makeCard('mirror_pack_src', 'bona', {
      edition: 'foil',
      enhancement: 'steel',
      seal: 'red',
    });
    useGameStore.setState({
      phase: 'shop',
      deck: [sealedCard2],
      openPack: {
        packId: 'rulajpako',
        consumables: ['spegulo', 'vitro', 'ora-monero'],
        previewHand: [sealedCard2],
      },
      packSelectedUids: ['mirror_pack_src'],
    });
    useGameStore.getState().usePackConsumable('spegulo');
    const deckAfterPack = useGameStore.getState().deck;
    expect(deckAfterPack).toHaveLength(2);
    const clonedPack = deckAfterPack.find((c) => c.uid !== 'mirror_pack_src');
    expect(clonedPack?.wordId).toBe('bona');
    expect(clonedPack?.seal).toBe('red');
  });
});

describe('v1.6.0 幽灵秘典包、负片/多彩小丑与槽位规则', () => {
  it('spektrapako 生成 3 张不重复幽灵秘典与至多 5 张预览牌，并纳入商店补充包池', () => {
    expect(BOOSTER_PACK_BY_ID.spektrapako).toBeDefined();
    expect(EMOJI_RE.test(`${BOOSTER_PACK_BY_ID.spektrapako.glyph}${BOOSTER_PACK_BY_ID.spektrapako.zh}${BOOSTER_PACK_BY_ID.spektrapako.desc}`)).toBe(false);

    const deck = Array.from({ length: 12 }, (_, i) => makeCard(`d_${i}`, BUILTIN_VOCAB[i].id));
    let seq = 1;
    const pack = generatePackContent({
      packId: 'spektrapako',
      allVocab: BUILTIN_VOCAB,
      enabledThemes: [...ALL_THEMES],
      deck,
      ownedJokers: [],
      nextUid: () => `sp_${seq++}`,
      rng: seededRng(42),
    });

    expect(pack.packId).toBe('spektrapako');
    if (pack.packId === 'spektrapako') {
      expect(pack.spectrals).toHaveLength(3);
      expect(new Set(pack.spectrals).size).toBe(3);
      expect(pack.previewHand).toHaveLength(5);
    }

    // 多次随机抽商店包应能刷到 spektrapako
    const rng = seededRng(99);
    let sawSpectral = false;
    for (let i = 0; i < 40; i++) {
      if (rollShopPacks(rng).includes('spektrapako')) {
        sawSpectral = true;
        break;
      }
    }
    expect(sawSpectral).toBe(true);
  });

  it('ektoplasmo 将 1 张小丑转为负片、小丑上限 +1、手牌上限永久 -1（下限 4）', () => {
    expect(getMaxJokers('verda', [], null, 0)).toBe(5);
    expect(getMaxJokers('verda', [], null, 1)).toBe(6);
    expect(getMaxJokers('verda', [], null, 2)).toBe(7);
    expect(getHandSize('verda', [], null, 0)).toBe(7);
    expect(getHandSize('verda', [], null, -1)).toBe(6);
    expect(getHandSize('verda', [], null, -10)).toBe(4);

    useGameStore.getState().startNewRun('verda', 'blanka');
    useGameStore.setState({
      phase: 'shop',
      jokers: ['mal'],
      negativeJokers: [],
      handSizeDeltaFromSpectrals: 0,
      openPack: {
        packId: 'spektrapako',
        spectrals: ['ektoplasmo', 'dejavuo', 'nigra-truo'],
        previewHand: [],
      },
    });
    useGameStore.getState().usePackSpectral('ektoplasmo');

    const st = useGameStore.getState();
    expect(st.negativeJokers).toEqual(['mal']);
    expect(st.handSizeDeltaFromSpectrals).toBe(-1);
    expect(getMaxJokers(st.deckId, st.vouchers, st.challengeId, st.negativeJokers.length)).toBe(6);
    expect(getHandSize(st.deckId, st.vouchers, st.challengeId, st.handSizeDeltaFromSpectrals)).toBe(6);
    expect(st.openPack).toBeNull();

    // 手牌已达下限 4 时 ektoplasmo 应安全拦截，不扣穿下限
    useGameStore.setState({
      phase: 'shop',
      jokers: ['mal', 'ej'],
      negativeJokers: ['mal'],
      handSizeDeltaFromSpectrals: -3, // 7 - 3 = 4
      openPack: {
        packId: 'spektrapako',
        spectrals: ['ektoplasmo', 'dejavuo', 'nigra-truo'],
        previewHand: [],
      },
    });
    useGameStore.getState().usePackSpectral('ektoplasmo');
    expect(useGameStore.getState().negativeJokers).toEqual(['mal']);
    expect(useGameStore.getState().handSizeDeltaFromSpectrals).toBe(-3);
  });

  it('hekso 附魔 1 张小丑为多彩（计分 ×1.5）并摧毁其余全部已有小丑', () => {
    useGameStore.getState().startNewRun('verda', 'blanka');
    useGameStore.setState({
      phase: 'shop',
      jokers: ['mal', 'ej', 'ul'],
      polychromeJokers: [],
      negativeJokers: [],
      openPack: {
        packId: 'spektrapako',
        spectrals: ['hekso', 'dejavuo', 'fantomo'],
        previewHand: [],
      },
    });
    useGameStore.getState().usePackSpectral('hekso');

    const st = useGameStore.getState();
    expect(st.jokers).toHaveLength(1);
    expect(st.polychromeJokers).toEqual([st.jokers[0]]);
    expect(st.openPack).toBeNull();

    // 验证 scoreHand 对 polychromeJokers 应用 ×1.5 倍率
    const domo = getWord('domo');
    const card = makeCard('pc1', 'domo');
    const normalRes = scoreHand({
      played: [{ card, word: domo, correct: true }],
      jokers: ['ul'],
      handsPlayedThisBlind: 0,
      avgResponseMs: 2000,
    });
    const polyRes = scoreHand({
      played: [{ card, word: domo, correct: true }],
      jokers: ['ul'],
      polychromeJokers: ['ul'],
      handsPlayedThisBlind: 0,
      avgResponseMs: 2000,
    });
    expect(polyRes.mult).toBeCloseTo(normalRes.mult * 1.5, 2);
  });

  it('dejavuo / tranco / talismano / mediumo 分别为选中预览牌盖上 red / blue / gold / purple 蜡封', () => {
    const cases: Array<[SpectralId, ActiveCardSeal]> = [
      ['dejavuo', 'red'],
      ['tranco', 'blue'],
      ['talismano', 'gold'],
      ['mediumo', 'purple'],
    ];

    for (const [spectralId, expectedSeal] of cases) {
      useGameStore.getState().startNewRun('verda', 'blanka');
      const target = makeCard(`seal_t_${expectedSeal}`, 'domo');
      const other = makeCard(`seal_o_${expectedSeal}`, 'bona');
      useGameStore.setState({
        phase: 'shop',
        deck: [target, other],
        openPack: {
          packId: 'spektrapako',
          spectrals: [spectralId, 'fantomo', 'nigra-truo'],
          previewHand: [target, other],
        },
        packSelectedUids: [],
      });

      // spektrapako 最多单选 1 张：依次点两张会平滑切换为最后点击的那张
      useGameStore.getState().togglePackPreviewCard(other.uid);
      expect(useGameStore.getState().packSelectedUids).toEqual([other.uid]);
      useGameStore.getState().togglePackPreviewCard(target.uid);
      expect(useGameStore.getState().packSelectedUids).toEqual([target.uid]);

      useGameStore.getState().usePackSpectral(spectralId);
      const updated = useGameStore.getState().deck.find((c) => c.uid === target.uid);
      expect(updated?.seal).toBe(expectedSeal);
      expect(useGameStore.getState().openPack).toBeNull();
    }
  });

  it('fantomo 销毁 1 张预览牌、其余预览牌玻璃化并奖励 +$6；nigra-truo 将全部 10 种牌型 +1 级', () => {
    useGameStore.getState().startNewRun('verda', 'blanka');
    const deck = Array.from({ length: 12 }, (_, i) => makeCard(`f_${i}`, BUILTIN_VOCAB[i].id));
    const preview = deck.slice(0, 5);
    useGameStore.setState({
      phase: 'shop',
      money: 10,
      deck,
      openPack: {
        packId: 'spektrapako',
        spectrals: ['fantomo', 'nigra-truo', 'dejavuo'],
        previewHand: preview,
      },
    });
    useGameStore.getState().usePackSpectral('fantomo');

    let st = useGameStore.getState();
    expect(st.deck).toHaveLength(11);
    expect(st.money).toBe(16);
    const previewUidSet = new Set(preview.map((c) => c.uid));
    const survivingPreview = st.deck.filter((c) => previewUidSet.has(c.uid));
    expect(survivingPreview).toHaveLength(4);
    expect(survivingPreview.every((c) => c.enhancement === 'glass')).toBe(true);

    // nigra-truo 黑洞奇点：全部 10 种牌型全部 +1 级
    useGameStore.setState({
      handLevels: defaultHandLevels(),
      openPack: {
        packId: 'spektrapako',
        spectrals: ['nigra-truo', 'dejavuo', 'tranco'],
        previewHand: [],
      },
    });
    useGameStore.getState().usePackSpectral('nigra-truo');
    st = useGameStore.getState();
    expect(RANK_ORDER).toHaveLength(10);
    for (const rankId of RANK_ORDER) {
      expect(st.handLevels[rankId]).toBe(2);
    }
  });

  it('商店负片小丑在满槽时仍可购买、小丑上限 +1，出售清理 negativeJokers 并返还 +$2 溢价；sen-jokero 仍严锁 0 槽', () => {
    // sen-jokero 0 槽挑战即便传入 negativeCount=1 依然为 0
    expect(getMaxJokers('verda', ['jokera-krono'], 'sen-jokero', 1)).toBe(0);

    // 负片 / 多彩出售残值校验
    const baseRefund = Math.max(1, Math.floor(JOKER_BY_ID.mal.price / 2));
    expect(jokerSellValue('mal', false, false)).toBe(baseRefund);
    expect(jokerSellValue('mal', true, false)).toBe(baseRefund + 2);
    expect(jokerSellValue('mal', false, true)).toBe(baseRefund + 2);
    expect(jokerSellValue('mal', true, true)).toBe(baseRefund + 4);

    // 满 5 槽时商店购买 isNegative: true 小丑
    useGameStore.getState().startNewRun('verda', 'blanka');
    useGameStore.setState({
      phase: 'shop',
      money: 50,
      jokers: ['mal', 'ej', 'ul', 're', 'ek'],
      negativeJokers: [],
      polychromeJokers: [],
      shop: {
        jokers: [{ id: 'ge', sold: false, isNegative: true }],
        consumables: [],
        planets: [],
        packs: [],
        rerollCost: 3,
        halfPrice: false,
        voucher: null,
      },
    });
    const expectedCost = JOKER_BY_ID.ge.price + 3;
    useGameStore.getState().buyJoker(0);

    let st = useGameStore.getState();
    expect(st.jokers).toHaveLength(6);
    expect(st.jokers).toContain('ge');
    expect(st.negativeJokers).toContain('ge');
    expect(st.money).toBe(50 - expectedCost);
    expect(getMaxJokers(st.deckId, st.vouchers, st.challengeId, st.negativeJokers.length)).toBe(6);

    // 出售该负片小丑：清理 negativeJokers 并获得 +$2 溢价退款
    const geIdx = st.jokers.indexOf('ge');
    const expectedRefund = jokerSellValue('ge', true, false);
    const moneyBeforeSell = st.money;
    useGameStore.getState().sellJoker(geIdx);

    st = useGameStore.getState();
    expect(st.jokers).not.toContain('ge');
    expect(st.negativeJokers).not.toContain('ge');
    expect(st.money).toBe(moneyBeforeSell + expectedRefund);

    // sen-jokero 挑战下商店负片小丑也不得购买
    useGameStore.getState().startChallenge('sen-jokero');
    useGameStore.setState({
      phase: 'shop',
      money: 50,
      shop: {
        jokers: [{ id: 'ge', sold: false, isNegative: true }],
        consumables: [],
        planets: [],
        packs: [],
        rerollCost: 3,
        halfPrice: false,
        voucher: null,
      },
    });
    useGameStore.getState().buyJoker(0);
    expect(useGameStore.getState().jokers).toEqual([]);
    expect(useGameStore.getState().negativeJokers).toEqual([]);
  });
});

describe('v1.6.0 无尽模式数值曲线与结局战报 (blinds.ts & runStore.ts)', () => {
  it('Ante 1-8 目标保持不变；Ante 9..15 严格单调递增并在 Ante 12 突破 1_000_000；三语档位名无 Emoji', () => {
    const expected1to8 = [300, 700, 1500, 3000, 5500, 9500, 15000, 24000];
    for (let ante = 1; ante <= 8; ante++) {
      expect(getBlind(ante, 0, 'blanka').target).toBe(expected1to8[ante - 1]);
    }

    let prev = getBlind(8, 0, 'blanka').target;
    for (let ante = 9; ante <= 15; ante++) {
      const cur = getBlind(ante, 0, 'blanka').target;
      expect(cur).toBeGreaterThan(prev);
      prev = cur;
    }
    expect(getBlind(12, 0, 'blanka').target).toBeGreaterThanOrEqual(1_000_000);

    for (const ante of [9, 11, 13, 15]) {
      for (const lang of ['zh', 'en', 'eo'] as Lang[]) {
        const label = endlessTierName(ante, lang);
        expect(label.trim().length).toBeGreaterThan(0);
        expect(EMOJI_RE.test(label)).toBe(false);
      }
    }
  });

  it('无尽模式落败后 lastRunShare.outcome 为 endless', () => {
    useGameStore.getState().startNewRun('verda', 'blanka');
    useGameStore.setState({
      phase: 'scoring',
      endless: true,
      ante: 11,
      blindIndex: 1,
      blind: getBlind(11, 1, 'blanka'),
      score: 10_000,
      handsLeft: 1,
      playback: {
        played: [],
        heldHand: [],
        result: { rank: null, steps: [], chips: 50, mult: 4, total: 200, money: 0, brokenUids: [] },
        stepIndex: 0,
        displayChips: 50,
        displayMult: 4,
        activeUid: null,
        activeJokerId: null,
        activeSource: null,
        activeKind: null,
        shatteredUids: [],
        floatingText: '',
        floatingTone: 'neutral',
        done: true,
      },
    });
    useGameStore.getState().finishScoring();

    const st = useGameStore.getState();
    expect(st.phase).toBe('gameover');
    expect(st.lastRunShare?.outcome).toBe('endless');
    expect(st.buildCurrentShareData().outcome).toBe('endless');
  });
});

describe('v1.6.0 手牌拖拽重排与出牌计分顺序联动 (runStore.ts)', () => {
  it('reorderHand 与 moveHandCard 就地重排手牌且保持 selected 不丢失，并改变 re 小丑对最左牌的重触发目标', () => {
    useGameStore.getState().startNewRun('verda', 'blanka');
    const cFoil = makeCard('h_foil', 'domo', { edition: 'foil' });
    const cPlain = makeCard('h_plain', 'bona', { edition: 'base' });
    const cThird = makeCard('h_third', 'lerni', { edition: 'base' });

    useGameStore.setState({
      phase: 'play',
      blind: getBlind(1, 0, 'blanka'),
      handsLeft: 4,
      jokers: ['re'],
      hand: [cFoil, cPlain, cThird],
      selected: ['h_foil', 'h_plain'],
    });

    // 1. reorderHand 将 h_foil 从索引 0 拖到索引 2，选中状态应完整保留
    useGameStore.getState().reorderHand(0, 2);
    expect(useGameStore.getState().hand.map((c) => c.uid)).toEqual(['h_plain', 'h_third', 'h_foil']);
    expect(useGameStore.getState().selected).toEqual(['h_foil', 'h_plain']);

    // 2. moveHandCard 将 h_foil 左移一位
    useGameStore.getState().moveHandCard('h_foil', -1);
    expect(useGameStore.getState().hand.map((c) => c.uid)).toEqual(['h_plain', 'h_foil', 'h_third']);
    expect(useGameStore.getState().selected).toEqual(['h_foil', 'h_plain']);

    // 3. 此时选中了 [h_plain, h_foil]（按 hand 从左到右顺序 h_plain 在前）
    //    开始出牌并全答对 -> re 小丑重触发最左牌 h_plain（无闪箔），而非 h_foil
    const runOrderAndScore = (handOrder: CardInstance[]): number => {
      useGameStore.setState({
        phase: 'play',
        blind: getBlind(1, 0, 'blanka'),
        handsLeft: 4,
        handLevels: defaultHandLevels(),
        jokers: ['re'],
        hand: handOrder,
        selected: ['h_foil', 'h_plain'],
        quiz: null,
        playback: null,
      });
      useGameStore.getState().startPlay();
      const quiz = useGameStore.getState().quiz!;
      expect(quiz.played.map((c) => c.uid)).toEqual(
        handOrder.filter((c) => c.uid === 'h_foil' || c.uid === 'h_plain').map((c) => c.uid),
      );
      for (let i = 0; i < quiz.questions.length; i++) {
        const curQ = useGameStore.getState().quiz!.questions[i];
        useGameStore.getState().answerQuiz(curQ.correctIndex);
        useGameStore.getState().advanceQuiz();
      }
      return useGameStore.getState().playback!.result.chips;
    };

    const chipsPlainFirst = runOrderAndScore([cPlain, cFoil, cThird]);
    const chipsFoilFirst = runOrderAndScore([cFoil, cPlain, cThird]);

    // h_foil 在最左时被 re 触发两次，额外多出 +50 闪箔筹码！
    expect(chipsFoilFirst - chipsPlainFirst).toBe(50);
  });
});
