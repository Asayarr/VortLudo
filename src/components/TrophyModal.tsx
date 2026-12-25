import { useMemo, useState } from 'react';
import { ACHIEVEMENTS, ACHIEVEMENT_BY_ID } from '@/data/achievements';
import { ZAMENHOF_SKINS, ZAMENHOF_SKIN_BY_ID } from '@/data/zamenhofSkins';
import { isSkinUnlocked } from '@/engine/achievements';
import { useGameStore } from '@/engine/runStore';
import { tr } from '@/i18n/strings';
import type { AchievementCategory, AchievementDef, Lang, ZamenhofSkinDef } from '@/types/game';
import { ZamenhofPortrait } from './ZamenhofCompanion';

type CatFilter = 'all' | AchievementCategory;

const CAT_LABELS: Record<Lang, Record<CatFilter, string>> = {
  zh: { all: '全部', run: '牌桌', combo: '构词', study: '学习', challenge: '挑战' },
  en: { all: 'All', run: 'Table', combo: 'Combos', study: 'Study', challenge: 'Challenges' },
  eo: { all: 'Ĉiuj', run: 'Tablo', combo: 'Vortfarado', study: 'Lernado', challenge: 'Defioj' },
};

const COPY: Record<
  Lang,
  {
    close: string;
    progress: string;
    unlockedTag: string;
    skinReward: string;
    requires: string;
    defaultFree: string;
    subtitle: string;
  }
> = {
  zh: {
    close: '关闭',
    progress: '成就解锁进度',
    unlockedTag: '✓ 已解锁',
    skinReward: '★ 奖励皮肤',
    requires: '解锁成就',
    defaultFree: '初始默认造型',
    subtitle: '解锁成就点亮徽章，并在衣橱为柴门霍夫换上限定像素皮肤！',
  },
  en: {
    close: 'Close',
    progress: 'Achievement Progress',
    unlockedTag: '✓ Unlocked',
    skinReward: '★ Unlocks Skin',
    requires: 'Requires',
    defaultFree: 'Default Starter Look',
    subtitle: 'Unlock trophies to earn pixel skins for Dr. Zamenhof!',
  },
  eo: {
    close: 'Fermi',
    progress: 'Progreso de Atingoj',
    unlockedTag: '✓ Malŝlosita',
    skinReward: '★ Donas haŭton',
    requires: 'Postulas',
    defaultFree: 'Defaŭlta aspekto',
    subtitle: 'Malŝlosu atingojn por vesti D-ron Zamenhof per pikselaj haŭtoj!',
  },
};

function achTitle(ach: AchievementDef, lang: Lang): string {
  if (lang === 'en') return ach.en;
  if (lang === 'eo') return ach.eo;
  return ach.zh;
}

function achDesc(ach: AchievementDef, lang: Lang): string {
  if (lang === 'en') return ach.descEn;
  if (lang === 'eo') return ach.descEo;
  return ach.descZh;
}

function skinName(skin: ZamenhofSkinDef, lang: Lang): string {
  if (lang === 'en') return skin.en;
  if (lang === 'eo') return skin.eo;
  return skin.zh;
}

function skinDesc(skin: ZamenhofSkinDef, lang: Lang): string {
  if (lang === 'en') return skin.descEn;
  if (lang === 'eo') return skin.descEo;
  return skin.descZh;
}

