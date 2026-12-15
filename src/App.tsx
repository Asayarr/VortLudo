import { useEffect } from 'react';
import { BackdropPalette, useGameEffects } from './hooks';
import { CrtOverlay, SwirlBackground } from './components/Backdrop';
import { TopBar } from './components/TopBar';
import { TitleScreen } from './components/TitleScreen';
import { SidebarHud } from './components/SidebarHud';
import { JokerBar } from './components/JokerBar';
import { WordCard } from './components/WordCard';
import { QuizModal } from './components/QuizModal';
import { ShopView } from './components/ShopView';
import { BlindSelectView } from './components/BlindSelectView';
import { VortaroModal } from './components/VortaroModal';
import { HelpModal, RoundOverlays, SettingsModal } from './components/Modals';
import { useGameStore } from './engine/runStore';
import { tr } from './i18n/strings';

export function App() {
  useGameEffects();
  const phase = useGameStore((s) => s.phase);
  const blind = useGameStore((s) => s.blind);
  const settings = useGameStore((s) => s.save.settings);
  const hand = useGameStore((s) => s.hand);
  const selected = useGameStore((s) => s.selected);
  const handsLeft = useGameStore((s) => s.handsLeft);
  const discardsLeft = useGameStore((s) => s.discardsLeft);
  const playback = useGameStore((s) => s.playback);
  const sortMode = useGameStore((s) => s.sortMode);
  const toast = useGameStore((s) => s.toast);

  const toggleSelect = useGameStore((s) => s.toggleSelect);
  const clearSelection = useGameStore((s) => s.clearSelection);
  const startPlay = useGameStore((s) => s.startPlay);
  const discardSelected = useGameStore((s) => s.discardSelected);
  const toggleSort = useGameStore((s) => s.toggleSort);

  const palette = BackdropPalette(phase, blind.kind);

  // 逐拍结算动画定时器
  const tickScoringStep = useGameStore((s) => s.tickScoringStep);
  const finishScoring = useGameStore((s) => s.finishScoring);
  useEffect(() => {
    if (phase !== 'scoring' || !playback) return;
    const ms = playback.done ? 900 : playback.stepIndex < 0 ? 320 : 420;
    const t = setTimeout(() => {
      if (playback.done) finishScoring();
      else tickScoringStep();
    }, ms);
    return () => clearTimeout(t);
  }, [phase, playback, tickScoringStep, finishScoring]);

  return (
    <>
      <SwirlBackground palette={palette} lowPower={settings.lowPower} />
      <CrtOverlay enabled={settings.crt} />

      <div className="app-shell">
        <TopBar />

        {phase === 'title' ? (
          <TitleScreen />
        ) : (
          <div className="table-layout">
            <SidebarHud />

            <main className="stage">
              <JokerBar />

              {phase === 'shop' ? (
                <ShopView />
              ) : phase === 'blind_select' ? (
                <BlindSelectView />
              ) : (
                <>
                  <section className="arena-center">
                    {playback ? (
                      <>
                        <div className={`floating-banner ${playback.floatingTone}`}>{playback.floatingText}</div>
                        <div className="played-row">
                          {playback.played.map((p) => (
                            <WordCard
                              key={p.card.uid}
                              card={p.card}
                              revealZh
                              activeScore={playback.activeUid === p.card.uid}
                              fizzled={!p.correct}
                            />
                          ))}
                        </div>
                      </>
                    ) : (
                      <div style={{ textAlign: 'center', color: 'rgba(244,239,226,0.72)', fontSize: 14 }}>
                        {selected.length === 0
                          ? '点击下方 1~4 张词卡（或按数字键 1-7）组成牌型，再点「出牌作答」'
                          : `已选 ${selected.length} 张牌 · 按 Space 出牌答题，或按 D 弃牌换新`}
                      </div>
                    )}
                  </section>

                  <section className="hand-zone">
                    <div className="hand-fan">
                      {hand.map((card, i) => {
                        const mid = (hand.length - 1) / 2;
                        const dist = i - mid;
                        return (
                          <WordCard
                            key={card.uid}
                            card={card}
                            selected={selected.includes(card.uid)}
                            hotkey={i + 1}
                            fanAngle={dist * 3.2}
                            fanOffsetY={Math.abs(dist) * 4.5}
                            onClick={() => toggleSelect(card.uid)}
                          />
                        );
                      })}
                    </div>

                    <div className="action-bar">
                      <button
                        className="px-btn blue"
                        disabled={phase !== 'play' || selected.length === 0 || handsLeft <= 0}
                        onClick={startPlay}
                      >
                        {tr(settings.lang, 'playHand')}
                      </button>
                      <button
                        className="px-btn red"
                        disabled={phase !== 'play' || selected.length === 0 || discardsLeft <= 0}
                        onClick={discardSelected}
                      >
                        {tr(settings.lang, 'discard')}
                      </button>
                      <button className="px-btn sm" disabled={selected.length === 0} onClick={clearSelection}>
                        {tr(settings.lang, 'clearSel')}
                      </button>
                      <button className="px-btn sm" onClick={toggleSort}>
                        {sortMode === 'pos' ? tr(settings.lang, 'sortPos') : tr(settings.lang, 'sortTheme')}
                      </button>
                    </div>
                  </section>
                </>
              )}
            </main>
          </div>
        )}
      </div>

      <QuizModal />
      <VortaroModal />
      <HelpModal />
      <SettingsModal />
      <RoundOverlays />

      {toast && <div className="toast">{toast}</div>}
    </>
  );
}
