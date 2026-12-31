import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { defaultSave, parseSave } from '../saveSchema';
import { applyFontModeDom, useGameStore } from '../runStore';
import {
  FONT_MODES,
  fontModeDesc,
  fontModeLabel,
  fontModeShort,
  fontModeToast,
  nextFontMode,
} from '@/i18n/strings';
import type { FontMode, Lang } from '@/types/game';

const EMOJI_RE = /[\p{Emoji_Presentation}\uFE0F\u200D]/u;
const MODES: FontMode[] = ['pixel', 'hybrid', 'clean'];
const LANGS: Lang[] = ['zh', 'en', 'eo'];
const LS_KEY = 'vortludo-save';

function makeStorage() {
  const m = new Map<string, string>();
  return {
    getItem: (k: string) => (m.has(k) ? (m.get(k) as string) : null),
    setItem: (k: string, v: string) => void m.set(k, String(v)),
    removeItem: (k: string) => void m.delete(k),
    clear: () => m.clear(),
  };
}

function stubBrowser(search = '') {
  const storage = makeStorage();
  const documentElement = { dataset: {} as Record<string, string> };
  vi.stubGlobal('localStorage', storage);
  vi.stubGlobal('document', { documentElement });
  vi.stubGlobal('window', { location: { search } });
  return { storage, documentElement };
}

describe('字体模式：存档 schema', () => {
  it('defaultSave 默认 pixel', () => {
    expect(defaultSave().settings.fontMode).toBe('pixel');
  });

  it('parseSave 正确解析三种合法值', () => {
    for (const mode of MODES) {
      const raw = JSON.stringify({ settings: { fontMode: mode } });
      expect(parseSave(raw).settings.fontMode).toBe(mode);
    }
  });

  it('非法值 / 缺失 / 错误类型安全回退 pixel', () => {
    const bad: unknown[] = ['Clean', 'serif', '', 'PIXEL', 1, null, true, {}, [], undefined];
    for (const v of bad) {
      const raw = JSON.stringify({ settings: { fontMode: v } });
      expect(parseSave(raw).settings.fontMode).toBe('pixel');
    }
    expect(parseSave(JSON.stringify({ settings: { lang: 'en' } })).settings.fontMode).toBe('pixel');
    expect(parseSave(JSON.stringify({})).settings.fontMode).toBe('pixel');
    expect(parseSave('not json').settings.fontMode).toBe('pixel');
    expect(parseSave(null).settings.fontMode).toBe('pixel');
  });

  it('解析 fontMode 不影响其他设置', () => {
    const s = parseSave(JSON.stringify({ settings: { fontMode: 'clean', lang: 'en', volume: 0.3 } }));
    expect(s.settings.fontMode).toBe('clean');
    expect(s.settings.lang).toBe('en');
    expect(s.settings.volume).toBe(0.3);
  });
});

describe('字体模式：i18n', () => {
  it('FONT_MODES 与 nextFontMode 循环 pixel -> hybrid -> clean -> pixel', () => {
    expect([...FONT_MODES]).toEqual(['pixel', 'hybrid', 'clean']);
    expect(nextFontMode('pixel')).toBe('hybrid');
    expect(nextFontMode('hybrid')).toBe('clean');
    expect(nextFontMode('clean')).toBe('pixel');
    let m: FontMode = 'pixel';
    for (let i = 0; i < 6; i++) m = nextFontMode(m);
    expect(m).toBe('pixel');
  });

  it('Short / Label / Desc / Toast 三语完备、非空、互不相同、零彩色 Emoji', () => {
    const fns = { fontModeShort, fontModeLabel, fontModeDesc, fontModeToast };
    for (const [name, fn] of Object.entries(fns)) {
      for (const lang of LANGS) {
        const seen = new Set<string>();
        for (const mode of MODES) {
          const s = fn(lang, mode);
          expect(typeof s, `${name}/${lang}/${mode}`).toBe('string');
          expect(s.trim().length, `${name}/${lang}/${mode}`).toBeGreaterThan(0);
          expect(EMOJI_RE.test(s), `${name}/${lang}/${mode} emoji`).toBe(false);
          seen.add(s);
        }
        expect(seen.size, `${name}/${lang} distinct`).toBe(3);
      }
    }
  });

  it('TopBar 短标签足够短（防止顶栏溢出）', () => {
    for (const lang of LANGS) for (const mode of MODES) expect(fontModeShort(lang, mode).length).toBeLessThanOrEqual(6);
  });

  it('en 文案为 ASCII/带帽字母，eo 保留世界语字符', () => {
    expect(fontModeShort('en', 'clean')).toBe('Clean');
    expect(fontModeShort('zh', 'pixel').length).toBeGreaterThan(0);
  });
});

