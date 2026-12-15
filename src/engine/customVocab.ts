import type { PartOfSpeech, Theme, WordEntry } from '@/types/game';
import { ENDING_OF, normalizeEsperanto } from './morphology';
import { ICONS } from '@/data/icons';

const VALID_POS = new Set<PartOfSpeech>(['noun', 'adj', 'verb', 'adv']);
const VALID_THEME = new Set<Theme>(['kerno', 'socia', 'naturo', 'vivo', 'penso', 'afikso']);

export interface ImportResult {
  added: WordEntry[];
  skipped: number;
  error?: string;
}

/**
 * 解析用户导入的 JSON 词表：
 * 支持简写格式：[{ "eo": "kato", "zh": "猫", "exEo": "...", "exZh": "..." }]
 * 自动识别 -o/-a/-i/-e 词性、自动转写 x-法（如 cx -> ĉ）、过滤非法或重复词条。
 */
export function parseCustomVocabJson(raw: string, existingIds: Set<string>): ImportResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { added: [], skipped: 0, error: 'JSON 格式有误，请检查括号与引号' };
  }
  if (!Array.isArray(parsed)) {
    return { added: [], skipped: 0, error: '顶层必须是 JSON 数组 [...]' };
  }

  const added: WordEntry[] = [];
  const seen = new Set(existingIds);
  let skipped = 0;

  for (const item of parsed) {
    if (!item || typeof item !== 'object') {
      skipped++;
      continue;
    }
    const obj = item as Record<string, unknown>;
    if (typeof obj.eo !== 'string' || typeof obj.zh !== 'string') {
      skipped++;
      continue;
    }
    const eo = normalizeEsperanto(obj.eo);
    const zh = obj.zh.trim();
    if (eo.length < 2 || !zh || seen.has(eo)) {
      skipped++;
      continue;
    }
    const last = eo[eo.length - 1];
    let pos: PartOfSpeech | null =
      typeof obj.pos === 'string' && VALID_POS.has(obj.pos as PartOfSpeech) ? (obj.pos as PartOfSpeech) : null;
    if (!pos) {
      if (last === 'o') pos = 'noun';
      else if (last === 'a') pos = 'adj';
      else if (last === 'i') pos = 'verb';
      else if (last === 'e') pos = 'adv';
    }
    if (!pos || last !== ENDING_OF[pos]) {
      skipped++;
      continue;
    }

    const stem = eo.slice(0, -1);
    const parts =
      Array.isArray(obj.parts) &&
      obj.parts.every((p) => typeof p === 'string') &&
      (obj.parts as string[]).join('') === eo
        ? (obj.parts as string[])
        : [stem, last];
    const root = typeof obj.root === 'string' && parts.includes(obj.root) ? obj.root : stem;
    const theme: Theme =
      typeof obj.theme === 'string' && VALID_THEME.has(obj.theme as Theme) ? (obj.theme as Theme) : 'kerno';
    const icon = typeof obj.icon === 'string' && ICONS[obj.icon] ? obj.icon : 'star';
    const exEo = typeof obj.exEo === 'string' && obj.exEo.trim() ? obj.exEo.trim() : `${eo} estas utila vorto.`;
    const exZh = typeof obj.exZh === 'string' && obj.exZh.trim() ? obj.exZh.trim() : `${zh}是个有用的词。`;

    seen.add(eo);
    added.push({ id: eo, eo, parts, root, pos, zh, exEo, exZh, icon, theme, custom: true });
  }

  return { added, skipped };
}
