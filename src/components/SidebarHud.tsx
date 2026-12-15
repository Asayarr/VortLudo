import { useGameStore } from '@/engine/runStore';
import { BOSSES, MAX_ANTE } from '@/engine/blinds';
import { evaluateHand } from '@/engine/evaluateHand';
import { getLeveledRank } from '@/data/planets';
import { getWord } from '@/data/vocab';
import { tr } from '@/i18n/strings';
import { ZamenhofCompanion } from './ZamenhofCompanion';

export function SidebarHud() {
  const ante = useGameStore((s) => s.ante);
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
  const setModal = useGameStore((s) => s.setModal);
  const goTitle = useGameStore((s) => s.goTitle);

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
      ? playback.result.rank.zh
      : '未得分'
    : previewRank
      ? `${lang === 'eo' ? previewRank.name : previewRank.zh}`
      : lang === 'eo'
        ? 'Elektu 1-4 kartojn'
        : '请选择 1-4 张词卡';
  const rankSub = playback
    ? playback.result.rank
      ? playback.result.rank.name
      : ''
    : previewRank
      ? `${previewRank.name} · Lv.${activeLevel}`
      : lang === 'eo'
        ? 'Respondu por poentoj'
        : '答对词义即可结算';

  const pct = Math.min(100, Math.round((score / Math.max(1, blind.target)) * 100));

  return (
    <aside className="px-panel sidebar">
      <ZamenhofCompanion compact />

      <div className={`blind-banner ${blind.kind === 'boss' ? 'boss' : ''}`}>
        <div className="blind-tag">
          ANTE {ante > MAX_ANTE ? `${ante} (∞)` : `${ante}/${MAX_ANTE}`} · ROUND {blindIndex + 1}/3
        </div>
        <div className="blind-title">{lang === 'eo' ? blind.name : blind.zh}</div>
        <div style={{ fontSize: 11, color: '#b4bec7' }}>{lang === 'eo' ? blind.zh : blind.name}</div>
        {blind.boss && <div className="blind-boss-desc">Boss：{BOSSES[blind.boss].desc}</div>}
      </div>

      <div className="target-box">
        <div className="target-row">
          <span>{tr(lang, 'targetScore')}</span>
          <span className="target-num">{blind.target}</span>
        </div>
        <div className="target-row" style={{ marginTop: 4 }}>
          <span>{tr(lang, 'currentScore')}</span>
          <span className="score-num">{score}</span>
        </div>
        <div className="progress-track">
          <div className="progress-fill" style={{ width: `${pct}%` }} />
        </div>
      </div>

      <div className={`calc-box ${playback && !playback.done ? 'hot' : ''}`}>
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
          <div className="pill-chips">{displayChips}</div>
          <span className="pill-x">×</span>
          <div className="pill-mult">{displayMult}</div>
        </div>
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
        <div className="stat-tile">
          <div className="stat-label">{tr(lang, 'money')}</div>
          <div className="stat-val gold">${money}</div>
        </div>
        <div className="stat-tile">
          <div className="stat-label">{tr(lang, 'deck')}</div>
          <div className="stat-val">
            {drawPile.length}/{deck.length}
          </div>
        </div>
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
