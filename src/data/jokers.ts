import type { JokerDef, JokerId } from '@/types/game';

export const JOKERS: JokerDef[] = [
  {
    id: 'mal', glyph: 'mal-', name: 'Mal-Spegulo', zh: '反义之镜', rarity: 'uncommon', price: 6,
    desc: '形容词牌每张 +3 倍率；若同时打出「X」与「malX」反义对，倍率再 ×2',
  },
  {
    id: 'ej', glyph: '-ej-', name: 'Ejo', zh: '场所', rarity: 'common', price: 4,
    desc: '名词牌每张 +15 筹码',
  },
  {
    id: 'ul', glyph: '-ul-', name: 'Ulo', zh: '人群', rarity: 'common', price: 4,
    desc: '本手答对 3 张及以上时 +8 倍率',
  },
  {
    id: 're', glyph: 're-', name: 'Re-Fojo', zh: '再一次', rarity: 'uncommon', price: 6,
    desc: '第一张计分牌额外触发 1 次',
  },
  {
    id: 'ek', glyph: 'ek-', name: 'Ek!', zh: '开局冲刺', rarity: 'uncommon', price: 6,
    desc: '每个盲注的第一手出牌 倍率 ×2',
  },
  {
    id: 'ge', glyph: 'ge-', name: 'Ge-Paro', zh: '成双成对', rarity: 'common', price: 5,
    desc: '计分牌中同时有名词和形容词时 倍率 ×1.5',
  },
  {
    id: 'verda-stelo', glyph: '★', name: 'Verda Stelo', zh: '绿星', rarity: 'rare', price: 7,
    desc: '本手平均答题 ≤ 4 秒：+6 倍率，并额外获得 $1',
  },
  {
    id: 'ks-volontulo', glyph: 'KS', name: 'KS-Volontulo', zh: 'KS 志愿者', rarity: 'rare', price: 8,
    desc: '「社交旅行」主题的词卡额外触发 1 次。感谢每一位大会志愿者！',
  },
];

export const JOKER_BY_ID: Record<JokerId, JokerDef> = Object.fromEntries(JOKERS.map((j) => [j.id, j])) as Record<
  JokerId,
  JokerDef
>;

export const MAX_JOKERS = 5;
