import type { StarterDeckDef, StarterDeckId } from '@/types/game';

const ZERO = {
  handsDelta: 0,
  discardsDelta: 0,
  handSizeDelta: 0,
  jokerSlotsDelta: 0,
  startMoneyDelta: 0,
  rerollDelta: 0,
  interestCapDelta: 0,
  packScrollDiscount: 0,
};

export const STARTER_DECKS: StarterDeckDef[] = [
  {
    id: 'verda', glyph: '★', eo: 'Verda Stelo', zh: '绿星经典', accent: '#38c26d',
    tagline: '均衡之选', desc: '32 张词族结构化牌库，自带 1 张闪箔卡，无任何增减，适合初次上手。',
    deckSize: 32, ...ZERO, startingJokers: [], startingConsumables: [],
  },
  {
    id: 'afiksa', glyph: '-af-', eo: 'Afiksa Majstro', zh: '构词狂人', accent: '#c482ff',
    tagline: '词缀为王', desc: '牌库 65% 以上为带词缀词卡；小丑槽位 +1，手牌上限 -1，开局送 1 张瘦身卷轴。',
    deckSize: 32, ...ZERO, jokerSlotsDelta: 1, handSizeDelta: -1,
    startingJokers: [], startingConsumables: ['forvisilo'],
  },
  {
    id: 'vitra', glyph: '◇', eo: 'Vitra Risko', zh: '玻璃赌徒', accent: '#67c8ff',
    tagline: '高风险高回报', desc: '牌库含 5 张玻璃卡与 3 张幸运卡；开局 +$6，但每回合出牌次数 -1。',
    deckSize: 32, ...ZERO, startMoneyDelta: 6, handsDelta: -1,
    startingJokers: [], startingConsumables: [],
  },
  {
    id: 'radika', glyph: '◈', eo: 'Radika Fulmo', zh: '词族速攻', accent: '#f5b935',
    tagline: '极简词族', desc: '仅 24 张牌，密集同根词族与反义对；手牌上限 +1，商店刷新起步费 +$2。',
    deckSize: 24, ...ZERO, handSizeDelta: 1, rerollDelta: 2,
    startingJokers: [], startingConsumables: [],
  },
  {
    id: 'ks', glyph: '⚑', eo: 'KS-Karavano', zh: 'KS 漫游', accent: '#ff7c7a',
    tagline: '社交旅行', desc: '优先社交旅行主题词卡，自带 KS 志愿者小丑；开局 +$4，利息上限 +$2，弃牌次数 -1。',
    deckSize: 32, ...ZERO, startMoneyDelta: 4, interestCapDelta: 2, discardsDelta: -1,
    startingJokers: ['ks-volontulo'], startingConsumables: [],
  },
  {
    id: 'malpeza', glyph: '✂', eo: 'Tondila Arto', zh: '极简修牌', accent: '#54a8ff',
    tagline: '修牌流', desc: '自带 2 张钢铁卡与 2 张黄金卡；弃牌次数 +2，卷轴包更便宜，但小丑槽位 -1。',
    deckSize: 32, ...ZERO, discardsDelta: 2, packScrollDiscount: 1, jokerSlotsDelta: -1,
    startingJokers: [], startingConsumables: [],
  },
];

export const DECK_BY_ID: Record<StarterDeckId, StarterDeckDef> = Object.fromEntries(
  STARTER_DECKS.map((d) => [d.id, d]),
) as Record<StarterDeckId, StarterDeckDef>;

export const DEFAULT_DECK_ID: StarterDeckId = 'verda';

export function isValidDeckId(v: unknown): v is StarterDeckId {
  return typeof v === 'string' && Object.prototype.hasOwnProperty.call(DECK_BY_ID, v);
}
