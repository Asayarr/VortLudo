import { useMemo, useState } from 'react';
import type { SrsRecord, WordEntry } from '@/types/game';
import { SUITS, labelParts } from '@/engine/morphology';
import { analyzePhonetics } from '@/engine/phonetics';
import { buildRootFamilies, filterRootFamilies } from '@/engine/rootTree';
import type { RootTreeWordNode } from '@/engine/rootTree';
import { speakEsperanto } from '@/audio/eoSpeech';
import { PixelIcon } from './PixelIcon';

export interface RootTreeViewProps {
  words: WordEntry[];
  srs: Record<string, SrsRecord>;
}

const ROLE_COLOR = { prefix: '#ff7a90', suffix: '#c39bff', ending: '#6db6ff', root: '#fff' } as const;

const TIERS = [
  { key: 'base', title: '核心基词（0 词缀）' },
  { key: 'single', title: '单层派生（1 词缀）' },
  { key: 'compound', title: '多层复合派生（2+ 词缀）' },
] as const;

export function RootTreeView({ words, srs }: RootTreeViewProps) {
  const [query, setQuery] = useState('');
  const [sortBy, setSortBy] = useState<'size' | 'mastery' | 'alpha'>('size');
  const [selRoot, setSelRoot] = useState<string | null>(null);
  const [pinned, setPinned] = useState<WordEntry | null>(null);

  const all = useMemo(() => buildRootFamilies(words, srs), [words, srs]);
  const list = useMemo(() => filterRootFamilies(all, query, sortBy), [all, query, sortBy]);
  const family = list.find((f) => f.root === selRoot) ?? list[0] ?? null;
  const pin = pinned && family?.nodes.some((n) => n.word.id === pinned.id) ? pinned : null;

  const pick = (n: RootTreeWordNode) => {
    setPinned(n.word);
    void speakEsperanto(n.word.eo);
  };

  return (
    <div className="rt-layout">
      <div className="rt-sidebar">
        <input
          className="px-input rt-search"
          placeholder="搜词根 / 世界语 / 中文，支持 x-法"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <div className="rt-sorts">
          {([['size', '规模'], ['mastery', '熟记率'], ['alpha', '字母']] as const).map(([k, label]) => (
            <button key={k} className={`px-btn sm rt-sort ${sortBy === k ? 'green' : ''}`} onClick={() => setSortBy(k)}>
              {label}
            </button>
          ))}
        </div>
        <div className="rt-summary">共 {list.length} 组词族</div>
        <div className="rt-list">
          {list.map((f) => (
            <button
              key={f.root}
              className={`rt-fam-btn ${family?.root === f.root ? 'active' : ''}`}
              onClick={() => setSelRoot(f.root)}
            >
              <span className="rt-fam-head">
                <span className="rt-fam-root">{f.root}-</span>
                <span className="rt-fam-count">×{f.totalCount}</span>
                {f.hasAntonym && <span className="rt-fam-anto">反义</span>}
              </span>
              <span className="rt-bar">
                <span className="rt-bar-fill" style={{ width: `${f.masteryPct}%` }} />
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="rt-canvas">
        {!family ? (
          <div className="rt-empty">没有匹配的词族</div>
        ) : (
          <>
            <div className="rt-hub">
              <div className="rt-hub-title">词根 {family.root}-</div>
              <div className="rt-hub-meta">
                {family.totalCount} 词 · 熟记 {family.masteredCount}/{family.totalCount}
              </div>
              <div className="rt-hub-pos">
                {[...new Set(family.nodes.map((n) => n.word.pos))].map((p) => (
                  <span key={p} className="rt-pos" style={{ color: SUITS[p].color }}>
                    {SUITS[p].symbol}
                    {SUITS[p].ending}
                  </span>
                ))}
              </div>
              {family.hasAntonym && <span className="rt-anto-pill">可凑反义对决</span>}
            </div>

            {TIERS.map((t) => {
              const nodes = family.tiers[t.key];
              if (nodes.length === 0) return null;
              return (
                <div key={t.key} className={`rt-tier rt-tier-${t.key}`}>
                  <div className="rt-connector" />
                  <div className="rt-tier-title">{t.title}</div>
                  <div className="rt-nodes">
                    {nodes.map((n) => {
                      const w = n.word;
                      return (
                        <button
                          key={w.id}
                          className={`rt-node ${n.mastered ? 'mastered' : ''} ${pin?.id === w.id ? 'pinned' : ''}`}
                          onClick={() => pick(n)}
                        >
                          <PixelIcon name={w.icon} color={SUITS[w.pos].color} size={22} />
                          <span className="rt-node-eo">
                            {labelParts(w.parts, w.root).map((p, i) => (
                              <span key={i} style={{ color: ROLE_COLOR[p.role] }}>
                                {p.text}
                              </span>
                            ))}
                            {n.mastered && <span className="rt-star">★</span>}
                          </span>
                          <span className="rt-node-zh">{w.zh}</span>
                          {n.affixes.length > 0 && (
                            <span className="rt-affixes">
                              {n.affixes.map((a, i) => (
                                <span key={i} className="rt-affix">
                                  {a}
                                </span>
                              ))}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}

            {pin && (
              <div className="rt-detail">
                <div className="rt-detail-main">
                  <b>{pin.eo}</b> <span className="rt-detail-phon">{analyzePhonetics(pin.eo).display}</span>{' '}
                  <span className="rt-detail-ipa">{analyzePhonetics(pin.eo).ipa}</span>
                  <div className="rt-detail-ex">
                    {pin.exEo} — {pin.exZh}
                  </div>
                </div>
                <button className="px-btn sm blue" onClick={() => void speakEsperanto(pin.eo)}>
                  朗读
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
