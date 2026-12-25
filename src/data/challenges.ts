import type { CardEnhancement, CardInstance, ChallengeDef, ChallengeId, Theme, WordEntry } from '@/types/game';
import { buildStructuredDeck, shuffle, type Rng } from '@/engine/deck';

export const CHALLENGES: ChallengeDef[] = [
  {
    id: 'vitra-kanono',
    glyph: '◇',
    eo: 'Vitra Kanono',
    zh: '玻璃大炮',
    en: 'Glass Cannon',
    taglineZh: '全员玻璃，一触即爆',
    taglineEn: 'All Glass, Extreme Firepower',
    taglineEo: 'Ĉiuj kartoj vitraj, granda forto',
    descZh: '初始仅 20 张牌且全员玻璃材质（计分 ×2，1/4 碎裂）；自带「玻璃魔术师」与 1 张复制镜，每回合仅 3 次出牌。',
    descEn: '20-card deck of pure Glass cards (×2 mult, 1-in-4 shatter). Starts with Vitra Magio & Mirror; only 3 hands per blind.',
    descEo: '20 vitraj kartoj (×2 multobligo, 1/4 rompo). Komencas kun Vitra Magio kaj Spegulo; nur 3 manoj po blindo.',
    accent: '#67c8ff',
    difficulty: 2,
    startingJokers: ['ebl'],
    startingConsumables: ['spegulo'],
    startingVouchers: [],
    rules: {
      startMoney: 6,
      baseHands: 3,
      baseDiscards: 3,
      handSize: 7,
    },
  },
  {
    id: 'sen-jokero',
    glyph: '⊘',
    eo: 'Sen Ĵokeroj',
    zh: '无丑独行',
    en: 'Jokerless',
    taglineZh: '零小丑槽位，纯靠构筑与镀层',
    taglineEn: '0 Joker Slots, Pure Deckcraft',
    taglineEo: 'Nul ĵokeroj, pura kartar-arto',
    descZh: '小丑槽位锁死为 0 且商店永不刷新小丑！开局 $10、自带 2 张优惠券与 28 张精装镀层牌库，用星球升级与材质杀出血路。',
    descEn: '0 Joker slots and no Jokers in shop! Start with $10, 2 vouchers, and a 28-card enhanced deck—win via Planets & enhancements.',
    descEo: 'Nul ĵoker-lokoj kaj neniuj ĵokeroj en butiko! Komencu kun $10, 2 kuponoj kaj 28 plibonigitaj kartoj.',
    accent: '#ff7c7a',
    difficulty: 3,
    startingJokers: [],
    startingConsumables: ['hologramo', 'stalo'],
    startingVouchers: ['brileto-beno', 'stela-observatorio'],
    rules: {
      maxJokers: 0,
      noShopJokers: true,
      startMoney: 10,
      baseHands: 4,
      baseDiscards: 4,
    },
  },
  {
    id: 'mal-mondo',
    glyph: '⇄',
    eo: 'Mal-Mondo',
    zh: '反义世界',
    en: 'Mal-World',
    taglineZh: '24 张 mal- 反义词对对决',
    taglineEn: '24-Card Antonym Pair Arena',
    taglineEo: '24-karta mondo de mal-kontraŭoj',
    descZh: '24 张牌库满载 X 与 mal-X 成对反义词；自带「反义之镜」与手牌上限 +1，尽情连发反义对决！',
    descEn: '24-card deck packed with X / mal-X antonym pairs. Starts with Mal-Spegulo and hand size 8.',
    descEo: '24-karta kartaro plena je X kaj mal-X paroj. Komencas kun Mal-Spegulo kaj 8-karta mano.',
    accent: '#c482ff',
    difficulty: 1,
    startingJokers: ['mal'],
    startingConsumables: ['folio'],
    startingVouchers: [],
    rules: {
      startMoney: 5,
      baseHands: 4,
      baseDiscards: 3,
      handSize: 8,
    },
  },
  {
    id: 'rigida-turo',
    glyph: '▣',
    eo: 'Rigida Turo',
    zh: '铁壁零弃',
    en: 'No-Discard Tower',
    taglineZh: '全程禁用弃牌，硬核手牌运营',
    taglineEn: 'Zero Discards All Run',
    taglineEo: 'Neniuj forĵetoj dum la tuta ludo',
    descZh: '每回合弃牌次数恒为 0！作为补偿，每回合 5 次出牌、手牌上限 8，并自带「碎金拆解」与「钢铁共鸣」。',
    descEn: '0 discards every blind! Compensated with 5 hands, 8 hand size, Dis-Orumo, and Ŝtala Eĥo.',
    descEo: '0 forĵetoj en ĉiu blindo! Kompense: 5 manoj, 8-karta mano, Dis-Orumo kaj Ŝtala Eĥo.',
    accent: '#94a3b8',
    difficulty: 2,
    startingJokers: ['dis', 'igx'],
    startingConsumables: ['stalo'],
    startingVouchers: ['granda-mano'],
    rules: {
      baseDiscards: 0,
      baseHands: 5,
      handSize: 8,
      startMoney: 6,
    },
  },
  {
    id: 'ora-bankisto',
    glyph: '$',
    eo: 'Ora Bankisto',
    zh: '黄金银行家',
    en: 'Golden Banker',
    taglineZh: '盲注无赏金，全靠黄金卡与利息',
    taglineEn: 'Zero Blind Payouts, Gold Economy',
    taglineEo: 'Nenia blinda rekompenco, ora ekonomio',
    descZh: '击败盲注不再发放基础赏金，商店刷新更贵！但开局自带 $16、8 张黄金卡、「绿星银行家」与「绿星金库」。',
    descEn: 'Blinds grant $0 base reward and rerolls cost +$1, but you start with $16, 8 Gold cards, Ora Rezervo, and Ora Banko.',
    descEo: 'Blindoj donas $0 rekompencon, sed vi komencas kun $16, 8 oraj kartoj, Ora Rezervo kaj Ora Banko.',
    accent: '#f5b935',
    difficulty: 2,
    startingJokers: ['ind'],
    startingConsumables: ['ora-monero'],
    startingVouchers: ['ora-banko'],
    rules: {
      startMoney: 16,
      noBlindReward: true,
      rerollDelta: 1,
      baseHands: 4,
      baseDiscards: 3,
    },
  },
  {
    id: 'afiksa-fabriko',
    glyph: '❖',
    eo: 'Afiksa Fabriko',
    zh: '词缀工厂',
    en: 'Affix Factory',
    taglineZh: '28 张全派生词，双倍催化构词',
    taglineEn: '28 Derived Words, Double Triggers',
    taglineEo: '28 derivitaj vortoj, duobla efiko',
    descZh: '牌库 28 张全为带词缀派生词（≥3 构词段），自带「催化引擎」让每张牌额外触发 1 次，盲注目标分 ×1.15。',
    descEn: '28-card deck of purely derived words (3+ morphemes). Starts with Katalizilo; blind targets ×1.15.',
    descEo: '28 derivitaj vortoj (almenaŭ 3 partoj). Komencas kun Katalizilo; celpoentoj ×1.15.',
    accent: '#a855f7',
    difficulty: 1,
    startingJokers: ['ig'],
    startingConsumables: ['hologramo'],
    startingVouchers: [],
    rules: {
      startMoney: 5,
      baseHands: 4,
      baseDiscards: 3,
      targetMult: 1.15,
    },
  },
  {
    id: 'kvar-vortoj',
    glyph: '◈',
    eo: 'Kvar Vortfamilioj',
    zh: '极简十六牌',
    en: 'Four Families',
    taglineZh: '仅 16 张牌、4 组完整同根大词族',
    taglineEn: '16 Cards, 4 Complete Root Families',
    taglineEo: 'Nur 16 kartoj el 4 kompletaj radikfamilioj',
    descZh: '极简 16 张高密度牌库（4 组 4 张同根词族），自带「词族长老」与多彩卷轴；手牌 6、出牌 3、弃牌 2、目标分 ×1.25。',
    descEn: 'Ultra-lean 16-card deck (4 full 4-word root families) with Familiano & Polychrome. 6 hand size, 3 hands, 2 discards, ×1.25 targets.',
    descEo: 'Nur 16 kartoj (4 kompletaj radikfamilioj) kun Familiano. 6-karta mano, 3 manoj, 2 forĵetoj, celo ×1.25.',
    accent: '#38c26d',
    difficulty: 2,
    startingJokers: ['an'],
    startingConsumables: ['polikromo'],
    startingVouchers: [],
    rules: {
      baseHands: 3,
      baseDiscards: 2,
      handSize: 6,
      maxJokers: 4,
      targetMult: 1.25,
    },
  },
  {
    id: 'ks-maratono',
    glyph: '⚑',
    eo: 'KS-Maratono',
    zh: 'KS 环游马拉松',
    en: 'KS Caravan Marathon',
    taglineZh: '32 张社交旅行词库，致敬大会志愿者',
    taglineEn: '32 Social & Travel Cards',
    taglineEo: '32 sociaj kaj vojaĝaj vortoj',
    descZh: '精选 32 张社交旅行主题词库（附带幸运与黄金卡），自带「KS 志愿者」+「绿星」与「货架扩容」，目标分 ×1.10。',
    descEn: '32-card Social & Travel deck with Lucky & Gold cards. Starts with KS-Volontulo, Verda Stelo & Shelf Expansion; targets ×1.10.',
    descEo: '32 sociaj kaj vojaĝaj kartoj. Komencas kun KS-Volontulo, Verda Stelo kaj Merkat-Ekspansio; celo ×1.10.',
    accent: '#ff7c7a',
    difficulty: 1,
    startingJokers: ['ks-volontulo', 'verda-stelo'],
    startingConsumables: [],
    startingVouchers: ['merkat-ekspansio'],
    rules: {
      startMoney: 8,
      baseHands: 4,
      baseDiscards: 3,
      targetMult: 1.1,
    },
  },
  {
    id: 'rapida-fulmo',
    glyph: '»',
    eo: 'Rapida Fulmo',
    zh: '闪电快答',
    en: 'Lightning Quiz',
    taglineZh: '全局限时 5.5 秒快问快答',
    taglineEn: '5.5s Timer on Every Question',
    taglineEo: '5.5-sekunda limo por ĉiu demando',
    descZh: '全场所有盲注每道题强制限时 5.5 秒！自带「绿星」「开局冲刺」与「从容出牌」，拼手速与世界语条件反射！',
    descEn: 'Every question across all 8 Antes has a strict 5.5s timer! Starts with Verda Stelo, Ek!, and Ekstra Ludo.',
    descEo: 'Ĉiu demando havas 5.5-sekundan templimon! Komencas kun Verda Stelo, Ek! kaj Ekstra Ludo.',
    accent: '#facc15',
    difficulty: 3,
    startingJokers: ['verda-stelo', 'ek'],
    startingConsumables: ['folio'],
    startingVouchers: ['ekstra-ludo'],
    rules: {
      quizTimeLimitMs: 5500,
      startMoney: 6,
      baseHands: 4,
      baseDiscards: 3,
    },
  },
  {
    id: 'boss-ganto',
    glyph: '‡',
    eo: 'Dek-Estra Defio',
    zh: '十王车轮战',
    en: 'Boss Gauntlet',
    taglineZh: '固定高压 Boss 序列 + 目标分 ×1.20',
    taglineEn: 'Curated Hard Boss Order + ×1.20 Targets',
    taglineEo: 'Fiksa malfacila sinsekvo de estroj + ×1.20 celoj',
    descZh: '迎战从疾风者、迷雾、沉默一路到僵化、高墙的固定高压 Boss 车轮战，目标分 ×1.20！开局配双小丑、双卷轴与「小丑王冠」。',
    descEn: 'Face a fixed escalating gauntlet of the toughest Bosses with ×1.20 targets! Starts with 2 Jokers, 2 Scrolls, and Joker Crown.',
    descEo: 'Alfrontu fiksan malfacilan sinsekvon de estroj kun ×1.20 celoj! Komencas kun 2 ĵokeroj, 2 rulaĵoj kaj Ĵokera Krono.',
    accent: '#ef4444',
    difficulty: 3,
    startingJokers: ['vortaro-mastro', 're'],
    startingConsumables: ['spegulo', 'forvisilo'],
    startingVouchers: ['jokera-krono'],
    rules: {
      startMoney: 10,
      targetMult: 1.2,
      baseHands: 4,
      baseDiscards: 3,
      forcedBossOrder: ['rapida', 'nebulo', 'muta', 'avara', 'kateno', 'imposto', 'rigida', 'muro', 'silento', 'spektro'],
    },
  },
];

