import { useState, type CSSProperties, type MouseEvent } from 'react';
import type { CardEnhancement, CardInstance, ScoreTone } from '@/types/game';
import { getWord, THEME_ZH } from '@/data/vocab';
import { SUITS, labelParts } from '@/engine/morphology';
import { cardChips } from '@/engine/scoring';
import { PixelIcon } from './PixelIcon';
import { sfx } from '@/audio/sfx';

export interface PopBadge {
  text: string;
  tone: ScoreTone;
  key: number;
}

interface WordCardProps {
  card: CardInstance;
  selected?: boolean;
  activeScore?: boolean;
  fizzled?: boolean;
  shattered?: boolean;
  dimmed?: boolean;
  tutorialGlow?: boolean;
  popBadge?: PopBadge | null;
  revealZh?: boolean;
  hotkey?: number;
  fanAngle?: number;
  fanOffsetY?: number;
  onClick?: () => void;
}

const EDITION_LABEL = {
  base: '',
  foil: '闪箔 +50',
  holo: '全息 +10',
  polychrome: '多彩 ×1.5',
};

const ENHANCEMENT_LABEL: Record<CardEnhancement, string> = {
  none: '',
  glass: '◇玻璃',
  steel: '▣钢铁',
  gold: '★黄金',
  lucky: '✦幸运',
};

const ENHANCEMENT_TIP: Record<CardEnhancement, string> = {
  none: '',
  glass: '玻璃卡：答对 ×2 倍率（答错必碎 / 答对 25% 碎裂）',
  steel: '钢铁卡：留在手牌中每次结算触发 ×1.5 倍率',
  gold: '黄金卡：留在手牌中过关时额外 +$3',
  lucky: '幸运卡：答对时 35% 给 +15 倍率、20% 给 +$4',
};

export function WordCard({
  card,
  selected = false,
  activeScore = false,
  fizzled = false,
  shattered = false,
  dimmed = false,
  tutorialGlow = false,
  popBadge = null,
  revealZh = false,
  hotkey,
  fanAngle = 0,
  fanOffsetY = 0,
  onClick,
}: WordCardProps) {
  const word = getWord(card.wordId);
  const suit = SUITS[word.pos];
  const parts = labelParts(word.parts, word.root);
  const enh: CardEnhancement = card.enhancement ?? 'none';
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, mx: 50, my: 50 });

  const onMove = (e: MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const px = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
    const py = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
    setTilt({ rx: -(py - 0.5) * 18, ry: (px - 0.5) * 18, mx: Math.round(px * 100), my: Math.round(py * 100) });
  };

  const baseTransform = `perspective(600px) translateY(${fanOffsetY}px) rotate(${fanAngle}deg) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`;
  const style = {
    ...(selected || activeScore ? {} : { transform: baseTransform }),
    '--mx': `${tilt.mx}%`,
    '--my': `${tilt.my}%`,
  } as CSSProperties;

  return (
    <div
      className={[
        'word-card',
        card.edition !== 'base' ? card.edition : '',
        enh !== 'none' ? `enh-${enh}` : '',
        selected ? 'selected' : '',
        activeScore ? 'active-score' : '',
        fizzled ? 'fizzled' : '',
        shattered ? 'shattered' : '',
        dimmed ? 'dimmed' : '',
        tutorialGlow ? 'tut-glow' : '',
      ].join(' ')}
      style={style}
      onMouseEnter={() => sfx.hover()}
      onMouseMove={onMove}
      onMouseLeave={() => setTilt({ rx: 0, ry: 0, mx: 50, my: 50 })}
      onClick={onClick}
      title={`${word.eo} (${suit.zh} · ${THEME_ZH[word.theme]}${enh !== 'none' ? ` · ${ENHANCEMENT_TIP[enh]}` : ''})`}
    >
      {popBadge && (
        <div key={popBadge.key} className={`card-pop-badge tone-${popBadge.tone}`}>
          {popBadge.text}
        </div>
      )}

      {card.edition !== 'base' && (
        <>
          <div className="card-fx-layer" aria-hidden />
          <div className="card-fx-glare" aria-hidden />
        </>
      )}

      {enh !== 'none' && <div className={`enh-texture enh-tex-${enh}`} aria-hidden />}

      <div className="card-head">
        <span className="card-suit" style={{ color: suit.color }}>
          {suit.symbol} {suit.ending}
        </span>
        <span className="card-chips-tag">+{cardChips(word)}</span>
      </div>

      {card.edition !== 'base' && (
        <span className={`edition-badge ed-${card.edition}`}>{EDITION_LABEL[card.edition]}</span>
      )}

      {enh !== 'none' && <span className={`enh-badge enh-b-${enh}`}>{ENHANCEMENT_LABEL[enh]}</span>}

      <div className="card-icon-wrap">
        <PixelIcon name={word.icon} color={suit.color} />
      </div>

      <div className="card-word">
        {parts.map((p, i) => (
          <span key={i} className={`part-${p.role}`}>
            {p.text}
          </span>
        ))}
      </div>

      <div className="card-foot">
        <span>{revealZh ? word.zh : THEME_ZH[word.theme]}</span>
        <span>{suit.zh}</span>
      </div>

      {hotkey !== undefined && <span className="card-hotkey">{hotkey}</span>}
    </div>
  );
}
