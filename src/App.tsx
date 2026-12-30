import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import { BackdropPalette, useGameEffects } from './hooks';
import { CrtOverlay, SwirlBackground } from './components/Backdrop';
import { FxCanvas } from './components/FxCanvas';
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
import { TrophyModal } from './components/TrophyModal';
import { ShareCardModal } from './components/ShareCardModal';
import { BoosterPackModal } from './components/BoosterPackModal';
import { DeckModal } from './components/DeckModal';
import { TutorialBanner } from './components/TutorialBanner';
import { ACHIEVEMENT_BY_ID } from './data/achievements';
import { ZAMENHOF_SKIN_BY_ID } from './data/zamenhofSkins';
import { sfx } from './audio/sfx';
import { computeFlameLevel } from './engine/formatNum';
import { useGameStore } from './engine/runStore';
import { isTutorialHighlightedCard } from './engine/tutorial';
import { tr } from './i18n/strings';
import { computeFanSlot, scoringStepDelayMs } from './motion/spring';
import { emitFx, subscribeFx } from './motion/fxBus';
import { useFlipLayout } from './motion/useFlipLayout';

interface HandDragVisual {
  uid: string;
  dx: number;
  tiltDeg: number;
  targetIdx: number | null;
}

interface HandDragSession {
  uid: string;
  pointerId: number;
  startClientX: number;
  lastClientX: number;
  grabOffsetX: number;
  active: boolean;
}

