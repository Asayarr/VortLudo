import type { Lang, WordEntry } from '@/types/game';
import { VOCAB_I18N_PART1, type VocabI18nEntry } from './vocabI18nPart1';
import { VOCAB_I18N_PART2 } from './vocabI18nPart2';

export type { VocabI18nEntry };

export const VOCAB_I18N: Record<string, VocabI18nEntry> = {
  ...VOCAB_I18N_PART1,
  ...VOCAB_I18N_PART2,
};

export function getWordEn(word: WordEntry): string {
  return word.en || VOCAB_I18N[word.id]?.en || word.zh;
}

export function getWordEoDef(word: WordEntry): string {
  return word.eoDef || VOCAB_I18N[word.id]?.eoDef || word.zh;
}

export function getWordMeaning(word: WordEntry, lang: Lang): string {
  if (lang === 'en') return getWordEn(word);
  if (lang === 'eo') return getWordEoDef(word);
  return word.zh;
}
