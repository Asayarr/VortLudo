import { describe, expect, it, beforeEach } from 'vitest';
import type { CardInstance } from '@/types/game';
import { getAllVocab, getWord } from '@/data/vocab';
import { CONSUMABLES, MIN_DECK_SIZE } from '@/data/consumables';
import { BOOSTER_PACKS, generatePackContent, rollShopPacks } from '@/data/packs';
import { scoreHand, type PlayedCard } from '../scoring';
import { parseSave } from '../saveSchema';
import { buildTutorialDeck, getTutorialBlind, isTutorialHighlightedCard } from '../tutorial';
import { useGameStore } from '../runStore';

const makeCard = (
  uid: string,
  wordId: string,
  edition: CardInstance['edition'] = 'base',
  enhancement: CardInstance['enhancement'] = 'none',
): CardInstance => ({ uid, wordId, edition, enhancement });

const playedOf = (card: CardInstance, correct = true): PlayedCard => ({
  card,
  word: getWord(card.wordId),
  correct,
});

describe('v1.1 卡牌材质增强与手牌滞留结算', () => {
  it('玻璃卡答对时倍率 ×2；随机值 < 0.25 碎裂，>= 0.25 保留', () => {
    const c = makeCard('g1', 'bona', 'base', 'glass');
    const safe = scoreHand({
      played: [playedOf(c, true)],
      jokers: [],
      handsPlayedThisBlind: 0,
      avgResponseMs: 1200,
      rng: () => 0.8,
    });
    expect(safe.mult).toBe(2);
    expect(safe.brokenUids).toEqual([]);

    const shattered = scoreHand({
      played: [playedOf(c, true)],
      jokers: [],
      handsPlayedThisBlind: 0,
      avgResponseMs: 1200,
      rng: () => 0.1,
    });
    expect(shattered.mult).toBe(2);
    expect(shattered.brokenUids).toEqual(['g1']);
    expect(shattered.steps.some((s) => s.kind === 'shatter' && s.uid === 'g1')).toBe(true);
  });

  it('玻璃卡答错时必定碎裂并销毁（即使 rng = 0.99）', () => {
    const c = makeCard('g2', 'bona', 'base', 'glass');
    const res = scoreHand({
      played: [playedOf(c, false)],
      jokers: [],
      handsPlayedThisBlind: 0,
      avgResponseMs: 2000,
      rng: () => 0.99,
    });
    expect(res.total).toBe(0);
    expect(res.brokenUids).toEqual(['g2']);
    expect(res.steps[0].kind).toBe('shatter');
  });

  it('钢铁卡留在手牌中每张触发 ×1.5 倍率并可连乘', () => {
    const p1 = makeCard('p1', 'bona');
    const p2 = makeCard('p2', 'malbona');
    const steel1 = makeCard('s1', 'domo', 'base', 'steel');
    const steel2 = makeCard('s2', 'ofte', 'base', 'steel');

    const res = scoreHand({
      played: [playedOf(p1), playedOf(p2)],
      heldInHand: [steel1, steel2],
      jokers: [],
      handsPlayedThisBlind: 0,
      avgResponseMs: 1500,
    });
    // 反义对决 35×3；两张钢铁手牌 3 * 1.5 * 1.5 = 6.75
    expect(res.mult).toBe(6.75);
    const heldSteps = res.steps.filter((s) => s.kind === 'held');
    expect(heldSteps).toHaveLength(2);
    expect(heldSteps.every((s) => s.source === 'hand')).toBe(true);
  });

  it('幸运卡按独立概率触发 +15 倍率与 +$4', () => {
    const c = makeCard('l1', 'bona', 'base', 'lucky');
    const hit = scoreHand({
      played: [playedOf(c)],
      jokers: [],
      handsPlayedThisBlind: 0,
      avgResponseMs: 1500,
      rng: () => 0.05,
    });
    expect(hit.mult).toBe(16);
    expect(hit.money).toBe(4);

    const miss = scoreHand({
      played: [playedOf(c)],
      jokers: [],
      handsPlayedThisBlind: 0,
      avgResponseMs: 1500,
      rng: () => 0.9,
    });
    expect(miss.mult).toBe(1);
    expect(miss.money).toBe(0);
  });
});

