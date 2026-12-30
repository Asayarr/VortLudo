import { useMemo, useState } from 'react';
import type { CardInstance, PartOfSpeech } from '@/types/game';
import { getWord } from '@/data/vocab';
import { SEAL_BY_ID, sealShort } from '@/data/seals';
import { SUITS } from '@/engine/morphology';
import { useGameStore } from '@/engine/runStore';

const ENH_TAG: Record<string, { label: string; color: string }> = {
  glass: { label: '玻璃 ×2', color: '#9be7ff' },
  steel: { label: '钢铁 ×1.5', color: '#cfdbe6' },
  gold: { label: '黄金 +$3', color: '#f5b935' },
  lucky: { label: '幸运', color: '#58e091' },
};

const ED_TAG: Record<string, { label: string; color: string }> = {
  foil: { label: '闪箔', color: '#8ad8ff' },
  holo: { label: '全息', color: '#ff8fe0' },
  polychrome: { label: '多彩', color: '#ffd966' },
};

export function DeckModal() {
  const modal = useGameStore((s) => s.modal);
  const setModal = useGameStore((s) => s.setModal);
  const deck = useGameStore((s) => s.deck);
  const hand = useGameStore((s) => s.hand);
  const drawPile = useGameStore((s) => s.drawPile);
  const lang = useGameStore((s) => s.save.settings.lang);
  const [groupBy, setGroupBy] = useState<'root' | 'pos'>('root');

  const stats = useMemo(() => {
    const suitCounts: Record<PartOfSpeech, number> = { noun: 0, adj: 0, verb: 0, adv: 0 };
    const rootMap = new Map<string, CardInstance[]>();
    let enhanced = 0;
    let editions = 0;
    let sealed = 0;
    for (const c of deck) {
      const w = getWord(c.wordId);
      suitCounts[w.pos] += 1;
      const arr = rootMap.get(w.root) ?? [];
      arr.push(c);
      rootMap.set(w.root, arr);
      if (c.enhancement && c.enhancement !== 'none') enhanced += 1;
      if (c.edition !== 'base') editions += 1;
      if (c.seal && c.seal !== 'none') sealed += 1;
    }
    const bigRoots = [...rootMap.entries()]
      .filter(([, arr]) => arr.length >= 3)
      .sort((a, b) => b[1].length - a[1].length);
    return { suitCounts, rootMap, bigRoots, enhanced, editions, sealed };
  }, [deck]);

  if (modal !== 'deck') return null;

  const handSet = new Set(hand.map((c) => c.uid));
  const drawSet = new Set(drawPile.map((c) => c.uid));
  const zoneOf = (uid: string) => (handSet.has(uid) ? '手牌' : drawSet.has(uid) ? '抽牌堆' : '弃牌堆');

  const groups: { title: string; cards: CardInstance[] }[] =
    groupBy === 'root'
      ? [...stats.rootMap.entries()]
          .sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]))
          .map(([root, cards]) => ({
            title: `词根 ${root}- (${cards.length} 张${cards.length >= 3 ? ' · 词族主力!' : ''})`,
            cards,
          }))
      : (['noun', 'adj', 'verb', 'adv'] as PartOfSpeech[]).map((pos) => ({
          title: `${SUITS[pos].symbol} ${SUITS[pos].zh} ${SUITS[pos].ending} (${stats.suitCounts[pos]} 张)`,
          cards: deck.filter((c) => getWord(c.wordId).pos === pos),
        }));

  return (
    <div className="modal-backdrop modal-backdrop-enter" onClick={() => setModal('none')}>
      <div className="px-panel modal-box modal-box-enter" style={{ maxWidth: 820 }} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
          <div>
            <div style={{ fontSize: 22, fontWeight: 700, color: '#f5b935' }}>
              KARTARO · 本局牌库检视器（共 <span className="num">{deck.length}</span> 张）
            </div>
            <div style={{ fontSize: 12, color: '#9eb0c0' }}>
              随时算牌！看看哪些词根可以冲 3/4 连，哪些单根散词适合用「瘦身剪刀」裁掉。
            </div>
          </div>
          <button className="px-btn sm red" onClick={() => setModal('none')}>
            关闭
          </button>
        </div>

        <div className="deck-summary-strip">
          {(['noun', 'adj', 'verb', 'adv'] as PartOfSpeech[]).map((pos) => (
            <span key={pos} className="deck-stat-chip" style={{ borderColor: SUITS[pos].color }}>
              <span style={{ color: SUITS[pos].color }}>{SUITS[pos].symbol}</span> {SUITS[pos].zh}{' '}
              <b className="num">{stats.suitCounts[pos]}</b>
            </span>
          ))}
          <span className="deck-stat-chip" style={{ borderColor: '#c482ff' }}>
            材质 <b className="num">{stats.enhanced}</b> · 镀层 <b className="num">{stats.editions}</b> · 蜡封{' '}
            <b className="num">{stats.sealed}</b>
          </span>
        </div>

        {stats.bigRoots.length > 0 && (
          <div className="deck-radar">
            <span style={{ color: '#f5b935', fontWeight: 700 }}>词族雷达（≥3 同根）：</span>
            {stats.bigRoots.map(([root, cards]) => (
              <span key={root} className="deck-radar-pill num">
                {root}- ×{cards.length}
              </span>
            ))}
          </div>
        )}

        <div style={{ display: 'flex', gap: 8, margin: '10px 0' }}>
          <button className={`px-btn sm ${groupBy === 'root' ? 'blue' : ''}`} onClick={() => setGroupBy('root')}>
            按词根家族分组
          </button>
          <button className={`px-btn sm ${groupBy === 'pos' ? 'blue' : ''}`} onClick={() => setGroupBy('pos')}>
            按词性花色分组
          </button>
        </div>

        <div className="deck-group-list">
          {groups.map((g) => (
            <div key={g.title} className="deck-group-card">
              <div className="deck-group-title">{g.title}</div>
              <div className="deck-mini-grid">
                {g.cards.map((c) => {
                  const w = getWord(c.wordId);
                  const suit = SUITS[w.pos];
                  const enh = c.enhancement && c.enhancement !== 'none' ? ENH_TAG[c.enhancement] : null;
                  const ed = c.edition !== 'base' ? ED_TAG[c.edition] : null;
                  const sealDef = c.seal && c.seal !== 'none' ? SEAL_BY_ID[c.seal] : null;
                  return (
                    <div key={c.uid} className="deck-mini-card" style={{ borderLeftColor: suit.color }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 4 }}>
                        <strong style={{ fontSize: 13 }}>
                          <span style={{ color: suit.color }}>{suit.symbol}</span> {w.eo}
                        </strong>
                        <span style={{ fontSize: 10, color: '#8fa0b0' }}>{zoneOf(c.uid)}</span>
                      </div>
                      <div style={{ fontSize: 11, color: '#cbd5df', marginTop: 2 }}>{w.zh}</div>
                      {(enh || ed || sealDef) && (
                        <div style={{ display: 'flex', gap: 4, marginTop: 4, flexWrap: 'wrap' }}>
                          {enh && (
                            <span className="deck-tag" style={{ color: enh.color, borderColor: enh.color }}>
                              {enh.label}
                            </span>
                          )}
                          {ed && (
                            <span className="deck-tag" style={{ color: ed.color, borderColor: ed.color }}>
                              {ed.label}
                            </span>
                          )}
                          {sealDef && (
                            <span
                              className="deck-tag deck-seal-tag"
                              style={{ color: sealDef.border, borderColor: sealDef.color }}
                            >
                              {sealDef.glyph} {sealShort(sealDef.id, lang)}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
