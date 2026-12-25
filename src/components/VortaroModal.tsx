import { useMemo, useState } from 'react';
import { ALL_THEMES, getAllVocab } from '@/data/vocab';
import { getWordEn, getWordEoDef, getWordMeaning } from '@/data/vocabI18n';
import { JOKERS } from '@/data/jokers';
import { VOUCHERS } from '@/data/vouchers';
import { SUITS, labelParts, normalizeEsperanto } from '@/engine/morphology';
import { analyzePhonetics } from '@/engine/phonetics';
import { masteryOf } from '@/engine/srs';
import { speakEsperanto } from '@/audio/eoSpeech';
import { useGameStore } from '@/engine/runStore';
import { themeLabel } from '@/i18n/strings';
import type { Lang, PartOfSpeech, Theme } from '@/types/game';
import { PixelIcon } from './PixelIcon';
import { RootTreeView } from './RootTreeView';
import { CorrelativeMatrix } from './CorrelativeMatrix';

const SAMPLE_JSON = `[
  { "eo": "biciklo", "zh": "自行车", "exEo": "Mi veturas per biciklo.", "exZh": "我骑自行车出行。" },
  { "eo": "cxokolado", "zh": "巧克力", "exEo": "La ĉokolado estas dolĉa.", "exZh": "巧克力很甜。" }
]`;

const VORTARO_COPY: Record<
  Lang,
  {
    title: string;
    searchPlaceholder: string;
    allPos: string;
    onlyWrong: string;
    allThemes: string;
    close: string;
    customTag: string;
    speakShort: string;
    mastered: string;
    learning: string;
    newWord: string;
    tabWords: string;
    tabTree: string;
    tabCorr: string;
    tabJokers: string;
    tabVouchers: string;
    tabImport: string;
    subFmt: (m: number, total: number, wrong: number) => string;
  }
> = {
  zh: {
    title: 'VORTARO · 世界语词典与图鉴',
    searchPlaceholder: '搜世界语 / 中文 / EN / EO释义 / 词根（支持 cx gx hx jx sx ux）...',
    allPos: '全词性',
    onlyWrong: '仅看错题',
    allThemes: '全部主题',
    close: '关闭',
    customTag: '自定义',
    speakShort: '读',
    mastered: '已熟记',
    learning: '学习中',
    newWord: '新词',
    tabWords: '词库',
    tabTree: '词根树',
    tabCorr: '45关联词',
    tabJokers: '小丑',
    tabVouchers: '优惠券',
    tabImport: '导入词表',
    subFmt: (m, total, wrong) => `已熟记 ${m}/${total} 词 · 错题池 ${wrong} 词（支持 x-法搜索，如 cx → ĉ）`,
  },
  en: {
    title: 'VORTARO · Esperanto Dictionary & Codex',
    searchPlaceholder: 'Search EO / EN / ZH / EO-def / root (x-system supported)...',
    allPos: 'All POS',
    onlyWrong: 'Missed Only',
    allThemes: 'All Packs',
    close: 'Close',
    customTag: 'Custom',
    speakShort: 'Say',
    mastered: 'Mastered',
    learning: 'Learning',
    newWord: 'New',
    tabWords: 'Words',
    tabTree: 'Root Tree',
    tabCorr: '45 Correlatives',
    tabJokers: 'Jokers',
    tabVouchers: 'Vouchers',
    tabImport: 'Import',
    subFmt: (m, total, wrong) => `Mastered ${m}/${total} · Missed ${wrong} (x-system supported: cx → ĉ)`,
  },
  eo: {
    title: 'VORTARO · Esperanta Vortaro kaj Katalogo',
    searchPlaceholder: 'Serĉi vortojn / difinojn / radikojn (x-sistemo subtenata)...',
    allPos: 'Ĉiuj',
    onlyWrong: 'Nur eraraj',
    allThemes: 'Ĉiuj temoj',
    close: 'Fermi',
    customTag: 'Propra',
    speakShort: 'Aŭdi',
    mastered: 'Konata',
    learning: 'Lernata',
    newWord: 'Nova',
    tabWords: 'Vortoj',
    tabTree: 'Radikarbo',
    tabCorr: '45 Tabelvortoj',
    tabJokers: 'Ĵokeroj',
    tabVouchers: 'Kuponoj',
    tabImport: 'Importi',
    subFmt: (m, total, wrong) => `Konataj ${m}/${total} · Eraraj ${wrong} (x-sistemo: cx → ĉ)`,
  },
};

