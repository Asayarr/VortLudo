import type { HandRank, HandRankId } from '@/types/game';
import { HAND_RANKS, RANK_ORDER } from '@/engine/evaluateHand';

export interface PlanetDef {
  id: HandRankId;
  /** 世界语星球/天体名 */
  eoName: string;
  zhName: string;
  glyph: string;
  addChips: number;
  addMult: number;
  price: number;
}

export const PLANETS: PlanetDef[] = [
  { id: 'unuopa', eoName: 'Plutono', zhName: '冥王星 · 单词', glyph: '♇', addChips: 12, addMult: 1, price: 3 },
  { id: 'paro', eoName: 'Merkuro', zhName: '水星 · 同性双连', glyph: '☿', addChips: 15, addMult: 1, price: 3 },
  { id: 'plena', eoName: 'Tero', zhName: '地球 · 四性拼盘', glyph: '♁', addChips: 20, addMult: 2, price: 3 },
  { id: 'triopo', eoName: 'Luno', zhName: '月球 · 同性三连', glyph: '☾', addChips: 20, addMult: 2, price: 3 },
  { id: 'vortparo', eoName: 'Venuso', zhName: '金星 · 同根对子', glyph: '♀', addChips: 25, addMult: 2, price: 4 },
  { id: 'afikso3', eoName: 'Marso', zhName: '火星 · 同缀三连', glyph: '♂', addChips: 25, addMult: 2, price: 4 },
  { id: 'kvaropo', eoName: 'Jupitero', zhName: '木星 · 同性四连', glyph: '♃', addChips: 30, addMult: 3, price: 4 },
  { id: 'kontrau', eoName: 'Saturno', zhName: '土星 · 反义对决', glyph: '♄', addChips: 35, addMult: 3, price: 4 },
  { id: 'familio', eoName: 'Urano', zhName: '天王星 · 词族三连', glyph: '♅', addChips: 40, addMult: 4, price: 5 },
  { id: 'radika4', eoName: 'Suno', zhName: '恒星 · 词根大满贯', glyph: '☉', addChips: 50, addMult: 5, price: 5 },
];

export const PLANET_BY_RANK: Record<HandRankId, PlanetDef> = Object.fromEntries(
  PLANETS.map((p) => [p.id, p]),
) as Record<HandRankId, PlanetDef>;

export function defaultHandLevels(): Record<HandRankId, number> {
  return Object.fromEntries(RANK_ORDER.map((id) => [id, 1])) as Record<HandRankId, number>;
}

/** 计算升到 level 级后的牌型基础筹码与倍率 */
export function getLeveledRank(id: HandRankId, level = 1): HandRank & { level: number } {
  const base = HAND_RANKS[id];
  const lv = Math.max(1, Math.floor(level));
  const p = PLANET_BY_RANK[id];
  return {
    ...base,
    chips: base.chips + (lv - 1) * p.addChips,
    mult: base.mult + (lv - 1) * p.addMult,
    level: lv,
  };
}
