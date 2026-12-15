import { useState, type CSSProperties, type MouseEvent } from 'react';
import type { CardInstance } from '@/types/game';
import { getWord, THEME_ZH } from '@/data/vocab';
import { SUITS, labelParts } from '@/engine/morphology';
import { cardChips } from '@/engine/scoring';
import { PixelIcon } from './PixelIcon';
import { sfx } from '@/audio/sfx';

interface WordCardProps {
  card: CardInstance;
  selected?: boolean;
  activeScore?: boolean;
  fizzled?: boolean;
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

export function WordCard({
  card,
  selected = false,
  activeScore = false,
  fizzled = false,
  revealZh = false,
  hotkey,
  fanAngle = 0,
  fanOffsetY = 0,
  onClick,
}: WordCardProps) {
  const word = getWord(card.wordId);
  const suit = SUITS[word.pos];
  const parts = labelParts(word.parts, word.root);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  const onMove = (e: MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - r.left) / r.width - 0.5;
    const ny = (e.clientY - r.top) / r.height - 0.5;
    setTilt({ rx: -ny * 16, ry: nx * 16 });
  };

  const baseTransform = `perspective(600px) translateY(${fanOffsetY}px) rotate(${fanAngle}deg) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`;
  const style: CSSProperties = selected ? {} : { transform: baseTransform };

  return (
    <div
      className={[
        'word-card',
        card.edition !== 'base' ? card.edition : '',
        selected ? 'selected' : '',
        activeScore ? 'active-score' : '',
        fizzled ? 'fizzled' : '',
      ].join(' ')}
      style={style}
      onMouseEnter={() => sfx.hover()}
      onMouseMove={onMove}
      onMouseLeave={() => setTilt({ rx: 0, ry: 0 })}
      onClick={onClick}
      title={`${word.eo} (${suit.zh} · ${THEME_ZH[word.theme]})`}
    >
      <div className="card-head">
        <span className="card-suit" style={{ color: suit.color }}>
          {suit.symbol} {suit.ending}
        </span>
        <span className="card-chips-tag">+{cardChips(word)}</span>
      </div>

      {card.edition !== 'base' && <span className="edition-badge">{EDITION_LABEL[card.edition]}</span>}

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
