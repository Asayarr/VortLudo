import { describe, expect, it } from 'vitest';
import { BUILTIN_VOCAB, ALL_THEMES, getWord } from '@/data/vocab';
import { STARTER_DECKS, DECK_BY_ID } from '@/data/decks';
import { STAKES, STAKE_ORDER, stakeTargetMultiplier, hasStakeAtLeast } from '@/data/stakes';
import { VOUCHERS, VOUCHER_BY_ID, computeVoucherMods, rollShopVoucher } from '@/data/vouchers';
import { JOKERS, JOKER_BY_ID } from '@/data/jokers';
import { generatePackContent } from '@/data/packs';
import { BOSSES, BOSS_ORDER, getBlind, interestFor, rollBossOrder } from '../blinds';
import { buildStarterDeckFor } from '../deck';
import { parseSave } from '../saveSchema';
import { scoreHand, type PlayedCard } from '../scoring';
import {
  useGameStore,
  getMaxJokers,
  getHandSize,
  getBaseHands,
  getBaseDiscards,
  getInterestCap,
  getEffectiveShopPrice,
} from '../runStore';
import type { CardEdition, CardEnhancement, VoucherId } from '@/types/game';

function seededRng(seed = 42): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}

const makePlayed = (
  wordId: string,
  opts?: { correct?: boolean; edition?: CardEdition; enhancement?: CardEnhancement; uid?: string },
): PlayedCard => ({
  card: {
    uid: opts?.uid ?? `t_${wordId}`,
    wordId,
    edition: opts?.edition ?? 'base',
    enhancement: opts?.enhancement,
  },
  word: getWord(wordId),
  correct: opts?.correct ?? true,
});

