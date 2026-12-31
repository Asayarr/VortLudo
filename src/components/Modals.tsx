import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { RANK_ORDER } from '@/engine/evaluateHand';
import { getLeveledRank } from '@/data/planets';
import { SUITS } from '@/engine/morphology';
import { useGameStore } from '@/engine/runStore';
import type { HandRankId } from '@/types/game';
import { WordCard } from './WordCard';
import { sfx } from '@/audio/sfx';
import { speakEsperanto } from '@/audio/eoSpeech';
import { emitFx } from '@/motion/fxBus';
import { DECK_BY_ID } from '@/data/decks';
import { STAKE_BY_ID } from '@/data/stakes';
import { CHALLENGE_BY_ID } from '@/data/challenges';
import { FONT_MODES, fontModeDesc, fontModeLabel, tr } from '@/i18n/strings';
import { formatBigNum } from '@/engine/formatNum';
import type { Lang } from '@/types/game';
import { useRollingNumber } from '@/motion/useRollingNumber';

const RANK_DEMOS: Record<HandRankId, { wordIds: string[]; tip: string }> = {
  radika4: {
    wordIds: ['ĝojo', 'ĝoji', 'ĝoja', 'ĝoje'],
    tip: '终极构筑神牌！4 张完全相同词根的词卡（示例：ĝoj- 的名/动/形/副全家桶）！',
  },
  familio: {
    wordIds: ['lerni', 'lernejo', 'lernanto'],
    tip: '打出 3 张共享同一词根的词卡（如 lern-：学习 / 学校 / 学生）！',
  },
  kontrau: {
    wordIds: ['bona', 'malbona'],
    tip: '世界语灵魂牌型！同时打出同词根的正反义词（X 与 mal-X），搭配 mal- 小丑还能再 ×2！',
  },
  kvaropo: {
    wordIds: ['domo', 'libro', 'akvo', 'tago'],
    tip: '纯色同花！打出 4 张同一词性花色的词卡（例如 4 张黑桃 -o 名词）。',
  },
  afikso3: {
    wordIds: ['malbona', 'malgranda', 'malnova'],
    tip: '构词连击！打出 3 张及以上共享同一词缀（如 3 张 mal- 或 3 张 -ej-）的词卡。',
  },
  vortparo: {
    wordIds: ['domo', 'dometo'],
    tip: '打出 2 张同一词根的派生词卡（如 dom-：房子 + 小屋）。',
  },
  triopo: {
    wordIds: ['bona', 'granda', 'nova'],
    tip: '打出 3 张同一词性花色的词卡（例如 3 张红桃 -a 形容词）。',
  },
  plena: {
    wordIds: ['domo', 'nova', 'lerni', 'ofte'],
    tip: '扎实 4 牌主力：凑齐 -o -a -i -e 四种词性；搭配 ĉi- 全能星小丑可 ×2.5 爆分！',
  },
  paro: {
    wordIds: ['amiko', 'lingvo'],
    tip: '打出 2 张同一词性花色的词卡。',
  },
  unuopa: {
    wordIds: ['stelo'],
    tip: '任意单张词卡出牌；搭配 -et- 微雕小丑也能打出可观高分！',
  },
};

