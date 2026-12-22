import type { CardEnhancement, CardInstance, StarterDeckId, Theme, WordEntry } from '@/types/game';

export type Rng = () => number;

export function shuffle<T>(items: T[], rng: Rng): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * 构建「词族结构化」起手 32 张牌库：
 * 像扑克牌固定 4 张同点数一样，优先整组挑选同词根家族（3~4 张大词族 + 2~3 张中词族/反义对），
 * 再平衡补足四大词性，让词根大满贯、词族三连、反义对决在实战中真正可算牌、可构筑。
 */
export function buildStructuredDeck(
  allVocab: WordEntry[],
  enabledThemes: Theme[],
  nextUid: () => string,
  rng: Rng = Math.random,
): CardInstance[] {
  const themeSet = new Set(enabledThemes);
  const pool = allVocab.filter((w) => w.custom || themeSet.has(w.theme));
  const source = pool.length >= 24 ? pool : allVocab;

  // 按词根分组
  const byRoot = new Map<string, WordEntry[]>();
  for (const w of source) {
    const arr = byRoot.get(w.root) ?? [];
    arr.push(w);
    byRoot.set(w.root, arr);
  }

  const bigFamilies = shuffle(
    [...byRoot.values()].filter((g) => g.length >= 3),
    rng,
  );
  const pairFamilies = shuffle(
    [...byRoot.values()].filter((g) => g.length === 2),
    rng,
  );

  const chosen: WordEntry[] = [];
  const used = new Set<string>();
  const addWord = (w: WordEntry) => {
    if (used.has(w.id) || chosen.length >= 32) return;
    used.add(w.id);
    chosen.push(w);
  };

  // 1. 选 3 组大词族（每组最多取 4 张，覆盖 3/4 同根大牌机会）
  for (const fam of bigFamilies.slice(0, 3)) {
    for (const w of shuffle(fam, rng).slice(0, 4)) addWord(w);
  }
  // 2. 再选 2 组含 mal- 反义词的词族 + 其余双词族，凑足约 24 张词族骨架
  const withMal = pairFamilies.filter((g) => g.some((w) => w.parts[0] === 'mal'));
  const restPairs = pairFamilies.filter((g) => !g.some((w) => w.parts[0] === 'mal'));
  for (const fam of [...bigFamilies.slice(3, 5), ...withMal.slice(0, 3), ...restPairs].slice(0, 8)) {
    if (chosen.length >= 25) break;
    for (const w of fam.slice(0, 3)) addWord(w);
  }

  // 3. 补齐至 32 张，优先保证四种词性各自至少有 6 张
  const posList = ['noun', 'adj', 'verb', 'adv'] as const;
  for (const pos of posList) {
    const candidates = shuffle(
      source.filter((w) => w.pos === pos && !used.has(w.id)),
      rng,
    );
    for (const w of candidates) {
      const count = chosen.filter((x) => x.pos === pos).length;
      if (count >= 6 || chosen.length >= 32) break;
      addWord(w);
    }
  }
  for (const w of shuffle(source, rng)) {
    if (chosen.length >= 32) break;
    addWord(w);
  }

  // 起手自带 1 张闪箔卡，让玩家第一把就能体验闪卡质感
  return shuffle(chosen, rng).map((w, i) => ({
    uid: nextUid(),
    wordId: w.id,
    edition: i === 0 ? 'foil' : 'base',
  }));
}

function poolOf(allVocab: WordEntry[], enabledThemes: Theme[]): WordEntry[] {
  const themeSet = new Set(enabledThemes);
  const pool = allVocab.filter((w) => w.custom || themeSet.has(w.theme));
  return pool.length >= 24 ? pool : allVocab;
}

/** 通用定向选牌：先整组吃下 primary 词根家族，再补同根词，最后随机补足 */
function pickBiased(
  source: WordEntry[],
  size: number,
  primary: (w: WordEntry) => boolean,
  primaryTarget: number,
  rng: Rng,
  maxPerFamily = 4,
): WordEntry[] {
  const chosen: WordEntry[] = [];
  const used = new Set<string>();
  const add = (w: WordEntry) => {
    if (used.has(w.id) || chosen.length >= size) return false;
    used.add(w.id);
    chosen.push(w);
    return true;
  };
  const groups = new Map<string, WordEntry[]>();
  for (const w of shuffle(source.filter(primary), rng)) {
    const arr = groups.get(w.root) ?? [];
    arr.push(w);
    groups.set(w.root, arr);
  }
  const ordered = shuffle([...groups.values()], rng).sort((a, b) => b.length - a.length);
  let count = 0;
  for (const fam of ordered) {
    for (const w of fam.slice(0, maxPerFamily)) {
      if (count >= primaryTarget) break;
      if (add(w)) count++;
    }
    if (count >= primaryTarget) break;
  }
  // 补同根词，凝聚词族
  const roots = new Set(chosen.map((w) => w.root));
  for (const w of shuffle(source, rng)) {
    if (chosen.length >= size) break;
    if (roots.has(w.root)) add(w);
  }
  for (const w of shuffle(source, rng)) {
    if (chosen.length >= size) break;
    add(w);
  }
  return chosen;
}

