import { useEffect, useRef, useState } from 'react';
import { useGameStore } from '@/engine/runStore';
import { BOSSES, MAX_ANTE, endlessTierName } from '@/engine/blinds';
import { computeFlameLevel, formatBigNum, formatMult } from '@/engine/formatNum';
import { evaluateHand } from '@/engine/evaluateHand';
import { getLeveledRank } from '@/data/planets';
import { getWord } from '@/data/vocab';
import { DECK_BY_ID } from '@/data/decks';
import { STAKE_BY_ID } from '@/data/stakes';
import { CHALLENGE_BY_ID } from '@/data/challenges';
import { tr } from '@/i18n/strings';
import { useRollingNumber } from '@/motion/useRollingNumber';
import { ZamenhofCompanion } from './ZamenhofCompanion';

export function SidebarHud() {
  const ante = useGameStore((s) => s.ante);
  const endless = useGameStore((s) => s.endless);
  const blindIndex = useGameStore((s) => s.blindIndex);
  const blind = useGameStore((s) => s.blind);
  const score = useGameStore((s) => s.score);
  const handsLeft = useGameStore((s) => s.handsLeft);
  const discardsLeft = useGameStore((s) => s.discardsLeft);
  const money = useGameStore((s) => s.money);
  const hand = useGameStore((s) => s.hand);
  const selected = useGameStore((s) => s.selected);
  const handLevels = useGameStore((s) => s.handLevels);
  const playback = useGameStore((s) => s.playback);
  const drawPile = useGameStore((s) => s.drawPile);
  const deck = useGameStore((s) => s.deck);
  const lang = useGameStore((s) => s.save.settings.lang);
  const lowPower = useGameStore((s) => s.save.settings.lowPower);
  const setModal = useGameStore((s) => s.setModal);
  const goTitle = useGameStore((s) => s.goTitle);
  const deckId = useGameStore((s) => s.deckId);
  const stakeId = useGameStore((s) => s.stakeId);
  const challengeId = useGameStore((s) => s.challengeId);
  const vouchers = useGameStore((s) => s.vouchers);
  const tutorialStep = useGameStore((s) => s.tutorialStep);
  const deckDef = DECK_BY_ID[deckId];
  const stakeDef = STAKE_BY_ID[stakeId];
  const challengeDef = challengeId ? CHALLENGE_BY_ID[challengeId] : null;

  const selectedWords = hand.filter((c) => selected.includes(c.uid)).map((c) => getWord(c.wordId));
  const rawPreview = evaluateHand(selectedWords);
  const previewRank = rawPreview ? getLeveledRank(rawPreview.id, handLevels[rawPreview.id] ?? 1) : null;

  const displayChips = playback ? playback.displayChips : previewRank ? previewRank.chips : 0;
  const displayMult = playback ? playback.displayMult : previewRank ? previewRank.mult : 0;
  const activeLevel = playback?.result.rank
    ? handLevels[playback.result.rank.id] ?? 1
    : previewRank
      ? previewRank.level
      : 0;

  const rankTitle = playback
    ? playback.result.rank
      ? lang === 'zh'
        ? playback.result.rank.zh
        : playback.result.rank.name
      : lang === 'en'
        ? 'No Score'
        : lang === 'eo'
          ? 'Neniuj poentoj'
          : '未得分'
    : previewRank
      ? `${lang === 'zh' ? previewRank.zh : previewRank.name}`
      : lang === 'en'
        ? 'Pick 1-4 cards'
        : lang === 'eo'
          ? 'Elektu 1-4 kartojn'
          : '请选择 1-4 张词卡';
  const rankSub = playback
    ? playback.result.rank
      ? playback.result.rank.name
      : ''
    : previewRank
      ? `${previewRank.name} · Lv.${activeLevel}`
      : lang === 'en'
        ? 'Answer to score'
        : lang === 'eo'
          ? 'Respondu por poentoj'
          : '答对词义即可结算';

  const pct = Math.min(100, Math.max(0, (score / Math.max(1, blind.target)) * 100));
  const liveProd = Math.floor(displayChips * displayMult);
  const isScoringLive = Boolean(playback && liveProd > 0);
  const flameLevel = isScoringLive ? computeFlameLevel(liveProd, blind.target, endless, lowPower) : 0;
  const isEndlessBanner = endless || ante > MAX_ANTE;

  const rolledScore = useRollingNumber(score, 280, lowPower);
  const rolledChips = useRollingNumber(displayChips, 220, lowPower);
  const rolledMult = useRollingNumber(displayMult, 220, lowPower);
  const rolledProd = useRollingNumber(liveProd, 260, lowPower);
  const rolledMoney = useRollingNumber(money, 260, lowPower);

  const [scoreSurge, setScoreSurge] = useState(0);
  const [chipsHit, setChipsHit] = useState(0);
  const [multHit, setMultHit] = useState(0);
  const [moneyPop, setMoneyPop] = useState(0);

  const prevScoreRef = useRef(score);
  const prevChipsRef = useRef(displayChips);
  const prevMultRef = useRef(displayMult);
  const prevMoneyRef = useRef(money);

  useEffect(() => {
    if (score > prevScoreRef.current) setScoreSurge((n) => n + 1);
    prevScoreRef.current = score;
  }, [score]);

  useEffect(() => {
    if (displayChips !== prevChipsRef.current && (playback || displayChips > 0)) {
      setChipsHit((n) => n + 1);
    }
    prevChipsRef.current = displayChips;
  }, [displayChips, playback]);

  useEffect(() => {
    if (displayMult !== prevMultRef.current && (playback || displayMult > 0)) {
      setMultHit((n) => n + 1);
    }
    prevMultRef.current = displayMult;
  }, [displayMult, playback]);

  useEffect(() => {
    if (money !== prevMoneyRef.current) setMoneyPop((n) => n + 1);
    prevMoneyRef.current = money;
  }, [money]);

  const challengeLabel = challengeDef
    ? lang === 'en'
      ? challengeDef.en
      : lang === 'eo'
        ? challengeDef.eo
        : challengeDef.zh
    : null;

  return (
    <aside className="px-panel sidebar mobile-hud-compact">
      <div className="sidebar-zamenhof">
        <ZamenhofCompanion compact />
      </div>

      {tutorialStep === null && (challengeDef || (deckDef && stakeDef)) && (
        <div className="run-badge-row">
          {challengeDef ? (
            <>
              <span style={{ color: challengeDef.accent, fontWeight: 800 }}>†</span>
              <span style={{ color: challengeDef.accent, fontWeight: 800 }}>{challengeLabel}</span>
            </>
          ) : (
            <>
              <span style={{ color: deckDef.accent }}>{deckDef.glyph}</span>
              <span>{lang === 'zh' ? deckDef.zh : deckDef.eo}</span>
              <span className="stake-dot" style={{ background: stakeDef.color, borderColor: stakeDef.ringColor }} />
              <span>{lang === 'zh' ? stakeDef.zh : stakeDef.eo}</span>
            </>
          )}
          {vouchers.length > 0 && (
            <span className="voucher-count-pill">
              {lang === 'en' ? 'V' : lang === 'eo' ? 'K' : '券'}×{vouchers.length}
            </span>
          )}
        </div>
      )}

      <div className={`blind-banner ${blind.kind === 'boss' ? 'boss' : ''} ${isEndlessBanner ? 'endless-banner' : ''}`}>
        <div className="blind-tag">
          ANTE {ante > MAX_ANTE ? `${ante} (∞)` : `${ante}/${MAX_ANTE}`} · ROUND {blindIndex + 1}/3
        </div>
        {isEndlessBanner && (
          <div className="endless-tier-pill">∞ {endlessTierName(ante, lang)}</div>
        )}
        <div className="blind-title">
          {lang === 'zh'
            ? blind.zh
            : lang === 'en'
              ? blind.kind === 'small'
                ? 'Small Blind'
                : blind.kind === 'big'
                  ? 'Big Blind'
                  : blind.name
              : blind.name}
        </div>
        <div className="blind-sub-label" style={{ fontSize: 11, color: '#b4bec7' }}>
          {lang === 'zh' ? blind.name : blind.kind === 'boss' ? 'Boss Blind' : blind.name}
        </div>
        {blind.boss && <div className="blind-boss-desc">Boss：{BOSSES[blind.boss].desc}</div>}
      </div>

      <div className="target-box">
        <div className="target-row">
          <span>{tr(lang, 'targetScore')}</span>
          <span className="target-num">{formatBigNum(blind.target)}</span>
        </div>
        <div className="target-row" style={{ marginTop: 4 }}>
          <span>{tr(lang, 'currentScore')}</span>
          <span
            key={scoreSurge > 0 ? `score-${scoreSurge}` : 'score-0'}
            className={`score-num ${scoreSurge > 0 && !lowPower ? 'score-surge' : ''}`}
          >
            {formatBigNum(rolledScore)}
          </span>
        </div>
        <div className="progress-track">
          <div
            className="progress-fill progress-fill-gpu"
            style={{ width: '100%', transformOrigin: 'left center', transform: `scaleX(${pct / 100})` }}
          />
        </div>
      </div>

      <div
        data-fx-id="calc-box"
        className={`calc-box ${playback && !playback.done ? 'hot' : ''} ${
          flameLevel === 3
            ? 'flame-violet'
            : flameLevel === 2
              ? 'flame-blue'
              : flameLevel === 1
                ? 'flame-orange'
                : ''
        }`}
      >
        {flameLevel > 0 && <div className="calc-flames" style={{ opacity: flameLevel === 3 ? 0.62 : 0.42 }} aria-hidden />}
        <div className="calc-rank-name">
          {rankTitle}
          {activeLevel > 1 && (
            <span className="num" style={{ marginLeft: 6, fontSize: 12, color: '#67c8ff' }}>
              Lv.{activeLevel}
            </span>
          )}
        </div>
        <div className="calc-rank-sub">{rankSub}</div>
        <div className="calc-formula">
          <div
            key={`c-${chipsHit}`}
            className={`pill-chips ${chipsHit > 0 && !lowPower ? 'pill-hit-chips' : playback ? 'pill-bump' : ''}`}
          >
            {formatBigNum(rolledChips)}
          </div>
          <span className="pill-x">×</span>
          <div
            key={`m-${multHit}`}
            className={`pill-mult ${multHit > 0 && !lowPower ? 'pill-hit-mult' : playback ? 'pill-bump' : ''}`}
          >
            {formatMult(rolledMult)}
          </div>
        </div>
        {isScoringLive && (
          <div
            className={`calc-live-total num ${
              flameLevel === 3 ? 'supernova' : flameLevel === 2 ? 'mega' : flameLevel === 1 ? 'blaze' : ''
            }`}
          >
            = {formatBigNum(rolledProd)}
          </div>
        )}
      </div>

      <div className="stat-grid">
        <div className="stat-tile">
          <div className="stat-label">{tr(lang, 'hands')}</div>
          <div className="stat-val blue">{handsLeft}</div>
        </div>
        <div className="stat-tile">
          <div className="stat-label">{tr(lang, 'discards')}</div>
          <div className="stat-val red">{discardsLeft}</div>
        </div>
        <div className="stat-tile" data-fx-id="money-tile">
          <div className="stat-label">{tr(lang, 'money')}</div>
          <div
            key={`money-${moneyPop}`}
            className={`stat-val gold ${moneyPop > 0 && !lowPower ? 'money-pop' : ''}`}
          >
            ${rolledMoney}
          </div>
        </div>
        <button
          type="button"
          data-fx-id="deck-tile"
          className="stat-tile stat-tile-btn"
          onClick={() => setModal('deck')}
          title="点击检视完整牌库、花色与词族分布"
        >
          <div className="stat-label">{tr(lang, 'deck')} ▸</div>
          <div className="stat-val">
            {drawPile.length}/{deck.length}
          </div>
        </button>
      </div>

      <div className="sidebar-btns">
        <button className="px-btn sm blue" onClick={() => setModal('vortaro')}>
          {tr(lang, 'dictBtn')}
        </button>
        <button className="px-btn sm" onClick={() => setModal('help')}>
          {tr(lang, 'rankBtn')}
        </button>
        <button className="px-btn sm" onClick={() => setModal('settings')}>
          {tr(lang, 'settingsBtn')}
        </button>
        <button className="px-btn sm red" onClick={goTitle}>
          {tr(lang, 'homeBtn')}
        </button>
      </div>
    </aside>
  );
}
