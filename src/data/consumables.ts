import type { ConsumableDef, ConsumableId } from '@/types/game';

export const CONSUMABLES: ConsumableDef[] = [
  {
    id: 'folio',
    glyph: '✦',
    name: 'Folio',
    zh: '镀箔卷轴',
    desc: '将选中的 1 张手牌升级为闪箔（+50 筹码）',
    price: 3,
    needsSelection: true,
  },
  {
    id: 'hologramo',
    glyph: '◈',
    name: 'Hologramo',
    zh: '全息卷轴',
    desc: '将选中的 1 张手牌升级为全息（+10 倍率）',
    price: 4,
    needsSelection: true,
  },
  {
    id: 'polikromo',
    glyph: '❖',
    name: 'Polikromo',
    zh: '多彩卷轴',
    desc: '将选中的 1 张手牌升级为多彩（倍率 ×1.5）',
    price: 5,
    needsSelection: true,
  },
  {
    id: 'spegulo',
    glyph: '⧉',
    name: 'Spegulo',
    zh: '词族镜像',
    desc: '将选中的 1 张手牌复制 1 份加入牌库',
    price: 4,
    needsSelection: true,
  },
  {
    id: 'ora-monero',
    glyph: '$+',
    name: 'Ora Monero',
    zh: '绿星赐福',
    desc: '立即获得等于当前金币数的赏金（最高 +$10）',
    price: 3,
    needsSelection: false,
  },
  {
    id: 'forvisilo',
    glyph: '✂',
    name: 'Forviŝilo',
    zh: '瘦身剪刀',
    desc: '永久移除选中的 1~2 张词卡，精炼牌库更易凑同根大牌',
    price: 4,
    needsSelection: true,
    maxSelect: 2,
  },
  {
    id: 'vitro',
    glyph: '◇',
    name: 'Vitro',
    zh: '玻璃淬炼',
    desc: '将选中的 1 张牌镀为玻璃卡（答对 ×2，答错必碎 / 答对 25% 碎裂）',
    price: 4,
    needsSelection: true,
  },
  {
    id: 'stalo',
    glyph: '▣',
    name: 'Ŝtalo',
    zh: '钢铁锻造',
    desc: '将选中的 1 张牌锻为钢铁卡（留在手牌未打出时，每次结算触发 ×1.5）',
    price: 4,
    needsSelection: true,
  },
  {
    id: 'oro',
    glyph: '★',
    name: 'Oro',
    zh: '炼金点石',
    desc: '将选中的 1 张牌点化为黄金卡（留在手牌过关时，每张额外获得 +$3）',
    price: 3,
    needsSelection: true,
  },
];

export const MIN_DECK_SIZE = 8;

export const CONSUMABLE_BY_ID: Record<ConsumableId, ConsumableDef> = Object.fromEntries(
  CONSUMABLES.map((c) => [c.id, c]),
) as Record<ConsumableId, ConsumableDef>;

export const MAX_CONSUMABLES = 2;
