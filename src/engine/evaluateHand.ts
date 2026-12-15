import type { HandRank, HandRankId, WordEntry } from '@/types/game';
import { affixesOf } from './morphology';

export const HAND_RANKS: Record<HandRankId, HandRank> = {
  plena: { id: 'plena', name: 'Plena Frazo', zh: '四性全明星', chips: 90, mult: 6 },
  familio: { id: 'familio', name: 'Vortfamilio', zh: '词族风暴', chips: 80, mult: 5 },
  kvaropo: { id: 'kvaropo', name: 'Samspeca Kvaropo', zh: '同性四连', chips: 65, mult: 4 },
  triopo: { id: 'triopo', name: 'Gramatika Triopo', zh: '同性三连', chips: 40, mult: 3 },
  vortparo: { id: 'vortparo', name: 'Vortparo', zh: '同根对子', chips: 25, mult: 2 },
  paro: { id: 'paro', name: 'Samspeca Paro', zh: '同性双连', chips: 20, mult: 2 },
  unuopa: { id: 'unuopa', name: 'Unuopa Vorto', zh: '单词', chips: 10, mult: 1 },
};

/** 从高到低的牌型顺序，用于帮助面板展示 */
export const RANK_ORDER: HandRankId[] = ['plena', 'familio', 'kvaropo', 'triopo', 'vortparo', 'paro', 'unuopa'];

export const MAX_PLAY = 4;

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
  // 词族：同词根，或共享同一个词缀（如三张 mal- 词）
  const affixCount = maxCount(words.flatMap((w) => [...new Set(affixesOf(w.parts, w.root))]));
  const familyCount = Math.max(rootCount, affixCount);

  if (words.length >= 4 && distinctPos === 4) return HAND_RANKS.plena;
  if (familyCount >= 3) return HAND_RANKS.familio;
  if (posCount >= 4) return HAND_RANKS.kvaropo;
  if (posCount >= 3) return HAND_RANKS.triopo;
  if (rootCount >= 2) return HAND_RANKS.vortparo;
  if (posCount >= 2) return HAND_RANKS.paro;
  return HAND_RANKS.unuopa;
}
