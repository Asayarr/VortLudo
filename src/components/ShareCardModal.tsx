import { useEffect, useMemo, useRef, useState } from 'react';
import { useGameStore } from '@/engine/runStore';
import { downloadShareCardPng, renderShareCardCanvas } from '@/engine/shareCard';
import { tr } from '@/i18n/strings';
import type { Lang } from '@/types/game';
import { sfx } from '@/audio/sfx';

const SHARE_COPY: Record<
  Lang,
  {
    sub: string;
    close: string;
    downloaded: string;
    copied: string;
    copyFallback: string;
  }
> = {
  zh: {
    sub: '像素战报海报已就绪，可保存 PNG 或直接复制到剪贴板分享给牌友！',
    close: '关闭',
    downloaded: '已下载像素战报卡 PNG！',
    copied: '战报卡已复制到剪贴板！',
    copyFallback: '当前浏览器不支持图片剪贴板，请直接点「下载 PNG 海报」保存！',
  },
  en: {
    sub: 'Your pixel run poster is ready — download as PNG or copy to clipboard!',
    close: 'Close',
    downloaded: 'Pixel run card PNG downloaded!',
    copied: 'Run card copied to clipboard!',
    copyFallback: 'Clipboard image copy is unavailable here — use Download PNG instead!',
  },
  eo: {
    sub: 'Via piksela ludraporto pretas — elŝutu PNG aŭ kopiu al tondujo!',
    close: 'Fermi',
    downloaded: 'Piksela ludraporto PNG elŝutita!',
    copied: 'Ludraporto kopiita al tondujo!',
    copyFallback: 'Bildkopiado ne disponeblas ĉi tie — uzu Elŝuti PNG!',
  },
};

export function ShareCardModal() {
  const modal = useGameStore((s) => s.modal);
  const setModal = useGameStore((s) => s.setModal);
  const lang = useGameStore((s) => s.save.settings.lang);
  const lastRunShare = useGameStore((s) => s.lastRunShare);
  const buildCurrentShareData = useGameStore((s) => s.buildCurrentShareData);
  const showToast = useGameStore((s) => s.showToast);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const data = useMemo(
    () => (modal === 'share_card' ? lastRunShare ?? buildCurrentShareData() : null),
    [modal, lastRunShare, buildCurrentShareData],
  );

  useEffect(() => {
    if (modal !== 'share_card' || !data || !canvasRef.current) return;
    setStatusMsg(null);
    renderShareCardCanvas(canvasRef.current, data);
  }, [modal, data]);

  if (modal !== 'share_card' || !data) return null;

  const copy = SHARE_COPY[lang];

  const handleDownload = () => {
    sfx.coin();
    downloadShareCardPng(data);
    setStatusMsg(copy.downloaded);
    showToast(copy.downloaded);
  };

  const handleCopy = async () => {
    const canvas = canvasRef.current;
    if (
      !canvas ||
      typeof navigator === 'undefined' ||
      !navigator.clipboard ||
      typeof ClipboardItem === 'undefined' ||
      typeof navigator.clipboard.write !== 'function'
    ) {
      setStatusMsg(copy.copyFallback);
      showToast(copy.copyFallback);
      return;
    }

    try {
      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
      if (!blob) {
        setStatusMsg(copy.copyFallback);
        showToast(copy.copyFallback);
        return;
      }
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
      sfx.select();
      setStatusMsg(copy.copied);
      showToast(copy.copied);
    } catch {
      setStatusMsg(copy.copyFallback);
      showToast(copy.copyFallback);
    }
  };

  return (
    <div
      className="modal-backdrop modal-backdrop-enter share-card-backdrop"
      data-testid="share-card-modal"
      onClick={() => setModal('none')}
    >
      <div
        className="px-panel modal-box modal-box-enter wide share-card-modal-box"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="share-card-head">
          <div>
            <div className="share-card-title">▣ {tr(lang, 'shareCard')}</div>
            <div className="share-card-sub">{copy.sub}</div>
          </div>
          <button
            type="button"
            data-testid="share-close"
            className="px-btn sm red"
            onClick={() => setModal('none')}
          >
            {copy.close}
          </button>
        </div>

        <div className="share-card-stage">
          <canvas ref={canvasRef} className="share-card-canvas" width={1600} height={920} />
        </div>

        {statusMsg && <div className="share-card-status">{statusMsg}</div>}

        <div className="share-card-actions">
          <button
            type="button"
            data-testid="share-download-png"
            className="px-btn gold"
            onClick={handleDownload}
          >
            ★ {tr(lang, 'downloadPng')}
          </button>
          <button
            type="button"
            data-testid="share-copy-img"
            className="px-btn blue"
            onClick={() => void handleCopy()}
          >
            ▣ {tr(lang, 'copyImage')}
          </button>
          <button type="button" className="px-btn" onClick={() => setModal('none')}>
            {copy.close}
          </button>
        </div>
      </div>
    </div>
  );
}
