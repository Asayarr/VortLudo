import type { CardInstance, HandRankId, JokerId, ScoreResult, ScoreStep, ScoreTone, WordEntry } from '@/types/game';
import { evaluateHand, hasAntonymPair } from './evaluateHand';
import { getLeveledRank } from '@/data/planets';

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
  /** 本手是否是本盲注最后一手（handsLeft === 1） */
  isLastHand?: boolean;
  /** 本盲注已弃牌次数 */
  discardsUsedThisBlind?: number;
  /** 词典中已熟记词数 */
  masteredCount?: number;
  /** 本局已购买词书补充包次数 */
  packsBought?: number;
  /** 各牌型当前等级（星球牌升级） */
  handLevels?: Partial<Record<HandRankId, number>>;
}

export function cardChips(word: WordEntry): number {
  return 5 + word.root.length * 2;
}

const round2 = (n: number) => Math.round(n * 100) / 100;

export function scoreHand({
  played,
  jokers,
  handsPlayedThisBlind,
  avgResponseMs,
  isLastHand = false,
  discardsUsedThisBlind = 0,
  masteredCount = 0,
  packsBought = 0,
  handLevels,
}: ScoreParams): ScoreResult {
  const steps: ScoreStep[] = [];
  const scoring = played.filter((p) => p.correct);
  const words = scoring.map((p) => p.word);
  const rawRank = evaluateHand(words);
  const rank = rawRank ? getLeveledRank(rawRank.id, handLevels?.[rawRank.id] ?? 1) : null;
  const has = (id: JokerId) => jokers.includes(id);

  let chips = rank ? rank.chips : 0;
  let mult = rank ? rank.mult : 0;
  let money = 0;
  const push = (s: Omit<ScoreStep, 'chips' | 'mult'>) => steps.push({ ...s, chips, mult });

  if (rank) push({ kind: 'base', text: `${rank.zh}${rank.level > 1 ? ` Lv.${rank.level}` : ''}`, tone: 'neutral' });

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
        } else if (j === 'eg' && (p.card.edition === 'holo' || p.card.edition === 'polychrome')) {
          mult = round2(mult * 1.5);
          push({ kind: 'joker', jokerId: j, uid: p.card.uid, text: '-eg- ×1.5', tone: 'xmult' });
        }
      }
    }
  }

  if (rank) {
    const allCorrect = played.length >= 2 && scoring.length === played.length;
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
      } else if (j === 'et' && rank.id === 'unuopa') {
        chips += 40;
        mult += 4;
        tone = 'mult';
        text = '+40 筹码 +4 倍率';
      } else if (j === 'gis' && isLastHand) {
        chips += 60;
        mult += 6;
        tone = 'mult';
        text = '背水 +60/+6';
      } else if (j === 'ci' && rank.id === 'plena') {
        mult = round2(mult * 2.5);
        tone = 'xmult';
        text = '全能 ×2.5';
      } else if (j === 'ist') {
        const bonus = Math.floor(masteredCount / 5);
        if (bonus > 0) {
          mult += bonus;
          tone = 'mult';
          text = `熟记 +${bonus} 倍率`;
        }
      } else if (j === 'il' && discardsUsedThisBlind > 0) {
        const bonus = discardsUsedThisBlind * 20;
        chips += bonus;
        tone = 'chips';
        text = `工具 +${bonus}`;
      } else if (j === 'vortaro-mastro' && allCorrect) {
        mult = round2(mult * 1.5);
        tone = 'xmult';
        text = '全对 ×1.5';
      } else if (j === 'senfina-scio' && packsBought > 0) {
        const bonus = packsBought * 2;
        mult += bonus;
        tone = 'mult';
        text = `求知 +${bonus} 倍率`;
      }
      if (tone) push({ kind: 'joker', jokerId: j, text, tone });
    }
  }

  const total = rank ? Math.floor(chips * mult) : 0;
  return { rank, steps, chips, mult, total, money };
}