export function TrophyModal() {
  const modal = useGameStore((s) => s.modal);
  const setModal = useGameStore((s) => s.setModal);
  const lang = useGameStore((s) => s.save.settings.lang);
  const achievements = useGameStore((s) => s.save.achievements);
  const currentSkin = useGameStore((s) => s.save.zamenhofSkin);
  const setZamenhofSkin = useGameStore((s) => s.setZamenhofSkin);

  const [tab, setTab] = useState<'achievements' | 'skins'>('achievements');
  const [cat, setCat] = useState<CatFilter>('all');

  const unlockedSkinCount = useMemo(
    () => ZAMENHOF_SKINS.filter((s) => isSkinUnlocked(s.id, achievements)).length,
    [achievements],
  );

  const filteredAchs = useMemo(
    () => (cat === 'all' ? ACHIEVEMENTS : ACHIEVEMENTS.filter((a) => a.category === cat)),
    [cat],
  );

  if (modal !== 'trophies') return null;

  const copy = COPY[lang];
  const pct = Math.round((achievements.length / Math.max(1, ACHIEVEMENTS.length)) * 100);

  return (
    <div
      className="modal-backdrop modal-backdrop-enter"
      data-testid="trophy-modal"
      onClick={() => setModal('none')}
    >
      <div
        className="px-panel modal-box modal-box-enter wide trophy-modal-box"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="trophy-header">
          <div>
            <div className="trophy-title">
              {tr(lang, 'trophies')} · {tr(lang, 'skins')}
            </div>
            <div className="trophy-sub">{copy.subtitle}</div>
          </div>
          <div className="trophy-head-actions">
            <button
              type="button"
              data-testid="trophy-tab-achievements"
              className={`px-btn sm ${tab === 'achievements' ? 'gold' : ''}`}
              onClick={() => setTab('achievements')}
            >
              ★ {tr(lang, 'achievementsTitle')} (
              <span className="num">
                {achievements.length}/{ACHIEVEMENTS.length}
              </span>
              )
            </button>
            <button
              type="button"
              data-testid="trophy-tab-skins"
              className={`px-btn sm ${tab === 'skins' ? 'green' : ''}`}
              onClick={() => setTab('skins')}
            >
              ♛ {tr(lang, 'skinsTitle')} (
              <span className="num">
                {unlockedSkinCount}/{ZAMENHOF_SKINS.length}
              </span>
              )
            </button>
            <button type="button" className="px-btn sm red" onClick={() => setModal('none')}>
              {copy.close}
            </button>
          </div>
        </div>

        {tab === 'achievements' ? (
          <div className="trophy-body">
            <div className="trophy-progress-bar-wrap">
              <div className="trophy-progress-meta">
                <span>{copy.progress}</span>
                <span className="num" style={{ color: '#f5b935', fontWeight: 800 }}>
                  {achievements.length} / {ACHIEVEMENTS.length} ({pct}%)
                </span>
              </div>
              <div className="trophy-progress-track">
                <div className="trophy-progress-fill" style={{ width: `${pct}%` }} />
              </div>
            </div>

            <div className="trophy-cat-row">
              {(['all', 'run', 'combo', 'study', 'challenge'] as const).map((c) => (
                <button
                  key={c}
                  type="button"
                  className={`px-btn sm ${cat === c ? 'blue' : ''}`}
                  onClick={() => setCat(c)}
                >
                  {CAT_LABELS[lang][c]}
                </button>
              ))}
            </div>

            <div className="ach-grid">
              {filteredAchs.map((ach) => {
                const unlocked = achievements.includes(ach.id);
                const rewardSkin = ach.unlocksSkin ? ZAMENHOF_SKIN_BY_ID[ach.unlocksSkin] : null;
                return (
                  <div
                    key={ach.id}
                    data-testid={`ach-${ach.id}`}
                    className={`ach-card ${unlocked ? 'unlocked' : 'locked'}`}
                    style={unlocked ? { borderColor: ach.accent } : undefined}
                  >
                    <div
                      className="ach-glyph"
                      style={{
                        color: unlocked ? ach.accent : '#6d7b88',
                        borderColor: unlocked ? ach.accent : '#34414e',
                      }}
                    >
                      {ach.glyph}
                    </div>
                    <div className="ach-info">
                      <div className="ach-head-row">
                        <span className="ach-name">{achTitle(ach, lang)}</span>
                        <span className={`ach-status ${unlocked ? 'on' : ''}`}>
                          {unlocked ? copy.unlockedTag : tr(lang, 'locked')}
                        </span>
                      </div>
                      <div className="ach-desc">{achDesc(ach, lang)}</div>
                      {rewardSkin && (
                        <div className="ach-skin-pill" style={{ borderColor: rewardSkin.accent, color: rewardSkin.accent }}>
                          {copy.skinReward}: {skinName(rewardSkin, lang)}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="trophy-body">
            <div className="skin-grid">
              {ZAMENHOF_SKINS.map((skin) => {
                const unlocked = isSkinUnlocked(skin.id, achievements);
                const equipped = currentSkin === skin.id;
                const reqNames = (skin.unlockBy ?? [])
                  .map((id) => ACHIEVEMENT_BY_ID[id])
                  .filter(Boolean)
                  .map((a) => achTitle(a, lang));
                return (
                  <div
                    key={skin.id}
                    data-testid={`skin-${skin.id}`}
                    className={`skin-card ${equipped ? 'equipped' : unlocked ? 'unlocked' : 'locked'}`}
                    style={unlocked ? { borderColor: equipped ? '#f5b935' : skin.accent } : undefined}
                  >
                    <div className="skin-preview-box" style={{ borderColor: unlocked ? skin.accent : '#34414e' }}>
                      <ZamenhofPortrait
                        skinId={skin.id}
                        mood={equipped ? 'happy' : unlocked ? 'idle' : 'thinking'}
                        blink={false}
                        talk={false}
                        size={64}
                      />
                    </div>
                    <div className="skin-name" style={{ color: unlocked ? skin.accent : '#9aa7b4' }}>
                      {skinName(skin, lang)}
                    </div>
                    <div className="skin-desc">{skinDesc(skin, lang)}</div>
                    {unlocked ? (
                      <button
                        type="button"
                        data-testid={`equip-skin-${skin.id}`}
                        className={`px-btn sm ${equipped ? 'gold' : 'green'} skin-equip-btn`}
                        disabled={equipped}
                        onClick={() => setZamenhofSkin(skin.id)}
                      >
                        {equipped ? `✓ ${tr(lang, 'equipped')}` : tr(lang, 'equip')}
                      </button>
                    ) : (
                      <div className="skin-lock-req">
                        <span className="skin-lock-tag">◇ {tr(lang, 'locked')}</span>
                        <span className="skin-lock-list">
                          {reqNames.length > 0 ? `${copy.requires}: ${reqNames.join(' / ')}` : copy.defaultFree}
                        </span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
