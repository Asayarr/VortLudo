import { useGameStore } from '@/engine/runStore';
import { WordCard } from './WordCard';

const SHOWCASE = [
  { uid: 'demo1', wordId: 'stelo', edition: 'polychrome' as const },
  { uid: 'demo2', wordId: 'verda', edition: 'holo' as const },
  { uid: 'demo3', wordId: 'lerni', edition: 'foil' as const },
  { uid: 'demo4', wordId: 'kune', edition: 'base' as const },
];

export function TitleScreen() {
  const startNewRun = useGameStore((s) => s.startNewRun);
  const setModal = useGameStore((s) => s.setModal);
  const stats = useGameStore((s) => s.save.stats);

  return (
    <main className="title-screen">
      <div>
        <h1 className="title-logo">VORTLUDO</h1>
        <div className="title-sub">ESPERANTA KARTO-LUDO · 世界语小丑牌 Demo</div>
      </div>

      <div className="title-cards-preview">
        {SHOWCASE.map((c, i) => (
          <WordCard
            key={c.uid}
            card={c}
            revealZh
            fanAngle={(i - 1.5) * 6}
            fanOffsetY={Math.abs(i - 1.5) * 6}
          />
        ))}
      </div>

      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
        <button className="px-btn green" style={{ fontSize: 20, padding: '12px 32px' }} onClick={startNewRun}>
          开始新牌局 (EKI!)
        </button>
        <button className="px-btn blue" onClick={() => setModal('vortaro')}>
          词典图鉴
        </button>
        <button className="px-btn" onClick={() => setModal('help')}>
          玩法与牌型
        </button>
      </div>

      <div style={{ fontSize: 12, color: '#cbd5df', maxWidth: 540, lineHeight: 1.6 }}>
        ♠ 名词 -o · ♥ 形容词 -a · ♣ 动词 -i · ♦ 副词 -e。凑齐牌型出牌答题，用词缀小丑叠加倍率攻克 Ante 1-3！
        {stats.runs > 0 && `（已游玩 ${stats.runs} 局 · 最高单手 ${stats.bestHand} 分）`}
      </div>
    </main>
  );
}
