import type { HandRank, HandRankId, WordEntry } from '@/types/game';
import { affixesOf } from './morphology';

// 按真实 7 张起手概率与世界语构词含金量由难到易排列的 10 级牌型
export const HAND_RANKS: Record<HandRankId, HandRank> = {
  radika4: { id: 'radika4', name: 'Radika Kvaropo', zh: '词根大满贯', chips: 120, mult: 10 },
  familio: { id: 'familio', name: 'Vortfamilio', zh: '词族三连', chips: 85, mult: 7 },
  kontrau: { id: 'kontrau', name: 'Kontraŭparo', zh: '反义对决', chips: 65, mult: 6 },
  kvaropo: { id: 'kvaropo', name: 'Samspeca Kvaropo', zh: '同性四连', chips: 55, mult: 5 },
  afikso3: { id: 'afikso3', name: 'Afiksa Triopo', zh: '同缀三连', chips: 50, mult: 4 },
  vortparo: { id: 'vortparo', name: 'Vortparo', zh: '同根对子', chips: 40, mult: 4 },
  triopo: { id: 'triopo', name: 'Gramatika Triopo', zh: '同性三连', chips: 30, mult: 3 },
  plena: { id: 'plena', name: 'Plena Frazo', zh: '四性拼盘', chips: 25, mult: 2 },
  paro: { id: 'paro', name: 'Samspeca Paro', zh: '同性双连', chips: 15, mult: 2 },
  unuopa: { id: 'unuopa', name: 'Unuopa Vorto', zh: '单词', chips: 10, mult: 1 },
};

/** 从高到低的牌型顺序，用于演示台展示 */
export const RANK_ORDER: HandRankId[] = [
  'radika4',
  'familio',
  'kontrau',
  'kvaropo',
  'afikso3',
  'vortparo',
  'triopo',
  'plena',
  'paro',
  'unuopa',
];

export const MAX_PLAY = 4;

/** 判断是否同时打出了 X 与 malX（同词根，一张带 mal- 一张不带） */
export function hasAntonymPair(words: WordEntry[]): boolean {
  for (const a of words) {
    if (a.parts[0] !== 'mal') continue;
    if (words.some((b) => b !== a && b.root === a.root && b.parts[0] !== 'mal')) return true;
  }
  return false;
}

function maxCount(keys: string[]): number {
  const counts = new Map<string, number>();
  let best = 0;
  for (const k of keys) {
    const n = (counts.get(k) ?? 0) + 1;
    counts.set(k, n);
    best = Math.max(best, n);
  }
  return best;
}

/** 判定一组（已答对的）词卡的最高牌型 */
export function evaluateHand(words: WordEntry[]): HandRank | null {
  if (words.length === 0) return null;
  const posCount = maxCount(words.map((w) => w.pos));
  const distinctPos = new Set(words.map((w) => w.pos)).size;
  const rootCount = maxCount(words.map((w) => w.root));
  const affixCount = maxCount(words.flatMap((w) => [...new Set(affixesOf(w.parts, w.root))]));

  if (rootCount >= 4) return HAND_RANKS.radika4;
  if (rootCount >= 3) return HAND_RANKS.familio;
  if (hasAntonymPair(words)) return HAND_RANKS.kontrau;
  if (posCount >= 4) return HAND_RANKS.kvaropo;
  if (affixCount >= 3) return HAND_RANKS.afikso3;
  if (rootCount >= 2) return HAND_RANKS.vortparo;
  if (posCount >= 3) return HAND_RANKS.triopo;
  if (words.length >= 4 && distinctPos === 4) return HAND_RANKS.plena;
  if (posCount >= 2) return HAND_RANKS.paro;
  return HAND_RANKS.unuopa;
}
