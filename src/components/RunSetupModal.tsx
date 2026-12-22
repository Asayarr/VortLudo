import { useState } from 'react';
import { STARTER_DECKS, DECK_BY_ID } from '@/data/decks';
import { STAKES, STAKE_BY_ID } from '@/data/stakes';
import { useGameStore } from '@/engine/runStore';
import { tr } from '@/i18n/strings';
import type { StakeId, StarterDeckId } from '@/types/game';

export function RunSetupModal() {
  const lang = useGameStore((s) => s.save.settings.lang);
  const savedDeck = useGameStore((s) => s.save.selectedDeck);
  const savedStake = useGameStore((s) => s.save.selectedStake);
  const deckClears = useGameStore((s) => s.save.deckClears);
  const selectDeck = useGameStore((s) => s.selectDeck);
  const selectStake = useGameStore((s) => s.selectStake);
  const startNewRun = useGameStore((s) => s.startNewRun);
  const setModal = useGameStore((s) => s.setModal);

  const [deckId, setDeckId] = useState<StarterDeckId>(savedDeck);
  const [stakeId, setStakeId] = useState<StakeId>(savedStake);

  const stake = STAKE_BY_ID[stakeId];
  const deck = DECK_BY_ID[deckId];
  const clearedOnDeck = deckClears?.[deckId] ?? [];

  const pickDeck = (id: StarterDeckId) => {
    setDeckId(id);
    selectDeck(id);
  };
  const pickStake = (id: StakeId) => {
    setStakeId(id);
    selectStake(id);
  };

  return (
    <div className="modal-backdrop modal-backdrop-enter" data-testid="run-setup-modal">
      <div className="px-panel modal-box wide run-setup-modal modal-box-enter">
        <div className="run-setup-head">
          <div>
            <div className="run-setup-title">{tr(lang, 'deckStakeSetup')}</div>
            <div className="run-setup-sub">{tr(lang, 'chooseDeck')} · {tr(lang, 'chooseStake')}</div>
          </div>
          <button className="px-btn sm" onClick={() => setModal('none')}>
            取消
          </button>
        </div>

        <div className="run-setup-label">{tr(lang, 'chooseDeck')}</div>
        <div className="deck-picker-grid">
          {STARTER_DECKS.map((d) => {
            const cleared = deckClears?.[d.id] ?? [];
            return (
              <button
                key={d.id}
                type="button"
                data-testid={`deck-${d.id}`}
                className={`deck-card-btn ${d.id === deckId ? 'active' : ''}`}
                style={{ borderColor: d.accent }}
                onClick={() => pickDeck(d.id)}
              >
                <div className="deck-card-top">
                  <span className="deck-card-glyph" style={{ color: d.accent }}>{d.glyph}</span>
                  <span className="deck-card-name">
                    {d.zh} <span className="deck-card-eo">{d.eo}</span>
                  </span>
                  <span className="deck-card-dots">
                    {STAKES.map((s) => (
                      <span
                        key={s.id}
                        className={`stake-dot mini ${cleared.includes(s.id) ? 'on' : ''}`}
                        style={cleared.includes(s.id) ? { background: s.color, borderColor: s.ringColor } : undefined}
                        title={`${s.zh}${cleared.includes(s.id) ? ' 已通关' : ''}`}
                      />
                    ))}
                  </span>
                </div>
                <div className="deck-card-tag" style={{ color: d.accent }}>{d.tagline}</div>
                <div className="deck-card-desc">{d.desc}</div>
              </button>
            );
          })}
        </div>

        <div className="run-setup-label">{tr(lang, 'chooseStake')}</div>
        <div className="stake-picker-row">
          {STAKES.map((s) => {
            const done = clearedOnDeck.includes(s.id);
            return (
              <button
                key={s.id}
                type="button"
                data-testid={`stake-${s.id}`}
                className={`stake-chip ${s.id === stakeId ? 'active' : ''}`}
                onClick={() => pickStake(s.id)}
              >
                <span
                  className="stake-chip-disc"
                  style={{
                    background: s.color,
                    borderColor: s.ringColor,
                    color: s.id === 'nigra' || s.id === 'ruga' ? '#f8fafc' : '#0c1810',
                  }}
                >
                  {done ? '✓' : s.glyph}
                </span>
                <span className="stake-chip-name">{s.zh}</span>
                <span className="stake-chip-eo">{s.eo}</span>
                <span className="stake-chip-tier">T{s.tier}</span>
              </button>
            );
          })}
        </div>
        <div className="stake-desc-box" style={{ borderColor: stake.ringColor }}>
          <strong style={{ color: stake.color }}>{stake.zh} · {stake.eo}</strong>
          <span>{stake.cumulativeDesc}</span>
        </div>

        <div className="run-setup-footer">
          <span className="run-setup-picked">
            {deck.glyph} {deck.zh} + {stake.zh}
          </span>
          <button className="px-btn" onClick={() => setModal('none')}>
            取消
          </button>
          <button
            className="px-btn green run-setup-start"
            data-testid="run-setup-start"
            onClick={() => startNewRun(deckId, stakeId)}
          >
            {tr(lang, 'startWithConfig')}
          </button>
        </div>
      </div>
    </div>
  );
}
