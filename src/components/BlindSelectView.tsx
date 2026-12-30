import { BOSSES, MAX_ANTE } from '@/engine/blinds';
import { formatBigNum } from '@/engine/formatNum';
import { getTutorialBlind } from '@/engine/tutorial';
import { SKIP_TAG_BY_ID } from '@/data/tags';
import { blindForRun, useGameStore } from '@/engine/runStore';
import { tr } from '@/i18n/strings';
import { emitFx } from '@/motion/fxBus';
import { STAKE_BY_ID } from '@/data/stakes';
import { CHALLENGE_BY_ID } from '@/data/challenges';

export function BlindSelectView() {
  const ante = useGameStore((s) => s.ante);
  const blindIndex = useGameStore((s) => s.blindIndex);
  const stakeId = useGameStore((s) => s.stakeId);
  const challengeId = useGameStore((s) => s.challengeId);
  const runBossOrder = useGameStore((s) => s.runBossOrder);
  const stakeDef = STAKE_BY_ID[stakeId];
  const challengeDef = challengeId ? CHALLENGE_BY_ID[challengeId] : null;
  const skipTags = useGameStore((s) => s.skipTags);
  const skippedIndices = useGameStore((s) => s.skippedIndices);
  const bossWeakened = useGameStore((s) => s.bossWeakened);
  const tutorialStep = useGameStore((s) => s.tutorialStep);
  const lang = useGameStore((s) => s.save.settings.lang);
  const startCurrentBlind = useGameStore((s) => s.startCurrentBlind);
  const skipCurrentBlind = useGameStore((s) => s.skipCurrentBlind);

  const blinds = [0, 1, 2].map((idx) => {
    const b =
      tutorialStep !== null
        ? getTutorialBlind(idx)
        : blindForRun(ante, idx, stakeId, runBossOrder, challengeId);
    if (b.kind === 'boss' && bossWeakened) {
      return { ...b, target: Math.round(b.target * 0.75) };
    }
    return b;
  });

  return (
    <div className="px-panel" style={{ padding: 16, flex: 1, display: 'flex', flexDirection: 'column', gap: 12, overflowY: 'auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <div style={{ fontSize: 22, fontWeight: 700, color: '#f5b935' }}>
            {tr(lang, 'blindSelectTitle')} · ANTE <span className="num">{ante > MAX_ANTE ? `${ante} (∞)` : `${ante}/${MAX_ANTE}`}</span>
          </div>
          <div style={{ fontSize: 12, color: '#b4bec7' }}>{tr(lang, 'blindSelectSub')}</div>
        </div>
        {challengeDef ? (
          <span className="run-badge-row" style={{ borderColor: challengeDef.accent }} title={lang === 'en' ? challengeDef.descEn : lang === 'eo' ? challengeDef.descEo : challengeDef.descZh}>
            <span style={{ color: challengeDef.accent, fontWeight: 800 }}>† {challengeDef.glyph}</span>
            {lang === 'en' ? challengeDef.en : lang === 'eo' ? challengeDef.eo : challengeDef.zh}
          </span>
        ) : (
          stakeId !== 'blanka' &&
          stakeDef && (
            <span className="run-badge-row" title={stakeDef.cumulativeDesc}>
              <span className="stake-dot" style={{ background: stakeDef.color, borderColor: stakeDef.ringColor }} />
              {stakeDef.zh} · {stakeDef.eo}
            </span>
          )
        )}
      </div>

      <div className="blind-columns">
        {blinds.map((b, idx) => {
          const isCurrent = idx === blindIndex;
          const isPast = idx < blindIndex;
          const wasSkipped = skippedIndices.includes(idx);
          const tag = idx < 2 ? SKIP_TAG_BY_ID[skipTags[idx]] : null;

          return (
            <div
              key={idx}
              className={`blind-col blind-col-enter ${b.kind === 'boss' ? 'boss' : ''} ${isCurrent ? 'current' : ''} ${isPast ? 'past' : ''}`}
              style={{ animationDelay: `${idx * 85}ms` }}
            >
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 11, color: '#9eb0c0' }}>ROUND {idx + 1}/3</span>
                  <span
                    className={`num ${isCurrent ? 'blind-current-badge' : ''}`}
                    style={{
                      fontSize: 11,
                      padding: '2px 6px',
                      borderRadius: 4,
                      background: isCurrent ? '#38c26d' : isPast ? '#2f3d4a' : '#182129',
                      color: isCurrent ? '#0c1810' : '#b4bec7',
                      fontWeight: 700,
                    }}
                  >
                    {isCurrent
                      ? '当前'
                      : isPast
                        ? wasSkipped
                          ? tr(lang, 'skippedTag')
                          : tr(lang, 'doneTag')
                        : tr(lang, 'upcomingTag')}
                  </span>
                </div>

                <div style={{ fontSize: 22, fontWeight: 700, marginTop: 8, color: b.kind === 'boss' ? '#ff7c7a' : '#fff' }}>
                  {lang === 'eo' ? b.name : b.zh}
                </div>
                <div style={{ fontSize: 12, color: '#9eb0c0' }}>{lang === 'eo' ? b.zh : b.name}</div>

                <div className="blind-col-target">
                  <div style={{ fontSize: 11, color: '#b4bec7' }}>{tr(lang, 'targetScore')}</div>
                  <div className="num" style={{ fontSize: 26, fontWeight: 800, color: '#f5b935' }}>
                    {formatBigNum(b.target)}
                    {b.kind === 'boss' && bossWeakened && (
                      <span style={{ fontSize: 11, color: '#38c26d', marginLeft: 6 }}>(-25%)</span>
                    )}
                  </div>
                  <div className="num" style={{ fontSize: 12, color: '#7dd89b', marginTop: 2 }}>
                    赏金 +${b.reward}
                  </div>
                </div>

                {b.boss && (
                  <div className="blind-boss-desc" style={{ marginTop: 8, fontSize: 12 }}>
                    Boss：{BOSSES[b.boss].desc}
                  </div>
                )}

                {tag && (
                  <div className="skip-tag-box">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <span className="num" style={{ color: '#f5b935', fontWeight: 800, fontSize: 15 }}>
                        {tag.glyph}
                      </span>
                      <span style={{ fontWeight: 700, fontSize: 13 }}>{lang === 'eo' ? tag.eo : tag.zh}</span>
                    </div>
                    <div style={{ fontSize: 11, color: '#cbd5df', marginTop: 3, lineHeight: 1.35 }}>{tag.desc}</div>
                  </div>
                )}
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 7, marginTop: 12 }}>
                <button
                  className={`px-btn green ${tutorialStep !== null && isCurrent && idx === 2 ? 'tut-glow' : ''}`}
                  disabled={!isCurrent}
                  onClick={startCurrentBlind}
                >
                  {tr(lang, 'fightBlind')}
                </button>
                {idx < 2 ? (
                  <button
                    data-fx-id={`blind-skip-${idx}`}
                    className={`px-btn sm gold ${tutorialStep === 'blind_skip' && isCurrent ? 'tut-glow' : ''}`}
                    disabled={!isCurrent}
                    onClick={() => {
                      emitFx({
                        type: 'burst',
                        tone: 'money',
                        selector: `[data-fx-id="blind-skip-${idx}"]`,
                        count: 12,
                      });
                      skipCurrentBlind();
                    }}
                  >
                    {tr(lang, 'skipBlind')}
                  </button>
                ) : (
                  <button className="px-btn sm" disabled>
                    {tr(lang, 'bossCannotSkip')}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