function toCards(words: WordEntry[], nextUid: () => string, rng: Rng): CardInstance[] {
  return shuffle(words, rng).map((w, i) => ({
    uid: nextUid(),
    wordId: w.id,
    edition: (i === 0 ? 'foil' : 'base') as CardInstance['edition'],
  }));
}

function applyEnhancements(
  cards: CardInstance[],
  plan: Array<[CardEnhancement, number]>,
  rng: Rng,
): CardInstance[] {
  const idxs = shuffle(
    cards.map((_, i) => i),
    rng,
  );
  const out = cards.map((c) => ({ ...c }));
  let p = 0;
  for (const [enh, n] of plan) {
    for (let k = 0; k < n && p < idxs.length; k++) out[idxs[p++]].enhancement = enh;
  }
  return out;
}

/** 按起始牌组构建初始牌库 */
export function buildStarterDeckFor(
  deckId: StarterDeckId,
  allVocab: WordEntry[],
  enabledThemes: Theme[],
  nextUid: () => string,
  rng: Rng = Math.random,
): CardInstance[] {
  if (deckId === 'verda') return buildStructuredDeck(allVocab, enabledThemes, nextUid, rng);
  const source = poolOf(allVocab, enabledThemes);

  if (deckId === 'afiksa') {
    return toCards(pickBiased(source, 32, (w) => w.parts.length >= 3, 24, rng, 5), nextUid, rng);
  }
  if (deckId === 'ks') {
    return toCards(pickBiased(source, 32, (w) => w.theme === 'socia', 20, rng, 5), nextUid, rng);
  }
  if (deckId === 'radika') {
    const byRoot = new Map<string, WordEntry[]>();
    for (const w of source) byRoot.set(w.root, [...(byRoot.get(w.root) ?? []), w]);
    const fams = shuffle(
      [...byRoot.values()].filter((g) => g.length >= 3),
      rng,
    ).sort((a, b) => b.length - a.length);
    const chosen: WordEntry[] = [];
    const used = new Set<string>();
    const add = (w: WordEntry) => {
      if (used.has(w.id) || chosen.length >= 24) return;
      used.add(w.id);
      chosen.push(w);
    };
    // 4-5 组大词族
    for (const fam of fams.slice(0, 5)) {
      for (const w of shuffle(fam, rng).slice(0, 4)) add(w);
    }
    // 反义对：mal- 词及其同根词
    const malFams = shuffle(
      [...byRoot.values()].filter((g) => g.some((w) => w.parts[0] === 'mal') && g.length >= 2),
      rng,
    );
    for (const fam of malFams) {
      if (chosen.length >= 24) break;
      for (const w of fam.slice(0, 2)) add(w);
    }
    for (const w of shuffle(source, rng)) {
      if (chosen.length >= 24) break;
      add(w);
    }
    return toCards(chosen, nextUid, rng);
  }

  const base = buildStructuredDeck(allVocab, enabledThemes, nextUid, rng);
  if (deckId === 'vitra') {
    return applyEnhancements(base, [['glass', 5], ['lucky', 3]], rng);
  }
  // malpeza
  return applyEnhancements(base, [['steel', 2], ['gold', 2]], rng);
}
/** 按权重无放回抽取 count 张 */
export function weightedDraw(
  pile: CardInstance[],
  count: number,
  weightOf: (c: CardInstance) => number,
  rng: Rng,
): { drawn: CardInstance[]; rest: CardInstance[] } {
  const rest = [...pile];
  const drawn: CardInstance[] = [];
  while (drawn.length < count && rest.length > 0) {
    const weights = rest.map((c) => Math.max(0.01, weightOf(c)));
    const sum = weights.reduce((s, x) => s + x, 0);
    let roll = rng() * sum;
    let idx = rest.length - 1;
    for (let i = 0; i < rest.length; i++) {
      roll -= weights[i];
      if (roll <= 0) {
        idx = i;
        break;
      }
    }
    drawn.push(rest.splice(idx, 1)[0]);
  }
  return { drawn, rest };
}

export interface PileState {
  draw: CardInstance[];
  discard: CardInstance[];
}

/** 抽 n 张；抽牌堆不够时把弃牌堆洗回去继续抽 */
export function drawCards(
  piles: PileState,
  n: number,
  weightOf: (c: CardInstance) => number,
  rng: Rng,
): PileState & { drawn: CardInstance[] } {
  let draw = piles.draw;
  let discard = piles.discard;
  const drawn: CardInstance[] = [];
  for (let pass = 0; pass < 2 && drawn.length < n; pass++) {
    const res = weightedDraw(draw, n - drawn.length, weightOf, rng);
    drawn.push(...res.drawn);
    draw = res.rest;
    if (drawn.length < n && discard.length > 0) {
      draw = shuffle([...draw, ...discard], rng);
      discard = [];
    }
  }
  return { draw, discard, drawn };
}
