import type { Lang, QuizMode, QuizQuestion, WordEntry } from '@/types/game';
import { getWordMeaning } from '@/data/vocabI18n';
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

const QUIZ_COPY: Record<
  Lang,
  {
    tfSub: string;
    tfOptions: [string, string];
    affixSub: string;
    eo2zhSub: string;
    zh2eoSub: string;
  }
> = {
  zh: {
    tfSub: '判断这个词义配对是真是假（1 = Vera 真 / 2 = Malvera 假）',
    tfOptions: ['Vera · 真的', 'Malvera · 假的'],
    affixSub: '构词拼装：用正确的前后缀拼出该世界语单词（键盘 1-4）',
    eo2zhSub: '请选择正确的中文释义（键盘 1-4）',
    zh2eoSub: '请选择对应的世界语单词（键盘 1-4）',
  },
  en: {
    tfSub: 'Is this word-meaning pair true or false? (1 = Vera / 2 = Malvera)',
    tfOptions: ['Vera · True', 'Malvera · False'],
    affixSub: 'Affix Forge: build the Esperanto word with the right affix (keys 1-4)',
    eo2zhSub: 'Choose the matching English meaning (keys 1-4)',
    zh2eoSub: 'Choose the matching Esperanto word (keys 1-4)',
  },
  eo: {
    tfSub: 'Ĉu ĉi tiu difino estas vera aŭ malvera? (1 = Vera / 2 = Malvera)',
    tfOptions: ['Vera', 'Malvera'],
    affixSub: 'Vortfarado: elektu la ĝustan afiksan formon (klavoj 1-4)',
    eo2zhSub: 'Elektu la ĝustan esperantan difinon (klavoj 1-4)',
    zh2eoSub: 'Elektu la respondan esperantan vorton (klavoj 1-4)',
  },
};

/**
 * 生成多种题型（支持 zh / en / eo 三语，严格不含盲听辨词）：
 * - eo2zh / zh2eo：经典四选一（优先同词性干扰项）
 * - affix：构词拼装（针对带词缀的词，给词根与释义，从同词根不同词缀形态中秒选）
 * - tf：真假快判（50% 真配对 / 50% 同词性假配对，按 1=Vera / 2=Malvera 秒答）
 */
export function generateQuestion(
  uid: string,
  word: WordEntry,
  pool: WordEntry[],
  mode: QuizMode,
  rng: Rng,
  timeLimitMs = 0,
  lang: Lang = 'zh',
): QuizQuestion {
  const copy = QUIZ_COPY[lang] ?? QUIZ_COPY.zh;
  const meaningOf = (w: WordEntry) => (lang === 'zh' ? w.zh : getWordMeaning(w, lang));
  const targetMeaning = meaningOf(word);

  const others = pool.filter((w) => w.id !== word.id);
  const samePos = shuffle(others.filter((w) => w.pos === word.pos), rng);
  const rest = shuffle(others.filter((w) => w.pos !== word.pos), rng);

  // 真假快判模式
  if (mode === 'tf' && others.length > 0) {
    const isTrue = rng() < 0.5;
    const candidates = [...samePos, ...rest];
    const diffCandidate = candidates.find((w) => meaningOf(w) !== targetMeaning) ?? candidates[0];
    const shownMeaning = isTrue ? targetMeaning : meaningOf(diffCandidate);
    return {
      uid,
      wordId: word.id,
      mode: 'tf',
      prompt: `${word.eo}  =  ${shownMeaning}`,
      subPrompt: copy.tfSub,
      options: [...copy.tfOptions],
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
      prompt: `${word.root}-  →  ${targetMeaning}`,
      subPrompt: copy.affixSub,
      options,
      correctIndex: options.indexOf(word.eo),
      timeLimitMs,
    };
  }

  const effectiveMode: 'eo2zh' | 'zh2eo' = mode === 'zh2eo' ? 'zh2eo' : 'eo2zh';
  const text = (w: WordEntry) => (effectiveMode === 'eo2zh' ? meaningOf(w) : w.eo);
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
    prompt: effectiveMode === 'eo2zh' ? word.eo : targetMeaning,
    subPrompt: effectiveMode === 'eo2zh' ? copy.eo2zhSub : copy.zh2eoSub,
    options,
    correctIndex: options.indexOf(answer),
    timeLimitMs,
  };
}
