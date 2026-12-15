import type { CardInstance } from '@/types/game';

export type Rng = () => number;

export function shuffle<T>(items: T[], rng: Rng): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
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
