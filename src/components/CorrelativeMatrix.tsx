import { useEffect, useRef, useState } from 'react';
import {
  CORRELATIVES,
  CORRELATIVE_BY_ID,
  CORRELATIVE_PREFIXES,
  CORRELATIVE_SUFFIXES,
  getCorrelative,
} from '@/data/correlatives';
import type { CorrelativeEntry } from '@/data/correlatives';
import { countMasteredCorrelatives, pickDrillQuestion, tabelMastroBonus } from '@/engine/correlatives';
import type { CorrelativeDrillQuestion } from '@/engine/correlatives';
import { analyzePhonetics } from '@/engine/phonetics';
import { speakEsperanto } from '@/audio/eoSpeech';

export interface CorrelativeMatrixProps {
  mastered: string[];
  onToggleMaster: (id: string, forceMaster?: boolean) => void;
}

function decompose(e: CorrelativeEntry): string {
  const p = CORRELATIVE_PREFIXES.find((x) => x.id === e.prefix)!;
  const s = CORRELATIVE_SUFFIXES.find((x) => x.id === e.suffix)!;
  return `${p.label} ${p.zh} + ${s.label} ${s.zh} = ${e.eo} ${e.zh}`;
}

export function CorrelativeMatrix({ mastered, onToggleMaster }: CorrelativeMatrixProps) {
  const [mode, setMode] = useState<'explore' | 'drill'>('explore');
  const [hover, setHover] = useState<CorrelativeEntry | null>(null);
  const [selected, setSelected] = useState<CorrelativeEntry | null>(null);
  const [question, setQuestion] = useState<CorrelativeDrillQuestion>(() => pickDrillQuestion(mastered));
  const [showHint, setShowHint] = useState(false);
  const [streak, setStreak] = useState(0);
  const [flash, setFlash] = useState<{ id: string; ok: boolean } | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const set = new Set(mastered);
  const count = countMasteredCorrelatives(mastered);
  const bonus = tabelMastroBonus(mastered);
  const isDrill = mode === 'drill';
  const hoverEntry = hover ?? null;

  const handleClick = (e: CorrelativeEntry) => {
    if (!isDrill) {
      setSelected(e);
      void speakEsperanto(e.eo);
      return;
    }
    window.clearTimeout(timer.current);
    const target = question.target;
    if (e.id === target.id) {
      setFlash({ id: e.id, ok: true });
      setFeedback(`正确！${e.eo} = ${e.zh}`);
      void speakEsperanto(e.eo);
      onToggleMaster(e.id, true);
      setStreak((s) => s + 1);
      setShowHint(false);
      const nextMastered = set.has(e.id) ? mastered : [...mastered, e.id];
      timer.current = window.setTimeout(() => {
        setFlash(null);
        setFeedback(null);
        setQuestion(pickDrillQuestion(nextMastered, e.id));
      }, 700);
    } else {
      setFlash({ id: e.id, ok: false });
      setStreak(0);
      const tp = CORRELATIVE_PREFIXES.find((x) => x.id === target.prefix)!;
      const ts = CORRELATIVE_SUFFIXES.find((x) => x.id === target.suffix)!;
      setFeedback(`你点了 ${e.eo}，意思是 ${e.zh}；试试找「${tp.label}+${ts.label}」交叉格！`);
      timer.current = window.setTimeout(() => {
        setFlash(null);
        setFeedback(null);
      }, 1800);
    }
  };

  const switchMode = (m: 'explore' | 'drill') => {
    window.clearTimeout(timer.current);
    setMode(m);
    setFlash(null);
    setFeedback(null);
    setShowHint(false);
    setStreak(0);
    if (m === 'drill') setQuestion(pickDrillQuestion(mastered, question.target.id));
  };

  const phon = selected ? analyzePhonetics(selected.eo) : null;
  const selMastered = selected ? set.has(selected.id) : false;

  return (
    <div className="corr-wrap" style={{ display: 'flex', flexDirection: 'column', gap: 10, color: '#e6edf3' }}>
      <div className="corr-head" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        <div style={{ fontSize: 13, color: '#b4bec7' }}>
          已点亮 <b style={{ color: '#f5b935' }}>{count}</b> / 45 · 45宫格大师当前{' '}
          <b style={{ color: '#38c26d' }}>+{bonus}</b> 倍率
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          <button className={`px-btn sm corr-mode-btn ${!isDrill ? 'blue' : ''}`} onClick={() => switchMode('explore')}>
            探索图鉴
          </button>
          <button className={`px-btn sm corr-mode-btn ${isDrill ? 'gold' : ''}`} onClick={() => switchMode('drill')}>
            盲填速测
          </button>
        </div>
      </div>

      {isDrill && (
        <div
          className="corr-drill-bar"
          style={{ border: '2px solid #3a4654', background: '#161d26', padding: 8, display: 'flex', flexDirection: 'column', gap: 6 }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <span style={{ fontSize: 18, fontWeight: 700, color: '#f5b935' }}>「{question.promptZh}」</span>
            <span style={{ fontSize: 12, color: '#8ecbe8' }}>连对 {streak}</span>
            <button className="px-btn sm" onClick={() => void speakEsperanto(question.target.eo)}>
              听发音
            </button>
            <button className={`px-btn sm ${showHint ? 'green' : ''}`} onClick={() => setShowHint(!showHint)}>
              {showHint ? '隐藏提示' : '前缀/后缀提示'}
            </button>
          </div>
          {showHint && <div style={{ fontSize: 12, color: '#c39bff' }}>{question.hintFormula}</div>}
          <div className="corr-feedback" style={{ fontSize: 12, minHeight: 16, color: flash?.ok ? '#38c26d' : '#ff7a78' }}>
            {feedback ?? '点击表格中对应的格子作答'}
          </div>
        </div>
      )}

      {!isDrill && (
        <div className="corr-live" style={{ fontSize: 12, minHeight: 18, color: '#8ecbe8' }}>
          {hoverEntry ? decompose(hoverEntry) : '悬停格子查看前缀 + 后缀拆解，点击查看详情'}
        </div>
      )}

      <div className="corr-grid-scroll" style={{ overflowX: 'auto' }}>
        <table className="corr-table" style={{ borderCollapse: 'separate', borderSpacing: 3, width: '100%' }}>
          <thead>
            <tr>
              <th />
              {CORRELATIVE_SUFFIXES.map((s) => (
                <th
                  key={s.id}
                  className={`corr-col-head ${hoverEntry?.suffix === s.id ? 'active' : ''}`}
                  style={{ fontSize: 12, color: hoverEntry?.suffix === s.id ? '#f5b935' : '#b4bec7', padding: 2 }}
                >
                  {s.label}
                  <div style={{ fontSize: 10, fontWeight: 400 }}>{s.zh}</div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {CORRELATIVE_PREFIXES.map((p) => (
              <tr key={p.id}>
                <th
                  className={`corr-row-head ${hoverEntry?.prefix === p.id ? 'active' : ''}`}
                  style={{ fontSize: 13, textAlign: 'left', whiteSpace: 'nowrap', padding: '2px 6px', color: p.color }}
                >
                  {p.label}
                  <div style={{ fontSize: 10, fontWeight: 400, color: hoverEntry?.prefix === p.id ? '#f5b935' : '#8c9ba8' }}>
                    {p.zh}
                  </div>
                </th>
                {CORRELATIVE_SUFFIXES.map((s) => {
                  const e = getCorrelative(p.id, s.id);
                  const isMastered = set.has(e.id);
                  const f = flash?.id === e.id ? flash : null;
                  const isSel = !isDrill && selected?.id === e.id;
                  const masked = isDrill && !f?.ok;
                  return (
                    <td key={s.id} style={{ padding: 0 }}>
                      <button
                        type="button"
                        className={`corr-cell ${isMastered ? 'mastered' : ''} ${isSel ? 'selected' : ''} ${
                          f ? (f.ok ? 'correct' : 'wrong') : ''
                        }`}
                        onMouseEnter={() => setHover(e)}
                        onMouseLeave={() => setHover(null)}
                        onClick={() => handleClick(e)}
                        style={{
                          width: '100%',
                          minWidth: 52,
                          height: 38,
                          cursor: 'pointer',
                          fontFamily: 'inherit',
                          fontSize: 13,
                          color: f ? '#fff' : isMastered ? '#f5b935' : '#e6edf3',
                          background: f ? (f.ok ? '#1f7a43' : '#8a2a2a') : isSel ? '#2a3a4d' : '#161d26',
                          border: `2px solid ${isSel ? '#f5b935' : isMastered ? p.color : '#3a4654'}`,
                        }}
                      >
                        {masked ? (isMastered ? '★' : '?') : e.eo}
                        {!masked && isMastered ? ' ★' : ''}
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {!isDrill && selected && phon && (
        <div
          className="corr-detail"
          style={{ border: '2px solid #3a4654', background: '#161d26', padding: 10, display: 'flex', flexDirection: 'column', gap: 4 }}
        >
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, flexWrap: 'wrap' }}>
            <span style={{ fontSize: 22, fontWeight: 700, color: '#fff' }}>{selected.eo}</span>
            <span style={{ fontSize: 12, color: '#8ecbe8' }}>{phon.display}</span>
            <span style={{ fontSize: 15, color: '#f5b935' }}>{selected.zh}</span>
          </div>
          <div style={{ fontSize: 12, color: '#c39bff' }}>{decompose(CORRELATIVE_BY_ID[selected.id])}</div>
          <div style={{ fontSize: 12, color: '#b4bec7' }}>记忆：{selected.tip}</div>
          <div style={{ fontSize: 12, color: '#b4bec7' }}>
            {selected.exEo} — {selected.exZh}
          </div>
          <div style={{ display: 'flex', gap: 6, marginTop: 4 }}>
            <button className="px-btn sm blue" onClick={() => void speakEsperanto(selected.eo)}>
              朗读
            </button>
            <button className={`px-btn sm ${selMastered ? 'gold' : 'green'}`} onClick={() => onToggleMaster(selected.id)}>
              {selMastered ? '已掌握 ★' : '点亮掌握'}
            </button>
          </div>
        </div>
      )}
      {!isDrill && !selected && (
        <div className="corr-detail" style={{ fontSize: 12, color: '#8c9ba8' }}>
          共 {CORRELATIVES.length} 个关联词，点击任意格子开始学习。
        </div>
      )}
    </div>
  );
}
