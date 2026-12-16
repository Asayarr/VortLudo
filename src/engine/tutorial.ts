import type { BlindDef, CardInstance, ConsumableId, HandRankId, JokerId, SkipTagId } from '@/types/game';
import type { OpenPackState } from '@/data/packs';

export type TutorialStepId =
  | 'select_antonym'
  | 'select_family'
  | 'shop_jokers'
  | 'shop_pack'
  | 'shop_ready'
  | 'blind_skip'
  | 'boss_finale';

export interface TutorialStepMeta {
  index: number; // 1..6 展示给玩家的进度
  total: number;
  title: string;
  hint: string;
  zamenhofLine: string;
}

export const TUTORIAL_META: Record<TutorialStepId, TutorialStepMeta> = {
  select_antonym: {
    index: 1,
    total: 6,
    title: '反义对决 & 钢铁手牌',
    hint: '点选发光的 bona（好的）和 malbona（坏的），按「出牌作答」感受反义对决与手里钢铁卡 domo 的连锁！',
    zamenhofLine: '欢迎来到新手训练桌！先点发光的 bona + malbona 凑个反义对决，留意手里那张钢铁 domo 哦！',
  },
  select_family: {
    index: 2,
    total: 6,
    title: '同根词族大爆发',
    hint: '还差一点就过关！选中发光的 lerni + lernejo + lernanto（同词根 lern-），一发词族三连点燃计分盒！',
    zamenhofLine: '就差临门一脚！lerni / lernejo / lernanto 共享词根 lern-，三张齐发直接起火秒杀！',
  },
  shop_jokers: {
    index: 3,
    total: 6,
    title: '逛商店买词缀小丑',
    hint: '商店已备好 $16+ 资金！买下发光的词缀小丑（建议 -ul- 放左边加倍率，mal- 放右边翻倍）。',
    zamenhofLine: '进商店啦！记住小丑牌铁律：+倍率小丑放左边，×倍率小丑放右边，结算翻倍更炸！',
  },
  shop_pack: {
    index: 4,
    total: 6,
    title: '撕开魔导修牌包',
    hint: '点击发光的「魔导修牌包」撕开卡袋，亲手给词卡淬炼玻璃 ×2，或用瘦身剪刀剪掉杂牌！',
    zamenhofLine: '试试右下角的魔导修牌包！撕开可以现场改造手牌材质或剪刀瘦身，还不占卷轴槽！',
  },
  shop_ready: {
    index: 4,
    total: 6,
    title: '整装出发',
    hint: '想买星球牌升牌型或再买张小丑都可以！准备好就点右上角「前往盲注路线 ▶」。',
    zamenhofLine: '牌组已经焕然一新啦！点右上角「前往盲注路线」，去看看跳关标签怎么玩！',
  },
  blind_skip: {
    index: 5,
    total: 6,
    title: '盲注路线与跳关博弈',
    hint: '可以迎战大盲注赚金币，或者直接点「跳过换标签」白嫖全息祝福签，直奔毕业考官！',
    zamenhofLine: '每次盲注都能二选一：打赢赚赏金逛商店，或点「跳过换标签」白嫖免费全息卡！',
  },
  boss_finale: {
    index: 6,
    total: 6,
    title: '毕业实战演练',
    hint: '用同根/反义词搭配你的小丑和材质卡，攻克 450 分毕业考官（顺便体验构词拼装与真假快判）！',
    zamenhofLine: '最后一关毕业考官！把你刚攒的词族、小丑和材质全砸上去，轰出大火焰吧！',
  },
};

export const TUTORIAL_FIRST_HAND_IDS = ['bona', 'malbona', 'lerni', 'lernejo', 'lernanto', 'domo', 'ofte'] as const;

export const TUTORIAL_REST_DECK_IDS = [
  'sana',
  'malsana',
  'malsanulejo',
  'granda',
  'malgranda',
  'grandega',
  'amiko',
  'amikino',
  'amika',
  'bone',
  'stelo',
  'verda',
  'kune',
] as const;

