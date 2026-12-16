// 桌面平台桥接：Tauri 里走原生命令，浏览器预览时自动降级
import { invoke } from '@tauri-apps/api/core';

const LS_KEY = 'vortludo-save';

export const isTauri = (): boolean => typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window;

export async function loadSaveRaw(): Promise<string> {
  if (isTauri()) {
    try {
      return await invoke<string>('load_save');
    } catch {
      return '';
    }
  }
  return typeof localStorage !== 'undefined' ? (localStorage.getItem(LS_KEY) ?? '') : '';
}

export async function writeSaveRaw(payload: string): Promise<void> {
  if (isTauri()) {
    try {
      await invoke('write_save', { payload });
    } catch (e) {
      console.warn('save failed', e);
    }
    return;
  }
  if (typeof localStorage !== 'undefined') localStorage.setItem(LS_KEY, payload);
}

async function win() {
  const { getCurrentWindow } = await import('@tauri-apps/api/window');
  return getCurrentWindow();
}

export const desktop = {
  async setAlwaysOnTop(on: boolean) {
    if (isTauri()) await (await win()).setAlwaysOnTop(on);
  },
  async toggleFullscreen(): Promise<boolean> {
    if (isTauri()) {
      const w = await win();
      const next = !(await w.isFullscreen());
      await w.setFullscreen(next);
      return next;
    }
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
    return !!document.fullscreenElement;
  },
  async minimize() {
    if (isTauri()) await (await win()).minimize();
  },
  async hide() {
    if (isTauri()) await invoke('hide_window');
  },
  async close() {
    if (isTauri()) await (await win()).close();
  },
  async toggleMaximize() {
    if (isTauri()) await (await win()).toggleMaximize();
  },
  async onTrayToggleTop(cb: () => void): Promise<() => void> {
    if (!isTauri()) return () => {};
    const { listen } = await import('@tauri-apps/api/event');
    const un1 = await listen('tray-toggle-top', cb);
    return un1;
  },
  async onBossKeyFailed(cb: (msg: string) => void): Promise<() => void> {
    if (!isTauri()) return () => {};
    const { listen } = await import('@tauri-apps/api/event');
    return listen<string>('boss-key-failed', (e) => cb(e.payload));
  },
  async onWindowHidden(cb: (hidden: boolean) => void): Promise<() => void> {
    if (!isTauri()) return () => {};
    const { listen } = await import('@tauri-apps/api/event');
    return listen<boolean>('window-hidden', (e) => cb(e.payload));
  },
};
