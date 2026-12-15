import { describe, expect, it } from 'vitest';
import { affixesOf, labelParts, normalizeEsperanto, toEsperantoChars } from '../morphology';
import { VOCAB, VOCAB_BY_ID } from '@/data/vocab';
import { ICONS } from '@/data/icons';
import { ENDING_OF } from '../morphology';

describe('x-法转写', () => {
  it('转写小写、首字母大写与全大写', () => {
    expect(toEsperantoChars('Cxu vi parolas? gxis! UX')).toBe('Ĉu vi parolas? ĝis! Ŭ');
    expect(toEsperantoChars('CXAMBRO hxoro jxurnalo sxipo auxto')).toBe('ĈAMBRO ĥoro ĵurnalo ŝipo aŭto');
  });
  it('不误伤普通 x 与已有带帽字母', () => {
    expect(toEsperantoChars('taxi ekzemplo ĉiam ŝi xx')).toBe('taxi ekzemplo ĉiam ŝi xx');
  });
  it('归一化会去空白并转小写', () => {
    expect(normalizeEsperanto('  Ĉu  ')).toBe('ĉu');
    expect(normalizeEsperanto('GXIS')).toBe('ĝis');
  });
});

describe('构词拆分', () => {
  it('malsanulejo 标注前缀、词根、后缀、词尾', () => {
    const w = VOCAB_BY_ID['malsanulejo'];
    expect(labelParts(w.parts, w.root).map((p) => p.role)).toEqual(['prefix', 'root', 'suffix', 'suffix', 'ending']);
    expect(affixesOf(w.parts, w.root)).toEqual(['mal', 'ul', 'ej']);
  });
});

describe('词库完整性', () => {
  it('至少 240 个词且 id 唯一', () => {
    expect(VOCAB.length).toBeGreaterThanOrEqual(240);
    expect(new Set(VOCAB.map((v) => v.id)).size).toBe(VOCAB.length);
  });
  it.each(VOCAB.map((v) => [v.eo, v] as const))('%s 拼写、词根、词尾、图标一致', (_, v) => {
    expect(v.parts.join('')).toBe(v.eo);
    expect(v.parts).toContain(v.root);
    expect(v.parts[v.parts.length - 1]).toBe(ENDING_OF[v.pos]);
    expect(ICONS[v.icon], `icon ${v.icon}`).toBeDefined();
    expect(v.exEo.length).toBeGreaterThan(0);
  });
  it('所有图标都是 12x12', () => {
    for (const [name, rows] of Object.entries(ICONS)) {
      expect(rows.length, name).toBe(12);
      for (const r of rows) expect(r.length, `${name}: ${r}`).toBe(12);
    }
  });
});
