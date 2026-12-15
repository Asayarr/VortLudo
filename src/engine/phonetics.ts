// 世界语 100% 规则音节切分、倒数第二音节重音与 IPA 国际音标转换

const VOWELS = new Set(['a', 'e', 'i', 'o', 'u']);

const IPA_MAP: Record<string, string> = {
  a: 'a', b: 'b', c: 't͡s', ĉ: 't͡ʃ', d: 'd', e: 'e', f: 'f', g: 'g', ĝ: 'd͡ʒ',
  h: 'h', ĥ: 'x', i: 'i', j: 'j', ĵ: 'ʒ', k: 'k', l: 'l', m: 'm', n: 'n',
  o: 'o', p: 'p', r: 'r', s: 's', ŝ: 'ʃ', t: 't', u: 'u', ŭ: 'w', v: 'v', z: 'z',
};

/** 切分单个世界语词的音节（正确保留 aŭ/eŭ 双元音，不把 ŭ 拆成独立音节） */
export function splitSyllables(word: string): string[] {
  const clean = word.trim().toLowerCase().replace(/[^a-zĉĝĥĵŝŭ]/g, '');
  if (!clean) return [];
  const chars = [...clean];

  // 找出每个音节的元音核起止下标（aŭ / eŭ 作为一个整体核）
  const nuclei: { start: number; end: number }[] = [];
  for (let i = 0; i < chars.length; i++) {
    if (VOWELS.has(chars[i])) {
      const hasGlide = i + 1 < chars.length && chars[i + 1] === 'ŭ';
      nuclei.push({ start: i, end: hasGlide ? i + 1 : i });
      if (hasGlide) i++;
    }
  }
  if (nuclei.length <= 1) return [clean];

  const out: string[] = [];
  let cursor = 0;
  for (let n = 0; n < nuclei.length - 1; n++) {
    const gapStart = nuclei[n].end + 1;
    const gapEnd = nuclei[n + 1].start;
    const consCount = gapEnd - gapStart;
    // 单个辅音归后一音节；多个辅音把第一个辅音留给前一音节，其余归后一音节
    const cut = consCount <= 1 ? gapStart : gapStart + 1;
    out.push(chars.slice(cursor, cut).join(''));
    cursor = cut;
  }
  out.push(chars.slice(cursor).join(''));
  return out;
}

export interface PhoneticInfo {
  syllables: string[];
  stressIndex: number;
  /** 如 mal-sa-nu-LE-jo */
  display: string;
  /** 如 /mal.sa.nuˈle.jo/ */
  ipa: string;
}

export function analyzePhonetics(word: string): PhoneticInfo {
  const syllables = splitSyllables(word);
  if (syllables.length === 0) {
    return { syllables: [], stressIndex: 0, display: '', ipa: '' };
  }
  const stressIndex = Math.max(0, syllables.length - 2);
  const display = syllables
    .map((s, i) => (i === stressIndex && syllables.length > 1 ? s.toUpperCase() : s))
    .join('-');

  const ipaParts = syllables.map((syl) => [...syl].map((ch) => IPA_MAP[ch] ?? ch).join(''));
  let ipa = '';
  for (let i = 0; i < ipaParts.length; i++) {
    if (i === stressIndex && ipaParts.length > 1) ipa += 'ˈ';
    else if (i > 0) ipa += '.';
    ipa += ipaParts[i];
  }
  return { syllables, stressIndex, display, ipa: `/${ipa}/` };
}
