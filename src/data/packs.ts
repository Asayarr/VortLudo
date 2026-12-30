import type {
  BoosterPackDef,
  BoosterPackId,
  CardEdition,
  CardEnhancement,
  CardInstance,
  CardSeal,
  ConsumableId,
  HandRankId,
  JokerId,
  SpectralId,
  Theme,
  VoucherId,
  WordEntry,
} from '@/types/game';
import { JOKERS } from './jokers';
import { PLANETS } from './planets';
import { CONSUMABLES } from './consumables';
import { ACTIVE_SEALS } from './seals';
import { shuffle, type Rng } from '@/engine/deck';

export const BOOSTER_PACKS: BoosterPackDef[] = [
  {
    id: 'vortpako',
    glyph: '❖',
    eo: 'Vortpako',
    zh: '词族补充包',
    desc: '4 选 1 新词卡，优先补齐已有词根并高概率自带材质/镀层',
    price: 4,
    accent: '#2e8df0',
  },
  {
    id: 'jokerpako',
    glyph: '★',
    eo: 'Ĵokerpako',
    zh: '小丑盲盒包',
    desc: '3 选 1 未拥有词缀小丑，稀有概率大幅提升',
    price: 5,
    accent: '#f5b935',
  },
  {
    id: 'planedpako',
    glyph: '◎',
    eo: 'Planedpako',
    zh: '天体星球包',
    desc: '3 选 1 星球卷轴，立刻永久升级对应牌型',
    price: 4,
    accent: '#67c8ff',
  },
  {
    id: 'rulajpako',
    glyph: '✂',
    eo: 'Rulaĵpako',
    zh: '魔导修牌包',
    desc: '现场抽 5 张牌库词卡，3 选 1 卷轴当场改造材质或剪刀瘦身！',
    price: 4,
    accent: '#c482ff',
  },
  {
    id: 'spektrapako',
    glyph: '◈',
    eo: 'Spektrapako',
    zh: '幽灵秘典包',
    desc: '3 选 1 高风险幽灵秘典：盖蜡封、负片+1槽、虹彩献祭或黑洞全升！',
    price: 6,
    accent: '#00e5ff',
  },
];

export const BOOSTER_PACK_BY_ID: Record<BoosterPackId, BoosterPackDef> = Object.fromEntries(
  BOOSTER_PACKS.map((p) => [p.id, p]),
) as Record<BoosterPackId, BoosterPackDef>;

export type OpenPackState =
  | { packId: 'vortpako'; cards: CardInstance[] }
  | { packId: 'jokerpako'; jokers: JokerId[] }
  | { packId: 'planedpako'; planets: HandRankId[] }
  | { packId: 'rulajpako'; consumables: ConsumableId[]; previewHand: CardInstance[] }
  | { packId: 'spektrapako'; spectrals: SpectralId[]; previewHand: CardInstance[] };

/** 每次商店随机刷出 2 枚不同类型的密封补充包 */
export function rollShopPacks(rng: Rng = Math.random): BoosterPackId[] {
  const pool = shuffle(
    BOOSTER_PACKS.map((p) => p.id),
    rng,
  );
  return pool.slice(0, 2);
}

const PACK_ENHANCEMENTS: CardEnhancement[] = ['glass', 'steel', 'gold', 'lucky'];
const PACK_EDITIONS: CardEdition[] = ['foil', 'holo', 'polychrome'];
const SCULPT_SCROLLS: ConsumableId[] = ['forvisilo', 'vitro', 'stalo', 'oro'];
const SEAL_SPECTRALS: SpectralId[] = ['dejavuo', 'tranco', 'talismano', 'mediumo'];
const COMMON_NON_SEL_SPECTRALS: SpectralId[] = ['ektoplasmo', 'hekso', 'fantomo'];

export interface OpenPackParams {
  packId: BoosterPackId;
  allVocab: WordEntry[];
  enabledThemes: Theme[];
  deck: CardInstance[];
  ownedJokers: JokerId[];
  nextUid: () => string;
  rng?: Rng;
  vouchers?: VoucherId[];
}

