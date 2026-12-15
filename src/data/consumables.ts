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
];

export const CONSUMABLE_BY_ID: Record<ConsumableId, ConsumableDef> = Object.fromEntries(
  CONSUMABLES.map((c) => [c.id, c]),
) as Record<ConsumableId, ConsumableDef>;

export const MAX_CONSUMABLES = 2;
