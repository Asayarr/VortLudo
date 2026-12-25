import { useState } from 'react';
import { useGameStore } from '@/engine/runStore';
import { ALL_THEMES, getAllVocab } from '@/data/vocab';
import { JOKERS } from '@/data/jokers';
import { VOUCHERS } from '@/data/vouchers';
import { DECK_BY_ID } from '@/data/decks';
import { STAKE_BY_ID, STAKE_ORDER } from '@/data/stakes';
import { ACHIEVEMENTS } from '@/data/achievements';
import { CHALLENGES } from '@/data/challenges';
import { RunSetupModal } from './RunSetupModal';
import { themeLabel, tr } from '@/i18n/strings';
import { computeFanSlot } from '@/motion/spring';
import type { Lang } from '@/types/game';
import { WordCard } from './WordCard';
import { ZamenhofCompanion } from './ZamenhofCompanion';

const SHOWCASE = [
  { uid: 'demo1', wordId: 'stelo', edition: 'polychrome' as const, enhancement: 'glass' as const },
  { uid: 'demo2', wordId: 'verda', edition: 'holo' as const, enhancement: 'none' as const },
  { uid: 'demo3', wordId: 'lerni', edition: 'foil' as const, enhancement: 'steel' as const },
  { uid: 'demo4', wordId: 'kune', edition: 'base' as const, enhancement: 'gold' as const },
];

const TITLE_COPY: Record<
  Lang,
  {
    configBtn: string;
    trophiesBtn: string;
    recBadge: string;
    footerStats: (jokers: number, vouchers: number, challenges: number, words: number, runs: number, bestHand: number) => string;
  }
> = {
  zh: {
    configBtn: '牌组 / 筹码 / 挑战',
    trophiesBtn: '成就 · 皮肤',
    recBadge: '★推荐',
    footerStats: (j, v, ch, w, runs, best) =>
      `♠ 名词 -o · ♥ 形容词 -a · ♣ 动词 -i · ♦ 副词 -e · 6 牌组 · 5 筹码 · ${ch} 挑战 · ${j} 小丑 · ${v} 优惠券 · ${w} 词条${
        runs > 0 ? `（已游玩 ${runs} 局 · 最高单手 ${best} 分）` : ''
      }`,
  },
  en: {
    configBtn: 'Deck / Stake / Challenges',
    trophiesBtn: 'Trophies · Skins',
    recBadge: '★New',
    footerStats: (j, v, ch, w, runs, best) =>
      `♠ Noun -o · ♥ Adj -a · ♣ Verb -i · ♦ Adv -e · 6 Decks · 5 Stakes · ${ch} Challenges · ${j} Jokers · ${v} Vouchers · ${w} Words${
        runs > 0 ? ` (${runs} runs · Best hand ${best})` : ''
      }`,
  },
  eo: {
    configBtn: 'Kartaro / Veto / Defioj',
    trophiesBtn: 'Atingoj · Haŭtoj',
    recBadge: '★Nova',
    footerStats: (j, v, ch, w, runs, best) =>
      `♠ Subst -o · ♥ Adj -a · ♣ Verb -i · ♦ Adv -e · 6 Kartaroj · 5 Vetoj · ${ch} Defioj · ${j} Ĵokeroj · ${v} Kuponoj · ${w} Vortoj${
        runs > 0 ? ` (${runs} ludoj · Plej bona mano ${best})` : ''
      }`,
  },
};

