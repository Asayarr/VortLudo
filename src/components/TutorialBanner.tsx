import { TUTORIAL_META } from '@/engine/tutorial';
import { useGameStore } from '@/engine/runStore';

export function TutorialBanner() {
  const step = useGameStore((s) => s.tutorialStep);
  const exitTutorial = useGameStore((s) => s.exitTutorial);

  if (!step) return null;
  const meta = TUTORIAL_META[step];

  return (
    <div className="tutorial-banner">
      <div className="tutorial-step-pill num">
        教程 {meta.index}/{meta.total}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 13, fontWeight: 800, color: '#f5b935' }}>{meta.title}</div>
        <div style={{ fontSize: 12, color: '#edf3f8', lineHeight: 1.35 }}>{meta.hint}</div>
      </div>
      <button className="px-btn sm" onClick={exitTutorial} title="随时退出新手教程回到主页">
        退出教程
      </button>
    </div>
  );
}
