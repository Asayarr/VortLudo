import { JOKER_BY_ID, MAX_JOKERS } from '@/data/jokers';
import { CONSUMABLE_BY_ID, MAX_CONSUMABLES } from '@/data/consumables';
import { useGameStore } from '@/engine/runStore';

export function JokerBar() {
  const jokers = useGameStore((s) => s.jokers);
  const consumables = useGameStore((s) => s.consumables);
  const playback = useGameStore((s) => s.playback);
  const activeJokerId = playback?.activeJokerId ?? null;
  const phase = useGameStore((s) => s.phase);
  const moveJoker = useGameStore((s) => s.moveJoker);
  const sellJoker = useGameStore((s) => s.sellJoker);
  const useConsumable = useGameStore((s) => s.useConsumable);
  const canEdit = phase === 'play' || phase === 'shop';

  const emptyJokers = Math.max(0, MAX_JOKERS - jokers.length);
  const emptyCons = Math.max(0, MAX_CONSUMABLES - consumables.length);

  return (
    <section className="px-panel joker-bar">
      <span className="joker-slot-label">
        小丑 {jokers.length}/{MAX_JOKERS}
      </span>
      <div className="joker-list">
        {jokers.map((id, idx) => {
          const def = JOKER_BY_ID[id];
          const refund = Math.max(1, Math.floor(def.price / 2));
          const isTriggered = activeJokerId === id && playback && !playback.done;
          return (
            <div
              key={`${id}-${idx}`}
              className={`joker-card ${def.rarity} ${isTriggered ? 'trigger' : ''}`}
              title={`${def.name} (${def.zh})\n${def.desc}`}
            >
              {isTriggered && (
                <div key={playback.stepIndex} className={`joker-pop-badge tone-${playback.floatingTone}`}>
                  {playback.floatingText}
                </div>
              )}
              <div className="joker-glyph">{def.glyph}</div>
              <div className="joker-zh">{def.zh}</div>
              <div style={{ fontSize: 9, color: '#b4bec7', lineHeight: 1.2 }}>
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
                    onClick={() => sellJoker(idx)}
                    title={`出售得 $${refund}`}
                  >
                    卖${refund}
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
            空槽
          </div>
        ))}
      </div>

      <span className="joker-slot-label" style={{ color: '#c49cff' }}>
        卷轴 {consumables.length}/{MAX_CONSUMABLES}
      </span>
      <div className="consumable-bar">
        {consumables.map((id, idx) => {
          const def = CONSUMABLE_BY_ID[id];
          return (
            <div key={`${id}-${idx}`} className="consumable-card" title={`${def.name} (${def.zh})\n${def.desc}`}>
              <div style={{ fontSize: 20, fontWeight: 700, color: '#d9b5ff' }}>{def.glyph}</div>
              <div style={{ fontSize: 12, fontWeight: 700 }}>{def.zh}</div>
              <button
                className="joker-mini-btn"
                style={{ width: '100%', background: '#4e2a78', borderColor: '#b782ff' }}
                disabled={phase !== 'play' && def.needsSelection}
                onClick={() => useConsumable(idx)}
              >
                使用
              </button>
            </div>
          );
        })}
        {Array.from({ length: emptyCons }).map((_, i) => (
          <div key={`c-empty-${i}`} className="consumable-empty">
            卷轴槽
          </div>
        ))}
      </div>
    </section>
  );
}