export function App() {
  useGameEffects();
  const phase = useGameStore((s) => s.phase);
  const blind = useGameStore((s) => s.blind);
  const endless = useGameStore((s) => s.endless);
  const settings = useGameStore((s) => s.save.settings);
  const hand = useGameStore((s) => s.hand);
  const selected = useGameStore((s) => s.selected);
  const handsLeft = useGameStore((s) => s.handsLeft);
  const discardsLeft = useGameStore((s) => s.discardsLeft);
  const playback = useGameStore((s) => s.playback);
  const sortMode = useGameStore((s) => s.sortMode);
  const tutorialStep = useGameStore((s) => s.tutorialStep);
  const toast = useGameStore((s) => s.toast);
  const achievementToast = useGameStore((s) => s.achievementToast);
  const dismissAchievementToast = useGameStore((s) => s.dismissAchievementToast);

  const toggleSelect = useGameStore((s) => s.toggleSelect);
  const clearSelection = useGameStore((s) => s.clearSelection);
  const startPlay = useGameStore((s) => s.startPlay);
  const discardSelected = useGameStore((s) => s.discardSelected);
  const toggleSort = useGameStore((s) => s.toggleSort);
  const reorderHand = useGameStore((s) => s.reorderHand);
  const toggleScoreSpeed = useGameStore((s) => s.toggleScoreSpeed);
  const tickScoringStep = useGameStore((s) => s.tickScoringStep);
  const finishScoring = useGameStore((s) => s.finishScoring);

  const stageRef = useRef<HTMLElement | null>(null);
  const handFanRef = useRef<HTMLDivElement | null>(null);
  const handRef = useRef(hand);
  handRef.current = hand;
  const handDragSessionRef = useRef<HandDragSession | null>(null);
  const suppressClickUidRef = useRef<string | null>(null);
  const discardTimerRef = useRef<number | null>(null);
  const seenCardUidsRef = useRef<Set<string>>(new Set());

  const [hoveredHandIdx, setHoveredHandIdx] = useState<number | null>(null);
  const [discardingUids, setDiscardingUids] = useState<string[]>([]);
  const [handDragVisual, setHandDragVisual] = useState<HandDragVisual | null>(null);

  const palette = BackdropPalette(phase, blind.kind);
  const bottomCards = playback ? playback.heldHand : hand;
  const isDiscarding = discardingUids.length > 0;
  const canDragHand = phase === 'play' && !playback && !isDiscarding;

  // 计算实时爆分火焰等级 & 背景旋涡热度（与 SidebarHud 保持一致，含 Tier-3 超新星紫焰）
  const liveProd = playback ? Math.floor(playback.displayChips * playback.displayMult) : 0;
  const flameLevel = computeFlameLevel(liveProd, blind.target, endless, settings.lowPower);

  const swirlIntensity = settings.lowPower
    ? 0
    : flameLevel === 3
      ? 1.95
      : flameLevel === 2
        ? 1.55
        : flameLevel === 1
          ? 1.05
          : playback && !playback.done
            ? 0.45 + Math.min(0.45, Math.max(0, playback.stepIndex) * 0.06)
            : phase !== 'title' && blind.kind === 'boss'
              ? 0.28
              : 0;

  // 新发手牌错峰延迟（仅新进手牌触发发牌弧线，排序不重播发牌动画）
  const dealDelayMap = useMemo(() => {
    const map = new Map<string, number>();
    if (settings.lowPower || playback) return map;
    let newIndex = 0;
    for (const c of hand) {
      if (!seenCardUidsRef.current.has(c.uid)) {
        map.set(c.uid, newIndex * 55);
        newIndex += 1;
      }
    }
    return map;
  }, [hand, playback, settings.lowPower]);

  useEffect(() => {
    if (phase === 'title' || phase === 'blind_select') {
      seenCardUidsRef.current.clear();
      return;
    }
    for (const c of hand) {
      seenCardUidsRef.current.add(c.uid);
    }
  }, [hand, phase]);

  // 阶段变化时重置悬停与弃牌飞出状态，并清空上一阶段残留礼花粒子
  useEffect(() => {
    setHoveredHandIdx(null);
    if (phase === 'shop' || phase === 'blind_select' || phase === 'title') {
      emitFx({ type: 'clear' });
    }
    if (phase !== 'play') {
      if (discardTimerRef.current !== null) {
        window.clearTimeout(discardTimerRef.current);
        discardTimerRef.current = null;
      }
      setDiscardingUids([]);
    }
  }, [phase]);

  useEffect(() => {
    setHoveredHandIdx(null);
  }, [bottomCards.length]);

  useEffect(() => {
    return () => {
      if (discardTimerRef.current !== null) {
        window.clearTimeout(discardTimerRef.current);
      }
    };
  }, []);

  // 手牌排序 / 出牌收拢 / 拖拽换位 / 补牌 FLIP 丝滑滑移
  const handOrderKey = bottomCards.map((c) => c.uid).join(',');
  useFlipLayout(handFanRef, [handOrderKey, Boolean(playback), handDragVisual?.uid ?? ''], {
    disabled: settings.lowPower || isDiscarding,
    durationMs: 280,
  });

  // 不可交互阶段立即终止手牌拖拽状态
  useEffect(() => {
    if (!canDragHand && handDragSessionRef.current) {
      handDragSessionRef.current = null;
      setHandDragVisual(null);
    }
  }, [canDragHand]);

  // 手牌指针拖拽换位（>8px 触发拖拽，屏蔽拖拽释放后的误点选；<=8px 正常点击选中）
  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      const sess = handDragSessionRef.current;
      const fanEl = handFanRef.current;
      if (!sess || !fanEl || e.pointerId !== sess.pointerId) return;

      if (!sess.active) {
        if (Math.abs(e.clientX - sess.startClientX) <= 8) return;
        sess.active = true;
        sess.lastClientX = e.clientX;
        suppressClickUidRef.current = sess.uid;
        setHoveredHandIdx(null);
      }

      const currentHand = handRef.current;
      const curIdx = currentHand.findIndex((c) => c.uid === sess.uid);
      if (curIdx < 0) return;

      const slotEls = Array.from(fanEl.querySelectorAll<HTMLElement>('.hand-flip-slot'));
      const curEl = slotEls[curIdx];
      if (!curEl) return;

      const offsetParent = (curEl.offsetParent as HTMLElement | null) ?? fanEl;
      const parentRect = offsetParent.getBoundingClientRect();
      const pointerXInParent = e.clientX - parentRect.left + offsetParent.scrollLeft;
      const naturalCenterX = curEl.offsetLeft + curEl.offsetWidth / 2;
      const draggedCenterX = pointerXInParent - sess.grabOffsetX;

      const vx = e.clientX - sess.lastClientX;
      sess.lastClientX = e.clientX;
      const tiltDeg = Math.max(-14, Math.min(14, vx * 0.85));

      let targetIdx: number | null = null;
      if (curIdx > 0) {
        const prevEl = slotEls[curIdx - 1];
        const prevCenter = prevEl.offsetLeft + prevEl.offsetWidth / 2;
        if (draggedCenterX < prevCenter) {
          reorderHand(curIdx, curIdx - 1);
          const dxAfter = draggedCenterX - prevCenter;
          setHandDragVisual({ uid: sess.uid, dx: dxAfter, tiltDeg, targetIdx: null });
          return;
        }
        if (draggedCenterX < (naturalCenterX + prevCenter) / 2) {
          targetIdx = curIdx - 1;
        }
      }

      if (curIdx < slotEls.length - 1) {
        const nextEl = slotEls[curIdx + 1];
        const nextCenter = nextEl.offsetLeft + nextEl.offsetWidth / 2;
        if (draggedCenterX > nextCenter) {
          reorderHand(curIdx, curIdx + 1);
          const dxAfter = draggedCenterX - nextCenter;
          setHandDragVisual({ uid: sess.uid, dx: dxAfter, tiltDeg, targetIdx: null });
          return;
        }
        if (draggedCenterX > (naturalCenterX + nextCenter) / 2) {
          targetIdx = curIdx + 1;
        }
      }

      const dx = draggedCenterX - naturalCenterX;
      setHandDragVisual({ uid: sess.uid, dx, tiltDeg, targetIdx });
    };

    const onPointerEnd = (e: PointerEvent) => {
      const sess = handDragSessionRef.current;
      if (!sess || e.pointerId !== sess.pointerId) return;
      const wasActive = sess.active;
      const endedUid = sess.uid;
      handDragSessionRef.current = null;
      setHandDragVisual(null);
      if (wasActive) {
        sfx.click();
        window.requestAnimationFrame(() => {
          if (suppressClickUidRef.current === endedUid) {
            suppressClickUidRef.current = null;
          }
        });
      }
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerEnd);
    window.addEventListener('pointercancel', onPointerEnd);
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerEnd);
      window.removeEventListener('pointercancel', onPointerEnd);
    };
  }, [reorderHand]);

  const handleHandSlotPointerDown = (uid: string, e: ReactPointerEvent<HTMLDivElement>) => {
    if (!canDragHand) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    const slotEl = e.currentTarget;
    const offsetParent = (slotEl.offsetParent as HTMLElement | null) ?? handFanRef.current;
    const parentRect = offsetParent ? offsetParent.getBoundingClientRect() : { left: 0 };
    const scrollLeft = offsetParent ? offsetParent.scrollLeft : 0;
    const pointerXInParent = e.clientX - parentRect.left + scrollLeft;
    const naturalCenterX = slotEl.offsetLeft + slotEl.offsetWidth / 2;
    handDragSessionRef.current = {
      uid,
      pointerId: e.pointerId,
      startClientX: e.clientX,
      lastClientX: e.clientX,
      grabOffsetX: pointerXInParent - naturalCenterX,
      active: false,
    };
  };

  // 舞台 GPU 衰减震屏（通过 CSS 变量驱动，彻底告别 <main key=...> 重挂载闪烁！）
  useEffect(() => {
    let rafId: number | null = null;
    let trauma = 0;
    let decayRate = 4.5;
    let lastTime = 0;

    const resetVars = () => {
      const el = stageRef.current;
      if (!el) return;
      el.style.setProperty('--shake-x', '0px');
      el.style.setProperty('--shake-y', '0px');
      el.style.setProperty('--shake-rot', '0deg');
    };

    const step = (now: number) => {
      const el = stageRef.current;
      if (!el || settings.lowPower || trauma <= 0.015) {
        trauma = 0;
        rafId = null;
        resetVars();
        return;
      }
      const dt = lastTime > 0 ? Math.min(0.05, Math.max(0, (now - lastTime) / 1000)) : 1 / 60;
      lastTime = now;
      trauma = Math.max(0, trauma - decayRate * dt);
      const amp = trauma * trauma;
      const sx = (Math.random() * 2 - 1) * 7.5 * amp;
      const sy = (Math.random() * 2 - 1) * 5.5 * amp;
      const sr = (Math.random() * 2 - 1) * 0.9 * amp;
      el.style.setProperty('--shake-x', `${sx.toFixed(2)}px`);
      el.style.setProperty('--shake-y', `${sy.toFixed(2)}px`);
      el.style.setProperty('--shake-rot', `${sr.toFixed(2)}deg`);
      rafId = window.requestAnimationFrame(step);
    };

    const unsub = subscribeFx((ev) => {
      if (ev.type !== 'shake' || settings.lowPower) return;
      if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
        return;
      }
      const durSec = Math.max(0.12, (ev.durationMs ?? 240) / 1000);
      trauma = Math.min(1.35, Math.max(trauma, Math.max(0.25, ev.intensity)));
      decayRate = Math.max(2.6, 1 / durSec);
      if (rafId === null && typeof window !== 'undefined') {
        lastTime = 0;
        rafId = window.requestAnimationFrame(step);
      }
    });

    return () => {
      unsub();
      if (rafId !== null && typeof window !== 'undefined') {
        window.cancelAnimationFrame(rafId);
      }
      resetVars();
    };
  }, [settings.lowPower]);

  // 逐拍渐进加速结算定时器（支持 1× / 2× 倍速）
  useEffect(() => {
    if (phase !== 'scoring' || !playback) return;
    const ms = scoringStepDelayMs(
      playback.stepIndex,
      playback.activeKind,
      playback.done,
      settings.scoreSpeed,
    );
    const t = setTimeout(() => {
      if (playback.done) finishScoring();
      else tickScoringStep();
    }, ms);
    return () => clearTimeout(t);
  }, [phase, playback, settings.scoreSpeed, tickScoringStep, finishScoring]);

  // 逐拍结算精准触发 60fps 像素粒子、玻璃碎裂、金币弧线与微震
  const lastFxStepRef = useRef<string>('');
  useEffect(() => {
    if (phase !== 'scoring' || !playback) {
      lastFxStepRef.current = '';
      return;
    }
    if (settings.lowPower) return;

    const fxTag = playback.done ? `done-${playback.result.total}` : `step-${playback.stepIndex}`;
    if (lastFxStepRef.current === fxTag) return;
    lastFxStepRef.current = fxTag;

    if (playback.done) {
      if (playback.result.total > 0) {
        emitFx({
          type: 'burst',
          tone: flameLevel >= 1 ? 'xmult' : 'chips',
          selector: '[data-fx-id="calc-box"]',
          count: flameLevel >= 3 ? 34 : flameLevel >= 2 ? 26 : 16,
        });
        if (flameLevel >= 1) {
          emitFx({
            type: 'shake',
            intensity: flameLevel >= 3 ? 1.15 : flameLevel === 2 ? 0.92 : 0.55,
            durationMs: flameLevel >= 3 ? 300 : 240,
          });
        }
      }
      return;
    }

    if (playback.stepIndex < 0) return;

    const selector =
      playback.activeSource === 'joker' && playback.activeJokerId
        ? `[data-fx-id="joker-${playback.activeJokerId}"]`
        : playback.activeSource === 'hand' && playback.activeUid
          ? `[data-fx-id="hand-card-${playback.activeUid}"]`
          : playback.activeUid
            ? `[data-fx-id="played-card-${playback.activeUid}"]`
            : '[data-fx-id="calc-box"]';

    if (playback.activeKind === 'shatter') {
      emitFx({ type: 'shatter', selector });
      emitFx({ type: 'shake', intensity: 1.0, durationMs: 280 });
    } else if (playback.floatingTone === 'money') {
      emitFx({ type: 'coinFly', fromSelector: selector, toSelector: '[data-fx-id="money-tile"]', count: 5 });
      emitFx({ type: 'burst', tone: 'money', selector, count: 10 });
    } else if (playback.floatingTone === 'xmult') {
      emitFx({ type: 'burst', tone: 'xmult', selector, count: 22 });
      emitFx({ type: 'shake', intensity: 0.72, durationMs: 220 });
    } else {
      emitFx({
        type: 'burst',
        tone: playback.floatingTone,
        selector,
        count: playback.floatingTone === 'mult' ? 16 : 12,
      });
    }
  }, [phase, playback, flameLevel, settings.lowPower]);

  // 弃牌右甩飞出演出（防连点重入，同时响应快捷键 D）
  const handleDiscard = useCallback(() => {
    if (phase !== 'play' || selected.length === 0 || discardsLeft <= 0 || isDiscarding) return;
    if (settings.lowPower) {
      discardSelected();
      return;
    }
    const targetUids = [...selected];
    setDiscardingUids(targetUids);
    discardTimerRef.current = window.setTimeout(() => {
      discardTimerRef.current = null;
      setDiscardingUids([]);
      discardSelected();
    }, 210);
  }, [phase, selected, discardsLeft, isDiscarding, settings.lowPower, discardSelected]);

  useEffect(() => {
    const onDiscardReq = () => handleDiscard();
    window.addEventListener('vortludo:discard', onDiscardReq);
    return () => window.removeEventListener('vortludo:discard', onDiscardReq);
  }, [handleDiscard]);

  return (
    <>
      <SwirlBackground palette={palette} lowPower={settings.lowPower} intensity={swirlIntensity} />
      <CrtOverlay enabled={settings.crt} />
      <FxCanvas flameLevel={flameLevel} lowPower={settings.lowPower} />

      <div className="app-shell" data-low-power={settings.lowPower ? 'true' : undefined}>
        <TopBar />

        {phase === 'title' ? (
          <TitleScreen />
        ) : (
          <div className="table-layout">
            <SidebarHud />

            <main ref={stageRef} className="stage">
              <TutorialBanner />
              <JokerBar />

              {phase === 'shop' ? (
                <ShopView />
              ) : phase === 'blind_select' ? (
                <BlindSelectView />
              ) : (
                <>
                  <section className={`arena-center ${playback ? 'is-scoring' : ''}`}>
                    {playback ? (
                      <>
                        <div className="scoring-top-row">
                          <div
                            key={playback.done ? 'done' : playback.stepIndex}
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
                          {playback.played.map((p, idx) => {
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
                                lowPower={settings.lowPower}
                                dealDelayMs={idx * 60}
                                fxId={`played-card-${p.card.uid}`}
                                activeScore={isActive}
                                juiceKey={isActive ? playback.stepIndex + 1 : 0}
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
                        {selected.length === 0 ? (
                          settings.lang === 'en' ? (
                            <>
                              Pick 1–{blind.boss === 'silento' ? 3 : 4} cards below
                              <span className="desktop-only-hint">
                                {' '}(or keys 1–{Math.max(1, bottomCards.length)})
                              </span>
                              , then click Play Hand
                            </>
                          ) : settings.lang === 'eo' ? (
                            <>
                              Elektu 1–{blind.boss === 'silento' ? 3 : 4} kartojn sube
                              <span className="desktop-only-hint">
                                {' '}(aŭ klavojn 1–{Math.max(1, bottomCards.length)})
                              </span>
                              , poste premu Ludi
                            </>
                          ) : (
                            <>
                              点击下方 1~{blind.boss === 'silento' ? 3 : 4} 张词卡
                              <span className="desktop-only-hint">
                                （或按数字键 1-{Math.max(1, bottomCards.length)}）
                              </span>
                              组成牌型，再点「出牌作答」
                            </>
                          )
                        ) : settings.lang === 'en' ? (
                          `${selected.length} selected · Play Hand or Discard`
                        ) : settings.lang === 'eo' ? (
                          `${selected.length} elektitaj · Ludi aŭ Forĵeti`
                        ) : (
                          `已选 ${selected.length} 张牌 · 按 Space 出牌答题，或按 D 弃牌换新`
                        )}
                        <div style={{ marginTop: 4, fontSize: 11, color: 'rgba(244,239,226,0.48)' }}>
                          {settings.lang === 'en'
                            ? 'Drag cards to reorder scoring'
                            : settings.lang === 'eo'
                              ? 'Trenu kartojn por reordigi'
                              : '支持拖拽手牌调整计分顺序'}
                        </div>
                      </div>
                    )}
                  </section>

                  <section className="hand-zone">
                    <div ref={handFanRef} className="hand-fan" data-hand-count={bottomCards.length}>
                      {bottomCards.map((card, i) => {
                        const isDragging = handDragVisual?.uid === card.uid;
                        const isDropTarget =
                          handDragVisual !== null &&
                          handDragVisual.uid !== card.uid &&
                          handDragVisual.targetIdx === i;
                        const slot = computeFanSlot(
                          i,
                          bottomCards.length,
                          playback || isDiscarding || handDragVisual !== null ? null : hoveredHandIdx,
                        );
                        const isSelected = !playback && selected.includes(card.uid);
                        const isHeldTrigger = Boolean(
                          playback &&
                            !playback.done &&
                            playback.activeSource === 'hand' &&
                            playback.activeUid === card.uid,
                        );
                        const isDimmed = Boolean(playback && !isHeldTrigger);
                        const isCardDiscarding = discardingUids.includes(card.uid);
                        const slotStyle: CSSProperties | undefined = isDragging
                          ? {
                              transform: `translate3d(${handDragVisual.dx}px, -10px, 0) rotate(${handDragVisual.tiltDeg}deg) scale(1.06)`,
                              zIndex: 60,
                              cursor: 'grabbing',
                            }
                          : canDragHand
                            ? { cursor: 'grab' }
                            : undefined;
                        return (
                          <div
                            key={card.uid}
                            data-flip-key={isDragging ? undefined : card.uid}
                            style={slotStyle}
                            onPointerDown={
                              canDragHand ? (e) => handleHandSlotPointerDown(card.uid, e) : undefined
                            }
                            className={[
                              'hand-flip-slot',
                              isSelected ? 'is-selected' : '',
                              isHeldTrigger ? 'is-active-score' : '',
                              isCardDiscarding ? 'is-discarding' : '',
                              isDragging ? 'is-hand-dragging' : '',
                              isDropTarget ? 'is-hand-drop-target' : '',
                            ]
                              .filter(Boolean)
                              .join(' ')}
                          >
                            <WordCard
                              card={card}
                              selected={isSelected}
                              activeScore={isHeldTrigger}
                              dimmed={isDimmed}
                              discarding={isCardDiscarding}
                              dragging={isDragging}
                              dealDelayMs={dealDelayMap.get(card.uid)}
                              lowPower={settings.lowPower}
                              fxId={`hand-card-${card.uid}`}
                              juiceKey={isHeldTrigger && playback ? playback.stepIndex + 1 : 0}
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
                              fanAngle={slot.angleDeg}
                              fanOffsetY={slot.offsetY}
                              hoverNudgeX={slot.nudgeX}
                              onHoverChange={
                                playback || isDiscarding || handDragVisual !== null
                                  ? undefined
                                  : (hovering) =>
                                      setHoveredHandIdx((prev) =>
                                        hovering ? i : prev === i ? null : prev,
                                      )
                              }
                              onClick={
                                playback || isDiscarding
                                  ? undefined
                                  : () => {
                                      if (suppressClickUidRef.current === card.uid) {
                                        suppressClickUidRef.current = null;
                                        return;
                                      }
                                      toggleSelect(card.uid);
                                    }
                              }
                            />
                          </div>
                        );
                      })}
                    </div>

                    <div className="action-bar">
                      <button
                        className="px-btn blue"
                        disabled={phase !== 'play' || selected.length === 0 || handsLeft <= 0 || isDiscarding}
                        onClick={startPlay}
                      >
                        {tr(settings.lang, 'playHand')}
                      </button>
                      <button
                        className="px-btn red"
                        disabled={phase !== 'play' || selected.length === 0 || discardsLeft <= 0 || isDiscarding}
                        onClick={handleDiscard}
                      >
                        {tr(settings.lang, 'discard')}
                      </button>
                      <button
                        className="px-btn sm"
                        disabled={phase !== 'play' || selected.length === 0 || isDiscarding}
                        onClick={clearSelection}
                      >
                        {tr(settings.lang, 'clearSel')}
                      </button>
                      <button
                        className="px-btn sm"
                        disabled={phase !== 'play' || isDiscarding}
                        onClick={toggleSort}
                      >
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
      <TrophyModal />
      <RoundOverlays />
      <ShareCardModal />

      {achievementToast && (() => {
        const ach = ACHIEVEMENT_BY_ID[achievementToast];
        if (!ach) return null;
        const lang = settings.lang;
        const title = lang === 'en' ? ach.en : lang === 'eo' ? ach.eo : ach.zh;
        const desc = lang === 'en' ? ach.descEn : lang === 'eo' ? ach.descEo : ach.descZh;
        const rewardSkin = ach.unlocksSkin ? ZAMENHOF_SKIN_BY_ID[ach.unlocksSkin] : null;
        const skinTitle = rewardSkin
          ? lang === 'en'
            ? rewardSkin.en
            : lang === 'eo'
              ? rewardSkin.eo
              : rewardSkin.zh
          : null;
        return (
          <div
            className="ach-toast"
            data-testid="ach-toast"
            role="status"
            onClick={dismissAchievementToast}
            title="点击关闭通知"
          >
            <div className="ach-toast-glyph" style={{ color: ach.accent, borderColor: ach.accent }}>
              {ach.glyph}
            </div>
            <div className="ach-toast-body">
              <div className="ach-toast-kicker">★ {tr(lang, 'newAchievement')}</div>
              <div className="ach-toast-title">{title}</div>
              <div className="ach-toast-desc">
                {desc}
                {skinTitle && <span className="ach-toast-skin"> · ♛ {skinTitle}</span>}
              </div>
            </div>
          </div>
        );
      })()}

      {toast && <div className="toast">{toast}</div>}
    </>
  );
}
