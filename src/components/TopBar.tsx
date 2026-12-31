import { desktop, isTauri } from '@/platform/desktop';
import { useGameStore } from '@/engine/runStore';
import { fontModeShort, fontModeToast, nextFontMode, nextLang, tr } from '@/i18n/strings';
import type { Lang } from '@/types/game';
import { sfx } from '@/audio/sfx';

const LANG_LABEL: Record<Lang, string> = {
  zh: '中文',
  en: 'EN',
  eo: 'EO',
};

const LANG_TOAST: Record<Lang, string> = {
  zh: '界面与词库语言已切换为简体中文',
  en: 'Language switched to English (EN)',
  eo: 'Lingvo ŝanĝita al Esperanto (EO)!',
};

export function TopBar() {
  const alwaysOnTop = useGameStore((s) => s.alwaysOnTop);
  const setAlwaysOnTop = useGameStore((s) => s.setAlwaysOnTop);
  const showToast = useGameStore((s) => s.showToast);
  const setModal = useGameStore((s) => s.setModal);
  const bgmMuted = useGameStore((s) => s.save.settings.bgmMuted);
  const lang = useGameStore((s) => s.save.settings.lang);
  const fontMode = useGameStore((s) => s.save.settings.fontMode);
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

  const desktopMode = isTauri();

  return (
    <header className="topbar">
      <div className="topbar-drag" data-tauri-drag-region>
        <span className="topbar-brand">★ VORTLUDO</span>
        <span className="topbar-hint">{tr(lang, desktopMode ? 'topbarHint' : 'topbarHintWeb')}</span>
      </div>
      <div className="topbar-actions">
        <button
          className="top-btn"
          data-testid="lang-toggle"
          onClick={() => {
            const next = nextLang(lang);
            updateSettings({ lang: next });
            sfx.click();
            showToast(LANG_TOAST[next]);
          }}
          title="切换语言：中文 → EN → EO"
        >
          ⇄ {LANG_LABEL[lang]}
        </button>
        <button
          className="top-btn top-btn-font"
          data-testid="font-toggle"
          onClick={() => {
            const next = nextFontMode(fontMode);
            updateSettings({ fontMode: next });
            sfx.click();
            showToast(fontModeToast(lang, next));
          }}
          title={tr(lang, 'fontToggleTitle')}
        >
          Aa {fontModeShort(lang, fontMode)}
        </button>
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
          {bgmMuted ? tr(lang, 'musicOff') : tr(lang, 'musicOn')}
        </button>
        {desktopMode && (
          <button className={`top-btn ${alwaysOnTop ? 'active' : ''}`} onClick={onToggleTop} title="切换窗口置顶 (F8)">
            {alwaysOnTop ? tr(lang, 'pinOn') : tr(lang, 'pinOff')}
          </button>
        )}
        <button className="top-btn" onClick={onToggleFull} title="全屏/小窗 (F11)">
          {tr(lang, 'fullscreen')}
        </button>
        <button className="top-btn" onClick={() => setModal('settings')} title="设置">
          {tr(lang, 'settingsBtn')}
        </button>
        {desktopMode ? (
          <>
            <button className="top-btn" onClick={onHide} title="隐藏到托盘 (F9)">
              {tr(lang, 'hide')}
            </button>
            <button className="top-btn" onClick={() => void desktop.minimize()} title="最小化">
              _
            </button>
            <button className="top-btn danger" onClick={() => void desktop.close()} title="关闭">
              ×
            </button>
          </>
        ) : (
          <a
            className="top-btn top-btn-desktop-dl"
            href="https://github.com/Asayarr/VortLudo/releases/latest"
            target="_blank"
            rel="noreferrer"
            style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center' }}
            title="下载 4MB 纯离线 Windows 桌面端（带 F9 老板键与置顶）"
          >
            {tr(lang, 'desktopDl')}
          </a>
        )}
      </div>
    </header>
  );
}
