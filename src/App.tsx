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
import { BoosterPackModal } from './components/BoosterPackModal';
import { DeckModal } from './components/DeckModal';
import { TutorialBanner } from './components/TutorialBanner';
import { useGameStore } from './engine/runStore';
import { isTutorialHighlightedCard } from './engine/tutorial';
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
  const tutorialStep = useGameStore((s) => s.tutorialStep);
  const toast = useGameStore((s) => s.toast);

  const toggleSelect = useGameStore((s) => s.toggleSelect);
  const clearSelection = useGameStore((s) => s.clearSelection);
  const startPlay = useGameStore((s) => s.startPlay);
  const discardSelected = useGameStore((s) => s.discardSelected);
  const toggleSort = useGameStore((s) => s.toggleSort);
  const toggleScoreSpeed = useGameStore((s) => s.toggleScoreSpeed);

  const palette = BackdropPalette(phase, blind.kind);

  // 逐拍结算动画定时器（支持 1× / 2× 倍速）
  const tickScoringStep = useGameStore((s) => s.tickScoringStep);
  const finishScoring = useGameStore((s) => s.finishScoring);
  useEffect(() => {
    if (phase !== 'scoring' || !playback) return;
    const fast = settings.scoreSpeed === 2;
    const ms = playback.done
      ? fast
        ? 480
        : 900
      : playback.stepIndex < 0
        ? fast
          ? 180
          : 320
        : playback.activeKind === 'shatter'
          ? fast
            ? 340
            : 580
          : fast
            ? 220
            : 430;
    const t = setTimeout(() => {
      if (playback.done) finishScoring();
      else tickScoringStep();
    }, ms);
    return () => clearTimeout(t);
  }, [phase, playback, settings.scoreSpeed, tickScoringStep, finishScoring]);

  const stageShake =
    !settings.lowPower &&
    Boolean(playback && !playback.done && (playback.floatingTone === 'xmult' || playback.activeKind === 'shatter'));

  const bottomCards = playback ? playback.heldHand : hand;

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

            <main key={stageShake ? `shake-${playback?.stepIndex}` : 'steady'} className={`stage ${stageShake ? 'stage-shake' : ''}`}>
              <TutorialBanner />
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
                        <div className="scoring-top-row">
                          <div
                            className={`floating-banner ${playback.floatingTone}`}
                            style={{ cursor: 'pointer', marginBottom: 0 }}
                            onClick={() => (playback.done ? finishScoring() : tickScoringStep())}
                            title="点击可立即推进下一拍结算"
                          >
                            {playback.floatingText}
                          </div>
                          <button
                            className={`px-btn sm ${settings.scoreSpeed === 2 ? 'gold' : ''}`}
                            onClick={toggleScoreSpeed}
                            title="切换结算动画倍速 (1× / 2×)"
                          >
                            <span className="num">{settings.scoreSpeed}×</span> 速度
                          </button>
                        </div>
                        <div className="played-row">
                          {playback.played.map((p) => {
                            const isActive =
                              !playback.done &&
                              playback.activeUid === p.card.uid &&
                              playback.activeSource !== 'hand';
                            const isShattered = playback.shatteredUids.includes(p.card.uid);
                            return (
                              <WordCard
                                key={p.card.uid}
                                card={p.card}
                                revealZh
                                activeScore={isActive}
                                fizzled={!p.correct && !isShattered}
                                shattered={isShattered}
                                popBadge={
                                  isActive
                                    ? {
                                        text: playback.floatingText,
                                        tone: playback.floatingTone,
                                        key: playback.stepIndex,
                                      }
                                    : null
                                }
                              />
                            );
                          })}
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
                      {bottomCards.map((card, i) => {
                        const mid = (bottomCards.length - 1) / 2;
                        const dist = i - mid;
                        const isHeldTrigger = Boolean(
                          playback &&
                            !playback.done &&
                            playback.activeSource === 'hand' &&
                            playback.activeUid === card.uid,
                        );
                        const isDimmed = Boolean(playback && !isHeldTrigger);
                        return (
                          <WordCard
                            key={card.uid}
                            card={card}
                            selected={!playback && selected.includes(card.uid)}
                            activeScore={isHeldTrigger}
                            dimmed={isDimmed}
                            tutorialGlow={!playback && isTutorialHighlightedCard(tutorialStep, card.wordId)}
                            popBadge={
                              isHeldTrigger && playback
                                ? {
                                    text: playback.floatingText,
                                    tone: playback.floatingTone,
                                    key: playback.stepIndex,
                                  }
                                : null
                            }
                            hotkey={playback ? undefined : i + 1}
                            fanAngle={dist * 3.2}
                            fanOffsetY={Math.abs(dist) * 4.5}
                            onClick={playback ? undefined : () => toggleSelect(card.uid)}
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
                      <button className="px-btn sm" disabled={phase !== 'play' || selected.length === 0} onClick={clearSelection}>
                        {tr(settings.lang, 'clearSel')}
                      </button>
                      <button className="px-btn sm" disabled={phase !== 'play'} onClick={toggleSort}>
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
      <BoosterPackModal />
      <DeckModal />
      <VortaroModal />
      <HelpModal />
      <SettingsModal />
      <RoundOverlays />

      {toast && <div className="toast">{toast}</div>}
    </>
  );
}