describe('v1.4.0 战线A 肉鸽重玩度大扩容验收', () => {
  it('目录规模完整：6 起始牌组 · 5 筹码 · 10 优惠券 · 30 小丑 · 10 Boss', () => {
    expect(STARTER_DECKS).toHaveLength(6);
    expect(STAKES).toHaveLength(5);
    expect(STAKE_ORDER).toHaveLength(5);
    expect(VOUCHERS).toHaveLength(10);
    expect(JOKERS).toHaveLength(30);
    expect(BOSS_ORDER).toHaveLength(10);
    expect(Object.keys(BOSSES)).toHaveLength(10);

    // 确认无彩色 Emoji 混入主要配置文案（允许 ♠♥♣♦★✂ 等单色文本符号）
    const emojiRe = /\p{Emoji_Presentation}/u;
    for (const d of STARTER_DECKS) {
      expect(emojiRe.test(d.zh + d.desc)).toBe(false);
    }
    for (const v of VOUCHERS) {
      expect(emojiRe.test(v.zh + v.desc)).toBe(false);
    }
    for (const j of JOKERS) {
      expect(emojiRe.test(j.zh + j.desc)).toBe(false);
    }
  });

  it('6 套起始牌组构造符合各自牌数、偏向与材质规格', () => {
    let seq = 0;
    const nextUid = () => `u_${seq++}`;

    const verda = buildStarterDeckFor('verda', BUILTIN_VOCAB, [...ALL_THEMES], nextUid, seededRng(1));
    expect(verda).toHaveLength(32);

    const afiksa = buildStarterDeckFor('afiksa', BUILTIN_VOCAB, [...ALL_THEMES], nextUid, seededRng(2));
    expect(afiksa).toHaveLength(32);
    const affixedCount = afiksa.filter((c) => getWord(c.wordId).parts.length >= 3).length;
    expect(affixedCount).toBeGreaterThanOrEqual(21); // >= 65%

    const vitra = buildStarterDeckFor('vitra', BUILTIN_VOCAB, [...ALL_THEMES], nextUid, seededRng(3));
    expect(vitra).toHaveLength(32);
    expect(vitra.filter((c) => c.enhancement === 'glass')).toHaveLength(5);
    expect(vitra.filter((c) => c.enhancement === 'lucky')).toHaveLength(3);

    const radika = buildStarterDeckFor('radika', BUILTIN_VOCAB, [...ALL_THEMES], nextUid, seededRng(4));
    expect(radika).toHaveLength(24);

    const ks = buildStarterDeckFor('ks', BUILTIN_VOCAB, [...ALL_THEMES], nextUid, seededRng(5));
    expect(ks).toHaveLength(32);
    expect(ks.filter((c) => getWord(c.wordId).theme === 'socia').length).toBeGreaterThanOrEqual(16);

    const malpeza = buildStarterDeckFor('malpeza', BUILTIN_VOCAB, [...ALL_THEMES], nextUid, seededRng(6));
    expect(malpeza).toHaveLength(32);
    expect(malpeza.filter((c) => c.enhancement === 'steel')).toHaveLength(2);
    expect(malpeza.filter((c) => c.enhancement === 'gold')).toHaveLength(2);
  });

  it('5 阶筹码难度累积规则、目标分缩放与价格修饰准确', () => {
    expect(hasStakeAtLeast('ora', 'ruga')).toBe(true);
    expect(hasStakeAtLeast('blanka', 'ruga')).toBe(false);

    expect(stakeTargetMultiplier('blanka', 6)).toBe(1);
    expect(stakeTargetMultiplier('verda', 1)).toBe(1);
    expect(stakeTargetMultiplier('verda', 2)).toBe(1.2);
    expect(stakeTargetMultiplier('verda', 5)).toBe(1.3);
    expect(stakeTargetMultiplier('ora', 6)).toBe(1.45);

    // 红筹码起小盲注赏金为 0
    expect(getBlind(1, 0, 'blanka').reward).toBe(3);
    expect(getBlind(1, 0, 'ruga').reward).toBe(0);
    expect(getBlind(1, 1, 'ruga').reward).toBe(4);

    // 绿筹码 Ante 2 目标分放大 1.2x
    expect(getBlind(2, 0, 'verda').target).toBe(Math.round(getBlind(2, 0, 'blanka').target * 1.2));

    // 黑筹码 -1 弃牌（最低 1）
    expect(getBaseDiscards('verda', 'blanka', [])).toBe(3);
    expect(getBaseDiscards('verda', 'nigra', [])).toBe(2);
    expect(getBaseDiscards('ks', 'nigra', [])).toBe(1);

    // 金筹码仅小丑和补充包 +$1
    expect(getEffectiveShopPrice(6, false, [], 'ora', 'joker', 'verda')).toBe(7);
    expect(getEffectiveShopPrice(4, false, [], 'ora', 'pack', 'verda')).toBe(5);
    expect(getEffectiveShopPrice(3, false, [], 'ora', 'planet', 'verda')).toBe(3);
    // 极简修牌牌组对补充包/卷轴 -$1
    expect(getEffectiveShopPrice(4, false, [], 'blanka', 'pack', 'malpeza')).toBe(3);
    expect(getEffectiveShopPrice(4, false, [], 'blanka', 'consumable', 'malpeza')).toBe(3);
  });

  it('10 枚永久优惠券修饰器、随机池排除、闪光工坊 5 选 1 与天文台倍率准确', () => {
    const allIds = VOUCHERS.map((v) => v.id);
    expect(rollShopVoucher(allIds, seededRng(1))).toBeNull();
    const rolled = rollShopVoucher(allIds.slice(0, 9), seededRng(1));
    expect(rolled).toBe(allIds[9]);

    const mods = computeVoucherMods(allIds);
    expect(mods.handSizeBonus).toBe(1);
    expect(mods.handsBonus).toBe(1);
    expect(mods.discardsBonus).toBe(1);
    expect(mods.interestCapBonus).toBe(5);
    expect(mods.shopDiscountFactor).toBe(0.75);
    expect(mods.extraJokerOffers).toBe(1);
    expect(mods.extraPlanetOffers).toBe(1);
    expect(mods.rerollDiscount).toBe(2);
    expect(mods.extraJokerSlots).toBe(1);
    expect(mods.boostedPacks).toBe(true);
    expect(mods.observatory).toBe(true);

    expect(getMaxJokers('afiksa', ['jokera-krono'])).toBe(7);
    expect(getHandSize('radika', ['granda-mano'])).toBe(9);
    expect(getBaseHands('verda', ['ekstra-ludo'])).toBe(5);
    expect(getInterestCap('ks', ['ora-banko'])).toBe(12);
    expect(interestFor(60, 12)).toBe(12);
    expect(getEffectiveShopPrice(8, false, ['butika-rabato'], 'blanka', 'joker', 'verda')).toBe(6);

    // 闪光工坊让 vortpako 变为 5 选 1 且首两张必带镀层或材质
    let seq = 0;
    const pack = generatePackContent({
      packId: 'vortpako',
      allVocab: BUILTIN_VOCAB,
      enabledThemes: [...ALL_THEMES],
      deck: [],
      ownedJokers: [],
      nextUid: () => `pk_${seq++}`,
      rng: seededRng(9),
      vouchers: ['brileto-beno'],
    });
    expect(pack.packId).toBe('vortpako');
    if (pack.packId === 'vortpako') {
      expect(pack.cards).toHaveLength(5);
      expect(pack.cards[0].edition !== 'base' || pack.cards[0].enhancement !== 'none').toBe(true);
      expect(pack.cards[1].edition !== 'base' || pack.cards[1].enhancement !== 'none').toBe(true);
    }

    // 观星天文台：每个 Lv.3+ 牌型 ×1.15（最多叠 3 次）
    const obs = scoreHand({
      played: [makePlayed('domo')],
      jokers: [],
      handsPlayedThisBlind: 0,
      avgResponseMs: 2000,
      handLevels: { unuopa: 1, paro: 3, triopo: 4, familio: 3, radika4: 5 }, // 4 个 Lv.3+ -> 上限 3 次
      vouchers: ['stela-observatorio'],
    });
    expect(obs.steps.some((s) => s.kind === 'voucher' && s.voucherId === 'stela-observatorio')).toBe(true);
    expect(obs.mult).toBe(Math.round(Math.pow(1.15, 3) * 100) / 100);
  });

  it('13 张新增词缀小丑计分数学全部准确', () => {
    const baseDomo = scoreHand({ played: [makePlayed('domo')], jokers: [], handsPlayedThisBlind: 0, avgResponseMs: 2000 });

    // 1. ad 永动连击（连续 3 层 -> streak = 4 -> +24 筹码 / +8 倍率）
    const adRes = scoreHand({
      played: [makePlayed('domo')],
      jokers: ['ad'],
      handsPlayedThisBlind: 0,
      avgResponseMs: 2000,
      perfectStreak: 3,
    });
    expect(adRes.chips).toBe(baseDomo.chips + 24);
    expect(adRes.mult).toBe(baseDomo.mult + 8);

    // 2. ig 催化引擎：带词缀词卡（lernejo = lern+ej+o）额外触发 1 次；纯词根 domo 不额外触发
    const igAffix = scoreHand({
      played: [makePlayed('lernejo')],
      jokers: ['ig'],
      handsPlayedThisBlind: 0,
      avgResponseMs: 2000,
    });
    expect(igAffix.steps.filter((s) => s.kind === 'card')).toHaveLength(2);
    const igRoot = scoreHand({
      played: [makePlayed('domo')],
      jokers: ['ig'],
      handsPlayedThisBlind: 0,
      avgResponseMs: 2000,
    });
    expect(igRoot.steps.filter((s) => s.kind === 'card')).toHaveLength(1);

    // 3. igx 钢铁共鸣：手牌 1 张钢铁卡触发 2 次 ×1.5 = ×2.25
    const igxRes = scoreHand({
      played: [makePlayed('domo')],
      jokers: ['igx'],
      handsPlayedThisBlind: 0,
      avgResponseMs: 2000,
      heldInHand: [{ uid: 'h1', wordId: 'stelo', edition: 'base', enhancement: 'steel' }],
    });
    expect(igxRes.steps.filter((s) => s.kind === 'held')).toHaveLength(2);
    expect(igxRes.mult).toBe(2.25);

    // 4. ebl 玻璃魔术师：玻璃卡 +30 筹码，且每碎 1 张 ×1.35
    const eblRes = scoreHand({
      played: [makePlayed('domo', { enhancement: 'glass' })],
      jokers: ['ebl'],
      handsPlayedThisBlind: 0,
      avgResponseMs: 2000,
      glassBrokenCount: 2,
      rng: () => 0.99,
    });
    expect(eblRes.chips).toBe(baseDomo.chips + 30);
    expect(eblRes.mult).toBe(Math.round(2 * Math.round(Math.pow(1.35, 2) * 100) / 100 * 100) / 100);

    // 5. ind 绿星银行家：每 $4 -> +1 倍率（$19 -> +4）
    const indRes = scoreHand({
      played: [makePlayed('domo')],
      jokers: ['ind'],
      handsPlayedThisBlind: 0,
      avgResponseMs: 2000,
      money: 19,
    });
    expect(indRes.mult).toBe(baseDomo.mult + 4);

    // 6. an 词族长老：词族三连 ×2，词根大满贯 ×3
    const anFam = scoreHand({
      played: [makePlayed('lerni'), makePlayed('lernejo'), makePlayed('lernanto')],
      jokers: ['an'],
      handsPlayedThisBlind: 0,
      avgResponseMs: 2000,
    });
    expect(anFam.rank?.id).toBe('familio');
    expect(anFam.mult).toBe(12); // base 6 * 2
    const anQuad = scoreHand({
      played: [makePlayed('ĝojo'), makePlayed('ĝoji'), makePlayed('ĝoja'), makePlayed('ĝoje')],
      jokers: ['an'],
      handsPlayedThisBlind: 0,
      avgResponseMs: 2000,
    });
    expect(anQuad.rank?.id).toBe('radika4');
    expect(anQuad.mult).toBe(24); // base 8 * 3

    // 7. ar 动词风暴：每张动词 +20 筹码 +2 倍率
    const arRes = scoreHand({
      played: [makePlayed('lerni')],
      jokers: ['ar'],
      handsPlayedThisBlind: 0,
      avgResponseMs: 2000,
    });
    const baseLerni = scoreHand({ played: [makePlayed('lerni')], jokers: [], handsPlayedThisBlind: 0, avgResponseMs: 2000 });
    expect(arRes.chips).toBe(baseLerni.chips + 20);
    expect(arRes.mult).toBe(baseLerni.mult + 2);

    // 8. em 副词微风：每张副词 +4 倍率，含副词 +$2
    const emRes = scoreHand({
      played: [makePlayed('ofte')],
      jokers: ['em'],
      handsPlayedThisBlind: 0,
      avgResponseMs: 2000,
    });
    expect(emRes.mult).toBe(5); // 1 + 4
    expect(emRes.money).toBe(2);

    // 9. ec 词根炼金：不同词根 ×25，全员词根长度 >= 5 则 ×1.5（stelo root='stel' 4，grand root='grand' 5）
    const ecShort = scoreHand({
      played: [makePlayed('domo'), makePlayed('stelo')],
      jokers: ['ec'],
      handsPlayedThisBlind: 0,
      avgResponseMs: 2000,
    });
    const baseShort = scoreHand({ played: [makePlayed('domo'), makePlayed('stelo')], jokers: [], handsPlayedThisBlind: 0, avgResponseMs: 2000 });
    expect(ecShort.chips).toBe(baseShort.chips + 50);
    expect(ecShort.mult).toBe(baseShort.mult);

    const ecLong = scoreHand({
      played: [makePlayed('granda')],
      jokers: ['ec'],
      handsPlayedThisBlind: 0,
      avgResponseMs: 2000,
    });
    expect(ecLong.mult).toBe(1.5);

    // 10. dis 碎金拆解：弃牌归零时 +12 倍率
    const disRes = scoreHand({
      played: [makePlayed('domo')],
      jokers: ['dis'],
      handsPlayedThisBlind: 0,
      avgResponseMs: 2000,
      discardsLeft: 0,
    });
    expect(disRes.mult).toBe(baseDomo.mult + 12);

    // 11. mis 越挫越勇：答对曾错词 +40/+6 +$2
    const misRes = scoreHand({
      played: [makePlayed('domo')],
      jokers: ['mis'],
      handsPlayedThisBlind: 0,
      avgResponseMs: 2000,
      lapsedWordIds: new Set(['domo']),
    });
    expect(misRes.chips).toBe(baseDomo.chips + 40);
    expect(misRes.mult).toBe(baseDomo.mult + 6);
    expect(misRes.money).toBe(2);

    // 12. pra 星轨共鸣：累计升级 4 级 -> +48 筹码 / +6 倍率
    const praRes = scoreHand({
      played: [makePlayed('domo')],
      jokers: ['pra'],
      handsPlayedThisBlind: 0,
      avgResponseMs: 2000,
      handLevels: { unuopa: 1, paro: 3, familio: 3 }, // total upgrades = 2 + 2 = 4
    });
    expect(praRes.chips).toBe(baseDomo.chips + 48);
    expect(praRes.mult).toBe(baseDomo.mult + 6);

    // 13. bo 尾牌倍增：最后一张计分牌额外触发 2 次（共 3 次）
    const boRes = scoreHand({
      played: [makePlayed('domo'), makePlayed('stelo')],
      jokers: ['bo'],
      handsPlayedThisBlind: 0,
      avgResponseMs: 2000,
    });
    expect(boRes.steps.filter((s) => s.kind === 'card' && s.uid === 't_domo')).toHaveLength(1);
    expect(boRes.steps.filter((s) => s.kind === 'card' && s.uid === 't_stelo')).toHaveLength(3);
  });

  it('4 位新 Boss 规则（silento / imposto / rigida / spektro）在状态机中完整生效', () => {
    expect(rollBossOrder(seededRng(7))).toHaveLength(10);

    // spektro 目标分是 base 的 2.5x
    const spektroBlind = getBlind(1, 2, 'blanka', ['spektro']);
    expect(spektroBlind.boss).toBe('spektro');
    expect(spektroBlind.target).toBe(750); // 300 * 2.5

    // rigida 弃牌次数归零
    useGameStore.getState().startNewRun('verda', 'blanka');
    useGameStore.setState({ blindIndex: 2, runBossOrder: ['rigida'] });
    useGameStore.getState().startCurrentBlind();
    expect(useGameStore.getState().blind.boss).toBe('rigida');
    expect(useGameStore.getState().discardsLeft).toBe(0);

    // silento 最多只能选 3 张牌，且题目带 silent: true
    useGameStore.getState().startNewRun('verda', 'blanka');
    useGameStore.setState({ blindIndex: 2, runBossOrder: ['silento'] });
    useGameStore.getState().startCurrentBlind();
    const hand = useGameStore.getState().hand;
    useGameStore.getState().toggleSelect(hand[0].uid);
    useGameStore.getState().toggleSelect(hand[1].uid);
    useGameStore.getState().toggleSelect(hand[2].uid);
    useGameStore.getState().toggleSelect(hand[3].uid);
    expect(useGameStore.getState().selected).toHaveLength(3);
    useGameStore.getState().startPlay();
    expect(useGameStore.getState().quiz?.questions.every((q) => q.silent === true)).toBe(true);

    // imposto 每次出牌扣 $2，且过关禁用利息
    useGameStore.getState().startNewRun('verda', 'blanka');
    useGameStore.setState({ blindIndex: 2, runBossOrder: ['imposto'], money: 15 });
    useGameStore.getState().startCurrentBlind();
    const hImp = useGameStore.getState().hand;
    useGameStore.getState().toggleSelect(hImp[0].uid);
    useGameStore.getState().startPlay();
    expect(useGameStore.getState().money).toBe(13);

    // spektro 对带词缀词卡强制考 affix
    useGameStore.getState().startNewRun('afiksa', 'blanka');
    useGameStore.setState({ blindIndex: 2, runBossOrder: ['spektro'] });
    useGameStore.getState().startCurrentBlind();
    const affixed = useGameStore.getState().hand.find((c) => getWord(c.wordId).parts.length >= 3);
    expect(affixed).toBeDefined();
    if (affixed) {
      useGameStore.getState().toggleSelect(affixed.uid);
      useGameStore.getState().startPlay();
      expect(useGameStore.getState().quiz?.questions[0].mode).toBe('affix');
    }
  });

  it('状态机端到端：KS 牌组开局、dis 弃牌赚钱、商店优惠券跨刷新留存、换底注刷新与通关印章存档', () => {
    // 1. KS 牌组开局自带 KS-Volontulo 小丑与 $8（4 + 4）
    useGameStore.getState().startNewRun('ks', 'ora');
    const st = useGameStore.getState();
    expect(st.deckId).toBe('ks');
    expect(st.stakeId).toBe('ora');
    expect(st.jokers).toContain('ks-volontulo');
    expect(st.money).toBe(8);
    expect(st.anteVoucher).not.toBeNull();
    expect(JOKER_BY_ID['ks-volontulo']).toBeDefined();
    expect(DECK_BY_ID.ks.interestCapDelta).toBe(2);

    // 2. dis 小丑弃掉 >= 2 张卡立即 +$2
    useGameStore.getState().startCurrentBlind();
    useGameStore.setState({ jokers: ['dis'], discardsLeft: 2, money: 5 });
    const h = useGameStore.getState().hand;
    useGameStore.getState().toggleSelect(h[0].uid);
    useGameStore.getState().toggleSelect(h[1].uid);
    useGameStore.getState().discardSelected();
    expect(useGameStore.getState().money).toBe(7);

    // 3. 商店优惠券：刷新不重置本底注券；购买 senpaga-refreso 立即降刷新费；跨 Ante 刷出新券
    useGameStore.setState({
      phase: 'round_clear',
      money: 30,
      vouchers: [],
      anteVoucher: 'senpaga-refreso',
      anteVoucherBought: false,
      ante: 1,
      blindIndex: 2,
    });
    useGameStore.getState().openShop();
    const beforeRerollCost = useGameStore.getState().shop!.rerollCost;
    useGameStore.getState().rerollShop();
    expect(useGameStore.getState().shop?.voucher?.id).toBe('senpaga-refreso');
    expect(useGameStore.getState().shop?.voucher?.sold).toBe(false);

    useGameStore.getState().buyVoucher();
    expect(useGameStore.getState().vouchers).toContain('senpaga-refreso');
    expect(useGameStore.getState().shop?.voucher?.sold).toBe(true);
    expect(useGameStore.getState().shop!.rerollCost).toBe(Math.max(1, beforeRerollCost + 1 - 2));
    expect(VOUCHER_BY_ID['senpaga-refreso']).toBeDefined();

    // 切入 Ante 2，自动刷新出下一张未拥有优惠券
    useGameStore.getState().nextBlind();
    expect(useGameStore.getState().ante).toBe(2);
    expect(useGameStore.getState().anteVoucherBought).toBe(false);
    expect(useGameStore.getState().anteVoucher).not.toBe('senpaga-refreso');

    // 4. 商店货架扩容（merkat-ekspansio）多给 1 小丑 + 1 星球
    useGameStore.setState({ vouchers: ['merkat-ekspansio'], phase: 'round_clear' });
    useGameStore.getState().openShop();
    expect(useGameStore.getState().shop?.jokers).toHaveLength(4);
    expect(useGameStore.getState().shop?.planets).toHaveLength(3);

    // 5. Ante 8 Boss 通关写入 deckClears 并设置 lastClearStamp
    useGameStore.setState((s) => ({
      phase: 'scoring',
      ante: 8,
      blindIndex: 2,
      endless: false,
      deckId: 'radika',
      stakeId: 'ora',
      jokers: ['igx'],
      blind: getBlind(8, 2, 'ora'),
      score: 1000000,
      handsLeft: 2,
      hand: [{ uid: 'g1', wordId: 'domo', edition: 'base', enhancement: 'gold' }],
      save: { ...s.save, deckClears: {} },
      playback: {
        played: [],
        heldHand: [{ uid: 'g1', wordId: 'domo', edition: 'base', enhancement: 'gold' }],
        result: { rank: null, steps: [], chips: 0, mult: 0, total: 100, money: 0, brokenUids: [] },
        stepIndex: 0,
        displayChips: 0,
        displayMult: 0,
        activeUid: null,
        activeJokerId: null,
        activeSource: null,
        activeKind: null,
        shatteredUids: [],
        floatingText: '',
        floatingTone: 'neutral',
        done: true,
      },
    }));
    useGameStore.getState().finishScoring();
    const afterWin = useGameStore.getState();
    expect(afterWin.phase).toBe('victory');
    expect(afterWin.roundSummary?.goldCardBonus).toBe(6); // igx 双倍黄金卡红利 (1 * 3 * 2)
    expect(afterWin.save.deckClears.radika).toContain('ora');
    expect(afterWin.lastClearStamp).toEqual({ deckId: 'radika', stakeId: 'ora', isNew: true });
  });

  it('旧版存档向后兼容，非法牌组/筹码/优惠券值会被安全清洗', () => {
    const legacy = parseSave(JSON.stringify({ version: 1, stats: { runs: 5 } }));
    expect(legacy.selectedDeck).toBe('verda');
    expect(legacy.selectedStake).toBe('blanka');
    expect(legacy.deckClears).toEqual({});
    expect(legacy.seenVouchers).toEqual([]);

    const dirty = parseSave(
      JSON.stringify({
        version: 1,
        selectedDeck: 'bogus',
        selectedStake: 'fake',
        deckClears: {
          ks: ['ora', 'ora', 'invalid'],
          nope: ['blanka'],
        },
        seenVouchers: ['ora-banko', 'ora-banko', 'nope'],
      }),
    );
    expect(dirty.selectedDeck).toBe('verda');
    expect(dirty.selectedStake).toBe('blanka');
    expect(dirty.deckClears).toEqual({ ks: ['ora'] });
    expect(dirty.seenVouchers).toEqual(['ora-banko' as VoucherId]);
  });
});