export function VortaroModal() {
  const modal = useGameStore((s) => s.modal);
  const setModal = useGameStore((s) => s.setModal);
  const lang = useGameStore((s) => s.save.settings.lang);
  const srs = useGameStore((s) => s.save.srs);
  const seenJokers = useGameStore((s) => s.save.seenJokers);
  const seenVouchers = useGameStore((s) => s.save.seenVouchers);
  const customWords = useGameStore((s) => s.save.customWords);
  const correlativeMastery = useGameStore((s) => s.save.correlativeMastery);
  const importCustomWords = useGameStore((s) => s.importCustomWords);
  const toggleCorrelativeMastery = useGameStore((s) => s.toggleCorrelativeMastery);

  const [tab, setTab] = useState<'words' | 'tree' | 'correlatives' | 'jokers' | 'vouchers' | 'import'>('words');
  const [query, setQuery] = useState('');
  const [posFilter, setPosFilter] = useState<'all' | PartOfSpeech>('all');
  const [themeFilter, setThemeFilter] = useState<'all' | Theme>('all');
  const [onlyWrong, setOnlyWrong] = useState(false);
  const [importText, setImportText] = useState(SAMPLE_JSON);
  const [importMsg, setImportMsg] = useState<string | null>(null);

  const allVocab = useMemo(() => getAllVocab(), [customWords]);

  const filtered = useMemo(() => {
    const raw = query.trim();
    const rawLower = raw.toLowerCase();
    const q = normalizeEsperanto(raw);
    return allVocab.filter((w) => {
      if (posFilter !== 'all' && w.pos !== posFilter) return false;
      if (themeFilter !== 'all' && w.theme !== themeFilter) return false;
      const rec = srs[w.id];
      if (onlyWrong && (!rec || rec.lapses === 0)) return false;
      if (!q && !raw) return true;
      const en = getWordEn(w).toLowerCase();
      const eoDef = getWordEoDef(w).toLowerCase();
      return (
        w.eo.toLowerCase().includes(q) ||
        w.zh.includes(raw) ||
        en.includes(rawLower) ||
        eoDef.includes(q) ||
        eoDef.includes(rawLower) ||
        w.root.toLowerCase().includes(q)
      );
    });
  }, [allVocab, query, posFilter, themeFilter, onlyWrong, srs]);

  if (modal !== 'vortaro') return null;

  const copy = VORTARO_COPY[lang];
  const masteredCount = allVocab.filter((w) => masteryOf(srs[w.id]) === 'konata').length;
  const wrongCount = allVocab.filter((w) => (srs[w.id]?.lapses ?? 0) > 0).length;

  const handleImport = () => {
    const res = importCustomWords(importText);
    if (res.error) {
      setImportMsg(`导入失败：${res.error}`);
    } else if (res.added.length === 0) {
      setImportMsg(`没有新增词条（跳过 ${res.skipped} 条重复或非 -o/-a/-i/-e 词条）`);
    } else {
      setImportMsg(`成功导入 ${res.added.length} 个新世界语词条！（跳过 ${res.skipped} 条）`);
    }
  };

  return (
    <div className="modal-backdrop modal-backdrop-enter" onClick={() => setModal('none')}>
      <div className="px-panel modal-box modal-box-enter wide" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <div>
            <div style={{ fontSize: 22, fontWeight: 700, color: '#38c26d' }}>{copy.title}</div>
            <div style={{ fontSize: 12, color: '#b4bec7' }}>
              {copy.subFmt(masteredCount, allVocab.length, wrongCount)}
            </div>
          </div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            <button className={`px-btn sm ${tab === 'words' ? 'blue' : ''}`} onClick={() => setTab('words')}>
              {copy.tabWords} (<span className="num">{allVocab.length}</span>)
            </button>
            <button className={`px-btn sm ${tab === 'tree' ? 'green' : ''}`} onClick={() => setTab('tree')}>
              {copy.tabTree}
            </button>
            <button className={`px-btn sm ${tab === 'correlatives' ? 'gold' : ''}`} onClick={() => setTab('correlatives')}>
              {copy.tabCorr} (<span className="num">{correlativeMastery.length}/45</span>)
            </button>
            <button className={`px-btn sm ${tab === 'jokers' ? 'gold' : ''}`} onClick={() => setTab('jokers')}>
              {copy.tabJokers} (<span className="num">{seenJokers.length}/{JOKERS.length}</span>)
            </button>
            <button className={`px-btn sm ${tab === 'vouchers' ? 'gold' : ''}`} onClick={() => setTab('vouchers')}>
              {copy.tabVouchers} (<span className="num">{seenVouchers.length}/{VOUCHERS.length}</span>)
            </button>
            <button className={`px-btn sm ${tab === 'import' ? 'green' : ''}`} onClick={() => setTab('import')}>
              {copy.tabImport}
            </button>
            <button className="px-btn sm red" onClick={() => setModal('none')}>
              {copy.close}
            </button>
          </div>
        </div>

        {tab === 'words' && (
          <>
            <div style={{ display: 'flex', gap: 6, marginTop: 12, flexWrap: 'wrap', alignItems: 'center' }}>
              <input
                className="px-input"
                style={{ flex: 1, minWidth: 190 }}
                placeholder={copy.searchPlaceholder}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              {(['all', 'noun', 'adj', 'verb', 'adv'] as const).map((p) => (
                <button
                  key={p}
                  className={`px-btn sm ${posFilter === p ? 'green' : ''}`}
                  onClick={() => setPosFilter(p)}
                >
                  {p === 'all' ? copy.allPos : `${SUITS[p].symbol}${SUITS[p].ending}`}
                </button>
              ))}
              <button className={`px-btn sm ${onlyWrong ? 'red' : ''}`} onClick={() => setOnlyWrong(!onlyWrong)}>
                {copy.onlyWrong}
              </button>
            </div>

            <div style={{ display: 'flex', gap: 6, marginTop: 8, flexWrap: 'wrap' }}>
              <button className={`px-btn sm ${themeFilter === 'all' ? 'blue' : ''}`} onClick={() => setThemeFilter('all')}>
                {copy.allThemes}
              </button>
              {ALL_THEMES.map((t) => (
                <button
                  key={t}
                  className={`px-btn sm ${themeFilter === t ? 'blue' : ''}`}
                  onClick={() => setThemeFilter(t)}
                >
                  {themeLabel(lang, t)}
                </button>
              ))}
            </div>

            <div className="vortaro-grid">
              {filtered.map((w) => {
                const suit = SUITS[w.pos];
                const rec = srs[w.id];
                const m = masteryOf(rec);
                const phon = analyzePhonetics(w.eo);
                const primaryMeaning = getWordMeaning(w, lang);
                const enMeaning = getWordEn(w);
                const eoDefText = getWordEoDef(w);
                const badge =
                  m === 'konata'
                    ? copy.mastered
                    : rec && rec.lapses > 0
                      ? `×${rec.lapses}`
                      : m === 'lernata'
                        ? copy.learning
                        : copy.newWord;
                return (
                  <div key={w.id} className="vortaro-item">
                    <div className="vortaro-icon-box" style={{ borderColor: suit.color }}>
                      <PixelIcon name={w.icon} color={suit.color} size={26} />
                    </div>
                    <div className="vortaro-body">
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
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
                        <div style={{ display: 'flex', alignItems: 'center', gap: 5, flexShrink: 0 }}>
                          <button
                            className="joker-mini-btn"
                            onClick={() => void speakEsperanto(w.eo)}
                            title={`离线朗读 ${w.eo} (${phon.ipa})`}
                          >
                            {copy.speakShort}
                          </button>
                          <span style={{ fontSize: 11, color: rec && rec.lapses > 0 ? '#ff7a78' : '#7dd89b' }}>
                            {badge}
                          </span>
                        </div>
                      </div>
                      <div style={{ fontSize: 13, color: '#f5b935', lineHeight: 1.35 }}>
                        {primaryMeaning}{' '}
                        {lang === 'zh' && enMeaning !== w.zh && (
                          <span style={{ fontSize: 11, color: '#9eb0c0' }}>({enMeaning})</span>
                        )}{' '}
                        <span style={{ fontSize: 10, color: '#8ecbe8' }}>{phon.display}</span>{' '}
                        <span style={{ fontSize: 10, color: '#8c9ba8' }}>
                          · {w.custom ? copy.customTag : themeLabel(lang, w.theme)}
                        </span>
                      </div>
                      {lang === 'en' && eoDefText !== w.zh && (
                        <div style={{ fontSize: 11, color: '#7dd89b', lineHeight: 1.3 }}>
                          EO: {eoDefText}
                        </div>
                      )}
                      <div style={{ fontSize: 11, color: '#b4bec7', lineHeight: 1.35 }}>
                        {w.exEo}
                        {lang === 'zh' && w.exZh ? ` — ${w.exZh}` : ''}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {tab === 'tree' && (
          <div style={{ marginTop: 12 }}>
            <RootTreeView words={allVocab} srs={srs} />
          </div>
        )}

        {tab === 'correlatives' && (
          <div style={{ marginTop: 12 }}>
            <CorrelativeMatrix mastered={correlativeMastery} onToggleMaster={toggleCorrelativeMastery} />
          </div>
        )}

        {tab === 'jokers' && (
          <div className="vortaro-grid" style={{ marginTop: 14 }}>
            {JOKERS.map((j) => {
              const seen = seenJokers.includes(j.id);
              return (
                <div key={j.id} className="vortaro-item" style={{ opacity: seen ? 1 : 0.65, flexDirection: 'column', gap: 5 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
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

        {tab === 'vouchers' && (
          <div className="vortaro-grid" style={{ marginTop: 14 }}>
            {VOUCHERS.map((v) => {
              const seen = seenVouchers.includes(v.id);
              return (
                <div
                  key={v.id}
                  className="vortaro-item"
                  style={{ opacity: seen ? 1 : 0.65, flexDirection: 'column', gap: 5, borderColor: seen ? v.accent : undefined }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                    <span style={{ fontSize: 20, fontWeight: 700, color: v.accent }}>{v.glyph}</span>
                    <span style={{ fontSize: 11, color: seen ? '#38c26d' : '#94a3b0' }}>
                      {seen ? '已收集' : '未入手'} · ${v.price}
                    </span>
                  </div>
                  <div style={{ fontWeight: 700 }}>
                    {v.zh} ({v.eo})
                  </div>
                  <div style={{ fontSize: 12, color: '#cbd5df', lineHeight: 1.35 }}>{v.desc}</div>
                </div>
              );
            })}
          </div>
        )}

        {tab === 'import' && (
          <div style={{ marginTop: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ fontSize: 13, color: '#cbd5df' }}>
              粘贴 JSON 词表数组（只需 `eo` 与 `zh`，自动识别 `-o/-a/-i/-e` 词性并自动把 `cx gx hx jx sx ux` 转写为带帽字母）：
            </div>
            <textarea
              className="px-input"
              rows={8}
              style={{ width: '100%', resize: 'vertical', fontFamily: 'monospace', fontSize: 13 }}
              value={importText}
              onChange={(e) => setImportText(e.target.value)}
            />
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <button className="px-btn green sm" onClick={handleImport}>
                导入并保存到本机
              </button>
              {importMsg && <span style={{ fontSize: 13, color: '#f5b935' }}>{importMsg}</span>}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
