import { desktop, isTauri } from '@/platform/desktop';
import { useGameStore } from '@/engine/runStore';
import { sfx } from '@/audio/sfx';

export function TopBar() {
  const alwaysOnTop = useGameStore((s) => s.alwaysOnTop);
  const setAlwaysOnTop = useGameStore((s) => s.setAlwaysOnTop);
  const showToast = useGameStore((s) => s.showToast);
  const setModal = useGameStore((s) => s.setModal);
  const bgmMuted = useGameStore((s) => s.save.settings.bgmMuted);
  const updateSettings = useGameStore((s) => s.updateSettings);

  const onToggleTop = async () => {
    const next = !alwaysOnTop;
    await desktop.setAlwaysOnTop(next);
    setAlwaysOnTop(next);
    sfx.click();
    showToast(next ? '已开启窗口置顶 (F8)' : '已取消窗口置顶');
  };

  const onToggleFull = async () => {
    sfx.click();
    await desktop.toggleFullscreen();
  };

  const onHide = async () => {
    if (isTauri()) {
      await desktop.hide();
    } else {
      showToast('桌面端按 Ctrl+Alt+H 或 F9 可一键隐藏到系统托盘');
    }
  };

  return (
    <header className="topbar">
      <div className="topbar-drag" data-tauri-drag-region>
        <span className="topbar-brand">★ VORTLUDO</span>
        <span className="topbar-hint">世界语词游 · Ctrl+Alt+H 老板键 · F8 置顶 · F11 全屏</span>
      </div>
      <div className="topbar-actions">
        <button
          className={`top-btn ${!bgmMuted ? 'active' : ''}`}
          onClick={() => {
            const next = !bgmMuted;
            updateSettings({ bgmMuted: next });
            sfx.click();
            showToast(next ? '已静音背景音乐' : '已开启 Lo-fi 牌桌配乐');
          }}
          title="快速开关背景音乐"
        >
          {bgmMuted ? '音乐:关' : '音乐:开'}
        </button>
        <button className={`top-btn ${alwaysOnTop ? 'active' : ''}`} onClick={onToggleTop} title="切换窗口置顶 (F8)">
          {alwaysOnTop ? '已置顶' : '置顶'}
        </button>
        <button className="top-btn" onClick={onToggleFull} title="全屏/小窗 (F11)">
          全屏
        </button>
        <button className="top-btn" onClick={() => setModal('settings')} title="设置">
          设置
        </button>
        <button className="top-btn" onClick={onHide} title="隐藏到托盘 (F9)">
          藏
        </button>
        {isTauri() && (
          <>
            <button className="top-btn" onClick={() => void desktop.minimize()} title="最小化">
              _
            </button>
            <button className="top-btn danger" onClick={() => void desktop.close()} title="关闭">
              ×
            </button>
          </>
        )}
      </div>
    </header>
  );
}