describe('v1.1 补充包生成器与 9 张构词修牌卷轴', () => {
  it('卷轴池包含 9 种卷轴（含瘦身剪刀与三材质淬炼）', () => {
    expect(CONSUMABLES).toHaveLength(9);
    const ids = new Set(CONSUMABLES.map((c) => c.id));
    for (const id of ['forvisilo', 'vitro', 'stalo', 'oro'] as const) {
      expect(ids.has(id)).toBe(true);
    }
  });

  it('rollShopPacks 每次返回 2 个不同补充包', () => {
    expect(BOOSTER_PACKS).toHaveLength(4);
    const rolled = rollShopPacks(() => 0.37);
    expect(rolled).toHaveLength(2);
    expect(rolled[0]).not.toBe(rolled[1]);
  });

  it('4 类补充包内容生成结构正确，魔导修牌包保底给修牌/材质卷轴', () => {
    let seq = 1;
    const nextUid = () => `u_${seq++}`;
    const deck = [
      makeCard('d1', 'lerni'),
      makeCard('d2', 'bona'),
      makeCard('d3', 'domo'),
      makeCard('d4', 'sana'),
      makeCard('d5', 'amiko'),
      makeCard('d6', 'ofte'),
    ];

    const vp = generatePackContent({
      packId: 'vortpako',
      allVocab: getAllVocab(),
      enabledThemes: ['kerno', 'socia', 'vivo'],
      deck,
      ownedJokers: [],
      nextUid,
      rng: () => 0.2,
    });
    expect(vp.packId).toBe('vortpako');
    if (vp.packId === 'vortpako') expect(vp.cards).toHaveLength(4);

    const jp = generatePackContent({
      packId: 'jokerpako',
      allVocab: getAllVocab(),
      enabledThemes: ['kerno'],
      deck,
      ownedJokers: ['mal', 'ul'],
      nextUid,
      rng: () => 0.4,
    });
    if (jp.packId === 'jokerpako') {
      expect(jp.jokers).toHaveLength(3);
      expect(jp.jokers).not.toContain('mal');
      expect(jp.jokers).not.toContain('ul');
    }

    const pp = generatePackContent({
      packId: 'planedpako',
      allVocab: getAllVocab(),
      enabledThemes: ['kerno'],
      deck,
      ownedJokers: [],
      nextUid,
      rng: () => 0.6,
    });
    if (pp.packId === 'planedpako') {
      expect(new Set(pp.planets).size).toBe(3);
    }

    const rp = generatePackContent({
      packId: 'rulajpako',
      allVocab: getAllVocab(),
      enabledThemes: ['kerno'],
      deck,
      ownedJokers: [],
      nextUid,
      rng: () => 0.5,
    });
    if (rp.packId === 'rulajpako') {
      expect(rp.consumables).toHaveLength(3);
      expect(rp.previewHand).toHaveLength(5);
      expect(rp.consumables.some((id) => ['forvisilo', 'vitro', 'stalo', 'oro'].includes(id))).toBe(true);
    }
  });
});