export function HelpModal() {
  const modal = useGameStore((s) => s.modal);
  const setModal = useGameStore((s) => s.setModal);
  const handLevels = useGameStore((s) => s.handLevels);
  const lowPower = useGameStore((s) => s.save.settings.lowPower);
  const [activeRank, setActiveRank] = useState<HandRankId>('radika4');
  const [animStep, setAnimStep] = useState(0);
  const [replayKey, setReplayKey] = useState(0);

  const demo = RANK_DEMOS[activeRank];
  const rank = getLeveledRank(activeRank, handLevels[activeRank] ?? 1);

  useEffect(() => {
    if (modal !== 'help') return;
    setAnimStep(0);
    let step = 0;
    const t = setInterval(() => {
      step += 1;
      if (step <= demo.wordIds.length) {
        setAnimStep(step);
        sfx.chip(step - 1);
      } else {
        clearInterval(t);
      }
    }, 260);
    return () => clearInterval(t);
  }, [modal, activeRank, replayKey, demo.wordIds.length]);

  if (modal !== 'help') return null;

  const selectRank = (id: HandRankId) => {
    setActiveRank(id);
    setReplayKey((k) => k + 1);
  };

  return (
    <div className="modal-backdrop modal-backdrop-enter" onClick={() => setModal('none')}>
      <div className="px-panel modal-box modal-box-enter wide" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ fontSize: 22, fontWeight: 700, color: '#f5b935' }}>世界语牌型与花色交互演示</div>
            <div style={{ fontSize: 12, color: '#b4bec7' }}>点击左侧任意牌型，右侧实时发牌演示触发效果</div>
          </div>
          <button className="px-btn sm red" onClick={() => setModal('none')}>
            关闭
          </button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8, margin: '10px 0' }}>
          {Object.values(SUITS).map((s) => (
            <div
              key={s.pos}
              style={{
                background: '#10161c',
                border: `2px solid ${s.color}`,
                borderRadius: 6,
                padding: '5px 8px',
                textAlign: 'center',
              }}
            >
              <span style={{ color: s.color, fontWeight: 700, fontSize: 16 }}>
                {s.symbol} {s.ending}
              </span>
              <span style={{ fontSize: 12, marginLeft: 6 }}>{s.zh}</span>
            </div>
          ))}
        </div>

        <div className="help-layout">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 5, maxHeight: 370, overflowY: 'auto', paddingRight: 4 }}>
            {RANK_ORDER.map((id, idx) => {
              const r = getLeveledRank(id, handLevels[id] ?? 1);
              return (
                <button
                  key={id}
                  className={`help-rank-btn ${activeRank === id ? 'active' : ''}`}
                  onClick={() => selectRank(id)}
                >
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 13 }}>
                      <span className="num" style={{ color: '#9eb0c0', marginRight: 5 }}>
                        {idx + 1}.
                      </span>
                      {r.zh}
                      {r.level > 1 && (
                        <span className="num" style={{ color: '#67c8ff', fontSize: 11, marginLeft: 5 }}>
                          Lv.{r.level}
                        </span>
                      )}
                    </div>
                    <div style={{ fontSize: 10, color: '#9eb0c0' }}>{r.name}</div>
                  </div>
                  <div className="num" style={{ fontSize: 14, flexShrink: 0 }}>
                    <span style={{ color: '#54a8ff', fontWeight: 700 }}>{r.chips}</span>
                    <span style={{ color: '#ff6b68', margin: '0 4px' }}>×</span>
                    <span style={{ color: '#ff6b68', fontWeight: 700 }}>{r.mult}</span>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="help-stage">
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 20, fontWeight: 700, color: '#f5b935' }}>
                {rank.zh} · {rank.name}
              </div>
              <div style={{ fontSize: 12, color: '#d4e2dc', marginTop: 4 }}>{demo.tip}</div>
            </div>

            <div className="help-demo-cards" key={`${activeRank}-${replayKey}`}>
              {demo.wordIds.map((wid, idx) => (
                <div
                  key={`${wid}-${idx}`}
                  className="help-card-deal"
                  style={{ animationDelay: `${idx * 90}ms` }}
                >
                  <WordCard
                    card={{ uid: `demo-${wid}`, wordId: wid, edition: idx === 0 && activeRank === 'radika4' ? 'polychrome' : 'base' }}
                    revealZh
                    activeScore={animStep === idx + 1}
                    juiceKey={animStep === idx + 1 ? animStep : 0}
                    lowPower={lowPower}
                  />
                </div>
              ))}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div className="calc-formula" style={{ width: 220 }}>
                <div className="pill-chips" style={{ fontSize: 18 }}>{rank.chips}</div>
                <span className="pill-x">×</span>
                <div className="pill-mult" style={{ fontSize: 18 }}>{rank.mult}</div>
              </div>
              <button className="px-btn sm gold" onClick={() => selectRank(activeRank)}>
                重播演示
              </button>
            </div>
          </div>
        </div>

        <div style={{ marginTop: 10, fontSize: 12, color: '#b4bec7', lineHeight: 1.5 }}>
          快捷键：`1-7` 选牌 · `Space/Enter` 出牌 · `D` 弃牌 · `V` 词典 · `H` 牌型 · `F8` 置顶 · `F9` 速藏 · `F11` 全屏 · `Ctrl+Alt+H` 全局老板键
        </div>
      </div>
    </div>
  );
}