export function TitleScreen() {
  const startNewRun = useGameStore((s) => s.startNewRun);
  const startTutorial = useGameStore((s) => s.startTutorial);
  const setModal = useGameStore((s) => s.setModal);
  const stats = useGameStore((s) => s.save.stats);
  const tutorialCompleted = useGameStore((s) => s.save.tutorialCompleted);
  const achievements = useGameStore((s) => s.save.achievements);
  const lang = useGameStore((s) => s.save.settings.lang);
  const lowPower = useGameStore((s) => s.save.settings.lowPower);
  const modal = useGameStore((s) => s.modal);
  const selectedDeck = useGameStore((s) => s.save.selectedDeck);
  const selectedStake = useGameStore((s) => s.save.selectedStake);
  const deckClears = useGameStore((s) => s.save.deckClears);
  const deckDef = DECK_BY_ID[selectedDeck];
  const stakeDef = STAKE_BY_ID[selectedStake];
  const clearedList = deckClears?.[selectedDeck] ?? [];
  const bestStakeId = [...STAKE_ORDER].reverse().find((id) => clearedList.includes(id));
  const bestStake = bestStakeId ? STAKE_BY_ID[bestStakeId] : null;
  const enabledThemes = useGameStore((s) => s.save.enabledThemes);
  const toggleTheme = useGameStore((s) => s.toggleTheme);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const copy = TITLE_COPY[lang];

  return (
    <main className="title-screen">
      <ZamenhofCompanion />
      <div>
        <h1 className="title-logo">VORTLUDO</h1>
        <div className="title-sub">{tr(lang, 'brandSub')}</div>
      </div>

      <div className="title-cards-preview">
        {SHOWCASE.map((c, i) => {
          const slot = computeFanSlot(i, SHOWCASE.length, hoveredIdx);
          return (
            <WordCard
              key={c.uid}
              card={c}
              revealZh
              flipOnMount
              dealDelayMs={i * 95}
              lowPower={lowPower}
              fxId={`title-card-${c.uid}`}
              fanAngle={slot.angleDeg * 1.4}
              fanOffsetY={slot.offsetY * 1.15}
              hoverNudgeX={slot.nudgeX}
              onHoverChange={(hovering) =>
                setHoveredIdx((prev) => (hovering ? i : prev === i ? null : prev))
              }
            />
          );
        })}
      </div>

      <div className="run-config-bar">
        <span className="run-config-pill" style={{ borderColor: deckDef.accent }}>
          <span style={{ color: deckDef.accent, fontWeight: 800 }}>{deckDef.glyph}</span>
          {lang === 'zh' ? deckDef.zh : deckDef.eo}
          {bestStake && (
            <span
              className="stake-dot mini on"
              style={{ background: bestStake.color, borderColor: bestStake.ringColor }}
              title={`最高通关：${bestStake.zh}`}
            />
          )}
        </span>
        <span className="run-config-pill" style={{ borderColor: stakeDef.ringColor }}>
          <span className="stake-dot" style={{ background: stakeDef.color, borderColor: stakeDef.ringColor }} />
          {lang === 'zh' ? stakeDef.zh : stakeDef.eo}
        </span>
        <button className="px-btn sm blue" data-testid="open-run-setup" onClick={() => setModal('run_setup')}>
          {copy.configBtn}
        </button>
      </div>

      <div className="title-main-actions" style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
        <button className="px-btn green" style={{ fontSize: 20, padding: '12px 32px' }} onClick={() => startNewRun()}>
          {tr(lang, 'startRun')}
        </button>
        <button
          className={`px-btn gold ${!tutorialCompleted ? 'tut-glow' : ''}`}
          style={{ fontSize: 17, padding: '12px 22px' }}
          onClick={startTutorial}
          title="柴门霍夫亲授 2 分钟实操新手牌局（不计入正式统计）"
        >
          {tr(lang, 'startTutorial')}
          {!tutorialCompleted && <span style={{ fontSize: 11, marginLeft: 6 }}>{copy.recBadge}</span>}
        </button>
        <button className="px-btn blue" onClick={() => setModal('vortaro')}>
          {tr(lang, 'vortaro')}
        </button>
        <button
          className="px-btn gold"
          data-testid="open-trophies"
          onClick={() => setModal('trophies')}
        >
          {copy.trophiesBtn}{' '}
          <span className="num" style={{ fontSize: 12, marginLeft: 4 }}>
            ★ {achievements.length}/{ACHIEVEMENTS.length}
          </span>
        </button>
        <button className="px-btn" onClick={() => setModal('help')}>
          {tr(lang, 'handDemo')}
        </button>
      </div>

      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'center', maxWidth: 680 }}>
        <span style={{ fontSize: 12, color: '#b4bec7', alignSelf: 'center', marginRight: 4 }}>
          {tr(lang, 'enabledThemes')}
        </span>
        {ALL_THEMES.map((t) => {
          const on = enabledThemes.includes(t);
          return (
            <button key={t} className={`px-btn sm ${on ? 'blue' : ''}`} onClick={() => toggleTheme(t)}>
              {on ? '✓ ' : ''}
              {themeLabel(lang, t)}
            </button>
          );
        })}
      </div>

      <div className="title-footer-meta" style={{ fontSize: 12, color: '#cbd5df', maxWidth: 660, lineHeight: 1.6 }}>
        {copy.footerStats(
          JOKERS.length,
          VOUCHERS.length,
          CHALLENGES.length,
          getAllVocab().length,
          stats.runs,
          stats.bestHand,
        )}
      </div>
      {modal === 'run_setup' && <RunSetupModal />}
    </main>
  );
}