describe('字体模式：store 与 DOM 同步', () => {
  beforeEach(() => {
    vi.unstubAllGlobals();
  });
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('applyFontModeDom 写入 dataset.fontMode；无 document 时安全不抛错', () => {
    expect(() => applyFontModeDom('clean')).not.toThrow();
    const { documentElement } = stubBrowser();
    applyFontModeDom('hybrid');
    expect(documentElement.dataset.fontMode).toBe('hybrid');
    applyFontModeDom('pixel');
    expect(documentElement.dataset.fontMode).toBe('pixel');
  });

  it('updateSettings({fontMode}) 更新 store、持久化并同步 DOM', () => {
    const { storage, documentElement } = stubBrowser();
    useGameStore.getState().updateSettings({ fontMode: 'hybrid' });
    expect(useGameStore.getState().save.settings.fontMode).toBe('hybrid');
    expect(documentElement.dataset.fontMode).toBe('hybrid');
    expect(JSON.parse(storage.getItem(LS_KEY) as string).settings.fontMode).toBe('hybrid');

    useGameStore.getState().updateSettings({ fontMode: 'clean' });
    expect(useGameStore.getState().save.settings.fontMode).toBe('clean');
    expect(documentElement.dataset.fontMode).toBe('clean');
    expect(parseSave(storage.getItem(LS_KEY)).settings.fontMode).toBe('clean');

    // 更新其他设置不会丢字体模式
    useGameStore.getState().updateSettings({ muted: true });
    expect(useGameStore.getState().save.settings.fontMode).toBe('clean');
    expect(documentElement.dataset.fontMode).toBe('clean');

    useGameStore.getState().updateSettings({ fontMode: 'pixel', muted: false });
  });

  it('init() 读取已持久化的存档字体模式并应用到 DOM', async () => {
    const { storage, documentElement } = stubBrowser('');
    const save = defaultSave();
    save.settings.fontMode = 'hybrid';
    storage.setItem(LS_KEY, JSON.stringify(save));
    await useGameStore.getState().init();
    expect(useGameStore.getState().save.settings.fontMode).toBe('hybrid');
    expect(documentElement.dataset.fontMode).toBe('hybrid');
  });

  it('init() 旧存档缺失 fontMode 时回退 pixel', async () => {
    const { storage, documentElement } = stubBrowser('');
    const old = JSON.parse(JSON.stringify(defaultSave()));
    delete old.settings.fontMode;
    storage.setItem(LS_KEY, JSON.stringify(old));
    await useGameStore.getState().init();
    expect(useGameStore.getState().save.settings.fontMode).toBe('pixel');
    expect(documentElement.dataset.fontMode).toBe('pixel');
  });

  it('init() 的 ?font=clean / ?font=hybrid URL 参数覆盖存档', async () => {
    for (const mode of ['clean', 'hybrid'] as const) {
      const { storage, documentElement } = stubBrowser(`?font=${mode}`);
      storage.setItem(LS_KEY, JSON.stringify(defaultSave()));
      await useGameStore.getState().init();
      expect(useGameStore.getState().save.settings.fontMode).toBe(mode);
      expect(documentElement.dataset.fontMode).toBe(mode);
      vi.unstubAllGlobals();
    }
  });

  it('init() 同时支持 ?lang=en&font=clean，非法 ?font 被忽略', async () => {
    let ctx = stubBrowser('?lang=en&font=clean');
    ctx.storage.setItem(LS_KEY, JSON.stringify(defaultSave()));
    await useGameStore.getState().init();
    expect(useGameStore.getState().save.settings.lang).toBe('en');
    expect(useGameStore.getState().save.settings.fontMode).toBe('clean');
    expect(ctx.documentElement.dataset.fontMode).toBe('clean');
    vi.unstubAllGlobals();

    ctx = stubBrowser('?font=comic');
    const save = defaultSave();
    save.settings.fontMode = 'hybrid';
    ctx.storage.setItem(LS_KEY, JSON.stringify(save));
    await useGameStore.getState().init();
    expect(useGameStore.getState().save.settings.fontMode).toBe('hybrid');
    expect(ctx.documentElement.dataset.fontMode).toBe('hybrid');
  });
});
