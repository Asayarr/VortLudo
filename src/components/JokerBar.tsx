import { JOKER_BY_ID, MAX_JOKERS } from '@/data/jokers';
import { useGameStore } from '@/engine/runStore';

export function JokerBar() {
  const jokers = useGameStore((s) => s.jokers);
  const activeJokerId = useGameStore((s) => s.playback?.activeJokerId ?? null);
  const phase = useGameStore((s) => s.phase);
  const moveJoker = useGameStore((s) => s.moveJoker);
  const sellJoker = useGameStore((s) => s.sellJoker);
  const canEdit = phase === 'play' || phase === 'shop';

  const emptyCount = Math.max(0, MAX_JOKERS - jokers.length);

  return (
    <section className="px-panel joker-bar">
      <span className="joker-slot-label">
        词缀小丑 {jokers.length}/{MAX_JOKERS}
      </span>
      <div className="joker-list">
        {jokers.map((id, idx) => {
          const def = JOKER_BY_ID[id];
          const refund = Math.max(1, Math.floor(def.price / 2));
          return (
            <div
              key={`${id}-${idx}`}
              className={`joker-card ${def.rarity} ${activeJokerId === id ? 'trigger' : ''}`}
              title={`${def.name} (${def.zh})\n${def.desc}`}
            >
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
        {Array.from({ length: emptyCount }).map((_, i) => (
          <div key={`empty-${i}`} className="joker-empty">
            空槽位
          </div>
        ))}
      </div>
    </section>
  );
}
