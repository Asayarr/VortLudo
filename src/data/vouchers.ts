import type { VoucherDef, VoucherId } from '@/types/game';

export const VOUCHERS: VoucherDef[] = [
  { id: 'granda-mano', glyph: '+1手', eo: 'Granda Mano', zh: '宽掌秘籍', price: 9, accent: '#54a8ff', desc: '永久手牌上限 +1' },
  { id: 'ekstra-ludo', glyph: '♠+1', eo: 'Ekstra Ludo', zh: '从容出牌', price: 9, accent: '#38c26d', desc: '永久每回合出牌次数 +1' },
  { id: 'ekstra-forjeto', glyph: '↻+1', eo: 'Ekstra Forĵeto', zh: '弃牌达人', price: 8, accent: '#ff7c7a', desc: '永久每回合弃牌次数 +1' },
  { id: 'ora-banko', glyph: '$10', eo: 'Ora Banko', zh: '绿星金库', price: 9, accent: '#f5b935', desc: '永久金币利息上限 +$5（基础 $5 变为 $10）' },
  { id: 'butika-rabato', glyph: '-25%', eo: 'Butika Rabato', zh: '会员折扣', price: 9, accent: '#7dd89b', desc: '永久商店全部商品享 75 折（最低 $1）' },
  { id: 'merkat-ekspansio', glyph: '+货', eo: 'Merkat-Ekspansio', zh: '货架扩容', price: 8, accent: '#c482ff', desc: '永久商店每次多刷 1 张小丑与 1 张星球' },
  { id: 'senpaga-refreso', glyph: '-$2', eo: 'Refreŝ-Bono', zh: '轻车熟路', price: 8, accent: '#67c8ff', desc: '永久商店刷新起步费 -$2（最低 $1）' },
  { id: 'jokera-krono', glyph: '★+1', eo: 'Ĵokera Krono', zh: '小丑王冠', price: 10, accent: '#f5b935', desc: '永久最大小丑槽位 +1' },
  { id: 'brileto-beno', glyph: '✦+', eo: 'Brileto-Beno', zh: '闪光工坊', price: 9, accent: '#ff9ee2', desc: '词族补充包改为 5 选 1，且 90% 附带镀层或材质' },
  { id: 'stela-observatorio', glyph: '◎×', eo: 'Observatorio', zh: '观星天文台', price: 10, accent: '#67c8ff', desc: '每个 Lv.3+ 牌型使所有出牌倍率 ×1.15（最多叠 3 次）' },
];

export const VOUCHER_BY_ID: Record<VoucherId, VoucherDef> = Object.fromEntries(
  VOUCHERS.map((v) => [v.id, v]),
) as Record<VoucherId, VoucherDef>;

export function isValidVoucherId(v: unknown): v is VoucherId {
  return typeof v === 'string' && Object.prototype.hasOwnProperty.call(VOUCHER_BY_ID, v);
}

/** 从未拥有的优惠券中随机刷出 1 张；全部拥有则返回 null */
export function rollShopVoucher(owned: VoucherId[], rng: () => number = Math.random): VoucherId | null {
  const pool = VOUCHERS.filter((v) => !owned.includes(v.id));
  if (pool.length === 0) return null;
  return pool[Math.min(pool.length - 1, Math.floor(rng() * pool.length))].id;
}

export interface VoucherMods {
  handSizeBonus: number;
  handsBonus: number;
  discardsBonus: number;
  interestCapBonus: number;
  shopDiscountFactor: number;
  extraJokerOffers: number;
  extraPlanetOffers: number;
  rerollDiscount: number;
  extraJokerSlots: number;
  boostedPacks: boolean;
  observatory: boolean;
}

export function computeVoucherMods(owned: VoucherId[]): VoucherMods {
  const has = (id: VoucherId) => owned.includes(id);
  return {
    handSizeBonus: has('granda-mano') ? 1 : 0,
    handsBonus: has('ekstra-ludo') ? 1 : 0,
    discardsBonus: has('ekstra-forjeto') ? 1 : 0,
    interestCapBonus: has('ora-banko') ? 5 : 0,
    shopDiscountFactor: has('butika-rabato') ? 0.75 : 1,
    extraJokerOffers: has('merkat-ekspansio') ? 1 : 0,
    extraPlanetOffers: has('merkat-ekspansio') ? 1 : 0,
    rerollDiscount: has('senpaga-refreso') ? 2 : 0,
    extraJokerSlots: has('jokera-krono') ? 1 : 0,
    boostedPacks: has('brileto-beno'),
    observatory: has('stela-observatorio'),
  };
}
