import { useState } from 'react';
import { STARTER_DECKS, DECK_BY_ID } from '@/data/decks';
import { STAKES, STAKE_BY_ID } from '@/data/stakes';
import { CHALLENGES, CHALLENGE_BY_ID } from '@/data/challenges';
import { JOKER_BY_ID } from '@/data/jokers';
import { CONSUMABLE_BY_ID } from '@/data/consumables';
import { VOUCHER_BY_ID } from '@/data/vouchers';
import { useGameStore } from '@/engine/runStore';
import { tr } from '@/i18n/strings';
import type { ChallengeDef, ChallengeId, Lang, StakeId, StarterDeckId } from '@/types/game';

const SETUP_COPY: Record<
  Lang,
  {
    cancel: string;
    standardTab: string;
    challengeTabPrefix: string;
    challengeSub: string;
    noJokers: string;
    noReward: string;
    zeroDiscards: string;
    timeLimit: string;
    cleared: string;
  }
> = {
  zh: {
    cancel: '取消',
    standardTab: '标准牌局 (6牌组×5筹码)',
    challengeTabPrefix: '10大硬核挑战 (Defioj',
    challengeSub: '固定牌库与特殊规则的 Balatro 风格硬核试炼',
    noJokers: '无小丑',
    noReward: '无盲注赏金',
    zeroDiscards: '0弃牌',
    timeLimit: '限时答题',
    cleared: '✓ 已通关',
  },
  en: {
    cancel: 'Cancel',
    standardTab: 'Standard (6 Decks × 5 Stakes)',
    challengeTabPrefix: '10 Challenges (Defioj',
    challengeSub: 'Curated decks and hardcore rulesets in Balatro style',
    noJokers: 'No Jokers',
    noReward: 'No Blind Reward',
    zeroDiscards: '0 Discards',
    timeLimit: 'Timed Quiz',
    cleared: '✓ Cleared',
  },
  eo: {
    cancel: 'Nuligi',
    standardTab: 'Norma (6 Kartaroj × 5 Vetoj)',
    challengeTabPrefix: '10 Defioj (Defioj',
    challengeSub: 'Specialaj kartaroj kaj malfacilaj reguloj',
    noJokers: 'Sen ĵokeroj',
    noReward: 'Sen blinda rekompenco',
    zeroDiscards: '0 forĵetoj',
    timeLimit: 'Tempolimita',
    cleared: '✓ Venkita',
  },
};

function challengeName(c: ChallengeDef, lang: Lang): string {
  if (lang === 'en') return c.en;
  if (lang === 'eo') return c.eo;
  return c.zh;
}

function challengeTagline(c: ChallengeDef, lang: Lang): string {
  if (lang === 'en') return c.taglineEn;
  if (lang === 'eo') return c.taglineEo;
  return c.taglineZh;
}

function challengeDesc(c: ChallengeDef, lang: Lang): string {
  if (lang === 'en') return c.descEn;
  if (lang === 'eo') return c.descEo;
  return c.descZh;
}

