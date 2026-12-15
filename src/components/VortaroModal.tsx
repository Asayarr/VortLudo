import { useMemo, useState } from 'react';
import { VOCAB, THEME_ZH } from '@/data/vocab';
import { JOKERS } from '@/data/jokers';
import { SUITS, labelParts, normalizeEsperanto } from '@/engine/morphology';
import { masteryOf } from '@/engine/srs';
import { useGameStore } from '@/engine/runStore';
import type { PartOfSpeech } from '@/types/game';
import { PixelIcon } from './PixelIcon';

export function VortaroModal() {
  const modal = useGameStore((s) => s.modal);
  const setModal = useGameStore((s) => s.setModal);
  const srs = useGameStore((s) => s.save.srs);
  const seenJokers = useGameStore((s) => s.save.seenJokers);

  const [tab, setTab] = useState<'words' | 'jokers'>('words');
  const [query, setQuery] = useState('');
  const [posFilter, setPosFilter] = useState<'all' | PartOfSpeech>('all');
  const [onlyWrong, setOnlyWrong] = useState(false);

  const filtered = useMemo(() => {
    const q = normalizeEsperanto(query);
    return VOCAB.filter((w) => {
      if (posFilter !== 'all' && w.pos !== posFilter) return false;
      const rec = srs[w.id];
      if (onlyWrong && (!rec || rec.lapses === 0)) return false;
      if (!q) return true;
      return w.eo.toLowerCase().includes(q) || w.zh.includes(query.trim()) || w.root.includes(q);
    });
  }, [query, posFilter, onlyWrong, srs]);

  if (modal !== 'vortaro') return null;

  const masteredCount = VOCAB.filter((w) => masteryOf(srs[w.id]) === 'konata').length;
  const wrongCount = VOCAB.filter((w) => (srs[w.id]?.lapses ?? 0) > 0).length;

  return (
    <div className="modal-backdrop" onClick={() => setModal('none')}>
      <div className="px-panel modal-box wide" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
          <div>
            <div style={{ fontSize: 22, fontWeight: 700, color: '#38c26d' }}>VORTARO · 世界语词典与图鉴</div>
            <div style={{ fontSize: 12, color: '#b4bec7' }}>
              已熟记 {masteredCount}/{VOCAB.length} 词 · 错题池 {wrongCount} 词（支持 x-法搜索，如输入 cx 自动查 ĉ）
            </div>
          </div>
          <div style={{ display: 'flex', gap: 6 }}>
            <button className={`px-btn sm ${tab === 'words' ? 'blue' : ''}`} onClick={() => setTab('words')}>
              词库 ({VOCAB.length})
            </button>
            <button className={`px-btn sm ${tab === 'jokers' ? 'gold' : ''}`} onClick={() => setTab('jokers')}>
              小丑图鉴 ({seenJokers.length}/{JOKERS.length})
            </button>
            <button className="px-btn sm red" onClick={() => setModal('none')}>
              关闭
            </button>
          </div>
        </div>

        {tab === 'words' ? (
          <>
            <div style={{ display: 'flex', gap: 8, marginTop: 12, flexWrap: 'wrap', alignItems: 'center' }}>
              <input
                className="px-input"
                style={{ flex: 1, minWidth: 200 }}
                placeholder="搜世界语 / 中文 / 词根（支持 cx gx hx jx sx ux）..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              {(['all', 'noun', 'adj', 'verb', 'adv'] as const).map((p) => (
                <button
                  key={p}
                  className={`px-btn sm ${posFilter === p ? 'green' : ''}`}
                  onClick={() => setPosFilter(p)}
                >
                  {p === 'all' ? '全部' : `${SUITS[p].symbol}${SUITS[p].ending}`}
                </button>
              ))}
              <button className={`px-btn sm ${onlyWrong ? 'red' : ''}`} onClick={() => setOnlyWrong(!onlyWrong)}>
                仅看错题
              </button>
            </div>

            <div className="vortaro-grid">
              {filtered.map((w) => {
                const suit = SUITS[w.pos];
                const rec = srs[w.id];
                const m = masteryOf(rec);
                const badge = m === 'konata' ? '已熟记' : rec && rec.lapses > 0 ? `错 ${rec.lapses} 次` : m === 'lernata' ? '学习中' : '新词';
                return (
                  <div key={w.id} className="vortaro-item">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <div style={{ width: 24, height: 24 }}>
                          <PixelIcon name={w.icon} color={suit.color} />
                        </div>
                        <span style={{ fontWeight: 700, fontSize: 16 }}>
                          {labelParts(w.parts, w.root).map((p, i) => (
                            <span
                              key={i}
                              style={{
                                color:
                                  p.role === 'prefix'
                                    ? '#ff7a90'
                                    : p.role === 'suffix'
                                      ? '#c39bff'
                                      : p.role === 'ending'
                                        ? '#6db6ff'
                                        : '#fff',
                              }}
                            >
                              {p.text}
                            </span>
                          ))}
                        </span>
                      </div>
                      <span style={{ fontSize: 11, color: rec && rec.lapses > 0 ? '#ff7a78' : '#7dd89b' }}>
                        {badge}
                      </span>
                    </div>
                    <div style={{ fontSize: 13, color: '#f5b935' }}>
                      {w.zh} <span style={{ fontSize: 11, color: '#8c9ba8' }}>· {THEME_ZH[w.theme]}</span>
                    </div>
                    <div style={{ fontSize: 11, color: '#b4bec7' }}>
                      {w.exEo} — {w.exZh}
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        ) : (
          <div className="vortaro-grid" style={{ marginTop: 14 }}>
            {JOKERS.map((j) => {
              const seen = seenJokers.includes(j.id);
              return (
                <div key={j.id} className="vortaro-item" style={{ opacity: seen ? 1 : 0.65 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: 20, fontWeight: 700, color: '#f5b935' }}>{j.glyph}</span>
                    <span style={{ fontSize: 11, color: seen ? '#38c26d' : '#94a3b0' }}>
                      {seen ? '已收集' : '未入手'} · ${j.price}
                    </span>
                  </div>
                  <div style={{ fontWeight: 700 }}>
                    {j.zh} ({j.name})
                  </div>
                  <div style={{ fontSize: 12, color: '#cbd5df', lineHeight: 1.35 }}>{j.desc}</div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
