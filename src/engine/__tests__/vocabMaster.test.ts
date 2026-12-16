import { describe, expect, it } from 'vitest';
import { BASE_ICONS, ICONS } from '@/data/icons';
import { EXTRA_ICONS } from '@/data/iconsExtra';
import { BASE_VOCAB, BUILTIN_VOCAB } from '@/data/vocab';
import { MASTER_VOCAB } from '@/data/vocabMaster';
import type { PartOfSpeech, Theme } from '@/types/game';

const ENDING_OF: Record<PartOfSpeech, string> = { noun: 'o', adj: 'a', verb: 'i', adv: 'e' };
const THEMES: Theme[] = ['kerno', 'socia', 'naturo', 'vivo', 'penso', 'afikso'];
const POS: PartOfSpeech[] = ['noun', 'adj', 'verb', 'adv'];

describe('EXTRA_ICONS', () => {
  it('has at least 20 new icons without colliding with BASE_ICONS and merged into ICONS', () => {
    const keys = Object.keys(EXTRA_ICONS);
    expect(keys.length).toBeGreaterThanOrEqual(20);
    for (const k of keys) {
      expect(k in BASE_ICONS, `icon collision: ${k}`).toBe(false);
      expect(k in ICONS, `icon missing in merged ICONS: ${k}`).toBe(true);
    }
  });

  it('every icon is exactly 12x12 using only . # w', () => {
    for (const [k, rows] of Object.entries(EXTRA_ICONS)) {
      expect(rows.length, `${k} rows`).toBe(12);
      for (const r of rows) {
        expect(r.length, `${k} row width: ${r}`).toBe(12);
        expect(r, `${k} charset`).toMatch(/^[.#w]{12}$/);
      }
    }
  });
});

describe('MASTER_VOCAB', () => {
  it('is large enough', () => {
    expect(MASTER_VOCAB.length).toBeGreaterThanOrEqual(270);
    expect(BUILTIN_VOCAB.length).toBeGreaterThanOrEqual(500);
  });

  it('has no duplicate ids and no overlap with BASE_VOCAB', () => {
    const base = new Set(BASE_VOCAB.map((v) => v.id));
    const seen = new Set<string>();
    for (const v of MASTER_VOCAB) {
      expect(seen.has(v.id), `duplicate in master: ${v.id}`).toBe(false);
      expect(base.has(v.id), `overlaps base: ${v.id}`).toBe(false);
      seen.add(v.id);
    }
    expect(new Set(BUILTIN_VOCAB.map((v) => v.id)).size).toBe(BUILTIN_VOCAB.length);
  });

  it('keeps morphology integrity for every word', () => {
    for (const v of MASTER_VOCAB) {
      expect(v.id, v.eo).toBe(v.eo);
      expect(v.parts.join(''), v.eo).toBe(v.eo);
      expect(v.parts, `${v.eo} root`).toContain(v.root);
      expect(v.parts[v.parts.length - 1], `${v.eo} ending`).toBe(ENDING_OF[v.pos]);
      expect(v.parts.every((p) => p.length > 0), `${v.eo} empty part`).toBe(true);
      expect(v.eo.endsWith(ENDING_OF[v.pos]), v.eo).toBe(true);
    }
  });

  it('uses Unicode hats, never x-system', () => {
    for (const v of MASTER_VOCAB) {
      expect(v.eo, v.eo).not.toMatch(/[xqwy]/i);
      expect(v.exEo, v.eo).not.toMatch(/(?:[cgjhsu]x)/i);
      expect(v.eo, v.eo).toMatch(/^[a-zĉĝĥĵŝŭ]+$/);
    }
  });

  it('has non-empty text fields and valid icons and themes', () => {
    for (const v of MASTER_VOCAB) {
      expect(v.zh.trim().length, `${v.eo} zh`).toBeGreaterThan(0);
      expect(v.exEo.trim().length, `${v.eo} exEo`).toBeGreaterThan(0);
      expect(v.exZh.trim().length, `${v.eo} exZh`).toBeGreaterThan(0);
      expect(ICONS[v.icon], `${v.eo} icon ${v.icon}`).toBeDefined();
      expect(THEMES, v.eo).toContain(v.theme);
      expect(POS, v.eo).toContain(v.pos);
    }
  });

  it('covers all 6 themes and all 4 parts of speech', () => {
    for (const t of THEMES) {
      expect(MASTER_VOCAB.filter((v) => v.theme === t).length, t).toBeGreaterThanOrEqual(20);
    }
    for (const p of POS) {
      expect(MASTER_VOCAB.filter((v) => v.pos === p).length, p).toBeGreaterThanOrEqual(20);
    }
  });

  it('builds many same-root families in merged vocab', () => {
    const byRoot = new Map<string, number>();
    for (const v of BUILTIN_VOCAB) byRoot.set(v.root, (byRoot.get(v.root) ?? 0) + 1);
    const families3 = [...byRoot.values()].filter((n) => n >= 3).length;
    expect(families3).toBeGreaterThanOrEqual(40);
  });
});
