import type { QuizMode, QuizQuestion, WordEntry } from '@/types/game';
import { shuffle, type Rng } from './deck';

/**
 * 生成 4 选 1 题目。干扰项优先选同词性的词，避免靠词尾一眼排除；
 * 选项文本保证不重复。
 */
export function generateQuestion(
  uid: string,
  word: WordEntry,
  pool: WordEntry[],
  mode: QuizMode,
  rng: Rng,
  timeLimitMs = 0,
): QuizQuestion {
  const text = (w: WordEntry) => (mode === 'eo2zh' ? w.zh : w.eo);
  const answer = text(word);
  const used = new Set([answer]);
  const distractors: string[] = [];
  const others = pool.filter((w) => w.id !== word.id);
  const samePos = shuffle(others.filter((w) => w.pos === word.pos), rng);
  const rest = shuffle(others.filter((w) => w.pos !== word.pos), rng);
  for (const w of [...samePos, ...rest]) {
    if (distractors.length >= 3) break;
    const t = text(w);
    if (used.has(t)) continue;
    used.add(t);
    distractors.push(t);
  }
  const options = shuffle([answer, ...distractors], rng);
  return {
    uid,
    wordId: word.id,
    mode,
    prompt: mode === 'eo2zh' ? word.eo : word.zh,
    options,
    correctIndex: options.indexOf(answer),
    timeLimitMs,
  };
}
