import { useEffect } from 'react';
import { useGameStore, type Phase } from './engine/runStore';
import { desktop } from './platform/desktop';
import type { Palette } from './components/Backdrop';

export function BackdropPalette(phase: Phase, blindKind: 'small' | 'big' | 'boss'): Palette {
  if (phase === 'title') return 'title';
  if (phase === 'shop') return 'shop';
  if (blindKind === 'boss') return 'boss';
  return 'play';
}

export function useGameEffects() {
  const init = useGameStore((s) => s.init);
  const showToast = useGameStore((s) => s.showToast);
  const setAlwaysOnTop = useGameStore((s) => s.setAlwaysOnTop);

  useEffect(() => {
    void init();
  }, [init]);

  // 托盘事件与老板键失败提示
  useEffect(() => {
    let un1 = () => {};
    let un2 = () => {};
    void desktop
      .onTrayToggleTop(async () => {
        const next = !useGameStore.getState().alwaysOnTop;
        await desktop.setAlwaysOnTop(next);
        setAlwaysOnTop(next);
        showToast(next ? '已开启窗口置顶' : '已取消窗口置顶');
      })
      .then((fn) => {
        un1 = fn;
      });
    void desktop
      .onBossKeyFailed(() => {
        showToast('Ctrl+Alt+H 被其他软件占用，可用 F9 或托盘图标隐藏窗口');
      })
      .then((fn) => {
        un2 = fn;
      });
    return () => {
      un1();
      un2();
    };
  }, [setAlwaysOnTop, showToast]);

  // 全局键盘操作
  useEffect(() => {
    const onKey = async (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const s = useGameStore.getState();

      if (e.key === 'F8') {
        e.preventDefault();
        const next = !s.alwaysOnTop;
        await desktop.setAlwaysOnTop(next);
        s.setAlwaysOnTop(next);
        s.showToast(next ? '已开启窗口置顶 (F8)' : '已取消窗口置顶');
        return;
      }
      if (e.key === 'F9') {
        e.preventDefault();
        await desktop.hide();
        return;
      }
      if (e.key === 'F11') {
        e.preventDefault();
        await desktop.toggleFullscreen();
        return;
      }
      if (e.key === 'Escape') {
        if (s.modal !== 'none') s.setModal('none');
        else if (s.selected.length > 0) s.clearSelection();
        return;
      }
      if (s.phase === 'quiz' || s.modal !== 'none') return;

      if (e.key === 'v' || e.key === 'V') {
        s.setModal('vortaro');
        return;
      }
      if (e.key === 'h' || e.key === 'H') {
        s.setModal('help');
        return;
      }
      if (s.phase !== 'play') return;

      if (e.key >= '1' && e.key <= '7') {
        const card = s.hand[Number(e.key) - 1];
        if (card) s.toggleSelect(card.uid);
      } else if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        s.startPlay();
      } else if (e.key === 'd' || e.key === 'D') {
        s.discardSelected();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
}
