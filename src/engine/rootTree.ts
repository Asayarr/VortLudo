import type { PartOfSpeech, SrsRecord, WordEntry } from '@/types/game';
import { POS_ORDER, affixesOf, normalizeEsperanto } from './morphology';
import { masteryOf } from './srs';
import { hasAntonymPair } from './evaluateHand';

export interface RootTreeWordNode {
  word: WordEntry;
  affixes: string[];
  tier: 0 | 1 | 2; // 0 = 核心基词, 1 = 单层派生, 2 = 多层复合派生
  mastered: boolean;
  lapses: number;
}

export interface RootFamily {
  root: string;
  nodes: RootTreeWordNode[];
  tiers: {
    base: RootTreeWordNode[];
    single: RootTreeWordNode[];
    compound: RootTreeWordNode[];
  };
  totalCount: number;
  masteredCount: number;
  masteryPct: number;
  hasAntonym: boolean;
  posCount: number;
}

const posIdx = (p: PartOfSpeech) => POS_ORDER.indexOf(p);

function cmpNode(a: RootTreeWordNode, b: RootTreeWordNode): number {
  return posIdx(a.word.pos) - posIdx(b.word.pos) || a.word.eo.localeCompare(b.word.eo);
}

export function buildRootFamilies(
  words: WordEntry[],
  srs: Record<string, SrsRecord>,
  minSize = 2,
): RootFamily[] {
  const groups = new Map<string, WordEntry[]>();
  for (const w of words) {
    const list = groups.get(w.root);
    if (list) list.push(w);
    else groups.set(w.root, [w]);
  }
  const out: RootFamily[] = [];
  for (const [root, ws] of groups) {
    if (ws.length < minSize) continue;
    const nodes: RootTreeWordNode[] = ws.map((w) => {
      const affixes = affixesOf(w.parts, w.root);
      const tier = (affixes.length === 0 ? 0 : affixes.length === 1 ? 1 : 2) as 0 | 1 | 2;
      return {
        word: w,
        affixes,
        tier,
        mastered: masteryOf(srs[w.id]) === 'konata',
        lapses: srs[w.id]?.lapses ?? 0,
      };
    });
    nodes.sort(cmpNode);
    const masteredCount = nodes.filter((n) => n.mastered).length;
    out.push({
      root,
      nodes,
      tiers: {
        base: nodes.filter((n) => n.tier === 0),
        single: nodes.filter((n) => n.tier === 1),
        compound: nodes.filter((n) => n.tier === 2),
      },
      totalCount: nodes.length,
      masteredCount,
      masteryPct: Math.round((masteredCount / nodes.length) * 100),
      hasAntonym: hasAntonymPair(ws),
      posCount: new Set(ws.map((w) => w.pos)).size,
    });
  }
  return out.sort((a, b) => b.totalCount - a.totalCount || a.root.localeCompare(b.root));
}

export function filterRootFamilies(
  families: RootFamily[],
  query: string,
  sortBy: 'size' | 'mastery' | 'alpha',
): RootFamily[] {
  const q = normalizeEsperanto(query);
  const zh = query.trim();
  const list = q
    ? families.filter(
        (f) =>
          f.root.toLowerCase().includes(q) ||
          f.nodes.some((n) => n.word.eo.toLowerCase().includes(q) || (zh !== '' && n.word.zh.includes(zh))),
      )
    : [...families];
  return list.sort((a, b) => {
    if (sortBy === 'alpha') return a.root.localeCompare(b.root);
    if (sortBy === 'mastery')
      return a.masteryPct - b.masteryPct || b.totalCount - a.totalCount || a.root.localeCompare(b.root);
    return b.totalCount - a.totalCount || a.root.localeCompare(b.root);
  });
}