export function RunSetupModal() {
  const lang = useGameStore((s) => s.save.settings.lang);
  const savedDeck = useGameStore((s) => s.save.selectedDeck);
  const savedStake = useGameStore((s) => s.save.selectedStake);
  const deckClears = useGameStore((s) => s.save.deckClears);
  const challengeClears = useGameStore((s) => s.save.challengeClears);
  const selectDeck = useGameStore((s) => s.selectDeck);
  const selectStake = useGameStore((s) => s.selectStake);
  const startNewRun = useGameStore((s) => s.startNewRun);
  const startChallenge = useGameStore((s) => s.startChallenge);
  const setModal = useGameStore((s) => s.setModal);

  const [modeTab, setModeTab] = useState<'standard' | 'challenges'>('standard');
  const [deckId, setDeckId] = useState<StarterDeckId>(savedDeck);
  const [stakeId, setStakeId] = useState<StakeId>(savedStake);
  const [challengeId, setChallengeId] = useState<ChallengeId>(CHALLENGES[0].id);

  const stake = STAKE_BY_ID[stakeId];
  const deck = DECK_BY_ID[deckId];
  const clearedOnDeck = deckClears?.[deckId] ?? [];
  const selectedChallenge = CHALLENGE_BY_ID[challengeId];
  const copy = SETUP_COPY[lang];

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
            <div className="run-setup-title">
              {modeTab === 'standard' ? tr(lang, 'deckStakeSetup') : tr(lang, 'challenges')}
            </div>
            <div className="run-setup-sub">
              {modeTab === 'standard'
                ? `${tr(lang, 'chooseDeck')} · ${tr(lang, 'chooseStake')}`
                : copy.challengeSub}
            </div>
          </div>
          <button type="button" className="px-btn sm" onClick={() => setModal('none')}>
            {copy.cancel}
          </button>
        </div>

        <div className="setup-mode-tabs">
          <button
            type="button"
            data-testid="tab-standard"
            className={`setup-mode-tab ${modeTab === 'standard' ? 'active' : ''}`}
            onClick={() => setModeTab('standard')}
          >
            ◈ {copy.standardTab}
          </button>
          <button
            type="button"
            data-testid="tab-challenges"
            className={`setup-mode-tab ${modeTab === 'challenges' ? 'active challenge-tab' : ''}`}
            onClick={() => setModeTab('challenges')}
          >
            † {copy.challengeTabPrefix} {challengeClears.length}/{CHALLENGES.length})
          </button>
        </div>

        {modeTab === 'standard' ? (
          <>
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
                            style={
                              cleared.includes(s.id)
                                ? { background: s.color, borderColor: s.ringColor }
                                : undefined
                            }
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
              <button type="button" className="px-btn" onClick={() => setModal('none')}>
                {copy.cancel}
              </button>
              <button
                type="button"
                className="px-btn green run-setup-start"
                data-testid="run-setup-start"
                onClick={() => startNewRun(deckId, stakeId)}
              >
                {tr(lang, 'startWithConfig')}
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="challenge-picker-grid">
              {CHALLENGES.map((c) => {
                const cleared = challengeClears.includes(c.id);
                const stars = '★'.repeat(c.difficulty);
                const tags: string[] = [];
                if (c.rules.startMoney !== undefined) tags.push(`$${c.rules.startMoney}`);
                if (c.rules.maxJokers === 0 || c.rules.noShopJokers) tags.push(copy.noJokers);
                if (c.rules.baseDiscards === 0) tags.push(copy.zeroDiscards);
                if (c.rules.noBlindReward) tags.push(copy.noReward);
                if (c.rules.quizTimeLimitMs) tags.push(`${copy.timeLimit} ${Math.round(c.rules.quizTimeLimitMs / 1000)}s`);
                for (const jid of c.startingJokers) {
                  const j = JOKER_BY_ID[jid];
                  if (j) tags.push(`${j.glyph} ${j.zh}`);
                }
                for (const cid of c.startingConsumables) {
                  const con = CONSUMABLE_BY_ID[cid];
                  if (con) tags.push(`${con.glyph} ${con.zh}`);
                }
                for (const vid of c.startingVouchers) {
                  const v = VOUCHER_BY_ID[vid];
                  if (v) tags.push(`${v.glyph} ${v.zh}`);
                }

                return (
                  <button
                    key={c.id}
                    type="button"
                    data-testid={`challenge-${c.id}`}
                    className={`challenge-card-btn ${c.id === challengeId ? 'active' : ''} ${cleared ? 'cleared' : ''}`}
                    style={{ borderColor: c.id === challengeId ? '#f5b935' : c.accent }}
                    onClick={() => setChallengeId(c.id)}
                  >
                    <div className="challenge-card-top">
                      <span className="challenge-card-glyph" style={{ color: c.accent }}>
                        {c.glyph}
                      </span>
                      <div className="challenge-card-titles">
                        <span className="challenge-card-name">
                          {challengeName(c, lang)}
                          {lang !== 'eo' && <span className="deck-card-eo"> {c.eo}</span>}
                        </span>
                        <span className="challenge-card-tag" style={{ color: c.accent }}>
                          {challengeTagline(c, lang)}
                        </span>
                      </div>
                      <div className="challenge-card-meta">
                        <span className="challenge-stars">{stars}</span>
                        {cleared && <span className="challenge-clear-badge">✓</span>}
                      </div>
                    </div>
                    <div className="challenge-card-desc">{challengeDesc(c, lang)}</div>
                    {tags.length > 0 && (
                      <div className="challenge-pills">
                        {tags.slice(0, 4).map((t, idx) => (
                          <span key={idx} className="challenge-pill">
                            {t}
                          </span>
                        ))}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="run-setup-footer">
              <span className="run-setup-picked">
                <span style={{ color: selectedChallenge.accent }}>{selectedChallenge.glyph}</span>{' '}
                {challengeName(selectedChallenge, lang)} ({'★'.repeat(selectedChallenge.difficulty)})
                {challengeClears.includes(selectedChallenge.id) && (
                  <span style={{ color: '#38c26d', marginLeft: 8 }}>{copy.cleared}</span>
                )}
              </span>
              <button type="button" className="px-btn" onClick={() => setModal('none')}>
                {copy.cancel}
              </button>
              <button
                type="button"
                className="px-btn gold run-setup-start"
                data-testid="run-setup-start-challenge"
                onClick={() => startChallenge(challengeId)}
              >
                † {tr(lang, 'startChallenge')}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
