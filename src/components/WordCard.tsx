import { useState, type AnimationEvent, type CSSProperties } from 'react';
import type { CardEnhancement, CardInstance, ScoreTone } from '@/types/game';
import { SEAL_BY_ID, sealDesc, sealName } from '@/data/seals';
import { getWord } from '@/data/vocab';
import { getWordMeaning } from '@/data/vocabI18n';
import { posLabel, themeLabel } from '@/i18n/strings';
import { useGameStore } from '@/engine/runStore';
import { SUITS, labelParts } from '@/engine/morphology';
import { cardChips } from '@/engine/scoring';
import { PixelIcon } from './PixelIcon';
import { sfx } from '@/audio/sfx';
import { useCardPhysics } from '@/motion/useCardPhysics';

export interface PopBadge {
  text: string;
  tone: ScoreTone;
  key: number;
}

export interface WordCardProps {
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
  dealDelayMs?: number;
  flipOnMount?: boolean;
  hoverNudgeX?: number;
  discarding?: boolean;
  dragging?: boolean;
  juiceKey?: number;
  fxId?: string;
  lowPower?: boolean;
  onHoverChange?: (hovering: boolean) => void;
}

const EDITION_LABEL: Record<'zh' | 'en' | 'eo', Record<'base' | 'foil' | 'holo' | 'polychrome', string>> = {
  zh: { base: '', foil: '闪箔 +50', holo: '全息 +10', polychrome: '多彩 ×1.5' },
  en: { base: '', foil: 'Foil +50', holo: 'Holo +10', polychrome: 'Poly ×1.5' },
  eo: { base: '', foil: 'Folio +50', holo: 'Holo +10', polychrome: 'Poli ×1.5' },
};

const ENHANCEMENT_LABEL: Record<'zh' | 'en' | 'eo', Record<CardEnhancement, string>> = {
  zh: { none: '', glass: '◇玻璃', steel: '▣钢铁', gold: '★黄金', lucky: '✦幸运' },
  en: { none: '', glass: '◇Glass', steel: '▣Steel', gold: '★Gold', lucky: '✦Lucky' },
  eo: { none: '', glass: '◇Vitro', steel: '▣Ŝtalo', gold: '★Oro', lucky: '✦Ŝanco' },
};

