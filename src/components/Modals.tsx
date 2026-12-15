import { HAND_RANKS, RANK_ORDER } from '@/engine/evaluateHand';
import { SUITS } from '@/engine/morphology';
import { useGameStore } from '@/engine/runStore';

export function HelpModal() {
  const modal = useGameStore((s) => s.modal);
  const setModal = useGameStore((s) => s.setModal);
  if (modal !== 'help') return null;

  return (
    <div className="modal-backdrop" onClick={() => setModal('none')}>
      <div className="px-panel modal-box" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ fontSize: 22, fontWeight: 700, color: '#f5b935' }}>世界语牌型与花色速查</div>
          <button className="px-btn sm red" onClick={() => setModal('none')}>
            关闭
          </button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8, margin: '12px 0' }}>
          {Object.values(SUITS).map((s) => (
            <div
              key={s.pos}
              style={{
                background: '#10161c',
                border: `2px solid ${s.color}`,
                borderRadius: 6,
                padding: '6px 8px',
                textAlign: 'center',
              }}
            >
              <div style={{ color: s.color, fontWeight: 700, fontSize: 18 }}>
                {s.symbol} {s.ending}
              </div>
              <div style={{ fontSize: 12 }}>{s.zh}</div>
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {RANK_ORDER.map((id) => {
            const r = HAND_RANKS[id];
            return (
              <div
                key={id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  background: '#10161c',
                  padding: '7px 10px',
                  borderRadius: 6,
                  border: '1px solid #30404e',
                }}
              >
                <div>
                  <span style={{ fontWeight: 700 }}>{r.zh}</span>
                  <span style={{ fontSize: 12, color: '#9eb0c0', marginLeft: 8 }}>{r.name}</span>
                </div>
                <div>
                  <span style={{ color: '#54a8ff', fontWeight: 700 }}>{r.chips}</span>
                  <span style={{ color: '#ff6b68', margin: '0 6px' }}>×</span>
                  <span style={{ color: '#ff6b68', fontWeight: 700 }}>{r.mult}</span>
                </div>
              </div>
            );
          })}
        </div>

        <div style={{ marginTop: 12, fontSize: 12, color: '#b4bec7', lineHeight: 1.6 }}>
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
    <div className="modal-backdrop" onClick={() => setModal('none')}>
      <div className="px-panel modal-box" onClick={(e) => e.stopPropagation()}>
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
            <span>静音</span>
            <input
              type="checkbox"
              checked={settings.muted}
              onChange={(e) => updateSettings({ muted: e.target.checked })}
            />
          </label>
          <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 14 }}>
            <span>复古音效音量 ({Math.round(settings.volume * 100)}%)</span>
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
          <div>最高单手：{stats.bestHand} 分</div>
          <div>累计答题：{stats.answered} 题</div>
          <div>总正确率：{acc}%</div>
        </div>
      </div>
    </div>
  );
}

export function RoundOverlays() {
  const phase = useGameStore((s) => s.phase);
  const summary = useGameStore((s) => s.roundSummary);
  const score = useGameStore((s) => s.score);
  const blind = useGameStore((s) => s.blind);
  const ante = useGameStore((s) => s.ante);
  const openShop = useGameStore((s) => s.openShop);
  const startNewRun = useGameStore((s) => s.startNewRun);
  const goTitle = useGameStore((s) => s.goTitle);

  if (phase === 'round_clear' && summary) {
    return (
      <div className="modal-backdrop">
        <div className="px-panel modal-box" style={{ textAlign: 'center', maxWidth: 440 }}>
          <div style={{ fontSize: 28, fontWeight: 700, color: '#38c26d' }}>BLINDO VENKITA!</div>
          <div style={{ fontSize: 14, color: '#b4bec7', marginBottom: 14 }}>{summary.blind.zh} 已攻克！</div>
          <div style={{ background: '#10161c', padding: 12, borderRadius: 6, textAlign: 'left', lineHeight: 2 }}>
            <div>盲注基础赏金：+${summary.blindReward}</div>
            <div>剩余出牌奖励：+${summary.handsBonus}</div>
            <div>金币利息（每 $5 得 $1）：+${summary.interest}</div>
            <div style={{ borderTop: '1px dashed #455868', marginTop: 6, paddingTop: 6, color: '#f5b935', fontWeight: 700 }}>
              本轮共获得：+${summary.totalEarned}
            </div>
          </div>
          <button className="px-btn gold" style={{ marginTop: 16, width: '100%' }} onClick={openShop}>
            前往词缀商店 ▶
          </button>
        </div>
      </div>
    );
  }

  if (phase === 'victory') {
    return (
      <div className="modal-backdrop">
        <div className="px-panel modal-box" style={{ textAlign: 'center', maxWidth: 460 }}>
          <div style={{ fontSize: 34, fontWeight: 700, color: '#f5b935' }}>★ GRATULON! ★</div>
          <div style={{ fontSize: 16, margin: '8px 0 14px' }}>
            恭喜通关 VortLudo Demo 全部 3 个 Ante！
          </div>
          <div style={{ fontSize: 13, color: '#b4bec7', marginBottom: 16 }}>
            最终盲注得分 {score} / {blind.target}。你的学习记录已自动保存到本机！
          </div>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
            <button className="px-btn green" onClick={startNewRun}>
              再来一局
            </button>
            <button className="px-btn" onClick={goTitle}>
              返回标题
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (phase === 'gameover') {
    return (
      <div className="modal-backdrop">
        <div className="px-panel modal-box" style={{ textAlign: 'center', maxWidth: 440 }}>
          <div style={{ fontSize: 32, fontWeight: 700, color: '#ff4542' }}>LUDO FINITA</div>
          <div style={{ fontSize: 15, margin: '8px 0 14px' }}>
            倒在 Ante {ante} · {blind.zh}（{score} / {blind.target} 分）
          </div>
          <div style={{ fontSize: 12, color: '#b4bec7', marginBottom: 16 }}>
            答错的单词已经加入复习权重，下一局更容易抽到它们巩固记忆！
          </div>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
            <button className="px-btn red" onClick={startNewRun}>
              重新开局
            </button>
            <button className="px-btn" onClick={goTitle}>
              返回标题
            </button>
          </div>
        </div>
      </div>
    );
  }

  return null;
}