export const CHALLENGE_BY_ID: Record<ChallengeId, ChallengeDef> = Object.fromEntries(
  CHALLENGES.map((c) => [c.id, c]),
) as Record<ChallengeId, ChallengeDef>;

export function isValidChallengeId(id: unknown): id is ChallengeId {
  return typeof id === 'string' && Object.prototype.hasOwnProperty.call(CHALLENGE_BY_ID, id);
}

function getPool(allVocab: WordEntry[], enabledThemes: Theme[], minSize: number): WordEntry[] {
  const themeSet = new Set(enabledThemes);
  const filtered = allVocab.filter((w) => w.custom || themeSet.has(w.theme));
  return filtered.length >= minSize ? filtered : allVocab;
}

function groupByRoot(words: WordEntry[]): Map<string, WordEntry[]> {
  const map = new Map<string, WordEntry[]>();
  for (const w of words) {
    const arr = map.get(w.root) ?? [];
    arr.push(w);
    map.set(w.root, arr);
  }
  return map;
}

function pickFamilies(source: WordEntry[], targetSize: number, rng: Rng, maxPerFamily = 4): WordEntry[] {
  const byRoot = groupByRoot(source);
  const families = shuffle([...byRoot.values()], rng).sort((a, b) => b.length - a.length);
  const chosen: WordEntry[] = [];
  const used = new Set<string>();
  const add = (w: WordEntry) => {
    if (used.has(w.id) || chosen.length >= targetSize) return;
    used.add(w.id);
    chosen.push(w);
  };
  for (const fam of families) {
    if (chosen.length >= targetSize) break;
    for (const w of shuffle(fam, rng).slice(0, maxPerFamily)) add(w);
  }
  for (const w of shuffle(source, rng)) {
    if (chosen.length >= targetSize) break;
    add(w);
  }
  return chosen;
}

