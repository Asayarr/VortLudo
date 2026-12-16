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
  // === Phase 2 新增 8 张词缀小丑 ===
  {
    id: 'eg', glyph: '-eg-', name: 'Ega Forto', zh: '放大器', rarity: 'rare', price: 7,
    desc: '每张全息或多彩词卡触发时 额外 ×1.5 倍率',
  },
  {
    id: 'et', glyph: '-et-', name: 'Eta Juvelo', zh: '微雕', rarity: 'common', price: 4,
    desc: '打出单牌（Unuopa Vorto）时 +40 筹码、+4 倍率',
  },
  {
    id: 'gis', glyph: 'ĝis-', name: 'Ĝis la Fino', zh: '背水一战', rarity: 'uncommon', price: 5,
    desc: '本盲注最后一手出牌时 +60 筹码、+6 倍率',
  },
  {
    id: 'ci', glyph: 'ĉi-', name: 'Ĉio-Stelo', zh: '全能星', rarity: 'rare', price: 8,
    desc: '打出「四性拼盘」时 倍率 ×2.5',
  },
  {
    id: 'ist', glyph: '-ist-', name: 'Fakulo', zh: '词学专家', rarity: 'uncommon', price: 6,
    desc: '词典中每熟记 5 个单词，所有出牌永久 +1 倍率（成长型）',
  },
  {
    id: 'il', glyph: '-il-', name: 'Ilaro', zh: '工具箱', rarity: 'common', price: 4,
    desc: '本盲注每弃过 1 次牌，本手出牌 +20 筹码',
  },
  {
    id: 'vortaro-mastro', glyph: 'V!', name: 'Vortaro-Mastro', zh: '词典大师', rarity: 'uncommon', price: 6,
    desc: '本手所有词卡全部答对（且至少 2 张）时 倍率 ×1.5',
  },
  {
    id: 'senfina-scio', glyph: '∞', name: 'Senfina Scio', zh: '无尽求知', rarity: 'rare', price: 7,
    desc: '本局每购买 1 个词书补充包，所有出牌永久 +2 倍率（成长型）',
  },
  // === v1.2 新增 45 关联词联动小丑 ===
  {
    id: 'tabel-mastro', glyph: '45★', name: 'Tabel-Mastro', zh: '45 宫格大师', rarity: 'rare', price: 6,
    desc: '在「45 关联词矩阵」中每点亮 5 格，所有出牌永久 +2 倍率（满 45 格 +18 倍率！）',
  },
];

export const JOKER_BY_ID: Record<JokerId, JokerDef> = Object.fromEntries(JOKERS.map((j) => [j.id, j])) as Record<
  JokerId,
  JokerDef
>;

export const MAX_JOKERS = 5;
