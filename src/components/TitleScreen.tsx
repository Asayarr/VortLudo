import { useState } from 'react';
import { useGameStore } from '@/engine/runStore';
import { ALL_THEMES, THEME_ZH, getAllVocab } from '@/data/vocab';
import { JOKERS } from '@/data/jokers';
import { tr } from '@/i18n/strings';
import { computeFanSlot } from '@/motion/spring';
import { WordCard } from './WordCard';
import { ZamenhofCompanion } from './ZamenhofCompanion';

const SHOWCASE = [
  { uid: 'demo1', wordId: 'stelo', edition: 'polychrome' as const, enhancement: 'glass' as const },
  { uid: 'demo2', wordId: 'verda', edition: 'holo' as const, enhancement: 'none' as const },
  { uid: 'demo3', wordId: 'lerni', edition: 'foil' as const, enhancement: 'steel' as const },
  { uid: 'demo4', wordId: 'kune', edition: 'base' as const, enhancement: 'gold' as const },
];

export function TitleScreen() {
  const startNewRun = useGameStore((s) => s.startNewRun);
  const startTutorial = useGameStore((s) => s.startTutorial);
  const setModal = useGameStore((s) => s.setModal);
  const stats = useGameStore((s) => s.save.stats);
  const tutorialCompleted = useGameStore((s) => s.save.tutorialCompleted);
  const lang = useGameStore((s) => s.save.settings.lang);
  const lowPower = useGameStore((s) => s.save.settings.lowPower);
  const enabledThemes = useGameStore((s) => s.save.enabledThemes);
  const toggleTheme = useGameStore((s) => s.toggleTheme);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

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

      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
        <button className="px-btn green" style={{ fontSize: 20, padding: '12px 32px' }} onClick={startNewRun}>
          {tr(lang, 'startRun')}
        </button>
        <button
          className={`px-btn gold ${!tutorialCompleted ? 'tut-glow' : ''}`}
          style={{ fontSize: 17, padding: '12px 22px' }}
          onClick={startTutorial}
          title="柴门霍夫亲授 2 分钟实操新手牌局（不计入正式统计）"
        >
          {tr(lang, 'startTutorial')}
          {!tutorialCompleted && <span style={{ fontSize: 11, marginLeft: 6 }}>★推荐</span>}
        </button>
        <button className="px-btn blue" onClick={() => setModal('vortaro')}>
          {tr(lang, 'vortaro')}
        </button>
        <button className="px-btn" onClick={() => setModal('help')}>
          {tr(lang, 'handDemo')}
        </button>
      </div>

      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'center', maxWidth: 640 }}>
        <span style={{ fontSize: 12, color: '#b4bec7', alignSelf: 'center', marginRight: 4 }}>
          {tr(lang, 'enabledThemes')}
        </span>
        {ALL_THEMES.map((t) => {
          const on = enabledThemes.includes(t);
          return (
            <button key={t} className={`px-btn sm ${on ? 'blue' : ''}`} onClick={() => toggleTheme(t)}>
              {on ? '✓ ' : ''}
              {THEME_ZH[t]}
            </button>
          );
        })}
      </div>

      <div style={{ fontSize: 12, color: '#cbd5df', maxWidth: 620, lineHeight: 1.6 }}>
        ♠ 名词 -o · ♥ 形容词 -a · ♣ 动词 -i · ♦ 副词 -e · {getAllVocab().length} 词条 · {JOKERS.length} 张词缀小丑 · 45 关联词矩阵 · Ante 1-8 + 无尽
        {stats.runs > 0 && `（已游玩 ${stats.runs} 局 · 最高单手 ${stats.bestHand} 分）`}
      </div>
    </main>
  );
}