describe('v1.1 教程关卡、删牌瘦身、魔导包修牌与存档兼容', () => {
  beforeEach(() => {
    useGameStore.getState().goTitle();
  });

  it('旧存档平滑升级：默认 tutorialCompleted=false 且 scoreSpeed=1', () => {
    const parsed = parseSave(JSON.stringify({ version: 1, settings: { crt: false } }));
    expect(parsed.tutorialCompleted).toBe(false);
    expect(parsed.settings.scoreSpeed).toBe(1);

    const fast = parseSave(JSON.stringify({ version: 1, tutorialCompleted: true, settings: { scoreSpeed: 2 } }));
    expect(fast.tutorialCompleted).toBe(true);
    expect(fast.settings.scoreSpeed).toBe(2);
  });

  it('教程起手手牌脚本与精确分数节奏：第 1 手 256/260，第 2 手 936 爆分清场', () => {
    let seq = 1;
    const { initialHand } = buildTutorialDeck(() => `t_${seq++}`);
    expect(initialHand).toHaveLength(7);
    expect(initialHand.find((c) => c.wordId === 'domo')?.enhancement).toBe('steel');
    expect(isTutorialHighlightedCard('select_antonym', 'bona')).toBe(true);
    expect(isTutorialHighlightedCard('select_family', 'lernejo')).toBe(true);

    const bona = initialHand.find((c) => c.wordId === 'bona')!;
    const malbona = initialHand.find((c) => c.wordId === 'malbona')!;
    const held1 = initialHand.filter((c) => c.uid !== bona.uid && c.uid !== malbona.uid);
    const r1 = scoreHand({
      played: [playedOf(bona), playedOf(malbona)],
      heldInHand: held1,
      jokers: [],
      handsPlayedThisBlind: 0,
      avgResponseMs: 1500,
    });
    expect(r1.total).toBe(256);
    expect(r1.total).toBeLessThan(getTutorialBlind(0).target);

    const fam = initialHand.filter((c) => ['lerni', 'lernejo', 'lernanto'].includes(c.wordId));
    const held2 = initialHand.filter((c) => !fam.some((f) => f.uid === c.uid));
    const r2 = scoreHand({
      played: fam.map((c) => playedOf(c)),
      heldInHand: held2,
      jokers: [],
      handsPlayedThisBlind: 1,
      avgResponseMs: 1500,
    });
    expect(r2.total).toBe(936);
    expect(r2.total).toBeGreaterThanOrEqual(getTutorialBlind(0).target * 2);
  });

  it('Store 教程模式不污染 runs/bestHand，且具备防翻车补牌护栏与毕业标记', () => {
    const beforeRuns = useGameStore.getState().save.stats.runs;
    useGameStore.getState().startTutorial();
    const s = useGameStore.getState();
    expect(s.tutorialStep).toBe('select_antonym');
    expect(s.phase).toBe('play');
    expect(s.save.stats.runs).toBe(beforeRuns);

    // 模拟手数耗尽但未达标 -> 触发教程防翻车护栏而非 gameover
    const anyCard = s.hand[0];
    useGameStore.setState({
      handsLeft: 1,
      score: 0,
      phase: 'scoring',
      playback: {
        played: [playedOf(anyCard, false)],
        heldHand: s.hand.slice(1),
        result: { rank: null, steps: [], chips: 0, mult: 0, total: 0, money: 0, brokenUids: [] },
        stepIndex: 0,
        displayChips: 0,
        displayMult: 0,
        activeUid: null,
        activeJokerId: null,
        activeSource: null,
        activeKind: null,
        shatteredUids: [],
        floatingText: '0 分',
        floatingTone: 'bad',
        done: true,
      },
    });
    useGameStore.getState().finishScoring();
    expect(useGameStore.getState().phase).toBe('play');
    expect(useGameStore.getState().handsLeft).toBe(3);

    // 模拟教程 Boss 过关 -> tutorial_complete + tutorialCompleted=true + 手牌黄金卡 +$3
    const goldCard = makeCard('gold_held', 'kune', 'base', 'gold');
    useGameStore.setState({
      blindIndex: 2,
      blind: getTutorialBlind(2),
      handsLeft: 2,
      score: 0,
      hand: [anyCard, goldCard],
      phase: 'scoring',
      playback: {
        played: [playedOf(anyCard, true)],
        heldHand: [goldCard],
        result: { rank: null, steps: [], chips: 100, mult: 6, total: 600, money: 0, brokenUids: [] },
        stepIndex: 0,
        displayChips: 100,
        displayMult: 6,
        activeUid: null,
        activeJokerId: null,
        activeSource: null,
        activeKind: null,
        shatteredUids: [],
        floatingText: '+600 分!',
        floatingTone: 'chips',
        done: true,
      },
    });
    useGameStore.getState().finishScoring();
    const after = useGameStore.getState();
    expect(after.phase).toBe('tutorial_complete');
    expect(after.save.tutorialCompleted).toBe(true);
    expect(after.roundSummary?.goldCardCount).toBe(1);
    expect(after.roundSummary?.goldCardBonus).toBe(3);
  });

  it('瘦身剪刀删除手牌并受 MIN_DECK_SIZE 保底限制，魔导修牌包直接改造牌库', () => {
    useGameStore.getState().startTutorial();
    const st = useGameStore.getState();
    const initDeckLen = st.deck.length;
    const c1 = st.hand[0];
    const c2 = st.hand[1];
    useGameStore.setState({ consumables: ['forvisilo'], selected: [c1.uid, c2.uid] });
    useGameStore.getState().useConsumable(0);
    expect(useGameStore.getState().deck.length).toBe(initDeckLen - 2);
    expect(useGameStore.getState().consumables).toHaveLength(0);

    // 低于 MIN_DECK_SIZE 时拒绝删除
    const tinyDeck = useGameStore.getState().deck.slice(0, MIN_DECK_SIZE);
    useGameStore.setState({
      deck: tinyDeck,
      hand: tinyDeck.slice(0, 4),
      consumables: ['forvisilo'],
      selected: [tinyDeck[0].uid],
    });
    useGameStore.getState().useConsumable(0);
    expect(useGameStore.getState().deck.length).toBe(MIN_DECK_SIZE);
    expect(useGameStore.getState().consumables).toHaveLength(1);

    // 魔导修牌包直接把牌库中的目标牌强化为玻璃卡
    useGameStore.getState().openShop();
    useGameStore.setState({ money: 20 });
    useGameStore.getState().buyPack(0); // 教程商店 0 号位是 rulajpako
    const openPack = useGameStore.getState().openPack;
    expect(openPack?.packId).toBe('rulajpako');
    if (openPack?.packId === 'rulajpako') {
      const target = openPack.previewHand[0];
      useGameStore.getState().togglePackPreviewCard(target.uid);
      useGameStore.getState().usePackConsumable('vitro');
      expect(useGameStore.getState().openPack).toBeNull();
      expect(useGameStore.getState().deck.find((c) => c.uid === target.uid)?.enhancement).toBe('glass');
      expect(useGameStore.getState().packsBought).toBe(1);
    }
  });
});