export function generatePackContent({
  packId,
  allVocab,
  enabledThemes,
  deck,
  ownedJokers,
  nextUid,
  rng = Math.random,
  vouchers,
}: OpenPackParams): OpenPackState {
  if (packId === 'jokerpako') {
    const unowned = JOKERS.filter((j) => !ownedJokers.includes(j.id));
    // 稀有与罕见小丑权重翻倍，让开盲盒更有惊喜感
    const weighted = shuffle(unowned, rng).sort((a, b) => {
      const w = (r: string) => (r === 'rare' ? 2 : r === 'uncommon' ? 1.4 : 1) * (0.4 + rng());
      return w(b.rarity) - w(a.rarity);
    });
    return { packId: 'jokerpako', jokers: weighted.slice(0, 3).map((j) => j.id) };
  }

  if (packId === 'planedpako') {
    const picks = shuffle(PLANETS, rng)
      .slice(0, 3)
      .map((p) => p.id);
    return { packId: 'planedpako', planets: picks };
  }

  if (packId === 'rulajpako') {
    // 保底给出至少 1 张修牌/材质卷轴（剪刀/玻璃/钢铁/黄金）
    const guaranteed = shuffle(SCULPT_SCROLLS, rng)[0];
    const rest = shuffle(
      CONSUMABLES.map((c) => c.id).filter((id) => id !== guaranteed),
      rng,
    ).slice(0, 2);
    const consumables = shuffle([guaranteed, ...rest], rng);
    const previewHand = shuffle(deck, rng).slice(0, Math.min(5, deck.length));
    return { packId: 'rulajpako', consumables, previewHand };
  }

  if (packId === 'spektrapako') {
    // 3 选 1 幽灵秘典：保底 1 张蜡封秘典 + 1 张非选卡高风险/奇点秘典（黑洞约 15% 概率出现）
    const sealPick = shuffle(SEAL_SPECTRALS, rng)[0];
    const includeBlackHole = rng() < 0.15;
    const nonSelPool: SpectralId[] = includeBlackHole
      ? ['nigra-truo', ...shuffle(COMMON_NON_SEL_SPECTRALS, rng)]
      : shuffle(COMMON_NON_SEL_SPECTRALS, rng);
    const nonSelPick = nonSelPool[0];
    const remainingPool: SpectralId[] = [
      ...SEAL_SPECTRALS.filter((id) => id !== sealPick),
      ...COMMON_NON_SEL_SPECTRALS.filter((id) => id !== nonSelPick),
    ];
    const thirdPick = shuffle(remainingPool, rng)[0];
    const spectrals = shuffle([sealPick, nonSelPick, thirdPick], rng);
    const previewHand = shuffle(deck, rng).slice(0, Math.min(5, deck.length));
    return { packId: 'spektrapako', spectrals, previewHand };
  }

  // vortpako：词族补充包（4 选 1，偏向补齐当前牌库已有的词根家族！）
  const ownedIds = new Set(deck.map((c) => c.wordId));
  const wordById = new Map(allVocab.map((w) => [w.id, w]));
  const deckRoots = new Set(deck.map((c) => wordById.get(c.wordId)?.root).filter((r): r is string => Boolean(r)));
  const themeSet = new Set(enabledThemes);

  const sameRootNew = shuffle(
    allVocab.filter((w) => !ownedIds.has(w.id) && deckRoots.has(w.root) && (w.custom || themeSet.has(w.theme))),
    rng,
  );
  const themeNew = shuffle(
    allVocab.filter((w) => !ownedIds.has(w.id) && !deckRoots.has(w.root) && (w.custom || themeSet.has(w.theme))),
    rng,
  );
  const fallback = shuffle(allVocab, rng);

  const boosted = Boolean(vouchers?.includes('brileto-beno'));
  const packSize = boosted ? 5 : 4;
  const chosenWords: WordEntry[] = [];
  const pickedIds = new Set<string>();
  const add = (w: WordEntry) => {
    if (pickedIds.has(w.id) || chosenWords.length >= packSize) return;
    pickedIds.add(w.id);
    chosenWords.push(w);
  };
  for (const w of sameRootNew.slice(0, 2)) add(w);
  for (const w of [...sameRootNew.slice(2), ...themeNew, ...fallback]) add(w);

  const sealChance = boosted ? 0.22 : 0.12;
  const cards: CardInstance[] = chosenWords.map((w, idx) => {
    let edition: CardEdition = 'base';
    let enhancement: CardEnhancement = 'none';
    const roll = rng();
    if (boosted ? idx < 2 || roll < 0.9 : idx === 0 || roll < 0.48) {
      if (rng() < 0.62) {
        enhancement = PACK_ENHANCEMENTS[Math.floor(rng() * PACK_ENHANCEMENTS.length)];
      } else {
        const er = rng();
        edition = er < 0.55 ? PACK_EDITIONS[0] : er < 0.88 ? PACK_EDITIONS[1] : PACK_EDITIONS[2];
      }
    }
    const seal: CardSeal | undefined =
      rng() < sealChance ? ACTIVE_SEALS[Math.floor(rng() * ACTIVE_SEALS.length)] : undefined;
    return seal
      ? { uid: nextUid(), wordId: w.id, edition, enhancement, seal }
      : { uid: nextUid(), wordId: w.id, edition, enhancement };
  });

  return { packId: 'vortpako', cards };
}