export function buildTutorialDeck(nextUid: () => string): { initialHand: CardInstance[]; drawPile: CardInstance[]; deck: CardInstance[] } {
  const initialHand: CardInstance[] = TUTORIAL_FIRST_HAND_IDS.map((wordId) => ({
    uid: nextUid(),
    wordId,
    edition: 'base',
    enhancement: wordId === 'domo' ? 'steel' : 'none',
  }));
  const drawPile: CardInstance[] = TUTORIAL_REST_DECK_IDS.map((wordId, idx) => ({
    uid: nextUid(),
    wordId,
    edition: idx === 0 ? 'foil' : 'base',
    enhancement: wordId === 'kune' ? 'gold' : 'none',
  }));
  return { initialHand, drawPile, deck: [...initialHand, ...drawPile] };
}

export function getTutorialBlind(blindIndex: number): BlindDef {
  if (blindIndex === 0) {
    return { kind: 'small', name: 'Lernila Blindo', zh: '教程 · 入门小盲注', target: 260, reward: 6 };
  }
  if (blindIndex === 1) {
    return { kind: 'big', name: 'Ekzerca Blindo', zh: '教程 · 进阶大盲注', target: 380, reward: 6 };
  }
  return { kind: 'boss', name: 'Majstro Zamenhof', zh: '教程 · 毕业考官', target: 450, reward: 8 };
}

export const TUTORIAL_SKIP_TAGS: [SkipTagId, SkipTagId] = ['ora-sako', 'holograma-beno'];

export const TUTORIAL_SHOP_JOKERS: JokerId[] = ['ul', 'mal'];
export const TUTORIAL_SHOP_PLANETS: HandRankId[] = ['familio', 'kontrau'];
export const TUTORIAL_SHOP_CONSUMABLES: ConsumableId[] = ['folio', 'oro'];
export const TUTORIAL_PACK_SCROLLS: ConsumableId[] = ['vitro', 'forvisilo', 'stalo'];

/** 生成教程魔导修牌包的固定友好内容 */
export function buildTutorialMagicPack(deck: CardInstance[]): OpenPackState {
  const preferIds = ['sana', 'malsana', 'ofte', 'granda', 'amiko'];
  const picked: CardInstance[] = [];
  const seen = new Set<string>();
  for (const id of preferIds) {
    const found = deck.find((c) => c.wordId === id && !seen.has(c.uid));
    if (found) {
      seen.add(found.uid);
      picked.push(found);
    }
  }
  for (const c of deck) {
    if (picked.length >= 5) break;
    if (!seen.has(c.uid)) {
      seen.add(c.uid);
      picked.push(c);
    }
  }
  return {
    packId: 'rulajpako',
    consumables: [...TUTORIAL_PACK_SCROLLS],
    previewHand: picked,
  };
}

/** 教程 BOSS 战优先发一手必能打出同根/反义 + 材质连锁的爽牌 */
export function drawTutorialBossHand(deck: CardInstance[]): { hand: CardInstance[]; drawPile: CardInstance[] } {
  const priority = ['sana', 'malsana', 'malsanulejo', 'domo', 'bona', 'malbona', 'granda'];
  const hand: CardInstance[] = [];
  const used = new Set<string>();
  // 优先挑出玩家刚刚贴了玻璃/全息/闪箔的牌
  for (const c of deck) {
    if (hand.length >= 2) break;
    if ((c.enhancement === 'glass' || c.edition === 'holo') && !used.has(c.uid)) {
      used.add(c.uid);
      hand.push(c);
    }
  }
  for (const id of priority) {
    if (hand.length >= 7) break;
    const found = deck.find((c) => c.wordId === id && !used.has(c.uid));
    if (found) {
      used.add(found.uid);
      hand.push(found);
    }
  }
  for (const c of deck) {
    if (hand.length >= 7) break;
    if (!used.has(c.uid)) {
      used.add(c.uid);
      hand.push(c);
    }
  }
  return { hand, drawPile: deck.filter((c) => !used.has(c.uid)) };
}

/** 判断某张手牌在当前教程步骤中是否应该高亮发光 */
export function isTutorialHighlightedCard(step: TutorialStepId | null, wordId: string): boolean {
  if (step === 'select_antonym') return wordId === 'bona' || wordId === 'malbona';
  if (step === 'select_family') return wordId === 'lerni' || wordId === 'lernejo' || wordId === 'lernanto';
  return false;
}
