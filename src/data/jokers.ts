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
  // === v1.4 新增 13 张词缀小丑 ===
  {
    id: 'ad', glyph: '-ad-', name: 'Daŭra Kanto', zh: '永动连击', rarity: 'uncommon', price: 6,
    desc: '连续零错出牌每层 +2 倍率、+6 筹码（任意答错归零）',
  },
  {
    id: 'ig', glyph: '-ig-', name: 'Katalizilo', zh: '催化引擎', rarity: 'rare', price: 8,
    desc: '所有带词缀的计分词卡（≥3 段）额外触发 1 次',
  },
  {
    id: 'igx', glyph: '-iĝ-', name: 'Ŝtala Eĥo', zh: '钢铁共鸣', rarity: 'uncommon', price: 6,
    desc: '手牌中的钢铁卡与黄金卡效果额外触发 1 次',
  },
  {
    id: 'ebl', glyph: '-ebl-', name: 'Vitra Magio', zh: '玻璃魔术师', rarity: 'rare', price: 7,
    desc: '本局每碎裂 1 张玻璃卡，所有出牌永久 ×1.35 倍率；玻璃卡额外 +30 筹码',
  },
  {
    id: 'ind', glyph: '-ind-', name: 'Ora Rezervo', zh: '绿星银行家', rarity: 'uncommon', price: 6,
    desc: '每持有 $4 金币，所有出牌 +1 倍率',
  },
  {
    id: 'an', glyph: '-an-', name: 'Familiano', zh: '词族长老', rarity: 'rare', price: 8,
    desc: '打出同根对子/词族三连倍率 ×2；打出词根大满贯倍率 ×3',
  },
  {
    id: 'ar', glyph: '-ar-', name: 'Verba Ŝtormo', zh: '动词风暴', rarity: 'common', price: 5,
    desc: '计分牌中每张动词（♣ -i）+20 筹码、+2 倍率',
  },
  {
    id: 'em', glyph: '-em-', name: 'Adverba Vento', zh: '副词微风', rarity: 'common', price: 5,
    desc: '计分牌中每张副词（♦ -e）+4 倍率；含副词本手额外 +$2',
  },
  {
    id: 'ec', glyph: '-ec-', name: 'Radika Alkemio', zh: '词根炼金', rarity: 'uncommon', price: 6,
    desc: '计分牌中每个不同词根 +25 筹码；若全员词根长度 ≥5，倍率 ×1.5',
  },
  {
    id: 'dis', glyph: 'dis-', name: 'Dis-Orumo', zh: '碎金拆解', rarity: 'common', price: 5,
    desc: '每次弃掉 ≥2 张牌立刻 +$2；弃牌用尽时出牌 +12 倍率',
  },
  {
    id: 'mis', glyph: 'mis-', name: 'Fenikso', zh: '越挫越勇', rarity: 'uncommon', price: 6,
    desc: '答对曾答错过的错词时，每张 +40 筹码、+6 倍率并 +$2',
  },
  {
    id: 'pra', glyph: 'pra-', name: 'Pra-Planedo', zh: '星轨共鸣', rarity: 'rare', price: 8,
    desc: '本局全部牌型累计升级数每 +1 级，永久 +12 筹码、+1.5 倍率',
  },
  {
    id: 'bo', glyph: 'bo-', name: 'Fina Eĥo', zh: '尾牌倍增', rarity: 'rare', price: 7,
    desc: '本手最后一张计分牌额外触发 2 次',
  },
];

export const JOKER_BY_ID: Record<JokerId, JokerDef> = Object.fromEntries(JOKERS.map((j) => [j.id, j])) as Record<
  JokerId,
  JokerDef
>;

export const MAX_JOKERS = 5;