const SHORT_POS: Record<'zh' | 'en' | 'eo', Record<'noun' | 'adj' | 'verb' | 'adv', string>> = {
  zh: { noun: '名词', adj: '形容词', verb: '动词', adv: '副词' },
  en: { noun: 'Noun', adj: 'Adj', verb: 'Verb', adv: 'Adv' },
  eo: { noun: 'Nom', adj: 'Adj', verb: 'Verb', adv: 'Adv' },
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
  dealDelayMs,
  flipOnMount = false,
  hoverNudgeX = 0,
  discarding = false,
  dragging = false,
  juiceKey = 0,
  fxId,
  lowPower = false,
  onHoverChange,
}: WordCardProps) {
  const lang = useGameStore((s) => s.save.settings.lang);
  const word = getWord(card.wordId);
  const suit = SUITS[word.pos];
  const parts = labelParts(word.parts, word.root);
  const enh: CardEnhancement = card.enhancement ?? 'none';
  const seal = card.seal && card.seal !== 'none' ? card.seal : null;

  const [dealActive, setDealActive] = useState<boolean>(
    () => dealDelayMs !== undefined && !lowPower,
  );
  const [flipActive, setFlipActive] = useState<boolean>(() => flipOnMount && !lowPower);

  const { cardRef, onMouseEnter, onMouseMove, onMouseLeave } = useCardPhysics({
    seed: card.uid,
    fanAngle: dragging ? 0 : fanAngle,
    fanOffsetY: dragging ? 0 : fanOffsetY,
    hoverNudgeX: dragging ? 0 : hoverNudgeX,
    selected: dragging ? false : selected,
    activeScore: dragging ? false : activeScore,
    fizzled,
    shattered,
    juiceKey,
    lowPower,
    onHoverChange: dragging ? undefined : onHoverChange,
  });

  const showDealing = dealActive && !lowPower && !discarding;
  const showFlipping = flipActive && !lowPower;

  const delayStyle =
    dealDelayMs !== undefined
      ? ({ '--deal-delay': `${Math.max(0, dealDelayMs)}ms` } as CSSProperties)
      : undefined;

  const handleMouseEnter = () => {
    if (dragging) return;
    sfx.hover();
    onMouseEnter();
  };

  const handleWrapAnimEnd = (e: AnimationEvent<HTMLDivElement>) => {
    if (e.animationName === 'balatroCardDeal') {
      setDealActive(false);
    }
  };

  const handleFlipAnimEnd = (e: AnimationEvent<HTMLDivElement>) => {
    if (e.animationName === 'balatroCardFlip') {
      setFlipActive(false);
    }
  };

  const footLeft = revealZh ? getWordMeaning(word, lang) : themeLabel(lang, word.theme);
  const footRight = SHORT_POS[lang][word.pos];
  const fullPos = posLabel(lang, word.pos);

  return (
    <div
      className={[
        'word-card-wrap',
        showDealing ? 'is-dealing' : '',
        discarding ? 'is-discarding' : '',
        dragging ? 'is-dragging' : '',
        selected ? 'is-selected' : '',
        activeScore ? 'is-active-score' : '',
      ]
        .filter(Boolean)
        .join(' ')}
      style={delayStyle}
      onAnimationEnd={handleWrapAnimEnd}
    >
      <div className="word-card-scene">
        <div
          className={['word-card-flipper', showFlipping ? 'is-flipping' : '']
            .filter(Boolean)
            .join(' ')}
          style={delayStyle}
          onAnimationEnd={handleFlipAnimEnd}
        >
          <div
            ref={cardRef}
            data-physics="1"
            data-fx-id={fxId}
            className={[
              'word-card',
              card.edition !== 'base' ? card.edition : '',
              enh !== 'none' ? `enh-${enh}` : '',
              seal ? `has-seal seal-${seal}` : '',
              selected ? 'selected' : '',
              activeScore ? 'active-score' : '',
              fizzled ? 'fizzled' : '',
              shattered ? 'shattered' : '',
              dimmed ? 'dimmed' : '',
              tutorialGlow ? 'tut-glow' : '',
            ]
              .filter(Boolean)
              .join(' ')}
            onMouseEnter={handleMouseEnter}
            onMouseMove={dragging ? undefined : onMouseMove}
            onMouseLeave={dragging ? undefined : onMouseLeave}
            onClick={onClick}
            title={`${word.eo} (${fullPos} · ${themeLabel(lang, word.theme)}${enh !== 'none' ? ` · ${ENHANCEMENT_TIP[enh]}` : ''}${seal ? ` · ${sealName(seal, lang)}: ${sealDesc(seal, lang)}` : ''})`}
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
              <span className={`edition-badge ed-${card.edition}`}>
                {EDITION_LABEL[lang][card.edition]}
              </span>
            )}

            {enh !== 'none' && (
              <span className={`enh-badge enh-b-${enh}`}>{ENHANCEMENT_LABEL[lang][enh]}</span>
            )}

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
              <span className="card-foot-meaning">{footLeft}</span>
              <span className="card-foot-pos">{footRight}</span>
            </div>

            {hotkey !== undefined && <span className="card-hotkey">{hotkey}</span>}

            {seal && (
              <div
                className={`card-seal-stamp seal-${seal}`}
                title={`${sealName(seal, lang)}: ${sealDesc(seal, lang)}`}
                aria-label={sealName(seal, lang)}
              >
                {SEAL_BY_ID[seal].glyph}
              </div>
            )}
          </div>

          {showFlipping && (
            <div className="word-card-back" aria-hidden>
              <div className="word-card-back-inner">
                <div className="word-card-back-diamond" />
                <div className="word-card-back-star">★</div>
                <div className="word-card-back-label">VORTLUDO</div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