export function SettingsModal() {
  const modal = useGameStore((s) => s.modal);
  const setModal = useGameStore((s) => s.setModal);
  const settings = useGameStore((s) => s.save.settings);
  const stats = useGameStore((s) => s.save.stats);
  const updateSettings = useGameStore((s) => s.updateSettings);
  if (modal !== 'settings') return null;

  const acc = stats.answered > 0 ? Math.round((stats.correct / stats.answered) * 100) : 0;

  return (
    <div className="modal-backdrop modal-backdrop-enter" onClick={() => setModal('none')}>
      <div className="px-panel modal-box modal-box-enter" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ fontSize: 22, fontWeight: 700 }}>设置与战绩</div>
          <button className="px-btn sm red" onClick={() => setModal('none')}>
            关闭
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 14 }}>
          <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>CRT 扫描线滤镜</span>
            <input
              type="checkbox"
              checked={settings.crt}
              onChange={(e) => updateSettings({ crt: e.target.checked })}
            />
          </label>
          <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>低功耗模式（暂停流动旋涡背景）</span>
            <input
              type="checkbox"
              checked={settings.lowPower}
              onChange={(e) => updateSettings({ lowPower: e.target.checked })}
            />
          </label>
          <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>答题时自动离线朗读世界语（eSpeak 电子合成音）</span>
            <input
              type="checkbox"
              checked={settings.autoSpeak}
              onChange={(e) => updateSettings({ autoSpeak: e.target.checked })}
            />
          </label>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
            <span>世界语朗读语速 (<span className="num">{settings.speechSpeed} WPM</span>)</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <input
                type="range"
                min={75}
                max={150}
                step={5}
                value={settings.speechSpeed}
                onChange={(e) => updateSettings({ speechSpeed: Number(e.target.value) })}
              />
              <button className="px-btn sm blue" onClick={() => void speakEsperanto('Saluton, samideano!')}>
                试听
              </button>
            </div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <span>界面与词库语言（中文 / EN / EO）</span>
            <div style={{ display: 'flex', gap: 6 }}>
              {([
                { id: 'zh', label: '中文' },
                { id: 'en', label: 'EN' },
                { id: 'eo', label: 'EO' },
              ] as { id: Lang; label: string }[]).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  data-testid={`settings-lang-${item.id}`}
                  className={`px-btn sm ${settings.lang === item.id ? 'gold' : 'blue'}`}
                  onClick={() => updateSettings({ lang: item.id })}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
          <div className="settings-font-section">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <span title={tr(settings.lang, 'fontSettingHint')}>Aa {tr(settings.lang, 'fontSetting')}</span>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {FONT_MODES.map((id) => (
                  <button
                    key={id}
                    type="button"
                    data-testid={`settings-font-${id}`}
                    className={`px-btn sm ${settings.fontMode === id ? 'gold' : 'blue'}`}
                    onClick={() => {
                      sfx.click();
                      updateSettings({ fontMode: id });
                    }}
                  >
                    {fontModeLabel(settings.lang, id)}
                  </button>
                ))}
              </div>
            </div>
            <div className="font-preview-box">
              <div className="font-preview-display">VORTLUDO · 1234</div>
              <div className="font-preview-body">Saluton, ĉiuj! · vojaĝo / ĝojo · Hello World · 词根构词</div>
              <div className="font-preview-hint">{fontModeDesc(settings.lang, settings.fontMode)}</div>
            </div>
          </div>
          <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>结算演出速度（连击弹跳倍速）</span>
            <button
              className={`px-btn sm ${settings.scoreSpeed === 2 ? 'gold' : 'blue'}`}
              onClick={() => updateSettings({ scoreSpeed: settings.scoreSpeed === 1 ? 2 : 1 })}
            >
              当前：<span className="num">{settings.scoreSpeed}×</span>（点击切换）
            </button>
          </label>
          <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>全部静音</span>
            <input
              type="checkbox"
              checked={settings.muted}
              onChange={(e) => updateSettings({ muted: e.target.checked })}
            />
          </label>
          <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>背景音乐开关（Lo-fi 牌桌配乐）</span>
            <input
              type="checkbox"
              checked={!settings.bgmMuted}
              onChange={(e) => updateSettings({ bgmMuted: !e.target.checked })}
            />
          </label>
          <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 14 }}>
            <span>背景音乐音量 (<span className="num">{Math.round(settings.bgmVolume * 100)}%</span>)</span>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={settings.bgmVolume}
              onChange={(e) => updateSettings({ bgmVolume: Number(e.target.value) })}
            />
          </label>
          <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 14 }}>
            <span>复古音效音量 (<span className="num">{Math.round(settings.volume * 100)}%</span>)</span>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={settings.volume}
              onChange={(e) => updateSettings({ volume: Number(e.target.value) })}
            />
          </label>
        </div>

        <div
          style={{
            marginTop: 16,
            padding: 12,
            borderRadius: 6,
            background: '#10161c',
            border: '2px solid #30404e',
            fontSize: 13,
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 8,
          }}
        >
          <div>累计开局：{stats.runs} 次</div>
          <div>最高单手：{formatBigNum(stats.bestHand)} 分</div>
          <div>累计答题：{stats.answered} 题</div>
          <div>总正确率：{acc}%</div>
        </div>
      </div>
    </div>
  );
}

