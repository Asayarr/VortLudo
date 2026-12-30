import type {
  CardInstance,
  HandRankId,
  JokerId,
  ScoreResult,
  ScoreStep,
  ScoreTone,
  VoucherId,
  WordEntry,
} from '@/types/game';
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
  /** 本手留在手牌中未打出的词卡（用于触发钢铁卡 ×1.5） */
  heldInHand?: CardInstance[];
  /** 在 45 关联词矩阵中已点亮的数量（用于 45 宫格大师小丑） */
  correlativeMastered?: number;
  /** 可注入确定性随机数（用于测试玻璃碎裂与幸运卡） */
  rng?: () => number;
  /** 当前持有金钱（金库 ind 小丑） */
  money?: number;
  /** 本手之前连续零失误手数（连击 ad 小丑） */
  perfectStreak?: number;
  /** 本局累计碎裂玻璃卡数（碎镜 ebl 小丑） */
  glassBrokenCount?: number;
  /** 本盲注剩余弃牌次数（零弃 dis 小丑） */
  discardsLeft?: number;
  /** SRS 中曾遗忘过（lapses > 0）的词 id（涅槃 mis 小丑） */
  lapsedWordIds?: ReadonlySet<string>;
  /** 已购买的永久优惠券 */
  vouchers?: VoucherId[];
  /** 已附魔多彩镀层（×1.5 倍率）的小丑列表 */
  polychromeJokers?: JokerId[];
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
  heldInHand = [],
  correlativeMastered = 0,
  rng = Math.random,
  money: currentMoney = 0,
  perfectStreak = 0,
  glassBrokenCount = 0,
  discardsLeft = 1,
  lapsedWordIds,
  vouchers = [],
  polychromeJokers = [],
}: ScoreParams): ScoreResult {
  const steps: ScoreStep[] = [];
  const brokenUids: string[] = [];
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
  const lastScoringUid = scoring.length > 0 ? scoring[scoring.length - 1].card.uid : null;
  for (const p of played) {
    const enh = p.card.enhancement ?? 'none';
    if (!p.correct) {
      if (enh === 'glass') {
        brokenUids.push(p.card.uid);
        push({ kind: 'shatter', source: 'played', uid: p.card.uid, text: '玻璃碎裂！', tone: 'bad' });
      } else {
        push({ kind: 'fizzle', source: 'played', uid: p.card.uid, text: '答错 · 不计分', tone: 'bad' });
      }
      continue;
    }
    let triggers = 1;
    if (!firstScoringSeen && has('re')) triggers += 1;
    if (p.word.theme === 'socia' && has('ks-volontulo')) triggers += 1;
    if (has('ig') && p.word.parts.length >= 3) triggers += 1;
    if (has('bo') && p.card.uid === lastScoringUid) triggers += 2;
    if (p.card.seal === 'red') triggers += 1;
    firstScoringSeen = true;

    for (let t = 0; t < triggers; t++) {
      const again = t > 0 ? 'Denove! ' : '';
      const c = cardChips(p.word);
      chips += c;
      push({ kind: 'card', source: 'played', uid: p.card.uid, text: `${again}+${c}`, tone: 'chips' });

      if (enh === 'glass') {
        mult = round2(mult * 2);
        push({ kind: 'enhancement', source: 'played', uid: p.card.uid, text: '玻璃 ×2', tone: 'xmult' });
      } else if (enh === 'lucky') {
        if (rng() < 0.35) {
          mult += 15;
          push({ kind: 'enhancement', source: 'played', uid: p.card.uid, text: '幸运 +15', tone: 'mult' });
        }
        if (rng() < 0.2) {
          money += 4;
          push({ kind: 'enhancement', source: 'played', uid: p.card.uid, text: '幸运 +$4', tone: 'money' });
        }
      }

      if (p.card.edition === 'foil') {
        chips += 50;
        push({ kind: 'edition', source: 'played', uid: p.card.uid, text: '闪箔 +50', tone: 'chips' });
      } else if (p.card.edition === 'holo') {
        mult += 10;
        push({ kind: 'edition', source: 'played', uid: p.card.uid, text: '全息 +10', tone: 'mult' });
      } else if (p.card.edition === 'polychrome') {
        mult = round2(mult * 1.5);
        push({ kind: 'edition', source: 'played', uid: p.card.uid, text: '多彩 ×1.5', tone: 'xmult' });
      }

      if (p.card.seal === 'gold') {
        money += 3;
        push({ kind: 'seal', source: 'played', uid: p.card.uid, text: '金蜡封 +$3', tone: 'money' });
      }

      for (const j of jokers) {
        if (j === 'ej' && p.word.pos === 'noun') {
          chips += 15;
          push({ kind: 'joker', source: 'joker', jokerId: j, uid: p.card.uid, text: '+15', tone: 'chips' });
        } else if (j === 'mal' && p.word.pos === 'adj') {
          mult += 3;
          push({ kind: 'joker', source: 'joker', jokerId: j, uid: p.card.uid, text: '+3 倍率', tone: 'mult' });
        } else if (j === 'eg' && (p.card.edition === 'holo' || p.card.edition === 'polychrome')) {
          mult = round2(mult * 1.5);
          push({ kind: 'joker', source: 'joker', jokerId: j, uid: p.card.uid, text: '-eg- ×1.5', tone: 'xmult' });
        } else if (j === 'ar' && p.word.pos === 'verb') {
          chips += 20;
          mult += 2;
          push({ kind: 'joker', source: 'joker', jokerId: j, uid: p.card.uid, text: '动词 +20/+2', tone: 'mult' });
        } else if (j === 'em' && p.word.pos === 'adv') {
          mult += 4;
          push({ kind: 'joker', source: 'joker', jokerId: j, uid: p.card.uid, text: '副词 +4 倍率', tone: 'mult' });
        } else if (j === 'ebl' && enh === 'glass') {
          chips += 30;
          push({ kind: 'joker', source: 'joker', jokerId: j, uid: p.card.uid, text: '魔镜 +30', tone: 'chips' });
        } else if (j === 'mis' && lapsedWordIds?.has(p.word.id)) {
          chips += 40;
          mult += 6;
          money += 2;
          push({ kind: 'joker', source: 'joker', jokerId: j, uid: p.card.uid, text: '涅槃 +40/+6 +$2', tone: 'money' });
        }
      }
    }

    if (enh === 'glass' && rng() < 0.25) {
      brokenUids.push(p.card.uid);
      push({ kind: 'shatter', source: 'played', uid: p.card.uid, text: '碎裂！移除', tone: 'bad' });
    }
  }

  // 留在手牌中的钢铁卡：从左到右弹跳触发 ×1.5 倍率（红蜡封可额外重触发）
  if (rank && heldInHand.length > 0) {
    for (const hc of heldInHand) {
      if (hc.enhancement === 'steel') {
        const hasIgx = has('igx');
        const hasRedSeal = hc.seal === 'red';
        const steelTriggers = 1 + (hasIgx ? 1 : 0) + (hasRedSeal ? 1 : 0);
        for (let t = 0; t < steelTriggers; t++) {
          mult = round2(mult * 1.5);
          const isSealRetrigger = hasRedSeal && t === steelTriggers - 1;
          const text =
            t === 0 ? '钢铁 ×1.5' : isSealRetrigger ? '红蜡封·钢铁 ×1.5' : '钢铁共鸣 ×1.5';
          push({ kind: 'held', source: 'hand', uid: hc.uid, text, tone: 'xmult' });
        }
      }
    }
  }

  if (rank) {
    const allCorrect = played.length >= 2 && scoring.length === played.length;
    const allCardsCorrect = played.length > 0 && scoring.length === played.length;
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
      } else if (j === 'tabel-mastro') {
        const bonus = Math.floor(correlativeMastered / 5) * 2;
        if (bonus > 0) {
          mult += bonus;
          tone = 'mult';
          text = `关联词 +${bonus} 倍率`;
        }
      } else if (j === 'ad' && allCardsCorrect) {
        const streak = perfectStreak + 1;
        chips += streak * 6;
        mult += streak * 2;
        tone = 'mult';
        text = `连击×${streak} +${streak * 6}/+${streak * 2}`;
      } else if (j === 'ebl' && glassBrokenCount > 0) {
        const factor = round2(Math.pow(1.35, glassBrokenCount));
        mult = round2(mult * factor);
        tone = 'xmult';
        text = `碎镜 ×${factor}`;
      } else if (j === 'ind') {
        const bonus = Math.floor(Math.max(0, currentMoney) / 4);
        if (bonus > 0) {
          mult += bonus;
          tone = 'mult';
          text = `金库 +${bonus} 倍率`;
        }
      } else if (j === 'an') {
        if (rank.id === 'radika4') {
          mult = round2(mult * 3);
          tone = 'xmult';
          text = '词族 ×3';
        } else if (rank.id === 'familio' || rank.id === 'vortparo') {
          mult = round2(mult * 2);
          tone = 'xmult';
          text = '词族 ×2';
        }
      } else if (j === 'em' && words.some((w) => w.pos === 'adv')) {
        money += 2;
        tone = 'money';
        text = '微风 +$2';
      } else if (j === 'ec') {
        const roots = new Set(words.map((w) => w.root));
        const chipBonus = roots.size * 25;
        chips += chipBonus;
        if (words.length > 0 && words.every((w) => w.root.length >= 5)) {
          mult = round2(mult * 1.5);
          tone = 'xmult';
          text = `炼金 +${chipBonus} ×1.5`;
        } else if (chipBonus > 0) {
          tone = 'chips';
          text = `炼金 +${chipBonus}`;
        }
      } else if (j === 'dis' && discardsLeft <= 0) {
        mult += 12;
        tone = 'mult';
        text = '零弃 +12 倍率';
      } else if (j === 'pra') {
        let totalUp = 0;
        for (const lv of Object.values(handLevels ?? {})) totalUp += Math.max(0, (lv ?? 1) - 1);
        if (totalUp > 0) {
          const cB = totalUp * 12;
          const mB = round2(totalUp * 1.5);
          chips += cB;
          mult = round2(mult + mB);
          tone = 'mult';
          text = `星轨 +${cB}/+${mB}`;
        }
      }
      if (tone) push({ kind: 'joker', source: 'joker', jokerId: j, text, tone });
      if (polychromeJokers.includes(j)) {
        mult = round2(mult * 1.5);
        push({ kind: 'joker', source: 'joker', jokerId: j, text: '多彩小丑 ×1.5', tone: 'xmult' });
      }
    }

    if (vouchers.includes('stela-observatorio')) {
      const count = Math.min(
        3,
        Object.values(handLevels ?? {}).filter((lv) => (lv ?? 1) >= 3).length,
      );
      if (count > 0) {
        const factor = round2(Math.pow(1.15, count));
        mult = round2(mult * factor);
        push({ kind: 'voucher', source: 'voucher', voucherId: 'stela-observatorio', text: `天文台 ×${factor}`, tone: 'xmult' });
      }
    }
  }

  const total = rank ? Math.floor(chips * mult) : 0;
  return { rank, steps, chips, mult, total, money, brokenUids };
}