function decorateCards(
  words: WordEntry[],
  nextUid: () => string,
  rng: Rng,
  editions: Array<[CardInstance['edition'], number]> = [['foil', 1]],
  enhancements: Array<[CardEnhancement, number]> = [],
): CardInstance[] {
  const cards: CardInstance[] = shuffle(words, rng).map((w) => ({
    uid: nextUid(),
    wordId: w.id,
    edition: 'base',
  }));
  const edOrder = shuffle(cards.map((_, i) => i), rng);
  let ep = 0;
  for (const [ed, count] of editions) {
    for (let k = 0; k < count && ep < edOrder.length; k++) {
      cards[edOrder[ep++]].edition = ed;
    }
  }
  const enhOrder = shuffle(cards.map((_, i) => i), rng);
  let hp = 0;
  for (const [enh, count] of enhancements) {
    for (let k = 0; k < count && hp < enhOrder.length; k++) {
      cards[enhOrder[hp++]].enhancement = enh;
    }
  }
  return cards;
}

/**
 * 为 10 大硬核挑战各自构建特色初始牌库。
 */
export function buildChallengeDeck(
  challengeId: ChallengeId,
  allVocab: WordEntry[],
  enabledThemes: Theme[],
  nextUid: () => string,
  rng: Rng = Math.random,
): CardInstance[] {
  const source = getPool(allVocab, enabledThemes, 24);

  switch (challengeId) {
    case 'vitra-kanono': {
      // 20 张全玻璃卡，自带 1 张闪箔
      const words = pickFamilies(source, 20, rng, 4);
      return shuffle(words, rng).map((w, i) => ({
        uid: nextUid(),
        wordId: w.id,
        edition: i === 0 ? 'foil' : 'base',
        enhancement: 'glass',
      }));
    }

    case 'sen-jokero': {
      // 28 张精装牌库：闪箔×2、全息×2，钢铁×3、黄金×3、玻璃×2
      const words = pickFamilies(source, 28, rng, 4);
      return decorateCards(
        words,
        nextUid,
        rng,
        [['foil', 2], ['holo', 2]],
        [['steel', 3], ['gold', 3], ['glass', 2]],
      );
    }

    case 'mal-mondo': {
      // 24 张 mal- 反义词对优先（使用全词库保证反义词对充沛）
      const fullByRoot = groupByRoot(allVocab);
      const antonymPairs: Array<[WordEntry, WordEntry]> = [];
      for (const fam of shuffle([...fullByRoot.values()], rng)) {
        const mals = fam.filter((w) => w.parts[0] === 'mal');
        const bases = fam.filter((w) => w.parts[0] !== 'mal');
        if (mals.length > 0 && bases.length > 0) {
          // 优先匹配相同词性的正反义对
          let paired = false;
          for (const m of mals) {
            const samePos = bases.find((b) => b.pos === m.pos);
            if (samePos) {
              antonymPairs.push([samePos, m]);
              paired = true;
              break;
            }
          }
          if (!paired) antonymPairs.push([bases[0], mals[0]]);
        }
      }
      const chosen: WordEntry[] = [];
      const used = new Set<string>();
      const add = (w: WordEntry) => {
        if (used.has(w.id) || chosen.length >= 24) return;
        used.add(w.id);
        chosen.push(w);
      };
      for (const [baseW, malW] of shuffle(antonymPairs, rng)) {
        if (chosen.length >= 24) break;
        if (chosen.length <= 22) {
          add(baseW);
          add(malW);
        }
      }
      // 补足至 24 张（优先其他 mal- 词及其同根词）
      for (const w of shuffle(allVocab.filter((x) => x.parts[0] === 'mal'), rng)) {
        if (chosen.length >= 24) break;
        add(w);
      }
      for (const w of shuffle(source, rng)) {
        if (chosen.length >= 24) break;
        add(w);
      }
      return decorateCards(chosen, nextUid, rng, [['foil', 1], ['holo', 1]], []);
    }

    case 'rigida-turo': {
      // 30 张均衡牌库 + 4 钢铁 + 2 闪箔
      const words = pickFamilies(source, 30, rng, 4);
      return decorateCards(words, nextUid, rng, [['foil', 2]], [['steel', 4]]);
    }

    case 'ora-bankisto': {
      // 28 张结构化牌库 + 8 张黄金卡
      const words = pickFamilies(source, 28, rng, 4);
      return decorateCards(words, nextUid, rng, [['foil', 1]], [['gold', 8]]);
    }

    case 'afiksa-fabriko': {
      // 28 张全派生词（parts.length >= 3）
      const derivedPool = allVocab.filter((w) => w.parts.length >= 3);
      const chosen = pickFamilies(derivedPool.length >= 28 ? derivedPool : source, 28, rng, 4);
      return decorateCards(chosen, nextUid, rng, [['foil', 1], ['holo', 1]], []);
    }

    case 'kvar-vortoj': {
      // 16 张极简高密 4 词族（4 组 × 每组 4 张同根词）
      const byRoot = groupByRoot(allVocab);
      const big4 = shuffle([...byRoot.values()].filter((g) => g.length >= 4), rng);
      const chosen: WordEntry[] = [];
      const used = new Set<string>();
      const add = (w: WordEntry) => {
        if (used.has(w.id) || chosen.length >= 16) return;
        used.add(w.id);
        chosen.push(w);
      };
      for (const fam of big4.slice(0, 4)) {
        for (const w of shuffle(fam, rng).slice(0, 4)) add(w);
      }
      if (chosen.length < 16) {
        for (const w of pickFamilies(source, 16, rng, 4)) add(w);
      }
      return decorateCards(chosen, nextUid, rng, [['foil', 1]], []);
    }

    case 'ks-maratono': {
      // 32 张社交旅行词库优先 + 幸运/黄金卡
      const sociaPool = allVocab.filter((w) => w.theme === 'socia');
      const chosen: WordEntry[] = [];
      const used = new Set<string>();
      const add = (w: WordEntry) => {
        if (used.has(w.id) || chosen.length >= 32) return;
        used.add(w.id);
        chosen.push(w);
      };
      for (const w of pickFamilies(sociaPool, Math.min(26, sociaPool.length), rng, 4)) add(w);
      // 补同根词与均衡词卡至 32 张
      const roots = new Set(chosen.map((w) => w.root));
      for (const w of shuffle(allVocab, rng)) {
        if (chosen.length >= 32) break;
        if (roots.has(w.root)) add(w);
      }
      for (const w of shuffle(source, rng)) {
        if (chosen.length >= 32) break;
        add(w);
      }
      return decorateCards(chosen, nextUid, rng, [['foil', 1]], [['lucky', 2], ['gold', 2]]);
    }

    case 'rapida-fulmo': {
      // 28 张日常高频词库（核心/生活/自然优先）
      const crispPool = allVocab.filter((w) => w.theme === 'kerno' || w.theme === 'vivo' || w.theme === 'naturo');
      const words = pickFamilies(crispPool.length >= 28 ? crispPool : source, 28, rng, 4);
      return decorateCards(words, nextUid, rng, [['foil', 3]], [['lucky', 2]]);
    }

    case 'boss-ganto': {
      // 32 张精英牌库：闪箔×2、全息×2、玻璃×2、钢铁×2
      const base = buildStructuredDeck(allVocab, enabledThemes, nextUid, rng);
      const idxs = shuffle(base.map((_, i) => i), rng);
      const out = base.map((c) => ({ ...c, edition: 'base' as CardInstance['edition'] }));
      let p = 0;
      for (let k = 0; k < 2 && p < idxs.length; k++) out[idxs[p++]].edition = 'foil';
      for (let k = 0; k < 2 && p < idxs.length; k++) out[idxs[p++]].edition = 'holo';
      const enhIdx = shuffle(out.map((_, i) => i), rng);
      let hp = 0;
      for (let k = 0; k < 2 && hp < enhIdx.length; k++) out[enhIdx[hp++]].enhancement = 'glass';
      for (let k = 0; k < 2 && hp < enhIdx.length; k++) out[enhIdx[hp++]].enhancement = 'steel';
      return out;
    }
  }
}
