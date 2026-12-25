import type {
  AchievementId,
  ChallengeId,
  HandRankId,
  JokerId,
  SaveData,
  StakeId,
  ZamenhofSkinId,
} from '@/types/game';
import { ACHIEVEMENTS } from '@/data/achievements';
import { JOKERS } from '@/data/jokers';
import { STARTER_DECKS } from '@/data/decks';
import { ZAMENHOF_SKIN_BY_ID, ZAMENHOF_SKINS } from '@/data/zamenhofSkins';
import { masteryOf } from '@/engine/srs';

export interface AchievementEvalContext {
  save: SaveData;
  run?: {
    blindCleared?: boolean;
    wonRun?: boolean;
    stakeId?: StakeId;
    challengeId?: ChallengeId | null;
    challengeCleared?: boolean;
    lastRankId?: HandRankId | null;
    lastHandTotal?: number;
    money?: number;
    perfectStreak?: number;
    glassBrokenCount?: number;
    packsBought?: number;
    vouchersCount?: number;
    jokers?: JokerId[];
  };
}

/**
 * 评估全部 24 项成就条件，返回尚未在 save.achievements 中的新解锁成就 ID 列表。
 * 纯函数，不修改入参。
 */
export function evaluateAchievements(ctx: AchievementEvalContext): AchievementId[] {
  const { save, run } = ctx;
  const unlocked = new Set<AchievementId>(save.achievements ?? []);

  // 牌组通关统计
  const deckClears = save.deckClears ?? {};
  let clearedDeckCount = 0;
  let hasOraClear = false;
  for (const deck of STARTER_DECKS) {
    const stakes = deckClears[deck.id];
    if (Array.isArray(stakes) && stakes.length > 0) {
      clearedDeckCount++;
      if (stakes.includes('ora')) hasOraClear = true;
    }
  }
  const hasKsDeckClear = Array.isArray(deckClears.ks) && deckClears.ks.length > 0;

  // 挑战通关统计
  const challengeClearSet = new Set<ChallengeId>(save.challengeClears ?? []);
  if (run?.challengeCleared && run.challengeId) {
    challengeClearSet.add(run.challengeId);
  }

  // 图鉴 & 学习统计
  const seenJokerSet = new Set<JokerId>([...(save.seenJokers ?? []), ...(run?.jokers ?? [])]);
  const jokerHalfTarget = Math.ceil(JOKERS.length / 2);

  let konataCount = 0;
  for (const rec of Object.values(save.srs ?? {})) {
    if (masteryOf(rec) === 'konata') konataCount++;
  }

  const corrCount = new Set(save.correlativeMastery ?? []).size;
  const bestHand = Math.max(save.stats?.bestHand ?? 0, run?.lastHandTotal ?? 0);
  const seenVouchersCount = new Set(save.seenVouchers ?? []).size;

  const conditions: Record<AchievementId, boolean> = {
    'first-blood': Boolean(
      run?.blindCleared ||
      run?.wonRun ||
      run?.challengeCleared ||
      clearedDeckCount > 0 ||
      challengeClearSet.size > 0 ||
      (save.stats?.bestAnte ?? 0) >= 2,
    ),
    'first-win': Boolean(run?.wonRun || clearedDeckCount > 0 || challengeClearSet.size > 0),
    'ora-champ': Boolean((run?.wonRun && run?.stakeId === 'ora') || hasOraClear),
    'deck-collector': clearedDeckCount >= 3,
    'all-decks': clearedDeckCount >= STARTER_DECKS.length,
    'radika4-boom': run?.lastRankId === 'radika4',
    'antonym-master': run?.lastRankId === 'kontrau',
    'big-hand-1k': bestHand >= 1000,
    'big-hand-5k': bestHand >= 5000,
    'big-hand-20k': bestHand >= 20000,
    'rich-50': (run?.money ?? 0) >= 50,
    'streak-10': (run?.perfectStreak ?? 0) >= 10,
    'glass-shatter': (run?.glassBrokenCount ?? 0) >= 1,
    'pack-addict': (run?.packsBought ?? 0) >= 5,
    'voucher-hoarder': (run?.vouchersCount ?? 0) >= 3 || seenVouchersCount >= 5,
    'joker-half': seenJokerSet.size >= jokerHalfTarget,
    'joker-all': seenJokerSet.size >= JOKERS.length,
    'words-50': konataCount >= 50,
    'words-200': konataCount >= 200,
    'corr-half': corrCount >= 23,
    'corr-all': corrCount >= 45,
    'ks-spirit': Boolean(
      run?.jokers?.includes('ks-volontulo') ||
      hasKsDeckClear ||
      challengeClearSet.has('ks-maratono'),
    ),
    'challenge-1': challengeClearSet.size >= 1 || Boolean(run?.challengeCleared),
    'challenge-5': challengeClearSet.size >= 5,
  };

  const newlyUnlocked: AchievementId[] = [];
  for (const ach of ACHIEVEMENTS) {
    if (!unlocked.has(ach.id) && conditions[ach.id]) {
      newlyUnlocked.push(ach.id);
    }
  }
  return newlyUnlocked;
}

/**
 * 判断指定柴门霍夫皮肤是否已解锁。
 * 无 unlockBy 要求（classic）默认解锁；配置多个成就时，达成其中任意一项即可解锁。
 */
export function isSkinUnlocked(skinId: ZamenhofSkinId, unlockedAchievements: AchievementId[]): boolean {
  const skin = ZAMENHOF_SKIN_BY_ID[skinId];
  if (!skin) return false;
  if (!skin.unlockBy || skin.unlockBy.length === 0) return true;
  const set = new Set(unlockedAchievements);
  return skin.unlockBy.some((id) => set.has(id));
}

/** 返回当前已解锁的全部柴门霍夫皮肤 ID 列表 */
export function getUnlockedSkins(unlockedAchievements: AchievementId[]): ZamenhofSkinId[] {
  return ZAMENHOF_SKINS.filter((s) => isSkinUnlocked(s.id, unlockedAchievements)).map((s) => s.id);
}
