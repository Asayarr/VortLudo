import type { PartOfSpeech } from '@/types/game';

const X_MAP: Record<string, string> = {
  c: 'ĉ', g: 'ĝ', h: 'ĥ', j: 'ĵ', s: 'ŝ', u: 'ŭ',
  C: 'Ĉ', G: 'Ĝ', H: 'Ĥ', J: 'Ĵ', S: 'Ŝ', U: 'Ŭ',
};

/** x-法转写：cx → ĉ，Ux / UX → Ŭ。只处理 c g h j s u 后紧跟的 x/X。 */
export function toEsperantoChars(input: string): string {
  return input.replace(/([cghjsuCGHJSU])[xX]/g, (_, ch: string) => X_MAP[ch]);
}

/** 归一化：x-法转写 + 去首尾空白 + 小写 */
export function normalizeEsperanto(input: string): string {
  return toEsperantoChars(input.trim()).toLowerCase();
}

export interface SuitMeta {
  pos: PartOfSpeech;
  symbol: string;
  ending: string;
  zh: string;
  color: string;
}

export const SUITS: Record<PartOfSpeech, SuitMeta> = {
  noun: { pos: 'noun', symbol: '♠', ending: '-o', zh: '名词', color: '#3b6fd8' },
  adj: { pos: 'adj', symbol: '♥', ending: '-a', zh: '形容词', color: '#e0413a' },
  verb: { pos: 'verb', symbol: '♣', ending: '-i', zh: '动词', color: '#2f9a5d' },
  adv: { pos: 'adv', symbol: '♦', ending: '-e', zh: '副词', color: '#e08a1e' },
};

export const POS_ORDER: PartOfSpeech[] = ['noun', 'adj', 'verb', 'adv'];

export const ENDING_OF: Record<PartOfSpeech, string> = { noun: 'o', adj: 'a', verb: 'i', adv: 'e' };

export type PartRole = 'prefix' | 'root' | 'suffix' | 'ending';

/** 给构词拆分标注角色，方便卡面分色显示 */
export function labelParts(parts: string[], root: string): { text: string; role: PartRole }[] {
  const rootIdx = parts.indexOf(root);
  return parts.map((text, i) => ({
    text,
    role: i === parts.length - 1 ? 'ending' : i === rootIdx ? 'root' : i < rootIdx ? 'prefix' : 'suffix',
  }));
}

/** 词缀（不含词根和词尾） */
export function affixesOf(parts: string[], root: string): string[] {
  return labelParts(parts, root)
    .filter((p) => p.role === 'prefix' || p.role === 'suffix')
    .map((p) => p.text);
}
