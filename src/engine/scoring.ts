import type { CardInstance, JokerId, ScoreResult, ScoreStep, ScoreTone, WordEntry } from '@/types/game';
import { evaluateHand } from './evaluateHand';

export interface PlayedCard {
  card: CardInstance;
  word: WordEntry;
  correct: boolean;
}

export interface ScoreParams {
  played: PlayedCard[];
  jokers: JokerId[];
  /** 本盲注此前已经出过几手 */
  handsPlayedThisBlind: number;
  /** 本手平均答题耗时（ms） */
  avgResponseMs: number;
}

/** 单张词卡的基础筹码：词根越长越值钱 */
export function cardChips(word: WordEntry): number {
  return 5 + word.root.length * 2;
}

const round2 = (n: number) => Math.round(n * 100) / 100;

/** 判断是否同时打出了 X 与 malX（同词根，一张带 mal- 一张不带） */
export function hasAntonymPair(words: WordEntry[]): boolean {
  for (const a of words) {
    if (a.parts[0] !== 'mal') continue;
    if (words.some((b) => b !== a && b.root === a.root && b.parts[0] !== 'mal')) return true;
  }
  return false;
}

/**
 * 计分管线：基础牌型 → 逐张计分牌（含重触发、闪卡、单卡小丑）→ 按槽位顺序结算整手小丑。
 * 输出逐步事件流，前端按顺序播放动画。
 */
export function scoreHand({ played, jokers, handsPlayedThisBlind, avgResponseMs }: ScoreParams): ScoreResult {
  const steps: ScoreStep[] = [];
  const scoring = played.filter((p) => p.correct);
  const words = scoring.map((p) => p.word);
  const rank = evaluateHand(words);
  const has = (id: JokerId) => jokers.includes(id);

  let chips = rank ? rank.chips : 0;
  let mult = rank ? rank.mult : 0;
  let money = 0;
  const push = (s: Omit<ScoreStep, 'chips' | 'mult'>) => steps.push({ ...s, chips, mult });

  if (rank) push({ kind: 'base', text: `${rank.zh}`, tone: 'neutral' });

  let firstScoringSeen = false;
  for (const p of played) {
    if (!p.correct) {
      push({ kind: 'fizzle', uid: p.card.uid, text: '答错 · 不计分', tone: 'bad' });
      continue;
    }
    let triggers = 1;
    if (!firstScoringSeen && has('re')) triggers += 1;
    if (p.word.theme === 'socia' && has('ks-volontulo')) triggers += 1;
    firstScoringSeen = true;

    for (let t = 0; t < triggers; t++) {
      const again = t > 0 ? 'Denove! ' : '';
      const c = cardChips(p.word);
      chips += c;
      push({ kind: 'card', uid: p.card.uid, text: `${again}+${c}`, tone: 'chips' });

      if (p.card.edition === 'foil') {
        chips += 50;
        push({ kind: 'edition', uid: p.card.uid, text: '+50', tone: 'chips' });
      } else if (p.card.edition === 'holo') {
        mult += 10;
        push({ kind: 'edition', uid: p.card.uid, text: '+10 倍率', tone: 'mult' });
      } else if (p.card.edition === 'polychrome') {
        mult = round2(mult * 1.5);
        push({ kind: 'edition', uid: p.card.uid, text: '×1.5', tone: 'xmult' });
      }

      for (const j of jokers) {
        if (j === 'ej' && p.word.pos === 'noun') {
          chips += 15;
          push({ kind: 'joker', jokerId: j, uid: p.card.uid, text: '+15', tone: 'chips' });
        } else if (j === 'mal' && p.word.pos === 'adj') {
          mult += 3;
          push({ kind: 'joker', jokerId: j, uid: p.card.uid, text: '+3 倍率', tone: 'mult' });
        }
      }
    }
  }

  if (rank) {
    for (const j of jokers) {
      let tone: ScoreTone | null = null;
      let text = '';
      if (j === 'mal' && hasAntonymPair(words)) {
        mult = round2(mult * 2);
        tone = 'xmult';
        text = '反义 ×2';
      } else if (j === 'ul' && scoring.length >= 3) {
        mult += 8;
        tone = 'mult';
        text = '+8 倍率';
      } else if (j === 'ek' && handsPlayedThisBlind === 0) {
        mult = round2(mult * 2);
        tone = 'xmult';
        text = 'Ek! ×2';
      } else if (j === 'ge' && words.some((w) => w.pos === 'noun') && words.some((w) => w.pos === 'adj')) {
        mult = round2(mult * 1.5);
        tone = 'xmult';
        text = '×1.5';
      } else if (j === 'verda-stelo' && avgResponseMs <= 4000) {
        mult += 6;
        money += 1;
        tone = 'mult';
        text = '+6 倍率 +$1';
      }
      if (tone) push({ kind: 'joker', jokerId: j, text, tone });
    }
  }

  const total = rank ? Math.floor(chips * mult) : 0;
  return { rank, steps, chips, mult, total, money };
}