interface CashoutRow {
  key: string;
  label: ReactNode;
  amount: number;
}

export function RoundOverlays() {
  const phase = useGameStore((s) => s.phase);
  const summary = useGameStore((s) => s.roundSummary);
  const score = useGameStore((s) => s.score);
  const blind = useGameStore((s) => s.blind);
  const ante = useGameStore((s) => s.ante);
  const endless = useGameStore((s) => s.endless);
  const handLevels = useGameStore((s) => s.handLevels);
  const lang = useGameStore((s) => s.save.settings.lang);
  const lowPower = useGameStore((s) => s.save.settings.lowPower);
  const openShop = useGameStore((s) => s.openShop);
  const continueEndless = useGameStore((s) => s.continueEndless);
  const startNewRun = useGameStore((s) => s.startNewRun);
  const startChallenge = useGameStore((s) => s.startChallenge);
  const setModal = useGameStore((s) => s.setModal);
  const goTitle = useGameStore((s) => s.goTitle);
  const deckId = useGameStore((s) => s.deckId);
  const stakeId = useGameStore((s) => s.stakeId);
  const challengeId = useGameStore((s) => s.challengeId);
  const lastClearStamp = useGameStore((s) => s.lastClearStamp);
  const deckDef = DECK_BY_ID[deckId];
  const stakeDef = STAKE_BY_ID[stakeId];
  const challengeDef = challengeId ? CHALLENGE_BY_ID[challengeId] : null;

  const cashoutRows = useMemo<CashoutRow[]>(() => {
    if (!summary) return [];
    const rows: CashoutRow[] = [
      { key: 'blind', label: '盲注基础赏金：', amount: summary.blindReward },
      { key: 'hands', label: '剩余出牌奖励：', amount: summary.handsBonus },
      {
        key: 'interest',
        label: (
          <>
            金币利息（每 <span className="num">$5</span> 得 <span className="num">$1</span>）：
          </>
        ),
        amount: summary.interest,
      },
    ];
    if (summary.interestBlocked) {
      rows[2] = { key: 'interest', label: '金币利息（税吏封锁）：', amount: 0 };
    }
    if (summary.goldCardBonus > 0) {
      rows.push({
        key: 'gold',
        label: (
          <>
            手牌黄金卡红利（<span className="num">{summary.goldCardCount}</span> 张 ×{' '}
            <span className="num">$3</span>）：
            {(summary.goldMultiplier ?? 1) > 1 && (
              <span style={{ color: '#67c8ff', marginLeft: 4 }}>(钢铁共鸣 ×2)</span>
            )}
          </>
        ),
        amount: summary.goldCardBonus,
      });
    }
    return rows;
  }, [summary]);

  const [revealedCount, setRevealedCount] = useState(0);

  // 逐行响币揭晓 Cash-Out 结算条目
  useEffect(() => {
    if (phase !== 'round_clear' || !summary) {
      setRevealedCount(0);
      return;
    }
    if (lowPower) {
      setRevealedCount(cashoutRows.length);
      return;
    }
    setRevealedCount(0);
    const timers: number[] = [];
    cashoutRows.forEach((_, idx) => {
      const t = window.setTimeout(() => {
        setRevealedCount(idx + 1);
        sfx.coin();
      }, (idx + 1) * 150);
      timers.push(t);
    });
    return () => {
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, [phase, summary, cashoutRows, lowPower]);

  // 通关 / 毕业彩纸礼花
  useEffect(() => {
    if (lowPower) return;
    if (phase === 'round_clear') {
      emitFx({ type: 'confetti', palette: 'clear' });
    } else if (phase === 'victory' || phase === 'tutorial_complete') {
      emitFx({ type: 'confetti', palette: 'victory' });
    }
  }, [phase, lowPower]);

  const revealedTotal =
    phase === 'round_clear' && summary
      ? lowPower || revealedCount >= cashoutRows.length
        ? summary.totalEarned
        : cashoutRows.slice(0, revealedCount).reduce((sum, r) => sum + r.amount, 0)
      : 0;
  const displayedTotal = useRollingNumber(revealedTotal, 220, lowPower);

  if (phase === 'round_clear' && summary) {
    return (
      <div className="modal-backdrop modal-backdrop-enter">
        <div className="px-panel modal-box modal-box-enter" style={{ textAlign: 'center', maxWidth: 440 }}>
          <div style={{ fontSize: 28, fontWeight: 700, color: '#38c26d' }}>BLINDO VENKITA!</div>
          <div style={{ fontSize: 14, color: '#b4bec7', marginBottom: 14 }}>{summary.blind.zh} 已攻克！</div>
          <div style={{ background: '#10161c', padding: 12, borderRadius: 6, textAlign: 'left', lineHeight: 2 }}>
            {cashoutRows.slice(0, revealedCount).map((row) => (
              <div key={row.key} className="cashout-row" style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>{row.label}</span>
                <span className="num" style={{ color: '#f5b935', fontWeight: 700 }}>+${row.amount}</span>
              </div>
            ))}
            <div
              style={{
                borderTop: '1px dashed #455868',
                marginTop: 6,
                paddingTop: 6,
                color: '#f5b935',
                fontWeight: 700,
                display: 'flex',
                justifyContent: 'space-between',
              }}
            >
              <span>本轮共获得：</span>
              <span className="num">+${displayedTotal}</span>
            </div>
            {summary.blueSealUpgrades && summary.blueSealUpgrades.length > 0 && (
              <div className="cashout-blue-seal-list">
                {summary.blueSealUpgrades.map((rankId, i) => {
                  const lv = handLevels[rankId] ?? 1;
                  const r = getLeveledRank(rankId, lv);
                  const rankName = lang === 'zh' ? r.zh : r.name;
                  return (
                    <div key={`${rankId}-${i}`} className="cashout-blue-seal-row">
                      <span>
                        {tr(lang, 'blueSealTriggered')}：{rankName}
                      </span>
                      <span className="num">
                        {lang === 'en' ? `Lv.${lv}!` : lang === 'eo' ? `Nv.${lv}!` : `升至 Lv.${lv}!`}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
          <button className="px-btn gold" style={{ marginTop: 16, width: '100%' }} onClick={openShop}>
            前往词缀商店 ▶
          </button>
        </div>
      </div>
    );
  }

  if (phase === 'tutorial_complete') {
    return (
      <div className="modal-backdrop modal-backdrop-enter">
        <div className="px-panel modal-box modal-box-enter" style={{ textAlign: 'center', maxWidth: 480, borderColor: '#f5b935' }}>
          <div style={{ fontSize: 13, color: '#38c26d', fontWeight: 700, letterSpacing: 1 }}>
            DR. ZAMENHOF · DIPLOMO
          </div>
          <div style={{ fontSize: 30, fontWeight: 800, color: '#f5b935', marginTop: 4 }}>
            ★ 新手教程满分毕业！★
          </div>
          <div style={{ fontSize: 14, color: '#dce6ef', margin: '10px 0 14px', lineHeight: 1.6 }}>
            你已经掌握了反义对决、同根词族爆发、小丑左右排序、玻璃/钢铁/黄金材质、撕补充包修牌瘦身与跳关标签博弈！
          </div>
          <div
            style={{
              background: '#10161c',
              border: '2px dashed #4d6274',
              borderRadius: 6,
              padding: 10,
              fontSize: 12,
              color: '#b4bec7',
              marginBottom: 16,
              textAlign: 'left',
              lineHeight: 1.7,
            }}
          >
            <div>• 小提示：对局中随时点左侧「牌堆」按钮，可打开牌库检视器算牌与查词族雷达。</div>
            <div>• 商店里多留意「魔导修牌包」，用瘦身剪刀删掉散词，凑 4 同根核弹超容易！</div>
          </div>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
            <button className="px-btn green" onClick={() => startNewRun()}>
              开启第一局正式牌局！
            </button>
            <button className="px-btn" onClick={goTitle}>
              返回标题
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (phase === 'victory') {
    const chLabel = challengeDef
      ? lang === 'en'
        ? challengeDef.en
        : lang === 'eo'
          ? challengeDef.eo
          : challengeDef.zh
      : null;
    return (
      <div className="modal-backdrop modal-backdrop-enter">
        <div className="px-panel modal-box modal-box-enter" style={{ textAlign: 'center', maxWidth: 480 }}>
          <div style={{ fontSize: 34, fontWeight: 700, color: '#f5b935' }}>★ GRATULON! ★</div>
          <div style={{ fontSize: 16, margin: '8px 0 12px' }}>
            {challengeDef
              ? `† ${tr(lang, 'challengeCleared')} · ${chLabel}`
              : lang === 'en'
                ? 'Congratulations! You cleared all 8 Antes of VortLudo!'
                : lang === 'eo'
                  ? 'Gratulon! Vi venkis ĉiujn 8 Antojn de VortLudo!'
                  : '恭喜通关 VortLudo 全部 8 个 Ante！'}
          </div>
          <div style={{ fontSize: 13, color: '#b4bec7', marginBottom: 14 }}>
            {lang === 'en'
              ? `Final blind score ${formatBigNum(score)} / ${formatBigNum(blind.target)}. Share your pixel run card, enter Endless mode, or start a new run!`
              : lang === 'eo'
                ? `Fina poentaro ${formatBigNum(score)} / ${formatBigNum(blind.target)}. Kundividu vian raporton, daŭrigu senfine aŭ komencu novan ludon!`
                : `最终盲注得分 ${formatBigNum(score)} / ${formatBigNum(blind.target)}。你可以生成像素战报卡分享、进入无尽模式，或开启新牌局！`}
          </div>
          {challengeDef ? (
            <div className="clear-stamp challenge-clear-stamp" data-testid="challenge-clear-stamp">
              † {tr(lang, 'challengeCleared')} · {challengeDef.glyph} {chLabel}
            </div>
          ) : (
            <>
              {deckDef && stakeDef && (
                <div className="run-badge-row" style={{ justifyContent: 'center', marginBottom: 10 }}>
                  <span style={{ color: deckDef.accent }}>{deckDef.glyph}</span>
                  <span>{deckDef.zh}</span>
                  <span className="stake-dot" style={{ background: stakeDef.color, borderColor: stakeDef.ringColor }} />
                  <span>{stakeDef.zh}</span>
                </div>
              )}
              {lastClearStamp && deckDef && stakeDef && (
                <div className="clear-stamp">已加盖【{deckDef.zh} · {stakeDef.zh}】通关印章！</div>
              )}
            </>
          )}
          <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
            <button
              className="px-btn blue"
              data-testid="open-share-card"
              onClick={() => setModal('share_card')}
            >
              ▣ {tr(lang, 'shareCard')}
            </button>
            <button className="px-btn gold" onClick={continueEndless}>
              {lang === 'en' ? 'Endless Mode ∞' : lang === 'eo' ? 'Senfina Reĝimo ∞' : '进入无尽模式 ∞'}
            </button>
            <button
              className="px-btn green"
              onClick={() => (challengeDef ? startChallenge(challengeDef.id) : startNewRun())}
            >
              {lang === 'en' ? 'Play Again' : lang === 'eo' ? 'Ludi Denove' : '再来一局'}
            </button>
            <button className="px-btn" onClick={goTitle}>
              {lang === 'en' ? 'Title' : lang === 'eo' ? 'Titolo' : '返回标题'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (phase === 'gameover') {
    const chLabel = challengeDef
      ? lang === 'en'
        ? challengeDef.en
        : lang === 'eo'
          ? challengeDef.eo
          : challengeDef.zh
      : null;
    return (
      <div className="modal-backdrop modal-backdrop-enter">
        <div className="px-panel modal-box modal-box-enter" style={{ textAlign: 'center', maxWidth: 460 }}>
          <div style={{ fontSize: 32, fontWeight: 700, color: '#ff4542' }}>LUDO FINITA</div>
          {endless && (
            <div className="endless-milestone-banner">
              {lang === 'en'
                ? `∞ ENDLESS MILESTONE · Reached Ante ${ante}`
                : lang === 'eo'
                  ? `∞ SENFINA REĜIMO · Atingis Ante ${ante}`
                  : `∞ SENFINA REĜIMO · 抵达 Ante ${ante}`}
            </div>
          )}
          {challengeDef && (
            <div className="run-badge-row" style={{ justifyContent: 'center', marginTop: 6 }}>
              <span style={{ color: challengeDef.accent }}>† {challengeDef.glyph} {chLabel}</span>
            </div>
          )}
          <div className="num" style={{ fontSize: 15, margin: '8px 0 14px' }}>
            {lang === 'en'
              ? `Defeated at Ante ${ante} · ${blind.kind === 'small' ? 'Small Blind' : blind.kind === 'big' ? 'Big Blind' : blind.name} (${formatBigNum(score)} / ${formatBigNum(blind.target)})`
              : lang === 'eo'
                ? `Malvenko ĉe Ante ${ante} · ${blind.name} (${formatBigNum(score)} / ${formatBigNum(blind.target)})`
                : `倒在 Ante ${ante} · ${blind.zh}（${formatBigNum(score)} / ${formatBigNum(blind.target)} 分）`}
          </div>
          <div style={{ fontSize: 12, color: '#b4bec7', marginBottom: 16 }}>
            {lang === 'en'
              ? 'Missed words gained higher SRS review weight so they appear sooner next run!'
              : lang === 'eo'
                ? 'Eraraj vortoj ricevis pli altan revizian pezon por la sekva ludo!'
                : '答错的单词已经加入复习权重，下一局更容易抽到它们巩固记忆！'}
          </div>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
            <button
              className="px-btn blue"
              data-testid="open-share-card"
              onClick={() => setModal('share_card')}
            >
              ▣ {tr(lang, 'shareCard')}
            </button>
            <button
              className="px-btn red"
              onClick={() => (challengeDef ? startChallenge(challengeDef.id) : startNewRun())}
            >
              {lang === 'en' ? 'New Run' : lang === 'eo' ? 'Nova Ludo' : '重新开局'}
            </button>
            <button className="px-btn" onClick={goTitle}>
              {lang === 'en' ? 'Title' : lang === 'eo' ? 'Titolo' : '返回标题'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return null;
}
