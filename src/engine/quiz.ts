import type { QuizMode, QuizQuestion, WordEntry } from '@/types/game';
import { ENDING_OF } from './morphology';
import { shuffle, type Rng } from './deck';

const AFFIX_TEMPLATES: ((root: string, ending: string) => string)[] = [
  (r, e) => `mal${r}${e}`,
  (r, e) => `${r}ej${e}`,
  (r, e) => `${r}il${e}`,
  (r, e) => `${r}ul${e}`,
  (r, e) => `${r}et${e}`,
  (r, e) => `${r}eg${e}`,
  (r, e) => `${r}ist${e}`,
  (r, e) => `${r}ant${e}`,
  (r, e) => `${r}ebl${e}`,
  (r, e) => `${r}ind${e}`,
  (r, e) => `re${r}${e}`,
  (r, e) => `ek${r}${e}`,
];

/**
 * 生成多种题型：
 * - eo2zh / zh2eo：经典四选一（优先同词性干扰项）
 * - affix：构词拼装（针对带词缀的词，给词根与中文释义，从同词根不同词缀形态中秒选）
 * - tf：真假快判（50% 真配对 / 50% 同词性假配对，按 1=Vera / 2=Malvera 秒答）
 */
export function generateQuestion(
  uid: string,
  word: WordEntry,
  pool: WordEntry[],
  mode: QuizMode,
  rng: Rng,
  timeLimitMs = 0,
): QuizQuestion {
  const others = pool.filter((w) => w.id !== word.id);
  const samePos = shuffle(others.filter((w) => w.pos === word.pos), rng);
  const rest = shuffle(others.filter((w) => w.pos !== word.pos), rng);

  // 真假快判模式
  if (mode === 'tf' && others.length > 0) {
    const isTrue = rng() < 0.5;
    const fake = (samePos[0] ?? rest[0]).zh;
    const shownZh = isTrue ? word.zh : fake;
    return {
      uid,
      wordId: word.id,
      mode: 'tf',
      prompt: `${word.eo}  =  ${shownZh}`,
      subPrompt: '判断这个词义配对是真是假（1 = Vera 真 / 2 = Malvera 假）',
      options: ['Vera · 真的', 'Malvera · 假的'],
      correctIndex: isTrue ? 0 : 1,
      timeLimitMs,
    };
  }

  // 构词拼装模式（需要有前缀或后缀；若无词缀则优雅降级到 eo2zh）
  if (mode === 'affix' && word.parts.length >= 3) {
    const used = new Set([word.eo]);
    const distractors: string[] = [];
    // 优先放入词库里真实存在的同词根派生词作为高质量干扰项
    for (const w of shuffle(others.filter((x) => x.root === word.root), rng)) {
      if (distractors.length >= 3) break;
      if (!used.has(w.eo)) {
        used.add(w.eo);
        distractors.push(w.eo);
      }
    }
    // 补足同词根、同词尾的合法词缀形态干扰项
    const end = ENDING_OF[word.pos];
    for (const fn of shuffle(AFFIX_TEMPLATES, rng)) {
      if (distractors.length >= 3) break;
      const cand = fn(word.root, end);
      if (!used.has(cand)) {
        used.add(cand);
        distractors.push(cand);
      }
    }
    const options = shuffle([word.eo, ...distractors], rng);
    return {
      uid,
      wordId: word.id,
      mode: 'affix',
      prompt: `${word.root}-  →  ${word.zh}`,
      subPrompt: '构词拼装：用正确的前后缀拼出该世界语单词（键盘 1-4）',
      options,
      correctIndex: options.indexOf(word.eo),
      timeLimitMs,
    };
  }

  const effectiveMode: 'eo2zh' | 'zh2eo' = mode === 'zh2eo' ? 'zh2eo' : 'eo2zh';
  const text = (w: WordEntry) => (effectiveMode === 'eo2zh' ? w.zh : w.eo);
  const answer = text(word);
  const used = new Set([answer]);
  const distractors: string[] = [];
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
    mode: effectiveMode,
    prompt: effectiveMode === 'eo2zh' ? word.eo : word.zh,
    subPrompt: effectiveMode === 'eo2zh' ? '请选择正确的中文释义（键盘 1-4）' : '请选择对应的世界语单词（键盘 1-4）',
    options,
    correctIndex: options.indexOf(answer),
    timeLimitMs,
  };
}
