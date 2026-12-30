import { useEffect, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from 'react';
import { JOKER_BY_ID } from '@/data/jokers';
import { VOUCHER_BY_ID } from '@/data/vouchers';
import { CONSUMABLE_BY_ID, MAX_CONSUMABLES } from '@/data/consumables';
import { getMaxJokers, jokerSellValue, useGameStore } from '@/engine/runStore';
import { sfx } from '@/audio/sfx';
import { emitFx } from '@/motion/fxBus';
import { useFlipLayout } from '@/motion/useFlipLayout';
import type { JokerId } from '@/types/game';

interface DragVisual {
  id: JokerId;
  dx: number;
  tiltDeg: number;
  targetIdx: number | null;
}

interface DragSession {
  id: JokerId;
  startClientX: number;
  lastClientX: number;
  grabOffsetX: number;
  active: boolean;
}

export function JokerBar() {
  const jokers = useGameStore((s) => s.jokers);
  const negativeJokers = useGameStore((s) => s.negativeJokers);
  const polychromeJokers = useGameStore((s) => s.polychromeJokers);
  const deckId = useGameStore((s) => s.deckId);
  const vouchers = useGameStore((s) => s.vouchers);
  const challengeId = useGameStore((s) => s.challengeId);
  const maxJokers = getMaxJokers(deckId, vouchers, challengeId, negativeJokers.length);
  const consumables = useGameStore((s) => s.consumables);
  const playback = useGameStore((s) => s.playback);
  const activeJokerId = playback?.activeJokerId ?? null;
  const phase = useGameStore((s) => s.phase);
  const selectedCount = useGameStore((s) => s.selected.length);
  const lowPower = useGameStore((s) => s.save.settings.lowPower);
  const lang = useGameStore((s) => s.save.settings.lang);
  const moveJoker = useGameStore((s) => s.moveJoker);
  const sellJoker = useGameStore((s) => s.sellJoker);
  const useConsumable = useGameStore((s) => s.useConsumable);
  const canEdit = phase === 'play' || phase === 'shop';

  const listRef = useRef<HTMLDivElement>(null);
  const jokersRef = useRef(jokers);
  jokersRef.current = jokers;

  const dragSessionRef = useRef<DragSession | null>(null);
  const [dragVisual, setDragVisual] = useState<DragVisual | null>(null);

  useFlipLayout(listRef, [jokers.join(','), dragVisual?.id ?? ''], { disabled: lowPower, durationMs: 260 });

  useEffect(() => {
    if (!canEdit && dragSessionRef.current) {
      dragSessionRef.current = null;
      setDragVisual(null);
    }
  }, [canEdit]);

  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      const sess = dragSessionRef.current;
      const listEl = listRef.current;
      if (!sess || !listEl) return;

      if (!sess.active) {
        if (Math.abs(e.clientX - sess.startClientX) <= 6) return;
        sess.active = true;
        sess.lastClientX = e.clientX;
      }

      const currentJokers = jokersRef.current;
      const curIdx = currentJokers.indexOf(sess.id);
      if (curIdx < 0) return;

      const cardEls = Array.from(listEl.querySelectorAll<HTMLElement>('.joker-card'));
      const curEl = cardEls[curIdx];
      if (!curEl) return;

      const offsetParent = (curEl.offsetParent as HTMLElement | null) ?? listEl;
      const parentRect = offsetParent.getBoundingClientRect();
      const pointerXInParent = e.clientX - parentRect.left + offsetParent.scrollLeft;
      const naturalCenterX = curEl.offsetLeft + curEl.offsetWidth / 2;
      const draggedCenterX = pointerXInParent - sess.grabOffsetX;

      const vx = e.clientX - sess.lastClientX;
      sess.lastClientX = e.clientX;
      const tiltDeg = Math.max(-14, Math.min(14, vx * 0.9));

      let targetIdx: number | null = null;
      if (curIdx > 0) {
        const prevEl = cardEls[curIdx - 1];
        const prevCenter = prevEl.offsetLeft + prevEl.offsetWidth / 2;
        if (draggedCenterX < prevCenter) {
          moveJoker(curIdx, -1);
          const dxAfter = draggedCenterX - prevCenter;
          setDragVisual({ id: sess.id, dx: dxAfter, tiltDeg, targetIdx: null });
          return;
        }
        if (draggedCenterX < (naturalCenterX + prevCenter) / 2) {
          targetIdx = curIdx - 1;
        }
      }

      if (curIdx < cardEls.length - 1) {
        const nextEl = cardEls[curIdx + 1];
        const nextCenter = nextEl.offsetLeft + nextEl.offsetWidth / 2;
        if (draggedCenterX > nextCenter) {
          moveJoker(curIdx, 1);
          const dxAfter = draggedCenterX - nextCenter;
          setDragVisual({ id: sess.id, dx: dxAfter, tiltDeg, targetIdx: null });
          return;
        }
        if (draggedCenterX > (naturalCenterX + nextCenter) / 2) {
          targetIdx = curIdx + 1;
        }
      }

      const dx = draggedCenterX - naturalCenterX;
      setDragVisual({ id: sess.id, dx, tiltDeg, targetIdx });
    };

    const onPointerEnd = () => {
      const sess = dragSessionRef.current;
      if (!sess) return;
      const wasActive = sess.active;
      dragSessionRef.current = null;
      setDragVisual(null);
      if (wasActive) sfx.click();
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerEnd);
    window.addEventListener('pointercancel', onPointerEnd);
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerEnd);
      window.removeEventListener('pointercancel', onPointerEnd);
    };
  }, [moveJoker]);

  const handleJokerPointerDown = (id: JokerId, e: ReactPointerEvent<HTMLDivElement>) => {
    if (!canEdit || e.button !== 0) return;
    if ((e.target as HTMLElement).closest('button')) return;
    const cardEl = e.currentTarget;
    const offsetParent = (cardEl.offsetParent as HTMLElement | null) ?? listRef.current;
    const parentRect = offsetParent ? offsetParent.getBoundingClientRect() : { left: 0 };
    const scrollLeft = offsetParent ? offsetParent.scrollLeft : 0;
    const pointerXInParent = e.clientX - parentRect.left + scrollLeft;
    const naturalCenterX = cardEl.offsetLeft + cardEl.offsetWidth / 2;
    dragSessionRef.current = {
      id,
      startClientX: e.clientX,
      lastClientX: e.clientX,
      grabOffsetX: pointerXInParent - naturalCenterX,
      active: false,
    };
  };

  const handleSellJoker = (id: JokerId, idx: number) => {
    emitFx({
      type: 'coinFly',
      fromSelector: `[data-fx-id="joker-${id}"]`,
      toSelector: '[data-fx-id="money-tile"]',
      count: 4,
    });
    sellJoker(idx);
  };

  const emptyJokers = Math.max(0, maxJokers - jokers.length);
  const emptyCons = Math.max(0, MAX_CONSUMABLES - consumables.length);
  const jb =
    lang === 'en'
      ? { jokers: 'Jokers', scrolls: 'Scrolls', empty: 'Empty', scrollSlot: 'Scroll', use: 'Use', sell: 'Sell ', vch: 'V' }
      : lang === 'eo'
        ? { jokers: 'Ĵokeroj', scrolls: 'Rulaĵoj', empty: 'Malplena', scrollSlot: 'Rulaĵo', use: 'Uzi', sell: 'V ', vch: 'K' }
        : { jokers: '小丑', scrolls: '卷轴', empty: '空槽', scrollSlot: '卷轴槽', use: '使用', sell: '卖', vch: '券' };

  return (
    <section className="px-panel joker-bar" data-joker-slots={maxJokers}>
      <span className="joker-slot-label">
        {jb.jokers} {jokers.length}/{maxJokers}
      </span>
      <div className="joker-list" ref={listRef}>
        {jokers.map((id, idx) => {
          const def = JOKER_BY_ID[id];
          const isNeg = negativeJokers.includes(id);
          const isPoly = polychromeJokers.includes(id);
          const refund = jokerSellValue(id, isNeg, isPoly);
          const isTriggered = activeJokerId === id && playback && !playback.done;
          const isDragging = dragVisual?.id === id;
          const isDropTarget = dragVisual !== null && dragVisual.id !== id && dragVisual.targetIdx === idx;
          const edNotes: string[] = [];
          if (isNeg) {
            edNotes.push(
              lang === 'en'
                ? 'Negative (+1 Joker slot, +$2 sell)'
                : lang === 'eo'
                  ? 'Negativo (+1 ĵoker-loko, +$2)'
                  : '负片（小丑槽 +1，售价 +$2）',
            );
          }
          if (isPoly) {
            edNotes.push(
              lang === 'en'
                ? 'Polychrome (×1.5 Mult, +$2 sell)'
                : lang === 'eo'
                  ? 'Polikromo (×1.5 Multobligo, +$2)'
                  : '多彩（每次计分 ×1.5 倍率，售价 +$2）',
            );
          }
          const tooltip = `${def.name} (${def.zh})${edNotes.length > 0 ? `\n[${edNotes.join(' · ')}]` : ''}\n${def.desc}`;
          const cardStyle: CSSProperties = isDragging
            ? {
                transform: `translate3d(${dragVisual.dx}px, -6px, 0) rotate(${dragVisual.tiltDeg}deg) scale(1.06)`,
                zIndex: 40,
                cursor: 'grabbing',
              }
            : ({
                '--idle-delay': `${-idx * 0.65}s`,
                cursor: canEdit ? 'grab' : undefined,
              } as CSSProperties);

          return (
            <div
              key={id}
              data-flip-key={isDragging ? undefined : id}
              data-fx-id={`joker-${id}`}
              className={`joker-card ${def.rarity} ${isNeg ? 'joker-negative' : ''} ${
                isPoly ? 'joker-polychrome' : ''
              } ${isTriggered ? 'trigger' : !isDragging ? 'joker-idle' : ''} ${
                isDragging ? 'joker-dragging' : ''
              } ${isDropTarget ? 'joker-drop-target' : ''}`}
              style={cardStyle}
              onPointerDown={(e) => handleJokerPointerDown(id, e)}
              title={tooltip}
            >
              {(isNeg || isPoly) && (
                <div className="joker-ed-badges">
                  {isNeg && <span className="joker-ed-pill neg">NEG +1</span>}
                  {isPoly && <span className="joker-ed-pill poly">❖×1.5</span>}
                </div>
              )}
              {isTriggered && (
                <div key={playback.stepIndex} className={`joker-pop-badge tone-${playback.floatingTone}`}>
                  {playback.floatingText}
                </div>
              )}
              <div className="joker-glyph">{def.glyph}</div>
              <div className="joker-zh">{lang === 'zh' ? def.zh : def.name}</div>
              <div className="joker-desc-mini" style={{ fontSize: 9, color: '#b4bec7', lineHeight: 1.2 }}>
                {def.desc.slice(0, 18)}
                {def.desc.length > 18 ? '…' : ''}
              </div>
              {canEdit && (
                <div className="joker-controls">
                  <button
                    className="joker-mini-btn"
                    disabled={idx === 0}
                    onClick={() => moveJoker(idx, -1)}
                    title="左移（先结算）"
                  >
                    ◀
                  </button>
                  <button
                    className="joker-mini-btn sell"
                    onClick={() => handleSellJoker(id, idx)}
                    title={`$${refund}`}
                  >
                    {jb.sell}${refund}
                  </button>
                  <button
                    className="joker-mini-btn"
                    disabled={idx === jokers.length - 1}
                    onClick={() => moveJoker(idx, 1)}
                    title="右移（后结算）"
                  >
                    ▶
                  </button>
                </div>
              )}
            </div>
          );
        })}
        {Array.from({ length: emptyJokers }).map((_, i) => (
          <div key={`empty-${i}`} className="joker-empty">
            {jb.empty}
          </div>
        ))}
      </div>

      <span className="joker-slot-label" style={{ color: '#c49cff' }}>
        {jb.scrolls} {consumables.length}/{MAX_CONSUMABLES}
      </span>
      <div className="consumable-bar">
        {consumables.map((id, idx) => {
          const def = CONSUMABLE_BY_ID[id];
          const maxSel = def.maxSelect ?? 1;
          const canTriggerNow = !def.needsSelection || (phase === 'play' && selectedCount >= 1 && selectedCount <= maxSel);
          return (
            <div
              key={`${id}-${idx}`}
              data-fx-id={`cons-${id}-${idx}`}
              className="consumable-card"
              title={`${def.name} (${def.zh})\n${def.desc}`}
            >
              <div style={{ fontSize: 20, fontWeight: 700, color: '#d9b5ff' }}>{def.glyph}</div>
              <div style={{ fontSize: 12, fontWeight: 700 }}>{lang === 'zh' ? def.zh : def.name}</div>
              <button
                className="joker-mini-btn"
                style={{ width: '100%', background: '#4e2a78', borderColor: '#b782ff' }}
                disabled={phase !== 'play' && def.needsSelection}
                onClick={() => {
                  if (canTriggerNow) {
                    emitFx({
                      type: 'burst',
                      tone: 'xmult',
                      selector: `[data-fx-id="cons-${id}-${idx}"]`,
                      count: 10,
                    });
                  }
                  useConsumable(idx);
                }}
              >
                {jb.use}
              </button>
            </div>
          );
        })}
        {Array.from({ length: emptyCons }).map((_, i) => (
          <div key={`c-empty-${i}`} className="consumable-empty">
            {jb.scrollSlot}
          </div>
        ))}
      </div>

      {vouchers.length > 0 && (
        <div className="voucher-strip" title="Vouchers">
          <span className="voucher-strip-label">{jb.vch}</span>
          {vouchers.map((vid) => {
            const def = VOUCHER_BY_ID[vid];
            if (!def) return null;
            return (
              <span
                key={vid}
                className="voucher-pill"
                style={{ borderColor: def.accent }}
                title={`${def.zh} (${def.eo})\n${def.desc}`}
              >
                {def.glyph}
              </span>
            );
          })}
        </div>
      )}
    </section>
  );
}
